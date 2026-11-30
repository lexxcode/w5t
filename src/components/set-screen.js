import { getCountText, getText } from '../i18n/language.js'
import { appStore } from '../state/app-store.js'
import { createStyleSheet } from './create-style-sheet.js'
import { createScreenRoot, fillTexts } from './screen-root.js'
import styles from './set-screen.css?inline'
import { setUpWorkoutTopBar, updateSetProgress, updateWorkoutTopBar, workoutTopBarTemplate } from './workout-controls.js'

const styleSheet = createStyleSheet(styles)

const mostReps = 99

const template = `
    ${workoutTopBarTemplate}
    <ol class="set-progress" data-part="progress"></ol>
    <div class="current">
        <p class="label" data-part="setOf"></p>
        <div class="figure planned" data-part="planned"></div>
        <div class="muted reps-word" data-part="repsWord"></div>
    </div>
    <div class="actions">
        <button class="primary-button" type="button" data-part="done"></button>
        <div class="card stepper">
            <button class="round-button is-quiet" type="button" data-part="fewer" data-label="workout.fewer">−</button>
            <output data-part="repsOutput"><span data-text="workout.repsDone"></span>: <span class="figure" data-part="reps"></span></output>
            <button class="round-button is-quiet" type="button" data-part="more" data-label="workout.more">+</button>
        </div>
    </div>
`

export class SetScreen extends HTMLElement {
    #root
    #parts
    #reps = null
    #setIndex = null
    #language = null

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        setUpWorkoutTopBar(parts)
        parts.fewer.addEventListener('click', () => this.#changeReps(-1))
        parts.more.addEventListener('click', () => this.#changeReps(1))
        parts.done.addEventListener('click', () => appStore.dispatch({ type: 'finishSet', reps: this.#reps }))
    }

    update({ state, language }) {
        const { workout } = state
        const setIndex = workout.doneReps.length
        const plannedReps = workout.plannedReps[setIndex]
        if (setIndex !== this.#setIndex) {
            this.#setIndex = setIndex
            this.#reps = plannedReps
        }
        this.#language = language
        fillTexts(this.#root, language)
        updateWorkoutTopBar(this.#parts, workout, language)
        updateSetProgress(this.#parts.progress, workout, language, { isCurrentShown: true })
        this.#parts.setOf.textContent = getText(language, 'workout.setOf', { number: setIndex + 1, count: workout.plannedReps.length })
        this.#parts.planned.textContent = plannedReps
        this.#parts.repsWord.textContent = getCountText(language, 'common.repsWord', plannedReps)
        this.#renderReps()
    }

    #changeReps(change) {
        this.#reps = Math.min(mostReps, Math.max(0, this.#reps + change))
        this.#renderReps()
    }

    #renderReps() {
        this.#parts.reps.textContent = this.#reps
        this.#parts.done.textContent = getText(this.#language, 'workout.done', { reps: this.#reps })
        this.#parts.fewer.disabled = this.#reps === 0
        this.#parts.more.disabled = this.#reps === mostReps
    }
}
