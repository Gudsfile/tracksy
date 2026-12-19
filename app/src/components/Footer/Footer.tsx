import { PAGE_CONTAINER_CLASS } from '../pageContainerClass'

/**
 * The blog's footer line (Blowfish footer.html with the copyright only): same text, size and
 * colours (its neutral-500 / neutral-400 are slate in the Tracksy scheme), same container and
 * spacing, left-aligned, hidden when printing. No links: GitHub and the blog are in the header.
 */
export function Footer() {
    return (
        <footer
            className={`relative z-10 py-10 print:hidden ${PAGE_CONTAINER_CLASS}`}
        >
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Music stats • made with ❤️ & 🔐
            </p>
        </footer>
    )
}
