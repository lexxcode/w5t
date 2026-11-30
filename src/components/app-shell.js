import { getText, pickLanguage } from '../i18n/language.js'
import { readRoute, tabs } from '../router.js'
import { appStore } from '../state/app-store.js'
import styles from './app-shell.css?inline'
import { createStyleSheet } from './create-style-sheet.js'

const styleSheet = createStyleSheet(styles)

const screenTags = {
    today: 'w5t-today-screen',
    level: 'w5t-level-screen',
    history: 'w5t-history-screen',
    settings: 'w5t-settings-screen',
    set: 'w5t-set-screen',
    rest: 'w5t-rest-screen',
    done: 'w5t-result-screen',
}

const titleKeys = {
    today: 'tab.today',
    level: 'level.title',
    history: 'tab.history',
    settings: 'tab.settings',
    set: 'workout.title',
    rest: 'workout.title',
    done: 'workout.title',
}

const readView = (state) => (state.workout ? state.workout.phase : readRoute(location.hash))

export class AppShell extends HTMLElement {
    #main = document.createElement('main')
    #tabBar = document.createElement('w5t-tab-bar')
    #screen = null
    #view = null
    #stopWatchingState = null
    #render = () => {
        const state = appStore.getState()
        const language = state.settings.language ?? pickLanguage(navigator.languages)
        const view = readView(state)
        if (view !== this.#view) {
            this.#showScreen(view)
        }
        this.#screen.update({ state, language })
        const isTab = tabs.includes(view)
        this.#tabBar.hidden = !isTab
        if (isTab) {
            this.#tabBar.update({ currentTab: view, language })
        }
        document.documentElement.lang = language
        document.title = `${getText(language, titleKeys[view])} · w5t`
    }

    constructor() {
        super()
        const root = this.attachShadow({ mode: 'open' })
        root.adoptedStyleSheets = [styleSheet]
        root.append(this.#main, this.#tabBar)
    }

    connectedCallback() {
        window.addEventListener('hashchange', this.#render)
        this.#stopWatchingState = appStore.subscribe(this.#render)
        this.#render()
    }

    disconnectedCallback() {
        window.removeEventListener('hashchange', this.#render)
        this.#stopWatchingState()
    }

    #showScreen(view) {
        this.#view = view
        this.#screen = document.createElement(screenTags[view])
        this.#main.replaceChildren(this.#screen)
        this.dataset.view = view
        window.scrollTo(0, 0)
    }
}
