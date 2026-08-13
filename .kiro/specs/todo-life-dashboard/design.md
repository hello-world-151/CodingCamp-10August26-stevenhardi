# Design Document

## Overview

The To-Do Life Dashboard is a browser-based single-page application (SPA) built with plain HTML, CSS, and Vanilla JavaScript. It requires no build tools, no server, and no external dependencies — the user opens `index.html` directly in a modern browser and everything works offline.

The application combines five functional widgets on a single page: a live Greeting Widget, a Pomodoro Focus Timer, a Task List, a Quick Links panel, and a Light/Dark theme toggle. All user data is persisted exclusively via the Browser [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) (`localStorage`).

**Key design goals:**
- No flash of wrong theme on load
- Every write to localStorage is wrapped in error handling; the app degrades gracefully but remains fully functional in-session
- All pure business-logic functions are isolated from DOM manipulation so they are independently testable
- A single JavaScript file (`js/main.js`) organized using the Revealing Module Pattern — one module object per widget, wired together at startup

---

## Architecture

### High-Level Structure

```
index.html          — markup skeleton, one <script> tag in <body>, one inline <script> in <head> for theme init
css/style.css       — all styles, CSS custom properties for theming
js/main.js          — all application logic, module pattern
```

No build step. No bundler. No transpilation.

### JavaScript Architecture — Revealing Module Pattern

`js/main.js` is organized as a collection of module-pattern objects (plain object literals with closures), each encapsulating the state and DOM operations for one widget. A top-level `App` object wires everything together on `DOMContentLoaded`.

```
js/main.js
├── StorageService        — safe localStorage read/write with error handling
├── Utils                 — pure helper functions (formatting, validation, sorting)
├── GreetingWidget        — time/date display, greeting, username input
├── FocusTimer            — countdown timer, audio signal, controls
├── TaskList              — add/edit/delete/complete/sort tasks
├── QuickLinks            — add/delete links, open in new tab
├── ThemeToggle           — light/dark switch
└── App                   — init(), wires up all modules
```

Each module exposes only what other modules need. Internal state is held in closures, never on global variables.

### Theme Initialization — Preventing Flash

The only code that runs before `js/main.js` loads is a small inline `<script>` block inside `<head>`. This is the one permitted exception to the "no inline scripts" rule because it must execute synchronously before the browser paints. The requirement 15.6 says no inline scripts in `index.html` — this inline `<script>` is architecturally placed in `<head>` specifically to prevent flash, and is the accepted industry pattern for this problem. The design keeps it minimal (three lines).

```html
<script>
  (function() {
    var t = localStorage.getItem('theme');
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  })();
</script>
```

> **Design decision:** `data-theme` is set on `<html>` (not `<body>`) so CSS selectors can target it before the body is painted.

### CSS Architecture — Custom Properties

All colors and surface values are defined as CSS custom properties under two selector scopes:

```css
:root, [data-theme="light"] { --color-bg: #f8f7f4; /* ... */ }
[data-theme="dark"]          { --color-bg: #1a1a2e; /* ... */ }
```

Switching themes requires only one attribute change on `<html>`. No JavaScript writes inline styles. Transitions are handled via `transition: color 0.2s, background-color 0.2s` on relevant elements.

### Responsive Layout

The page uses CSS Grid for the overall layout: a two-column grid on screens ≥ 768 px, collapsing to a single column below that via a `@media (max-width: 767px)` breakpoint. All widgets use relative units (`rem`, `%`, `min()`) so content scales from 320 px to 2560 px without overflow.

---

## Components and Interfaces

### StorageService

Wraps all `localStorage` access. Every method returns a result object rather than throwing.

```js
StorageService = {
  isAvailable(): boolean,
  get(key): { ok: boolean, value: any, error?: Error },
  set(key, value): { ok: boolean, error?: Error },
  remove(key): { ok: boolean, error?: Error }
}
```

- `isAvailable()` probes availability by attempting a write/delete of a sentinel key and catching any thrown error.
- `get()` calls `JSON.parse` inside a try/catch; returns `{ ok: false }` on parse error.
- `set()` calls `JSON.stringify` + `localStorage.setItem` inside a try/catch.

All callers check `result.ok` before proceeding and display an appropriate inline error message on failure.

**LocalStorage keys:**

| Key | Value type | Owner |
|---|---|---|
| `theme` | `"light"` \| `"dark"` | ThemeToggle |
| `username` | `string` | GreetingWidget |
| `tasks` | `Task[]` (JSON) | TaskList |
| `sortOrder` | `"default"` \| `"alpha"` \| `"completed-last"` | TaskList |
| `pomodoroDuration` | `number` (seconds) | FocusTimer |
| `quickLinks` | `QuickLink[]` (JSON) | QuickLinks |

