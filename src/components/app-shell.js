import { getText, pickLanguage } from '../i18n/language.js'
import { readTab } from '../router.js'
import styles from './app-shell.css?inline'
import { createStyleSheet } from './create-style-sheet.js'

const styleSheet = createStyleSheet(styles)

export class AppShell extends HTMLElement {
    #language = pickLanguage(navigator.languages)
    #title = document.createElement('h1')
    #tabBar = document.createElement('w5t-tab-bar')
    #showCurrentTab = () => this.#render(readTab(location.hash))

    constructor() {
        super()
        const main = document.createElement('main')
        main.append(this.#title)
        const root = this.attachShadow({ mode: 'open' })
        root.adoptedStyleSheets = [styleSheet]
        root.append(main, this.#tabBar)
    }

    connectedCallback() {
        document.documentElement.lang = this.#language
        window.addEventListener('hashchange', this.#showCurrentTab)
        this.#showCurrentTab()
    }

    disconnectedCallback() {
        window.removeEventListener('hashchange', this.#showCurrentTab)
    }

    #render(tab) {
        const tabName = getText(this.#language, `tab.${tab}`)
        this.#title.textContent = tabName
        document.title = `${tabName} · w5t`
        this.#tabBar.update({ currentTab: tab, language: this.#language })
    }
}
