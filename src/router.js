export const tabs = ['today', 'history', 'settings']

const routes = [...tabs, 'level']

export const readRoute = (hash) => {
    const name = hash.replace(/^#/, '')
    return routes.includes(name) ? name : tabs[0]
}
