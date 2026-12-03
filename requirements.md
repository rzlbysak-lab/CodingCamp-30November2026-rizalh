# Personal Productivity Dashboard — Requirements

**Document version:** 1.0  
**Author:** Product Management  
**Date:** December 3, 2026  
**Status:** Approved

---

## 1. Overview

A single-page Personal Productivity Dashboard built as a pure client-side web application. It provides a user with a live clock, contextual greeting, Pomodoro focus timer, a personal task manager, and a customizable quick-links panel — all without any server, framework, or external dependency.

---

## 2. Technical Constraints

| Constraint | Decision |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 (plain, no preprocessor) |
| Scripting | Vanilla JavaScript (ES6+) |
| Frameworks | None — no React, Vue, Angular, jQuery, or any other library |
| Backend | None |
| Persistence | Browser `localStorage` only |
| Distribution | Single `index.html` file |
| External network | Allowed only for favicon resolution (Google S2 Favicon API) |

---

## 3. Functional Requirements

### 3.1 Live Clock

| ID | Requirement |
|---|---|
| FR-CLK-01 | The dashboard MUST display the current local time in `HH:MM:SS` 24-hour format. |
| FR-CLK-02 | The time MUST update every second without a page refresh. |
| FR-CLK-03 | Hours, minutes, and seconds MUST each be zero-padded to two digits. |

### 3.2 Current Date

| ID | Requirement |
|---|---|
| FR-DAT-01 | The dashboard MUST display the current date in `Day, Month DD, YYYY` format (e.g., *Tuesday, January 27, 2026*). |
| FR-DAT-02 | The date MUST update automatically at midnight without a page refresh. |

### 3.3 Dynamic Greeting

| ID | Requirement |
|---|---|
| FR-GRT-01 | The dashboard MUST display a contextual greeting based on the user's local time. |
| FR-GRT-02 | Greeting rules: **Good Morning** (05:00–11:59), **Good Afternoon** (12:00–16:59), **Good Evening** (17:00–20:59), **Good Night** (21:00–04:59). |
| FR-GRT-03 | The greeting MUST update automatically when the time crosses a boundary. |

### 3.4 Pomodoro Focus Timer

| ID | Requirement |
|---|---|
| FR-TIM-01 | The timer MUST default to 25 minutes (25:00) on load. |
| FR-TIM-02 | The timer MUST count down in one-second intervals when started. |
| FR-TIM-03 | A **Start** button MUST begin or resume the countdown. |
| FR-TIM-04 | A **Stop** button MUST pause the countdown without resetting the remaining time. |
| FR-TIM-05 | A **Reset** button MUST stop the countdown and restore the timer to 25:00. |
| FR-TIM-06 | The timer display MUST always show time in `MM:SS` format, zero-padded. |
| FR-TIM-07 | When the countdown reaches 00:00, the timer MUST stop automatically. |
| FR-TIM-08 | Clicking **Start** while the timer is already running MUST have no effect (no duplicate intervals). |

### 3.5 Task Manager

| ID | Requirement |
|---|---|
| FR-TSK-01 | The user MUST be able to add a new task by typing in an input field and clicking **Add** or pressing **Enter**. |
| FR-TSK-02 | Empty or whitespace-only input MUST NOT create a task. |
| FR-TSK-03 | Each task MUST be rendered with: a checkbox, the task label, a **Cancel** button, and a **Delete** button. |
| FR-TSK-04 | Checking the checkbox MUST mark the task as completed and visually apply a strikethrough to the label. |
| FR-TSK-05 | Clicking **Cancel** on a task MUST uncheck its checkbox and remove the completed state without deleting the task. |
| FR-TSK-06 | Clicking **Delete** MUST permanently remove the task from the list. |
| FR-TSK-07 | All tasks (including their completed state) MUST be persisted in `localStorage` and restored on page load. |
| FR-TSK-08 | After adding a task, the input field MUST be cleared and focused. |

### 3.6 Quick Links

