import { formatDate, formatSets } from '../i18n/format.js'
import { getText } from '../i18n/language.js'
import { countReps, isEverySetDone } from '../program/pullups.js'
import { createStyleSheet } from './create-style-sheet.js'
import styles from './history-screen.css?inline'
import { createScreenRoot, fillTexts } from './screen-root.js'

const styleSheet = createStyleSheet(styles)

const template = `
    <h1 class="title" data-text="tab.history"></h1>
    <dl class="stats" data-part="stats">
        <div><dt data-text="history.workouts"></dt><dd data-part="workoutCount"></dd></div>
        <div><dt data-text="history.levels"></dt><dd data-part="levels"></dd></div>
        <div><dt data-text="history.reps"></dt><dd data-part="repCount"></dd></div>
    </dl>
    <ol class="list" data-part="entries"></ol>
    <p class="card empty muted" data-part="empty" data-text="history.empty"></p>
`

const renderEntry = (entry, language) => {
    const isLevelUp = isEverySetDone(entry.plannedReps, entry.doneReps)
    const chipClass = isLevelUp ? 'is-success' : 'is-warning'
    const chipText = getText(language, isLevelUp ? 'history.levelUp' : 'history.repeat')
    const result = getText(language, 'common.repsOf', { done: countReps(entry.doneReps), planned: countReps(entry.plannedReps) })
    return `
        <li class="entry">
            <span class="figure entry-level" aria-label="${getText(language, 'common.level', { level: entry.level })}">${entry.level}</span>
            <span class="entry-main">
                <span class="entry-date">${formatDate(language, entry.finishedAt)}</span>
                <span class="muted entry-sets">${formatSets(entry.doneReps)}</span>
            </span>
            <span class="entry-result">${result}<span class="chip ${chipClass}">${chipText}</span></span>
        </li>
    `
}

export class HistoryScreen extends HTMLElement {
    #root
    #parts

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
    }

    update({ state, language }) {
        const { history } = state
        const hasHistory = history.length > 0
        const parts = this.#parts
        fillTexts(this.#root, language)
        parts.stats.hidden = !hasHistory
        parts.entries.hidden = !hasHistory
        parts.empty.hidden = hasHistory
        if (!hasHistory) {
            return
        }
        parts.workoutCount.textContent = history.length
        const firstLevel = history.at(-1).level
        parts.levels.textContent = firstLevel === state.level ? state.level : `${firstLevel} → ${state.level}`
        parts.repCount.textContent = countReps(history.map((entry) => countReps(entry.doneReps)))
        parts.entries.innerHTML = history.map((entry) => renderEntry(entry, language)).join('')
    }
}
