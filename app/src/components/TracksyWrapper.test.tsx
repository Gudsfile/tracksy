import { it, expect, vi, beforeEach } from 'vitest'
import {
    render,
    screen,
    act,
    waitFor,
    waitForElementToBeRemoved,
    fireEvent,
} from '@testing-library/react'
import { TracksyWrapper } from './TracksyWrapper'
import * as db from '../db/getDB'
import * as insertQueries from '../db/queries/insertFilesInDatabase'
import * as streamProvider from '../streamProvider'
import * as isZipArchiveModule from '../utils/isZipArchive'

beforeEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
})

it('should render initialization message when DB is not initialized', async () => {
    vi.spyOn(db, 'getDB').mockResolvedValue({
        db: vi.fn(),
        conn: vi.fn(),
    } as unknown as Awaited<ReturnType<typeof db.getDB>>)

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )
    // Asserted through the role so the live region is covered too, and on the
    // text so the test still says what the user reads.
    expect(screen.getByRole('status').textContent).toBe('Waking the duck…')
})

it('should offer a working retry when the database fails to start', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const getDB = vi
        .spyOn(db, 'getDB')
        .mockRejectedValueOnce(new Error('wasm exploded'))
        .mockResolvedValueOnce({
            db: vi.fn(),
            conn: vi.fn(),
        } as unknown as Awaited<ReturnType<typeof db.getDB>>)

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )

    // Covers the wiring the hook and the loader tests each only see one side of:
    // that the init error reaches DuckLoader and its retry reaches the hook.
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('The database engine failed to start.')

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    // The retry clears the error as it starts, so the alert is gone before the
    // second boot lands — assert the app recovered rather than that it vanished.
    await screen.findByLabelText(
        /Drag and drop or click to upload your music streaming data/
    )
    expect(getDB).toHaveBeenCalledTimes(2)
})

it('should render the Dropzone and Buttons when DB is initialized', async () => {
    vi.spyOn(db, 'getDB').mockResolvedValue({
        db: vi.fn(),
        conn: vi.fn(),
    } as unknown as Awaited<ReturnType<typeof db.getDB>>)
    vi.stubEnv('PUBLIC_DEMO_JSON_URL', 'https://example.com')

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )
    await waitForElementToBeRemoved(() => screen.queryByRole('status'))

    screen.getByLabelText(
        /Drag and drop or click to upload your music streaming data/
    )
    expect(
        screen
            .getByRole<HTMLAnchorElement>('link', { name: '?' })
            .getAttribute('title')
    ).toEqual('How do I get my data?')
    expect(
        screen
            .getByRole<HTMLAnchorElement>('button', { name: '↓' })
            .getAttribute('title')
    ).toEqual('Load demo data')
})

it('should show error banner when insertFilesInDatabase rejects', async () => {
    vi.spyOn(db, 'getDB').mockResolvedValue({
        db: vi.fn(),
        conn: vi.fn(),
    } as unknown as Awaited<ReturnType<typeof db.getDB>>)
    vi.spyOn(insertQueries, 'insertFilesInDatabase').mockRejectedValue(
        new Error('No valid stream records found')
    )
    vi.spyOn(streamProvider, 'isAllowedFileContentType').mockReturnValue(true)
    vi.spyOn(isZipArchiveModule, 'isZipArchive').mockReturnValue(false)

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )
    await waitForElementToBeRemoved(() => screen.queryByRole('status'))

    const input = screen.getByLabelText('upload file')
    const file = new File(['{}'], 'test.json', { type: 'application/json' })
    fireEvent.change(input, { target: { files: [file] } })

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('No streaming export recognized.')
    // dismiss to clear the auto-dismiss timer
    await act(async () => {
        fireEvent.click(alert)
    })
})

it('names the bad file and writes nothing when a second Spotify export is malformed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const query = vi
        .fn()
        .mockRejectedValue(new Error('unexpected database write'))
    const insertArrowTable = vi.fn()
    vi.spyOn(db, 'getDB').mockResolvedValue({
        db: vi.fn(),
        conn: { query, insertArrowTable },
    } as unknown as Awaited<ReturnType<typeof db.getDB>>)

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )
    const input = await screen.findByLabelText('upload file')
    const incomplete = {
        spotify_track_uri: 'spotify:track:123',
        master_metadata_track_name: 'Track',
        master_metadata_album_artist_name: 'Artist',
        ts: '2024-01-01T00:00:00Z',
        ms_played: 65000,
    }
    function spotifyFile(name: string, row: object): File {
        const content = JSON.stringify([row])
        const file = new File([content], name, { type: 'application/json' })
        // jsdom does not yet implement Blob.text().
        Object.defineProperty(file, 'text', { value: async () => content })
        return file
    }
    const valid = spotifyFile('Streaming_History_Audio_2024_0.json', {
        ...incomplete,
        master_metadata_album_album_name: 'Album',
    })
    const invalid = spotifyFile(
        'Streaming_History_Audio_2024_1.json',
        incomplete
    )
    await expect(
        streamProvider.detectProvider(valid)?.processFile(valid)
    ).resolves.toHaveLength(1)
    fireEvent.change(input, { target: { files: [valid, invalid] } })

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(
        'Spotify export "Streaming_History_Audio_2024_1.json" is missing required fields: master_metadata_album_album_name.'
    )
    expect(alert.textContent).toContain('Please open an issue.')
    expect(query).not.toHaveBeenCalled()
    expect(insertArrowTable).not.toHaveBeenCalled()
    await act(async () => {
        fireEvent.click(alert)
    })
})

it("shouldn't render the 'how to' button if no URL is defined", async () => {
    vi.stubEnv('PUBLIC_DEMO_JSON_URL', undefined)
    vi.spyOn(db, 'getDB').mockResolvedValue({
        db: vi.fn(),
        conn: vi.fn(),
    } as unknown as Awaited<ReturnType<typeof db.getDB>>)

    render(
        <TracksyWrapper
            initialDb={undefined}
            initialIsDataDropped={false}
            initialIsDataReady={false}
        />
    )

    await waitForElementToBeRemoved(() => screen.queryByRole('status'))

    await waitFor(() =>
        expect(
            screen.queryByRole<HTMLAnchorElement>('button', { name: '↓' })
        ).toBe(null)
    )
})
