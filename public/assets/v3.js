/* Whizza v3 — The Clarity Atlas. Progressive enhancement only. */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* sticky nav shadow on scroll */
  var nav = document.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  var mmClose = document.getElementById('mmClose');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = menu.querySelector('a,button'); if (f) f.focus(); }
    else if (burger) burger.focus();
  }
  if (burger) burger.addEventListener('click', function () { setMenu(true); });
  if (mmClose) mmClose.addEventListener('click', function () { setMenu(false); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target === menu || (e.target.tagName === 'A')) setMenu(false);
    });
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* reveal on scroll */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if (RM || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Case Map interaction */
  var AREAS = {
    profile: {
      label: 'Personal profile', status: 'st-info', statusText: 'Complete',
      items: [['ok', 'Identity details confirmed'], ['ok', 'Passport valid for the trip'], ['ok', 'Residence and nationality captured']],
      next: 'Nothing to do here — this area is complete.'
    },
    purpose: {
      label: 'Purpose of visit', status: 'st-sup', statusText: 'Supported',
      items: [['ok', 'Stated purpose matches your itinerary'], ['ok', 'Trip dates are consistent'], ['ok', 'Return intention evidenced by ties']],
      next: 'Keep your itinerary and bookings aligned as plans firm up.'
    },
    financial: {
      label: 'Financial position', status: 'st-att', statusText: 'Needs attention',
      items: [['ok', 'Bank statements · 6 months present'], ['ok', 'Balance supports the stated trip'], ['att', 'Recent large deposit — needs explanation']],
      next: 'Provide the source and purpose of the recent deposit.'
    },
    sponsor: {
      label: 'Sponsor / relationships', status: 'st-nv', statusText: 'Not applicable',
      items: [['nv', 'No sponsor declared for this case'], ['nv', 'Self-funded — financial area applies instead']],
      next: 'If someone will fund your trip, add them to switch this area on.'
    },
    employment: {
      label: 'Employment & ties', status: 'st-sup', statusText: 'Supported',
      items: [['ok', 'Employment letter on file'], ['ok', 'Approved leave matches the trip'], ['ok', 'Ties to home country evidenced']],
      next: 'Ensure your leave approval covers the full travel window.'
    },
    travel: {
      label: 'Travel & stay', status: 'st-con', statusText: 'Clarify',
      items: [['ok', 'Return journey booked'], ['con', 'Accommodation covers part of the stay'], ['con', 'Two nights have no confirmed stay']],
      next: 'Confirm accommodation for the full length of your trip.'
    }
  };
  var TONE = { ok: '#7BD0A6', att: '#E2A862', con: '#E08A7E', nv: '#8FB3C8' };
  var ICON = {
    ok: '<path d="M4 12l5 5L20 6"/>',
    att: '<path d="M12 8v5M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    con: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    nv: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'
  };
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  var grid = document.getElementById('cmapGrid');
  var detail = document.getElementById('cmapDetail');
  function render(area) {
    var a = AREAS[area]; if (!a || !detail) return;
    var lis = a.items.map(function (it) {
      return '<li style="color:' + TONE[it[0]] + '"><svg viewBox="0 0 24 24" stroke="' + TONE[it[0]] + '">' + ICON[it[0]] + '</svg>' + esc(it[1]) + '</li>';
    }).join('');
    detail.innerHTML =
      '<h4><span class="status ' + a.status + '" style="font-size:.7rem">' + esc(a.statusText) + '</span> ' + esc(a.label) + '</h4>' +
      '<ul class="cd-list">' + lis + '</ul>' +
      '<div class="cd-next"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg> Next step: ' + esc(a.next) + '</div>';
  }
  if (grid && detail) {
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.cnode[data-area]'); if (!btn) return;
      grid.querySelectorAll('.cnode[data-area]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      render(btn.getAttribute('data-area'));
    });
    render('financial');
  }
})();
