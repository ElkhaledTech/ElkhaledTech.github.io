/* الخالد تك — سكربت الموقع */
(function () {
  'use strict';

  /* الوضع الليلي / النهاري */
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('ek-theme');
    if (saved) root.dataset.theme = saved;
  } catch (e) {}
  var toggle = document.getElementById('themeBtn');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try { localStorage.setItem('ek-theme', next); } catch (e) {}
      var m = document.querySelector('meta[name=theme-color]');
      if (m) m.setAttribute('content', next === 'light' ? '#f5f8fd' : '#070b14');
    });
  }

  /* قائمة الموبايل */
  var burger = document.getElementById('burgerBtn');
  var mnav = document.getElementById('mobileNav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', mnav.classList.contains('open') ? 'true' : 'false');
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') mnav.classList.remove('open');
    });
  }

  /* ظهور تدريجي للعناصر */
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('on'); });
  }

  /* معرض الصور */
  var shots = Array.prototype.slice.call(document.querySelectorAll('[data-shot]'));
  var lb = document.getElementById('lightbox');
  if (shots.length && lb) {
    var img = lb.querySelector('img');
    var lbl = lb.querySelector('.lbl');
    var idx = 0;
    function show(i) {
      idx = (i + shots.length) % shots.length;
      var el = shots[idx];
      img.src = el.getAttribute('data-shot');
      img.alt = el.getAttribute('data-caption') || '';
      if (lbl) lbl.textContent = el.getAttribute('data-caption') || '';
    }
    function open(i) { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    shots.forEach(function (el, i) {
      el.addEventListener('click', function () { open(i); });
    });
    lb.querySelector('.close').addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    var prev = lb.querySelector('.prev'), next = lb.querySelector('.next');
    if (prev) prev.addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
    if (next) next.addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx + 1);
      if (e.key === 'ArrowRight') show(idx - 1);
    });
  }

  /* سنة الحقوق */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
