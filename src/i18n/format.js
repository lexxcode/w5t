const secondsPerMinute = 60

export const formatDuration = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / secondsPerMinute)
    const seconds = String(totalSeconds % secondsPerMinute).padStart(2, '0')
    return `${minutes}:${seconds}`
}

export const formatSets = (reps) => reps.join('·')

const capitalize = (text, language) => text.charAt(0).toLocaleUpperCase(language) + text.slice(1)

export const formatWeekdayDate = (language, date) => capitalize(
    new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(date),
    language,
)

export const formatDate = (language, isoDate) => new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(new Date(isoDate))

export const formatShortDate = (language, isoDate) => new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(new Date(isoDate))
