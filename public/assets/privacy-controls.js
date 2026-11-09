(function () {
  'use strict';

  var consentKey = 'whizza-cookie-consent-v1';
  var analyticsId = window.WHIZZA_GA_MEASUREMENT_ID || '';
  var analyticsConfigured = /^G-[A-Z0-9]+$/i.test(analyticsId);
  var analyticsStarted = false;

  function readConsent() {
    try {
      return window.localStorage.getItem(consentKey);
    } catch (error) {
      console.warn('Cookie preference storage is unavailable:', error);
      return null;
    }
  }

  function saveConsent(value) {
    try {
      window.localStorage.setItem(consentKey, value);
    } catch (error) {
      console.warn('Could not save cookie preference:', error);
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
  banner.innerHTML = '<strong>Choose your optional analytics cookies</strong>' +
    '<p>' + (analyticsConfigured
      ? 'Whizza uses essential storage for your preference. Analytics is optional and stays off unless you choose to allow it.'
      : 'Analytics is not configured, so no analytics tracking is currently active. If you allow it, analytics will remain off until a GA4 ID is configured. You can change your choice later.') +
    ' Read our <a href="/privacy.html">Privacy Policy</a>.</p>' +
    '<div class="site-cookie-actions"><button type="button" data-cookie-accept>Allow analytics</button>' +
    '<button type="button" data-cookie-reject>Reject optional</button></div>';
  document.body.appendChild(banner);

  function showBanner() {
    banner.hidden = false;
    banner.querySelector('[data-cookie-accept]').focus();
  }

  function applyChoice(value) {
    saveConsent(value);
    banner.hidden = true;
    if (value === 'accepted') enableAnalytics();
  }

  banner.querySelector('[data-cookie-accept]').addEventListener('click', function () {
    applyChoice('accepted');
  });
  banner.querySelector('[data-cookie-reject]').addEventListener('click', function () {
    applyChoice('rejected');
  });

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
  if (consent === 'accepted') enableAnalytics();
  if (consent !== 'accepted' && consent !== 'rejected') showBanner();
})();
