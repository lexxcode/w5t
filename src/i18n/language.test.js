import { describe, expect, it } from 'vitest'
import { dictionaries } from './dictionaries.js'
import { getCountText, getText, pickLanguage } from './language.js'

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

describe('getText with values', () => {
    it('puts the values into the text', () => {
        expect(getText('en', 'workout.setOf', { number: 3, count: 5 })).toBe('Set 3 of 5')
    })

    it('fails loudly on a missing value', () => {
        expect(() => getText('en', 'workout.setOf', { number: 3 })).toThrow('Text "workout.setOf" needs a value for "count"')
    })
})

describe('getCountText', () => {
    it.each([
        [1, '1 повторение'],
        [3, '3 повторения'],
        [5, '5 повторений'],
        [11, '11 повторений'],
        [21, '21 повторение'],
    ])('uses the Russian form for %i', (count, text) => {
        expect(getCountText('ru', 'common.reps', count)).toBe(text)
    })

    it('uses the English form', () => {
        expect(getCountText('en', 'common.reps', 1)).toBe('1 rep')
        expect(getCountText('en', 'common.reps', 6)).toBe('6 reps')
    })
})

const pluralFormPattern = /\.(zero|one|two|few|many|other)$/

const readTextNames = (dictionary) => [...new Set(Object.keys(dictionary).map((key) => key.replace(pluralFormPattern, '')))].sort()

describe('dictionaries', () => {
    it('have the same texts in every language', () => {
        const [first, ...others] = Object.values(dictionaries).map(readTextNames)
        others.forEach((names) => expect(names).toEqual(first))
    })

    it('give every counted text an "other" form', () => {
        Object.values(dictionaries).forEach((dictionary) => {
            const countedNames = Object.keys(dictionary).filter((key) => pluralFormPattern.test(key)).map((key) => key.replace(pluralFormPattern, ''))
            countedNames.forEach((name) => expect(dictionary).toHaveProperty([`${name}.other`]))
        })
    })
})
