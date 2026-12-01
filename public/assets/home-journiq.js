/* Journiq chat popup — coming soon.
   Small floating window anchored above the launcher (like a typical web-app
   chatbot). Hover shows the "Coming soon" bubble (CSS); click toggles the
   popup, whose content is the coming-soon state. External file to comply with
   the site's strict CSP (script-src 'self'; no inline scripts). */
(function () {
  var fab = document.getElementById('jqFab');
  var panel = document.getElementById('jqPanel');
  var closeBtn = document.getElementById('jqClose');
  if (!fab || !panel) return;

  function isOpen() { return panel.classList.contains('is-open'); }
  function open() {
    panel.classList.add('is-open');
    fab.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
    if (closeBtn) closeBtn.focus();
  }
  function close() {
    panel.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }
  function toggle() { isOpen() ? close() : open(); }

  fab.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
  if (closeBtn) closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) close();
  });

  // Click outside the popup (and not on the launcher) closes it.
  document.addEventListener('click', function (e) {
    var opener = e.target.closest ? e.target.closest('[data-action="journiq-open"]') : null;
    if (opener) { e.preventDefault(); e.stopPropagation(); open(); return; }
    if (e.target.closest && e.target.closest('[data-action="journiq-close"]')) { close(); return; }
    if (isOpen() && e.target.closest && !e.target.closest('#jqPanel') && !e.target.closest('#jqFab')) {
      close();
    }
  });
})();