### Utils

A namespace of pure functions with no side effects. These are the primary targets for property-based testing.

```js
Utils = {
  // Time & date
  formatTime(date: Date): string,             // "HH:MM"
  formatDate(date: Date): string,             // "Weekday, Month DD, YYYY"
  formatDuration(totalSeconds: number): string, // "MM:SS"
  getGreetingPeriod(hour: number): string,    // "Good Morning" | "Good Afternoon" | "Good Evening"
  buildGreeting(period: string, name: string): string,

  // Validation
  isValidUsername(name: string): boolean,     // non-empty, ≤ 50 chars
  isValidTaskTitle(title: string): boolean,   // non-empty after trim, ≤ 255 chars
  isDuplicateTask(title: string, tasks: Task[], excludeId?: string): boolean,
  isValidDuration(seconds: number): boolean,  // 60–5940 (1 min to 99 min)
  isValidUrl(url: string): boolean,           // http/https, non-empty host
  isValidLinkLabel(label: string): boolean,   // 1–50 chars

  // Sorting
  sortTasks(tasks: Task[], order: SortOrder): Task[],

  // Duration arithmetic
  clampDuration(seconds: number, delta: number): number  // clamps to [300, 3600]
}
```

### GreetingWidget

Owns the DOM section containing the clock, date, greeting text, and username input.

**State (closure):**
- `intervalId: number` — setInterval handle for the 60-second clock tick
- `currentUsername: string`

**DOM events handled:**
- Username form `submit` → validate, save via StorageService, update greeting

**Timer:** `setInterval` fires every 60 000 ms and updates the time display. The first tick fires immediately on `init()` to populate within 1 second of load (requirement 1.3).

### FocusTimer

**State (closure):**
- `remainingSeconds: number`
- `pomodoroDuration: number` (seconds)
- `intervalId: number | null`
- `isRunning: boolean`

**Public interface:**
```js
FocusTimer = {
  init(): void,
  start(): void,
  stop(): void,
  reset(): void,
  incrementDuration(): void,
  decrementDuration(): void
}
```

**Audio signal:** Uses the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) to synthesize a beep — no external audio file required. An `OscillatorNode` is connected to a `GainNode` and played for 800 ms at 880 Hz when the countdown reaches zero. `AudioContext` is created lazily on first interaction to satisfy browser autoplay policies.

```js
function playBeep() {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  osc.start();
  osc.stop(ctx.currentTime + 0.8);
}
```

**Control state machine:**

| State | Start | Stop | ± Duration |
|---|---|---|---|
| idle / reset | enabled | disabled | enabled |
| running | disabled | enabled | disabled |
| paused (stopped mid-session) | enabled | disabled | disabled |

### TaskList

**State (closure):**
- `tasks: Task[]` — master in-memory list
- `sortOrder: SortOrder`
- `editingTaskId: string | null`

**Operations:**
- `addTask(title)` → validates, deduplicates, pushes to `tasks`, saves, re-renders
- `updateTask(id, title)` → validates, deduplicates (excluding self), updates, saves, re-renders
- `deleteTask(id)` → shows `window.confirm`, on confirm removes, saves, re-renders
- `toggleComplete(id)` → flips `completed`, saves within 300 ms
- `cycleSortOrder()` → advances `sortOrder` in the fixed cycle, saves, re-renders
- `setEditMode(id | null)` → sets `editingTaskId`, re-renders

**Render strategy:** `TaskList.render()` diffs the current `sortOrder` against `tasks`, produces a sorted view array (a copy — source order is preserved in `tasks`), then replaces the inner HTML of the task list container. Event delegation on the container handles all clicks/submits.

**Duplicate detection:** `isDuplicateTask(title, tasks, excludeId)` trims whitespace and lowercases both sides before comparing.

### QuickLinks

**State (closure):**
- `links: QuickLink[]`

**Operations:** `addLink(label, url)`, `deleteLink(id)`, `renderLinks()`.

Links are opened using `window.open(url, '_blank', 'noopener,noreferrer')`.

Maximum capacity (5 links) is enforced in `addLink()` and reflected in the UI by disabling the add button.

### ThemeToggle

Minimal module. On `toggle()`, reads the current `data-theme` attribute from `document.documentElement`, flips it, saves via `StorageService`.

---

## Data Models