| ID | Requirement |
|---|---|
| FR-LNK-01 | The user MUST be able to add a quick link by entering a **Link Name** and a **URL**, then clicking **Add Link** or pressing **Enter** in the URL field. |
| FR-LNK-02 | Both name and URL fields MUST be non-empty to create a link. |
| FR-LNK-03 | Each quick link MUST be rendered as a clickable button that opens the URL in a new browser tab. |
| FR-LNK-04 | Each quick link button MUST display the site's favicon alongside the link name. |
| FR-LNK-05 | Each quick link MUST have a remove (×) control that permanently deletes it. |
| FR-LNK-06 | A URL entered without a scheme (e.g., `google.com`) MUST be automatically prefixed with `https://`. |
| FR-LNK-07 | All quick links MUST be persisted in `localStorage` and restored on page load. |
| FR-LNK-08 | The application MUST ship with three default links pre-loaded on first use: **Google** (`https://google.com`), **Gmail** (`https://mail.google.com`), **Calendar** (`https://calendar.google.com`). |
| FR-LNK-09 | After adding a link, both input fields MUST be cleared and the name field focused. |

---

## 4. Non-Functional Requirements

### 4.1 Performance

| ID | Requirement |
|---|---|
| NFR-PER-01 | The page MUST load and be interactive in under 1 second on a modern device over a standard broadband connection. |
| NFR-PER-02 | The page MUST function fully (except favicons) in an offline / no-network environment. |
| NFR-PER-03 | Clock and timer `setInterval` callbacks MUST NOT introduce visible jank or delay. |

### 4.2 Reliability

| ID | Requirement |
|---|---|
| NFR-REL-01 | If `localStorage` is unavailable or throws, the application MUST degrade gracefully — it MUST still render and work in-memory for the current session. |
| NFR-REL-02 | Corrupt or unrecognized data in `localStorage` MUST be discarded and replaced with safe defaults rather than causing a crash. |
| NFR-REL-03 | The timer MUST NOT drift more than ±1 second per minute under normal browser conditions. |

### 4.3 Usability

| ID | Requirement |
|---|---|
| NFR-USA-01 | All interactive controls (buttons, inputs, checkboxes) MUST have visible hover and focus states. |
| NFR-USA-02 | The layout MUST be responsive and usable on viewports from 360 px wide upward. |
| NFR-USA-03 | Font sizes MUST meet WCAG AA contrast ratio requirements (4.5:1 for body text, 3:1 for large text). |
| NFR-USA-04 | All buttons MUST provide clear visual feedback on click (e.g., scale transform or opacity change). |
| NFR-USA-05 | The application MUST be fully operable using only a keyboard. |

### 4.4 Maintainability

| ID | Requirement |
|---|---|
| NFR-MNT-01 | The entire application MUST be contained in a single `index.html` file with no external CSS or JS file dependencies. |
| NFR-MNT-02 | JavaScript MUST use ES6+ features (arrow functions, `const`/`let`, template literals) and MUST NOT use deprecated APIs. |
| NFR-MNT-03 | Code MUST be clearly structured into logical sections: Clock, Timer, Tasks, Quick Links. |

### 4.5 Security

| ID | Requirement |
|---|---|
| NFR-SEC-01 | User-supplied task text and link names MUST be inserted via `textContent` or DOM APIs — never via `innerHTML` with raw user input — to prevent XSS. |
| NFR-SEC-02 | Quick link `href` values MUST only permit `http://` and `https://` schemes. |
| NFR-SEC-03 | All quick links opened in new tabs MUST include `rel="noopener noreferrer"`. |

### 4.6 Compatibility

| ID | Requirement |
|---|---|
| NFR-CMP-01 | The application MUST work without errors on the two latest stable versions of Chrome, Firefox, Edge, and Safari. |
| NFR-CMP-02 | The application MUST NOT require any browser extension, plugin, or special permission. |

---

## 5. User Stories

### Epic 1: Awareness — Clock, Date & Greeting

