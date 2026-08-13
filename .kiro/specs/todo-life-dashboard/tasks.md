# Implementation Plan: To-Do Life Dashboard

## Overview

This implementation plan breaks down the To-Do Life Dashboard feature into discrete coding tasks that build incrementally from project setup, through the pure logic layer (StorageService and Utils), through each UI widget, to final testing and polish. Each task is designed to be completed and tested independently, with checkpoint steps to validate progress.

The architecture follows the Revealing Module Pattern with no external dependencies. Each widget module is self-contained and tested via combination of property-based tests (for pure logic) and example-based unit tests (for UI interactions).

---

## Tasks

### Setup and Initialization

- [ ] 1. Create project structure and HTML skeleton
  - Create directories: `css/`, `js/`, `tests/`
  - Create `index.html` with semantic markup structure (header, main content sections for greeting, timer, tasks, links, theme toggle)
  - Include one inline `<script>` in `<head>` for theme initialization (prevents flash on load)
  - Set `<meta name="viewport">` for responsive design
  - Ensure no inline styles or event handlers in HTML
  - _Requirements: 15.1, 15.2, 15.6_

- [ ] 2. Set up CSS architecture with theming system
  - Create `css/style.css` with CSS custom properties for light and dark themes
  - Define color, spacing, and typography variables under `:root` and `[data-theme="dark"]` selectors
  - Implement CSS Grid layout (2-column ≥768px, 1-column <768px) for responsive design
  - Add reset styles and base element styling (fonts, body background, text color)
  - Implement `transition` properties for smooth theme switching
  - _Requirements: 12.2, 14.3, 14.4, 15.1_

- [ ] 3. Create `js/main.js` skeleton with module structure
  - Define module objects: `StorageService`, `Utils`, `GreetingWidget`, `FocusTimer`, `TaskList`, `QuickLinks`, `ThemeToggle`, `App`
  - Use Revealing Module Pattern (immediately-invoked function expressions with closures)
  - Add `App.init()` that will be called on `DOMContentLoaded`
  - Set up `App.init()` to detect storage availability and log to console
  - _Requirements: 15.2, 13.1_

---

### Pure Logic Layer

- [ ] 4. Implement StorageService module
  - Implement `StorageService.isAvailable()` — probes localStorage by attempting write/delete of a sentinel key
  - Implement `StorageService.get(key)` — returns `{ ok: boolean, value: any, error?: Error }`; catches JSON parse errors
  - Implement `StorageService.set(key, value)` — serializes to JSON, catches write errors
  - Implement `StorageService.remove(key)` — catches errors
  - All methods handle QuotaExceededError and SecurityError gracefully
  - _Requirements: 13.1, 13.5, 13.6_

- [ ] 5. Implement Utils formatting functions
  - Implement `Utils.formatTime(date)` — returns "HH:MM" in 24-hour format with zero-padding
  - Implement `Utils.formatDate(date)` — returns "Weekday, Month DD, YYYY" format
  - Implement `Utils.formatDuration(totalSeconds)` — returns "MM:SS" with zero-padded components
  - Implement `Utils.getGreetingPeriod(hour)` — returns "Good Morning" (0–11), "Good Afternoon" (12–17), or "Good Evening" (18–23)
  - Implement `Utils.buildGreeting(period, username)` — combines period and username in "[period], [username]" format; returns period alone if username is empty
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4_

- [ ] 6. Implement Utils validation functions
  - Implement `Utils.isValidUsername(name)` — returns true if non-empty and ≤50 characters
  - Implement `Utils.isValidTaskTitle(title)` — returns true if non-empty after trim and ≤255 characters
  - Implement `Utils.isValidDuration(seconds)` — returns true if in [60, 5940] seconds (1–99 minutes)
  - Implement `Utils.isValidUrl(url)` — returns true if contains `http://` or `https://` and has non-empty host
  - Implement `Utils.isValidLinkLabel(label)` — returns true if 1–50 characters
  - _Requirements: 3.1, 3.7, 6.1, 11.3, 11.4_

