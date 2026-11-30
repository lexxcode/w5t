import { formatSets, formatShortDate, formatWeekdayDate } from '../i18n/format.js'
import { getText } from '../i18n/language.js'
import { countReps, getPlannedReps } from '../program/pullups.js'
import { appStore } from '../state/app-store.js'
import { createStyleSheet } from './create-style-sheet.js'
import { createScreenRoot, fillTexts } from './screen-root.js'
import styles from './today-screen.css?inline'

const styleSheet = createStyleSheet(styles)

const template = `
    <div class="header muted"><span data-part="date"></span><span data-text="today.program"></span></div>
    <div class="level">
        <div>
            <p class="label" data-text="today.currentLevel"></p>
            <div class="figure level-figure" data-part="level"></div>
        </div>
        <a class="pill-button" href="#level" data-text="today.changeLevel"></a>
    </div>
    <figure class="card sets" data-part="sets">
        <ol class="bars" data-part="bars" aria-hidden="true"></ol>
    </figure>
    <dl class="stats">
        <div><dt data-text="today.total"></dt><dd data-part="total"></dd></div>
        <div><dt data-text="today.lastWorkout"></dt><dd data-part="lastWorkout"></dd></div>
    </dl>
    <div class="spacer"></div>
    <button class="primary-button" type="button" data-part="start" data-text="today.start"></button>
`

const renderBar = (reps, index, mostReps) => `
    <li>
        <span class="hang" style="--share: ${reps / mostReps}"></span>
        <span class="figure reps">${reps}</span>
        <span class="set-number">${index + 1}</span>
    </li>
`

export class TodayScreen extends HTMLElement {
    #root
    #parts

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        parts.start.addEventListener('click', () => appStore.dispatch({ type: 'startWorkout' }))
    }

    update({ state, language }) {
        const plannedReps = getPlannedReps(state.level)
        const mostReps = Math.max(...plannedReps)
        const [lastWorkout] = state.history
        fillTexts(this.#root, language)
        this.#parts.date.textContent = formatWeekdayDate(language, new Date())
        this.#parts.level.textContent = state.level
        this.#parts.sets.setAttribute('aria-label', getText(language, 'today.sets', { level: state.level, sets: formatSets(plannedReps) }))
        this.#parts.bars.innerHTML = plannedReps.map((reps, index) => renderBar(reps, index, mostReps)).join('')
        this.#parts.total.textContent = countReps(plannedReps)
        this.#parts.lastWorkout.textContent = lastWorkout ? formatShortDate(language, lastWorkout.finishedAt) : getText(language, 'today.noWorkout')
    }
}
