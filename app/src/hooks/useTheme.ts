import { useState, useEffect } from 'react'
import {
    THEME_STORAGE_KEY,
    THEMES,
    DARK_CLASS,
    MEDIA_QUERY,
    type ResolvedTheme,
    type Theme,
} from './theme.constants'

const getSystemTheme = (): ResolvedTheme =>
    (window.matchMedia?.(MEDIA_QUERY)?.matches ?? false) ? 'dark' : 'light'

const getEffectiveTheme = (
    theme: Theme,
    systemTheme: ResolvedTheme
): ResolvedTheme => (theme === 'system' ? systemTheme : theme)

const getStoredTheme = (): Theme => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return THEMES.includes(stored as Theme) ? (stored as Theme) : 'system'
}

/**
 * Hook to manage theme state with persistence and system preference support.
 * Follows Tailwind's recommended dark mode pattern.
 *
 * The system preference is held in state and follows OS changes while the page is open,
 * whatever the chosen theme: in 'system' mode the page and everything reading
 * effectiveTheme re-render, and labels naming the system theme stay current.
 */
export function useTheme() {
    const [theme, setTheme] = useState<Theme>(getStoredTheme)
    const [systemTheme, setSystemTheme] =
        useState<ResolvedTheme>(getSystemTheme)
    const effectiveTheme = getEffectiveTheme(theme, systemTheme)

    useEffect(() => {
        const mediaQuery = window.matchMedia?.(MEDIA_QUERY)
        if (!mediaQuery) return

        // The preference may have changed between the first render and now
        setSystemTheme(getSystemTheme())
        const handleChange = (event: MediaQueryListEvent) =>
            setSystemTheme(event.matches ? 'dark' : 'light')

        mediaQuery.addEventListener('change', handleChange)
        return () => mediaQuery.removeEventListener('change', handleChange)
    }, [])

    useEffect(() => {
        localStorage.setItem(THEME_STORAGE_KEY, theme)
    }, [theme])

    useEffect(() => {
        document.documentElement.classList.toggle(
            DARK_CLASS,
            effectiveTheme === 'dark'
        )
    }, [effectiveTheme])

    return {
        theme,
        setTheme,
        effectiveTheme,
        systemTheme,
    } as const
}
