import { formatSets } from '../i18n/format.js'
import { getText } from '../i18n/language.js'
import { countReps, firstLevel, getPlannedReps } from '../program/pullups.js'
import { appStore } from '../state/app-store.js'
import { createStyleSheet } from './create-style-sheet.js'
import styles from './level-screen.css?inline'
import { createScreenRoot, fillTexts, icons } from './screen-root.js'

const styleSheet = createStyleSheet(styles)

const levelsBeforePicked = 2
const levelsShown = 6

const template = `
    <div class="top-bar">
        <a class="round-button" href="#today" data-label="level.back">${icons.back}</a>
        <h1 class="title-small" data-text="level.title"></h1>
        <span></span>
    </div>
    <div class="card picker">
        <button class="round-button is-quiet" type="button" data-part="lower" data-label="level.lower">−</button>
        <div class="picked" aria-live="polite">
            <div class="figure picked-level" data-part="level"></div>
            <div class="muted picked-summary" data-part="summary"></div>
        </div>
        <button class="round-button is-quiet" type="button" data-part="higher" data-label="level.higher">+</button>
    </div>
    <ol class="list" data-part="levels"></ol>
    <p class="muted hint" data-text="level.hint"></p>
    <div class="spacer"></div>
    <button class="primary-button" type="button" data-part="confirm"></button>
`

const readShownLevels = (pickedLevel) => {
    const firstShown = Math.max(firstLevel, pickedLevel - levelsBeforePicked)
    return Array.from({ length: levelsShown }, (_, index) => firstShown + index)
}

const renderLevelRow = (level, { pickedLevel, currentLevel, language }) => {
    const plannedReps = getPlannedReps(level)
    const currentChip = level === currentLevel ? `<span class="chip">${getText(language, 'level.current')}</span>` : ''
    return `
        <li>
            <button class="level-row" type="button" data-level="${level}" aria-pressed="${level === pickedLevel}">
                <span class="figure">${level}</span>
                <span class="sets">${formatSets(plannedReps)}</span>
                ${currentChip}
                <span>${countReps(plannedReps)}</span>
            </button>
        </li>
    `
}

export class LevelScreen extends HTMLElement {
    #root
    #parts
    #pickedLevel = null
    #state = null
    #language = null

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        parts.lower.addEventListener('click', () => this.#pick(this.#pickedLevel - 1))
        parts.higher.addEventListener('click', () => this.#pick(this.#pickedLevel + 1))
        parts.levels.addEventListener('click', (event) => {
            const row = event.target.closest('[data-level]')
            if (row) {
                this.#pick(Number(row.dataset.level))
                this.#parts.levels.querySelector(`[data-level="${row.dataset.level}"]`).focus()
            }
        })
        parts.confirm.addEventListener('click', () => {
            appStore.dispatch({ type: 'setLevel', level: this.#pickedLevel })
            location.hash = 'today'
        })
    }

    disconnectedCallback() {
        this.#pickedLevel = null
    }

    update({ state, language }) {
        this.#state = state
        this.#language = language
        this.#pickedLevel ??= state.level
        this.#render()
    }

    #pick(level) {
        this.#pickedLevel = Math.max(firstLevel, level)
        this.#render()
    }

    #render() {
        const pickedLevel = this.#pickedLevel
        const language = this.#language
        const plannedReps = getPlannedReps(pickedLevel)
        fillTexts(this.#root, language)
        this.#parts.level.textContent = pickedLevel
        this.#parts.summary.textContent = getText(language, 'level.summary', { sets: formatSets(plannedReps), total: countReps(plannedReps) })
        this.#parts.lower.disabled = pickedLevel === firstLevel
        this.#parts.levels.innerHTML = readShownLevels(pickedLevel)
            .map((level) => renderLevelRow(level, { pickedLevel, currentLevel: this.#state.level, language }))
            .join('')
        this.#parts.confirm.textContent = getText(language, 'level.confirm', { level: pickedLevel })
    }
}
