# Personal Productivity Dashboard — Implementation Tasks

**Document version:** 1.0  
**Author:** Engineering  
**Date:** December 3, 2026  
**Status:** Ready for Development  
**References:** `requirements.md` v1.0 · `design.md` v1.0

---

## Legend

| Field | Values |
|---|---|
| **Priority** | `P0` Critical — blocks everything · `P1` High — core feature · `P2` Medium — quality · `P3` Low — polish |
| **Status** | `[ ]` Not started · `[x]` Done |
| **Dependencies** | Task IDs that must be completed first |

---

## Group 1 — HTML

Tasks in this group establish the document skeleton, semantic structure, and all static markup. No styling or logic — structure only.

---

### TASK-HTML-01
**Description:** Create `index.html` with valid HTML5 boilerplate — `<!DOCTYPE html>`, `<html lang="en">`, `<head>` with `charset`, `viewport` meta, and `<title>Personal Dashboard</title>`.  
**Priority:** P0  
**Dependencies:** None

---

### TASK-HTML-02
**Description:** Add empty `<style>` block inside `<head>` and empty `<script>` block at the bottom of `<body>`. Establish the internal file section comments: `/* 1. Design Tokens */`, `/* 2. Reset */`, `/* 3. Layout */`, etc., and `// ── StorageService`, `// ── ClockComponent`, etc., as defined in design.md §3.  
**Priority:** P0  
**Dependencies:** TASK-HTML-01

---

### TASK-HTML-03
**Description:** Add `<main class="dashboard">` as the root layout container inside `<body>`. Wrap it in a `<div class="page-wrapper">` for the full-viewport gradient background.  
**Priority:** P0  
**Dependencies:** TASK-HTML-01

---

### TASK-HTML-04
**Description:** Build the **Clock Card** markup: `<section class="card header-card" aria-label="Clock">` containing `<time id="clock">`, `<p id="date">`, and `<p id="greeting">` as direct children.  
**Priority:** P1  
**Dependencies:** TASK-HTML-03

---

### TASK-HTML-05
**Description:** Build the **bottom row wrapper**: `<div class="bottom-row">` inside `.dashboard`, to hold the Timer and Tasks cards side-by-side.  
**Priority:** P1  
**Dependencies:** TASK-HTML-03

---

### TASK-HTML-06
**Description:** Build the **Focus Timer Card** markup inside `.bottom-row`: `<section class="card timer-card" aria-label="Focus Timer">` with `<h2>Focus Timer</h2>`, `<div id="timer-display" aria-live="polite">25:00</div>`, and three `<button>` elements (`id="btn-start"`, `id="btn-stop"`, `id="btn-reset"`) with `aria-label` attributes as specified in design.md §7.2.  
**Priority:** P1  
**Dependencies:** TASK-HTML-05

---

### TASK-HTML-07
**Description:** Build the **Tasks Card** markup inside `.bottom-row`: `<section class="card tasks-card" aria-label="Tasks">` with `<h2>Tasks</h2>`, a task input row containing `<label class="visually-hidden" for="task-input">New task</label>`, `<input type="text" id="task-input" placeholder="Add a new task...">`, `<button id="btn-add-task">Add</button>`, and an empty `<ul id="task-list" role="list">`.  
**Priority:** P1  
**Dependencies:** TASK-HTML-05

---

### TASK-HTML-08
**Description:** Build the **Quick Links Card** markup: `<section class="card links-card" aria-label="Quick Links">` with `<h2>Quick Links</h2>`, a link input row containing `<label class="visually-hidden" for="link-name">Link name</label>`, `<input type="text" id="link-name" placeholder="Link name">`, `<label class="visually-hidden" for="link-url">URL</label>`, `<input type="text" id="link-url" placeholder="URL">`, `<button id="btn-add-link">Add Link</button>`, and an empty `<div id="link-buttons">`.  
**Priority:** P1  
**Dependencies:** TASK-HTML-03

---

