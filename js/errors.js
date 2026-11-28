// ==========================================================
// errors.js - if something breaks, show the problem on screen (red box at the bottom, tap it to dismiss)
// instead of failing silently. Handy on the phone, where there is no console. Loaded first.
// ==========================================================

(function () {
  function show(message) {
    try {
      let box = document.getElementById('err-banner');
      if (!box) {
        box = document.createElement('div');
        box.id = 'err-banner';
        box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;padding:10px 12px;border-radius:12px;' +
          'background:#7d2e27;color:#fff;font:12px/1.4 monospace;white-space:pre-wrap;max-height:40vh;overflow:auto';
        box.onclick = function () { box.remove(); };
        (document.body || document.documentElement).appendChild(box);
      }
      box.textContent += message + '\n';
    } catch (e) { /* nothing more we can do */ }
  }

  window.showAppError = show;
  window.addEventListener('error', function (e) {
    show('Error: ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')');
  });
  window.addEventListener('unhandledrejection', function (e) {
    show('Error: ' + ((e.reason && e.reason.message) || e.reason));
  });
})();
