/**
 * Personal Productivity Dashboard — app.js
 * Plain <script> at end of <body>; DOM is ready when this runs.
 */

'use strict';

/* ============================================================
   StorageService — safe localStorage wrapper
   ============================================================ */
var StorageService = (function () {

  var _ok = (function () {
    try {
      localStorage.setItem('__probe__', '1');
      localStorage.removeItem('__probe__');
      return true;
    } catch (e) { return false; }
  }());

  function get(key, fallback) {
    if (!_ok) return fallback;
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function set(key, value) {
    if (!_ok) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  /* Raw get/set — used by WallpaperComponent to avoid JSON overhead */
  function getRaw(key) {
    if (!_ok) return null;
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function setRaw(key, value) {
    if (!_ok) return false;
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function remove(key) {
    if (!_ok) return;
    try { localStorage.removeItem(key); } catch (e) {}
  }

  return { get: get, set: set, getRaw: getRaw, setRaw: setRaw, remove: remove, isAvailable: _ok };
}());

/* ============================================================
   ClockComponent
   ============================================================ */
var ClockComponent = (function () {

  var DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

  var elClock, elDate, elGreeting;

  function _pad(n) { return String(n).padStart(2, '0'); }

  function _greeting(h) {
    if (h >= 5  && h < 12) return 'Good Morning';
    if (h >= 12 && h < 17) return 'Good Afternoon';
    if (h >= 17 && h < 21) return 'Good Evening';
    return 'Good Night';
  }

  function _tick() {
    if (document.visibilityState === 'hidden') return;
    var now = new Date();
    var h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
    elClock.textContent = _pad(h) + ':' + _pad(m) + ':' + _pad(s);
    elClock.setAttribute('datetime', now.toISOString());
    elDate.textContent = DAYS[now.getDay()] + ', ' + MONTHS[now.getMonth()] +
                         ' ' + now.getDate() + ', ' + now.getFullYear();
    elGreeting.textContent = _greeting(h);
  }

  function init() {
    elClock    = document.getElementById('clock');
    elDate     = document.getElementById('date');
    elGreeting = document.getElementById('greeting');
    _tick();
    setInterval(_tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') _tick();
    });
  }

  return { init: init };
}());

/* ============================================================
   TimerComponent — 25-min Pomodoro, Date-anchored
   ============================================================ */
var TimerComponent = (function () {

  var DEFAULT_MS = 25 * 60 * 1000;
  var POLL_MS    = 500;

  var _remaining = DEFAULT_MS, _running = false,
      _targetAt = null, _ivId = null;
  var elDisplay, elStatus, btnStart, btnStop, btnReset;

  function _fmt(ms) {
    var t = Math.floor(ms / 1000);
    return String(Math.floor(t / 60)).padStart(2,'0') + ':' +
           String(t % 60).padStart(2,'0');
  }

  function _render() { elDisplay.textContent = _fmt(_remaining); }

  function _clear() { clearInterval(_ivId); _ivId = null; }

  function _finish() {
    _clear(); _running = false; _targetAt = null; _remaining = 0;
    _render();
    elDisplay.classList.add('is-finished');
    elStatus.textContent = 'Focus session complete! Take a break.';
    setTimeout(function () { elStatus.textContent = ''; }, 4000);
  }

  function _tick() {
    if (!_running || !_targetAt) return;
    var left = Math.max(0, _targetAt - Date.now());
    _remaining = left;
    _render();
    if (_remaining <= 0 && _running) _finish();
  }

  function start() {
    if (_running) return;
    if (_remaining <= 0) {
      _remaining = DEFAULT_MS;
      elDisplay.classList.remove('is-finished');
      _render();
    }
    _running = true;
    _targetAt = Date.now() + _remaining;
    _ivId = setInterval(_tick, POLL_MS);
  }

  function stop() {
    if (!_running) return;
    _clear(); _running = false; _targetAt = null;
    _remaining = Math.round(_remaining / 1000) * 1000;
    _render();
  }

  function reset() {
    _clear(); _running = false; _targetAt = null;
    _remaining = DEFAULT_MS;
    elDisplay.classList.remove('is-finished');
    elStatus.textContent = '';
    _render();
  }

  function init() {
    elDisplay = document.getElementById('timer-display');
    elStatus  = document.getElementById('timer-status');
    btnStart  = document.getElementById('btn-start');
    btnStop   = document.getElementById('btn-stop');
    btnReset  = document.getElementById('btn-reset');
    _render();
    btnStart.addEventListener('click', start);
    btnStop.addEventListener('click',  stop);
    btnReset.addEventListener('click', reset);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && _running) _tick();
    });
  }

  return { init: init };
}());

