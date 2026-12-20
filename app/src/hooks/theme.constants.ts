export const THEME_STORAGE_KEY = 'tracksy-theme' as const

export const THEMES = ['light', 'dark', 'system'] as const

export type Theme = (typeof THEMES)[number]

/** A theme as applied to the page: 'system' resolved to the OS preference */
export type ResolvedTheme = 'light' | 'dark'

export const DARK_CLASS = 'dark' as const

export const MEDIA_QUERY = '(prefers-color-scheme: dark)' as const
