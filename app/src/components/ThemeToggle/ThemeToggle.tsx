import { useContext } from 'react'
import { ThemeContext } from '../../hooks/ThemeContext'
import { THEMES, type Theme } from '../../hooks/theme.constants'
import { HEADER_ITEM_CLASS } from '../Header/headerItemClass'

// Heroicons v1.0.6 outline desktop-computer, moon and sun: MIT License,
// Copyright (c) 2020 Refactoring UI Inc., see THIRD_PARTY_NOTICES.md
const THEME_CONFIG = {
    system: {
        icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
        label: (systemTheme: string) => `System (${systemTheme})`,
    },
    dark: {
        icon: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z',
        label: () => 'Dark',
    },
    light: {
        icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
        label: () => 'Light',
    },
} as const

const Icon = ({ path }: { path: string }) => (
    <svg
        aria-hidden="true"
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={path}
        />
    </svg>
)

const cycleTheme = (current: Theme): Theme => {
    const currentIndex = THEMES.indexOf(current)
    return THEMES[(currentIndex + 1) % THEMES.length]
}

export function ThemeToggle() {
    const { theme, setTheme, systemTheme } = useContext(ThemeContext)

    const config = THEME_CONFIG[theme]
    const label = config.label(systemTheme)
    const nextTheme = cycleTheme(theme)
    // The labels name the system theme from the OS preference ("System (dark)"), like the blog's
    const nextLabel = THEME_CONFIG[nextTheme].label(systemTheme)

    return (
        <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            className={HEADER_ITEM_CLASS}
            aria-label={`Current theme: ${label}. Click to change to ${nextLabel}.`}
            title={label}
        >
            <Icon path={config.icon} />
        </button>
    )
}
