# Personal Productivity Dashboard — Testing Checklist

**Version:** 1.0  
**Date:** December 3, 2026  
**Tester:** ___________________  
**Browser / Device:** ___________________  
**Result key:** ✅ Pass · ❌ Fail · ⚠️ Partial · N/A Not applicable

---

## How to open the app

```
Open index.html directly in a browser, or run:
  npx serve .
  then visit http://localhost:3000
```

Open **DevTools → Console** before testing. Any red errors are automatic failures.

---

## 1. Live Clock

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 1.1 | Open the page | Clock shows current time in `HH:MM:SS` format immediately — no blank flash | | |
| 1.2 | Watch for 3 seconds | Seconds digit increments exactly once per second | | |
| 1.3 | Check zero-padding | At e.g. 09:05:03 all three segments are two digits | | |
| 1.4 | Switch to another tab, wait 5 s, return | Clock shows the correct current time — no frozen or stale display | | |
| 1.5 | Inspect `<time>` element in DevTools | `datetime` attribute contains a valid ISO 8601 string matching the displayed time | | |

**Bugs found during this section:**
```
BUG-1 (FIXED): reduced-motion early-return in tick() fired on the very first
call (seconds ≠ 0 almost always), leaving clock, date, and greeting blank until
the next minute. Fix: guard now checks whether the display still holds its
initial placeholder value and forces a full render on first call regardless of
motion preference.
```

---

## 2. Current Date

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 2.1 | Open the page | Date shows in format `Day, Month D, YYYY` (e.g. `Thursday, December 3, 2026`) | | |
| 2.2 | Verify day name | Day name matches today's actual day | | |
| 2.3 | Verify month name | Full month name, not a number | | |
| 2.4 | Date is not padded | Day number is `3` not `03` | | |

---

## 3. Dynamic Greeting

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 3.1 | Open between 05:00–11:59 | Greeting reads **Good Morning** | | |
| 3.2 | Open between 12:00–16:59 | Greeting reads **Good Afternoon** | | |
| 3.3 | Open between 17:00–20:59 | Greeting reads **Good Evening** | | |
| 3.4 | Open between 21:00–04:59 | Greeting reads **Good Night** | | |
| 3.5 | Simulate boundary in DevTools console:<br>`ClockComponent` is not exposed (module scope), so set system clock near a boundary (e.g. 11:59), watch page at 12:00 | Greeting changes from **Good Morning** → **Good Afternoon** without a page reload | | |

---

## 4. Pomodoro Timer — Start

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 4.1 | Open page | Timer shows `25:00` | | |
| 4.2 | Click **Start** | Timer begins counting down; after 2 seconds display reads `24:58` | | |
| 4.3 | Click **Start** again while running | Timer does **not** speed up — interval guard prevents duplicate | | |
| 4.4 | Let timer run for 10 seconds, switch tabs, return after 10 seconds | Display shows approx `24:40` — Date-anchored timer self-corrected drift | | |

**Bugs found during this section:**
```
BUG-2 (FIXED): fmt() used Math.ceil, so 1 500 000 ms → ceil(1500) = 1500 → 25:00
but 1 499 500 ms → ceil(1499.5) = 1500 → still showed 25:00 for the first tick.
Fix: switched to Math.floor so the display decrements as soon as < 1500 s.

BUG-4 (FIXED): on slow event loops, finish() could be called twice because the
running flag was set false inside finish() but tick() could fire again before
the interval was cleared. Fix: added `&& running` guard before calling finish().
```

---

## 5. Pomodoro Timer — Stop

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 5.1 | Start the timer, let it run to e.g. `24:45`, click **Stop** | Display freezes at `24:45` (or the nearest second) | | |
| 5.2 | Wait 5 seconds after stopping | Display does not change | | |
| 5.3 | Click **Stop** when timer is not running | Nothing happens, no error | | |
| 5.4 | Click **Start** after Stop | Timer resumes from where it paused — not from 25:00 | | |

**Bugs found during this section:**
```
BUG-3 (FIXED): stop() used Math.ceil to snap remaining to the nearest second.
Math.ceil(14983 / 1000) * 1000 = 15000 ms, which could display one more second
than expected. Fix: switched to Math.round for natural rounding.
```

---

## 6. Pomodoro Timer — Reset

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 6.1 | While timer is running, click **Reset** | Timer stops immediately and display returns to `25:00` | | |
| 6.2 | While timer is stopped mid-way, click **Reset** | Display returns to `25:00` | | |
| 6.3 | Click **Reset** when timer is already at `25:00` | Display stays `25:00`, no error | | |
| 6.4 | After Reset, click **Start** | New 25-minute countdown begins from `25:00` | | |

---

