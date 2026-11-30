# w5t: system plan

w5t is a mobile-first workout app that installs as a PWA. The first program is pull-ups: the user
trains at a level, each level prescribes five sets, and finishing a full workout moves the user to
the next level.

## Decisions

| Topic | Decision |
| --- | --- |
| Platform | Plain JavaScript, Web Components, Vite build, Vitest tests |
| Layout | Mobile first: designed for a 360–430 px wide phone screen, scales up to tablet and desktop |
| Install | Web app manifest, icons, standalone display, works offline through a service worker |
| Data | Stays on the device in `localStorage`, no server, no accounts |
| Language | Russian and English, switchable in settings, first choice taken from the browser language |
| Fonts | System fonts only, no web fonts: nothing to download, works offline at once |
| CSS sizes | Every size in `rem` (1 rem = 16 px by default), so the layout follows the user's text size |
| Scope of v1 | Today's workout, ticking sets, rest timer, level up, workout history, manual level choice |

## Pull-up program

A level is a whole number from 1, with no upper limit. Each level has five sets:

```js
const rep1 = (level) => 5 + level - Math.floor((level - 1) / 3)
const rep2 = (level) => 6 + Math.floor((level - 1) / 3)
const rep3 = (level) => 4 + Math.floor((level + 1) / 3)
const rep4 = (level) => 4 + Math.floor(level / 3)
const rep5 = (level) => 4 + Math.floor((level - 1) / 3)
```

`rep3` uses `(level + 1) / 3`. The original text had `level + 1 / 3`, which divides only 1 by 3.

| Level | Sets | Total |
| --- | --- | --- |
| 1 | 6 · 6 · 4 · 4 · 4 | 24 |
| 2 | 7 · 6 · 5 · 4 · 4 | 26 |
| 3 | 8 · 6 · 5 · 5 · 4 | 28 |
| 4 | 8 · 7 · 5 · 5 · 5 | 30 |
| 10 | 12 · 9 · 7 · 7 · 7 | 42 |

Every level adds exactly 2 reps to the total.

### Level rules

- The user can set the current level at any time, for example to start at a level that matches
  their strength.
- A workout runs at the current level. Each set is either done as prescribed or done with fewer
  reps; the user enters the actual number.
- When every set is done as prescribed, the next workout is offered at level + 1.
- When any set falls short, the level stays the same.
- The history keeps every finished workout with its date, level, prescribed and actual reps.
- The app only records progress. It doesn't plan rest days or suggest when to train next.

### Rest between sets

- The rest timer can be turned off in settings. Then **Done** leads straight to the next set.
- When it is on, the rest time is one value for all sets: 90 s by default, changed in steps of
  15 s, from 15 s to 5 min.
- During rest, **+15 s** and **Skip** change only the current rest, not the setting.

## Screens

| Screen | Purpose |
| --- | --- |
| Today | Current level, its five sets, total reps, the date of the last workout, **Start** |
| Workout | The current set in large type, **Done** and **Fewer reps**, progress through the five sets |
| Rest | Countdown between sets, **Skip**, +15 s, the next set's reps; skipped when the timer is off |
| Result | Summary of the workout; level up or the same level next time |
| History | Finished workouts, newest first, with level and total reps |
| Level | Pick a level and preview its sets before confirming |
| Settings | Language, rest timer on or off, rest time, theme follows the system |

Navigation is a bottom tab bar with Today, History and Settings. Workout, Rest and Result open
over the tab bar as one full-screen flow, so the user can't leave a workout by accident.

## Architecture

```
src/
├── program/        pull-up formulas and level rules: pure functions
├── workout/        workout steps and rest timer: pure state transitions
├── settings/       default settings and their allowed values
├── state/          app state actions, the store, the app's single store
├── storage/        load and save progress in localStorage, schema version
├── i18n/           ru and en dictionaries, current language
├── components/     custom elements, one per screen and per reusable part
├── styles/         design tokens and shared styles
├── router.js       tab from the URL hash
└── main.js         registers the elements and the service worker

public/
├── sw.js           service worker, served as is at a fixed address
├── manifest.webmanifest
└── icons/
```

- **Pure core.** Formulas, level rules and the workout flow are plain functions that take state and
  return new state. They are tested with Vitest in the Node environment.
- **Store.** One module keeps the app state, saves it through `storage/` after every change and
  notifies subscribed components. Components send user actions to the store and render from its
  state; they don't change state themselves. The store adds the current time to every action, so
  the state changes themselves stay pure and testable.
- **Actions.** `setLevel`, `startWorkout`, `finishSet` (with the reps done), `addRestTime`,
  `endRest`, `closeWorkout`, `setLanguage`, `setRestTimer`, `setRestSeconds`. An action that
  doesn't fit the current state, such as changing the level during a workout, throws an error.
- **Saved data.** Level, settings, history and the workout in progress, so a reload or a closed
  app resumes the workout where it stopped. When the saved data is unreadable, the app starts
  fresh; when only some fields are invalid, only those fields fall back to their defaults.
- **Components.** Each screen is a custom element with Shadow DOM. Shared tokens are CSS custom
  properties defined on `:root`, so they pass into every shadow tree. Component styles load with
  `import styles from './x.css?inline'` and are adopted as a `CSSStyleSheet`.
- **Routing.** The URL hash selects the tab (`#today`, `#history`, `#settings`), so the back
  button works and the installed app opens on the right screen.
- **Storage.** One versioned JSON record under a single key. A schema version number lets later
  releases migrate old data. The app calls `navigator.storage.persist()` so the browser doesn't
  clear the data when space runs low.
- **Rest timer.** The countdown is computed from the start timestamp, not from counting ticks, so
  it stays correct when the phone locks or the tab goes to the background.
- **Screen on.** During a workout the app holds a Screen Wake Lock so the phone doesn't lock
  between sets. It releases the lock when the workout ends.
- **Rest end signal.** A short vibration where the browser supports it, plus a visual change.
  iOS Safari doesn't support vibration.

## PWA

- `manifest.webmanifest`: name, short name, start URL, `display: standalone`, portrait
  orientation, theme and background colors, icons.
- Icons: SVG for browsers that accept it, PNG 192 and 512 px, a maskable 512 px PNG for Android
  and a 180 px `apple-touch-icon` for iOS.
- `index.html`: `theme-color` for light and dark, `viewport-fit=cover` so the layout can use the
  safe areas around the notch and the home indicator.
- Service worker, written by hand, no plugin, registered only in the production build:
  - on install it loads the app page and caches every same-origin file the page links to, so the
    app opens offline right after the first visit;
  - pages: network first, falling back to the cached page offline; each fresh page refreshes the
    cache and removes build files the new page no longer links to;
  - other files: from the cache, or from the network and then cached.

## Browser support

The latest Chrome, Firefox, Safari and iOS Safari, as set in `.browserslistrc`. Every API the plan
uses is available there: Custom Elements, Shadow DOM, adopted style sheets, service workers,
Screen Wake Lock. Vibration is missing on iOS, and the app works without it.

## Testing

- Vitest in Node covers the program formulas, level rules, workout flow, storage migrations and
  dictionaries having the same keys.
- Components are checked in the browser. Adding a DOM test environment such as `happy-dom` would
  let Vitest test them too; that needs a new dependency.

## Phases

1. Design: visual style and every screen as a mockup.
2. PWA shell: manifest, icons, service worker, design tokens, app layout with the tab bar.
3. Program core: formulas, level rules, workout flow, storage, store, tests.
4. Screens: Today, Level, Workout, Rest, Result, History, Settings.
5. Polish: wake lock, vibration, offline check, install check on Android and iOS.
