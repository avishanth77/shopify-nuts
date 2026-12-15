(function () {
  'use strict';

  function formatMoney(cents) {
    const amt = (cents / 100).toFixed(2);
    const fmt = (window.DF && window.DF.moneyFormat) || '₹{{amount}}';
    return fmt
      .replace('{{amount}}', amt)
      .replace('{{amount_no_decimals}}', Math.round(cents / 100))
      .replace('{{amount_with_comma_separator}}', amt.replace('.', ','));
  }

  /* 1. Drawers (Mobile Menu & Cart) */
  const menuDrawer = document.querySelector('[data-df-menu-drawer]');
  document.querySelectorAll('[data-df-menu-open]').forEach((b) => b.addEventListener('click', () => menuDrawer && menuDrawer.classList.add('is-open')));
  document.querySelectorAll('[data-df-menu-close]').forEach((b) => b.addEventListener('click', () => menuDrawer && menuDrawer.classList.remove('is-open')));

  const cartDrawer = document.querySelector('[data-df-cart-drawer]');
  const cartBody = document.querySelector('[data-df-cart-body]');
  const cartSubtotal = document.querySelector('[data-df-cart-subtotal]');
  const shippingMsg = document.querySelector('[data-df-shipping-msg]');

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('is-open');
    refreshCart();
  }
  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('is-open');
  }

  document.querySelectorAll('[data-df-cart-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (window.DF && window.DF.cartDrawerEnabled && cartDrawer) {
        e.preventDefault();
        openCart();
      }
    });
  });
  document.querySelectorAll('[data-df-cart-close]').forEach((el) => el.addEventListener('click', closeCart));

  async function refreshCart() {
    try {
      const res = await fetch(window.DF.routes.cart_get_url);
      const cart = await res.json();
      document.querySelectorAll('[data-df-cart-count]').forEach((el) => {
        el.textContent = cart.item_count;
      });
      if (cartSubtotal) cartSubtotal.textContent = formatMoney(cart.total_price);
      if (shippingMsg) {
        const th = window.DF.freeShippingThreshold || 49900;
        shippingMsg.textContent = cart.total_price >= th
          ? 'FREE DELIVERY unlocked on this order!'
          : `Add ${formatMoney(th - cart.total_price)} more for FREE DELIVERY`;
      }
      if (!cartBody) return;
      if (!cart.items.length) {
        cartBody.innerHTML = '<p style="text-align:center;color:#6B7280;padding:40px 0;">Your cart is currently empty.</p>';
        return;
      }
      cartBody.innerHTML = cart.items.map((item) => `
        <div class="df-cart-item">
          <img src="${item.image || ''}" alt="${item.title}">
          <div>
            <div style="font-weight:700;font-size:0.9rem;">${item.product_title}</div>
            ${item.variant_title ? `<div style="font-size:0.76rem;color:#6B7280;">${item.variant_title}</div>` : ''}
            <div style="font-weight:800;color:#111827;margin:4px 0 8px;">${formatMoney(item.final_line_price)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div class="df-qty">
                <button type="button" data-df-qty="${item.key}" data-val="${item.quantity - 1}">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-df-qty="${item.key}" data-val="${item.quantity + 1}">+</button>
              </div>
              <button type="button" data-df-qty="${item.key}" data-val="0" style="border:none;background:none;color:#DC2626;font-size:0.76rem;font-weight:700;cursor:pointer;">Remove</button>
            </div>
          </div>
        </div>
      `).join('');

      cartBody.querySelectorAll('[data-df-qty]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await fetch(window.DF.routes.cart_change_url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: btn.getAttribute('data-df-qty'), quantity: parseInt(btn.getAttribute('data-val'), 10) })
          });
          refreshCart();
        });
      });
    } catch (e) {
      console.error(e);
    }
  }

  /* 2. Ajax Quick Add to Cart */
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-df-quick-add]');
    if (!btn) return;
    e.preventDefault();
    const vid = btn.getAttribute('data-df-quick-add');
    if (!vid) return;
    const orig = btn.textContent;
    btn.disabled = true;
    try {
      const res = await fetch(window.DF.routes.cart_add_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: parseInt(vid, 10), quantity: 1 })
      });
      if (res.ok) {
        btn.classList.add('is-added');
        btn.textContent = 'ADDED ✓';
        setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = orig; }, 1200);
        if (window.DF.cartDrawerEnabled && cartDrawer) {
          openCart();
        } else {
          window.location.href = window.DF.routes.cart_url;
        }
      }
    } finally {
      btn.disabled = false;
    }
  });

  /* 3. Category Visual Tabs */
  document.querySelectorAll('[data-df-catalog]').forEach((root) => {
    const chips = root.querySelectorAll('[data-df-cat-chip]');
    const panels = root.querySelectorAll('[data-df-cat-panel]');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const id = chip.getAttribute('data-df-cat-chip');
        chips.forEach((c) => c.classList.toggle('is-active', c === chip));
        panels.forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-df-cat-panel') === id));
      });
    });
  });

  /* 4. Native Shopify Predictive Search */
  document.querySelectorAll('[data-df-search]').forEach((form) => {
    const input = form.querySelector('input[type="search"]');
    const dd = form.querySelector('[data-df-search-dropdown]');
    if (!input || !dd) return;
    let t = null;
    input.addEventListener('input', () => {
      clearTimeout(t);
      const q = input.value.trim();
      if (q.length < 2) { dd.classList.remove('is-open'); return; }
      t = setTimeout(async () => {
        try {
          const res = await fetch(`${window.DF.routes.predictive_search_url}?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=5`);
          const data = await res.json();
          const items = (data.resources && data.resources.results && data.resources.results.products) || [];
          dd.innerHTML = items.length
            ? items.map((p) => `<a class="df-search-hit" href="${p.url}">${p.image ? `<img src="${p.image}" alt="${p.title}">` : ''}<div><div style="font-weight:700;font-size:0.86rem;">${p.title}</div><div style="font-weight:800;font-size:0.8rem;color:#10A31F;">${p.price}</div></div></a>`).join('')
            : '<div style="padding:10px;font-size:0.84rem;color:#6B7280;">No matching products found.</div>';
          dd.classList.add('is-open');
        } catch (err) {
          dd.classList.remove('is-open');
        }
      }, 220);
    });
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) dd.classList.remove('is-open'); });
  });

  /* 5. Hero Slider Dots */
  document.querySelectorAll('[data-df-slider]').forEach((slider) => {
    const track = slider.querySelector('[data-df-slides]');
    const dots = slider.querySelectorAll('[data-df-dot]');
    if (!track || !dots.length) return;
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
        dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      });
    });
    track.addEventListener('scroll', () => {
      const idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    }, { passive: true });
  });
})();
