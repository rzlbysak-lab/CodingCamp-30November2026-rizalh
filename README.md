# Personal Productivity Dashboard

A lightweight, zero-dependency productivity dashboard that runs entirely in the browser. No frameworks, no build step, no backend — just open `index.html` and start working.

---

## Features

| Feature | Description |
|---|---|
| **Live Clock** | Real-time `HH:MM:SS` display, updates every second |
| **Current Date** | Full date in `Day, Month DD, YYYY` format |
| **Dynamic Greeting** | Time-aware greeting (Morning / Afternoon / Evening / Night) |
| **Pomodoro Timer** | 25-minute countdown with Start, Stop, and Reset |
| **Task Manager** | Add, complete, cancel, and delete tasks — persisted across sessions |
| **Quick Links** | Add named bookmarks that open in a new tab — persisted across sessions |

---

## Project Structure

```
/
├── index.html          # Application entry point — semantic HTML5 markup
├── css/
│   └── style.css       # All styles — design tokens, layout, components, responsive
├── js/
│   └── app.js          # All logic — StorageService, ClockComponent, TimerComponent,
│                       #             TaskComponent, LinkComponent
├── assets/             # Static assets (icons, images) — empty by default
├── requirements.md     # Product requirements (PM artifact)
├── design.md           # System design and UI design system
├── tasks.md            # Granular implementation task list
└── README.md           # This file
```

---

## Getting Started

No installation, no build step required.

**Option 1 — Open directly:**
```
Double-click index.html
```
Or drag `index.html` into any browser window.

**Option 2 — Local server (recommended to avoid browser file:// restrictions on some configs):**
```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .
```
Then open `http://localhost:8080` in your browser.

---

## Usage

### Clock, Date & Greeting
Displays automatically on load. No interaction needed.

### Pomodoro Timer
- Click **Start** to begin the 25-minute countdown.
- Click **Stop** to pause (the remaining time is preserved).
- Click **Start** again to resume from where you paused.
- Click **Reset** to restore the timer to 25:00.
- The timer stops automatically when it reaches 00:00.

### Task Manager
- Type a task in the input field and click **Add** or press **Enter**.
- Check the checkbox to mark a task as complete (strikethrough applied).
- Click **Cancel** to unmark a completed task without deleting it.
- Click **Delete** to permanently remove a task.
- Tasks are saved to `localStorage` and restored on page reload.

### Quick Links
- Enter a **Link name** and **URL**, then click **Add Link** or press **Enter**.
- URLs without a scheme (e.g. `github.com`) are automatically prefixed with `https://`.
- Each link opens in a new tab and shows the site's favicon.
- Click the **×** button on any link to remove it.
- Links are saved to `localStorage` and restored on page reload.
- Three default links are pre-installed: **Google**, **Gmail**, **Calendar**.

---

## Technical Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 (semantic elements, ARIA attributes) |
| Styling | CSS3 (custom properties, flexbox, CSS grid, media queries) |
| Logic | Vanilla JavaScript ES6+ (no frameworks, no libraries) |
| Persistence | Browser `localStorage` only |
| External calls | Google S2 Favicon API (optional, favicons only) |

---

## Browser Support

Tested on the two latest stable versions of:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Apple Safari

---

## Data & Privacy

All data (tasks and links) is stored exclusively in your browser's `localStorage`. Nothing is sent to any server. Clearing your browser data or `localStorage` will remove saved tasks and links.

---

## Accessibility

- Semantic HTML5 elements (`<main>`, `<section>`, `<h2>`, `<ul>`, `<li>`, `<time>`)
- All interactive controls are native `<button>` or `<input>` elements (keyboard accessible)
- ARIA `aria-live="polite"` on the timer display for screen reader announcements
- Descriptive `aria-label` on all buttons
- Visible `:focus-visible` ring on all interactive elements
- WCAG AA colour contrast on all text
- `prefers-reduced-motion` media query disables all transitions for users who prefer it

---

## LocalStorage Keys

| Key | Contents |
|---|---|
| `dashboard_tasks` | JSON array of `{ id, text, done }` task objects |
| `dashboard_links` | JSON array of `{ id, name, url }` link objects |

To reset to defaults, run this in the browser console:
```js
localStorage.removeItem('dashboard_tasks');
localStorage.removeItem('dashboard_links');
location.reload();
```

---

## Documents

| File | Purpose |
|---|---|
| `requirements.md` | Functional requirements, non-functional requirements, user stories, acceptance criteria |
| `design.md` | System architecture, component design, data flow, responsive strategy, accessibility strategy, UI design system |
| `tasks.md` | 80 implementation tasks grouped by HTML / CSS / JavaScript / LocalStorage / Responsive / Testing, each with ID, priority, and dependencies |

---

## License

This project was created as part of a coding camp exercise. Free to use and modify.