**US-01**  
*As a user, I want to see the current time updating in real time so that I always know what time it is without looking away from the dashboard.*

**US-02**  
*As a user, I want to see today's full date so that I have immediate date awareness while I work.*

**US-03**  
*As a user, I want to be greeted contextually based on the time of day so that the dashboard feels personal and welcoming.*

---

### Epic 2: Focus — Pomodoro Timer

**US-04**  
*As a user, I want to start a 25-minute countdown timer so that I can focus on a task using the Pomodoro technique.*

**US-05**  
*As a user, I want to pause the timer mid-session so that I can handle an interruption and resume exactly where I left off.*

**US-06**  
*As a user, I want to reset the timer to 25:00 so that I can begin a fresh Pomodoro session.*

**US-07**  
*As a user, I want the timer to stop automatically when it reaches zero so that I know my focus session has ended without having to watch the screen.*

---

### Epic 3: Productivity — Task Manager

**US-08**  
*As a user, I want to add tasks to a list so that I can track what I need to accomplish during my work session.*

**US-09**  
*As a user, I want to mark a task as complete using a checkbox so that I can track my progress visually.*

**US-10**  
*As a user, I want to uncheck (cancel) a task's completed state so that I can correct a mistake without losing the task.*

**US-11**  
*As a user, I want to delete a task permanently so that I can remove items I no longer need.*

**US-12**  
*As a user, I want my task list to be saved so that it is still there when I refresh or reopen the page.*

---

### Epic 4: Navigation — Quick Links

**US-13**  
*As a user, I want to add a named link to a URL so that I can open frequently visited sites directly from the dashboard.*

**US-14**  
*As a user, I want each link to show a favicon so that I can identify sites visually at a glance.*

**US-15**  
*As a user, I want quick links to open in a new tab so that the dashboard remains open while I navigate elsewhere.*

**US-16**  
*As a user, I want to remove a quick link I no longer use so that the panel stays tidy and relevant.*

**US-17**  
*As a user, I want default links for Google, Gmail, and Calendar pre-installed so that the dashboard is immediately useful on first load.*

**US-18**  
*As a user, I want my custom links to be saved so that they are still there when I refresh or reopen the page.*

---

## 6. Acceptance Criteria

### AC-01 — Live Clock (covers US-01, FR-CLK-01..03)
- [ ] On page load, the clock displays the current time in `HH:MM:SS` format.
- [ ] The seconds digit increments exactly once per second.
- [ ] At 09:05:03, the display reads `09:05:03` (zero-padded on all segments).
- [ ] At midnight (00:00:00) the clock continues correctly without resetting.

### AC-02 — Current Date (covers US-02, FR-DAT-01..02)
- [ ] The date is displayed in the format `Day, Month DD, YYYY` (e.g., `Thursday, December 3, 2026`).
- [ ] The date updates to the new day without a page refresh at midnight.

### AC-03 — Dynamic Greeting (covers US-03, FR-GRT-01..03)
- [ ] At 07:00 the greeting reads **Good Morning**.
- [ ] At 13:00 the greeting reads **Good Afternoon**.
- [ ] At 18:30 the greeting reads **Good Evening**.
- [ ] At 23:00 the greeting reads **Good Night**.
- [ ] The greeting changes automatically when the local time crosses a boundary.

### AC-04 — Timer Start/Stop/Reset (covers US-04..06, FR-TIM-01..08)
- [ ] On load, the timer displays `25:00`.
- [ ] Clicking **Start** begins the countdown; after 3 seconds the display reads `24:57`.
- [ ] Clicking **Stop** while running freezes the display; it does not continue counting.
- [ ] Clicking **Start** again after **Stop** resumes from the frozen value.
- [ ] Clicking **Reset** at any time restores the display to `25:00` and stops counting.
- [ ] Clicking **Start** repeatedly does not accelerate the countdown.

