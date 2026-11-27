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

  /* Smooth, weighted scrolling with the mouse wheel (desktop only) */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.classList.add('smooth-scroll');
    var sTarget = window.scrollY, sCurrent = window.scrollY, sRunning = false;
    var maxScroll = function () { return document.documentElement.scrollHeight - window.innerHeight; };
    var sLoop = function () {
      sCurrent += (sTarget - sCurrent) * 0.1;
      if (Math.abs(sTarget - sCurrent) < 0.5) {
        sCurrent = sTarget;
        sRunning = false;
      }
      window.scrollTo(0, sCurrent);
      if (sRunning) {
        window.requestAnimationFrame(sLoop);
      }
    };
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.body.classList.contains('menu-open') || e.target.closest('textarea, select, .reel')) {
        return;
      }
      e.preventDefault();
      if (!sRunning) {
        sCurrent = window.scrollY;
        sTarget = window.scrollY;
      }
      sTarget = Math.max(0, Math.min(maxScroll(), sTarget + e.deltaY * (e.deltaMode === 1 ? 40 : 1)));
      if (!sRunning) {
        sRunning = true;
        window.requestAnimationFrame(sLoop);
      }
    }, { passive: false });
  }

  /* Headings rise word by word as they enter */
  document.querySelectorAll('.h-section, .phero__title, .reel__head h2, .corridor__text h2, .hscroll__head h2, .approach__text h2, .finale__title span, .pause__by, .spot__txt h2').forEach(function (el) {
    if (reduceMotion || el.classList.contains('scrub') || el.querySelector('.split-word')) {
      return;
    }
    var html = el.innerHTML.trim();
    if (/<(?!\/?(em|br)\b)[a-z]/i.test(html)) {
      return;
    }
    var i = 0;
    el.innerHTML = html.replace(/(<br\s*\/?>)|(<em>|<\/em>)|([^\s<]+)/g, function (m, br, em, word) {
      if (br || em) {
        return m;
      }
      var d = (0.04 * i++).toFixed(2);
      return '<span class="split-word"><span style="transition-delay:' + d + 's">' + word + '</span></span>';
    });
    el.classList.add('split-on');
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
    }
  });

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

  /* Kinetic type: each line slides sideways at its own speed */
  var kLines = document.querySelectorAll('[data-kinetic]');
  if (kLines.length && !reduceMotion) {
    var kSection = kLines[0].closest('.kinetic');
    var moveK = function () {
      var box = kSection.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) {
        return;
      }
      var p = (window.innerHeight - box.top) / (window.innerHeight + box.height) - 0.5;
      kLines.forEach(function (line) {
        var speed = parseFloat(line.getAttribute('data-kinetic'));
        line.style.transform = 'translate3d(' + (p * speed * window.innerWidth).toFixed(1) + 'px,0,0)';
      });
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(moveK); }, { passive: true });
    moveK();
  }

  /* Interactive dotted globe: Riyadh, Muscat, Singapore and portfolio cities */
  document.querySelectorAll('[data-globe]').forEach(function (wrap) {
    var canvas = wrap.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = 0;
    var resize = function () {
      size = wrap.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    var toVec = function (lat, lon) {
      var la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
      return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    };
    var dots = [];
    var N = 1400, golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      dots.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    var cities = [
      { n: 'Riyadh', lat: 24.7, lon: 46.7, office: true },
      { n: 'Muscat', lat: 23.6, lon: 58.4, office: true },
      { n: 'Singapore', lat: 1.35, lon: 103.8, office: true },
      { n: 'Jeddah', lat: 21.5, lon: 39.2 }, { n: 'Dammam', lat: 26.4, lon: 50.1 },
      { n: 'Dubai', lat: 25.2, lon: 55.3 }, { n: 'Sohar', lat: 24.3, lon: 56.7 },
      { n: 'Kuala Lumpur', lat: 3.1, lon: 101.7 }
    ];
    cities.forEach(function (c) { c.v = toVec(c.lat, c.lon); });
    var routes = [[0, 2], [1, 7], [0, 1], [0, 3], [0, 4], [5, 2]];
    var arcPts = routes.map(function (rt) {
      var a = cities[rt[0]].v, b = cities[rt[1]].v, pts = [];
      var dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      var om = Math.acos(Math.max(-1, Math.min(1, dot)));
      for (var k = 0; k <= 48; k++) {
        var t = k / 48, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
        var lift = 1 + 0.32 * om * Math.sin(Math.PI * t) / 1.2;
        pts.push([(a[0] * s1 + b[0] * s2) * lift, (a[1] * s1 + b[1] * s2) * lift, (a[2] * s1 + b[2] * s2) * lift]);
      }
      return pts;
    });

    var rotY = -75 * Math.PI / 180, tilt = 0.32, vel = 0;
    var dragging = false, lastX = 0, lastMove = 0;
    wrap.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; vel = 0;
      wrap.classList.add('is-dragging');
      wrap.setPointerCapture(e.pointerId);
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!dragging) { return; }
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      rotY += dx * 0.006;
      vel = dx * 0.006;
      lastMove = performance.now();
    });
    var endDrag = function () { dragging = false; wrap.classList.remove('is-dragging'); };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);

    var project = function (v, R, c) {
      var x = v[0] * Math.cos(rotY) + v[2] * Math.sin(rotY);
      var z = -v[0] * Math.sin(rotY) + v[2] * Math.cos(rotY);
      var y = v[1] * Math.cos(tilt) - z * Math.sin(tilt);
      var z2 = v[1] * Math.sin(tilt) + z * Math.cos(tilt);
      return [c + x * R, c - y * R, z2];
    };

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(wrap);
    }

    var draw = function (now) {
      if (visible && size) {
        if (!dragging) {
          vel *= 0.95;
          rotY += vel + (reduceMotion || now - lastMove < 2500 ? 0 : 0.0016);
        }
        var W = size * dpr, c = W / 2, R = W * 0.42;
        ctx.clearRect(0, 0, W, W);
        var g = ctx.createRadialGradient(c - R * 0.3, c - R * 0.35, R * 0.1, c, c, R);
        g.addColorStop(0, '#1b2a44'); g.addColorStop(0.65, '#0d1626'); g.addColorStop(1, '#070b13');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(209,176,122,.35)'; ctx.lineWidth = 1 * dpr; ctx.stroke();

        dots.forEach(function (d) {
          var p = project(d, R, c);
          if (p[2] < 0) { return; }
          ctx.fillStyle = 'rgba(190,205,225,' + (0.12 + p[2] * 0.4).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(p[0], p[1], (0.6 + p[2] * 0.9) * dpr, 0, Math.PI * 2); ctx.fill();
        });

        var phase = (now / 1400) % 1;
        arcPts.forEach(function (pts, idx) {
          ctx.lineWidth = (idx < 2 ? 2 : 1.3) * dpr;
          for (var k = 1; k < pts.length; k++) {
            var p1 = project(pts[k - 1], R, c), p2 = project(pts[k], R, c);
            if (p1[2] < -0.05 || p2[2] < -0.05) { continue; }
            var t = k / pts.length;
            var glow = Math.max(0, 1 - Math.abs(((t - phase + 1) % 1) - 0.5) * 6);
            ctx.strokeStyle = 'rgba(232,206,152,' + (0.35 + glow * 0.65).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
          }
        });

        cities.forEach(function (ct) {
          var p = project(ct.v, R, c);
          if (p[2] < 0) { return; }
          var pulse = 1 + 0.25 * Math.sin(now / 400 + ct.lat);
          ctx.fillStyle = 'rgba(209,176,122,' + (ct.office ? 0.25 : 0.15) + ')';
          ctx.beginPath(); ctx.arc(p[0], p[1], (ct.office ? 14 : 7) * pulse * dpr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = ct.office ? '#fff' : '#d1b07a';
          ctx.beginPath(); ctx.arc(p[0], p[1], (ct.office ? 4.5 : 2.6) * dpr, 0, Math.PI * 2); ctx.fill();
          if (ct.office) {
            ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, p[2] * 1.6).toFixed(2) + ')';
            ctx.font = (14 * dpr) + 'px "HarmonyOS Sans", sans-serif';
            ctx.fillText(ct.n, p[0] + 12 * dpr, p[1] - 10 * dpr);
          }
        });
      }
      window.requestAnimationFrame(draw);
    };
    window.requestAnimationFrame(draw);
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
