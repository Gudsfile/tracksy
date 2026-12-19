import { ThemeProvider } from '../hooks/ThemeContext'
import { TracksyWrapper } from './TracksyWrapper'
import { BLOG_URL, GITHUB_URL, Header } from './Header/Header'

export function App() {
    return (
        <ThemeProvider>
            <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-slate-950 relative transition-colors duration-300">
                <Header />

                {/* Main content area */}
                <div className="flex flex-1 items-center justify-center px-4 relative z-10">
                    <div className="max-w-4xl w-full mx-auto py-12">
                        <h1 className="text-4xl md:text-5xl font-bold text-center mb-8 animate-fade-in">
                            <a
                                href={`${import.meta.env.BASE_URL}`}
                                className="bg-gradient-brand bg-clip-text text-transparent hover:opacity-80 transition-opacity drop-shadow-sm"
                            >
                                Tracksy
                            </a>
                        </h1>
                        <TracksyWrapper />
                    </div>
                </div>

                <footer className="relative z-10 pb-6 text-center text-sm text-gray-400 dark:text-slate-500">
                    <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                    >
                        Music stats made with ❤️ & 🔐 · View on GitHub
                    </a>
                    {' · '}
                    <a
                        href={BLOG_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                    >
                        Blog
                    </a>
                </footer>
            </div>
        </ThemeProvider>
    )
}
