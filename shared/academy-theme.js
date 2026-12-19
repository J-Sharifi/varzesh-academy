/* ==========================================================================
   آکادمی سه‌بعدی تربیت بدنی — کنترلر تم دوگانه (نئون سایبرپانک / حالت روز)
   دکمه آیکونی خورشید/ماه بدون متن | قفل خودکار دکمه پرتال در لینک‌های تکی ماژول
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'varzesh_academy_theme_v3';
  var PORTAL_SESSION_KEY = 'varzesh_from_portal_v1';
  var DEFAULT_THEME = 'cyber-light';

  function isModulePage() {
    var path = (window.location.pathname || '').toLowerCase();
    return path.indexOf('/modules/') !== -1 || /\/(0[1-9]|1[0-9])-[a-z0-9-]+\//.test(path);
  }

  function hasPortalAccess() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.get('solo') === '1' || params.get('lock') === '1') return false;
      return window.sessionStorage.getItem(PORTAL_SESSION_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function initPortalAccessGuard() {
    if (!isModulePage()) {
      try { window.sessionStorage.setItem(PORTAL_SESSION_KEY, '1'); } catch (e) {}
      document.documentElement.removeAttribute('data-solo-module');
      return;
    }

    if (!hasPortalAccess()) {
      document.documentElement.setAttribute('data-solo-module', '1');
      if (!document.getElementById('solo-module-style')) {
        var st = document.createElement('style');
        st.id = 'solo-module-style';
        st.textContent = 'html[data-solo-module="1"] a[href^="../../index.html"]{display:none!important;}';
        (document.head || document.documentElement).appendChild(st);
      }
    } else {
      document.documentElement.removeAttribute('data-solo-module');
    }
  }

  function detectAccent() {
    var path = (window.location.pathname || '').toLowerCase();
    if (path.indexOf('01-ergonomics') !== -1) return 'cyan';
    if (path.indexOf('02-fundamental') !== -1) return 'indigo';
    if (path.indexOf('03-fitness') !== -1) return 'amber';
    if (path.indexOf('04-swimming') !== -1) return 'sky';
    if (path.indexOf('05-tanab-zani') !== -1) return 'magenta';
    if (path.indexOf('06-football') !== -1) return 'emerald';
    if (path.indexOf('07-volleyball') !== -1) return 'sky';
    if (path.indexOf('08-table-tennis') !== -1) return 'cyan';
    if (path.indexOf('09-athletics') !== -1) return 'orange';
    if (path.indexOf('10-gymnastics') !== -1) return 'violet';
    if (path.indexOf('11-traditional-games') !== -1) return 'emerald';
    if (path.indexOf('12-') !== -1) return 'cyan';
    return 'cyan';
  }

  function getSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'cyber-dark' || saved === 'cyber-light') return saved;
    } catch (e) {}
    return DEFAULT_THEME;
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
  }

  function applyTheme(theme) {
    var mode = theme === 'cyber-light' ? 'cyber-light' : 'cyber-dark';
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.setAttribute('data-accent', detectAccent());
    updateToggleButtons(mode);
    return mode;
  }

  function getToggleIcon(isLight) {
    if (isLight) {
      /* ماه برای بازگشت به تم سایبری تیره */
      return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
    /* خورشید برای رفتن به حالت روشن */
    return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.2v2.1M12 19.7v2.1M4.93 4.93l1.5 1.5M17.57 17.57l1.5 1.5M2.2 12h2.1M19.7 12h2.1M6.43 17.57l-1.5 1.5M19.07 4.93l-1.5 1.5"/></svg>';
  }

  function updateToggleButtons(mode) {
    var isLight = mode === 'cyber-light';
    var btns = document.querySelectorAll('.academy-theme-toggle');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('aria-label', isLight ? 'حالت شب (سایبری)' : 'حالت روز (روشن)');
      btn.setAttribute('title', isLight ? 'حالت شب (سایبری)' : 'حالت روز (روشن)');
      btn.innerHTML = getToggleIcon(isLight);
    }
  }

  function createToggleButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'academy-theme-toggle';
    btn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'cyber-light' ? 'cyber-dark' : 'cyber-light';
      saveTheme(next);
      applyTheme(next);
    });
    return btn;
  }

  function injectUIEnhancements() {
    var isSolo = isModulePage() && !hasPortalAccess();
    if (isSolo) {
      var portalLinks = document.querySelectorAll('a[href^="../../index.html"]');
      for (var p = 0; p < portalLinks.length; p++) {
        if (portalLinks[p].parentNode) {
          portalLinks[p].parentNode.removeChild(portalLinks[p]);
        }
      }
    }

    if (document.querySelector('.academy-theme-toggle')) {
      updateToggleButtons(document.documentElement.getAttribute('data-theme'));
      return;
    }

    var toggleBtn = createToggleButton();

    var portalHeaderLayout = document.querySelector('.portal-header .header-layout');
    if (portalHeaderLayout) {
      var portalActions = document.createElement('div');
      portalActions.className = 'portal-header-actions';
      portalActions.appendChild(toggleBtn);
      portalHeaderLayout.appendChild(portalActions);

      var cards = document.querySelectorAll('.modules-grid .module-card');
      for (var i = 0; i < cards.length; i++) {
        var numStr = (i + 1 < 10 ? '0' : '') + (i + 1);
        cards[i].setAttribute('data-mod-code', 'CYBER // ' + numStr);
      }
    } else {
      var headerInner = document.querySelector('.site-header .header-inner');
      if (headerInner) {
        var backLink = headerInner.querySelector('a[href^="../../index.html"]');
        var actionsWrap = document.createElement('div');
        actionsWrap.className = 'academy-header-actions';
        actionsWrap.appendChild(toggleBtn);
        if (!isSolo && backLink && backLink.parentNode === headerInner) {
          headerInner.insertBefore(actionsWrap, backLink);
          actionsWrap.appendChild(backLink);
        } else {
          headerInner.appendChild(actionsWrap);
        }
      }
    }

    updateToggleButtons(document.documentElement.getAttribute('data-theme'));
  }

  initPortalAccessGuard();
  applyTheme(getSavedTheme());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectUIEnhancements);
  } else {
    injectUIEnhancements();
  }

  window.ACADEMY_THEME = {
    get: function () { return document.documentElement.getAttribute('data-theme') || DEFAULT_THEME; },
    set: function (mode) { saveTheme(mode); return applyTheme(mode); },
    toggle: function () {
      var next = this.get() === 'cyber-light' ? 'cyber-dark' : 'cyber-light';
      return this.set(next);
    }
  };
})();
