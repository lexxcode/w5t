import { describe, expect, it } from 'vitest'
import { dictionaries } from './dictionaries.js'
import { getText, pickLanguage } from './language.js'

describe('pickLanguage', () => {
    it('takes the first supported language from the browser list', () => {
        expect(pickLanguage(['de-DE', 'ru-RU', 'en-US'])).toBe('ru')
    })

    it('ignores letter case and region', () => {
        expect(pickLanguage(['EN-gb'])).toBe('en')
    })

    it('falls back to English when nothing is supported', () => {
        expect(pickLanguage(['de', 'fr'])).toBe('en')
        expect(pickLanguage([])).toBe('en')
    })
})

describe('getText', () => {
    it('returns the text in the chosen language', () => {
        expect(getText('ru', 'tab.history')).toBe('История')
        expect(getText('en', 'tab.history')).toBe('History')
    })

    it('fails loudly on a missing key', () => {
        expect(() => getText('en', 'tab.missing')).toThrow('No "en" text for "tab.missing"')
    })
})

describe('dictionaries', () => {
    it('have the same keys in every language', () => {
        const [first, ...others] = Object.values(dictionaries).map((dictionary) => Object.keys(dictionary).sort())
        others.forEach((keys) => expect(keys).toEqual(first))
    })
})
