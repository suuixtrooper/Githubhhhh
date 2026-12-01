(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Split text for letter / word animations ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var mode = el.getAttribute('data-split');
    var text = el.textContent.trim();
    var parts = mode === 'chars' ? text.split('') : text.split(/\s+/);
    el.textContent = '';
    parts.forEach(function (p, i) {
      var s = document.createElement('span');
      s.className = mode === 'chars' ? 'char' : 'word';
      s.style.setProperty('--i', i);
      s.textContent = p;
      el.appendChild(s);
      if (mode === 'words' && i < parts.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Loader with real progress ---------- */
  var loader = document.getElementById('loader-screen');
  var ring = document.getElementById('ldRing');
  var fill = document.getElementById('ldFill');
  var pct = document.getElementById('ldPct');
  var shown = 0, target = 10, done = false, finished = false;
  var tasks = 3, completed = 0;
  function step() { completed++; target = Math.max(target, 10 + (completed / tasks) * 90); }

  var heroImg = document.getElementById('heroImg');
  if (heroImg && heroImg.complete) step();
  else if (heroImg) { heroImg.addEventListener('load', step, { once: true }); heroImg.addEventListener('error', step, { once: true }); }
  else step();

  if (window.__fontCssReady) step(); else document.addEventListener('fontcss', step, { once: true });
  if (document.readyState === 'complete') step(); else window.addEventListener('load', step, { once: true });

  function render() {
    shown += (target - shown) * 0.12 + 0.3;
    if (shown > target) shown = target;
    var v = Math.min(100, shown);
    if (ring) ring.style.strokeDashoffset = 377 - (377 * v) / 100;
    if (fill) fill.style.transform = 'scaleX(' + v / 100 + ')';
    if (pct) pct.textContent = 'Loading ' + Math.round(v) + '%';
    if (v >= 99.5) return finish();
    if (!done) requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
  setTimeout(function () { target = 100; }, 2500); // never wait long

  function finish() {
    if (finished) return;
    finished = done = true;
    if (pct) pct.textContent = 'Loading 100%';
    setTimeout(function () {
      if (loader) loader.classList.add('exit');
      document.body.classList.remove('is-loading');
      root.classList.add('intro');
      setTimeout(glitch.bind(null, document.getElementById('srraText')), 1200);
      setTimeout(function () { if (loader) loader.remove(); }, 1200);
    }, 150);
  }
  if (loader) loader.addEventListener('click', function () { target = 100; shown = 100; finish(); });

  /* ---------- Glitch / sweep effects ---------- */
  function glitch(el) {
    if (!el) return;
    el.classList.remove('glitching'); void el.offsetWidth; el.classList.add('glitching');
    setTimeout(function () { el.classList.remove('glitching'); }, 500);
  }
  function sweep(box) {
    if (!box) return;
    box.classList.remove('sweep-active'); void box.offsetWidth; box.classList.add('sweep-active');
    setTimeout(function () { box.classList.remove('sweep-active'); }, 1300);
  }
  var srra = document.getElementById('srraText'), joinT = document.getElementById('joinSrraText');
  document.getElementById('heroTapArea').addEventListener('click', function () {
    glitch(srra); sweep(document.getElementById('srraBox')); sweep(document.getElementById('mlBox'));
  });
  document.getElementById('joinBox').addEventListener('click', function () { glitch(joinT); });
  if (!reduce) setInterval(function () { glitch(Math.random() < 0.5 ? srra : joinT); }, 5000);

  /* ---------- Scroll reveal ---------- */
  var join = document.getElementById('join');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          join.classList.add('in-view'); joinT.classList.add('revealed');
          setTimeout(function () { glitch(joinT); }, 900);
        }
      });
    }, { threshold: 0.3 }).observe(join);
  } else { join.classList.add('in-view'); joinT.classList.add('revealed'); }

  /* ---------- Scroll: progress bar, parallax, header hide ---------- */
  var bar = document.getElementById('progress-bar');
  var header = document.getElementById('topHeader');
  var heroMedia = document.getElementById('heroMedia');
  var heroBody = document.getElementById('heroTapArea');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (!reduce && y < window.innerHeight * 1.2) {
      heroMedia.style.transform = 'translate3d(0,' + y * 0.3 + 'px,0)';
      heroBody.style.transform = 'translate3d(0,' + y * -0.15 + 'px,0)';
      heroBody.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.8));
    }
    header.classList.toggle('hide', y > lastY && y > 120);
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---------- Cursor glow + magnetic button + ripple ---------- */
  var glow = document.getElementById('cursorGlow');
  var btn = document.getElementById('discordBtn');
  if (window.matchMedia('(hover: hover)').matches && !reduce) {
    window.addEventListener('mousemove', function (e) {
      glow.classList.add('on');
      glow.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    }, { passive: true });
    btn.addEventListener('mousemove', function (e) {
      var r = btn.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px) scale(1.04)';
    });
    btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
  }
  btn.addEventListener('pointerdown', function (e) {
    var r = btn.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple';
    s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
    btn.appendChild(s); setTimeout(function () { s.remove(); }, 700);
  });

  /* ---------- Menu drawer ---------- */
  var drawer = document.getElementById('sideDrawer');
  var backdrop = document.getElementById('drawerBackdrop');
  var openBtn = document.getElementById('menuOpen');
  function setMenu(open) {
    drawer.classList.toggle('active', open); backdrop.classList.toggle('active', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  openBtn.addEventListener('click', function () { setMenu(true); });
  document.getElementById('menuClose').addEventListener('click', function () { setMenu(false); });
  backdrop.addEventListener('click', function () { setMenu(false); });
  drawer.querySelectorAll('[data-close]').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Ember particles ---------- */
  if (reduce) return;
  var canvas = document.getElementById('ember-canvas'), ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), embers = [];
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(initial) {
    return { x: Math.random() * W, y: initial ? Math.random() * H : H + 10, r: Math.random() * 1.8 + 0.6,
      vy: Math.random() * 0.5 + 0.2, vx: (Math.random() - 0.5) * 0.3, a: Math.random() * 0.5 + 0.25,
      t: Math.random() * 6, gold: Math.random() < 0.35 };
  }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < embers.length; i++) {
      var p = embers[i];
      p.t += 0.02; p.y -= p.vy; p.x += p.vx + Math.sin(p.t) * 0.2;
      if (p.y < -10) embers[i] = p = make(false);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fillStyle = (p.gold ? 'rgba(255,232,117,' : 'rgba(182,255,0,') + p.a * (0.6 + 0.4 * Math.sin(p.t * 2)) + ')';
      ctx.fill();
    }
    if (!document.hidden) requestAnimationFrame(loop);
  }
  resize(); window.addEventListener('resize', resize);
  for (var i = 0, n = W < 768 ? 22 : 40; i < n; i++) embers.push(make(true));
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) requestAnimationFrame(loop); });
})();
