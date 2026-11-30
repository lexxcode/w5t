import { supportedLanguages } from '../i18n/language.js'

export const restStepSeconds = 15

export const shortestRestSeconds = 15
export const longestRestSeconds = 300

export const defaultSettings = {
    language: null,
    isRestTimerOn: true,
    restSeconds: 90,
}

export const isValidLanguageChoice = (language) => language === null || supportedLanguages.includes(language)

export const isValidRestSeconds = (seconds) => Number.isInteger(seconds)
    && seconds >= shortestRestSeconds
    && seconds <= longestRestSeconds
    && seconds % restStepSeconds === 0