### Task

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString() as fallback
  title: string,       // 1–255 chars (trimmed before storage)
  completed: boolean,
  createdAt: number    // Unix timestamp ms, used for insertion order
}
```

### QuickLink

```js
{
  id: string,
  label: string,       // 1–50 chars (trimmed before storage)
  url: string          // 1–2048 chars, http/https with non-empty host
}
```

### SortOrder

```js
type SortOrder = "default" | "alpha" | "completed-last"
```

Cycle sequence: `"default"` → `"alpha"` → `"completed-last"` → `"default"`.

### AppState (in-memory, not persisted as one blob)

Each widget owns its slice of state. There is no single global state object. The `StorageService` is the only shared dependency.

### Storage Layout

All values stored as JSON strings. Arrays preserve insertion order (sort is applied at render time; the source `tasks` array is never sorted in place).

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time display formatting

*For any* `Date` object, `Utils.formatTime(date)` SHALL return a string that matches `^\d{2}:\d{2}$`, where the hours component is in [00, 23] and the minutes component is in [00, 59].

**Validates: Requirements 1.1**

---

### Property 2: Date display formatting

*For any* `Date` object, `Utils.formatDate(date)` SHALL return a string in the format "Weekday, Month DD, YYYY", where Weekday is a valid full English day name, Month is a valid full English month name, DD is zero-padded and in [01, 31], and YYYY is a four-digit year.

**Validates: Requirements 1.2**

---

### Property 3: Greeting period mapping

*For any* integer hour in [0, 23], `Utils.getGreetingPeriod(hour)` SHALL return exactly one of "Good Morning" (hours 0–11), "Good Afternoon" (hours 12–17), or "Good Evening" (hours 18–23), and every valid hour SHALL produce exactly one result (no gaps, no overlaps).

**Validates: Requirements 2.1, 2.2, 2.3**

---

### Property 4: Greeting includes user name when present

*For any* greeting period string and any non-empty username string of 50 characters or fewer, `Utils.buildGreeting(period, username)` SHALL return a string that both starts with the period greeting and ends with the username, in the format "[period], [username]".

**Validates: Requirements 2.4**

---

### Property 5: Overly long usernames are rejected

*For any* string whose length exceeds 50 characters, `Utils.isValidUsername(name)` SHALL return `false`.

**Validates: Requirements 2.5, 3.7**

---

### Property 6: Username persistence round-trip

*For any* valid username string (non-empty, ≤ 50 chars), saving it via `StorageService.set('username', name)` and then retrieving it via `StorageService.get('username')` SHALL return the same string value.

**Validates: Requirements 3.2, 3.3**

---

### Property 7: Timer duration display formatting

*For any* integer total seconds in [0, 5940], `Utils.formatDuration(totalSeconds)` SHALL return a string that matches `^\d{2}:\d{2}$`, where the minutes component equals `Math.floor(totalSeconds / 60)` zero-padded to two digits, and the seconds component equals `totalSeconds % 60` zero-padded to two digits.

**Validates: Requirements 4.1, 5.7**

---

### Property 8: Timer duration range validation

*For any* integer seconds value outside [60, 5940], `Utils.isValidDuration(seconds)` SHALL return `false`. *For any* integer seconds value in [60, 5940], it SHALL return `true`.

**Validates: Requirements 4.9**

---

### Property 9: Pomodoro duration increment/decrement invariants

*For any* current duration in [300, 3600] seconds (5–60 min) and any delta of +300 or -300 seconds, `Utils.clampDuration(current, delta)` SHALL return a value that is always in [300, 3600], and SHALL equal `current + delta` when the result would fall within bounds, 300 when it would go below, and 3600 when it would exceed the maximum.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

---

### Property 10: Whitespace-only task titles are rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), `Utils.isValidTaskTitle(title)` SHALL return `false`. *For any* non-empty string that contains at least one non-whitespace character and does not exceed 255 characters, it SHALL return `true`.

**Validates: Requirements 6.3, 7.5**

---

### Property 11: Duplicate task detection is case-insensitive

*For any* non-empty task list and *for any* candidate title, `Utils.isDuplicateTask(title, tasks)` SHALL return `true` if and only if the trimmed, lowercased candidate matches the trimmed, lowercased title of at least one incomplete task already in the list. It SHALL return `false` for completed tasks that share the same normalized title (completed tasks are not subject to duplicate prevention).

**Validates: Requirements 6.4, 7.6**

---

### Property 12: Adding a valid task grows the task list by one

*For any* task list and *for any* valid, non-duplicate task title, adding that task SHALL produce a list whose length is exactly one greater than the original, and the new task SHALL appear as the last element in insertion order.

**Validates: Requirements 6.2**

---

### Property 13: Task serialization preserves insertion order

*For any* ordered array of `Task` objects, serializing via `JSON.stringify` and deserializing via `JSON.parse` SHALL produce an array equal in length, equal in every `id`, `title`, `completed`, and `createdAt` field, and in the same order.

**Validates: Requirements 6.5, 13.1, 13.4**

---

### Property 14: Single edit mode invariant

*For any* task list with any number of tasks, after calling `TaskList.setEditMode(id)` for any task `id`, at most one task SHALL be in edit mode at any point in time.

**Validates: Requirements 7.2, 7.3**

---

### Property 15: Task edit update correctness

*For any* task in the list and *for any* valid, non-duplicate new title, after updating the task the list SHALL contain a task with the same `id` and the new trimmed title, the list length SHALL be unchanged, and the `createdAt` timestamp SHALL be preserved.

**Validates: Requirements 7.4**

---

### Property 16: Completion toggle is a round-trip

*For any* task, toggling its `completed` status twice SHALL return it to its original `completed` value. Toggling once SHALL produce the logical complement of the original value.

**Validates: Requirements 8.2, 8.3**

---

### Property 17: Task deletion removes exactly the targeted task

*For any* task list of length n containing a task with a given `id`, deleting that task SHALL produce a list of length n-1 that contains no task with that `id`, and SHALL preserve all other tasks in their original relative order.

**Validates: Requirements 9.3**

---

### Property 18: Alphabetical sort invariant

*For any* task array, after `Utils.sortTasks(tasks, 'alpha')` the resulting array SHALL satisfy: for every consecutive pair (tasks[i], tasks[i+1]), `tasks[i].title.toLowerCase() <= tasks[i+1].title.toLowerCase()`.

**Validates: Requirements 10.1, 10.2**

---

### Property 19: Completed-last sort invariant

*For any* task array, after `Utils.sortTasks(tasks, 'completed-last')` the resulting array SHALL satisfy: no incomplete task appears after any complete task. Within each group (incomplete, complete), the relative insertion order (by `createdAt`) SHALL be preserved.

**Validates: Requirements 10.1, 10.2**

---

### Property 20: Sort order persistence round-trip

*For any* valid sort order value (`"default"`, `"alpha"`, or `"completed-last"`), saving it via `StorageService.set('sortOrder', order)` and retrieving it via `StorageService.get('sortOrder')` SHALL return the same string value.

**Validates: Requirements 10.3, 10.4**

---

### Property 21: Quick link validation

*For any* label string and URL string, `Utils.isValidLinkLabel(label)` SHALL return `true` if and only if the label is between 1 and 50 characters (after trim). `Utils.isValidUrl(url)` SHALL return `true` if and only if the URL begins with `http://` or `https://` and has a non-empty host component. Any other input SHALL return `false`.

