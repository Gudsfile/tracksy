import { useEffect, useState } from 'react'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import { HEADER_ITEM_CLASS } from './headerItemClass'
import { PAGE_CONTAINER_CLASS } from '../pageContainerClass'

export const GITHUB_URL = 'https://github.com/Gudsfile/tracksy'
export const BLOG_URL = 'https://gudsfile.github.io/tracksy/blog/'

// GitHub mark, the same glyph as the blog header's Blowfish `github` icon:
//! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc.
// See THIRD_PARTY_NOTICES.md
const GITHUB_ICON_PATH =
    'M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z'

// Scroll distance over which the background fades in, as in Blowfish's background-blur.js
const FADE_DISTANCE = 300
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const prefersReducedMotion = () =>
    window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false

/**
 * Background opacity from the scroll position: 0 at the top, 1 after FADE_DISTANCE.
 * With reduced motion, the background stays fully shown instead of following the scroll.
 */
function useBackgroundOpacity() {
    const [opacity, setOpacity] = useState(() =>
        prefersReducedMotion() ? 1 : 0
    )

    useEffect(() => {
        if (prefersReducedMotion()) return
        let frame = 0
        const update = () => {
            frame = 0
            setOpacity(Math.min(window.scrollY / FADE_DISTANCE, 1))
        }
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update)
        }
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => {
            window.removeEventListener('scroll', onScroll)
            if (frame) window.cancelAnimationFrame(frame)
        }
    }, [])

    return opacity
}

/**
 * Fixed header in frosted glass, laid out like the blog's (Blowfish `fixed` header):
 * same width, padding, row height and type. Its background (the page background at 80%,
 * blurred, with a shadow) fades in on scroll like the blog's. Renders a spacer of the
 * header's height (h-14, see scroll-padding-top in Layout.astro) to keep content below it.
 */
export function Header() {
    const backgroundOpacity = useBackgroundOpacity()

    return (
        <>
            <header className="fixed top-0 inset-x-0 z-50">
                <div
                    data-testid="header-background"
                    aria-hidden="true"
                    style={{ opacity: backgroundOpacity }}
                    className="absolute inset-0 bg-gray-50/80 dark:bg-slate-950/80 backdrop-blur-2xl shadow-2xl"
                />
                <div className={`relative ${PAGE_CONTAINER_CLASS}`}>
                    <div className="flex items-center w-full gap-2 p-1 pl-0">
                        <a
                            href={import.meta.env.BASE_URL}
                            className={`${HEADER_ITEM_CLASS} gap-2 text-base font-medium min-w-0`}
                        >
                            <span
                                aria-hidden="true"
                                className="text-[2rem] leading-10"
                            >
                                🦆
                            </span>
                            <span className="truncate">Tracksy</span>
                        </a>
                        <nav
                            aria-label="Main menu"
                            className="flex items-center gap-x-5 h-12 ms-auto"
                        >
                            <a
                                href={BLOG_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Read the blog (opens in a new tab)"
                                className={`${HEADER_ITEM_CLASS} text-sm font-medium`}
                            >
                                Read the blog
                                <span aria-hidden="true" className="ms-1">
                                    ↗
                                </span>
                            </a>
                            <a
                                href={GITHUB_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Tracksy on GitHub"
                                title="Tracksy on GitHub"
                                className={HEADER_ITEM_CLASS}
                            >
                                <svg
                                    aria-hidden="true"
                                    className="w-3.5 h-3.5"
                                    viewBox="0 0 496 512"
                                >
                                    <path
                                        fill="currentColor"
                                        d={GITHUB_ICON_PATH}
                                    />
                                </svg>
                            </a>
                            <ThemeToggle />
                        </nav>
                    </div>
                </div>
            </header>
            <div aria-hidden="true" className="h-14 shrink-0" />
        </>
    )
}
