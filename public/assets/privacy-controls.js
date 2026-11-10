(function () {
  'use strict';

  var consentKey = 'whizza-cookie-consent-v1';
  var analyticsId = window.WHIZZA_GA_MEASUREMENT_ID || '';
  var analyticsConfigured = /^G-[A-Z0-9]+$/i.test(analyticsId);
  var analyticsStarted = false;

  function readConsent() {
    try {
      var match = document.cookie.match(new RegExp('(?:^|; )' + consentKey.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)'));
      if (match) return decodeURIComponent(match[1]);
      // Retain an existing choice from the earlier local-storage implementation.
      return window.localStorage.getItem(consentKey);
    } catch (error) {
      console.warn('Cookie preference storage is unavailable:', error);
      return null;
    }
  }

  function saveConsent(value) {
    try {
      var attributes = '; Path=/; Max-Age=31536000; SameSite=Lax';
      if (window.location.protocol === 'https:') attributes += '; Secure';
      document.cookie = consentKey + '=' + encodeURIComponent(value) + attributes;
      window.localStorage.removeItem(consentKey);
    } catch (error) {
      console.warn('Could not save cookie preference:', error);
    }
  }

  function clearConsent() {
    try {
      document.cookie = consentKey + '=; Path=/; Max-Age=0; SameSite=Lax';
      window.localStorage.removeItem(consentKey);
    } catch (error) {
      console.warn('Could not clear cookie preference:', error);
    }
  }

  function enableAnalytics() {
    if (analyticsStarted || !analyticsConfigured) return;
    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsId, { anonymize_ip: true });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(analyticsId);
    script.onerror = function () {
      console.error('Analytics failed to load. Check network access and the configured measurement ID.');
    };
    document.head.appendChild(script);
  }

  var banner = document.createElement('section');
  banner.className = 'site-cookie-banner';
  banner.setAttribute('aria-label', 'Cookie preferences');
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-modal', 'false');
  banner.hidden = true;
  banner.innerHTML = analyticsConfigured
    ? '<strong>Choose your cookie preferences</strong>' +
      '<p>Whizza uses an essential preference cookie to remember your choice. Optional analytics stays off unless you allow it. ' +
      'Read our <a href="/privacy.html">Privacy Policy</a>.</p>' +
      '<div class="site-cookie-actions"><button type="button" data-cookie-accept>Allow analytics</button>' +
      '<button type="button" data-cookie-reject>Use essential only</button></div>'
    : '<strong>Cookie preferences</strong>' +
      '<p>Whizza uses one essential preference cookie to remember your choice. Optional analytics is currently off and no analytics cookies are active. ' +
      'Read our <a href="/privacy.html">Privacy Policy</a>.</p>' +
      '<div class="site-cookie-actions"><button type="button" data-cookie-essential>Use essential cookies</button></div>';
  document.body.appendChild(banner);

  function showBanner() {
    banner.hidden = false;
    banner.querySelector('button').focus();
  }

  function applyChoice(value) {
    saveConsent(value);
    banner.hidden = true;
    if (value === 'accepted') enableAnalytics();
  }

  if (analyticsConfigured) {
    banner.querySelector('[data-cookie-accept]').addEventListener('click', function () {
      applyChoice('accepted');
    });
    banner.querySelector('[data-cookie-reject]').addEventListener('click', function () {
      applyChoice('rejected');
    });
  } else {
    banner.querySelector('[data-cookie-essential]').addEventListener('click', function () {
      applyChoice('essential');
    });
  }

  document.querySelectorAll('[data-cookie-settings]').forEach(function (control) {
    control.addEventListener('click', function (event) {
      event.preventDefault();
      showBanner();
    });
  });
  if (!document.querySelector('[data-cookie-settings]')) {
    var manageButton = document.createElement('button');
    manageButton.className = 'site-cookie-manage';
    manageButton.type = 'button';
    manageButton.textContent = 'Cookie settings';
    manageButton.setAttribute('data-cookie-settings', '');
    manageButton.addEventListener('click', showBanner);
    document.body.appendChild(manageButton);
  }

  var consent = readConsent();
  if (consent === 'accepted' && analyticsConfigured) enableAnalytics();
  if (consent !== 'accepted' && consent !== 'rejected' && consent !== 'essential') showBanner();
})();