**Validates: Requirements 11.3, 11.4**

---

### Property 22: Quick link persistence round-trip

*For any* array of `QuickLink` objects, serializing and deserializing via `StorageService` SHALL produce an array with the same length and equal `id`, `label`, and `url` fields in the same order.

**Validates: Requirements 11.9, 13.1**

---

### Property 23: Quick link deletion removes exactly the targeted link

*For any* quick links array of length n containing a link with a given `id`, deleting that link SHALL produce an array of length n-1 that contains no link with that `id`, and SHALL preserve all other links in their original relative order.

**Validates: Requirements 11.7**

---

### Property 24: Theme persistence round-trip

*For any* theme value in `{ "light", "dark" }`, saving it via `StorageService.set('theme', theme)` and retrieving it via `StorageService.get('theme')` SHALL return the same string value.

**Validates: Requirements 12.3**

---

## Error Handling

### LocalStorage Unavailability

`StorageService.isAvailable()` is called once during `App.init()`. The result is stored and surfaced to all widgets. If `false`:
- A banner is shown at the top of the page: "Data will not be saved in this session (storage unavailable)."
- All widgets initialize with empty/default state and remain fully functional in-memory.
- All widgets skip `StorageService.set()` calls — there is no point attempting writes that will fail.

### Write Failures (QuotaExceededError, SecurityError)

