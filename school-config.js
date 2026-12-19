// برای افزودن مدرسه جدید در سال‌های آینده، فقط یک سطر به SCHOOL_REGISTRY اضافه کنید.
(function () {
  'use strict';

  var MAX_TEXT_LENGTH = 80;
  var MAX_SLUG_LENGTH = 50;

  window.SCHOOL_REGISTRY = {
    hajatmand: {
      school: 'دبستان پسرانه شهید حاجتمند',
      principal: 'جناب آقای رحمانی',
      teacher: 'آقای شریفی‌زاده'
    },
    'new-school': {
      school: 'مدرسه کاظمیه',
      principal: 'خانم جهانگیر',
      teacher: 'آقای شریفی‌زاده'
    }
  };

  function sanitizeText(raw) {
    if (typeof raw !== 'string') return '';
    var cleaned = raw
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned.length > MAX_TEXT_LENGTH) {
      cleaned = cleaned.slice(0, MAX_TEXT_LENGTH).trim();
    }
    return cleaned;
  }

  function parseSlug(raw) {
    if (typeof raw !== 'string') return '';
    var slug = raw.trim().toLowerCase().slice(0, MAX_SLUG_LENGTH);
    return /^[a-z0-9-]+$/.test(slug) ? slug : '';
  }

  function lookupSchool(slug) {
    if (!slug || !Object.prototype.hasOwnProperty.call(window.SCHOOL_REGISTRY, slug)) {
      return null;
    }
    var entry = window.SCHOOL_REGISTRY[slug];
    if (!entry || typeof entry !== 'object') return null;
    var school = sanitizeText(entry.school);
    var principal = sanitizeText(entry.principal);
    var teacher = sanitizeText(entry.teacher);
    if (!school) return null;
    return {
      slug: slug,
      school: school,
      principal: principal,
      teacher: teacher
    };
  }

  function setElementsText(selector, value) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = value;
    }
  }

  function hideIdentitySections() {
    var metaBlocks = document.querySelectorAll('.identity-bar, .brand-meta');
    for (var i = 0; i < metaBlocks.length; i++) {
      metaBlocks[i].style.display = 'none';
    }

    var roleNodes = document.querySelectorAll('[data-principal-name], [data-teacher-name]');
    for (var j = 0; j < roleNodes.length; j++) {
      var node = roleNodes[j];
      node.textContent = '';
      if (node.parentElement) {
        node.parentElement.style.display = 'none';
      }
    }

    var footers = document.querySelectorAll('footer.portal-footer, footer.site-footer');
    for (var k = 0; k < footers.length; k++) {
      var container = footers[k].querySelector('.footer-inner') || footers[k];
      var hasVisibleText = false;
      for (var c = 0; c < container.children.length; c++) {
        var child = container.children[c];
        if (child.style.display !== 'none' && sanitizeText(child.textContent || '')) {
          hasVisibleText = true;
          break;
        }
      }
      if (!hasVisibleText) {
        footers[k].style.display = 'none';
      }
    }
  }

  function updateDocumentTitle(schoolName) {
    if (!document.querySelector('[data-school-name], [data-principal-name], [data-teacher-name]')) {
      return;
    }
    var currentTitle = document.title || '';
    var pipeIdx = currentTitle.indexOf('|');
    var prefix = pipeIdx !== -1 ? currentTitle.slice(0, pipeIdx).trim() : currentTitle.trim();
    if (!schoolName) {
      document.title = prefix;
      return;
    }
    document.title = prefix ? prefix + ' | ' + schoolName : schoolName;
  }

  function propagateSlugToInternalLinks(slug) {
    if (!slug) return;
    var query = 's=' + encodeURIComponent(slug);
    var links = document.querySelectorAll('a[href^="./modules/"], a[href="../../index.html"]');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var rawHref = link.getAttribute('href');
      if (!rawHref) continue;

      var hashIdx = rawHref.indexOf('#');
      var hashPart = hashIdx !== -1 ? rawHref.slice(hashIdx) : '';
      var withoutHash = hashIdx !== -1 ? rawHref.slice(0, hashIdx) : rawHref;

      var qIdx = withoutHash.indexOf('?');
      var basePath = qIdx !== -1 ? withoutHash.slice(0, qIdx) : withoutHash;

      link.setAttribute('href', basePath + '?' + query + hashPart);
    }
  }

  var params = new URLSearchParams(window.location.search || '');
  var requestedSlug = parseSlug(params.get('s'));
  var matched = lookupSchool(requestedSlug);

  window.SCHOOL_CONFIG = matched ? Object.freeze({
    slug: matched.slug,
    schoolName: matched.school,
    principalName: matched.principal,
    teacherName: matched.teacher
  }) : null;

  function applySchoolConfig() {
    if (matched) {
      setElementsText('[data-school-name]', matched.school);
      setElementsText('[data-principal-name]', matched.principal);
      setElementsText('[data-teacher-name]', matched.teacher);
      updateDocumentTitle(matched.school);
      propagateSlugToInternalLinks(matched.slug);
    } else {
      setElementsText('[data-school-name]', '');
      hideIdentitySections();
      updateDocumentTitle('');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySchoolConfig);
  } else {
    applySchoolConfig();
  }
})();
