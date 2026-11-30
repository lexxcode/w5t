const repsBySet = [
    (level) => 5 + level - Math.floor((level - 1) / 3),
    (level) => 6 + Math.floor((level - 1) / 3),
    (level) => 4 + Math.floor((level + 1) / 3),
    (level) => 4 + Math.floor(level / 3),
    (level) => 4 + Math.floor((level - 1) / 3),
]

export const firstLevel = 1

export const isValidLevel = (level) => Number.isInteger(level) && level >= firstLevel

export const getPlannedReps = (level) => {
    if (!isValidLevel(level)) {
        throw new Error(`Level must be a whole number from ${firstLevel}, got ${level}`)
    }
    return repsBySet.map((getReps) => getReps(level))
}

export const countReps = (reps) => reps.reduce((total, count) => total + count, 0)

export const isEverySetDone = (plannedReps, doneReps) => doneReps.length === plannedReps.length
    && plannedReps.every((planned, index) => doneReps[index] >= planned)

export const getNextLevel = (level, plannedReps, doneReps) => (isEverySetDone(plannedReps, doneReps) ? level + 1 : level)
