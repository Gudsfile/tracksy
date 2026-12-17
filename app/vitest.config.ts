/// <reference types="vitest" />
import { getViteConfig } from 'astro/config'
import { coverageConfigDefaults } from 'vitest/config'

const config = getViteConfig({
    // https://docs.astro.build/en/guides/testing/#vitest
    test: {
        environment: 'jsdom',
        setupFiles: ['vitest-leak-detector/setup', './vitest.setupFiles.ts'],
        reporters: ['default', 'vitest-leak-detector/reporter'],
        include: ['**/*.test.?(c|m)[jt]s?(x)'],
        exclude: ['**/node_modules/**'],
        sequence: { shuffle: true },
        passWithNoTests: false,
        coverage: {
            reporter: ['text'],
            thresholds: {
                statements: 87,
                branches: 79,
                functions: 85,
                lines: 88,
            },
            exclude: [
                ...coverageConfigDefaults.exclude,
                'astro.config.*',
                'tailwind.config.*',
            ],
        },
        restoreMocks: true,
    },
})

/**
 * We disable this rule because vitest expect default export
 * @see https://vitest.dev/config/
 */
// eslint-disable-next-line import/no-default-export
export default config