## 7. Pomodoro Timer — Completion Notification

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 7.1 | In DevTools console run:<br>`document.getElementById('timer-display').textContent` — note it shows `25:00`. Then manually trigger completion by running the app and waiting (or test via: set a 1-min timer by editing `DEFAULT_MS` temporarily) | When countdown hits `00:00`, timer stops automatically | | |
| 7.2 | On completion | Display shows `00:00` with a **dimmed blue colour** (`.is-finished` class applied) | | |
| 7.3 | On completion | The visually-hidden `#timer-status` element receives text `"Focus session complete! Take a break."` — verify in DevTools Elements panel | | |
| 7.4 | ~4 seconds after completion | The status text clears (not "Focus session complete!" anymore) | | |
| 7.5 | Click **Start** after completion | Timer **auto-resets** to `25:00` and starts a new session — does not hang at `00:00` | | |
| 7.6 | Click **Reset** after completion | `.is-finished` class is removed, display returns to `25:00` with normal numeral colour | | |

**Bugs found during this section:**
```
(Same BUG-4 as §4 — double-finish guard. Fixed.)
```

---

## 8. Task Manager — Add Task

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 8.1 | Type `"Buy groceries"`, click **Add** | Task appears in list with checkbox, Cancel, and Delete buttons | | |
| 8.2 | Type `"Walk the dog"`, press **Enter** | Task appears in list | | |
| 8.3 | After adding | Input field is cleared and focused | | |
| 8.4 | Click **Add** with empty input | Nothing happens, no empty task created | | |
| 8.5 | Type `"   "` (spaces only), click **Add** | Nothing happens (whitespace trimmed) | | |
| 8.6 | Type `<script>alert(1)</script>`, click **Add** | Text renders literally — no alert fires (XSS prevention) | | |
| 8.7 | Add 5+ tasks | All appear in order, list scrolls if needed | | |
| 8.8 | When list is empty | Hint text `"No tasks yet. Add one above!"` is shown | | |
| 8.9 | Add first task to empty list | Hint text disappears, task appears | | |

---

## 9. Task Manager — Complete & Cancel

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 9.1 | Check a task's checkbox | Label gets strikethrough styling | | |
| 9.2 | Verify label colour when checked | Text is a readable muted grey (not invisible) — ≥4.5:1 contrast | | |
| 9.3 | Click **Cancel** on a checked task | Checkbox unchecked, strikethrough removed, task stays in list | | |
| 9.4 | Click **Cancel** on an unchecked task | Nothing changes (guard prevents no-op state change) | | |
| 9.5 | Keyboard: Tab to checkbox, press **Space** | Checkbox toggles | | |

---

## 10. Task Manager — Delete Task

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 10.1 | Click **Delete** on a task | Task removed from DOM immediately | | |
| 10.2 | Delete all tasks | Hint `"No tasks yet. Add one above!"` reappears | | |
| 10.3 | Keyboard: Tab to Delete button, press **Enter** | Task deleted; focus moves to next task's Delete button, or previous, or the input | | |
| 10.4 | Delete middle task from a 3-task list | Only that task is removed; others remain | | |

---

## 11. Task Manager — Persistence

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 11.1 | Add 3 tasks, check one | All 3 visible, one checked | | |
| 11.2 | Refresh the page (`F5`) | All 3 tasks restored with correct checked state | | |
| 11.3 | Delete one task, refresh | Deleted task does not return | | |
| 11.4 | In DevTools: `localStorage.setItem('dashboard_tasks', 'CORRUPT')`, refresh | App loads without crash; task list shows empty hint (corrupt data discarded) | | |
| 11.5 | In DevTools Application tab → Storage → clear `dashboard_tasks`, refresh | Task list shows empty hint | | |

---

## 12. Quick Links — Add Link

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 12.1 | On first load (fresh browser / incognito) | Three default buttons shown: **Google**, **Gmail**, **Calendar** | | |
| 12.2 | Enter `"GitHub"` + `"github.com"`, click **Add Link** | Button labelled "GitHub" appears with GitHub favicon | | |
| 12.3 | Inspect the GitHub button's `href` in DevTools | `href` is `https://github.com` (scheme auto-prefixed) | | |
| 12.4 | After adding | Both inputs cleared, name input focused | | |
| 12.5 | Click **Add Link** with name empty | Nothing added, focus moves to name input | | |
| 12.6 | Click **Add Link** with URL empty | Nothing added, focus moves to URL input | | |
| 12.7 | Enter `"Example"` + `"not a url $$"`, click **Add Link** | Nothing added (invalid URL rejected) | | |
| 12.8 | Click a link button | Opens the URL in a **new tab** | | |
| 12.9 | Inspect link `<a>` in DevTools | `rel="noopener noreferrer"` present | | |
| 12.10 | Add a link on an HTTPS-served page with `http://` URL | URL is upgraded to `https://` | | |

---

## 13. Quick Links — Delete Link

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 13.1 | Click **×** on a link | Link removed immediately | | |
| 13.2 | Remove all three defaults | All removed; buttons area is empty | | |
| 13.3 | Add a new link after removing all | New link appears correctly | | |

---

## 14. Quick Links — Persistence

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 14.1 | Add a custom link, refresh | Custom link still present after reload | | |
| 14.2 | Remove a default link, refresh | Removed link stays gone | | |
| 14.3 | Remove all links, refresh | Empty state persists — defaults do **not** re-seed (storage key exists as `[]`) | | |
| 14.4 | In DevTools: clear `dashboard_links` key entirely, refresh | Three default links re-appear (first-visit seeding) | | |

