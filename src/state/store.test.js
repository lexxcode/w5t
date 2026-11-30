import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createStore } from './store.js'

const reduceCounter = (state, action) => (action.type === 'add' ? { count: state.count + action.amount, lastChangedAt: action.now } : state)

describe('createStore', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(Date.UTC(2026, 11, 1, 18, 30, 0))
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('starts with the initial state', () => {
        expect(createStore(reduceCounter, { count: 0 }).getState()).toEqual({ count: 0 })
    })

    it('applies actions with the current time', () => {
        const store = createStore(reduceCounter, { count: 0 })
        store.dispatch({ type: 'add', amount: 2 })
        expect(store.getState()).toEqual({ count: 2, lastChangedAt: Date.UTC(2026, 11, 1, 18, 30, 0) })
    })

    it('tells subscribers about every new state until they unsubscribe', () => {
        const store = createStore(reduceCounter, { count: 0 })
        const listener = vi.fn()
        const unsubscribe = store.subscribe(listener)
        store.dispatch({ type: 'add', amount: 1 })
        unsubscribe()
        store.dispatch({ type: 'add', amount: 1 })
        expect(listener).toHaveBeenCalledTimes(1)
        expect(listener).toHaveBeenCalledWith(expect.objectContaining({ count: 1 }))
    })

    it('keeps the state and notifies no one when an action fails', () => {
        const store = createStore(() => {
            throw new Error('Rejected')
        }, { count: 0 })
        const listener = vi.fn()
        store.subscribe(listener)
        expect(() => store.dispatch({ type: 'add', amount: 1 })).toThrow('Rejected')
        expect(store.getState()).toEqual({ count: 0 })
        expect(listener).not.toHaveBeenCalled()
    })
})