- [ ] 7. Implement Utils duplicate and deduplication logic
  - Implement `Utils.isDuplicateTask(title, tasks, excludeId)` — case-insensitive, whitespace-trimmed comparison; ignores completed tasks
  - Implement `Utils.clampDuration(current, delta)` — applies delta but keeps result in [300, 3600] seconds
  - _Requirements: 6.4, 7.6, 5.1, 5.2, 5.3, 5.4_

- [ ] 8. Implement Utils sorting functions
  - Implement `Utils.sortTasks(tasks, order)` — returns a sorted copy (does not mutate input)
  - Support sort orders: `"default"` (insertion order by `createdAt`), `"alpha"` (alphabetical by title), `"completed-last"` (incomplete first, then completed, preserving insertion order within each group)
  - _Requirements: 10.1, 10.2_

- [ ] 9. Checkpoint — StorageService and Utils complete
  - Ensure all StorageService methods handle errors correctly
  - Ensure all Utils functions produce correct output for expected inputs
  - Verify formatting functions produce properly formatted strings
  - Ask the user if there are questions before proceeding to UI widgets

---

### Greeting Widget

- [ ] 10. Implement GreetingWidget DOM and time/date display
  - Add DOM elements to `index.html` for greeting section: time display, date display, greeting text
  - Implement `GreetingWidget.init()` — loads saved username from storage, calls `render()` immediately
  - Implement `GreetingWidget.render()` — calls Utils formatting functions and updates DOM with time, date, greeting
  - Set up `setInterval` in `GreetingWidget.init()` to call `render()` every 60 seconds (first call is immediate)
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_

- [ ] 11. Implement GreetingWidget username input and storage
  - Add username input form to `index.html` in greeting section (input + submit button)
  - Implement form `submit` handler that validates username via `Utils.isValidUsername()`
  - On valid submission: save via `StorageService.set('username', name)`, update greeting, clear input, hide validation message
  - On invalid submission: display inline validation message ("Name is required" or "Name is too long")
  - On storage failure: display error message but retain in-memory state
  - Load and display saved username on init
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 2.6_

- [ ] 12. Implement GreetingWidget greeting period boundary updates
  - Ensure greeting updates automatically when local time crosses a period boundary (e.g., 11:59 to 12:00)
  - The existing `setInterval` at 60-second intervals naturally handles this
  - Verify greeting changes when clock advances past period boundaries
  - _Requirements: 2.6_

- [ ] 13. Checkpoint — GreetingWidget complete
  - Verify time displays in HH:MM format and updates every 60 seconds
  - Verify date displays in correct format
  - Verify greeting updates based on time of day
  - Verify username input saves and displays in greeting
  - Verify greeting updates without page reload
  - Ask the user if there are questions before proceeding to FocusTimer

---

### Focus Timer Widget

- [ ] 14. Implement FocusTimer state and initialization
  - Add FocusTimer DOM structure to `index.html`: time display, Start/Stop buttons, Reset button, +/- duration buttons
  - Implement `FocusTimer.init()` — loads saved `pomodoroDuration` from storage (default 25:00), initializes state variables
  - Implement `FocusTimer.render()` — updates DOM with current `remainingSeconds` formatted via `Utils.formatDuration()`
  - Initialize `remainingSeconds` equal to `pomodoroDuration`
  - _Requirements: 4.1, 4.2_

- [ ] 15. Implement FocusTimer countdown logic
  - Implement `FocusTimer.start()` — begins `setInterval` that decrements `remainingSeconds` every 1 second, calls `render()`
  - Correct for `setInterval` drift by tracking `Date.now()` at start and computing elapsed time rather than accumulating decrements
  - When countdown reaches 0: stop interval, call `playBeep()`, display visual notification (change display color or add success class), render "00:00"
  - Implement `FocusTimer.stop()` — pauses countdown, preserves `remainingSeconds`
  - Implement `FocusTimer.reset()` — stops countdown, restores `remainingSeconds` to `pomodoroDuration`, re-renders
  - _Requirements: 4.1, 4.3, 4.4, 4.5, 4.6_

- [ ] 16. Implement FocusTimer control state machine
  - Implement control enable/disable logic: while running, disable Start/+/- buttons, enable Stop; while paused/idle, enable Start/+/- buttons, disable Stop
  - Update `render()` to call a helper that updates button `disabled` attributes
  - Ensure `setInterval` handle is stored so it can be cleared on stop/reset
  - _Requirements: 4.7, 4.8, 5.8_

