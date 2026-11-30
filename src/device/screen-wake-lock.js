const isWorkoutRunning = (state) => state.workout !== null && state.workout.phase !== 'done'

export const keepScreenOnDuringWorkouts = (store) => {
    let wakeLock = null
    let isRequesting = false

    const releaseWakeLock = () => {
        wakeLock?.release()
        wakeLock = null
    }

    const requestWakeLock = async () => {
        if (wakeLock !== null || isRequesting || document.visibilityState !== 'visible') {
            return
        }
        isRequesting = true
        try {
            wakeLock = await navigator.wakeLock.request('screen')
            wakeLock.addEventListener('release', () => {
                wakeLock = null
            })
        } catch (error) {
            console.warn('The screen may turn off during the workout:', error.message)
        } finally {
            isRequesting = false
        }
        if (!isWorkoutRunning(store.getState())) {
            releaseWakeLock()
        }
    }

    const followWorkout = () => {
        if (isWorkoutRunning(store.getState())) {
            requestWakeLock()
        } else {
            releaseWakeLock()
        }
    }

    store.subscribe(followWorkout)
    document.addEventListener('visibilitychange', followWorkout)
    followWorkout()
}
