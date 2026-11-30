import { getText } from '../i18n/language.js'
import { appStore } from '../state/app-store.js'
import { icons } from './screen-root.js'

export const workoutTopBarTemplate = `
    <div class="top-bar">
        <button class="round-button" type="button" data-part="abort" data-label="workout.abort">${icons.close}</button>
        <span data-part="levelName"></span>
        <span></span>
    </div>
    <div class="card abort-panel" data-part="abortPanel" role="group" hidden>
        <p data-text="workout.abortQuestion"></p>
        <div class="abort-buttons">
            <button class="pill-button" type="button" data-part="abortNo" data-text="workout.abortNo"></button>
            <button class="pill-button is-danger" type="button" data-part="abortYes" data-text="workout.abortYes"></button>
        </div>
    </div>
`

export const setUpWorkoutTopBar = (parts) => {
    parts.abort.addEventListener('click', () => {
        parts.abortPanel.hidden = false
        parts.abortNo.focus()
    })
    parts.abortNo.addEventListener('click', () => {
        parts.abortPanel.hidden = true
        parts.abort.focus()
    })
    parts.abortYes.addEventListener('click', () => appStore.dispatch({ type: 'closeWorkout' }))
}

export const updateWorkoutTopBar = (parts, workout, language) => {
    parts.levelName.textContent = getText(language, 'common.level', { level: workout.level })
}

const renderProgressItem = (plannedReps, index, doneReps) => {
    if (index < doneReps.length) {
        const mark = doneReps[index] >= plannedReps ? ' ✓' : ''
        return `<li class="is-done">${doneReps[index]}${mark}</li>`
    }
    const currentClass = index === doneReps.length ? ' class="is-current"' : ''
    return `<li${currentClass}>${plannedReps}</li>`
}

export const updateSetProgress = (list, workout, language, { isCurrentShown }) => {
    const doneReps = workout.doneReps
    list.innerHTML = workout.plannedReps
        .map((plannedReps, index) => renderProgressItem(plannedReps, index, doneReps))
        .join('')
    if (!isCurrentShown) {
        list.querySelector('.is-current')?.classList.remove('is-current')
    }
    list.setAttribute('aria-label', getText(language, 'workout.progress', { done: doneReps.length, count: workout.plannedReps.length }))
}
