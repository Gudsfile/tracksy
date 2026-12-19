import { act, render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ThemeToggle } from './ThemeToggle'
import { ThemeContext, ThemeProvider } from '../../hooks/ThemeContext'
import {
    MEDIA_QUERY,
    THEME_STORAGE_KEY,
    type ResolvedTheme,
    type Theme,
} from '../../hooks/theme.constants'

describe('ThemeToggle', () => {
    const mockSetTheme = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        vi.unstubAllGlobals()
        localStorage.clear()
    })

    // An OS preference that a test can change, as a 'change' event on the media query
    const mockSystemPreference = (dark: boolean) => {
        const listeners = new Set<(event: MediaQueryListEvent) => void>()
        vi.stubGlobal('matchMedia', (query: string) => ({
            get matches() {
                return query === MEDIA_QUERY && dark
            },
            media: query,
            addEventListener: (
                _: string,
                listener: (event: MediaQueryListEvent) => void
            ) => listeners.add(listener),
            removeEventListener: (
                _: string,
                listener: (event: MediaQueryListEvent) => void
            ) => listeners.delete(listener),
        }))
        return (nextDark: boolean) => {
            dark = nextDark
            listeners.forEach((listener) =>
                listener({ matches: nextDark } as MediaQueryListEvent)
            )
        }
    }

    const renderWithTheme = (theme: Theme, systemTheme: ResolvedTheme) =>
        render(
            <ThemeContext.Provider
                value={{
                    theme,
                    setTheme: mockSetTheme,
                    effectiveTheme: theme === 'system' ? systemTheme : theme,
                    systemTheme,
                }}
            >
                <ThemeToggle />
            </ThemeContext.Provider>
        )

    it('should render with system theme by default', () => {
        renderWithTheme('system', 'light')
        screen.getByTitle('System (light)')
    })

    it('should render with light theme', () => {
        renderWithTheme('light', 'light')
        screen.getByTitle('Light')
    })

    it('should render with dark theme', () => {
        renderWithTheme('dark', 'dark')
        screen.getByTitle('Dark')
    })

    it('should cycle from light to dark when clicked', () => {
        renderWithTheme('light', 'light')
        fireEvent.click(screen.getByRole('button'))
        expect(mockSetTheme).toHaveBeenCalledWith('dark')
    })

    it('should cycle from dark to system when clicked', () => {
        renderWithTheme('dark', 'dark')
        fireEvent.click(screen.getByRole('button'))
        expect(mockSetTheme).toHaveBeenCalledWith('system')
    })

    it('should cycle from system to light when clicked', () => {
        renderWithTheme('system', 'light')
        fireEvent.click(screen.getByRole('button'))
        expect(mockSetTheme).toHaveBeenCalledWith('light')
    })

    it.each([
        ['light', 'light', 'Current theme: Light. Click to change to Dark.'],
        [
            'dark',
            'light',
            'Current theme: Dark. Click to change to System (light).',
        ],
        [
            'dark',
            'dark',
            'Current theme: Dark. Click to change to System (dark).',
        ],
        [
            'system',
            'light',
            'Current theme: System (light). Click to change to Light.',
        ],
    ] as const)(
        'should announce the current and the next theme (%s, system %s)',
        (theme, systemTheme, label) => {
            renderWithTheme(theme, systemTheme)
            expect(screen.getByRole('button').getAttribute('aria-label')).toBe(
                label
            )
        }
    )

    it('should be a plain button that submits no form', () => {
        renderWithTheme('light', 'light')
        expect(screen.getByRole('button').getAttribute('type')).toBe('button')
    })

    it('should update its labels when the OS preference changes', () => {
        const setSystemDark = mockSystemPreference(false)
        render(
            <ThemeProvider>
                <ThemeToggle />
            </ThemeProvider>
        )
        screen.getByTitle('System (light)')

        act(() => setSystemDark(true))

        screen.getByTitle('System (dark)')
        expect(screen.getByRole('button').getAttribute('aria-label')).toBe(
            'Current theme: System (dark). Click to change to Light.'
        )
    })

    it('should update the next theme it announces when the OS preference changes', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark')
        const setSystemDark = mockSystemPreference(false)
        render(
            <ThemeProvider>
                <ThemeToggle />
            </ThemeProvider>
        )
        const button = screen.getByRole('button')
        expect(button.getAttribute('aria-label')).toBe(
            'Current theme: Dark. Click to change to System (light).'
        )

        act(() => setSystemDark(true))

        expect(button.getAttribute('aria-label')).toBe(
            'Current theme: Dark. Click to change to System (dark).'
        )
    })
})