- [ ] 17. Implement FocusTimer audio signal
  - Implement `playBeep()` using Web Audio API — creates oscillator at 880 Hz, routes through gain node, plays for 0.8 seconds
  - Create AudioContext lazily on first interaction (browser autoplay policy)
  - Wrap in try/catch; on error, continue silently (visual notification is fallback)
  - _Requirements: 4.6_

- [ ] 18. Implement FocusTimer duration adjustment controls
  - Implement `FocusTimer.incrementDuration()` — adds 5 minutes (300 seconds) via `Utils.clampDuration()`, validates new value via `Utils.isValidDuration()`, saves to storage
  - Implement `FocusTimer.decrementDuration()` — subtracts 5 minutes, validates, saves
  - On duration change: reset countdown to new duration, re-render, display new MM:SS
  - Disable duration controls while countdown is active (requirement 5.8)
  - On storage write failure: display inline error but keep in-memory value
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

- [ ] 19. Checkpoint — FocusTimer complete
  - Verify timer initializes to saved duration or default 25:00
  - Verify countdown decrements at 1-second intervals and reaches 00:00
  - Verify Start/Stop/Reset controls work correctly
  - Verify beep plays and visual notification displays when countdown completes
  - Verify duration adjust controls increment/decrement by 5 minutes and respect min/max bounds
  - Verify controls are enabled/disabled correctly in each state
  - Ask the user if there are questions before proceeding to TaskList

---

### Task List Widget

- [ ] 20. Implement TaskList state and DOM structure
  - Add TaskList HTML structure to `index.html`: task input form, sort control, task list container
  - Add form with input field (max 255 chars), submit button, validation message span
  - Add sort button with visual indicator of current sort order
  - Add task list container (`<div>` or `<ul>`) where tasks will be rendered
  - Implement `TaskList.init()` — loads tasks and sort order from storage, initializes state, calls render
  - _Requirements: 6.1, 10.1, 10.4, 10.5_

- [ ] 21. Implement TaskList add task functionality
  - Implement `TaskList.addTask(title)` — validates via `Utils.isValidTaskTitle()`, checks for duplicates via `Utils.isDuplicateTask()`
  - Create task object with `{ id, title: title.trim(), completed: false, createdAt: Date.now() }`
  - Use `crypto.randomUUID()` for id, or fallback to `Date.now().toString()`
  - Push to `tasks` array, save via `StorageService.set('tasks', tasks)`, clear input, clear validation message
  - On validation failure: display inline message ("Task title is required" or "Task already exists")
  - On duplicate: display "Task already exists"
  - On storage failure: display error but keep in-memory state
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.6, 6.7_

- [ ] 22. Implement TaskList render with event delegation
  - Implement `TaskList.render()` — retrieves sorted view (via `Utils.sortTasks(tasks, sortOrder)` without mutating `tasks`)
  - Generate task HTML for each task: checkbox, title/input (conditional on edit mode), edit/delete buttons
  - Use event delegation on list container to handle checkbox change, edit click, delete click
  - Render edit mode by replacing title with input field (with value pre-filled)
  - _Requirements: 6.5, 7.2, 7.3, 8.1, 9.1_

- [ ] 23. Implement TaskList toggle complete functionality
  - On checkbox change event (delegated), find task by id, toggle `completed` boolean
  - Save via `StorageService.set('tasks', tasks)` within 300 ms
  - Re-render; apply `text-decoration: line-through` CSS class to completed tasks
  - On storage failure: revert the UI change, display error message
  - _Requirements: 8.2, 8.3, 8.4, 8.5_

