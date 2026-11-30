import { dictionaries } from './dictionaries.js'

const defaultLanguage = 'en'

export const supportedLanguages = Object.keys(dictionaries)

export const pickLanguage = (preferredLanguages) => {
    const baseLanguages = preferredLanguages.map((tag) => tag.toLowerCase().split('-')[0])
    return baseLanguages.find((language) => supportedLanguages.includes(language)) ?? defaultLanguage
}

const fillValues = (text, values, key) => text.replace(/\{(\w+)\}/g, (placeholder, name) => {
    if (!(name in values)) {
        throw new Error(`Text "${key}" needs a value for "${name}"`)
    }
    return String(values[name])
})

export const getText = (language, key, values = {}) => {
    const text = dictionaries[language]?.[key]
    if (text === undefined) {
        throw new Error(`No "${language}" text for "${key}"`)
    }
    return fillValues(text, values, key)
}

export const getCountText = (language, key, count) => {
    const form = new Intl.PluralRules(language).select(count)
    const formKey = `${key}.${form}`
    const textKey = dictionaries[language]?.[formKey] === undefined ? `${key}.other` : formKey
    return getText(language, textKey, { count })
}
