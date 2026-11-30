import browserslist from 'browserslist'
import { defineConfig } from 'vitest/config'

const buildTargetNames = {
    chrome: 'chrome',
    firefox: 'firefox',
    safari: 'safari',
    ios_saf: 'ios',
}

const toBuildTarget = (browser) => {
    const [name, versionRange] = browser.split(' ')
    const targetName = buildTargetNames[name]
    if (!targetName) {
        throw new Error(`Browser "${name}" from .browserslistrc has no Vite build target`)
    }
    const [lowestVersion] = versionRange.split('-')
    return `${targetName}${lowestVersion}`
}

const readBuildTargets = () => browserslist(undefined, { path: import.meta.dirname }).map(toBuildTarget)

export default defineConfig({
    build: {
        target: readBuildTargets(),
        modulePreload: { polyfill: false },
    },
    test: {
        environment: 'node',
        include: ['src/**/*.test.js'],
    },
})
