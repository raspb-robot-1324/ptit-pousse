/* Brébotique — progressive enhancement. Every feature here is optional:
   without JavaScript the content stays fully readable and navigable. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var targets = $$('[data-reveal], .line, .meter, .comp');
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Count-up numbers ---------- */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length || !('IntersectionObserver' in window) || reduceMotion.matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target;
        var end = parseInt(el.getAttribute('data-count'), 10);
        var start = performance.now();
        var dur = 1400;
        (function tick(now) {
          var p = clamp((now - start) / dur, 0, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { el.textContent = '0'; io.observe(el); });
  }

  /* ---------- Countdown ---------- */
  function initCountdown() {
    var el = $('[data-countdown]');
    if (!el) return;
    var target = new Date(el.getAttribute('data-countdown')).getTime();
    var days = Math.ceil((target - Date.now()) / 86400000);
    el.textContent = days > 0 ? days + ' ' + el.getAttribute('data-label-days') : el.getAttribute('data-label-done');
  }

  /* ---------- Header, progress bar and scroll-linked effects ---------- */
  function initScroll() {
    var header = $('[data-header]');
    var bar = $('.scroll-progress span');
    var gears = $$('.hero__gear');
    var heroLogo = $('.hero__logo');
    var wordsEl = $('[data-words]');
    var words = wordsEl ? $$('span', wordsEl) : [];
    var lines = $$('[data-timeline] .timeline__line, [data-phases] .phases__rail');
    var stepsGear = $('.sticky-steps__gear');
    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      var vh = window.innerHeight;
      var max = doc.scrollHeight - vh;

      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
        var menuOpen = document.body.classList.contains('menu-open');
        var focusInside = header.contains(document.activeElement);
        header.classList.toggle('is-hidden', !menuOpen && !focusInside && y > lastY && y > vh * 0.6);
      }
      lastY = y;

      if (reduceMotion.matches) return;

      if (gears.length) {
        gears[0].style.transform = 'rotate(' + y * 0.06 + 'deg)';
        if (gears[1]) gears[1].style.transform = 'rotate(' + (-y * 0.06 * 40 / 18) + 'deg)';
      }
      if (heroLogo && y < vh * 1.2) {
        heroLogo.style.transform = 'translateY(' + y * 0.12 + 'px) scale(' + (1 - Math.min(y / vh, 1) * 0.08) + ')';
      }

      if (words.length) {
        var r = wordsEl.getBoundingClientRect();
        var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
        var lit = Math.round(p * words.length);
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
      }

      lines.forEach(function (line) {
        var lr = line.parentNode.getBoundingClientRect();
        var lp = clamp((vh * 0.8 - lr.top) / (lr.height + vh * 0.2), 0, 1);
        line.style.setProperty('--progress', lp.toFixed(3));
      });

      if (stepsGear) stepsGear.style.transform = 'rotate(' + y * 0.08 + 'deg)';
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (!reduceMotion.matches) lines.forEach(function (l) { l.style.setProperty('--progress', '0'); });
    update();
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var btn = $('[data-menu-btn]');
    var menu = $('[data-menu]');
    if (!btn || !menu) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { menu.classList.add('is-open'); });
        var first = $('a', menu);
        if (first) first.focus();
      } else {
        menu.classList.remove('is-open');
        menu.hidden = true;
      }
    }
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    // Keep keyboard focus inside the open menu (menu links + the toggle button).
    document.addEventListener('focusin', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (!menu.contains(e.target) && e.target !== btn && !e.target.closest('[data-header]')) {
        var first = $('a', menu);
        if (first) first.focus();
      }
    });
    window.matchMedia('(min-width: 1180px)').addEventListener('change', function (mq) { if (mq.matches) setOpen(false); });
  }

  /* ---------- Sticky steps ---------- */
  function initSteps() {
    var root = $('[data-steps]');
    if (!root || !('IntersectionObserver' in window)) return;
    var steps = $$('[data-step]', root);
    var panels = $$('[data-panel]', root);
    var meter = $('.sticky-steps__meter span', root);
    function activate(i) {
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
      if (meter) meter.style.transform = 'scaleX(' + (i + 1) / steps.length + ')';
    }
    activate(0);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) activate(parseInt(e.target.getAttribute('data-step'), 10));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Horizontal pinned scroll ---------- */
  function initHScroll() {
    var section = $('[data-hscroll]');
    if (!section) return;
    var track = $('[data-hscroll-track]', section);
    var bar = $('[data-hscroll-bar]', section);
    var wide = window.matchMedia('(min-width: 900px)');
    var distance = 0;

    function measure() {
      var pin = wide.matches && !reduceMotion.matches;
      section.classList.toggle('is-pinned', pin);
      track.style.transform = '';
      if (!pin) {
        section.style.height = '';
        return;
      }
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      section.style.height = window.innerHeight + distance + 'px';
      update();
    }
    function update() {
      if (!section.classList.contains('is-pinned')) return;
      var r = section.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, distance), 0, 1);
      track.style.transform = 'translate3d(' + (-p * distance) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
    }
    window.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', measure);
    wide.addEventListener('change', measure);
    window.addEventListener('load', measure);
    measure();

    // Keyboard users tabbing into a card scroll the page to bring it into view.
    section.addEventListener('focusin', function (e) {
      if (!section.classList.contains('is-pinned')) return;
      var card = e.target.closest('.build-card');
      if (!card) return;
      var idx = $$('.build-card', track).indexOf(card);
      var count = track.children.length;
      var top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + (distance * idx) / Math.max(1, count - 1));
    });
  }

  /* ---------- Dialog helpers ---------- */
  function openDialog(dialog, opener) {
    if (typeof dialog.showModal !== 'function') return false;
    dialog.showModal();
    document.body.classList.add('menu-open');
    dialog.addEventListener('close', function onClose() {
      dialog.removeEventListener('close', onClose);
      document.body.classList.remove('menu-open');
      if (opener) opener.focus();
    });
    if (!dialog.hasAttribute('data-bound')) {
      dialog.setAttribute('data-bound', '');
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    }
    return true;
  }

  /* ---------- Drawings lightbox ---------- */
  function initLightbox() {
    var gallery = $('[data-gallery]');
    var box = $('[data-lightbox]');
    if (!gallery || !box) return;
    var items = $$('[data-gallery-item]', gallery);
    var media = $('[data-lightbox-media]', box);
    var title = $('[data-lightbox-title]', box);
    var count = $('[data-lightbox-count]', box);
    var current = 0;

    function show(i) {
      current = (i + items.length) % items.length;
      var item = items[current];
      var svg = $('svg', item).cloneNode(true);
      $$('[id]', svg).forEach(function (n) {
        var old = n.id;
        n.id = old + '-lb';
        $$('[fill="url(#' + old + ')"]', svg).forEach(function (r) { r.setAttribute('fill', 'url(#' + old + '-lb)'); });
      });
      media.innerHTML = '';
      media.appendChild(svg);
      title.textContent = $('.drawing__title', item).textContent;
      count.textContent = current + 1 + ' / ' + items.length;
    }
    items.forEach(function (item, i) {
      item.addEventListener('click', function () {
        show(i);
        openDialog(box, item);
      });
    });
    $('[data-lightbox-prev]', box).addEventListener('click', function () { show(current - 1); });
    $('[data-lightbox-next]', box).addEventListener('click', function () { show(current + 1); });
    $('[data-lightbox-close]', box).addEventListener('click', function () { box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* ---------- Team roster ---------- */
  function normalize(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function initRoster() {
    var form = $('[data-roster-form]');
    var list = $('[data-roster]');
    if (!form || !list) return;
    var cards = $$('[data-member]', list);
    var status = $('[data-roster-status]');
    var empty = $('[data-roster-empty]');
    var input = form.querySelector('input[name="q"]');
    var debounce;

    function apply() {
      var q = normalize(input.value);
      var group = form.querySelector('input[name="group"]:checked').value;
      var team = form.querySelector('input[name="team"]:checked').value;
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (group === 'all' || card.getAttribute('data-group') === group) &&
          (team === 'all' || (' ' + card.getAttribute('data-teams') + ' ').indexOf(' ' + team + ' ') > -1) &&
          (!q || card.getAttribute('data-search').indexOf(q) > -1);
        var wasHidden = card.hidden;
        card.hidden = !ok;
        if (ok) {
          card.style.setProperty('--i', String(shown % 8));
          shown++;
          if (wasHidden || !reduceMotion.matches) {
            card.classList.remove('is-entering');
            void card.offsetWidth;
            card.classList.add('is-entering');
          }
        }
      });
      var tpl = shown === 1 ? status.getAttribute('data-template-one') : status.getAttribute('data-template-many');
      status.textContent = tpl.replace('{n}', shown);
      empty.hidden = shown !== 0;
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('change', apply);
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(apply, 120);
    });
    $('[data-roster-reset]').addEventListener('click', function () {
      form.reset();
      apply();
      input.focus();
    });

    var dialog = $('[data-member-dialog]');
    if (!dialog) return;
    $('[data-member-close]', dialog).addEventListener('click', function () { dialog.close(); });
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-member-open]');
      if (!btn) return;
      var card = btn.closest('[data-member]');
      var mediaSrc = $('.member__media', card);
      var media = $('[data-md-media]', dialog);
      media.innerHTML = '';
      $$('.member__avatar, .member__photo', mediaSrc).forEach(function (n) { media.appendChild(n.cloneNode(true)); });
      $('[data-md-group]', dialog).textContent = $('.member__group', card).textContent;
      $('[data-md-name]', dialog).textContent = btn.textContent;
      $('[data-md-role]', dialog).textContent = $('.member__role', card).textContent;
      var contrib = $('.member__contrib', card).cloneNode(true);
      var sr = $('.sr-only', contrib);
      if (sr) sr.remove();
      $('[data-md-contrib]', dialog).textContent = contrib.textContent;
      var more = $('[data-md-more]', dialog);
      more.innerHTML = '';
      more.appendChild($('[data-member-more]', card).cloneNode(true));
      openDialog(dialog, btn);
    });
  }

  function init() {
    initReveal();
    initCounters();
    initCountdown();
    initScroll();
    initMenu();
    initSteps();
    initHScroll();
    initLightbox();
    initRoster();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
