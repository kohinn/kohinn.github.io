/* Kohinn site v34 — Home / Gallery / About / Contact */
(function () {
  'use strict';
  var LANG = (document.documentElement.lang || 'en').indexOf('ja') === 0 ? 'ja' : 'en';
  var STR = {
    en: { tap: 'Tap to select', sel: 'Selected — set in the form', close: 'Close', hint: 'Tap outside the image or × to close' },
    ja: { tap: 'タップで選択', sel: '選択中 — フォームに反映済み', close: '閉じる', hint: '画像の外側か × ボタンで閉じます' }
  };
  var t = STR[LANG];

  /* loading indicator is handled by the inline script after #splash */

  /* hamburger drawer */
  var head = document.querySelector('.s-head');
  var burger = document.querySelector('.burger');
  if (head && burger) {
    burger.addEventListener('click', function () {
      var open = head.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    head.querySelectorAll('.drawer a').forEach(function (a) {
      a.addEventListener('click', function () {
        head.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        head.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* gallery filter chips */
  var chips = document.querySelectorAll('.chip[data-filter]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      document.querySelectorAll('.mosaic .m-item').forEach(function (it) {
        var cats = (it.getAttribute('data-cat') || '').split(' ');
        it.style.display = (f === 'all' || cats.indexOf(f) !== -1) ? '' : 'none';
      });
    });
  });

  /* pricing pick -> form select */
  var picks = document.querySelectorAll('.plan-row.pick');
  var select = document.querySelector('.plan-select');
  function syncPicks() {
    picks.forEach(function (c) {
      var on = c.classList.contains('sel');
      var st = c.querySelector('.pick-state');
      if (st) st.textContent = on ? t.sel : t.tap;
    });
  }
  picks.forEach(function (card) {
    card.addEventListener('click', function () {
      picks.forEach(function (c) { c.classList.remove('sel'); });
      card.classList.add('sel');
      if (select) select.value = card.getAttribute('data-plan');
      syncPicks();
    });
  });
  if (select) {
    select.addEventListener('change', function () {
      picks.forEach(function (c) { c.classList.toggle('sel', c.getAttribute('data-plan') === select.value); });
      syncPicks();
    });
  }

  /* EN deadline: MM/DD/YYYY auto-format */
  document.querySelectorAll('.deadline-input').forEach(function (el) {
    el.addEventListener('input', function () {
      if (el.type !== 'text') return;
      var d = el.value.replace(/\D/g, '').slice(0, 8);
      el.value = d.length <= 2 ? d : d.length <= 4 ? d.slice(0, 2) + '/' + d.slice(2) : d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4);
    });
  });

  /* hide sticky form button while the form is on screen */
  var stickyBtn = document.querySelector('.contact-sticky');
  var formSec = document.getElementById('form-contact');
  if (stickyBtn && formSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      stickyBtn.classList.toggle('away', entries[0].isIntersecting);
    }, { threshold: 0.12 }).observe(formSec);
  }

  /* lightbox — click a piece to view it large */
  var zoomImgs = document.querySelectorAll('img[data-zoom]');
  if (zoomImgs.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.hidden = true;
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="' + t.close + '">&times;</button><img alt="" /><p class="lb-cap"></p><p class="lb-hint">' + t.hint + '</p>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-cap');
    lb.addEventListener('click', function (e) {
      if (e.target !== lbImg) { lb.hidden = true; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { lb.hidden = true; }
    });
    zoomImgs.forEach(function (im) {
      im.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); im.click(); }
      });
      im.addEventListener('click', function () {
        var full = im.getAttribute('data-full') || im.getAttribute('src');
        var mid = im.getAttribute('data-mid');
        /* staged load: show the already-loaded tile (then mid-size) immediately,
           swap in the multi-MB original only once it has finished loading */
        lbImg.src = im.currentSrc || im.getAttribute('src');
        var token = (lbImg.dataset.token = String(Date.now()) + Math.random());
        var stage = function (url, next) {
          if (!url) return;
          var pre = new Image();
          pre.onload = function () {
            if (lbImg.dataset.token !== token || lb.hidden) return;
            lbImg.src = url;
            if (next) stage(next);
          };
          pre.src = url;
        };
        if (mid && mid !== full) stage(mid, full); else stage(full);
        lbImg.alt = im.getAttribute('alt') || '';
        var tile = im.closest('.m-item, .flow-card');
        var cap = tile ? tile.querySelector('figcaption') : null;
        lbCap.textContent = cap ? cap.textContent : '';
        lbCap.style.display = lbCap.textContent ? '' : 'none';
        lb.hidden = false;
      });
    });
  }
})();

/* v35: scroll reveal — initial hidden state is added here, so
   content stays visible without JS or with reduced motion. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.05 });
  els.forEach(function (el) { el.classList.add('reveal-init'); io.observe(el); });
})();

/* v35: home artwork flow — slow auto-scroll via scrollLeft so manual
   swipe, hover and keyboard focus can pause it without fighting a
   CSS transform. The track holds two identical sets; wrapping by one
   set width makes the loop seamless. Reduced motion: no auto move,
   the row stays manually scrollable. */
(function () {
  'use strict';
  var flow = document.getElementById('art-flow');
  if (!flow) return;
  var set = flow.querySelector('.flow-set');
  if (!set) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SPEED = 26; /* px per second */
  var paused = false, resumeTimer = null, visible = true;
  var pos = flow.scrollLeft; /* float accumulator: scrollLeft alone truncates sub-pixel steps */
  var last = null, downX = null, downScroll = 0, suppressClick = false;

  function setWidth() { return set.offsetWidth; }
  function pause() { paused = true; last = null; }
  function scheduleResume(ms) {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () { pos = flow.scrollLeft; paused = false; last = null; }, ms || 2500);
  }
  flow.addEventListener('mouseenter', pause);
  flow.addEventListener('mouseleave', function () { scheduleResume(400); });
  flow.addEventListener('focusin', pause);
  flow.addEventListener('focusout', function () { scheduleResume(400); });
  flow.addEventListener('pointerdown', function (e) {
    pause(); downX = e.clientX; downScroll = flow.scrollLeft;
  });
  window.addEventListener('pointerup', function () {
    if (downX !== null && Math.abs(flow.scrollLeft - downScroll) > 8) suppressClick = true;
    downX = null; scheduleResume(2500);
  });
  flow.addEventListener('touchstart', pause, { passive: true });
  flow.addEventListener('touchend', function () { scheduleResume(2500); }, { passive: true });
  flow.addEventListener('wheel', function () { pause(); scheduleResume(2500); }, { passive: true });
  /* a swipe that scrolled the row should not also open the lightbox */
  flow.addEventListener('click', function (e) {
    if (suppressClick) { suppressClick = false; e.stopPropagation(); e.preventDefault(); }
  }, true);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting; last = null;
    }, { threshold: 0.05 }).observe(flow);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (paused || !visible || document.hidden) { last = null; return; }
    if (last === null) { last = now; return; }
    var dt = Math.min(now - last, 100) / 1000;
    last = now;
    pos += SPEED * dt;
    var w = setWidth();
    if (w > 0 && pos >= w) pos -= w;
    flow.scrollLeft = pos;
  }
  requestAnimationFrame(tick);
})();
