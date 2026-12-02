import './styles/tokens.css'
import './styles/base.css'
import { AppShell } from './components/app-shell.js'
import { HistoryScreen } from './components/history-screen.js'
import { LevelScreen } from './components/level-screen.js'
import { RestScreen } from './components/rest-screen.js'
import { ResultScreen } from './components/result-screen.js'
import { SetScreen } from './components/set-screen.js'
import { SettingsScreen } from './components/settings-screen.js'
import { TabBar } from './components/tab-bar.js'
import { TodayScreen } from './components/today-screen.js'
import { blockPinchZoom } from './device/pinch-zoom.js'
import { keepScreenOnDuringWorkouts } from './device/screen-wake-lock.js'
import { appStore } from './state/app-store.js'

const registerServiceWorker = () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)

customElements.define('w5t-tab-bar', TabBar)
customElements.define('w5t-today-screen', TodayScreen)
customElements.define('w5t-level-screen', LevelScreen)
customElements.define('w5t-history-screen', HistoryScreen)
customElements.define('w5t-settings-screen', SettingsScreen)
customElements.define('w5t-set-screen', SetScreen)
customElements.define('w5t-rest-screen', RestScreen)
customElements.define('w5t-result-screen', ResultScreen)
customElements.define('w5t-app', AppShell)

navigator.storage.persist()
blockPinchZoom()
keepScreenOnDuringWorkouts(appStore)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    registerServiceWorker()
}
