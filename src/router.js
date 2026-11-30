export const tabs = ['today', 'history', 'settings']

export const readTab = (hash) => {
    const name = hash.replace(/^#/, '')
    return tabs.includes(name) ? name : tabs[0]
}
