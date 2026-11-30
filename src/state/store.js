export const createStore = (reduce, initialState) => {
    let state = initialState
    const listeners = new Set()

    return {
        getState: () => state,
        dispatch: (action) => {
            state = reduce(state, { ...action, now: Date.now() })
            listeners.forEach((listener) => listener(state))
        },
        subscribe: (listener) => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
    }
}