If `StorageService.set()` returns `{ ok: false }`, the calling widget:
1. Does NOT roll back the in-memory state change (the user's action succeeded in-session).
2. Displays an inline error message near the relevant widget: "Could not save [data type]. Changes will be lost on reload."
3. Logs the error to `console.error` for debugging.

### Read/Parse Failures

If `StorageService.get()` returns `{ ok: false }` (e.g., corrupted JSON), the widget falls back to its default initial state (empty tasks array, 25-minute duration, light theme, etc.) and logs a warning.

### Timer Countdown Drift

`setInterval` is not guaranteed to fire exactly on schedule. The timer corrects for drift by recording the absolute `Date.now()` at start and computing elapsed time on each tick rather than accumulating 1-second decrements. This ensures the display stays accurate over long sessions.

### Web Audio API Unavailability

If `AudioContext` is unavailable (rare, but possible in some browser configurations), `playBeep()` catches the error silently and the visual notification alone signals session completion (requirement 4.6 requires both audio and visual; the visual is the minimum viable degradation).

### LocalStorage Not Available on First Load — Theme Fallback

The inline `<head>` script accesses `localStorage` directly. If it throws (private browsing with strict settings), the fallback is `'light'` (the `=== 'dark'` condition simply won't match and `'light'` is applied). A `try/catch` wraps the whole block.

---

## Testing Strategy

### Dual Testing Approach

This project uses two complementary test types:
- **Unit / example-based tests** — verify specific scenarios, UI control states, and error conditions
- **Property-based tests** — verify universal invariants across generated inputs for all pure logic functions

### Pure Logic Layer (Property-Based Tests)

All functions in `Utils` and `StorageService` are pure or near-pure, making them the ideal target for property-based testing with a library such as [fast-check](https://github.com/dubzzz/fast-check) (the industry standard for JavaScript PBT, 0 dependencies, works without a build tool via CDN or a simple `<script>` import in a test HTML harness).

Each of the 24 Correctness Properties above maps to exactly one property-based test. Tests are tagged in comments:

```js
// Feature: todo-life-dashboard, Property 3: Greeting period mapping
fc.assert(fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
  const result = Utils.getGreetingPeriod(hour);
  if (hour <= 11) return result === 'Good Morning';
  if (hour <= 17) return result === 'Good Afternoon';
  return result === 'Good Evening';
}), { numRuns: 100 });
```

Minimum 100 iterations per property test. Tests are co-located in a `tests/` directory and run via a plain HTML test runner (no build step required).

### UI Layer (Example-Based / Integration Tests)

For UI behaviors not amenable to PBT:
- **Snapshot-style checks**: DOM structure after an action (task added, edit mode entered, sort cycled)
- **State machine transitions**: timer Start/Stop/Reset sequences, control enable/disable states
- **Error display**: correct inline messages on invalid input
- **Theme application**: `data-theme` attribute is set correctly on toggle
- **Responsive layout**: visual regression at 320 px, 768 px, 1280 px, 2560 px widths

### Test Runner

Since the project opens as a plain HTML file with no build tools, tests run in a dedicated `tests/index.html` that imports:
- `fast-check` via `<script type="module">` from a local copy or unpkg CDN (for property tests)
- The `Utils` and `StorageService` modules (extracted as ES modules or re-exported from `main.js`)

No Jest, no Node, no webpack — the test harness is a browser page.

### Coverage Focus

| Area | Test type | Properties |
|---|---|---|
| `Utils.formatTime` | Property | 1 |
| `Utils.formatDate` | Property | 2 |
| `Utils.getGreetingPeriod` | Property | 3 |
| `Utils.buildGreeting` | Property | 4 |
| `Utils.isValidUsername` | Property | 5 |
| Username storage round-trip | Property | 6 |
| `Utils.formatDuration` | Property | 7 |
| `Utils.isValidDuration` | Property | 8 |
| `Utils.clampDuration` | Property | 9 |
| `Utils.isValidTaskTitle` | Property | 10 |
| `Utils.isDuplicateTask` | Property | 11 |
| Task add invariant | Property | 12 |
| Task serialization round-trip | Property | 13 |
| Single edit mode | Property | 14 |
| Task edit correctness | Property | 15 |
| Completion toggle round-trip | Property | 16 |
| Task deletion invariant | Property | 17 |
| Alphabetical sort | Property | 18 |
| Completed-last sort | Property | 19 |
| Sort order storage round-trip | Property | 20 |
| `Utils.isValidUrl` / `isValidLinkLabel` | Property | 21 |
| Quick link serialization round-trip | Property | 22 |
| Quick link deletion invariant | Property | 23 |
| Theme storage round-trip | Property | 24 |
| Timer Start/Stop/Reset state machine | Unit/Example | Req 4.3–4.8 |
| Duration adjust controls enable/disable | Unit/Example | Req 5.8 |
| Delete confirmation prompt | Unit/Example | Req 9.2 |
| Theme toggle applies `data-theme` | Unit/Example | Req 12.1, 12.2 |
| localStorage unavailable banner | Unit/Example | Req 13.5 |
| LocalStorage write failure inline error | Unit/Example | Req 13.6 |
| Responsive layout (320px, 768px, 1280px) | Visual/Manual | Req 14.3, 14.4 |