### TASK-HTML-09
**Description:** Add the `.visually-hidden` utility class to the `<style>` block: positions elements off-screen so they are read by screen readers but invisible to sighted users (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap;`).  
**Priority:** P2  
**Dependencies:** TASK-HTML-02

---

## Group 2 — CSS

Tasks in this group implement all visual styles, design tokens, and layout. Work top-to-bottom through the internal style sections defined in design.md §3.

---

### TASK-CSS-01
**Description:** Declare all CSS Custom Properties (design tokens) in `:root` — full color palette, typography scale, spacing scale, border radii, and shadow values exactly as specified in design.md §8.2 – §8.6.  
**Priority:** P0  
**Dependencies:** TASK-HTML-02

---

### TASK-CSS-02
**Description:** Write the global reset and base styles: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }`. Set `body` font-family to the system stack from design.md §8.3. Remove default list styles (`ul { list-style: none; }`).  
**Priority:** P0  
**Dependencies:** TASK-CSS-01

---

### TASK-CSS-03
**Description:** Style the page wrapper and body background: `min-height: 100vh`, `display: flex`, `align-items: center`, `justify-content: center`, `padding: 24px`, and the 135° purple gradient using `--color-bg-start`, `--color-bg-mid`, `--color-bg-end`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-01, TASK-CSS-02

---

### TASK-CSS-04
**Description:** Style the `.dashboard` container: `width: 100%`, `max-width: 960px`, `display: flex`, `flex-direction: column`, `gap: var(--space-6)`, `margin: 0 auto`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-02

---

### TASK-CSS-05
**Description:** Style the `.bottom-row` grid: `display: grid`, `grid-template-columns: 1fr 1fr`, `gap: var(--space-6)`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-04

---

### TASK-CSS-06
**Description:** Style the shared `.card` component: `background: var(--color-surface)`, `border-radius: var(--radius-lg)`, `padding: var(--space-9) var(--space-10)`, `box-shadow: 0 4px 20px rgba(0,0,0,0.08)` as specified in design.md §8.7.  
**Priority:** P1  
**Dependencies:** TASK-CSS-01, TASK-CSS-02

---

### TASK-CSS-07
**Description:** Style the **Clock Card**: `.header-card { text-align: center; }`. Style `#clock` with `font-size: var(--text-xl)`, `font-weight: 300`, `color: var(--color-clock)`, `letter-spacing: 2px`. Style `#date` with `font-size: var(--text-base)`, `color: var(--color-text-muted)`, `margin-top: var(--space-1)`. Style `#greeting` with `font-size: var(--text-lg)`, `font-weight: 600`, `color: var(--color-text-primary)`, `margin-top: 10px`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-06, TASK-HTML-04

---

### TASK-CSS-08
**Description:** Style the **Focus Timer Card**: `.timer-card { text-align: center; }`. Style the section `<h2>` as `.timer-title` with `font-size: var(--text-md)`, `font-weight: 600`, `margin-bottom: 12px`. Style `#timer-display` with `font-size: var(--text-2xl)`, `font-weight: 300`, `color: var(--color-clock)`, `letter-spacing: 3px`, `margin-bottom: 16px`. Style `.timer-controls` as `display: flex; justify-content: center; gap: 10px`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-06, TASK-HTML-06

---

### TASK-CSS-09
**Description:** Style all **button variants** as defined in design.md §8.7: `.btn` base (padding, border-radius, font-size, cursor, transition for opacity and transform), `.btn-primary` (accent background), `.btn-secondary` (neutral background), `.btn-danger` (danger background), `.btn-cancel` (neutral, smaller padding). Include `:hover` and `:active` states for each.  
**Priority:** P1  
**Dependencies:** TASK-CSS-01, TASK-CSS-02

---

### TASK-CSS-10
**Description:** Style **input fields**: `border: 1.5px solid #d0d7f0`, `border-radius: var(--radius-md)`, `padding: var(--space-2) var(--space-4)`, `font-size: var(--text-base)`, `outline: none`, `transition: border-color 0.15s`. Add `:focus` state changing border to `var(--color-accent)`. Style `::placeholder` with `color: var(--color-text-muted)`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-01, TASK-CSS-02

---

### TASK-CSS-11
**Description:** Style the **Tasks Card** layout: `.task-input-row { display: flex; gap: 8px; margin-bottom: 14px; }` with `input { flex: 1; }`. Style `.task-list { display: flex; flex-direction: column; gap: 8px; }`. Style `.task-item { display: flex; align-items: center; gap: 10px; padding: 6px 2px; }`. Style `.task-label` and the `.done` modifier class (`text-decoration: line-through; color: var(--color-text-disabled)`). Style `.task-actions { display: flex; gap: 6px; margin-left: auto; }`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-06, TASK-CSS-09, TASK-CSS-10, TASK-HTML-07

---

### TASK-CSS-12
**Description:** Style the **Quick Links Card** layout: `.link-input-row { display: flex; gap: 8px; margin-bottom: 14px; }`. Style `.link-buttons { display: flex; flex-wrap: wrap; gap: 10px; }`. Style `.link-btn-wrap { position: relative; display: inline-flex; }`. Style `.link-btn` (accent background, inline-flex, padding, favicon gap) and `.link-remove` (absolute position, circle, danger background) as specified in design.md §8.7. Style `.favicon { width: 14px; height: 14px; border-radius: 2px; }`.  
**Priority:** P1  
**Dependencies:** TASK-CSS-06, TASK-CSS-09, TASK-CSS-10, TASK-HTML-08

---

### TASK-CSS-13
**Description:** Implement the global `:focus-visible` rule: `outline: 3px solid var(--color-accent); outline-offset: 2px`. Suppress the default `:focus` outline only when `:focus-visible` is supported.  
**Priority:** P2  
**Dependencies:** TASK-CSS-01

---

### TASK-CSS-14
**Description:** Add `accent-color: var(--color-accent)` to `input[type="checkbox"]` so the native checkbox uses the brand color when checked.  
**Priority:** P2  
**Dependencies:** TASK-CSS-01

---

### TASK-CSS-15
**Description:** Add the `@media (prefers-reduced-motion: reduce)` block: `* { transition: none !important; animation: none !important; }` to disable all motion for users who have requested reduced motion.  
**Priority:** P2  
**Dependencies:** TASK-CSS-02

---

## Group 3 — JavaScript

Tasks in this group implement all application logic inside the `<script>` block. Build in the order listed — StorageService must exist before any module that uses it.

---

### TASK-JS-01
**Description:** Implement **StorageService**: a plain object with `get(key, fallback)` (try/catch `JSON.parse`) and `set(key, value)` (try/catch `JSON.stringify`) as specified in design.md §2.5. This is the only code that may touch `localStorage` directly.  
**Priority:** P0  
**Dependencies:** TASK-HTML-02

---

### TASK-JS-02
**Description:** Implement **ClockComponent.tick()**: read `new Date()`, format `HH:MM:SS` with zero-padding, format the full date string as `Day, Month DD, YYYY`, derive the greeting string from the hour bracket defined in design.md §2.1, and write all three values to `#clock.textContent`, `#date.textContent`, `#greeting.textContent`. Update the `<time>` element's `datetime` attribute with the ISO string.  
**Priority:** P1  
**Dependencies:** TASK-JS-01, TASK-HTML-04

---

### TASK-JS-03
**Description:** Implement **ClockComponent.init()**: call `tick()` immediately (so the display is populated before the first interval fires), then start `setInterval(tick, 1000)`.  
**Priority:** P1  
**Dependencies:** TASK-JS-02

---

### TASK-JS-04
**Description:** Implement **TimerComponent state**: declare `timerState = { remaining: 1500, running: false, intervalId: null }` and `timerRender()` which formats `remaining` as `MM:SS` and writes it to `#timer-display.textContent`.  
**Priority:** P1  
**Dependencies:** TASK-HTML-06

---

### TASK-JS-05
**Description:** Implement **TimerComponent.start()**: guard `if (timerState.running) return`; set `running = true`; assign `intervalId = setInterval(timerTick, 1000)`. Implement **timerTick()**: decrement `remaining`; if `remaining <= 0` call `timerStop()` and set `remaining = 0`; call `timerRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-04

---

### TASK-JS-06
**Description:** Implement **TimerComponent.stop()**: `clearInterval(timerState.intervalId)`; set `running = false`; set `intervalId = null`. Implement **TimerComponent.reset()**: call `stop()`; set `remaining = 1500`; call `timerRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-05

---

### TASK-JS-07
**Description:** Bind **TimerComponent button events**: attach `onclick` (or `addEventListener('click', …)`) on `#btn-start` → `timerStart()`, `#btn-stop` → `timerStop()`, `#btn-reset` → `timerReset()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-05, TASK-JS-06, TASK-HTML-06

---

### TASK-JS-08
**Description:** Implement **TaskComponent state and load()**: declare `let tasks = []`. In `taskLoad()`, call `StorageService.get('dashboard_tasks', [])`, assign the result to `tasks`, and validate that the result is an Array — if not, reset to `[]`.  
**Priority:** P1  
**Dependencies:** TASK-JS-01, TASK-HTML-07

---

### TASK-JS-09
**Description:** Implement **TaskComponent.render()**: clear `#task-list` (`innerHTML = ''`), then for each task in `tasks` build the DOM tree described in design.md §2.3 using `document.createElement` only — `textContent` for all text, never `innerHTML`. Apply `.done` class to the label when `task.done === true`. Set the checkbox's `checked` attribute. Append each row to `#task-list`.  
**Priority:** P1  
**Dependencies:** TASK-JS-08, TASK-HTML-07

---

### TASK-JS-10
**Description:** Implement **TaskComponent.save()**: call `StorageService.set('dashboard_tasks', tasks)`.  
**Priority:** P1  
**Dependencies:** TASK-JS-08

---

### TASK-JS-11
**Description:** Implement **TaskComponent.addTask(text)**: trim `text`; return early if empty. Push `{ id: Date.now().toString(), text: trimmed, done: false }` to `tasks`. Call `taskSave()` and `taskRender()`. Clear `#task-input.value` and call `#task-input.focus()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-09, TASK-JS-10

---

### TASK-JS-12
**Description:** Implement **TaskComponent.toggleDone(id)**: find task by `id`, flip its `done` boolean. Call `taskSave()` and `taskRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-09, TASK-JS-10

---

### TASK-JS-13
**Description:** Implement **TaskComponent.cancelTask(id)**: find task by `id`, set `done = false`. Call `taskSave()` and `taskRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-09, TASK-JS-10

---

### TASK-JS-14
**Description:** Implement **TaskComponent.deleteTask(id)**: filter `tasks` to remove the entry with matching `id`. Call `taskSave()` and `taskRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-09, TASK-JS-10

---

### TASK-JS-15
**Description:** Bind **TaskComponent input events**: attach `addEventListener('keydown', …)` on `#task-input` to call `addTask()` when `event.key === 'Enter'`. Attach `onclick` on `#btn-add-task` to call `addTask(#task-input.value)`.  
**Priority:** P1  
**Dependencies:** TASK-JS-11, TASK-HTML-07

---

### TASK-JS-16
**Description:** Implement **LinkComponent defaults**: declare `const DEFAULT_LINKS = [{ id, name: 'Google', url: 'https://google.com' }, { id, name: 'Gmail', url: 'https://mail.google.com' }, { id, name: 'Calendar', url: 'https://calendar.google.com' }]`. Implement **linkLoad()**: call `StorageService.get('dashboard_links', null)`; if `null` assign a deep copy of `DEFAULT_LINKS`; validate result is an Array; fallback to `DEFAULT_LINKS` on failure.  
**Priority:** P1  
**Dependencies:** TASK-JS-01, TASK-HTML-08

---

### TASK-JS-17
**Description:** Implement **LinkComponent.faviconUrl(url)**: wrap in try/catch; use `new URL(url).origin` to extract the domain; return the Google S2 Favicon API string `https://www.google.com/s2/favicons?domain=${domain}&sz=32`. Return empty string on error.  
**Priority:** P2  
**Dependencies:** TASK-JS-16

---

### TASK-JS-18
**Description:** Implement **LinkComponent.render()**: clear `#link-buttons` (`innerHTML = ''`), then for each link in `links` build the DOM structure from design.md §2.4 using `document.createElement`. Set `a.href`, `a.target = '_blank'`, `a.rel = 'noopener noreferrer'`. Use `textContent` for the link name. Set `img.src = faviconUrl(link.url)` and add an `onerror` handler that hides the image. Set `aria-label` on the remove button as `Remove ${link.name} link`. Append to `#link-buttons`.  
**Priority:** P1  
**Dependencies:** TASK-JS-16, TASK-JS-17, TASK-HTML-08

---

### TASK-JS-19
**Description:** Implement **LinkComponent.save()**: call `StorageService.set('dashboard_links', links)`.  
**Priority:** P1  
**Dependencies:** TASK-JS-16

---

### TASK-JS-20
**Description:** Implement **LinkComponent.addLink(name, url)**: trim both inputs; return early if either is empty. Sanitize URL — if it does not start with `http://` or `https://`, prepend `https://`. Validate the final scheme is `http` or `https`; reject otherwise. Push `{ id: Date.now().toString(), name, url }` to `links`. Call `linkSave()` and `linkRender()`. Clear both inputs and focus `#link-name`.  
**Priority:** P1  
**Dependencies:** TASK-JS-18, TASK-JS-19

---

### TASK-JS-21
**Description:** Implement **LinkComponent.removeLink(id)**: filter `links` to remove the matching entry. Call `linkSave()` and `linkRender()`.  
**Priority:** P1  
**Dependencies:** TASK-JS-18, TASK-JS-19

---

### TASK-JS-22
**Description:** Bind **LinkComponent input events**: attach `addEventListener('keydown', …)` on `#link-url` to call `addLink()` when `event.key === 'Enter'`. Attach `onclick` on `#btn-add-link` to call `addLink(#link-name.value, #link-url.value)`.  
**Priority:** P1  
**Dependencies:** TASK-JS-20, TASK-HTML-08

---

### TASK-JS-23
**Description:** Implement the **Bootstrap sequence**: at the bottom of the `<script>` block, call all `init()` / `load()` + `render()` functions in the correct order: `StorageService` (implicit), `taskLoad()` → `taskRender()`, `linkLoad()` → `linkRender()`, `timerRender()`, `clockTick()` → `setInterval(clockTick, 1000)`.  
**Priority:** P0  
**Dependencies:** TASK-JS-03, TASK-JS-07, TASK-JS-15, TASK-JS-22

---

## Group 4 — LocalStorage

Tasks in this group cover persistence correctness, data integrity, and fallback behaviour. Many depend on the JS tasks above.

---

### TASK-LS-01
**Description:** Verify **first-load behaviour**: on a fresh browser with no `dashboard_tasks` key, `taskLoad()` returns `[]` and the task list renders empty. On a fresh browser with no `dashboard_links` key, `linkLoad()` returns the three default links and they render immediately.  
**Priority:** P1  
**Dependencies:** TASK-JS-08, TASK-JS-16

---

### TASK-LS-02
**Description:** Implement and verify **write-on-mutation**: every call to `addTask`, `toggleDone`, `cancelTask`, `deleteTask`, `addLink`, and `removeLink` triggers its respective `save()` function. Confirm by reading `localStorage.getItem('dashboard_tasks')` in DevTools after each operation.  
**Priority:** P1  
**Dependencies:** TASK-JS-10, TASK-JS-14, TASK-JS-19, TASK-JS-21

---

### TASK-LS-03
**Description:** Implement and verify **hydration on reload**: after adding tasks and links, reload the page and confirm all data (including `done` state) is restored exactly from `localStorage`.  
**Priority:** P1  
**Dependencies:** TASK-LS-02

---

### TASK-LS-04
**Description:** Implement and verify **corrupt-data fallback**: manually set `localStorage.setItem('dashboard_tasks', 'NOT_JSON')` in DevTools, reload, and confirm the app renders an empty task list without throwing an error or white-screening.  
**Priority:** P2  
**Dependencies:** TASK-JS-01, TASK-JS-08

---

### TASK-LS-05
**Description:** Implement and verify **localStorage unavailable fallback**: simulate a storage failure by temporarily overriding `window.localStorage` to throw in DevTools. Confirm the app still loads and all features work in-memory for the session.  
**Priority:** P2  
**Dependencies:** TASK-JS-01

---

### TASK-LS-06
**Description:** Verify **deletion is durable**: delete a task or link, reload the page, and confirm the deleted item does not reappear. This checks that `save()` is called after every delete, not only after add.  
**Priority:** P1  
**Dependencies:** TASK-LS-02, TASK-LS-03

---

---

## Group 5 — Responsive Design

Tasks in this group implement and verify the breakpoint strategy from design.md §6.

---

### TASK-RES-01
**Description:** Add the **mobile breakpoint** CSS: `@media (max-width: 639px)` block that collapses `.bottom-row` to `grid-template-columns: 1fr` so the Timer and Tasks cards stack vertically.  
**Priority:** P1  
**Dependencies:** TASK-CSS-05

---

### TASK-RES-02
**Description:** Add mobile overrides for **font sizes**: inside the `@media (max-width: 639px)` block, reduce `#clock` from `var(--text-xl)` to `2.2rem` and `#timer-display` from `var(--text-2xl)` to `2.4rem`.  
**Priority:** P2  
**Dependencies:** TASK-RES-01, TASK-CSS-07, TASK-CSS-08

---

### TASK-RES-03
**Description:** Add mobile overrides for **touch targets**: inside the `@media (max-width: 639px)` block, set minimum height of `44px` on all `button` and `input` elements (WCAG 2.5.5).  
**Priority:** P2  
**Dependencies:** TASK-RES-01, TASK-CSS-09, TASK-CSS-10

---

### TASK-RES-04
**Description:** Set the **dashboard horizontal padding** for small screens: inside `@media (max-width: 639px)`, apply `padding: 16px` to the page wrapper so cards don't bleed to the viewport edge.  
**Priority:** P2  
**Dependencies:** TASK-RES-01, TASK-CSS-03

---

### TASK-RES-05
**Description:** Verify the **360 px viewport** using DevTools device emulation: all cards are readable, all inputs and buttons are reachable without horizontal scrolling, and no text overflows its container.  
**Priority:** P2  
**Dependencies:** TASK-RES-01, TASK-RES-02, TASK-RES-03, TASK-RES-04

---

### TASK-RES-06
**Description:** Verify the **1280 px viewport**: the Clock card spans full width, the bottom row shows Timer and Tasks side-by-side at equal width, the Quick Links card spans full width below them, and all proportions match the wireframe in design.md §8.8.  
**Priority:** P2  
**Dependencies:** TASK-CSS-04, TASK-CSS-05

---

### TASK-RES-07
**Description:** Verify **Quick Links wrapping** on mobile: when more than three links are present on a narrow viewport, the `.link-buttons` flex container wraps to new lines without breaking the card layout.  
**Priority:** P3  
**Dependencies:** TASK-CSS-12, TASK-RES-01

---

---

## Group 6 — Testing

Manual verification tasks mapped directly to the Acceptance Criteria in requirements.md §6. Each task specifies the exact steps and expected result.

---

### TASK-TEST-01
**Description:** **AC-01 — Live Clock.** Open the page. Confirm the clock shows the current time in `HH:MM:SS` format. Watch for 3 seconds and confirm the seconds digit increments once per second. At a time like 09:05:03, confirm all segments are zero-padded. Leave the page open past midnight and confirm the clock rolls over correctly.  
**Priority:** P1  
**Dependencies:** TASK-JS-03

---

### TASK-TEST-02
**Description:** **AC-02 — Current Date.** Confirm the date reads `Day, Month DD, YYYY` matching today. Simulate midnight by temporarily changing system clock; confirm the date updates without a refresh.  
**Priority:** P1  
**Dependencies:** TASK-JS-02

---

### TASK-TEST-03
**Description:** **AC-03 — Dynamic Greeting.** Use DevTools to mock `new Date()` returning hours 7, 13, 18, and 23. Confirm the greeting reads Good Morning, Good Afternoon, Good Evening, and Good Night respectively. Confirm the greeting updates when time crosses a boundary.  
**Priority:** P1  
**Dependencies:** TASK-JS-02

---

### TASK-TEST-04
**Description:** **AC-04 — Timer Start/Stop/Reset.** Open the page. Confirm display shows `25:00`. Click Start; after 3 seconds confirm the display reads `24:57`. Click Stop; confirm the display freezes. Click Start again; confirm it resumes from the frozen value. Click Reset; confirm display returns to `25:00`. Click Start three times quickly; confirm the timer does not speed up.  
**Priority:** P1  
**Dependencies:** TASK-JS-05, TASK-JS-06, TASK-JS-07

---

### TASK-TEST-05
**Description:** **AC-05 — Timer Auto-Stop.** Set `timerState.remaining = 3` in DevTools console. Click Start. Wait 4 seconds. Confirm display holds at `00:00` and does not go negative or continue counting.  
**Priority:** P1  
**Dependencies:** TASK-JS-05

---

### TASK-TEST-06
**Description:** **AC-06 — Add Task.** Type "Buy groceries" and click Add. Confirm the task appears in the list. Clear the input, type "Walk the dog", press Enter. Confirm it also appears. Click Add with an empty input; confirm nothing is added. Confirm the input is cleared and focused after each successful add.  
**Priority:** P1  
**Dependencies:** TASK-JS-11, TASK-JS-15

---

### TASK-TEST-07
**Description:** **AC-07 — Complete & Cancel Task.** Check a task's checkbox. Confirm the label gets a strikethrough. Click Cancel on the same task. Confirm the checkbox is unchecked and the strikethrough is removed. Confirm the task is still in the list.  
**Priority:** P1  
**Dependencies:** TASK-JS-12, TASK-JS-13

---

### TASK-TEST-08
**Description:** **AC-08 — Delete Task.** Click Delete on a task. Confirm it is removed from the DOM immediately. Refresh the page. Confirm the deleted task does not reappear.  
**Priority:** P1  
**Dependencies:** TASK-JS-14, TASK-LS-06

---

### TASK-TEST-09
**Description:** **AC-09 — Task Persistence.** Add three tasks, check one. Refresh the page. Confirm all three tasks are restored with their correct `done` state. Delete one task and refresh. Confirm it is gone.  
**Priority:** P1  
**Dependencies:** TASK-LS-03

---

### TASK-TEST-10
**Description:** **AC-10 — Add Quick Link.** Enter "GitHub" and "github.com", click Add Link. Confirm a button labelled "GitHub" appears. Inspect its `href` and confirm it is `https://github.com`. Confirm both input fields are cleared after adding. Click Add Link with the name field empty; confirm nothing is added. Click Add Link with the URL field empty; confirm nothing is added.  
**Priority:** P1  
**Dependencies:** TASK-JS-20, TASK-JS-22

---

### TASK-TEST-11
**Description:** **AC-11 — Favicon Display.** Confirm each default link (Google, Gmail, Calendar) shows a favicon icon. Confirm that if a favicon fails to load (test with a fake domain), the button still renders correctly without a broken image icon.  
**Priority:** P2  
**Dependencies:** TASK-JS-17, TASK-JS-18

---

### TASK-TEST-12
**Description:** **AC-12 — Open in New Tab.** Click a quick link button. Confirm the target URL opens in a new tab. Confirm the dashboard tab remains open. Inspect the `<a>` element in DevTools and confirm `rel="noopener noreferrer"` is present.  
**Priority:** P1  
**Dependencies:** TASK-JS-18

---

### TASK-TEST-13
**Description:** **AC-13 — Remove Quick Link.** Click the × button on a link. Confirm it disappears from the panel immediately. Refresh the page. Confirm it does not return.  
**Priority:** P1  
**Dependencies:** TASK-JS-21, TASK-LS-06

---

### TASK-TEST-14
**Description:** **AC-14 — Default Links.** Open the page in a fresh private/incognito window (no prior `localStorage`). Confirm Google, Gmail, and Calendar buttons are present. Clear `localStorage` via DevTools and refresh. Confirm the three defaults reappear.  
**Priority:** P1  
**Dependencies:** TASK-JS-16, TASK-LS-01

---

### TASK-TEST-15
**Description:** **AC-15 — Link Persistence.** Add a custom link. Refresh. Confirm it is still there. Remove it. Refresh. Confirm it is gone.  
**Priority:** P1  
**Dependencies:** TASK-LS-03

---

### TASK-TEST-16
**Description:** **AC-16 — XSS Prevention.** Add a task with text `<script>alert(1)</script>`. Confirm no alert fires and the text renders literally in the DOM. Add a quick link named `<b>bold</b>`. Confirm the name renders as literal text, not styled HTML. Inspect the DOM with DevTools to confirm `textContent` was used, not `innerHTML`.  
**Priority:** P0  
**Dependencies:** TASK-JS-09, TASK-JS-18

---

### TASK-TEST-17
**Description:** **AC-17 — Offline Functionality.** In DevTools Network tab, set throttling to "Offline". Reload the page. Confirm clock, timer, tasks, and links all function normally. Confirm only favicons fail to load (and do so gracefully). Re-enable network and confirm favicons load on next render.  
**Priority:** P2  
**Dependencies:** TASK-JS-23

---

### TASK-TEST-18
**Description:** **AC-18 — Responsive Layout.** In DevTools, emulate a 375 × 812 px device. Confirm all sections are readable, no horizontal scrolling occurs, and all controls are tappable. Switch to 1280 × 800 px. Confirm the bottom row shows Timer and Tasks side-by-side.  
**Priority:** P1  
**Dependencies:** TASK-RES-05, TASK-RES-06

---

### TASK-TEST-19
**Description:** **Keyboard-only navigation.** Tab through the entire page without touching the mouse. Confirm: (1) a visible focus ring appears on every focused element, (2) all buttons activate with Space or Enter, (3) checkboxes toggle with Space, (4) tasks and links can be added by pressing Enter in their inputs, (5) the × and Delete/Cancel buttons are reachable and operable.  
**Priority:** P2  
**Dependencies:** TASK-CSS-13, TASK-JS-23

---

### TASK-TEST-20
**Description:** **Cross-browser smoke test.** Open `index.html` directly (file:// or local server) in the two latest stable versions of Chrome, Firefox, Edge, and Safari. Confirm all six features work without console errors in each browser.  
**Priority:** P2  
**Dependencies:** TASK-JS-23, TASK-RES-01

---

## Task Summary

| Group | Tasks | P0 | P1 | P2 | P3 |
|---|---|---|---|---|---|
| HTML | 9 | 3 | 5 | 1 | 0 |
| CSS | 15 | 2 | 7 | 5 | 0 |
| JavaScript | 23 | 3 | 17 | 2 | 0 |
| LocalStorage | 6 | 0 | 4 | 2 | 0 |
| Responsive Design | 7 | 0 | 1 | 5 | 1 |
| Testing | 20 | 1 | 11 | 7 | 0 |
| **Total** | **80** | **9** | **45** | **22** | **1** |

---

## Recommended Build Order

```
Phase 1 — Foundation (P0 tasks)
  TASK-HTML-01 → TASK-HTML-02 → TASK-HTML-03
  TASK-CSS-01  → TASK-CSS-02
  TASK-JS-01   → TASK-JS-23 (bootstrap skeleton)
  TASK-TEST-16 (XSS check — verify early)

Phase 2 — Core Features (P1 HTML + CSS + JS)
  HTML:  TASK-HTML-04 → 05 → 06 → 07 → 08
  CSS:   TASK-CSS-03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12
  JS:    TASK-JS-02 → 03 (Clock)
         TASK-JS-04 → 05 → 06 → 07 (Timer)
         TASK-JS-08 → 09 → 10 → 11 → 12 → 13 → 14 → 15 (Tasks)
         TASK-JS-16 → 18 → 19 → 20 → 21 → 22 (Links)
  LS:    TASK-LS-01 → 02 → 03 → 06

Phase 3 — Quality & Polish (P2 tasks)
  CSS:   TASK-CSS-13 → 14 → 15
  JS:    TASK-JS-17 (favicons)
  LS:    TASK-LS-04 → 05
  RES:   TASK-RES-01 → 02 → 03 → 04

Phase 4 — Verification (Testing tasks)
  Run TASK-TEST-01 through TASK-TEST-20 in sequence
  TASK-RES-05 → 06 → 07
```

---

*End of document*
