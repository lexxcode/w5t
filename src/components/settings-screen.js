import { formatDuration } from '../i18n/format.js'
import { longestRestSeconds, restStepSeconds, shortestRestSeconds } from '../settings/settings.js'
import { appStore } from '../state/app-store.js'
import { createStyleSheet } from './create-style-sheet.js'
import { createScreenRoot, fillTexts } from './screen-root.js'
import styles from './settings-screen.css?inline'

const styleSheet = createStyleSheet(styles)

const systemLanguage = 'system'

const template = `
    <h1 class="title" data-text="tab.settings"></h1>
    <section>
        <h2 class="label" id="language-title" data-text="settings.language"></h2>
        <div class="segments" role="group" aria-labelledby="language-title" data-part="languages">
            <button type="button" data-language="${systemLanguage}" data-text="settings.languageSystem"></button>
            <button type="button" data-language="ru" lang="ru">Русский</button>
            <button type="button" data-language="en" lang="en">English</button>
        </div>
    </section>
    <section>
        <h2 class="label" data-text="settings.workout"></h2>
        <ul class="list">
            <li class="row">
                <span class="row-text">
                    <span id="rest-timer-title" data-text="settings.restTimer"></span>
                    <span class="muted small" id="rest-timer-hint" data-text="settings.restTimerHint"></span>
                </span>
                <button class="switch" type="button" role="switch" data-part="restTimer" aria-labelledby="rest-timer-title" aria-describedby="rest-timer-hint"><span></span></button>
            </li>
            <li class="row">
                <span class="row-text" id="rest-time-title" data-text="settings.restTime"></span>
                <button class="round-button is-quiet" type="button" data-part="shorter" data-label="settings.shorterRest">−</button>
                <output class="figure rest-time" data-part="restTime" aria-labelledby="rest-time-title"></output>
                <button class="round-button is-quiet" type="button" data-part="longer" data-label="settings.longerRest">+</button>
            </li>
        </ul>
    </section>
    <section>
        <h2 class="label" data-text="settings.data"></h2>
        <div class="card data">
            <p data-text="settings.dataLocal"></p>
            <p class="muted small" data-text="settings.theme"></p>
        </div>
    </section>
`

export class SettingsScreen extends HTMLElement {
    #root
    #parts
    #settings = null

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        parts.languages.addEventListener('click', (event) => {
            const button = event.target.closest('[data-language]')
            if (button) {
                const language = button.dataset.language === systemLanguage ? null : button.dataset.language
                appStore.dispatch({ type: 'setLanguage', language })
            }
        })
        parts.restTimer.addEventListener('click', () => appStore.dispatch({ type: 'setRestTimer', isOn: !this.#settings.isRestTimerOn }))
        parts.shorter.addEventListener('click', () => this.#changeRestSeconds(-restStepSeconds))
        parts.longer.addEventListener('click', () => this.#changeRestSeconds(restStepSeconds))
    }

    update({ state, language }) {
        const { settings } = state
        const parts = this.#parts
        const chosenLanguage = settings.language ?? systemLanguage
        this.#settings = settings
        fillTexts(this.#root, language)
        parts.languages.querySelectorAll('[data-language]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.language === chosenLanguage))
        })
        parts.restTimer.setAttribute('aria-checked', String(settings.isRestTimerOn))
        parts.restTime.textContent = formatDuration(settings.restSeconds)
        parts.shorter.disabled = !settings.isRestTimerOn || settings.restSeconds <= shortestRestSeconds
        parts.longer.disabled = !settings.isRestTimerOn || settings.restSeconds >= longestRestSeconds
        parts.restTime.classList.toggle('muted', !settings.isRestTimerOn)
    }

    #changeRestSeconds(change) {
        appStore.dispatch({ type: 'setRestSeconds', seconds: this.#settings.restSeconds + change })
    }
}
