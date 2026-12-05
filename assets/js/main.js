// SFNexTech site script: menu, header shadow, reveal-on-scroll, contact form.
(function () {
  'use strict';

  // ---- Settings you may change -------------------------------------------
  var CONFIG = {
    // Where enquiries go and the address shown on the site.
    email: 'hello@sfnextech.com',
    // Free form service (https://web3forms.com): paste the access key it emails you.
    // While empty, the form opens the visitor's email app with the message filled in.
    web3formsAccessKey: ''
  };
  // -------------------------------------------------------------------------

  document.querySelectorAll('[data-email]').forEach(function (a) {
    a.href = 'mailto:' + CONFIG.email;
    a.textContent = CONFIG.email;
  });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    var setOpen = function (open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    };
    toggle.addEventListener('click', function () { setOpen(!links.classList.contains('open')); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  // Header border once scrolled
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // "Get launch updates" pre-selects the Paisa Coach option
  document.querySelectorAll('[data-interest]').forEach(function (a) {
    a.addEventListener('click', function () {
      var select = document.getElementById('f-service');
      if (select) select.value = a.getAttribute('data-interest');
    });
  });

  // Contact form
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var submitBtn = form.querySelector('button[type="submit"]');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Enter your name.'; },
    email: function (v) { return emailRe.test(v.trim()) ? '' : 'Enter a valid email address.'; },
    phone: function (v) { return !v.trim() || /^[+0-9 ()-]{7,20}$/.test(v.trim()) ? '' : 'Enter a valid phone number, or leave it empty.'; },
    service: function (v) { return v ? '' : 'Choose what you need.'; },
    message: function (v) { return v.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters).'; },
    consent: function (_, el) { return el.checked ? '' : 'Tick this box so we can reply to you.'; }
  };

  function check(name) {
    var el = form.elements[name];
    var msg = rules[name](el.value, el);
    var err = document.getElementById('e-' + name);
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) el.setAttribute('aria-describedby', 'e-' + name); else el.removeAttribute('aria-describedby');
    return !msg;
  }
  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid') === 'true') check(name);
    });
  });

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      if (!check(name) && !firstBad) firstBad = form.elements[name];
    });
    if (firstBad) { firstBad.focus(); setStatus('Please fix the highlighted fields.', 'err'); return; }
    if (form.elements.website.value) return; // bot trap

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      company: form.elements.company.value.trim(),
      service: form.elements.service.value,
      budget: form.elements.budget.value || 'Not sure yet',
      message: form.elements.message.value.trim()
    };

    if (!CONFIG.web3formsAccessKey) {
      var body = [
        'Name: ' + data.name,
        'Email: ' + data.email,
        data.phone ? 'Phone: ' + data.phone : '',
        data.company ? 'Company: ' + data.company : '',
        'Need: ' + data.service,
        'Budget: ' + data.budget,
        '',
        data.message
      ].filter(function (l, i) { return l !== '' || i === 6; }).join('\n');
      window.location.href = 'mailto:' + CONFIG.email +
        '?subject=' + encodeURIComponent('New enquiry: ' + data.service) +
        '&body=' + encodeURIComponent(body);
      setStatus('Your email app should open with your message. Press send there to reach us.', 'ok');
      return;
    }

    submitBtn.disabled = true;
    setStatus('Sending…', '');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({
        access_key: CONFIG.web3formsAccessKey,
        subject: 'New enquiry from sfnextech.com: ' + data.service,
        from_name: 'SFNexTech website',
        replyto: data.email,
        botcheck: ''
      }, data))
    })
      .then(function (res) { return res.json().then(function (j) { return { ok: res.ok && j.success, j: j }; }); })
      .then(function (r) {
        if (!r.ok) throw new Error('failed');
        form.reset();
        setStatus("Thanks! We've got your message and will reply within 2 working days.", 'ok');
      })
      .catch(function () {
        setStatus("Couldn't send right now. Email us at " + CONFIG.email + ' instead.', 'err');
      })
      .then(function () { submitBtn.disabled = false; });
  });
})();
