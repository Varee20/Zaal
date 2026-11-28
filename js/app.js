// ==========================================================
// app.js - starts everything. Loaded last.
// Every start-up step runs on its own, so if one of them has a problem the others still work
// (and the problem is shown in a red box at the bottom, see js/errors.js).
// ==========================================================

function safe(name, fn) {
  try {
    fn();
  } catch (e) {
    console.error(name, e);
    if (window.showAppError) window.showAppError(name + ': ' + (e && e.message ? e.message : e));
  }
}

// Language first, so the first thing you see is already in the right language and direction
safe('language', applyI18n);

// Live parts that don't need saved data
safe('dashboard', startDashboard);
safe('ui', initUI); // themed dropdowns, number boxes and icons (js/ui.js)

// Button / input handlers
safe('tasks', initTasks);
safe('calendar', initCalendar);
safe('search', initSearch);
safe('menu', initNavDrawer);
safe('focus', initFocus);
safe('native', initNative);
safe('screen time', initScreenTime);
safe('notes', initNotes);
safe('weather', initWeather);

// Called after you pick another language in Settings: redraw everything that was built in code
function onLanguageChanged() {
  safe('language', () => {
    applyI18n();
    navArrow();
    renderTasks();
    renderCal();
    refreshDatePickers();
    renderToday();
    updateStats();
    drawWeather();
    focusRender();
    refreshDndRow();
    renderScreenTime();
    refreshSettingsText();
    scheduleNotifications(); // the reminder texts are in the new language too
  });
}

// Load saved data, then draw the pages that use it
window.pc.loadData().then(d => {
  data = Object.assign({
    tasks: [], events: [], gcal: [], note: '', pomo: { date: '', count: 0 },
    activity: {}, timer: { mode: 'focus', running: false, end: 0, left: 0 }, screen: { days: {} }
  }, d);

  // settings: new options get their defaults, old saved ones are kept
  data.settings = Object.assign({}, DEFAULT_SETTINGS, d.settings);
  ['notify', 'focus'].forEach(k => { data.settings[k] = Object.assign({}, DEFAULT_SETTINGS[k], data.settings[k]); });
  const widgets = {};
  Object.keys(DEFAULT_SETTINGS.widgets).forEach(k => { widgets[k] = Object.assign({}, DEFAULT_SETTINGS.widgets[k], (data.settings.widgets || {})[k]); });
  data.settings.widgets = widgets;
  data.timer = Object.assign({ mode: 'focus', running: false, end: 0, left: 0 }, data.timer);

  if (data.settings.lang && data.settings.lang !== LANG && LANGS[data.settings.lang]) setLanguage(data.settings.lang);

  data.tasks = data.tasks.map(normalizeTask);
  safe('date pickers', refreshDatePickers);
  safe('task list', renderTasks);
  safe('calendar page', renderCal);
  safe('settings', initSettings);
  safe('home screen', startToday);
  safe('notes', startNotes);
  safe('weather', startWeather);
  safe('focus', startFocus);
  safe('screen time', startScreenTime);
  safe('reminders', startNotify);
  safe('menu arrow', navArrow);
});
