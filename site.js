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
        var tile = im.closest('.m-item');
        var cap = tile ? tile.querySelector('figcaption') : null;
        lbCap.textContent = cap ? cap.textContent : '';
        lbCap.style.display = lbCap.textContent ? '' : 'none';
        lb.hidden = false;
      });
    });
  }

  /* Home illustration flow — slow auto-scroll, seamless loop.
     Pauses while the visitor touches / hovers / wheels, resumes after 2.5s.
     prefers-reduced-motion: no auto movement, manual horizontal scroll only.
     A swipe must not turn into a lightbox tap on release. */
  var homeflow = document.getElementById('homeflow');
  if (homeflow) {
    var hfTrack = homeflow.querySelector('.homeflow-track');
    var hfReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hfPauseUntil = 0;
    var hfDownX = null, hfMoved = false;
    var hfPause = function () { hfPauseUntil = performance.now() + 2500; };
    ['pointerdown', 'touchstart', 'wheel', 'mouseenter'].forEach(function (ev) {
      homeflow.addEventListener(ev, hfPause, { passive: true });
    });
    homeflow.addEventListener('pointerdown', function (e) { hfDownX = e.clientX; hfMoved = false; }, { passive: true });
    homeflow.addEventListener('pointermove', function (e) {
      if (hfDownX !== null && Math.abs(e.clientX - hfDownX) > 8) hfMoved = true;
    }, { passive: true });
    homeflow.addEventListener('click', function (e) {
      if (hfMoved) { e.preventDefault(); e.stopPropagation(); hfMoved = false; }
      hfDownX = null;
    }, true);
    if (!hfReduce && hfTrack) {
      /* keep the position in a variable: adding sub-pixel steps straight to
         scrollLeft gets truncated to whole pixels in some browsers */
      var hfPos = homeflow.scrollLeft;
      homeflow.addEventListener('scroll', function () {
        if (Math.abs(homeflow.scrollLeft - hfPos) > 2) hfPos = homeflow.scrollLeft;
      }, { passive: true });
      var hfLast = performance.now();
      var hfTick = function (now) {
        var dt = Math.min((now - hfLast) / 1000, 0.1);
        hfLast = now;
        if (now > hfPauseUntil) {
          hfPos += 26 * dt;
          var half = (hfTrack.scrollWidth + 12) / 2; /* one set of 6 cards + gaps */
          if (half > 0 && hfPos >= half) hfPos -= half;
          homeflow.scrollLeft = hfPos;
        }
        requestAnimationFrame(hfTick);
      };
      requestAnimationFrame(hfTick);
    }
  }
})();
