import { createContext, type ReactNode } from 'react'
import { useTheme } from './useTheme'
import type { ResolvedTheme, Theme } from './theme.constants'

interface ThemeContextValue {
    theme: Theme
    setTheme: (theme: Theme) => void
    effectiveTheme: ResolvedTheme
    /** The OS preference, kept current while the page is open */
    systemTheme: ResolvedTheme
}

export const ThemeContext = createContext<ThemeContextValue>({
    theme: 'light',
    setTheme: () => {},
    effectiveTheme: 'light',
    systemTheme: 'light',
})

export function ThemeProvider({ children }: { children: ReactNode }) {
    const themeValue = useTheme()
    return (
        <ThemeContext.Provider value={themeValue}>
            {children}
        </ThemeContext.Provider>
    )
}
