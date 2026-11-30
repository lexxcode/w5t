import { getText } from '../i18n/language.js'
import { tabs } from '../router.js'
import { createStyleSheet } from './create-style-sheet.js'
import styles from './tab-bar.css?inline'

const styleSheet = createStyleSheet(styles)

const iconPaths = {
    today: '<path d="M3 5h18"/><path d="M8 5v5a4 4 0 0 0 8 0V5"/><path d="M12 14v6"/>',
    history: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>',
    settings: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/>',
}

const createIcon = (tab) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${iconPaths[tab]}</svg>`

export class TabBar extends HTMLElement {
    #nav = document.createElement('nav')
    #links = new Map()

    constructor() {
        super()
        tabs.forEach((tab) => {
            const link = document.createElement('a')
            link.href = `#${tab}`
            link.innerHTML = `${createIcon(tab)}<span></span>`
            this.#links.set(tab, link)
            this.#nav.append(link)
        })
        const root = this.attachShadow({ mode: 'open' })
        root.adoptedStyleSheets = [styleSheet]
        root.append(this.#nav)
    }

    update({ currentTab, language }) {
        this.#nav.setAttribute('aria-label', getText(language, 'tabBar.label'))
        this.#links.forEach((link, tab) => {
            link.querySelector('span').textContent = getText(language, `tab.${tab}`)
            if (tab === currentTab) {
                link.setAttribute('aria-current', 'page')
            } else {
                link.removeAttribute('aria-current')
            }
        })
    }
}