/* ============================================================
   TaskComponent
   ============================================================ */
var TaskComponent = (function () {

  var KEY = 'dashboard_tasks';
  var tasks = [];
  var elList, elInput, elStatus, btnAdd;

  function _newId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function _valid(t) {
    return t && typeof t.id === 'string' && t.id.length &&
           typeof t.text === 'string' && t.text.length &&
           typeof t.done === 'boolean';
  }

  function _announce(msg) {
    elStatus.textContent = msg;
    setTimeout(function () { elStatus.textContent = ''; }, 3000);
  }

  function _save() { StorageService.set(KEY, tasks); }

  function _load() {
    var s = StorageService.get(KEY, []);
    tasks = Array.isArray(s) ? s.filter(_valid) : [];
  }

  function _hint() {
    if (document.getElementById('task-empty-hint')) return;
    var li = document.createElement('li');
    li.id = 'task-empty-hint'; li.className = 'task-empty';
    li.textContent = 'No tasks yet. Add one above!';
    elList.appendChild(li);
  }

  function _removeHint() {
    var h = document.getElementById('task-empty-hint');
    if (h) h.remove();
  }

  function _buildRow(task) {
    var li = document.createElement('li');
    li.className = 'task-item'; li.dataset.taskId = task.id;

    var cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = task.done;
    cb.setAttribute('aria-label', 'Mark "' + task.text + '" as complete');
    cb.addEventListener('change', function () { _toggle(task.id); });

    var lbl = document.createElement('span');
    lbl.className = task.done ? 'task-label done' : 'task-label';
    lbl.textContent = task.text;

    var bc = document.createElement('button');
    bc.className = 'btn-cancel'; bc.textContent = 'Cancel';
    bc.setAttribute('aria-label', 'Unmark "' + task.text + '"');
    bc.addEventListener('click', function () { _cancel(task.id); });

    var bd = document.createElement('button');
    bd.className = 'btn-delete'; bd.textContent = 'Delete';
    bd.setAttribute('aria-label', 'Delete task: ' + task.text);
    bd.addEventListener('click', function () { _del(task.id); });

    var acts = document.createElement('div');
    acts.className = 'task-actions';
    acts.appendChild(bc); acts.appendChild(bd);

    li.appendChild(cb); li.appendChild(lbl); li.appendChild(acts);
    return li;
  }

  function _renderAll() {
    elList.innerHTML = '';
    tasks.length === 0 ? _hint() : tasks.forEach(function (t) { elList.appendChild(_buildRow(t)); });
  }

  function _rowFor(id) { return elList.querySelector('[data-task-id="' + id + '"]'); }

  function _add(raw) {
    var text = raw.trim();
    if (!text) return;
    var task = { id: _newId(), text: text, done: false };
    tasks.push(task);
    _save();
    _removeHint();
    elList.appendChild(_buildRow(task));
    _announce('Task added: ' + text);
    elInput.value = ''; elInput.focus();
  }

  function _toggle(id) {
    var t = tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    t.done = !t.done; _save();
    var row = _rowFor(id);
    if (row) {
      var cb = row.querySelector('input[type="checkbox"]');
      var lb = row.querySelector('.task-label');
      if (cb) cb.checked = t.done;
      if (lb) lb.className = t.done ? 'task-label done' : 'task-label';
    }
    _announce(t.done ? 'Completed: ' + t.text : 'Reopened: ' + t.text);
  }

  function _cancel(id) {
    var t = tasks.find(function (x) { return x.id === id; });
    if (!t || !t.done) return;
    t.done = false; _save();
    var row = _rowFor(id);
    if (row) {
      var cb = row.querySelector('input[type="checkbox"]');
      var lb = row.querySelector('.task-label');
      if (cb) cb.checked = false;
      if (lb) lb.className = 'task-label';
    }
    _announce('Reopened: ' + t.text);
  }

  function _del(id) {
    var t = tasks.find(function (x) { return x.id === id; });
    var label = t ? t.text : '';
    tasks = tasks.filter(function (x) { return x.id !== id; }); _save();
    var row = _rowFor(id);
    if (row) {
      var nxt = row.nextElementSibling, prv = row.previousElementSibling;
      var focus = (nxt && nxt.querySelector('.btn-delete')) ||
                  (prv && prv.querySelector('.btn-delete')) || elInput;
      row.remove();
      if (focus) focus.focus();
    }
    if (tasks.length === 0) _hint();
    if (label) _announce('Deleted: ' + label);
  }

  function init() {
    elList   = document.getElementById('task-list');
    elInput  = document.getElementById('task-input');
    elStatus = document.getElementById('task-status');
    btnAdd   = document.getElementById('btn-add-task');
    _load(); _renderAll();
    btnAdd.addEventListener('click', function () { _add(elInput.value); });
    elInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') _add(elInput.value);
    });
  }

  return { init: init };
}());

