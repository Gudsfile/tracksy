// https://github.com/vitest-dev/vitest/issues/4043#issuecomment-1713026327
// @vitest-environment node

import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { afterEach, expect, it, vi } from 'vitest'

import Layout from './Layout.astro'

afterEach(() => {
    vi.unstubAllEnvs()
})

it('renders with the provided title', async () => {
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
    })

    expect(result).toContain('<title>Test Title</title>')
})

it('renders the slot content', async () => {
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
        slots: { default: '<div id="test-content">Main Content</div>' },
    })

    expect(result).toContain('<div id="test-content">Main Content</div>')
})

it('inlines the theme initialization script', async () => {
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
    })

    const head = result.slice(0, result.indexOf('</head>'))
    // Inlined rather than loaded from a URL, which the build may not serve
    expect(head).not.toMatch(/<script[^>]*\ssrc=/)
    expect(head).toContain('const storageKey = "tracksy-theme"')
    expect(head).toContain('document.documentElement.classList.toggle(')
})

it('renders the build version when PUBLIC_BUILD_VERSION is set', async () => {
    vi.stubEnv('PUBLIC_BUILD_VERSION', 'abc123')
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
    })

    expect(result).toContain('<meta name="build-version" content="abc123">')
})

it('renders no build version when PUBLIC_BUILD_VERSION is unset', async () => {
    vi.stubEnv('PUBLIC_BUILD_VERSION', undefined)
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
    })

    expect(result).not.toContain('build-version')
})

it('sets the correct language attribute', async () => {
    const container = await AstroContainer.create()
    const result = await container.renderToString(Layout, {
        props: { title: 'Test Title' },
    })

    expect(result).toContain('<html lang="en">')
})
