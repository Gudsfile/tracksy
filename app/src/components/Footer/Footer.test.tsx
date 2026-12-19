import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Footer } from './Footer'

describe('Footer', () => {
    it('shows the same signature as the blog footer, without links', () => {
        render(<Footer />)
        const footer = screen.getByRole('contentinfo')
        expect(footer.textContent).toBe('Music stats • made with ❤️ & 🔐')
        expect(screen.queryByRole('link')).toBeNull()
    })
})
