import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { BLOG_URL, GITHUB_URL, Header } from './Header'

const setScrollY = (y: number) =>
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })

const mockReducedMotion = (reduce: boolean) =>
    vi.stubGlobal(
        'matchMedia',
        (query: string) =>
            ({
                matches: reduce && query.includes('reduced-motion'),
                media: query,
            }) as MediaQueryList
    )

describe('Header', () => {
    afterEach(() => {
        setScrollY(0)
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('links the duck and the name to the app home', () => {
        render(<Header />)
        const home = screen.getByRole('link', { name: 'Tracksy' })
        expect(home.getAttribute('href')).toBe(import.meta.env.BASE_URL)
    })

    it('opens the blog in a new tab and says so', () => {
        render(<Header />)
        const blog = screen.getByRole('link', {
            name: 'Read the blog (opens in a new tab)',
        })
        expect(blog.getAttribute('href')).toBe(BLOG_URL)
        expect(blog.getAttribute('target')).toBe('_blank')
        expect(blog.getAttribute('rel')).toBe('noopener noreferrer')
    })

    it('links to the GitHub repository', () => {
        render(<Header />)
        const github = screen.getByRole('link', { name: 'Tracksy on GitHub' })
        expect(github.getAttribute('href')).toBe(GITHUB_URL)
        expect(github.getAttribute('target')).toBe('_blank')
    })

    it('orders the menu like the blog: links, GitHub, then the theme toggle last', () => {
        render(<Header />)
        const menu = screen.getByRole('navigation', { name: 'Main menu' })
        const items = Array.from(menu.children)
        expect(items.map((item) => item.getAttribute('aria-label'))).toEqual([
            'Read the blog (opens in a new tab)',
            'Tracksy on GitHub',
            expect.stringMatching(/^Current theme: /),
        ])
        expect(within(menu).getByRole('button')).toBe(items.at(-1))
    })

    it('fades the background in as the page scrolls', () => {
        const frames: FrameRequestCallback[] = []
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
            frames.push(cb)
        )
        const scrollTo = (y: number) =>
            act(() => {
                setScrollY(y)
                fireEvent.scroll(window)
                frames.splice(0).forEach((cb) => cb(0))
            })
        render(<Header />)
        const background = screen.getByTestId('header-background')
        expect(background.style.opacity).toBe('0')

        scrollTo(150)
        expect(background.style.opacity).toBe('0.5')

        scrollTo(900)
        expect(background.style.opacity).toBe('1')
    })

    it('shows the background from the start with reduced motion', () => {
        mockReducedMotion(true)
        render(<Header />)
        expect(screen.getByTestId('header-background').style.opacity).toBe('1')
    })
})
