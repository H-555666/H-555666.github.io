/* ==========================================================================
   Practice Drills — Shared MD3 Runtime Helpers
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'piltrain_theme';
  var LANG_KEY = 'piltrain_lang';
  var MUTE_KEY = 'piltrain_mute';

  var ICONS = {
    back: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>',
    lang: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    plane: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>'
  };

  function safeGet(storage, key) {
    try { return storage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(storage, key, val) {
    try { storage.setItem(key, val); } catch (e) {}
  }

  function safeRemove(storage, key) {
    try { storage.removeItem(key); } catch (e) {}
  }

  function getTheme() {
    var saved = safeGet(localStorage, THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  }

  function setTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    safeSet(localStorage, THEME_KEY, next);
    updateTopBarControls();
    window.dispatchEvent(new CustomEvent('piltrain:themechange', { detail: { theme: next } }));
    return next;
  }

  function toggleTheme() {
    return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function getLang() {
    var saved = safeGet(localStorage, LANG_KEY);
    if (saved === 'cn' || saved === 'en') return saved;
    return /^zh/i.test(navigator.language || '') ? 'cn' : 'en';
  }

  function setLang(lang) {
    var next = lang === 'cn' ? 'cn' : 'en';
    document.documentElement.dataset.lang = next;
    document.documentElement.lang = next === 'cn' ? 'zh-CN' : 'en';
    safeSet(localStorage, LANG_KEY, next);
    updateTopBarControls();
    window.dispatchEvent(new CustomEvent('piltrain:langchange', { detail: { lang: next } }));
    return next;
  }

  function toggleLang() {
    return setLang(getLang() === 'cn' ? 'en' : 'cn');
  }

  function t(en, cn) {
    return getLang() === 'cn' ? cn : en;
  }

  function updateTopBarControls() {
    var themeBtn = document.getElementById('pt-theme-btn');
    if (themeBtn) {
      var dark = getTheme() === 'dark';
      themeBtn.innerHTML = dark ? ICONS.sun : ICONS.moon;
      themeBtn.setAttribute('aria-label', dark ? t('Switch to light mode', '切换浅色模式') : t('Switch to dark mode', '切换深色模式'));
      themeBtn.title = themeBtn.getAttribute('aria-label');
    }
    var langText = document.getElementById('pt-lang-label');
    if (langText) {
      langText.textContent = getLang() === 'cn' ? 'EN' : '中文';
    }
  }

  function injectFavicon() {
    if (document.querySelector('link[rel*="icon"]')) return;
    var link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%230061A4'/%3E%3Cpath d='M48 36v-4l-14-9V13c0-1.66-1.34-3-3-3s-3 1.34-3 3v10l-14 9v4l14-4.5V43l-4 3v3l7-2 7 2v-3l-4-3V31.5L48 36z' fill='%23FFFFFF'/%3E%3C/svg%3E";
    document.head.appendChild(link);
  }

  // Initialize immediately on script load to prevent FOUC
  document.documentElement.dataset.theme = getTheme();
  var initL = getLang();
  document.documentElement.dataset.lang = initL;
  document.documentElement.lang = initL === 'cn' ? 'zh-CN' : 'en';
  injectFavicon();

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderTopBar(opts) {
    opts = opts || {};
    var host = document.getElementById('topbar');
    if (!host) {
      host = document.createElement('header');
      host.id = 'topbar';
      document.body.insertBefore(host, document.body.firstChild);
    }
    host.className = 'md-topbar';

    var allMode = !!opts.allMode;
    var showLang = opts.showLangToggle !== false;
    var backHref = opts.backHref || '../';
    var backHtml = allMode
      ? '<button type="button" class="md-icon-btn" id="pt-exit-all-btn" aria-label="Exit All Practice" title="Exit All Practice">' + ICONS.close + '</button>'
      : '<a class="md-icon-btn" href="' + escapeHtml(backHref) + '" aria-label="Back">' + ICONS.back + '</a>';

    var badgeHtml = '';
    if (allMode) {
      var prog = allPractice.getProgress();
      badgeHtml = '<span class="md-badge">' + (prog.idx + 1) + ' / ' + Math.max(prog.total, 1) + '</span>';
    }

    var subHtml = '';
    if (opts.subtitleEn || opts.subtitleCn) {
      subHtml = '<div class="md-topbar__subtitle">' +
        '<span data-lang-only="en">' + escapeHtml(opts.subtitleEn || '') + '</span>' +
        '<span data-lang-only="cn">' + escapeHtml(opts.subtitleCn || opts.subtitleEn || '') + '</span>' +
      '</div>';
    }

    var langBtnHtml = showLang
      ? '<button type="button" class="md-lang-btn" id="pt-lang-btn" aria-label="Toggle language">' + ICONS.lang + '<span id="pt-lang-label"></span></button>'
      : '';

    host.innerHTML =
      '<div class="md-topbar__inner">' +
        backHtml +
        '<div class="md-topbar__title-wrap">' +
          '<h1 class="md-topbar__title">' +
            '<span data-lang-only="en">' + escapeHtml(opts.titleEn || 'Practice Drills') + '</span>' +
            '<span data-lang-only="cn">' + escapeHtml(opts.titleCn || opts.titleEn || '综合练习') + '</span>' +
          '</h1>' +
          subHtml +
        '</div>' +
        '<div class="md-topbar__actions">' +
          badgeHtml +
          langBtnHtml +
          '<button type="button" class="md-icon-btn" id="pt-theme-btn"></button>' +
        '</div>' +
      '</div>';

    var themeBtn = document.getElementById('pt-theme-btn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    var langBtn = document.getElementById('pt-lang-btn');
    if (langBtn) langBtn.addEventListener('click', toggleLang);

    var exitAllBtn = document.getElementById('pt-exit-all-btn');
    if (exitAllBtn) {
      exitAllBtn.addEventListener('click', function () {
        if (confirm(t('Exit continuous practice and return to All Practice menu?', '确定退出连续练习并返回菜单吗？'))) {
          window.location.href = opts.exitAllHref || '../all-practice/';
        }
      });
    }

    updateTopBarControls();
  }

  var storage = {
    saveResult: function (key, score, extra) {
      var fullKey = 'adpt_' + key;
      var arr = [];
      try {
        var raw = safeGet(localStorage, fullKey);
        if (raw) arr = JSON.parse(raw) || [];
      } catch (e) { arr = []; }
      if (!Array.isArray(arr)) arr = [];
      var entry = { score: Number(score) || 0, ts: Date.now() };
      if (extra && typeof extra === 'object') {
        Object.keys(extra).forEach(function (k) { entry[k] = extra[k]; });
      }
      arr.unshift(entry);
      if (arr.length > 20) arr = arr.slice(0, 20);
      safeSet(localStorage, fullKey, JSON.stringify(arr));
    },
    loadResults: function (keys) {
      var all = [];
      (keys || []).forEach(function (k) {
        var raw = safeGet(localStorage, 'adpt_' + k);
        if (!raw) return;
        try {
          var arr = JSON.parse(raw);
          if (!Array.isArray(arr)) return;
          arr.forEach(function (r) {
            if (r && typeof r === 'object') {
              all.push({
                test: k,
                score: r.score,
                ts: r.ts || 0
              });
            }
          });
        } catch (e) {}
      });
      all.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      return all;
    },
    clearResults: function (keys) {
      (keys || []).forEach(function (k) {
        safeRemove(localStorage, 'adpt_' + k);
      });
    }
  };

  var allPractice = {
    isAllMode: function () {
      try {
        return new URLSearchParams(window.location.search).get('all') === '1';
      } catch (e) {
        return window.location.search.indexOf('all=1') >= 0;
      }
    },
    getProgress: function () {
      var seq = [];
      try { seq = JSON.parse(safeGet(sessionStorage, 'adpt_all_seq') || '[]'); } catch (e) { seq = []; }
      var idx = parseInt(safeGet(sessionStorage, 'adpt_all_idx') || '0', 10);
      if (isNaN(idx) || idx < 0) idx = 0;
      return { idx: idx, total: seq.length, seq: seq };
    },
    startRun: function (seq) {
      var runId = String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7);
      safeSet(sessionStorage, 'adpt_all_seq', JSON.stringify(seq));
      safeSet(sessionStorage, 'adpt_all_results', JSON.stringify([]));
      safeSet(sessionStorage, 'adpt_all_idx', '0');
      safeSet(sessionStorage, 'adpt_all_run_id', runId);
      safeRemove(sessionStorage, 'adpt_all_saved_run');
      return runId;
    },
    recordTestResult: function (id, score) {
      var results = [];
      try { results = JSON.parse(safeGet(sessionStorage, 'adpt_all_results') || '[]'); } catch (e) { results = []; }
      var idx = parseInt(safeGet(sessionStorage, 'adpt_all_idx') || '0', 10);
      if (isNaN(idx) || idx < 0) idx = 0;
      if (results.length <= idx) {
        results.push({ id: id, score: Number(score) || 0 });
        safeSet(sessionStorage, 'adpt_all_results', JSON.stringify(results));
        safeSet(sessionStorage, 'adpt_all_idx', String(idx + 1));
      }
      return '../all-practice/?continue=1';
    },
    isCurrentRunSaved: function () {
      var runId = safeGet(sessionStorage, 'adpt_all_run_id');
      if (!runId) return false;
      return safeGet(sessionStorage, 'adpt_all_saved_run') === runId;
    },
    markCurrentRunSaved: function () {
      var runId = safeGet(sessionStorage, 'adpt_all_run_id');
      if (runId) safeSet(sessionStorage, 'adpt_all_saved_run', runId);
    }
  };

  function setupCanvas(canvas, logicalW, logicalH) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: logicalW, h: logicalH, dpr: dpr };
  }

  function bindHoldControl(el, onDown, onUp) {
    if (!el) return;
    el.style.touchAction = 'none';
    var activePointerId = null;

    function release(e) {
      if (activePointerId === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      activePointerId = null;
      el.classList.remove('is-pressed');
      if (onUp) onUp(e);
    }

    el.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      activePointerId = e.pointerId !== undefined ? e.pointerId : 'mouse';
      el.classList.add('is-pressed');
      if (el.setPointerCapture && e.pointerId !== undefined) {
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (onDown) onDown(e);
    });

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
  }

  var audioCtx = null;
  function isMuted() {
    return safeGet(localStorage, MUTE_KEY) === '1';
  }
  function setMuted(mute) {
    safeSet(localStorage, MUTE_KEY, mute ? '1' : '0');
  }

  function beep(type) {
    if (isMuted()) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === 'err') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.14);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'ok') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch (e) {}
  }

  function formatTime(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  function attachRipples(root) {
    (root || document).addEventListener('pointerdown', function (e) {
      var target = e.target.closest('.md-btn, .md-card--interactive, .md-chip, .md-seg-btn, .md-icon-btn');
      if (!target || target.disabled) return;
      var rect = target.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2;
      var ripple = document.createElement('span');
      ripple.className = 'md-ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      target.appendChild(ripple);
      setTimeout(function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 480);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { attachRipples(document); });
  } else {
    attachRipples(document);
  }

  window.PilTrain = {
    ICONS: ICONS,
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    getLang: getLang,
    setLang: setLang,
    toggleLang: toggleLang,
    t: t,
    renderTopBar: renderTopBar,
    storage: storage,
    allPractice: allPractice,
    setupCanvas: setupCanvas,
    bindHoldControl: bindHoldControl,
    beep: beep,
    isMuted: isMuted,
    setMuted: setMuted,
    formatTime: formatTime,
    escapeHtml: escapeHtml
  };
})();