- [ ] 24. Implement TaskList edit task functionality
  - On edit button click (delegated): set `editingTaskId`, re-render
  - In render: if task is in edit mode, show input field with current title
  - On edit input submit (delegated): validate via `Utils.isValidTaskTitle()`, check for duplicates (excluding self)
  - Update `task.title = title.trim()`, preserve `createdAt`, save, clear `editingTaskId`, re-render
  - On validation error or duplicate: display inline message, stay in edit mode
  - On cancel button click: clear `editingTaskId`, re-render
  - Ensure only one task can be in edit mode at a time
  - _Requirements: 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [ ] 25. Implement TaskList delete task functionality
  - On delete button click (delegated): show `window.confirm("Delete this task?")`
  - On confirm: remove task from `tasks` array, save via `StorageService.set('tasks', tasks)`, re-render
  - On storage failure: keep task in list, display error message
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ] 26. Implement TaskList sort functionality
  - Implement `TaskList.cycleSortOrder()` — advances `sortOrder` through cycle: `"default"` → `"alpha"` → `"completed-last"` → `"default"`
  - On sort button click: call `cycleSortOrder()`, save via `StorageService.set('sortOrder', sortOrder)`, re-render
  - Add visual indicator in button to show current sort mode (e.g., button text changes: "Sort: Default", "Sort: A–Z", "Sort: Done Last")
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 27. Checkpoint — TaskList complete
  - Verify tasks can be added, edited, deleted, completed
  - Verify duplicate task names are rejected (case-insensitive)
  - Verify sort cycles through modes and re-renders correctly
  - Verify completed tasks show strikethrough text
  - Verify tasks load from storage on init
  - Verify all storage operations are wrapped in error handling
  - Ask the user if there are questions before proceeding to QuickLinks

---

### Quick Links Widget

- [ ] 28. Implement QuickLinks state and DOM structure
  - Add QuickLinks HTML structure to `index.html`: links container, add button, add form (hidden initially)
  - Add form with label input (max 50 chars), URL input (max 2048 chars), submit and cancel buttons
  - Add links list container where links will be rendered
  - Implement `QuickLinks.init()` — loads links from storage, initializes state, calls render
  - _Requirements: 11.1, 11.2_

- [ ] 29. Implement QuickLinks add link functionality
  - On add button click: show form
  - On form submit: validate label via `Utils.isValidLinkLabel()`, validate URL via `Utils.isValidUrl()`
  - Create link object with `{ id, label: label.trim(), url: url.trim() }`
  - Check if already at capacity (5 links); if so, disable add button and show message
  - On valid inputs: push to `links` array, save via `StorageService.set('quickLinks', links)`, clear form, hide form, re-render
  - On invalid label: display error message adjacent to label input
  - On invalid URL: display error message adjacent to URL input
  - On storage failure: display error, keep in-memory state
  - _Requirements: 11.2, 11.3, 11.4, 11.5_

- [ ] 30. Implement QuickLinks render and link opening
  - Implement `QuickLinks.render()` — generates link list HTML; each link has label, delete button
  - Use event delegation on container to handle link click and delete click
  - On link click (not delete button): open URL via `window.open(url, '_blank', 'noopener,noreferrer')`
  - _Requirements: 11.8_

- [ ] 31. Implement QuickLinks delete link functionality
  - On delete button click (delegated): remove link from `links` array, save via `StorageService.set('quickLinks', links)`
  - If at capacity before delete, re-enable add button
  - Re-render
  - On storage failure: keep link in list, display error
  - _Requirements: 11.6, 11.7, 11.10_

- [ ] 32. Checkpoint — QuickLinks complete
  - Verify links can be added with valid label and URL
  - Verify invalid inputs show appropriate error messages
  - Verify maximum 5 links enforced
  - Verify links open in new tab when clicked
  - Verify links can be deleted
  - Verify links load from storage on init
  - Ask the user if there are questions before proceeding to ThemeToggle

---

### Theme Toggle Widget

- [ ] 33. Implement ThemeToggle control and initialization
  - Add theme toggle button to `index.html` (e.g., sun/moon icon or "Light/Dark" label)
  - Implement `ThemeToggle.init()` — reads current `data-theme` attribute from `<html>`, initializes state, updates button visual
  - The theme is already set by the inline `<head>` script before `main.js` loads, so `init()` just syncs the button state
  - _Requirements: 12.1, 12.4, 12.5_

- [ ] 34. Implement ThemeToggle toggle functionality
  - On toggle button click: read current `data-theme` from `<html>`, flip to opposite ("light" ↔ "dark")
  - Set `data-theme` attribute on `<html>` element
  - Save new theme via `StorageService.set('theme', theme)`
  - CSS transitions handle the visual change smoothly within 300 ms (already defined in css/style.css)
  - Update button visual to reflect new theme
  - On storage failure: display error but keep in-memory state (next reload will revert)
  - _Requirements: 12.1, 12.2, 12.3_

