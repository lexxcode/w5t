import { formatSets } from '../i18n/format.js'
import { getText } from '../i18n/language.js'
import { countReps, getPlannedReps } from '../program/pullups.js'
import { appStore } from '../state/app-store.js'
import { createStyleSheet } from './create-style-sheet.js'
import styles from './result-screen.css?inline'
import { createScreenRoot, fillTexts, icons } from './screen-root.js'

const styleSheet = createStyleSheet(styles)

const template = `
    <div class="heading">
        <p class="label" data-part="status"></p>
        <h1 class="title" data-part="title"></h1>
    </div>
    <div class="card level-change">
        <div class="step was" data-part="was"><span data-text="result.was"></span><span class="figure" data-part="wasLevel"></span></div>
        <span data-part="arrow">${icons.arrow}</span>
        <div class="step now"><span data-part="nowLabel"></span><span class="figure" data-part="nowLevel"></span></div>
        <div class="next-time"><span data-text="result.nextTime"></span><span class="figure" data-part="nextSets"></span></div>
    </div>
    <ul class="list results" data-part="sets"></ul>
    <div class="spacer"></div>
    <button class="primary-button" type="button" data-part="close" data-text="result.close"></button>
`

const renderSetRow = (plannedReps, index, doneReps, language) => {
    const shortClass = doneReps[index] < plannedReps ? ' class="is-short"' : ''
    return `
        <li>
            <span class="muted">${getText(language, 'result.set', { number: index + 1 })}</span>
            <span${shortClass}>${getText(language, 'common.repsOf', { done: doneReps[index], planned: plannedReps })}</span>
        </li>
    `
}

export class ResultScreen extends HTMLElement {
    #root
    #parts

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        parts.close.addEventListener('click', () => appStore.dispatch({ type: 'closeWorkout' }))
    }

    update({ state, language }) {
        const { workout } = state
        const isLevelUp = state.level > workout.level
        const parts = this.#parts
        fillTexts(this.#root, language)
        parts.status.textContent = getText(language, isLevelUp ? 'result.allDone' : 'result.short')
        parts.status.classList.toggle('is-success', isLevelUp)
        parts.status.classList.toggle('is-warning', !isLevelUp)
        parts.title.textContent = getText(language, isLevelUp ? 'result.levelUp' : 'result.sameLevel')
        parts.was.hidden = !isLevelUp
        parts.arrow.hidden = !isLevelUp
        parts.wasLevel.textContent = workout.level
        parts.nowLabel.textContent = getText(language, isLevelUp ? 'result.now' : 'result.level')
        parts.nowLevel.textContent = state.level
        parts.nextSets.textContent = formatSets(getPlannedReps(state.level))
        parts.sets.innerHTML = [
            ...workout.plannedReps.map((plannedReps, index) => renderSetRow(plannedReps, index, workout.doneReps, language)),
            `<li class="total"><span>${getText(language, 'result.total')}</span><span class="figure">${countReps(workout.doneReps)}</span></li>`,
        ].join('')
    }
}
