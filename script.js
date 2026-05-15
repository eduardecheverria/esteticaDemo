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

/* ── Cart ─────────────────────────────────────── */
(function () {
  /* --- State --- */
  const cart = []; // [{ id, name, price, color, icon, qty }]

  /* --- DOM refs --- */
  const cartBtn      = document.getElementById('cartBtn');
  const cartBadge    = document.getElementById('cartBadge');
  const cartDrawer   = document.getElementById('cartDrawer');
  const cartOverlay  = document.getElementById('cartOverlay');
  const cartClose    = document.getElementById('cartClose');
  const cartItems    = document.getElementById('cartItems');
  const cartEmpty    = document.getElementById('cartEmpty');
  const cartFooter   = document.getElementById('cartFooter');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const cartTotal    = document.getElementById('cartTotal');
  const cartClear    = document.getElementById('cartClear');
  const cartCheckout = document.getElementById('cartCheckout');
  const cartGoShop   = document.getElementById('cartGoShop');
  const cartToast    = document.getElementById('cartToast');
  const cartToastMsg = document.getElementById('cartToastMsg');

  /* --- Open / close drawer --- */
  function openCart() {
    cartDrawer.classList.add('is-open');
    cartOverlay.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartOverlay.setAttribute('aria-hidden', 'false');
    cartClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('is-open');
    cartOverlay.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    cartBtn.focus();
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cartDrawer.classList.contains('is-open')) closeCart();
  });

  /* Close cart and scroll to productos */
  cartGoShop?.addEventListener('click', () => closeCart());

  /* --- Badge update --- */
  function updateBadge() {
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    cartBadge.textContent = total;
    cartBtn.setAttribute('aria-label', `Ver carrito (${total} producto${total !== 1 ? 's' : ''})`);
    if (total > 0) {
      cartBadge.classList.add('is-visible');
    } else {
      cartBadge.classList.remove('is-visible');
    }
  }

  /* --- Totals --- */
  function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartSubtotal.textContent = `$${subtotal.toLocaleString('es-MX')}`;
    cartTotal.textContent    = `$${subtotal.toLocaleString('es-MX')}`;
  }

  /* --- Render cart items --- */
  function render() {
    cartItems.innerHTML = '';

    if (cart.length === 0) {
      cartEmpty.hidden  = false;
      cartFooter.hidden = true;
      return;
    }

    cartEmpty.hidden  = true;
    cartFooter.hidden = false;

    cart.forEach(item => {
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.dataset.id = item.id;
      li.innerHTML = `
        <div class="cart-item__thumb product-card__img--${item.color}" aria-hidden="true">
          <i class="ti ${item.icon}"></i>
        </div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">$${item.price.toLocaleString('es-MX')}</p>
        </div>
        <div class="cart-item__controls">
          <button class="cart-item__qty-btn" data-action="dec" aria-label="Quitar uno de ${item.name}">−</button>
          <span class="cart-item__qty" aria-label="Cantidad: ${item.qty}">${item.qty}</span>
          <button class="cart-item__qty-btn" data-action="inc" aria-label="Agregar uno más de ${item.name}">+</button>
          <button class="cart-item__remove" data-action="remove" aria-label="Eliminar ${item.name} del carrito">
            <i class="ti ti-trash" aria-hidden="true"></i>
          </button>
        </div>
      `;
      cartItems.appendChild(li);
    });

    updateTotals();
  }

  /* --- Cart item controls (event delegation) --- */
  cartItems.addEventListener('click', e => {
    const btn    = e.target.closest('[data-action]');
    if (!btn) return;
    const li     = btn.closest('.cart-item');
    const id     = li?.dataset.id;
    const idx    = cart.findIndex(i => i.id === id);
    if (idx === -1) return;

    const action = btn.dataset.action;

    if (action === 'inc') {
      cart[idx].qty++;
    } else if (action === 'dec') {
      cart[idx].qty--;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    } else if (action === 'remove') {
      cart.splice(idx, 1);
    }

    render();
    updateBadge();
  });

  /* --- Clear cart --- */
  cartClear?.addEventListener('click', () => {
    cart.length = 0;
    render();
    updateBadge();
  });

  /* --- Checkout (demo) --- */
  cartCheckout?.addEventListener('click', () => {
    alert('Esta es una demo. ¡Aquí iría el flujo de pago! 🛍️');
  });

  /* --- Toast helpers --- */
  let toastTimer;
  function showToast(msg) {
    cartToastMsg.textContent = msg;
    cartToast.hidden = false;
    requestAnimationFrame(() => cartToast.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      cartToast.classList.remove('is-visible');
      cartToast.addEventListener('transitionend', () => { cartToast.hidden = true; }, { once: true });
    }, 2500);
  }

  /* --- "Agregar al carrito" buttons --- */
  document.querySelectorAll('.btn--cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card   = btn.closest('.product-card');
      const name   = card?.querySelector('.product-card__name')?.textContent?.trim() ?? 'Producto';
      const priceEl = card?.querySelector('.product-card__price')?.textContent ?? '0';
      const price  = parseInt(priceEl.replace(/\D/g, ''), 10) || 0;

      /* Detect color modifier from the img placeholder class */
      const imgDiv = card?.querySelector('.product-card__img');
      const colorClass = [...(imgDiv?.classList ?? [])].find(c => c.startsWith('product-card__img--'));
      const color = colorClass?.replace('product-card__img--', '') ?? 'rose';

      /* Detect icon from the img placeholder */
      const iconEl = imgDiv?.querySelector('i');
      const icon   = [...(iconEl?.classList ?? [])].find(c => c.startsWith('ti-')) ?? 'ti-sparkles';

      const id = name.toLowerCase().replace(/\s+/g, '-');
      const existing = cart.find(i => i.id === id);

      if (existing) {
        existing.qty++;
      } else {
        cart.push({ id, name, price, color, icon, qty: 1 });
      }

      updateBadge();
      render();
      showToast(`"${name}" agregado al carrito`);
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

  const dateInput = document.getElementById('bkDate');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  function validate(id) {
    const el = document.getElementById(id);
    const v  = el?.value.trim() ?? '';
    if (id === 'bkName'    && v.length < 3)                    return msgs.bkName;
    if (id === 'bkPhone'   && v.replace(/\D/g, '').length < 8) return msgs.bkPhone;
    if (id === 'bkService' && !v)                              return msgs.bkService;
    if (id === 'bkDate') {
      if (!v) return msgs.bkDate;
      const chosen = new Date(v + 'T00:00:00');
      const today  = new Date(); today.setHours(0, 0, 0, 0);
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

  required.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur',  () => setErr(id, validate(id)));
    el.addEventListener('input', () => { if (el.classList.contains('is-error')) setErr(id, validate(id)); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    required.forEach(id => {
      const err = validate(id);
      setErr(id, err);
      if (err) ok = false;
    });
    if (!ok) { form.querySelector('.is-error')?.focus(); return; }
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
