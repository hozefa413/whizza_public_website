/* Journiq side-panel chatbot — coming soon.
   Hover shows the "Coming soon" bubble (CSS); click/tap opens the side panel,
   whose content is the coming-soon state. External file to comply with the
   site's strict CSP (script-src 'self'; no inline scripts). */
(function () {
  var fab = document.getElementById('jqFab');
  var panel = document.getElementById('jqPanel');
  var scrim = document.getElementById('jqScrim');
  var closeBtn = document.getElementById('jqClose');
  if (!fab || !panel || !scrim) return;

  function open() {
    panel.classList.add('is-open');
    scrim.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
    if (closeBtn) closeBtn.focus();
  }
  function close() {
    panel.classList.remove('is-open');
    scrim.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }

  fab.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) close();
  });
  document.addEventListener('click', function (e) {
    var opener = e.target.closest ? e.target.closest('[data-action="journiq-open"]') : null;
    if (opener) { e.preventDefault(); open(); return; }
    if (e.target.closest && e.target.closest('[data-action="journiq-close"]')) close();
  });
})();
