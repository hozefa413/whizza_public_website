/* v2.html page behaviour (year, sticky nav, mobile menu, reveal, canvas). External
   so the page runs under the site CSP, which forbids inline script. */
// Year
(function () {
  var y = document.getElementById('yr');
  if (y) y.textContent = String(new Date().getFullYear());
})();

// Sticky nav state + mobile menu
(function () {
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var mobile = document.getElementById('mobile');
  var onScroll = function () {
    if (!nav) return;
    if (window.scrollY > 12) nav.classList.add('stuck');
    else nav.classList.remove('stuck');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (burger && mobile) {
    burger.addEventListener('click', function () {
      var open = mobile.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobile.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') {
        mobile.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();

// Scroll reveal
(function () {
  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

// Hero network canvas
(function () {
  var canvas = document.getElementById('net');
  if (!canvas || !canvas.getContext) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = 0, h = 0, pts = [], raf = null;
  function size() {
    var r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(26, Math.min(70, Math.floor(w / 26)));
    pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28
      });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j];
        var dx = p.x - q.x, dy = p.y - q.y;
        var dist = dx * dx + dy * dy;
        if (dist < 15000) {
          var a = (1 - dist / 15000) * 0.5;
          ctx.strokeStyle = 'rgba(54,201,245,' + a.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(0,215,184,0.8)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = window.requestAnimationFrame(frame);
  }
  size();
  window.addEventListener('resize', function () {
    if (raf) window.cancelAnimationFrame(raf);
    size();
    if (!reduce) frame();
    else drawStatic();
  });
  function drawStatic() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      ctx.fillStyle = 'rgba(0,215,184,0.7)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (reduce) drawStatic(); else frame();
})();