### AC-05 — Timer Auto-Stop (covers US-07, FR-TIM-07)
- [ ] When the timer reaches `00:00` it stops automatically.
- [ ] The display holds at `00:00` and does not go negative.

### AC-06 — Add Task (covers US-08, FR-TSK-01..02, FR-TSK-08)
- [ ] Typing "Buy groceries" and clicking **Add** appends the task to the list.
- [ ] Pressing **Enter** in the input field also appends the task.
- [ ] After adding, the input field is empty and focused.
- [ ] Clicking **Add** with an empty or whitespace-only input does nothing.

### AC-07 — Complete & Cancel Task (covers US-09..10, FR-TSK-04..05)
- [ ] Checking a task's checkbox strikes through the label text.
- [ ] Clicking **Cancel** on that task unchecks the checkbox and removes the strikethrough.
- [ ] The task remains in the list after both actions.

### AC-08 — Delete Task (covers US-11, FR-TSK-06)
- [ ] Clicking **Delete** removes the task from the DOM immediately.
- [ ] The deleted task does not reappear on page refresh.

### AC-09 — Task Persistence (covers US-12, FR-TSK-07)
- [ ] After adding tasks and refreshing the page, all tasks (including completed state) are restored.
- [ ] After deleting a task and refreshing, the deleted task is gone.

### AC-10 — Add Quick Link (covers US-13, FR-LNK-01..03, FR-LNK-06, FR-LNK-09)
- [ ] Entering "GitHub" and "github.com", then clicking **Add Link**, creates a button labelled "GitHub".
- [ ] The button's href is `https://github.com` (scheme auto-prefixed).
- [ ] After adding, both input fields are cleared.
- [ ] Clicking **Add Link** with either field empty does nothing.

### AC-11 — Favicon Display (covers US-14, FR-LNK-04)
- [ ] Each quick link button displays the favicon for its domain.
- [ ] If the favicon fails to load, the button still renders correctly without a broken image.

### AC-12 — Open in New Tab (covers US-15, FR-LNK-03, NFR-SEC-03)
- [ ] Clicking a quick link button opens the URL in a new browser tab.
- [ ] The dashboard tab remains open and unchanged.
- [ ] The link element carries `rel="noopener noreferrer"`.

### AC-13 — Remove Quick Link (covers US-16, FR-LNK-05)
- [ ] Clicking the × button on a quick link removes it from the panel immediately.
- [ ] The removed link does not reappear on page refresh.

### AC-14 — Default Links (covers US-17, FR-LNK-08)
- [ ] On first load (no prior `localStorage`), the panel shows Google, Gmail, and Calendar buttons.
- [ ] Clearing `localStorage` and refreshing restores these three defaults.

### AC-15 — Link Persistence (covers US-18, FR-LNK-07)
- [ ] After adding a custom link and refreshing, the link is still present.
- [ ] After removing a link and refreshing, it is gone.

### AC-16 — XSS Prevention (covers NFR-SEC-01)
- [ ] A task entered as `<script>alert(1)</script>` renders as literal text; no alert fires.
- [ ] A link name entered as `<b>bold</b>` renders as literal text, not styled HTML.

### AC-17 — Offline Functionality (covers NFR-PER-02)
- [ ] With network disabled, the page loads and all features (clock, timer, tasks, links) work normally.
- [ ] Only favicons fail to resolve; no other functionality is affected.

### AC-18 — Responsive Layout (covers NFR-USA-02)
- [ ] At 375 px viewport width, all sections are readable and all controls are tappable without horizontal scrolling.
- [ ] At 1280 px viewport width, the timer and task panel render side-by-side.

---

## 7. Out of Scope (v1.0)

- User authentication or multi-user support
- Cloud sync or server-side persistence
- Push notifications or audio alerts on timer completion
- Drag-and-drop task reordering
- Sub-tasks or task categories
- Custom Pomodoro duration settings
- Dark mode toggle
- Internationalization (i18n) or localization (l10n)
- PWA / Service Worker / offline installation

---

*End of document*