- [ ] 35. Checkpoint — ThemeToggle complete
  - Verify theme toggle switches between light and dark
  - Verify theme changes apply to all UI elements via CSS custom properties
  - Verify no flash on initial load (theme set before paint)
  - Verify theme persists across reloads
  - Ask the user if there are questions before proceeding to App integration

---

### Application Integration

- [ ] 36. Implement App initialization and widget wiring
  - Implement `App.init()` — called on `DOMContentLoaded`
  - Detect storage availability via `StorageService.isAvailable()`
  - If storage unavailable: display banner at top of page "Data will not be saved in this session (storage unavailable)"
  - Initialize all widgets in order: StorageService → GreetingWidget → FocusTimer → TaskList → QuickLinks → ThemeToggle
  - Store storage availability flag and expose to all widgets so they can skip save attempts if needed
  - _Requirements: 13.5, 13.6_

- [ ] 37. Wire up event listeners for all widgets
  - Attach DOMContentLoaded listener to call `App.init()`
  - Ensure all widget event listeners (form submits, button clicks, checkbox changes) are wired during `init()`
  - Test that all interactions flow correctly through the module interfaces
  - _Requirements: All_

- [ ] 38. Implement global error banner display
  - Create helper function `App.showErrorBanner(message)` for displaying inline error messages
  - Ensure error messages are visible but don't block functionality
  - Add retry logic where appropriate (e.g., "Try again" button for storage write failures)
  - _Requirements: 13.6_

- [ ] 39. Checkpoint — Full application integration
  - Verify app initializes on page load
  - Verify all widgets are initialized and render initial state
  - Verify storage availability banner displays if storage is unavailable
  - Verify all user interactions flow through the correct modules
  - Verify error messages display appropriately
  - Ask the user if there are questions before proceeding to testing

---

### Property-Based Testing (Pure Logic Layer)

- [ ] 40. Set up test environment with fast-check
  - Create `tests/index.html` test runner page (no build tools, plain HTML + `<script>`)
  - Import `fast-check` library (from unpkg CDN or local copy)
  - Extract `Utils` and `StorageService` functions into testable form (or re-export from `main.js` as ES module)
  - Set up test reporting: console.log results, visual indicator (red/green for fail/pass)
  - _Requirements: Testing Strategy_

- [ ] 41. Implement property tests for Utils formatting functions
  - **Property 1: Time display formatting** — for any Date, `formatTime()` returns HH:MM with hours [0,23] and minutes [0,59]
  - **Property 2: Date display formatting** — for any Date, `formatDate()` returns "Weekday, Month DD, YYYY" format
  - **Property 7: Duration formatting** — for any seconds in [0,5940], `formatDuration()` returns MM:SS with correct components
  - Run each with minimum 100 iterations
  - Tag each test with comment: `// Feature: todo-life-dashboard, Property N: [title]`
  - _Requirements: Property testing, Requirements 1.1, 1.2, 4.1_

- [ ] 42. Implement property tests for greeting logic
  - **Property 3: Greeting period mapping** — for any hour [0,23], `getGreetingPeriod()` returns correct period, no gaps/overlaps
  - **Property 4: Greeting includes username** — for any valid period and username ≤50 chars, `buildGreeting()` includes both
  - **Property 5: Overly long usernames rejected** — for any name >50 chars, `isValidUsername()` returns false
  - **Property 6: Username persistence round-trip** — serialize then deserialize username via StorageService
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 2.1–2.5_

- [ ] 43. Implement property tests for timer duration logic
  - **Property 8: Duration range validation** — for any seconds outside [60,5940], `isValidDuration()` returns false; inside returns true
  - **Property 9: Clamp duration invariants** — for any duration [300,3600] and delta ±300, result stays in bounds and equals `current + delta` when within bounds, else clamps to min/max
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 4.9, 5.1–5.4_

- [ ] 44. Implement property tests for task validation logic
  - **Property 10: Whitespace-only titles rejected** — for any whitespace-only string, `isValidTaskTitle()` returns false; non-empty non-whitespace returns true
  - **Property 11: Duplicate detection is case-insensitive** — for any task list and candidate title, `isDuplicateTask()` detects normalized duplicates (ignores completed tasks)
  - **Property 12: Adding valid task grows list** — for any list and valid non-duplicate title, result length is original + 1
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 6.3–6.4_

