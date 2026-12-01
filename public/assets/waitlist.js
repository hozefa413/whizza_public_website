var WAITLIST_API_BASE = (window.WHIZZA_CORE_API_BASE_URL || '').replace(/\/+$/, '');
var WAITLIST_ENDPOINT = WAITLIST_API_BASE + '/api/public/submissions';
var WAITLIST_ENABLED = window.WHIZZA_SURVEY_ENABLED === true;
(function () {
  var form = document.getElementById('waitlistForm'), msg = document.getElementById('waitlistMsg');
  if (!form) return;
  function setMsg(text, ok) { msg.textContent = text; msg.className = 'survey-msg' + (ok === false ? ' err' : ''); }
  if (!WAITLIST_ENABLED) {
    setMsg('The waitlist is not open yet. Please check back soon.', false);
    var disabledBtn = form.querySelector('button[type=submit]');
    disabledBtn.disabled = true;
    disabledBtn.setAttribute('aria-disabled', 'true');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.company.value) return; // honeypot
    if (!WAITLIST_ENABLED) { setMsg('The waitlist is not open yet. Please check back soon.', false); return; }
    var email = (form.email.value || '').trim();
    if (!email) { setMsg('Drop your email so we can reach you when early access opens.', false); form.email.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setMsg('That email won’t fly — mind double-checking it?', false); form.email.focus(); return; }
    var data = new URLSearchParams({
      type: 'waitlist',
      email: email,
      name: (form.fullname.value || '').trim(),
      segment: (form.segment.value || '').trim(),
      destination: (form.destination.value || '').trim(),
      notes: (form.notes.value || '').trim(),
      consent: form.consent.checked ? 'yes' : '',
      source: location.href,
      ua: navigator.userAgent
    });
    var button = form.querySelector('button[type=submit]');
    button.disabled = true; button.textContent = 'Joining…'; form.setAttribute('aria-busy', 'true');
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timeout = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
    fetch(WAITLIST_ENDPOINT, { method: 'POST', body: data, credentials: 'omit', signal: controller ? controller.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('Waitlist service returned ' + r.status); return r.json(); })
      .then(function (result) {
        if (result && result.ok === false) throw new Error('Waitlist service rejected the submission');
        setMsg('You’re on the list — thank you!', true);
        form.reset();
        window.location.assign('/thank-you');
      })
      .catch(function (error) {
        console.error('Waitlist submission failed:', error);
        setMsg(error && error.name === 'AbortError'
          ? 'That took too long to send. Please check your connection and try again.'
          : 'We could not add you just now. Please try again.', false);
      })
      .then(function () {
        if (timeout) clearTimeout(timeout);
        button.disabled = false; button.textContent = 'Join the waitlist →'; form.setAttribute('aria-busy', 'false');
      });
  });
})();
