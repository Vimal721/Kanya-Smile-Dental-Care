/* Kanya Smile Dental Care - interactions */
(function () {
  'use strict';

  /* Mobile menu */
  var menuBtn = document.querySelector('.menu-btn');
  var navList = document.querySelector('.nav-list');
  if (menuBtn && navList) {
    menuBtn.addEventListener('click', function () {
      var open = navList.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* Manual sliders (no auto-slide) */
  document.querySelectorAll('.slider').forEach(function (slider) {
    var track = slider.querySelector('.slides');
    var count = track.children.length;
    var dotsBox = slider.querySelector('.dots');
    var index = 0, startX = null;
    var dots = [];
    for (var i = 0; i < count; i++) {
      (function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show image ' + (n + 1));
        b.addEventListener('click', function () { go(n); });
        dotsBox.appendChild(b);
        dots.push(b);
      })(i);
    }
    function go(n) {
      index = (n + count) % count;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      dots.forEach(function (d, k) { d.classList.toggle('on', k === index); });
    }
    slider.querySelector('.prev').addEventListener('click', function () { go(index - 1); });
    slider.querySelector('.next').addEventListener('click', function () { go(index + 1); });
    slider.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 40) go(diff < 0 ? index + 1 : index - 1);
      startX = null;
    });
    go(0);
  });

  /* Hero background slideshow */
  var hero = document.querySelector('.hero');
  if (hero) {
    var hs = hero.querySelectorAll('.hero-slide'), hd = hero.querySelector('.hero-dots'), hi = 0, timer = null, hb = [];
    var showHero = function (n) {
      hi = (n + hs.length) % hs.length;
      hs.forEach(function (s, k) { s.classList.toggle('on', k === hi); });
      hb.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
    };
    hs.forEach(function (s, k) {
      var d = document.createElement('button');
      d.type = 'button'; d.setAttribute('aria-label', 'Show slide ' + (k + 1));
      d.addEventListener('click', function () { showHero(k); start(); });
      hd.appendChild(d); hb.push(d);
    });
    var start = function () {
      clearInterval(timer);
      timer = setInterval(function () { showHero(hi + 1); }, 5000);
    };
    showHero(0); start();
  }

  /* Press effect: image scales slightly when a card is tapped */
  document.querySelectorAll('.card, .doc-card').forEach(function (el) {
    var t;
    el.addEventListener('pointerdown', function () { clearTimeout(t); el.classList.add('tap'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      el.addEventListener(ev, function () { clearTimeout(t); t = setTimeout(function () { el.classList.remove('tap'); }, 700); });
    });
  });

  /* Testimonials slider (manual, swipe or arrows) */
  document.querySelectorAll('.tslider').forEach(function (box) {
    var track = box.querySelector('.t-track');
    var dotsBox = box.querySelector('.t-dots');
    var dots = [];
    function pages() { return Math.max(1, Math.round(track.scrollWidth / track.clientWidth)); }
    function build() {
      dotsBox.innerHTML = ''; dots = [];
      for (var i = 0; i < pages(); i++) {
        (function (n) {
          var b = document.createElement('button');
          b.type = 'button'; b.setAttribute('aria-label', 'Go to page ' + (n + 1));
          b.addEventListener('click', function () { track.scrollTo({ left: n * track.clientWidth, behavior: 'smooth' }); });
          dotsBox.appendChild(b); dots.push(b);
        })(i);
      }
      mark();
    }
    function mark() {
      var cur = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); });
    }
    box.querySelectorAll('.t-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        track.scrollBy({ left: Number(btn.dataset.t) * track.clientWidth, behavior: 'smooth' });
      });
    });
    track.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', build);
    build();
  });

  /* Doctor popup (custom modal) */
  var modal = document.getElementById('doctor-modal');
  if (modal) {
    /* put photo + text inside one scrolling area so the scrollbar stays inside the rounded popup */
    var box = modal.querySelector('.modal-box');
    var scroller = box.querySelector('.modal-scroll');
    if (!scroller) {
      scroller = document.createElement('div');
      scroller.className = 'modal-scroll';
      Array.prototype.slice.call(box.children).forEach(function (ch) {
        if (!ch.classList.contains('modal-close')) scroller.appendChild(ch);
      });
      box.appendChild(scroller);
    }
    var lastFocus = null;
    var set = function (id, v) { document.getElementById(id).textContent = v; };
    var close = function () {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    document.querySelectorAll('[data-doctor]').forEach(function (card) {
      card.addEventListener('click', function () {
        lastFocus = card;
        var im = document.getElementById('dm-img');
        im.src = card.dataset.img; im.alt = card.dataset.name;
        set('dm-name', card.dataset.name);
        set('dm-cred', card.dataset.cred);
        set('dm-role', card.dataset.role);
        set('dm-bio', card.dataset.bio);
        set('dm-years', card.dataset.years);
        var fb = document.getElementById('dm-focus');
        fb.innerHTML = '';
        card.dataset.focus.split('|').forEach(function (t) {
          var s = document.createElement('span'); s.textContent = t; fb.appendChild(s);
        });
        modal.classList.add('open');
        scroller.scrollTop = 0;
        document.body.style.overflow = 'hidden';
        modal.querySelector('.modal-close').focus();
      });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.querySelector('.modal-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }

  /* Booking form */
  var form = document.getElementById('book-form');
  if (form) {
    var dateInput = form.querySelector('[name="date"]');
    var today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    var rules = {
      name: function (v) { return v.trim().length >= 3 ? '' : 'Please enter your full name.'; },
      phone: function (v) { return /^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s|-/g, '')) ? '' : 'Enter a valid 10-digit mobile number.'; },
      email: function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.'; },
      service: function (v) { return v ? '' : 'Please choose a service.'; },
      date: function (v) { return v && v >= today ? '' : 'Choose today or a future date.'; }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      Object.keys(rules).forEach(function (k) {
        var f = form.elements[k];
        var msg = rules[k](f.value);
        f.parentNode.querySelector('.err').textContent = msg;
        if (msg) ok = false;
      });
      if (!ok) return;
      var d = {};
      ['name', 'phone', 'email', 'service', 'date', 'time', 'message'].forEach(function (k) { d[k] = form.elements[k].value; });
      var body = 'Name: ' + d.name + '\nPhone: ' + d.phone + '\nEmail: ' + d.email + '\nService: ' + d.service +
        '\nDate: ' + d.date + '\nTime: ' + d.time + '\nMessage: ' + d.message;
      var link = 'mailto:hello@kanyasmile.in?subject=' + encodeURIComponent('Consultation request - ' + d.name) +
        '&body=' + encodeURIComponent(body);
      var box = document.getElementById('form-success');
      box.innerHTML = '<strong>Thank you, ' + d.name.replace(/</g, '&lt;') + '.</strong> Your request is ready. ' +
        '<a href="' + link + '">Send it by email</a> to confirm, or call us on +91 98765 43210.';
      box.classList.add('show');
      box.focus();
      window.location.href = link;
    });
  }

  /* Footer year */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();