- [ ] 45. Implement property tests for task sorting
  - **Property 18: Alphabetical sort invariant** — for any task array, after `sortTasks(..., 'alpha')`, consecutive pairs are in order (case-insensitive)
  - **Property 19: Completed-last sort invariant** — for any task array, after `sortTasks(..., 'completed-last')`, no incomplete task appears after completed task; insertion order preserved within groups
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 10.1–10.2_

- [ ] 46. Implement property tests for persistence round-trips
  - **Property 13: Task serialization round-trip** — for any Task array, serialize then deserialize preserves all fields and order
  - **Property 20: Sort order round-trip** — for any valid sort order string, serialize then deserialize returns same string
  - **Property 22: Quick link round-trip** — for any QuickLink array, serialize then deserialize preserves all fields and order
  - **Property 24: Theme round-trip** — for any theme string ("light" or "dark"), serialize then deserialize returns same
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 13.1_

- [ ] 47. Implement property tests for link validation
  - **Property 21: Link validation** — for any label [1,50 chars] and URL [http/https + non-empty host], `isValidLinkLabel()` and `isValidUrl()` return true; invalid inputs return false
  - Run with minimum 100 iterations
  - _Requirements: Property testing, Requirements 11.3–11.4_

- [ ] 48. Implement property tests for deletion and mode invariants
  - **Property 14: Single edit mode invariant** — for any task list, after `setEditMode(id)`, at most one task is in edit mode
  - **Property 15: Task edit preserves fields** — for any task and valid new title, after update `id`, `createdAt` are preserved, list length unchanged
  - **Property 16: Completion toggle round-trip** — for any task, toggle twice returns to original `completed` value; toggle once produces complement
  - **Property 17: Deletion removes exactly the target** — for any list and target id, after deletion target is gone, others preserved in order
  - **Property 23: Link deletion removes target** — for any link list and target id, after deletion target is gone, others preserved in order
  - Run with minimum 100 iterations each
  - _Requirements: Property testing, Requirements 7.4, 8.2–8.3, 9.3_

- [ ] 49. Checkpoint — All property tests pass
  - Run full test suite in `tests/index.html`
  - All 24 property tests should pass with 100 iterations each
  - Total test count: 24 × 100 = 2400 test cases
  - Verify no console errors or warnings
  - Ask the user if there are questions before proceeding to UI tests

---

### Unit and Integration Testing (UI Layer)

- [ ] 50. Implement example-based tests for UI interactions
  - Create test cases for GreetingWidget: username input validation, greeting updates on time boundary
  - Create test cases for FocusTimer: Start/Stop/Reset state machine, duration adjust controls enable/disable, countdown reaches 00:00
  - Create test cases for TaskList: add/edit/delete flows, sort cycling, completion toggle visual feedback
  - Create test cases for QuickLinks: add/delete flows, URL opens in new tab
  - Create test cases for ThemeToggle: theme attribute changes, CSS applies correctly
  - _Requirements: Testing Strategy_

- [ ] 51. Implement storage error simulation tests
  - Create mock or fixture to simulate `StorageService` failures (QuotaExceededError, SecurityError)
  - Verify widgets display appropriate error messages and retain in-memory state
  - Verify app remains fully functional even with storage failures
  - _Requirements: 13.6, 6.7, 8.5, 9.4, 11.10_

- [ ] 52. Implement responsive layout tests
  - Test layout at 320 px width (mobile) — verify single column, no horizontal scrollbar, all content accessible
  - Test layout at 768 px width (tablet) — verify 2-column grid or transition
  - Test layout at 1280 px width (desktop) — verify 2-column layout with proper spacing
  - Test layout at 2560 px width (large screen) — verify no excessive horizontal scrolling
  - Use browser dev tools or simple viewport meta testing
  - _Requirements: 14.3, 14.4_

- [ ] 53. Implement performance baseline tests
  - Measure initial render time on DOMContentLoaded (should complete within 2 seconds)
  - Measure UI response time for user interactions: add task, toggle complete, sort, etc. (should be <100 ms)
  - Measure localStorage operations if timing is critical
  - Document baseline and any performance concerns
  - _Requirements: 14.1, 14.2_

