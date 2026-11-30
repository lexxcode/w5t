import { formatDuration } from '../i18n/format.js'
import { getText } from '../i18n/language.js'
import { appStore } from '../state/app-store.js'
import { readRestSecondsLeft, readRestSecondsTotal } from '../workout/workout.js'
import { createStyleSheet } from './create-style-sheet.js'
import styles from './rest-screen.css?inline'
import { createScreenRoot, fillTexts } from './screen-root.js'
import { setUpWorkoutTopBar, updateSetProgress, updateWorkoutTopBar, workoutTopBarTemplate } from './workout-controls.js'

const styleSheet = createStyleSheet(styles)

const ringRadius = 130
const ringLength = 2 * Math.PI * ringRadius
const tickMilliseconds = 250
const restOverVibration = [200, 100, 200]

const template = `
    ${workoutTopBarTemplate}
    <ol class="set-progress" data-part="progress"></ol>
    <div class="timer">
        <p class="label" data-part="heading" aria-live="polite"></p>
        <div class="ring">
            <svg viewBox="0 0 280 280" aria-hidden="true">
                <circle class="track" cx="140" cy="140" r="${ringRadius}"></circle>
                <circle class="left" cx="140" cy="140" r="${ringRadius}" data-part="ring"></circle>
            </svg>
            <div class="time">
                <div class="figure seconds-left" data-part="secondsLeft" role="timer"></div>
                <div class="muted" data-part="total"></div>
            </div>
        </div>
        <div class="rest-buttons">
            <button class="pill-button" type="button" data-part="add" data-text="rest.add"></button>
            <button class="pill-button" type="button" data-part="skip"></button>
        </div>
    </div>
    <div class="card next">
        <div>
            <span class="muted" data-text="rest.next"></span>
            <span class="next-set" data-part="nextSet"></span>
        </div>
        <span class="figure next-reps" data-part="nextReps"></span>
    </div>
`

export class RestScreen extends HTMLElement {
    #root
    #parts
    #workout = null
    #language = null
    #timerId = null
    #signaledRestEndsAt = null

    constructor() {
        super()
        const { root, parts } = createScreenRoot(this, styleSheet, template)
        this.#root = root
        this.#parts = parts
        setUpWorkoutTopBar(parts)
        parts.add.addEventListener('click', () => appStore.dispatch({ type: 'addRestTime' }))
        parts.skip.addEventListener('click', () => appStore.dispatch({ type: 'endRest' }))
    }

    connectedCallback() {
        this.#timerId = setInterval(() => this.#renderTime(), tickMilliseconds)
    }

    disconnectedCallback() {
        clearInterval(this.#timerId)
    }

    update({ state, language }) {
        const { workout } = state
        const nextIndex = workout.doneReps.length
        this.#workout = workout
        this.#language = language
        fillTexts(this.#root, language)
        updateWorkoutTopBar(this.#parts, workout, language)
        updateSetProgress(this.#parts.progress, workout, language, { isCurrentShown: false })
        this.#parts.nextSet.textContent = getText(language, 'workout.setOf', { number: nextIndex + 1, count: workout.plannedReps.length })
        this.#parts.nextReps.textContent = workout.plannedReps[nextIndex]
        this.#renderTime()
    }

    #renderTime() {
        const secondsLeft = readRestSecondsLeft(this.#workout, Date.now())
        const secondsTotal = readRestSecondsTotal(this.#workout)
        const isOver = secondsLeft === 0
        if (isOver && this.#signaledRestEndsAt !== this.#workout.restEndsAt) {
            this.#signaledRestEndsAt = this.#workout.restEndsAt
            navigator.vibrate?.(restOverVibration)
        }
        this.toggleAttribute('data-is-over', isOver)
        this.#parts.heading.textContent = getText(this.#language, isOver ? 'rest.over' : 'rest.title')
        this.#parts.secondsLeft.textContent = formatDuration(secondsLeft)
        this.#parts.total.textContent = getText(this.#language, 'rest.of', { time: formatDuration(secondsTotal) })
        this.#parts.ring.style.strokeDasharray = `${ringLength * (secondsLeft / secondsTotal)} ${ringLength}`
        this.#parts.skip.textContent = getText(this.#language, isOver ? 'rest.start' : 'rest.skip')
    }
}