/* ============================================================
   LinkComponent
   ============================================================ */
var LinkComponent = (function () {

  var KEY = 'dashboard_links';
  var DEFAULTS = [
    { id: 'def-1', name: 'Google',   url: 'https://google.com',          favicon: '' },
    { id: 'def-2', name: 'Gmail',    url: 'https://mail.google.com',     favicon: '' },
    { id: 'def-3', name: 'Calendar', url: 'https://calendar.google.com', favicon: '' }
  ];
  var links = [];
  var elButtons, elName, elUrl, btnAdd;

  function _newId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function _favicon(url) {
    try { return 'https://www.google.com/s2/favicons?domain=' +
                 encodeURIComponent(new URL(url).origin) + '&sz=32'; }
    catch (e) { return ''; }
  }

  function _sanitise(raw) {
    var s = raw.trim();
    if (!s) return null;
    if (!s.startsWith('http://') && !s.startsWith('https://')) s = 'https://' + s;
    try {
      var p = new URL(s);
      return (p.protocol === 'http:' || p.protocol === 'https:') ? p.href : null;
    } catch (e) { return null; }
  }

  function _save() { StorageService.set(KEY, links); }

  function _load() {
    var s = StorageService.get(KEY, null);
    if (s === null) {
      links = DEFAULTS.map(function (l) {
        return { id: l.id, name: l.name, url: l.url, favicon: _favicon(l.url) };
      });
      _save();
    } else {
      links = Array.isArray(s) ? s : DEFAULTS.map(function (l) {
        return { id: l.id, name: l.name, url: l.url, favicon: _favicon(l.url) };
      });
      links.forEach(function (l) { if (!l.favicon) l.favicon = _favicon(l.url); });
    }
  }

  function _buildItem(link) {
    var li = document.createElement('li');
    var wrap = document.createElement('div'); wrap.className = 'link-btn-wrap';
    var a = document.createElement('a');
    a.className = 'link-btn'; a.href = link.url;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    if (link.favicon) {
      var img = document.createElement('img');
      img.className = 'favicon'; img.src = link.favicon; img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.addEventListener('error', function () { img.style.display = 'none'; });
      a.appendChild(img);
    }
    a.appendChild(document.createTextNode(link.name));
    var rm = document.createElement('button');
    rm.className = 'link-remove'; rm.textContent = '\u00D7';
    rm.setAttribute('aria-label', 'Remove ' + link.name + ' link');
    rm.setAttribute('type', 'button');
    (function (id) {
      rm.addEventListener('click', function (e) { e.preventDefault(); _remove(id); });
    }(link.id));
    wrap.appendChild(a); wrap.appendChild(rm); li.appendChild(wrap);
    return li;
  }

  function _renderAll() {
    elButtons.innerHTML = '';
    links.forEach(function (l) { elButtons.appendChild(_buildItem(l)); });
  }

  function _add(rawName, rawUrl) {
    var name = rawName.trim();
    if (!name) { elName.focus(); return; }
    var url = _sanitise(rawUrl);
    if (!url) { elUrl.focus(); elUrl.select(); return; }
    var link = { id: _newId(), name: name, url: url, favicon: _favicon(url) };
    links.push(link); _save();
    elButtons.appendChild(_buildItem(link));
    elName.value = ''; elUrl.value = ''; elName.focus();
  }

  function _remove(id) {
    links = links.filter(function (l) { return l.id !== id; });
    _save(); _renderAll();
  }

  function init() {
    elButtons = document.getElementById('link-buttons');
    elName    = document.getElementById('link-name');
    elUrl     = document.getElementById('link-url');
    btnAdd    = document.getElementById('btn-add-link');
    _load(); _renderAll();
    btnAdd.addEventListener('click', function () { _add(elName.value, elUrl.value); });
    elUrl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') _add(elName.value, elUrl.value);
    });
    elName.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') elUrl.focus();
    });
  }

  return { init: init };
}());

