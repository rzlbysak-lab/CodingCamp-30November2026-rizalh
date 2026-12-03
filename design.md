# Personal Productivity Dashboard — Design Document

**Document version:** 1.0  
**Author:** Product / Engineering  
**Date:** December 3, 2026  
**Status:** Approved  
**References:** `requirements.md` v1.0

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Component Design](#2-component-design)
3. [Folder Structure](#3-folder-structure)
4. [LocalStorage Schema](#4-localstorage-schema)
5. [Data Flow Diagram](#5-data-flow-diagram)
6. [Responsive Design Strategy](#6-responsive-design-strategy)
7. [Accessibility Strategy](#7-accessibility-strategy)
8. [UI Design System](#8-ui-design-system)

---

## 1. System Architecture

### 1.1 Overview

The application is a **zero-dependency, single-file, client-side SPA**. There is no build step, no bundler, no server, and no network requests beyond optional favicon resolution. Everything — markup, styles, and logic — lives in one `index.html` file delivered directly to the browser.

```
┌──────────────────────────────────────────────────────────────┐
│                        Browser                               │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │                    index.html                       │     │
│  │                                                     │     │
│  │  ┌──────────┐  ┌──────────┐  ┌────────────────┐    │     │
│  │  │  <style> │  │  <body>  │  │   <script>     │    │     │
│  │  │  CSS3    │  │  HTML5   │  │   Vanilla JS   │    │     │
│  │  └──────────┘  └──────────┘  └────────────────┘    │     │
│  │                                     │               │     │
│  │                          ┌──────────▼──────────┐    │     │
│  │                          │   Module Sections   │    │     │
│  │                          │  ┌───────────────┐  │    │     │
│  │                          │  │  ClockModule  │  │    │     │
│  │                          │  ├───────────────┤  │    │     │
│  │                          │  │  TimerModule  │  │    │     │
│  │                          │  ├───────────────┤  │    │     │
│  │                          │  │  TaskModule   │  │    │     │
│  │                          │  ├───────────────┤  │    │     │
│  │                          │  │  LinkModule   │  │    │     │
│  │                          │  └───────────────┘  │    │     │
│  │                          └──────────┬──────────┘    │     │
│  │                                     │               │     │
│  │                          ┌──────────▼──────────┐    │     │
│  │                          │  StorageService     │    │     │
│  │                          │  (localStorage)     │    │     │
│  │                          └─────────────────────┘    │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                              │
│  External (optional, non-critical):                          │
│  └─ Google S2 Favicon API  (favicon images only)             │
└──────────────────────────────────────────────────────────────┘
```

### 1.2 Architectural Principles

| Principle | Implementation |
|---|---|
| **Single Responsibility** | Each module owns one feature domain and one section of the DOM |
| **Unidirectional Data Flow** | User action → state mutation → `localStorage` write → DOM re-render |
| **Progressive Enhancement** | Core content renders without JS; JS layers interactivity on top |
| **Graceful Degradation** | `localStorage` failures fall back silently to in-memory state |
| **XSS Safety** | All user-supplied strings written via `textContent`, never `innerHTML` |

### 1.3 Runtime Model

```
Page Load
   │
   ├─ DOM ready
   ├─ StorageService.load()  ──► read localStorage keys
   ├─ ClockModule.init()     ──► setInterval(tick, 1000)
   ├─ TimerModule.init()     ──► render 25:00, bind buttons
   ├─ TaskModule.init()      ──► hydrate task list from storage
   └─ LinkModule.init()      ──► hydrate link buttons from storage

Every 1 s
   └─ ClockModule.tick()     ──► update #clock, #date, #greeting

On User Action
   └─ Module handler         ──► mutate state → save → renderModule()
```

---

## 2. Component Design

Each component maps to one visual card in the UI. Components share a common interface pattern: `init()`, `render()`, and event handlers. They communicate only through the shared `StorageService` — never directly with each other.

---

### 2.1 ClockComponent

**Responsibility:** Live clock, current date, and dynamic greeting.

**DOM Target:** `#clock`, `#date`, `#greeting`

**State:** Stateless — reads `new Date()` on every tick.

**Behaviour:**

```
tick() {
  now = new Date()
  #clock    ← HH:MM:SS (zero-padded)
  #date     ← Day, Month DD, YYYY
  #greeting ← derived from hour bracket
}
```

**Greeting Logic:**

| Hour Range | Greeting |
|---|---|
| 05:00 – 11:59 | Good Morning |
| 12:00 – 16:59 | Good Afternoon |
| 17:00 – 20:59 | Good Evening |
| 21:00 – 04:59 | Good Night |

**Interval:** `setInterval(tick, 1000)` started on `init()`.

---

### 2.2 TimerComponent

**Responsibility:** Pomodoro countdown timer with Start / Stop / Reset.

**DOM Target:** `#timer-display`, `#btn-start`, `#btn-stop`, `#btn-reset`

**State (in-memory only — not persisted):**

```
timerState = {
  remaining: 1500,   // seconds (25 × 60)
  running:   false,
  intervalId: null
}
```

**State Machine:**

```
         ┌──────────────────────────────┐
         │                              │
    [IDLE / PAUSED]  ──start──►  [RUNNING]
         ▲                        │    │
         │                      stop  reaches 0
         └────────────────────────┘    │
                                       ▼
                                  [FINISHED]
         ◄─────────reset─────────────────
```

**Methods:**

| Method | Action |
|---|---|
| `start()` | Guard if already running; set `running = true`; start interval |
| `stop()` | Clear interval; set `running = false`; preserve `remaining` |
| `reset()` | Call `stop()`; set `remaining = 1500`; call `render()` |
| `tick()` | Decrement `remaining`; if `0` call `stop()`; call `render()` |
| `render()` | Format `MM:SS`; write to `#timer-display` |

---

### 2.3 TaskComponent

**Responsibility:** Add, complete, cancel, and delete tasks; persist to localStorage.

**DOM Target:** `#task-input`, `#btn-add-task`, `#task-list`

**State:**

```js
// In-memory, mirrored to localStorage key "dashboard_tasks"
tasks = [
  { id: "uuid-string", text: "Task label", done: false },
  ...
]
```

**Task Object Schema:**

| Field | Type | Description |
|---|---|---|
| `id` | `string` | `Date.now().toString()` — unique identifier |
| `text` | `string` | User-supplied task label (sanitized via `textContent`) |
| `done` | `boolean` | Completion state |

**Methods:**

| Method | Action |
|---|---|
| `addTask(text)` | Validate non-empty; push new task object; save; render |
| `toggleDone(id)` | Flip `done` on matching task; save; render |
| `cancelTask(id)` | Set `done = false` on matching task; save; render |
| `deleteTask(id)` | Filter out matching task; save; render |
| `render()` | Clear `#task-list`; rebuild DOM nodes from state array |
| `save()` | `StorageService.set('dashboard_tasks', tasks)` |
| `load()` | `StorageService.get('dashboard_tasks')` with fallback `[]` |

**DOM Construction (per task row):**

```
<div class="task-item">
  <input type="checkbox" />          ← toggleDone(id)
  <span class="task-label" />        ← textContent = task.text
  <div class="task-actions">
    <button class="btn-cancel" />    ← cancelTask(id)
    <button class="btn-delete" />    ← deleteTask(id)
  </div>
</div>
```

---

### 2.4 LinkComponent

**Responsibility:** Add, display, and remove quick-access links; persist to localStorage.

**DOM Target:** `#link-name`, `#link-url`, `#btn-add-link`, `#link-buttons`

**State:**

```js
// In-memory, mirrored to localStorage key "dashboard_links"
links = [
  { id: "uuid-string", name: "Google", url: "https://google.com" },
  ...
]
```

**Link Object Schema:**

| Field | Type | Description |
|---|---|---|
| `id` | `string` | `Date.now().toString()` — unique identifier |
| `name` | `string` | Display label for the button |
| `url` | `string` | Fully qualified URL (auto-prefixed with `https://` if no scheme) |

**URL Sanitization:**

```
raw input → trim
if not startsWith("http://") and not startsWith("https://")
  → prepend "https://"
validate scheme is http or https → else reject
```

**Methods:**

| Method | Action |
|---|---|
| `addLink(name, url)` | Validate both non-empty; sanitize URL; push; save; render |
| `removeLink(id)` | Filter out matching link; save; render |
| `render()` | Clear `#link-buttons`; rebuild button wrappers from state |
| `save()` | `StorageService.set('dashboard_links', links)` |
| `load()` | `StorageService.get('dashboard_links')` with fallback to defaults |
| `faviconUrl(url)` | Return Google S2 Favicon API URL for the domain |

**DOM Construction (per link):**

```
<div class="link-btn-wrap">
  <a class="link-btn" href={url} target="_blank" rel="noopener noreferrer">
    <img class="favicon" src={faviconUrl} />
    {name}                             ← textContent
  </a>
  <button class="link-remove">×</button>  ← removeLink(id)
</div>
```

---

### 2.5 StorageService

**Responsibility:** Centralised, failure-safe wrapper around `localStorage`.

```js
StorageService = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;   // corrupted JSON or storage unavailable
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // quota exceeded or private browsing — fail silently
    }
  }
}
```

---

## 3. Folder Structure

The project ships as a single file. The folder structure below reflects the **logical organisation within that file** and the supporting project files.

```
CodingCamp-30November2026-rizalh/
│
├── index.html              ← Entire application (markup + styles + logic)
│
├── requirements.md         ← Product requirements (PM artifact)
├── design.md               ← This document (design artifact)
├── README.md               ← Project overview and usage instructions
│
└── .git/                   ← Git version control
```

### Internal Structure of `index.html`

```
index.html
├── <head>
│   ├── <meta> (charset, viewport, title)
│   └── <style>
│       ├── /* 1. CSS Custom Properties (Design Tokens) */
│       ├── /* 2. Reset & Base */
│       ├── /* 3. Layout — Dashboard Grid */
│       ├── /* 4. Card (shared glassmorphism style) */
│       ├── /* 5. ClockComponent styles */
│       ├── /* 6. TimerComponent styles */
│       ├── /* 7. TaskComponent styles */
│       ├── /* 8. LinkComponent styles */
│       └── /* 9. Responsive breakpoints */
│
└── <body>
    ├── <div class="dashboard">
    │   ├── <!-- Clock Card -->
    │   ├── <div class="bottom-row">
    │   │   ├── <!-- Timer Card -->
    │   │   └── <!-- Tasks Card -->
    │   └── <!-- Quick Links Card -->
    │
    └── <script>
        ├── // ── StorageService ──────────────
        ├── // ── ClockComponent ──────────────
        ├── // ── TimerComponent ──────────────
        ├── // ── TaskComponent ───────────────
        ├── // ── LinkComponent ───────────────
        └── // ── Bootstrap (init all) ────────
```

---

## 4. LocalStorage Schema

### 4.1 Keys

| Key | Type | Default | Description |
|---|---|---|---|
| `dashboard_tasks` | `JSON Array` | `[]` | Persisted task list |
| `dashboard_links` | `JSON Array` | *(3 default links)* | Persisted quick links |

### 4.2 `dashboard_tasks` Schema

```json
[
  {
    "id":   "1700000000001",
    "text": "Review pull requests",
    "done": false
  },
  {
    "id":   "1700000000002",
    "text": "Write design doc",
    "done": true
  }
]
```

| Field | Type | Constraints |
|---|---|---|
| `id` | `string` | Unique; generated via `Date.now().toString()` |
| `text` | `string` | Non-empty; max display truncated by CSS |
| `done` | `boolean` | `true` = completed, `false` = active or cancelled |

### 4.3 `dashboard_links` Schema

```json
[
  {
    "id":   "1700000000010",
    "name": "Google",
    "url":  "https://google.com"
  },
  {
    "id":   "1700000000011",
    "name": "Gmail",
    "url":  "https://mail.google.com"
  },
  {
    "id":   "1700000000012",
    "name": "Calendar",
    "url":  "https://calendar.google.com"
  }
]
```

| Field | Type | Constraints |
|---|---|---|
| `id` | `string` | Unique; generated via `Date.now().toString()` |
| `name` | `string` | Non-empty; display label |
| `url` | `string` | Must begin with `http://` or `https://` after sanitization |

### 4.4 Data Lifecycle

```
First load (no key in localStorage)
  └─► Use hardcoded defaults
  └─► Write defaults to localStorage

Subsequent loads
  └─► Read JSON from localStorage
  └─► Parse with try/catch
  └─► On parse error → discard → use defaults → overwrite

Mutation (add / update / delete)
  └─► Update in-memory array
  └─► Re-render DOM
  └─► Write updated array to localStorage
```

### 4.5 Storage Size Estimate

| Data | Typical Payload | Practical Limit |
|---|---|---|
| 50 tasks | ~4 KB | Fits easily within 5 MB localStorage quota |
| 30 links | ~3 KB | Fits easily within 5 MB localStorage quota |

---

## 5. Data Flow Diagram

### 5.1 Overall Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         User                                    │
└──────┬──────────────────────────────────────────────────────────┘
       │  Interaction (click, keypress, checkbox)
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Event Handler                              │
│  (addTask / toggleDone / deleteTask / addLink / removeLink /    │
│   timerStart / timerStop / timerReset)                          │
└──────┬──────────────────────────────────────────────────────────┘
       │  Mutate in-memory state
       ▼
┌─────────────────┐          ┌──────────────────────────────────┐
│   Module State  │──save───►│       StorageService.set()       │
│  (tasks / links)│          │       localStorage write         │
└──────┬──────────┘          └──────────────────────────────────┘
       │  render()
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DOM Update                               │
│  (rebuild #task-list or #link-buttons from current state)       │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Page Load Flow

```
browser requests index.html
       │
       ▼
  HTML parsed → CSS applied → JS executed
       │
       ├─ StorageService.get('dashboard_tasks', [])
       │       └─► tasks[] populated
       │
       ├─ StorageService.get('dashboard_links', DEFAULTS)
       │       └─► links[] populated
       │
       ├─ TaskComponent.render()   → builds #task-list
       ├─ LinkComponent.render()   → builds #link-buttons
       ├─ TimerComponent.render()  → shows 25:00
       └─ ClockComponent.tick()    → shows current time, date, greeting
                 └─ setInterval(tick, 1000) → runs every second
```

### 5.3 Clock Tick Flow

```
setInterval(1000ms)
       │
       ▼
  now = new Date()
       │
       ├─ format HH:MM:SS  → #clock.textContent
       ├─ format Day, Mon D, YYYY → #date.textContent
       └─ derive greeting from hour → #greeting.textContent
```

### 5.4 Timer Flow

```
[Start click]
       │
       ├─ guard: if running → return
       ├─ set running = true
       └─ intervalId = setInterval(timerTick, 1000)
              │
              ▼
         remaining -= 1
              │
         remaining > 0 ? → render MM:SS to #timer-display
              │
         remaining = 0 ? → stop() → render 00:00

[Stop click]
       └─ clearInterval(intervalId); running = false

[Reset click]
       └─ stop(); remaining = 1500; render()
```

### 5.5 Task Mutation Flow (example: Add)

```
User types in #task-input → presses Enter or clicks Add
       │
       ▼
  addTask(text)
       │
       ├─ trim(text) === '' ? → return (no-op)
       ├─ tasks.push({ id: Date.now(), text, done: false })
       ├─ StorageService.set('dashboard_tasks', tasks)
       ├─ TaskComponent.render()   ← rebuilds entire list from tasks[]
       └─ clear & focus #task-input
```

---

## 6. Responsive Design Strategy

### 6.1 Breakpoints

| Name | Range | Layout |
|---|---|---|
| **Mobile** | 360 px – 639 px | Single column; all cards stack vertically |
| **Tablet** | 640 px – 959 px | Single column; cards slightly wider |
| **Desktop** | 960 px + | Two-column bottom row (Timer left, Tasks right) |

### 6.2 Layout Grid

```
/* Desktop (≥960px) */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 960px;
}

.bottom-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

/* Mobile (<640px) */
@media (max-width: 639px) {
  .bottom-row {
    grid-template-columns: 1fr;   /* stack vertically */
  }
}
```

### 6.3 Card Sizing

| Element | Desktop | Mobile |
|---|---|---|
| Dashboard max-width | 960 px | 100% with 16 px side padding |
| Clock font | 3 rem | 2.2 rem |
| Timer display font | 3.2 rem | 2.4 rem |
| Button tap target | ≥ 36 px height | ≥ 44 px height (WCAG 2.5.5) |
| Input height | 36 px | 44 px |

### 6.4 Fluid Sizing Strategy

- Widths use `%` or `fr` units; nothing is fixed-pixel except maximum constraints.
- Font sizes use `rem` to respect user browser font preferences.
- Gaps and padding use `px` for predictable spacing at all scales.
- The outer dashboard container is centered with `margin: 0 auto` and padded on mobile.

### 6.5 Touch Considerations

- All interactive targets are at least 44 × 44 px on mobile (WCAG 2.5.5).
- The × remove button on quick links uses a larger hit area than its visual size via padding.
- No hover-only interactions — all states are also accessible on tap.

---

## 7. Accessibility Strategy

### 7.1 Semantic HTML

| Element | Usage |
|---|---|
| `<main>` | Wraps the entire dashboard |
| `<section>` + `<h2>` | Each card is a labelled section (Clock, Focus Timer, Tasks, Quick Links) |
| `<ul>` + `<li>` | Task list and link list use proper list semantics |
| `<label>` | Every input has an associated `<label>` (visually hidden where layout doesn't allow visible labels) |
| `<button>` | All interactive controls use `<button>`, never `<div onclick>` |
| `<a>` | Quick links use anchor elements with valid `href` |
| `<time>` | Clock output wrapped in `<time>` with `datetime` attribute |

### 7.2 ARIA

| Component | ARIA Usage |
|---|---|
| Timer display | `aria-live="polite"` on `#timer-display` — screen readers announce changes |
| Timer buttons | `aria-label="Start focus timer"`, `aria-label="Stop focus timer"`, `aria-label="Reset focus timer"` |
| Task checkbox | Native `<input type="checkbox">` — no ARIA needed |
| Delete button | `aria-label="Delete task: {task text}"` |
| Remove link button | `aria-label="Remove {link name} link"` |
| Task list | `role="list"` on `<ul>` to fix VoiceOver + CSS list-style removal |

### 7.3 Keyboard Navigation

| Action | Key |
|---|---|
| Add task | `Tab` to input, type, `Enter` |
| Add link | `Tab` to name input, `Tab` to URL input, `Enter` |
| Start/Stop/Reset timer | `Tab` to button, `Space` or `Enter` |
| Check/uncheck task | `Tab` to checkbox, `Space` |
| Delete / Cancel task | `Tab` to button, `Enter` |
| Remove quick link | `Tab` to × button, `Enter` |

Focus order follows DOM order (top-to-bottom, left-to-right), which matches visual order.

### 7.4 Colour Contrast

| Element | Foreground | Background | Ratio | WCAG Level |
|---|---|---|---|---|
| Body text on card | `#333333` | `#ffffff` | 12.6:1 | AAA |
| Clock & timer digits | `#7b8ed4` | `#ffffff` | 3.2:1 | AA Large |
| Button label (primary) | `#ffffff` | `#5b75e8` | 4.6:1 | AA |
| Button label (danger) | `#ffffff` | `#e85b5b` | 3.8:1 | AA Large |
| Placeholder text | `#999999` | `#ffffff` | 2.9:1 | *(informational only — not required)* |
| Date / subtitle | `#888888` | `#ffffff` | 3.9:1 | AA Large |

### 7.5 Focus Styles

```css
/* Visible focus ring for all interactive elements */
:focus-visible {
  outline: 3px solid #5b75e8;
  outline-offset: 2px;
}
```

Browser default `:focus` is suppressed only when `:focus-visible` is supported, ensuring keyboard users always see a focus indicator.

### 7.6 Motion

No animations are essential to function. Any transitions (button scale, opacity hover) are wrapped in:

```css
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
```

---

## 8. UI Design System

### 8.1 Visual Language

The dashboard takes visual cues from the screenshot:

- **Purple gradient background** — creates depth and a calm, focused atmosphere
- **White glassmorphism cards** — solid white with soft shadow, lifted off the gradient
- **Rounded corners** — consistent 16 px border-radius across all cards and controls
- **Soft blue accent** — interactive elements use a muted indigo-blue, not aggressive primary colors
- **Generous whitespace** — padding and gap create breathing room

---

### 8.2 Color Palette

```
── Background ───────────────────────────────────────────────────
  --color-bg-start:    #8b93d4   Purple-blue (gradient start)
  --color-bg-mid:      #a78fd4   Soft violet (gradient midpoint)
  --color-bg-end:      #c4a0e8   Lavender (gradient end)

── Surface ──────────────────────────────────────────────────────
  --color-surface:     #ffffff   Card background
  --color-surface-alt: #f4f6fd   Input / subtle backgrounds

── Accent ───────────────────────────────────────────────────────
  --color-accent:      #5b75e8   Primary buttons, checkbox, focus ring
  --color-accent-hover:#4a62d6   Primary button hover
  --color-clock:       #7b8ed4   Clock & timer numerals

── Semantic ─────────────────────────────────────────────────────
  --color-danger:      #e85b5b   Delete button, destructive actions
  --color-danger-hover:#d04040   Delete button hover
  --color-neutral:     #e8ecf5   Secondary buttons (Stop, Reset, Cancel)
  --color-neutral-hover:#d6daf0  Secondary button hover

── Text ─────────────────────────────────────────────────────────
  --color-text-primary:  #222222  Headings & greeting
  --color-text-secondary:#333333  Body / task labels
  --color-text-muted:    #888888  Date, placeholder, subtitles
  --color-text-disabled: #aaaaaa  Completed task strikethrough
  --color-text-on-accent:#ffffff  Text on colored buttons
```

---

### 8.3 Typography

```
── Font Stack ───────────────────────────────────────────────────
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI',
               Roboto, Helvetica Neue, Arial, sans-serif;

── Scale ────────────────────────────────────────────────────────
  --text-xs:   0.75rem   (12px)  — favicons label, minor hints
  --text-sm:   0.85rem   (13.6px)— button labels, link names
  --text-base: 0.9rem    (14.4px)— task labels, input text
  --text-md:   1rem      (16px)  — section headings (Timer, Tasks…)
  --text-lg:   1.5rem    (24px)  — greeting
  --text-xl:   3rem      (48px)  — live clock
  --text-2xl:  3.2rem    (51.2px)— timer countdown

── Weights ──────────────────────────────────────────────────────
  300 — Clock digits, timer digits (light / thin feel)
  400 — Body text, task labels, input values
  600 — Card headings, greeting, button labels
```

---

### 8.4 Spacing Scale

Based on a 4 px base unit:

```
--space-1:   4px    — icon gap, micro padding
--space-2:   8px    — button vertical padding, small gaps
--space-3:   10px   — button horizontal padding
--space-4:   12px   — input padding, tight gaps
--space-5:   14px   — section heading bottom margin
--space-6:   16px   — card gap, layout gutter
--space-7:   20px   — button horizontal padding (wider)
--space-8:   24px   — body padding on mobile
--space-9:   28px   — card vertical padding
--space-10:  32px   — card horizontal padding
```

---

### 8.5 Border Radius

```
--radius-sm:  6px    — small buttons (Cancel, Delete, link-remove)
--radius-md:  8px    — standard buttons, inputs, link buttons
--radius-lg:  16px   — cards
--radius-full:50%    — link remove × circle button
```

---

### 8.6 Shadows & Elevation

```
── Card shadow ──────────────────────────────────────────────────
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

── Background gradient ──────────────────────────────────────────
  background: linear-gradient(
    135deg,
    var(--color-bg-start)  0%,
    var(--color-bg-mid)    50%,
    var(--color-bg-end)    100%
  );

── Glassmorphism note ───────────────────────────────────────────
  Cards use solid white (#ffffff) rather than frosted glass
  (backdrop-filter: blur) to ensure text legibility across all
  browsers and to avoid performance cost on low-end devices.
  The visual effect of "floating" cards is achieved through
  the elevation shadow alone.
```

---

### 8.7 Component Styles

#### Card

```css
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);       /* 16px */
  padding: var(--space-9) var(--space-10); /* 28px 32px */
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}
```

#### Primary Button

```css
.btn-primary {
  background: var(--color-accent);       /* #5b75e8 */
  color: var(--color-text-on-accent);
  border: none;
  border-radius: var(--radius-md);       /* 8px */
  padding: var(--space-2) var(--space-7); /* 8px 20px */
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}
.btn-primary:hover  { opacity: 0.88; }
.btn-primary:active { transform: scale(0.96); }
```

#### Secondary Button

```css
.btn-secondary {
  background: var(--color-neutral);      /* #e8ecf5 */
  color: #444;
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-7);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: background 0.15s, transform 0.1s;
}
.btn-secondary:hover  { background: var(--color-neutral-hover); }
.btn-secondary:active { transform: scale(0.96); }
```

#### Danger Button

```css
.btn-danger {
  background: var(--color-danger);       /* #e85b5b */
  color: var(--color-text-on-accent);
  border: none;
  border-radius: var(--radius-sm);       /* 6px */
  padding: 5px var(--space-4);           /* 5px 12px */
  font-size: var(--text-xs);
  cursor: pointer;
  transition: background 0.15s;
}
.btn-danger:hover { background: var(--color-danger-hover); }
```

#### Input Field

```css
input[type="text"] {
  background: var(--color-surface);
  border: 1.5px solid #d0d7f0;
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-4);  /* 8px 12px */
  font-size: var(--text-base);
  color: var(--color-text-secondary);
  outline: none;
  transition: border-color 0.15s;
}
input[type="text"]:focus {
  border-color: var(--color-accent);
}
input[type="text"]::placeholder {
  color: var(--color-text-muted);
}
```

#### Quick Link Button

```css
.link-btn {
  background: var(--color-accent);
  color: var(--color-text-on-accent);
  border-radius: var(--radius-md);
  padding: var(--space-2) 36px var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  text-decoration: none;
  transition: opacity 0.15s;
}
.link-btn:hover { opacity: 0.88; }

.link-remove {
  position: absolute;
  right: -6px; top: -6px;
  width: 18px; height: 18px;
  background: var(--color-danger);
  color: #fff;
  border-radius: var(--radius-full);
  font-size: 11px;
  border: none;
  cursor: pointer;
}
```

---

### 8.8 Layout Wireframe

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│   ┌──────────────────────────────────────────────────────┐  │
│   │                  CLOCK CARD                          │  │
│   │            10:45:22  (HH:MM:SS)                      │  │
│   │         Tuesday, January 27, 2026                    │  │
│   │                Good Morning                          │  │
│   └──────────────────────────────────────────────────────┘  │
│                                                              │
│   ┌───────────────────────┐  ┌───────────────────────────┐  │
│   │   FOCUS TIMER CARD    │  │      TASKS CARD           │  │
│   │                       │  │                           │  │
│   │      Focus Timer      │  │  Tasks                    │  │
│   │        25:00          │  │  ┌──────────────┐ [Add]   │  │
│   │  [Start][Stop][Reset] │  │  │ Add a task…  │         │  │
│   │                       │  │  └──────────────┘         │  │
│   │                       │  │  ☐ belanja  [Cancel][Del] │  │
│   │                       │  │  ☐ belajar  [Cancel][Del] │  │
│   └───────────────────────┘  └───────────────────────────┘  │
│                                                              │
│   ┌──────────────────────────────────────────────────────┐  │
│   │                  QUICK LINKS CARD                    │  │
│   │  Quick Links                                         │  │
│   │  [Link name] [URL] [Add Link]                        │  │
│   │  [G Google ×]  [Gmail ×]  [Calendar ×]              │  │
│   └──────────────────────────────────────────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
  Purple gradient background (135deg: #8b93d4 → #a78fd4 → #c4a0e8)
```

---

### 8.9 Interactive State Summary

| State | Visual Change |
|---|---|
| Button `:hover` | `opacity: 0.88` |
| Button `:active` | `transform: scale(0.96)` |
| Button `:focus-visible` | `outline: 3px solid #5b75e8` with 2px offset |
| Input `:focus` | Border color changes to `#5b75e8` |
| Task `done = true` | Label gets `text-decoration: line-through; color: #aaa` |
| Favicon load error | `img` hidden via `onerror`; button layout unaffected |
| Timer at `00:00` | Display freezes; Start has no effect until Reset |

---

*End of document*
