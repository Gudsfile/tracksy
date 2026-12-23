import { describe, it, expect } from 'vitest'
import { escapeHtml } from './escapeHtml'

describe('escapeHtml', () => {
    it('neutralises markup in a file name', () => {
        expect(escapeHtml('<img src=x onerror="alert(1)">.json')).toBe(
            '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;.json'
        )
    })

    it('escapes each character exactly once', () => {
        // Escaping & after < would turn &lt; into &amp;lt;
        expect(escapeHtml('a < b & c')).toBe('a &lt; b &amp; c')
    })

    it('leaves plain text untouched', () => {
        expect(escapeHtml('Streaming_History_Audio_2024.json')).toBe(
            'Streaming_History_Audio_2024.json'
        )
    })
})
