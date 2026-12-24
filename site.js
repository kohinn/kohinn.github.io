/* Kohinn site v34 — Home / Gallery / About / Contact */
(function () {
  'use strict';
  var LANG = (document.documentElement.lang || 'en').indexOf('ja') === 0 ? 'ja' : 'en';
  var STR = {
    en: { tap: 'Tap to select', sel: 'Selected — set in the form', close: 'Close', hint: 'Tap outside the image or × to close' },
    ja: { tap: 'タップで選択', sel: '選択中 — フォームに反映済み', close: '閉じる', hint: '画像の外側か × ボタンで閉じます' }
  };
  var t = STR[LANG];

  /* splash — first visit only */
  var splash = document.getElementById('splash');
  if (splash) {
    var KEY = 'kohinn-splash-seen';
    var seen = false;
    try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    var hide = function () {
      splash.classList.add('done');
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
    };
    if (seen) { splash.classList.add('done'); }
    else {
      splash.addEventListener('click', hide);
      setTimeout(hide, 2100);
    }
  }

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
        lbImg.src = im.getAttribute('data-full') || im.getAttribute('src');
        lbImg.alt = im.getAttribute('alt') || '';
        var tile = im.closest('.m-item');
        var cap = tile ? tile.querySelector('figcaption') : null;
        lbCap.textContent = cap ? cap.textContent : '';
        lbCap.style.display = lbCap.textContent ? '' : 'none';
        lb.hidden = false;
      });
    });
  }
})();