/* ============================================================
   WallpaperComponent

   HOW IT WORKS
   ────────────
   • FileReader reads the chosen file and converts it to a data-URL.
   • The data-URL is stored raw (not JSON-encoded) in localStorage
     under the key 'dashboard_wallpaper'.
   • The wallpaper is applied by setting five properties directly on
     document.body — this is the simplest, most reliable approach and
     works on every browser without any CSS class toggling:
       document.body.style.backgroundImage      = `url(${dataUrl})`
       document.body.style.backgroundSize       = 'cover'
       document.body.style.backgroundPosition   = 'center center'
       document.body.style.backgroundRepeat     = 'no-repeat'
       document.body.style.backgroundAttachment = 'fixed'
   • class "has-wallpaper" is added to <body> so the CSS overlay
     (body.has-wallpaper::before) activates to darken bright images.
   • Reset removes all inline styles and the class, restoring the
     CSS gradient defined in body { background: var(--gradient) }.

   BUGS FIXED vs previous version
   ───────────────────────────────
   FIX-1  Null crash on reload — elStatus resolved before any
          helper that calls _setStatus() is invoked.
   FIX-2  Panel never opened — stopPropagation() on toggle click
          prevents the outside-click handler closing it immediately.
   FIX-3  iOS Safari file input reset — cloneNode+replaceChild
          instead of .value = '' which is a no-op on iOS.
   FIX-4  Custom-property approach replaced — data-URL set directly
          on document.body.style, which works on 100% of browsers
          regardless of data-URL size or CSS cascade order.
   ============================================================ */
