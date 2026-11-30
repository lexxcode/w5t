import { getText } from '../i18n/language.js'
import { createStyleSheet } from './create-style-sheet.js'
import screenStyles from './screen.css?inline'

const screenStyleSheet = createStyleSheet(screenStyles)

export const createScreenRoot = (element, ownStyleSheet, html) => {
    const root = element.attachShadow({ mode: 'open' })
    root.adoptedStyleSheets = [screenStyleSheet, ownStyleSheet]
    root.innerHTML = html
    const parts = Object.fromEntries([...root.querySelectorAll('[data-part]')].map((node) => [node.dataset.part, node]))
    return { root, parts }
}

export const fillTexts = (root, language) => {
    root.querySelectorAll('[data-text]').forEach((node) => {
        node.textContent = getText(language, node.dataset.text)
    })
    root.querySelectorAll('[data-label]').forEach((node) => {
        node.setAttribute('aria-label', getText(language, node.dataset.label))
    })
}

export const icons = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    arrow: '<svg viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h26"/><path d="M20 4l8 8-8 8"/></svg>',
}
