/* =========================================================
   Kohinn site script — ported from design mock v11.
   (Calendar / drawer / plan picks / filter / lightbox / splash)
   Legacy work-detail & gallery code is appended at the bottom
   for work_detail.html / work_detail_en.html, unchanged.
========================================================= */
(function () {
  var LANG = document.documentElement.lang === 'ja' ? 'jp' : 'en';
  var STR = {
  "en": {
    "pick.tap": "Tap to select",
    "pick.sel": "Selected — set in the form",
    "lb.hint": "Click outside the image, or the × button, to close",
    "lb.close": "Close"
  },
  "jp": {
    "pick.tap": "タップで選択",
    "pick.sel": "選択中 — フォームに反映済み",
    "lb.hint": "画像の外側か × ボタンで閉じます",
    "lb.close": "閉じる"
  }
};
  function t(key) { return (STR[LANG] && STR[LANG][key]) || STR.en[key] || ''; }
  var MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW = { en: ['Su','Mo','Tu','We','Th','Fr','Sa'], jp: ['日','月','火','水','木','金','土'] };

  /* ---- auto calendar: built from the viewer's current date, no manual updates ---- */
  function buildCalendars(root) {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
    var firstDow = new Date(y, m, 1).getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var title = LANG === 'jp' ? (y + '年' + (m + 1) + '月') : (MONTHS_EN[m] + ' ' + y);
    var label = LANG === 'jp' ? title : (MONTHS_EN[m].toUpperCase() + ' ' + y);
    var head = LANG === 'jp' ? ((m + 1) + '月の制作枠を受付中') : ('Now booking for ' + MONTHS_EN[m]);
    root.querySelectorAll('[data-cal-label]').forEach(function (el) { el.textContent = label; });
    root.querySelectorAll('[data-cal-head]').forEach(function (el) { el.textContent = head; });
    root.querySelectorAll('[data-cal]').forEach(function (el) {
      var dow = DOW[LANG];
      var html = '<div class="cal-head"><b>' + title + '</b><span>AVAILABILITY</span></div><table><tr>';
      for (var i = 0; i < 7; i++) {
        html += '<th' + (i === 0 ? ' class="sun"' : i === 6 ? ' class="sat"' : '') + '>' + dow[i] + '</th>';
      }
      html += '</tr>';
      var day = 1;
      for (var row = 0; row < 6 && day <= daysInMonth; row++) {
        html += '<tr>';
        for (var col = 0; col < 7; col++) {
          if ((row === 0 && col < firstDow) || day > daysInMonth) {
            html += '<td></td>';
          } else {
            var cls = '';
            var isDec2026 = (y === 2026 && m === 11);
            var busyDec2026 = [5, 8, 9, 10, 11, 12];
            if (day === today) cls = 'today';
            else if (!isDec2026 && day < today) cls = 'off';
            if (isDec2026) {
              if (busyDec2026.indexOf(day) !== -1) cls = (cls ? cls + ' busy' : 'busy');
              else cls = (cls ? cls + ' av' : 'av');
            } else if (day >= today && (col === 0 || col === 3 || col === 6)) {
              cls = (cls ? cls + ' av' : 'av');
            }
            html += '<td' + (cls ? ' class="' + cls + '"' : '') + '><span class="d">' + day + '</span></td>';
            day++;
          }
        }
        html += '</tr>';
      }
      html += '</table>';
      el.innerHTML = html;
      el.setAttribute('aria-label', title);
    });
  }

  function wire(root) {
    root.querySelectorAll('a[href^="#"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var id = el.getAttribute('href');
        if (id.length > 1) {
          var target = root.querySelector(id);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ block: 'start', behavior: 'smooth' });
          }
        } else { e.preventDefault(); }
      });
    });
    /* hamburger drawer */
    var head = root.querySelector('.s-head');
    var burger = root.querySelector('.burger');
    if (head && burger) {
      burger.addEventListener('click', function () {
        var open = head.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      root.querySelectorAll('.drawer a').forEach(function (a) {
        a.addEventListener('click', function () {
          head.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }
    /* pricing pick -> form select */
    var picks = root.querySelectorAll('.plan.pick');
    var select = root.querySelector('.plan-select');
    function syncPicks() {
      picks.forEach(function (c) {
        var on = c.classList.contains('sel');
        var st = c.querySelector('.pick-state');
        if (st) st.textContent = on ? t('pick.sel') : t('pick.tap');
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
    /* illustration category filter */
    var chips = root.querySelectorAll('.chip[data-filter]');
    var tiles = root.querySelectorAll('.tile[data-cat]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        tiles.forEach(function (tl) {
          var cats = tl.getAttribute('data-cat').split(' ');
          tl.style.display = (f === 'all' || cats.indexOf(f) !== -1) ? '' : 'none';
        });
      });
    });
    /* lightbox */
    var zoomImgs = root.querySelectorAll('img[data-zoom]');
    if (zoomImgs.length) {
      var lb = document.createElement('div');
      lb.className = 'lb';
      lb.hidden = true;
      lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">&times;</button><img alt="" /><p class="lb-cap"></p><p class="lb-hint"></p>';
      document.body.appendChild(lb);
      var lbImg = lb.querySelector('img');
      var lbCap = lb.querySelector('.lb-cap');
      var lbHint = lb.querySelector('.lb-hint');
      var lbClose = lb.querySelector('.lb-close');
      lb.addEventListener('click', function (e) {
        if (e.target !== lbImg) { lb.hidden = true; }
      });
      zoomImgs.forEach(function (im) {
        im.addEventListener('click', function () {
          lbImg.src = im.getAttribute('src');
          lbImg.alt = im.getAttribute('alt') || '';
          var tile = im.closest('.work');
          var h = tile ? tile.querySelector('.meta h3') : null;
          var p = tile ? tile.querySelector('.meta p') : null;
          lbCap.textContent = (h ? h.textContent : '') + (p ? ' — ' + p.textContent : '');
          lbHint.textContent = t('lb.hint');
          lbClose.setAttribute('aria-label', t('lb.close'));
          lb.hidden = false;
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    wire(document);
    buildCalendars(document);
  });
})();

/* ---- splash (first visit only, ~2.2s, localStorage) ---- */
(function () {
  var splash = document.getElementById('splash');
  if (!splash) return;
  var KEY = 'kohinn-splash-seen';
  var timer = null;
  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function hide() {
    splash.classList.add('done');
    mark();
    if (timer) { clearTimeout(timer); timer = null; }
  }
  splash.addEventListener('click', hide);
  if (seen()) { splash.classList.add('done'); }
  else { timer = setTimeout(hide, 2200); }
})();


/* =========================================================
   LEGACY (unchanged): work detail pages / old gallery code.
   Only activates on pages that contain the old markup.
========================================================= */
/* =========================================================
   日本語ページ・英語ページ共通のスクリプト
   <html lang="en"> のページは英語、それ以外は日本語で動きます。
========================================================= */
const LANG = document.documentElement.lang === "en" ? "en" : "ja";

const I18N = {
  ja: {
    data: "works.json",
    list: "illustration_jp.html",
    detail: "work_detail.html",
    contact: "contact_jp.html",
    loading: "読み込み中...",
    empty: "準備中です。",
    notFound: "作品が見つかりませんでした。",
    back: "← 作品一覧",
    backLong: "← 作品一覧へ戻る",
    tools: "使用ツール",
    duration: "制作期間",
    release: "リリース",
    request: "このようなイラストを依頼する",
    fullSize: "原寸で見る ↗",
    prev: "← 前の作品",
    next: "次の作品 →",
    pagerLabel: "前後の作品"
  },
  en: {
    data: "works_en.json",
    list: "illustration.html",
    detail: "work_detail_en.html",
    contact: "contact.html",
    loading: "Loading...",
    empty: "Coming soon.",
    notFound: "Work not found.",
    back: "← All works",
    backLong: "← Back to all works",
    tools: "Tools",
    duration: "Time spent",
    release: "Released",
    request: "Commission a piece like this",
    fullSize: "View full size ↗",
    prev: "← Previous",
    next: "Next →",
    pagerLabel: "Previous and next work"
  }
};
const T = I18N[LANG];

/* =========================
   ハンバーガーメニュー
========================= */
function initBurgerMenu() {
  const burger = document.getElementById("burgerBtn");
  const menu = document.getElementById("navMenu");

  if (!burger || !menu) return;
  if (burger.dataset.ready) return;   // 二重に登録しない
  burger.dataset.ready = "1";

  const setOpen = (open) => {
    burger.classList.toggle("active", open);
    menu.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  };

  burger.setAttribute("aria-controls", "navMenu");
  burger.setAttribute("aria-expanded", "false");

  burger.onclick = () => setOpen(!menu.classList.contains("active"));

  // Escキーで閉じる
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // 画面を広げてPC表示になったら、開いたままにしない
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setOpen(false);
  });
}

/* =========================
   作品の並べ替え
   works.json の "date"（例: "2026-11"）が新しい順。同じ月は、ファイルに書いた順。
   date が無い作品は、release（「2026年11月」「November 2026」）から読み取ります。
========================= */
const MONTHS = ["january", "february", "march", "april", "may", "june", "july",
                "august", "september", "october", "november", "december"];

function releaseKey(work) {
  if (work.date) return work.date;
  const release = work.release || "";
  const ja = release.match(/(\d{4})年\s*(\d{1,2})月/);
  if (ja) return `${ja[1]}-${ja[2].padStart(2, "0")}`;
  const en = release.match(/([A-Za-z]+)\s+(\d{4})/);
  if (en) {
    const m = MONTHS.indexOf(en[1].toLowerCase());
    if (m >= 0) return `${en[2]}-${String(m + 1).padStart(2, "0")}`;
  }
  return "0000-00";
}

function sortWorks(data) {
  return data
    .map((work, i) => [work, i])
    .sort((a, b) => releaseKey(b[0]).localeCompare(releaseKey(a[0])) || a[1] - b[1])
    .map(([work]) => work);
}

/* HTMLの属性に入れる文字列を安全にする */
function escapeAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/* タイトルから <br> などのタグを取り除く */
function plainTitle(html) {
  return String(html).replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").trim();
}

/* 画像の大きさの指定（読み込み前に場所を確保して、画面が動くのを防ぐ） */
function sizeAttrs(work) {
  return work.w && work.h ? ` width="${work.w}" height="${work.h}"` : "";
}

function detailLink(work) {
  return `${T.detail}?id=${encodeURIComponent(work.id)}`;
}

/* =========================
   DOM読み込み時に実行
========================= */
document.addEventListener("DOMContentLoaded", () => {
  initBurgerMenu();

  /* メールアドレス組み立て(直接記載を避ける) */
  const mailBtn = document.getElementById("mailButton");
  if (mailBtn) {
    mailBtn.addEventListener("click", () => {
      const user = "kohinn.ver2";
      const domain = "gmail.com";
      window.location.href = `mailto:${user}@${domain}`;
    });
  }

  /* スマホ用：開閉式セクション（Contact） */
  document.querySelectorAll(".sp-fold-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fold = btn.closest(".sp-fold");
      if (!fold) return;
      const open = fold.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* Scroll Fade */
  const fadeItems = document.querySelectorAll(".fade-in");
  if (fadeItems.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    }, { threshold: 0.2 });
    fadeItems.forEach(item => observer.observe(item));
  }

  /* 作品詳細ページ */
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const workDetail = document.getElementById("workDetail");

  if (workDetail) {
    const notFound = () => {
      workDetail.innerHTML = `
        <p class="work-empty">${T.notFound}</p>
        <p class="work-empty"><a href="${T.list}" class="arrow-link">${T.backLong}</a></p>
      `;
    };

    if (!id) {
      notFound();
    } else {
      fetch(T.data)
        .then(res => res.json())
        .then(data => {
          const sorted = sortWorks(data);
          const index = sorted.findIndex(w => w.id === id);
          if (index === -1) { notFound(); return; }

          const work = sorted[index];
          const title = plainTitle(work.title);
          document.title = `${title} | Kohinn`;

          // 言語切り替え（JP / EN）が、同じ作品の別言語ページに飛ぶようにする
          const query = `?id=${encodeURIComponent(work.id)}`;
          document.querySelectorAll(".lang a").forEach(a => {
            const label = a.textContent.trim();
            if (label === "JP") a.href = `${I18N.ja.detail}${query}`;
            if (label === "EN") a.href = `${I18N.en.detail}${query}`;
          });

          // 詳細では「large」（幅1600px前後）を表示。元の大きな画像は「原寸で見る」から
          const media = work.video
            ? `<video src="${escapeAttr(work.video)}" autoplay loop muted playsinline class="work-image"></video>`
            : `<img src="${escapeAttr(work.large || work.image)}"${sizeAttrs(work)} alt="${escapeAttr(title)}" class="work-image" fetchpriority="high" decoding="async">`;

          const fullSize = work.image
            ? `<a href="${escapeAttr(work.image)}" target="_blank" rel="noopener" class="btn btn-ghost">${T.fullSize}</a>`
            : "";

          const seriesLabel = work.series === "original" ? "Original" : "Fan Art";

          const specs = [
            [T.tools, work.tools],
            [T.duration, work.duration],
            [T.release, work.release]
          ]
            .filter(([, value]) => value)
            .map(([label, value]) => `<div class="work-row"><dt>${label}</dt><dd>${value}</dd></div>`)
            .join("");

          // 前後の作品（一覧と同じ並び順）
          const prev = sorted[index - 1];
          const next = sorted[index + 1];
          const pager = (prev || next) ? `
            <nav class="work-pager" aria-label="${T.pagerLabel}">
              ${prev ? `<a href="${detailLink(prev)}" class="pager-link">${T.prev}</a>` : "<span></span>"}
              ${next ? `<a href="${detailLink(next)}" class="pager-link">${T.next}</a>` : "<span></span>"}
            </nav>` : "";

          workDetail.innerHTML = `
            <a href="${T.list}" class="back-link">${T.back}</a>

            <div class="work-layout${work.wide ? " is-wide" : ""}">
              <div class="work-media">${media}</div>

              <aside class="work-info">
                <p class="work-tag">${seriesLabel}</p>
                <h1 class="work-title">${work.title}</h1>
                ${work.description ? `<p class="work-desc">${work.description}</p>` : ""}
                ${specs ? `<dl class="work-spec">${specs}</dl>` : ""}
                <a href="${T.contact}" class="btn btn-primary">${T.request}</a>
                ${fullSize}
              </aside>
            </div>

            ${pager}
          `;
        })
        .catch(notFound);
    }
  }

  /* 作品一覧ページ */
  const gallery = document.getElementById("gallery");
  if (gallery) {
    gallery.innerHTML = `<p style='text-align:center;'>${T.loading}</p>`;

    fetch(T.data)
      .then(res => res.json())
      .then(data => {

        const sortedData = sortWorks(data);

        function renderGallery(items) {
          if (items.length === 0) {
            gallery.innerHTML = `<p style='text-align:center;'>${T.empty}</p>`;
            return;
          }
          gallery.innerHTML = items.map((work, i) => {
            const wideClass = work.wide ? " gallery-item-wide" : "";
            const href = detailLink(work);
            if (work.video) {
              return `
                <figure class="gallery-item${wideClass}">
                  <a href="${href}">
                    <video src="${escapeAttr(work.video)}" autoplay loop muted playsinline></video>
                  </a>
                </figure>
              `;
            }
            // 最初の3枚はすぐ読み込み、それ以降は見える直前に読み込む
            const loading = i < 3 ? "eager" : "lazy";
            return `
              <figure class="gallery-item${wideClass}">
                <a href="${href}">
                  <img src="${escapeAttr(work.thumb || work.image)}"${sizeAttrs(work)} loading="${loading}" decoding="async" alt="${escapeAttr(plainTitle(work.title))}">
                </a>
              </figure>
            `;
          }).join("");
        }

        renderGallery(sortedData);

        const tabs = document.querySelectorAll(".filter-tabs button");
        tabs.forEach(btn => {
          btn.addEventListener("click", () => {
            const filter = btn.dataset.filter;
            const filtered = filter === "all"
              ? sortedData
              : filter === "fanart"
                ? sortedData.filter(w => w.series !== "original")
                : sortedData.filter(w => w.series === filter);

            renderGallery(filtered);

            tabs.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
          });
        });

      })
      .catch(() => {
        gallery.innerHTML = `<p style='text-align:center;'>${T.empty}</p>`;
      });
  }

});

/* =========================================================
   Redesign v11 additions: splash, availability calendar,
   lightbox, plan picker
========================================================= */
document.addEventListener("DOMContentLoaded", () => {

  /* ---- Splash: first visit only (localStorage flag) ---- */
  const splash = document.getElementById("splash");
  if (splash) {
    let seen = false;
    try { seen = !!localStorage.getItem("kohinn-splash-seen"); } catch (e) {}
    if (!seen) {
      splash.hidden = false;
      let done = false;
      const hide = () => {
        if (done) return;
        done = true;
        splash.classList.add("done");
        try { localStorage.setItem("kohinn-splash-seen", "1"); } catch (e) {}
        setTimeout(() => { splash.hidden = true; }, 500);
      };
      const timer = setTimeout(hide, 2200);
      splash.addEventListener("click", () => { clearTimeout(timer); hide(); });
    }
  }

  /* ---- Availability calendar: auto-generated for the current month ----
     To mark days as unavailable, add an entry below, e.g. "2027-01": [1, 2] */
  const UNAVAILABLE = { "2026-12": [5, 8, 9, 10, 11, 12] };
  document.querySelectorAll("[data-cal]").forEach((el) => {
    const now = new Date();
    const y = now.getFullYear(), mo = now.getMonth(), today = now.getDate();
    const startDay = new Date(y, mo, 1).getDay();
    const days = new Date(y, mo + 1, 0).getDate();
    const key = `${y}-${String(mo + 1).padStart(2, "0")}`;
    const busy = UNAVAILABLE[key] || [];
    const title = LANG === "en"
      ? now.toLocaleString("en-US", { month: "long" }) + " " + y
      : `${y}年${mo + 1}月`;
    const dows = LANG === "en" ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                               : ["日", "月", "火", "水", "木", "金", "土"];
    let html = `<div class="cal-title">${title}</div><div class="cal-grid">`;
    dows.forEach(d => { html += `<div class="cal-dow">${d}</div>`; });
    for (let i = 0; i < startDay; i++) html += `<div></div>`;
    for (let d = 1; d <= days; d++) {
      const isBusy = busy.includes(d);
      const cls = ["cal-day"];
      if (isBusy) cls.push("busy");
      if (d < today) cls.push("past");
      if (d === today) cls.push("today");
      const dot = (!isBusy && d >= today) ? `<span class="dot">○</span>` : `<span class="dot"></span>`;
      html += `<div class="${cls.join(" ")}"><span>${d}</span>${dot}</div>`;
    }
    html += `</div>`;
    el.innerHTML = html;
  });

  /* ---- Lightbox for the Illustration gallery ---- */
  const galleryEl = document.getElementById("gallery");
  if (galleryEl) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.innerHTML = `<button class="lb-close" aria-label="Close">×</button><img alt=""><a class="lb-link" href="#"></a>`;
    document.body.appendChild(lb);
    const lbImg = lb.querySelector("img");
    const lbLink = lb.querySelector(".lb-link");
    const closeLb = () => { lb.hidden = true; document.body.classList.remove("lb-open"); };
    lb.addEventListener("click", (e) => { if (e.target !== lbLink) closeLb(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
    galleryEl.addEventListener("click", (e) => {
      const a = e.target.closest(".gallery-item a");
      if (!a) return;
      const im = a.querySelector("img");
      if (!im) return;
      e.preventDefault();
      lbImg.src = im.src.replace(/-t\.webp($|\?)/, "-l.webp$1");
      lbImg.alt = im.alt || "";
      lbLink.href = a.href;
      lbLink.textContent = LANG === "en" ? "View details →" : "詳細を見る →";
      lb.hidden = false;
      document.body.classList.add("lb-open");
    });
  }

  /* ---- Contact: plan picker buttons ---- */
  document.querySelectorAll(".plan-pick").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sel = document.getElementById("plan");
      if (!sel) return;
      sel.value = btn.dataset.plan;
      sel.scrollIntoView({ behavior: "smooth", block: "center" });
      try { sel.focus({ preventScroll: true }); } catch (e) {}
    });
  });
});
