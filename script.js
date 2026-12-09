(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Year
  $('#year').textContent = new Date().getFullYear();

  // Theme toggle
  $('#theme-toggle').addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // Mobile nav
  var navToggle = $('.nav__toggle'), navLinks = $('#nav-links');
  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', open);
  });
  $$('#nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { navLinks.classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false'); });
  });

  // Case studies: wrap body content so the grid-rows animation works
  var cases = $$('.case');
  cases.forEach(function (c) {
    var body = $('.case__body', c);
    var inner = document.createElement('div');
    inner.className = 'case__body-inner';
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);
    $('.case__head', c).addEventListener('click', function () { setOpen(c, !c.classList.contains('is-open')); });
  });
  function setOpen(c, open) {
    c.classList.toggle('is-open', open);
    $('.case__head', c).setAttribute('aria-expanded', open);
  }
  $('#expand-all').addEventListener('click', function () { cases.forEach(function (c) { if (!c.hidden) setOpen(c, true); }); });
  $('#collapse-all').addEventListener('click', function () { cases.forEach(function (c) { setOpen(c, false); }); });

  // Open a case when navigated to via #case-...
  function openFromHash() {
    var id = location.hash.slice(1);
    if (id.indexOf('case-') !== 0) return;
    var c = document.getElementById(id);
    if (!c) return;
    if (c.hidden) clearFilter();
    setOpen(c, true);
    c.classList.add('is-flash');
    setTimeout(function () { c.classList.remove('is-flash'); }, 1600);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // Skill filter
  var status = $('#filter-status'), statusName = $('#filter-name');
  var pills = $$('.pill');
  function applyFilter(skill) {
    var any = false;
    cases.forEach(function (c) {
      var skills = (c.getAttribute('data-skills') || '').split(',');
      var match = skills.indexOf(skill) !== -1;
      c.hidden = !match;
      if (match) any = true;
    });
    pills.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-skill') === skill); });
    statusName.textContent = skill + (any ? '' : ' (no matches)');
    status.hidden = false;
    $('#cases').scrollIntoView({ behavior: 'smooth' });
  }
  function clearFilter() {
    cases.forEach(function (c) { c.hidden = false; });
    pills.forEach(function (p) { p.classList.remove('is-active'); });
    status.hidden = true;
  }
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      if (p.classList.contains('is-active')) clearFilter(); else applyFilter(p.getAttribute('data-skill'));
    });
  });
  $('#clear-filter').addEventListener('click', clearFilter);

  // Timeline filter
  var chips = $$('.chip'), tlNodes = $$('.tl > li');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var side = chip.getAttribute('data-side');
      chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
      var lastYear = null, yearHasItems = false;
      tlNodes.forEach(function (n) {
        if (n.classList.contains('tl__year')) {
          if (lastYear) lastYear.hidden = !yearHasItems;
          lastYear = n; yearHasItems = false;
        } else {
          var show = side === 'all' || n.getAttribute('data-side') === side;
          n.hidden = !show;
          if (show) yearHasItems = true;
        }
      });
      if (lastYear) lastYear.hidden = !yearHasItems;
    });
  });

  // Active nav link on scroll
  var navMap = {};
  $$('#nav-links a').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && navMap[e.target.id]) {
          Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove('is-current'); });
          navMap[e.target.id].classList.add('is-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { secObs.observe(s); });

    // Reveal on scroll
    if (!reduced) {
      var revealEls = $$('.stat, .case, .tl__item, .xp__item, .skills__group, .project, .edu > div');
      revealEls.forEach(function (el) { el.classList.add('reveal'); });
      var revObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-visible'); revObs.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(function (el) { revObs.observe(el); });
    }

    // Count-up for stats
    var statObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        statObs.unobserve(e.target);
        if (reduced) return;
        var el = e.target, target = parseFloat(el.getAttribute('data-count'));
        var pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
        var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
        var start = null, dur = 1100;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + (target * eased).toFixed(decimals) + suf;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    $$('.stat__value[data-count]').forEach(function (el) { statObs.observe(el); });
  }
})();
