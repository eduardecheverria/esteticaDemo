'use strict';

/* ── Mobile menu ──────────────────────────────── */
(function () {
  const btn   = document.getElementById('hamburgerBtn');
  const links = document.getElementById('navLinks');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });

  links.querySelectorAll('.nav__link').forEach(a =>
    a.addEventListener('click', () => {
      links.classList.remove('is-open');
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    })
  );

  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('is-open');
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ── Active nav link on scroll ────────────────── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link');
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 68;

  function update() {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - navH - 24) current = s.id;
    });
    navLinks.forEach(a => {
      a.removeAttribute('aria-current');
      if (a.getAttribute('href') === `#${current}`) a.setAttribute('aria-current', 'page');
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Smooth scroll ────────────────────────────── */
(function () {
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 68;

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
      history.pushState(null, '', id);
    });
  });
})();

/* ── Cart toast ───────────────────────────────── */
(function () {
  const toast   = document.getElementById('cartToast');
  const toastMsg = document.getElementById('cartToastMsg');
  if (!toast) return;

  let timer;

  document.querySelectorAll('.btn--cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const name = card?.querySelector('.product-card__name')?.textContent ?? 'Producto';

      toastMsg.textContent = `"${name}" agregado al carrito`;
      toast.hidden = false;

      requestAnimationFrame(() => toast.classList.add('is-visible'));

      clearTimeout(timer);
      timer = setTimeout(() => {
        toast.classList.remove('is-visible');
        toast.addEventListener('transitionend', () => { toast.hidden = true; }, { once: true });
      }, 2800);
    });
  });
})();

/* ── Booking form validation ──────────────────── */
(function () {
  const form    = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');
  const reset   = document.getElementById('bookingReset');
  if (!form) return;

  const required = ['bkName', 'bkPhone', 'bkService', 'bkDate'];

  const msgs = {
    bkName:    'Por favor escribe tu nombre (mín. 3 caracteres).',
    bkPhone:   'Ingresa un número de teléfono válido (mín. 8 dígitos).',
    bkService: 'Selecciona el servicio que deseas.',
    bkDate:    'Elige una fecha válida (no en el pasado).',
  };

  /* Min date = today */
  const dateInput = document.getElementById('bkDate');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  function validate(id) {
    const el = document.getElementById(id);
    const v  = el?.value.trim() ?? '';

    if (id === 'bkName'    && v.length < 3)          return msgs.bkName;
    if (id === 'bkPhone'   && v.replace(/\D/g,'').length < 8) return msgs.bkPhone;
    if (id === 'bkService' && !v)                     return msgs.bkService;
    if (id === 'bkDate') {
      if (!v) return msgs.bkDate;
      const chosen = new Date(v + 'T00:00:00');
      const today  = new Date(); today.setHours(0,0,0,0);
      if (chosen < today) return msgs.bkDate;
    }
    return null;
  }

  function setErr(id, msg) {
    const el  = document.getElementById(id);
    const err = document.getElementById(`${id}-err`);
    if (!el || !err) return;
    if (msg) {
      el.classList.add('is-error');
      el.setAttribute('aria-invalid', 'true');
      err.textContent = msg;
    } else {
      el.classList.remove('is-error');
      el.removeAttribute('aria-invalid');
      err.textContent = '';
    }
  }

  /* Live validation */
  required.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => setErr(id, validate(id)));
    el.addEventListener('input', () => {
      if (el.classList.contains('is-error')) setErr(id, validate(id));
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;

    required.forEach(id => {
      const err = validate(id);
      setErr(id, err);
      if (err) ok = false;
    });

    if (!ok) {
      form.querySelector('.is-error')?.focus();
      return;
    }

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  reset?.addEventListener('click', () => {
    form.reset();
    required.forEach(id => setErr(id, null));
    success.hidden = true;
    form.hidden = false;
    form.querySelector('input')?.focus();
  });
})();
