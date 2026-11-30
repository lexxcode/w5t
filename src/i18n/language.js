import { dictionaries } from './dictionaries.js'

const defaultLanguage = 'en'

export const supportedLanguages = Object.keys(dictionaries)

export const pickLanguage = (preferredLanguages) => {
    const baseLanguages = preferredLanguages.map((tag) => tag.toLowerCase().split('-')[0])
    return baseLanguages.find((language) => supportedLanguages.includes(language)) ?? defaultLanguage
}

export const getText = (language, key) => {
    const text = dictionaries[language]?.[key]
    if (text === undefined) {
        throw new Error(`No "${language}" text for "${key}"`)
    }
    return text
}
