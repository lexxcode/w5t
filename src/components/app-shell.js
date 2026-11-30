import { getText, pickLanguage } from '../i18n/language.js'
import { readTab } from '../router.js'
import { appStore } from '../state/app-store.js'
import styles from './app-shell.css?inline'
import { createStyleSheet } from './create-style-sheet.js'

const styleSheet = createStyleSheet(styles)

export class AppShell extends HTMLElement {
    #title = document.createElement('h1')
    #tabBar = document.createElement('w5t-tab-bar')
    #stopWatchingState = null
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
        window.addEventListener('hashchange', this.#showCurrentTab)
        this.#stopWatchingState = appStore.subscribe(this.#showCurrentTab)
        this.#showCurrentTab()
    }

    disconnectedCallback() {
        window.removeEventListener('hashchange', this.#showCurrentTab)
        this.#stopWatchingState()
    }

    #render(tab) {
        const language = appStore.getState().settings.language ?? pickLanguage(navigator.languages)
        const tabName = getText(language, `tab.${tab}`)
        document.documentElement.lang = language
        document.title = `${tabName} · w5t`
        this.#title.textContent = tabName
        this.#tabBar.update({ currentTab: tab, language })
    }
}
