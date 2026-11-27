(function () {
  'use strict';

  var WHATSAPP_NUMBER = '919414032933';

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header shadow
  var header = document.getElementById('header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Active nav link on scroll
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });

    // Reveal on scroll
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
  }

  // Hero: this month's compliance dates (computed from today's date)
  var deadlines = [
    { day: 7, title: 'TDS / TCS Payment', note: 'For previous month' },
    { day: 11, title: 'GSTR-1', note: 'Monthly filers' },
    { day: 20, title: 'GSTR-3B', note: 'Monthly filers' }
  ];
  var list = document.getElementById('heroDeadlines');
  if (list) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var DAY = 24 * 60 * 60 * 1000;

    // Next occurrence of each due date (rolls to next month once passed)
    var upcoming = deadlines.map(function (d) {
      var due = new Date(today.getFullYear(), today.getMonth(), d.day);
      if (due < today) due = new Date(today.getFullYear(), today.getMonth() + 1, d.day);
      return { title: d.title, note: d.note, due: due, diff: Math.round((due - today) / DAY) };
    }).sort(function (a, b) { return a.diff - b.diff; });

    upcoming.forEach(function (d) {
      var diff = d.diff;
      var status = diff <= 5 ? 'soon' : 'upcoming';
      var label = diff === 0 ? 'Today' : 'In ' + diff + ' day' + (diff === 1 ? '' : 's');
      var month = d.due.toLocaleString('en-IN', { month: 'short' });

      var li = document.createElement('li');
      li.innerHTML =
        '<div class="dl-date"><b>' + d.due.getDate() + '</b><small>' + month + '</small></div>' +
        '<div class="dl-info"><strong>' + d.title + '</strong><span>' + d.note + '</span></div>' +
        '<span class="dl-status ' + status + '">' + label + '</span>';
      list.appendChild(li);
    });
  }

  // Gallery lightbox
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lastFocus = null;
  function openLightbox(src, caption) {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCap.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.g-item[data-full]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightbox(btn.getAttribute('data-full'), btn.getAttribute('data-caption'));
    });
  });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

  // Office map switcher
  var MAPS = {
    jodhpur: 'https://www.google.com/maps?q=P+Singhvi+%26+Associates,+D-166,+Sector+D,+Shastri+Nagar,+Jodhpur+342003&output=embed',
    ahmedabad: 'https://www.google.com/maps?q=University+Plaza,+Vijay+Char+Rasta,+Navrangpura,+Ahmedabad+380009&output=embed'
  };
  var mapFrame = document.getElementById('officeMap');
  var mapBtns = document.querySelectorAll('.map-btn');
  mapBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-map');
      if (!MAPS[key]) return;
      mapFrame.src = MAPS[key];
      mapBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      mapFrame.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // Contact form -> WhatsApp (routed to the chosen office)
  var OFFICE_WHATSAPP = { jodhpur: '919414032933', ahmedabad: '919327355933' };
  var form = document.getElementById('contactForm');
  var errorEl = document.getElementById('formError');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var service = form.service.value;
    var message = form.message.value.trim();

    if (!name || !phone) {
      errorEl.textContent = 'Please enter your name and phone number.';
      return;
    }
    if (!/^[0-9+\s-]{10,15}$/.test(phone)) {
      errorEl.textContent = 'Please enter a valid phone number.';
      return;
    }
    errorEl.textContent = '';

    var office = form.office.value;
    var number = OFFICE_WHATSAPP[office] || WHATSAPP_NUMBER;
    var text = 'Hello P Singhvi & Associates,\n\n' +
      'Name: ' + name + '\n' +
      'Phone: ' + phone + '\n' +
      'Office: ' + form.office.options[form.office.selectedIndex].text + '\n' +
      'Service: ' + service +
      (message ? '\nMessage: ' + message : '');

    window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    form.reset();
  });
})();