- [ ] 54. Implement theme flash prevention test
  - Open application in private/incognito mode (fresh storage)
  - Verify no flash of wrong theme during page load
  - Verify theme is applied before first paint
  - _Requirements: 12.4_

- [ ] 55. Checkpoint — All tests pass
  - Run all property tests: 24 × 100 = 2400 cases pass
  - Run all example-based tests: all pass
  - Run responsive layout tests: no layout issues across all breakpoints
  - Measure performance: all metrics within acceptable bounds
  - Ask the user if there are questions before proceeding to polish

---

### Documentation and Polish

- [ ] 56. Add inline code comments and documentation
  - Document module purposes in `js/main.js` header comments
  - Add JSDoc-style comments for all public functions (parameters, return types)
  - Explain complex logic (e.g., countdown drift correction, duplicate detection)
  - Document localStorage keys and their formats in a comment block
  - _Requirements: Maintainability_

- [ ] 57. Verify accessibility and semantic HTML
  - Ensure all interactive controls have proper ARIA labels where appropriate
  - Use semantic HTML elements: `<form>`, `<button>`, `<input>`, `<label>`, etc.
  - Verify keyboard navigation works for all controls (Tab, Enter, etc.)
  - Verify screen reader compatibility for dynamic content updates
  - _Requirements: 14.1_

- [ ] 58. Add loading state and error recovery UX
  - Add visual loading indicator if content takes >500 ms to render (unlikely but per requirement 14.5)
  - Implement retry logic for storage failures: "Try Again" button on error messages
  - Ensure all error messages are clear and actionable
  - _Requirements: 14.5, 13.6_

- [ ] 59. Cross-browser testing
  - Test in Chrome, Firefox, Edge, Safari on latest versions
  - Verify Web Audio API behavior (beep) in all browsers
  - Verify localStorage behavior in all browsers
  - Verify CSS custom properties and Grid support
  - Document any quirks or workarounds
  - _Requirements: 15.3_

- [ ] 60. Create README with setup and usage instructions
  - Document how to open `index.html` directly in a browser
  - List supported browsers
  - Explain localStorage privacy (no server transmission)
  - Provide example screenshots or feature overview
  - Include note that no build tools are required
  - _Requirements: Maintainability_

- [ ] 61. Final checkpoint — Polish and launch readiness
  - Verify all tests pass
  - Verify no console warnings or errors on normal usage
  - Verify all requirements are met (cross-reference with requirements.md)
  - Verify performance is acceptable
  - Verify responsive layout works across all breakpoints
  - Ask the user if the application is ready for use

---

## Notes

- Tasks marked with `*` (none in this list) would be optional and can be skipped for MVP; all tasks here are core implementation and required.
- Each task includes references to specific requirements for traceability.
- Checkpoints are placed after major feature groups to validate progress before moving forward.
- Property-based tests target the 24 Correctness Properties defined in the design document, each with minimum 100 iterations.
- Storage service error handling is pervasive throughout; all widgets gracefully degrade if localStorage is unavailable.
- Responsive design is implemented via CSS Grid and media queries from the start, not retrofitted.
- The inline theme-init script in `<head>` is the only exception to "no inline scripts" rule, and is essential to prevent theme flash.

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2", "3"] },
    { "id": 1, "tasks": ["4", "5", "6", "7", "8"] },
    { "id": 2, "tasks": ["10", "14", "20", "28", "33"] },
    { "id": 3, "tasks": ["11", "15", "21", "22", "29", "34"] },
    { "id": 4, "tasks": ["12", "16", "23", "24", "30", "35"] },
    { "id": 5, "tasks": ["13", "17", "25", "26", "31", "32"] },
    { "id": 6, "tasks": ["18", "19", "27"] },
    { "id": 7, "tasks": ["36", "37", "38"] },
    { "id": 8, "tasks": ["40", "41", "42", "43", "44", "45", "46", "47", "48"] },
    { "id": 9, "tasks": ["50", "51", "52", "53", "54"] },
    { "id": 10, "tasks": ["56", "57", "58", "59", "60"] }
  ]
}
```

