/**
 * Northbridge Capital — site behaviour.
 * Header state, mobile menu, scroll reveals and portfolio filter.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* Header: solid after scrolling, hide on scroll down, show on scroll up */
  var header = document.querySelector('.site-header');
  var lastY = window.scrollY;

  function onScroll() {
    var y = window.scrollY;
    if (!header) {
      return;
    }
    header.classList.toggle('is-solid', y > 40);
    var goingDown = y > lastY && y > 400;
    header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('menu-open'));
    lastY = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mobile-menu a').forEach(function (link) {
      link.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* Scroll reveal */
  var revealItems = document.querySelectorAll('.reveal, .reveal-img');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-in');
    });
  }

  /* Portfolio filter */
  var filterButtons = document.querySelectorAll('[data-filter]');
  var rows = document.querySelectorAll('[data-sector]');
  var counter = document.querySelector('[data-count]');

  function applyFilter(sector) {
    var shown = 0;
    rows.forEach(function (row) {
      var match = sector === 'all' || row.getAttribute('data-sector') === sector;
      row.classList.toggle('is-hidden', !match);
      if (match) {
        shown++;
      }
    });
    filterButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-filter') === sector ? 'true' : 'false');
    });
    if (counter) {
      counter.textContent = 'Showing ' + shown + ' of ' + rows.length;
    }
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter'));
    });
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