---

## 15. Mobile Responsiveness

**Device simulation:** Use DevTools (F12) → Toggle Device Toolbar. Test each viewport.

| # | Viewport | Test | Expected | Result | Notes |
|---|---|---|---|---|---|
| 15.1 | 375 × 812 (iPhone SE) | Open page | No horizontal scrollbar; all content visible | | |
| 15.2 | 375 × 812 | Timer and Tasks cards | Cards **stack vertically** (single column) | | |
| 15.3 | 375 × 812 | Clock font | Smaller (≈2.4rem), not overflowing card | | |
| 15.4 | 375 × 812 | Task input row | Input and Add button stack or sit side-by-side without overflow | | |
| 15.5 | 375 × 812 | Quick links input row | Inputs stack vertically, Add Link button is full-width or wraps | | |
| 15.6 | 375 × 812 | All buttons | Min-height ≥44px (WCAG touch target) | | |
| 15.7 | 375 × 812 | Add a task, add a link, start/stop timer | All interactions work correctly on touch-sized viewport | | |
| 15.8 | 768 × 1024 (iPad) | Open page | Timer and Tasks cards sit **side by side** (auto-fit grid activates) | | |
| 15.9 | 1280 × 800 (desktop) | Open page | Full two-column layout; clock card full width; quick links card full width | | |
| 15.10 | 320 × 568 (smallest common) | Open page | No overflow; all cards readable; buttons tappable | | |
| 15.11 | Any | Rotate device (landscape) | Layout adapts; no broken overflow | | |

---

## 16. Cross-Browser Smoke Test

| # | Browser | Version | Clock | Timer | Tasks | Links | Layout | Result |
|---|---|---|---|---|---|---|---|---|
| 16.1 | Chrome | Latest | | | | | | |
| 16.2 | Chrome | Latest-1 | | | | | | |
| 16.3 | Firefox | Latest | | | | | | |
| 16.4 | Firefox | Latest-1 | | | | | | |
| 16.5 | Edge | Latest | | | | | | |
| 16.6 | Safari | Latest | | | | | | |
| 16.7 | Safari | Latest-1 | | | | | | |
| 16.8 | Mobile Chrome (Android) | Latest | | | | | | |
| 16.9 | Mobile Safari (iOS) | Latest | | | | | | |

---

## 17. Offline Behaviour

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 17.1 | DevTools → Network → set to **Offline**, refresh | Page loads; clock, timer, tasks, links all functional | | |
| 17.2 | While offline | Favicon images fail to load but buttons still render correctly | | |
| 17.3 | Re-enable network | Favicons load on next render cycle | | |

---

## 18. Accessibility Spot-Check

| # | Test | Expected | Result | Notes |
|---|---|---|---|---|
| 18.1 | Tab through entire page without mouse | Visible focus ring on every focused element | | |
| 18.2 | Tab to **Start** button, press **Space** | Timer starts | | |
| 18.3 | Tab to task checkbox, press **Space** | Task toggles | | |
| 18.4 | Tab to Delete button, press **Enter** | Task deleted | | |
| 18.5 | Add a task via keyboard only | Possible using Tab → type → Enter | | |
| 18.6 | Add a quick link via keyboard | Tab to name → type → Enter → type URL → Enter | | |
| 18.7 | Screen reader test (or DevTools accessibility tree) | `#clock` section labelled "Clock"; timer section labelled "Focus Timer"; each card has an `h2` | | |

---

## Bug Summary

| ID | Area | Description | Severity | Status |
|---|---|---|---|---|
| BUG-1 | Clock | Reduced-motion early return in `tick()` left date/greeting blank on first load until next minute boundary | Major | ✅ Fixed |
| BUG-2 | Timer | `fmt()` used `Math.ceil` — caused display to hold `25:00` for first partial second, then show one extra second throughout countdown | Major | ✅ Fixed |
| BUG-3 | Timer | `stop()` used `Math.ceil` to snap remaining ms — could round up and briefly show one more second than actually elapsed | Minor | ✅ Fixed |
| BUG-4 | Timer | `finish()` could be called twice on slow event loops because `running` guard came after the interval clear inside `finish()` | Minor | ✅ Fixed |
| BUG-5 | Tasks | `CSS.escape()` used in `_rowFor()` — reduces compatibility without benefit since UUIDs are always CSS-safe | Minor | ✅ Fixed |

---

## Sign-Off

| Dimension | Pass | Fail | Notes |
|---|---|---|---|
| Clock & Date | | | |
| Greeting | | | |
| Timer (Start/Stop/Reset/Complete) | | | |
| Task Manager | | | |
| Quick Links | | | |
| Persistence (Tasks + Links) | | | |
| Mobile Responsiveness | | | |
| Cross-Browser | | | |
| Offline | | | |
| Accessibility | | | |

**Overall result:** ☐ PASS  ☐ FAIL  ☐ PASS WITH CONDITIONS

**Tester signature:** ___________________ **Date:** ___________________

---

*End of checklist*
