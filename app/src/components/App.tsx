import { ThemeProvider } from '../hooks/ThemeContext'
import { TracksyWrapper } from './TracksyWrapper'
import { Footer } from './Footer/Footer'
import { Header } from './Header/Header'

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

                <Footer />
            </div>
        </ThemeProvider>
    )
}
