/*
 * app.js: language switch (kk / ru / en), mobile menu, contact form.
 * Plain JavaScript, no dependencies, no network requests except lang/<code>.json
 * on this site. The English text written in the HTML is the fallback.
 */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var DEFAULT_LANG = 'en';
  var STORAGE_KEY = 'lang';
  var TOPICS = ['question', 'feedback', 'collaboration'];

  var root = document.documentElement;
  root.classList.add('js');

  var fallback = {}; // English texts read from the HTML at start-up
  var strings = {};  // texts of the language currently shown
  var requestId = 0; // ignores answers of older fetches after fast clicks

  /* ---------- helpers ---------- */

  function isSupported(code) {
    return SUPPORTED.indexOf(code) !== -1;
  }

  function readStored() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function store(code) {
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* storage blocked: ignore */ }
  }

  function langFromUrl() {
    try { return new URLSearchParams(window.location.search).get('lang'); } catch (e) { return null; }
  }

  function pageKey() {
    return document.body.getAttribute('data-page') || 'home';
  }

  function metaDescription() {
    return document.querySelector('meta[name="description"]');
  }

  function clean(text) {
    return String(text).replace(/\s+/g, ' ').trim();
  }

  // "aria-label:nav.label;placeholder:form.x" -> [["aria-label", "nav.label"], ["placeholder", "form.x"]]
  function parseAttrSpec(spec) {
    return String(spec || '').split(';').map(function (part) {
      var i = part.indexOf(':');
      return i > 0 ? [part.slice(0, i).trim(), part.slice(i + 1).trim()] : null;
    }).filter(Boolean);
  }

  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key) && typeof obj[key] === 'string';
  }

  // Text for a key in the current language, else the English fallback.
  function t(key) {
    if (has(strings, key)) return strings[key];
    if (has(fallback, key)) return fallback[key];
    return '';
  }

  /* ---------- translation ---------- */

  function collectFallback() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      if (!has(fallback, key)) fallback[key] = clean(el.textContent);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (el) {
      parseAttrSpec(el.getAttribute('data-i18n-attr')).forEach(function (pair) {
        if (!has(fallback, pair[1])) fallback[pair[1]] = el.getAttribute(pair[0]) || '';
      });
    });
    var page = pageKey();
    fallback[page + '.title'] = document.title;
    var meta = metaDescription();
    if (meta) fallback[page + '.description'] = meta.getAttribute('content') || '';
  }

  function markButtons(lang) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function applyTexts(lang) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var value = t(el.getAttribute('data-i18n'));
      if (value) el.textContent = value;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (el) {
      parseAttrSpec(el.getAttribute('data-i18n-attr')).forEach(function (pair) {
        var value = t(pair[1]);
        if (value) el.setAttribute(pair[0], value);
      });
    });

    var page = pageKey();
    var title = t(page + '.title');
    if (title) document.title = title;
    var meta = metaDescription();
    var description = t(page + '.description');
    if (meta && description) meta.setAttribute('content', description);

    root.setAttribute('lang', lang);
    markButtons(lang);
  }

  function showFallback() {
    strings = {};
    applyTexts(DEFAULT_LANG);
  }

  function loadLanguage(code) {
    var id = ++requestId;
    if (!window.fetch) { showFallback(); return; }

    window.fetch('lang/' + code + '.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (id !== requestId) return;
        if (!data || typeof data !== 'object') throw new Error('Invalid language file');
        strings = data;
        applyTexts(code);
      })
      .catch(function () {
        // Silent: the English text from the HTML stays on the page.
        if (id === requestId) showFallback();
      });
  }

  function updateUrl(code) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', code);
      window.history.replaceState(window.history.state, '', url.href);
    } catch (e) { /* old browser or file:// quirk: the stored choice is enough */ }
  }

  function setupLanguage() {
    var fromUrl = langFromUrl();
    var stored = readStored();
    var lang = DEFAULT_LANG;

    if (isSupported(fromUrl)) {
      lang = fromUrl;
      store(lang); // keep the choice when the visitor follows internal links
    } else if (isSupported(stored)) {
      lang = stored;
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-lang');
        if (!isSupported(code)) return;
        store(code);
        updateUrl(code);
        loadLanguage(code);
      });
    });

    loadLanguage(lang);
  }

  /* ---------- mobile menu ---------- */

  function setupMenu() {
    var toggle = document.querySelector('.menu-toggle');
    if (!toggle) return;
    var nav = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!nav) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 720px)');
      var onChange = function () { if (wide.matches) setOpen(false); };
      if (wide.addEventListener) wide.addEventListener('change', onChange);
      else if (wide.addListener) wide.addListener(onChange);
    }
  }

  /* ---------- contact form ---------- */

  // Letters of any alphabet (plus combining marks), spaces, hyphen, apostrophes.
  var NAME_RE;
  var LETTER_RE;
  try {
    NAME_RE = new RegExp("^[\\p{L}\\p{M} '’-]+$", 'u');
    LETTER_RE = new RegExp('\\p{L}', 'u');
  } catch (e) {
    // Very old browsers: reject digits and ASCII punctuation except ' and -.
    NAME_RE = /^[^\d!"#$%&()*+,.\/:;<=>?@\[\\\]^_`{|}~]+$/;
    LETTER_RE = /[^\s'’\-]/;
  }

  function charCount(text) {
    return Array.from ? Array.from(text).length : text.length;
  }

  function validateName(value) {
    var v = value.trim();
    if (!v) return 'form.error.nameRequired';
    var n = charCount(v);
    if (n < 2 || n > 60) return 'form.error.nameLength';
    if (!NAME_RE.test(v) || !LETTER_RE.test(v)) return 'form.error.nameChars';
    return '';
  }

  function validateTopic(value) {
    return TOPICS.indexOf(value) === -1 ? 'form.error.topicInvalid' : '';
  }

  function validateMessage(value) {
    var v = value.trim();
    if (!v) return 'form.error.messageRequired';
    var n = charCount(v);
    if (n < 10 || n > 1000) return 'form.error.messageLength';
    return '';
  }

  function errorElement(field) {
    return document.getElementById(field.id + '-error');
  }

  // The message element keeps its key in data-i18n, so a language switch re-translates it.
  function setMessage(el, key) {
    if (!el) return;
    if (key) {
      el.setAttribute('data-i18n', key);
      el.textContent = t(key);
    } else {
      el.removeAttribute('data-i18n');
      el.textContent = '';
    }
  }

  function setFieldError(field, key) {
    setMessage(errorElement(field), key);
    if (key) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function setupForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var nameField = form.querySelector('#name');
    var topicField = form.querySelector('#topic');
    var messageField = form.querySelector('#message');
    var status = document.getElementById('form-status');

    var checks = [
      [nameField, validateName],
      [topicField, validateTopic],
      [messageField, validateMessage]
    ];

    // After a failed submit, clear an error as soon as the field becomes valid.
    checks.forEach(function (check) {
      var field = check[0];
      var eventName = field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventName, function () {
        if (field.getAttribute('aria-invalid') === 'true' && !check[1](field.value)) {
          setFieldError(field, '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      setMessage(status, '');

      var firstInvalid = null;
      checks.forEach(function (check) {
        var key = check[1](check[0].value);
        setFieldError(check[0], key);
        if (key && !firstInvalid) firstInvalid = check[0];
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var name = nameField.value.trim().replace(/\s+/g, ' ');
      var topic = topicField.value;
      var topicLabel = fallback['form.topic.' + topic] || topic; // English, so issue titles stay uniform
      var title = '[Website] ' + topicLabel + ': ' + name;
      var body = messageField.value.trim();

      // The issue URL lives in the markup: data-issue-url on the form. Missing: open nothing.
      var issueUrl = form.getAttribute('data-issue-url');
      if (!issueUrl) return;

      var url = issueUrl +
        '?title=' + encodeURIComponent(title) +
        '&body=' + encodeURIComponent(body);

      window.open(url, '_blank', 'noopener,noreferrer');
      setMessage(status, 'form.status.opened');
      // Review finding 3: with noopener, window.open() returns null even when the tab opened,
      // so a blocked pop-up cannot be detected. Always offer the same URL as a real link.
      var issueLink = document.getElementById('issue-link');
      if (issueLink) {
        issueLink.href = url;
        issueLink.hidden = false;
      }
    });
  }

  /* ---------- start ---------- */

  collectFallback();
  setupMenu();
  setupForm();
  setupLanguage();
}());
