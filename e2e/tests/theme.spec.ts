import { test, expect, type Page } from '@playwright/test'

const appPath = process.env.TEST_PATH || '/tracksy'

// The React theme hook also applies the theme, but only after hydration, which is too late to
// prevent a flash. Blocking every script request, on the dev server as on the build, leaves the
// theme init script inlined in the page head as the only code that can apply it.
async function blockScriptRequests(page: Page) {
    await page.route('**/*', (route) =>
        route.request().resourceType() === 'script' ? route.abort() : route.fallback()
    )
}

test.describe('theme on load', () => {
    test('applies a stored dark theme', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('tracksy-theme', 'dark'))
        await blockScriptRequests(page)

        await page.goto(appPath)

        await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    })

    test('follows a dark system preference without a stored theme', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'dark' })
        await blockScriptRequests(page)

        await page.goto(appPath)

        await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    })

    test('follows a dark system preference over an unknown stored theme', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('tracksy-theme', 'unknown'))
        await page.emulateMedia({ colorScheme: 'dark' })
        await blockScriptRequests(page)

        await page.goto(appPath)

        await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    })

    test('keeps a stored light theme over a dark system preference', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('tracksy-theme', 'light'))
        await page.emulateMedia({ colorScheme: 'dark' })
        await blockScriptRequests(page)

        await page.goto(appPath)

        await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
    })
})

test('loads the page without failed requests', async ({ page }) => {
    const failures: string[] = []
    page.on('requestfailed', (request) => failures.push(`${request.url()} (${request.failure()?.errorText})`))
    page.on('response', (response) => {
        if (response.status() >= 400) failures.push(`${response.url()} (HTTP ${response.status()})`)
    })

    await page.goto(appPath)
    await page.waitForLoadState('networkidle')

    expect(failures).toEqual([])
})
