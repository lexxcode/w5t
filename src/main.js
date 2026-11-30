import './styles/tokens.css'
import './styles/base.css'
import { AppShell } from './components/app-shell.js'
import { TabBar } from './components/tab-bar.js'

const registerServiceWorker = () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)

customElements.define('w5t-tab-bar', TabBar)
customElements.define('w5t-app', AppShell)

navigator.storage.persist()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    registerServiceWorker()
}