var WallpaperComponent = (function () {

  var STORAGE_KEY   = 'dashboard_wallpaper';
  var MAX_BYTES     = 5 * 1024 * 1024;   /* 5 MB */
  var ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  /* DOM refs — set at the top of init() before any helper is called */
  var elFileInput, elStatus, btnChange, btnReset, btnToggle, elDropdown;

  /* ── Apply wallpaper to body ── */
  function _apply(dataUrl) {
    document.body.style.backgroundImage      = 'url(' + dataUrl + ')';
    document.body.style.backgroundSize       = 'cover';
    document.body.style.backgroundPosition   = 'center center';
    document.body.style.backgroundRepeat     = 'no-repeat';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.classList.add('has-wallpaper');
  }

  /* ── Remove wallpaper, restore CSS gradient ── */
  function _remove() {
    document.body.style.backgroundImage      = '';
    document.body.style.backgroundSize       = '';
    document.body.style.backgroundPosition   = '';
    document.body.style.backgroundRepeat     = '';
    document.body.style.backgroundAttachment = '';
    document.body.classList.remove('has-wallpaper');
  }

  /* ── Status ── */
  function _status(msg, isError) {
    if (!elStatus) return;
    elStatus.textContent = msg;
    elStatus.classList.toggle('is-error', !!isError);
  }

  function _clearStatus() {
    if (!elStatus) return;
    elStatus.textContent = '';
    elStatus.classList.remove('is-error');
  }

  /* ── Persistence — raw string, not JSON ── */
  function _save(dataUrl) {
    var ok = StorageService.setRaw(STORAGE_KEY, dataUrl);
    if (!ok) {
      _status('Storage full — wallpaper won\u2019t persist after refresh.', true);
    }
    return ok;
  }

  function _load() {
    return StorageService.getRaw(STORAGE_KEY); /* null if absent */
  }

  function _clearStorage() {
    StorageService.remove(STORAGE_KEY);
  }

  /* ── FIX-3: iOS-safe file input reset via cloneNode ── */
  function _resetInput() {
    var clone = elFileInput.cloneNode(false);
    elFileInput.parentNode.replaceChild(clone, elFileInput);
    elFileInput = clone;
    elFileInput.addEventListener('change', _onFileChange);
  }

  function _onFileChange() {
    var file = elFileInput.files && elFileInput.files[0];
    if (file) _handleFile(file);
  }

  /* ── File processing ── */
  function _handleFile(file) {
    if (!file) return;

    if (ALLOWED_TYPES.indexOf(file.type) === -1) {
      _status('Unsupported format. Use JPG, PNG, or WebP.', true);
      _resetInput();
      return;
    }

    if (file.size > MAX_BYTES) {
      _status('File too large (max 5 MB).', true);
      _resetInput();
      return;
    }

    _status('Loading\u2026', false);

    var reader = new FileReader();

    reader.onload = function (e) {
      var dataUrl = e.target.result;

      if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:image') !== 0) {
        _status('Could not read the file. Try another image.', true);
        _resetInput();
        return;
      }

      /* 1. Apply immediately */
      _apply(dataUrl);

      /* 2. Persist */
      var saved = _save(dataUrl);

      /* 3. Confirm or quota error (set by _save) */
      if (saved) _status('Wallpaper applied: ' + file.name, false);

      _resetInput();
    };

    reader.onerror = function () {
      _status('Failed to read the file. Try again.', true);
      _resetInput();
    };

    reader.readAsDataURL(file);
  }

  /* ── Panel open / close ── */
  function _isOpen() { return !elDropdown.hasAttribute('hidden'); }

  function _open() {
    elDropdown.removeAttribute('hidden');
    btnToggle.setAttribute('aria-expanded', 'true');
  }

  function _close() {
    elDropdown.setAttribute('hidden', '');
    btnToggle.setAttribute('aria-expanded', 'false');
  }

  /* ── Public reset ── */
  function reset() {
    _remove();
    _clearStorage();
    _clearStatus();
    _resetInput();
  }

  /* ── Init ── */
  function init() {
    /* Resolve all DOM refs first — prevents null crashes in helpers */
    elFileInput = document.getElementById('wp-file-input');
    elStatus    = document.getElementById('wp-status');
    btnChange   = document.getElementById('btn-wp-change');
    btnReset    = document.getElementById('btn-wp-reset');
    btnToggle   = document.getElementById('btn-wp-toggle');
    elDropdown  = document.getElementById('wp-dropdown');

    /* ── Restore saved wallpaper on page load ── */
    var saved = _load();
    if (saved) {
      _apply(saved);
      _status('Wallpaper restored.', false);
    }

    /* ── FIX-2: stopPropagation prevents outside-click from firing
       on the same event that opens the panel ── */
    btnToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      _isOpen() ? _close() : _open();
    });

    /* Outside-click closes the panel */
    document.addEventListener('click', function (e) {
      if (!_isOpen()) return;
      var panel = document.getElementById('wp-panel');
      if (panel && !panel.contains(e.target)) _close();
    });

    /* Escape closes the panel */
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && _isOpen()) {
        _close();
        btnToggle.focus();
      }
    });

    /* Change button triggers file picker */
    btnChange.addEventListener('click', function () {
      _clearStatus();
      elFileInput.click();
    });

    /* File picker */
    elFileInput.addEventListener('change', _onFileChange);

    /* Reset button */
    btnReset.addEventListener('click', function () { reset(); });

    /* Drag-and-drop onto the page */
    document.addEventListener('dragover', function (e) { e.preventDefault(); });
    document.addEventListener('drop', function (e) {
      e.preventDefault();
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) _handleFile(file);
    });
  }

  return { init: init, reset: reset };
}());

/* ============================================================
   Bootstrap
   ============================================================ */
WallpaperComponent.init();
TaskComponent.init();
LinkComponent.init();
TimerComponent.init();
ClockComponent.init();
