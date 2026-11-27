/**
 * Bursau Capital — site behaviour.
 * Header state, mobile menu, scroll reveals, hero motion, live office
 * clocks, count-up figures, services accordion and portfolio filter.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll progress bar */
  var progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  /* Header: solid after scrolling, hide on scroll down, show on scroll up */
  var header = document.querySelector('.site-header');
  var heroImg = document.querySelector('.phero__img img, .page-hero__img img');
  var parallaxImgs = document.querySelectorAll('.parallax img');
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    if (header) {
      header.classList.toggle('is-solid', y > 40);
      var goingDown = y > lastY && y > 400;
      header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('menu-open'));
    }

    if (!reduceMotion) {
      if (heroImg && y > 0 && y < window.innerHeight * 1.2) {
        heroImg.style.transform = 'translate3d(0,' + (y * 0.28) + 'px,0) scale(1)';
      }
      parallaxImgs.forEach(function (img) {
        var box = img.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) {
          return;
        }
        var offset = (box.top + box.height / 2 - window.innerHeight / 2) * -0.08;
        img.style.transform = 'translate3d(0,' + offset + 'px,0) scale(1.12)';
      });
    }

    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* Hero headline: reveal word by word */
  var heroTitle = document.querySelector('.hero h1');
  if (heroTitle && !reduceMotion) {
    var words = heroTitle.textContent.trim().split(/\s+/);
    heroTitle.innerHTML = words.map(function (word, i) {
      return '<span class="split-word"><span style="transition-delay:' + (0.15 + i * 0.06) + 's">' + word + '</span></span>';
    }).join(' ');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        heroTitle.classList.add('is-split');
      });
    });
  }

  /* Scroll-lit statement: words light up as the reader scrolls */
  var scrubEls = document.querySelectorAll('.scrub');
  var scrubWords = [];
  var zoomFrames = document.querySelectorAll('.zoom-scrub');
  var goldWords = ['long-term', 'own', 'same', 'standard.'];

  scrubEls.forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (word) {
      var gold = goldWords.indexOf(word) !== -1 ? ' is-gold' : '';
      return '<span class="scrub-word' + gold + '">' + word + '</span>';
    }).join(' ');
    scrubWords.push({ el: el, words: el.querySelectorAll('.scrub-word') });
  });

  function progressOf(el, startRatio, endRatio) {
    var box = el.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh * startRatio;
    var end = vh * endRatio - box.height;
    var p = (start - box.top) / (start - end);
    return Math.max(0, Math.min(1, p));
  }

  function onScrub() {
    scrubWords.forEach(function (item) {
      var p = reduceMotion ? 1 : progressOf(item.el, 0.85, 0.55);
      var lit = Math.round(p * item.words.length);
      item.words.forEach(function (w, i) {
        w.classList.toggle('is-lit', i < lit);
      });
    });
    if (!reduceMotion) {
      zoomFrames.forEach(function (frame) {
        var img = frame.querySelector('img');
        var box = frame.getBoundingClientRect();
        if (!img || box.bottom < 0 || box.top > window.innerHeight) {
          return;
        }
        var p = Math.max(0, Math.min(1, (window.innerHeight - box.top) / (window.innerHeight + box.height * 0.5)));
        img.style.transform = 'scale(' + (1.22 - p * 0.22).toFixed(4) + ')';
      });
    }
  }

  if (scrubWords.length || zoomFrames.length) {
    var scrubTicking = false;
    window.addEventListener('scroll', function () {
      if (!scrubTicking) {
        window.requestAnimationFrame(function () { onScrub(); scrubTicking = false; });
        scrubTicking = true;
      }
    }, { passive: true });
    window.addEventListener('resize', onScrub);
    onScrub();
  }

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

  /* Count-up figures */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-to'));
    var decimals = parseInt(el.getAttribute('data-dec') || '0', 10);
    if (reduceMotion || isNaN(target)) {
      return;
    }
    var start = null;
    var duration = 1800;
    function frame(ts) {
      if (start === null) {
        start = ts;
      }
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) {
        window.requestAnimationFrame(frame);
      }
    }
    el.textContent = (0).toFixed(decimals);
    window.requestAnimationFrame(frame);
  }

  /* Scroll reveal */
  var revealItems = document.querySelectorAll('.reveal, .reveal-img, [data-to]');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        var el = entry.target;
        if (el.hasAttribute('data-to')) {
          countUp(el);
        } else {
          el.classList.add('is-in');
        }
        observer.unobserve(el);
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

  /* Live office clocks */
  var clocks = document.querySelectorAll('[data-tz]');
  function updateClocks() {
    var now = new Date();
    clocks.forEach(function (clock) {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: clock.getAttribute('data-tz'),
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hour12: false
      }).formatToParts(now);
      var get = function (type) {
        var part = parts.find(function (p) { return p.type === type; });
        return part ? part.value : '';
      };
      var hour = parseInt(get('hour'), 10);
      var workdays = (clock.getAttribute('data-week') || 'Sun,Mon,Tue,Wed,Thu').split(',');
      var open = workdays.indexOf(get('weekday')) !== -1 && hour >= 9 && hour < 18;

      var timeEl = clock.querySelector('b');
      var dot = clock.querySelector('.dot');
      var status = clock.querySelector('.status-text');
      if (timeEl) {
        timeEl.textContent = get('hour') + ':' + get('minute');
      }
      if (dot) {
        dot.classList.toggle('is-open', open);
      }
      if (status) {
        status.textContent = open ? 'Office open' : 'Office closed';
      }
    });
  }
  if (clocks.length) {
    updateClocks();
    window.setInterval(updateClocks, 20000);
  }

  /* Services accordion */
  var panels = document.querySelectorAll('.svc');
  function activate(panel) {
    panels.forEach(function (p) {
      p.classList.toggle('is-active', p === panel);
    });
  }
  panels.forEach(function (panel) {
    panel.addEventListener('mouseenter', function () { activate(panel); });
    panel.addEventListener('focusin', function () { activate(panel); });
  });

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

  /* Curtain: intro on first visit to the home page, wipe between pages */
  var curtain = document.querySelector('.curtain');
  if (curtain) {
    var isHome = !!document.querySelector('.hero');
    var seenIntro = false;
    try { seenIntro = sessionStorage.getItem('bursau-intro') === '1'; } catch (e) { seenIntro = true; }

    var lift = function () { root.classList.remove('cur'); };
    if (isHome && !seenIntro && !reduceMotion) {
      curtain.classList.add('is-intro');
      try { sessionStorage.setItem('bursau-intro', '1'); } catch (e) { /* storage unavailable */ }
      window.setTimeout(lift, 1700);
    } else {
      window.setTimeout(lift, 120);
    }

    document.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (!link || reduceMotion || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      var href = link.getAttribute('href') || '';
      if (link.target === '_blank' || href.charAt(0) === '#' || /^(mailto|tel):/.test(href) || link.host !== window.location.host) {
        return;
      }
      if (link.pathname === window.location.pathname && link.hash) {
        return;
      }
      event.preventDefault();
      curtain.classList.remove('is-intro');
      curtain.classList.add('from-below');
      void curtain.offsetHeight;
      curtain.classList.remove('from-below');
      curtain.classList.add('is-closing');
      window.setTimeout(function () { window.location.href = link.href; }, 650);
    });

    window.addEventListener('pageshow', function (event) {
      if (event.persisted) {
        curtain.classList.remove('is-closing');
        lift();
      }
    });
  }

  /* Hero slideshow: Riyadh, Muscat, Singapore */
  var slides = document.querySelectorAll('.hero__slides img');
  if (slides.length > 1) {
    var caption = document.querySelector('[data-hero-caption]');
    var dots = document.querySelectorAll('.hero__dots i');
    var current = 0;
    var markClock = function (city) {
      clocks.forEach(function (c) {
        c.classList.toggle('is-current', (c.getAttribute('data-tz') || '').indexOf(city) !== -1);
      });
    };
    markClock(slides[0].getAttribute('data-city'));
    if (!reduceMotion) {
      window.setInterval(function () {
        slides[current].classList.remove('is-active');
        if (dots[current]) { dots[current].classList.remove('is-active'); }
        current = (current + 1) % slides.length;
        var next = slides[current];
        next.classList.add('is-active');
        if (dots[current]) {
          dots[current].classList.remove('is-active');
          void dots[current].offsetWidth;
          dots[current].classList.add('is-active');
        }
        markClock(next.getAttribute('data-city'));
        if (caption) {
          caption.classList.add('is-swap');
          window.setTimeout(function () {
            caption.textContent = next.getAttribute('data-caption');
            caption.classList.remove('is-swap');
          }, 600);
        }
        var note = document.querySelector('[data-hero-note]');
        if (note && next.getAttribute('data-note')) {
          note.classList.add('is-swap');
          window.setTimeout(function () {
            note.querySelector('span').textContent = next.getAttribute('data-note');
            note.classList.remove('is-swap');
          }, 500);
        }
      }, 6500);
    }
  }

  /* Gold cursor */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    var ring = document.createElement('div');
    ring.className = 'cursor';
    ring.innerHTML = '<span>View</span>';
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    var mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      ring.classList.add('is-on');
      dot.classList.add('is-on');
    });
    document.addEventListener('mouseleave', function () {
      ring.classList.remove('is-on');
      dot.classList.remove('is-on');
    });
    document.addEventListener('mouseover', function (e) {
      var viewTarget = e.target.closest('.svc, .insight, .person, .office-card, .hstep__img, .pcard');
      var linkTarget = e.target.closest('a, button');
      ring.classList.toggle('is-view', !!viewTarget);
      ring.classList.toggle('is-link', !viewTarget && !!linkTarget);
    });
    (function follow() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      window.requestAnimationFrame(follow);
    })();
  }

  /* Pinned horizontal process */
  var hscroll = document.querySelector('.hscroll');
  if (hscroll) {
    var track = hscroll.querySelector('.hscroll__track');
    var bar = hscroll.querySelector('.hscroll__bar i');
    var wide = window.matchMedia('(min-width: 901px)');
    var sizeH = function () {
      if (!wide.matches || reduceMotion) {
        hscroll.style.height = '';
        track.style.transform = '';
        return;
      }
      var distance = track.scrollWidth - window.innerWidth + 80;
      hscroll.style.height = (window.innerHeight + Math.max(distance, 0)) + 'px';
    };
    var moveH = function () {
      if (!wide.matches || reduceMotion) {
        return;
      }
      var box = hscroll.getBoundingClientRect();
      var total = hscroll.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.max(0, Math.min(1, -box.top / total)) : 0;
      var distance = track.scrollWidth - window.innerWidth + 80;
      track.style.transform = 'translate3d(' + (-p * Math.max(distance, 0)) + 'px,0,0)';
      if (bar) {
        bar.style.transform = 'scaleX(' + p + ')';
      }
    };
    sizeH();
    moveH();
    window.addEventListener('resize', function () { sizeH(); moveH(); });
    window.addEventListener('load', function () { sizeH(); moveH(); });
    window.addEventListener('scroll', function () { window.requestAnimationFrame(moveH); }, { passive: true });
  }

  /* Portfolio reel: buttons and drag to scroll */
  var reel = document.querySelector('.reel');
  if (reel) {
    var step = function () {
      var card = reel.querySelector('.pcard');
      return card ? card.getBoundingClientRect().width + 24 : 400;
    };
    document.querySelectorAll('[data-reel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        reel.scrollBy({ left: btn.getAttribute('data-reel') === 'next' ? step() : -step(), behavior: 'smooth' });
      });
    });
    var down = false, startX = 0, startLeft = 0, moved = false;
    reel.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') {
        return;
      }
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = reel.scrollLeft;
      reel.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) {
        return;
      }
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) {
        moved = true;
      }
      reel.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (down) {
        down = false;
        reel.classList.remove('is-dragging');
      }
    });
    reel.addEventListener('click', function (e) {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    }, true);
    reel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { reel.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { reel.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });
  }

  /* Floating "Speak to an adviser" button */
  if (!/contact(\.html)?$/.test(window.location.pathname)) {
    var floatCta = document.createElement('a');
    floatCta.className = 'float-cta';
    floatCta.href = 'contact.html';
    floatCta.innerHTML = '<i aria-hidden="true"></i>Speak to an adviser';
    document.body.appendChild(floatCta);
    var footerEl = document.querySelector('.site-footer');
    var finaleEl = document.querySelector('.finale');
    var toggleFloat = function () {
      var past = window.scrollY > window.innerHeight * 0.9;
      var nearEnd = false;
      [footerEl, finaleEl].forEach(function (el) {
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.85) {
          nearEnd = true;
        }
      });
      floatCta.classList.toggle('is-on', past && !nearEnd);
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(toggleFloat); }, { passive: true });
    toggleFloat();
  }

  /* Cursor spotlight: the light follows the pointer, and drifts on its own on touch screens */
  document.querySelectorAll('.spot').forEach(function (spot) {
    if (reduceMotion) {
      return;
    }
    var tx = spot.clientWidth * 0.38, ty = spot.clientHeight * 0.52;
    var cx = tx, cy = ty;
    var pointerInside = false;
    var t0 = performance.now();
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    spot.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') {
        return;
      }
      var box = spot.getBoundingClientRect();
      tx = e.clientX - box.left;
      ty = e.clientY - box.top;
      pointerInside = true;
      spot.classList.add('is-active');
    });
    spot.addEventListener('pointerleave', function () { pointerInside = false; });
    spot.addEventListener('mouseenter', function () {
      document.querySelectorAll('.cursor, .cursor-dot').forEach(function (c) { c.classList.add('is-spot'); });
    });
    spot.addEventListener('mouseleave', function () {
      document.querySelectorAll('.cursor, .cursor-dot').forEach(function (c) { c.classList.remove('is-spot'); });
    });

    (function loop(now) {
      var box = spot.getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight) {
        if (!pointerInside) {
          var t = (now - t0) / 1000;
          var w = spot.clientWidth, h = spot.clientHeight;
          tx = w * (fine ? 0.38 : 0.5) + Math.sin(t * 0.45) * w * (fine ? 0.12 : 0.25);
          ty = h * 0.45 + Math.cos(t * 0.6) * h * 0.12;
        }
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        spot.style.setProperty('--x', cx.toFixed(1) + 'px');
        spot.style.setProperty('--y', cy.toFixed(1) + 'px');
      }
      window.requestAnimationFrame(loop);
    })(t0);
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
