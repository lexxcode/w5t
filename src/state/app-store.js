import { loadProgress, saveProgress } from '../storage/progress-storage.js'
import { reduceAppState } from './app-state.js'
import { createStore } from './store.js'

export const appStore = createStore(reduceAppState, loadProgress())

appStore.subscribe(saveProgress)
