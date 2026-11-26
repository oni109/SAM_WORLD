/* =====================================================================
   Samuels Glam & Sam’s Pet World — site behaviour
   Content lives in data.js; this file renders it and runs the
   gallery, booking, shop, cart and search.
   ===================================================================== */
(() => {
  'use strict';

  const S = window.SITE, SV = window.SERVICES, PK = window.PACKAGES, G = window.GALLERY,
        PE = window.PETS, PR = window.PRODUCTS, DZ = window.DELIVERY,
        T = window.TESTIMONIALS, FQ = window.FAQS;

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const naira = n => '₦' + Math.round(n).toLocaleString('en-NG');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waLink = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
  const icon = (id, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('sg_' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('sg_' + k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  const CAT_LABEL = { bridal: 'Bridal', traditional: 'Traditional', occasion: 'Occasion', editorial: 'Editorial', gele: 'Gele', pets: 'Pets' };

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.innerHTML = icon('check') + `<span>${esc(msg)}</span>`;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* Photo if available, elegant placeholder otherwise */
  function media(src, kind, alt, mark) {
    if (src) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    const isPet = ['pets', 'Dog', 'Cat', 'Small pet', 'Pet essentials'].includes(kind);
    const m = mark || (isPet ? icon('paw') : 'SG');
    return `<div class="ph" data-k="${esc(kind)}" role="img" aria-label="${esc(alt)}"><span class="ph-mark">${m}</span><span class="ph-cap">Photo coming soon</span></div>`;
  }

  /* ---------- static links ---------- */
  function wireLinks(root = document) {
    $$('[data-wa]', root).forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-href]', root).forEach(a => {
      const k = a.dataset.href;
      a.href = k === 'tel' ? 'tel:' + S.phone.replace(/\s/g, '')
        : k === 'mailto' ? 'mailto:' + S.email
        : k === 'map' ? 'https://maps.google.com/?q=' + encodeURIComponent(S.mapQuery)
        : S[k] || '#';
    });
    $$('[data-text]', root).forEach(el => { el.textContent = S[el.dataset.text] || ''; });
  }

  /* ---------- overlays (modal, drawers, search, lightbox) ---------- */
  const openStack = [];
  function openLayer(el, focusSel) {
    const prev = document.activeElement;
    el.classList.add('on'); el.setAttribute('aria-hidden', 'false');
    openStack.push({ el, prev });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => (focusSel ? $(focusSel, el) : $('button, a[href], input, select, textarea', el))?.focus(), 60);
  }
  function closeLayer(el) {
    const i = openStack.findIndex(o => o.el === el);
    if (i < 0) return;
    const [{ prev }] = openStack.splice(i, 1);
    el.classList.remove('on'); el.setAttribute('aria-hidden', 'true');
    if (!openStack.length) document.documentElement.style.overflow = '';
    if (el.id === 'menu') $('#openMenu').setAttribute('aria-expanded', 'false');
    prev?.focus?.({ preventScroll: true });
  }
  function closeAll() { [...openStack].reverse().forEach(o => closeLayer(o.el)); }
  document.addEventListener('keydown', e => {
    const top = openStack[openStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { closeLayer(top.el); return; }
    if (e.key === 'Tab') { // keep focus inside the open layer
      const f = $$('button:not([disabled]), a[href], input, select, textarea', top.el).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  ['#menu', '#cart', '#modal', '#search', '#lightbox'].forEach(id => {
    const el = $(id);
    el.addEventListener('click', e => {
      if (e.target === el || e.target.closest('[data-close]')) closeLayer(el);
    });
  });
  function modal(html, cls = '') {
    $('#modalBody').innerHTML = `<div class="${cls}">${html}</div>`;
    wireLinks($('#modalBody'));
    $('#modal').classList.contains('on') || openLayer($('#modal'));
    $('#modal .modal-panel').scrollTop = 0;
  }

  /* ---------- routing ---------- */
  const VIEWS = $$('.view').map(v => v.id);
  const pending = {};
  function route() {
    let id = location.hash.slice(1) || 'home';
    if (!VIEWS.includes(id)) id = 'home';
    $$('.view').forEach(v => v.classList.toggle('on', v.id === id));
    $$('.main-nav a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = `${$('#' + id).dataset.title} · Samuels Glam & Sam’s Pet World`;
    closeAll();

    if (pending.filter && id === 'gallery') setGalFilter(pending.filter);
    if (pending.cat && id === 'shop') setShopCat(pending.cat);
    if (pending.service && id === 'book') presetService(pending.service);
    const scrollTarget = pending.scroll && $('#' + pending.scroll);
    Object.keys(pending).forEach(k => delete pending[k]);
    if (scrollTarget) setTimeout(() => scrollTarget.scrollIntoView({ behavior: 'smooth' }), 50);
    else window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    ['filter', 'cat', 'service', 'scroll'].forEach(k => { if (a.dataset[k]) pending[k] = a.dataset[k]; });
    if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#home' && !location.hash)) { e.preventDefault(); route(); }
  });
  window.addEventListener('hashchange', route);

  /* ---------- header ---------- */
  const head = $('.site-head');
  window.addEventListener('scroll', () => head.classList.toggle('scrolled', scrollY > 8), { passive: true });
  $('#openMenu').addEventListener('click', e => { e.currentTarget.setAttribute('aria-expanded', 'true'); openLayer($('#menu')); });

  /* theme */
  function applyTheme(t) {
    if (t) document.documentElement.dataset.theme = t;
    const cur = document.documentElement.dataset.theme;
    const dark = cur ? cur === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $('#themeBtn use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    $('meta[name="theme-color"]').content = dark ? '#14110f' : '#f7f2ec';
  }
  applyTheme(store.get('theme', null));
  $('#themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    store.set('theme', next); applyTheme(next);
  });

  /* ---------- gallery tiles + lightbox ---------- */
  const RATIOS = ['4/5', '1/1', '3/4', '4/5', '5/4', '2/3'];
  function tile(item, i, list, listName) {
    return `<button class="g-tile" data-lb="${listName}" data-i="${i}" style="--ar:${RATIOS[i % RATIOS.length]}" aria-label="View ${esc(item.title)}">
      ${media(item.src, item.cat, item.title)}
      <span class="exp">${icon('expand')}</span>
      <span class="cap"><b>${esc(item.title)}</b><small>${esc(CAT_LABEL[item.cat] || '')}${item.note ? ' · ' + esc(item.note) : ''}</small></span>
    </button>`;
  }
  const lbLists = {};
  let lbList = [], lbIdx = 0;
  function lbRender() {
    const it = lbList[lbIdx];
    const body = it.before ? beforeAfter(it.before, it.src, it.cat) : media(it.src, it.cat, it.title);
    $('#lbFig').innerHTML = `${body}<figcaption><b>${esc(it.title)}</b><span>${esc(CAT_LABEL[it.cat] || '')}${it.note ? ' · ' + esc(it.note) : ''} · ${lbIdx + 1} / ${lbList.length}</span></figcaption>`;
    wireBA($('#lbFig'));
  }
  function lbOpen(list, i) { lbList = list; lbIdx = i; lbRender(); openLayer($('#lightbox'), '.lb-next'); }
  function lbStep(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; lbRender(); }
  $('.lb-prev').addEventListener('click', () => lbStep(-1));
  $('.lb-next').addEventListener('click', () => lbStep(1));
  document.addEventListener('keydown', e => {
    if (!$('#lightbox').classList.contains('on')) return;
    if (e.key === 'ArrowLeft') lbStep(-1);
    if (e.key === 'ArrowRight') lbStep(1);
  });
  let touchX = null;
  $('#lightbox').addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  $('#lightbox').addEventListener('touchend', e => {
    if (touchX === null || e.target.closest('.ba')) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
    touchX = null;
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lb]');
    if (t) lbOpen(lbLists[t.dataset.lb], +t.dataset.i);
  });

  /* before / after slider */
  function beforeAfter(before, after, kind) {
    return `<div class="ba">
      <div class="layer before">${before ? media(before, kind, 'Before') : media('', 'editorial', 'Before photo', 'Before')}</div>
      <div class="layer after">${after ? media(after, kind, 'After') : media('', kind || 'bridal', 'After photo', 'After')}</div>
      <span class="handle"></span><span class="lbl l">Before</span><span class="lbl r">After</span>
      <input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after">
    </div>`;
  }
  function wireBA(root) {
    $$('.ba', root).forEach(ba => {
      const r = $('input', ba);
      const set = () => ba.style.setProperty('--pos', r.value + '%');
      r.addEventListener('input', set); set();
    });
  }

  /* ---------- home ---------- */
  function renderHome() {
    const bridal = G.find(g => g.cat === 'bridal') || G[0];
    const pet = G.find(g => g.cat === 'pets') || G[1];
    $('#heroA').innerHTML = media(bridal.src, bridal.cat, bridal.title);
    $('#heroB').innerHTML = media(pet.src, pet.cat, pet.title);
    $('#aboutPhoto').innerHTML = media(S.founderPhoto || '', 'bridal', 'The founder', 'Sam');

    lbLists.home = G.slice(0, 6);
    $('#homeGallery').innerHTML = lbLists.home.map((g, i) => tile(g, i, lbLists.home, 'home')).join('');
    $('#homePets').innerHTML = PE.filter(p => p.status === 'available').slice(0, 4).map(petCard).join('');
    $('#homeProducts').innerHTML = PR.filter(p => p.best).slice(0, 4).map(prodCard).join('');

    // testimonials
    let qi = 0, timer;
    const q = $('#quotes');
    const show = i => {
      qi = (i + T.length) % T.length;
      const t = T[qi];
      q.innerHTML = `<figure class="quote"><blockquote>${esc(t.text)}</blockquote>
        <footer><span class="stars">${icon('star').repeat(5)}</span><b>${esc(t.who)}</b><span>· ${esc(t.what)}</span></footer></figure>
        <div class="dots">${T.map((_, j) => `<button aria-label="Review ${j + 1}" ${j === qi ? 'aria-current="true"' : ''} data-q="${j}"></button>`).join('')}</div>`;
    };
    const auto = () => { clearInterval(timer); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show(qi + 1), 7000); };
    q.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { show(+b.dataset.q); auto(); } });
    q.addEventListener('mouseenter', () => clearInterval(timer));
    q.addEventListener('mouseleave', auto);
    $('#tPrev').addEventListener('click', () => { show(qi - 1); auto(); });
    $('#tNext').addEventListener('click', () => { show(qi + 1); auto(); });
    show(0); auto();
  }

  /* ---------- services ---------- */
  function svcRow(s) {
    const price = s.price ? `${naira(s.price)}<small>${s.duration} min</small>` : `Free<small>${s.duration} min</small>`;
    return `<article class="svc">
      <h3>${esc(s.name)}</h3><div class="p">${price}</div>
      <p>${esc(s.blurb)}</p>
      <ul>${s.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="btn ghost sm" href="#book" data-service="${s.id}">Book</a>
    </article>`;
  }
  function renderServices() {
    $('#glamServices').innerHTML = SV.filter(s => s.division === 'glam').map(svcRow).join('');
    $('#petServices').innerHTML = SV.filter(s => s.division === 'pets').map(svcRow).join('');
    $('#packages').innerHTML = PK.map(p => `<article class="pkg ${p.featured ? 'featured' : ''}">
      ${p.featured ? '<span class="tagline">Most loved</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <div class="amt">${naira(p.price)} <small>from</small></div>
      <ul>${p.items.map(i => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}</ul>
      <a class="btn ${p.featured ? '' : 'ghost'}" href="#book" data-service="bridal">Choose ${esc(p.name)}</a>
    </article>`).join('');
    const ba = G.find(g => g.before);
    $('#glamBA').outerHTML = ba ? beforeAfter(ba.before, ba.src, ba.cat) : beforeAfter('', '', 'bridal');
    wireBA($('#glam'));
  }

  /* ---------- pets ---------- */
  function petCard(p) {
    const st = p.status !== 'available' ? `<span class="badge ${p.status}">${p.status}</span>` : '<span class="badge">Available</span>';
    return `<article class="card ${p.status === 'sold' ? 'is-sold' : ''}">
      <div class="media">${st}${media(p.src, p.type, p.name)}</div>
      <div class="body">
        <h3><button type="button" class="stretch" data-pet="${p.id}">${esc(p.name)}</button></h3>
        <span class="meta">${esc(p.sex)} · ${esc(p.age)}</span>
        <div class="tags"><span>Vet-checked</span><span>Vaccinated</span></div>
        <div class="row"><span class="price">${naira(p.price)}</span><span class="link small">Details ${icon('arrow')}</span></div>
      </div>
    </article>`;
  }
  function petModal(p) {
    const avail = p.status === 'available';
    modal(`<div class="media">${media(p.src, p.type, p.name)}</div>
      <div class="modal-pad">
        <p class="eyebrow">${esc(p.type)} · ${esc(p.status)}</p>
        <h2 id="modalTitle">${esc(p.name)}</h2>
        <p class="muted">${esc(p.temperament)}</p>
        <dl class="facts">
          <div><dt>Age</dt><dd>${esc(p.age)}</dd></div>
          <div><dt>Sex</dt><dd>${esc(p.sex)}</dd></div>
          <div><dt>Price</dt><dd>${naira(p.price)}</dd></div>
          <div><dt>Deposit to reserve</dt><dd>${naira(Math.round(p.price * S.depositPercent / 100 / 1000) * 1000)}</dd></div>
        </dl>
        <p><b>Health</b></p>
        <ul class="checks" style="margin:0 0 22px">${p.vaccines.map(v => `<li>${icon('check')}${esc(v)}</li>`).join('')}<li>${icon('check')}Health card &amp; starter food included</li></ul>
        <div class="cta-row">
          ${avail ? `<a class="btn wa" data-wa="Hello Sam’s Pet World! I’d like to reserve the ${p.name} (${p.sex}, ${p.age}, ${naira(p.price)})."> ${icon('wa')} Reserve on WhatsApp</a>`
                  : `<a class="btn ghost" data-wa="Hello! The ${p.name} is ${p.status}. Please let me know when you have a similar puppy.">Join the waitlist</a>`}
          <a class="btn ghost" href="#book" data-service="visit">Book a visit</a>
        </div>
      </div>`, 'pet-modal');
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pet]');
    if (!a) return;
    petModal(PE.find(p => p.id === a.dataset.pet));
  });

  let petType = 'All';
  function renderPets() {
    const sort = $('#petSort').value;
    let list = PE.filter(p => petType === 'All' || p.type === petType);
    if (sort) list = [...list].sort((a, b) => sort === 'lo' ? a.price - b.price : b.price - a.price);
    else list = [...list].sort((a, b) => (a.status === 'sold') - (b.status === 'sold'));
    $('#petGrid').innerHTML = list.map(petCard).join('') || '<p class="empty">No pets in this category right now — message us to join the waitlist.</p>';
  }
  function chips(el, opts, current, onPick, counts) {
    el.innerHTML = opts.map(o => `<button type="button" aria-pressed="${o === current}" data-v="${esc(o)}">${esc(o === 'All' ? 'All' : (CAT_LABEL[o] || o))}${counts ? `<sup>${counts[o]}</sup>` : ''}</button>`).join('');
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b));
      onPick(b.dataset.v);
    };
  }
  function initPets() {
    chips($('#petFilter'), ['All', ...new Set(PE.map(p => p.type))], 'All', v => { petType = v; renderPets(); });
    $('#petSort').addEventListener('change', renderPets);
    renderPets();
    $('#petProducts').innerHTML = PR.filter(p => p.cat === 'Pet essentials').slice(0, 4).map(prodCard).join('');
  }

  /* ---------- gallery page ---------- */
  let galCat = 'All', galShown = 12;
  function renderGallery() {
    const list = G.filter(g => galCat === 'All' || g.cat === galCat);
    lbLists.gal = list;
    $('#galGrid').innerHTML = list.slice(0, galShown).map((g, i) => tile(g, i, list, 'gal')).join('');
    $('#galMore').hidden = list.length <= galShown;
    $('#galCount').textContent = `${list.length} ${list.length === 1 ? 'photo' : 'photos'}`;
  }
  function setGalFilter(c) {
    galCat = c; galShown = 12;
    $$('#galFilter button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === c));
    renderGallery();
  }
  function initGallery() {
    const cats = ['All', ...Object.keys(CAT_LABEL).filter(c => G.some(g => g.cat === c))];
    const counts = { All: G.length };
    cats.slice(1).forEach(c => { counts[c] = G.filter(g => g.cat === c).length; });
    chips($('#galFilter'), cats, 'All', setGalFilter, counts);
    $('#galMore').addEventListener('click', () => { galShown += 12; renderGallery(); });
    renderGallery();
  }

  /* ---------- shop ---------- */
  function prodCard(p) {
    const inCart = cart[p.id];
    return `<article class="card">
      <div class="media">${p.best ? '<span class="badge">Bestseller</span>' : ''}${media(p.src, p.cat, p.name)}</div>
      <div class="body">
        <span class="meta">${esc(p.cat)}</span>
        <h3>${esc(p.name)}</h3>
        <div class="row"><span class="price">${naira(p.price)}</span>
          <button class="add ${inCart ? 'done' : ''}" data-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">${icon(inCart ? 'check' : 'plus')}</button></div>
      </div>
    </article>`;
  }
  let shopCat = 'All';
  function renderShop() {
    const q = $('#shopSearch').value.trim().toLowerCase();
    const sort = $('#shopSort').value;
    let list = PR.filter(p => (shopCat === 'All' || p.cat === shopCat) && (!q || (p.name + ' ' + p.cat).toLowerCase().includes(q)));
    if (sort === 'lo') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'hi') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    $('#shopGrid').innerHTML = list.map(prodCard).join('');
    $('#shopEmpty').hidden = list.length > 0;
  }
  function setShopCat(c) {
    shopCat = c;
    $$('#shopFilter button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === c));
    renderShop();
  }
  function initShop() {
    chips($('#shopFilter'), ['All', ...new Set(PR.map(p => p.cat))], 'All', setShopCat);
    $('#shopSearch').addEventListener('input', renderShop);
    $('#shopSort').addEventListener('change', renderShop);
    renderShop();
  }

  /* ---------- cart ---------- */
  const FREE_SHIP = 100000;
  let cart = store.get('cart', {});
  Object.keys(cart).forEach(id => { if (!PR.some(p => p.id === id)) delete cart[id]; });
  const cartItems = () => Object.entries(cart).map(([id, q]) => ({ ...PR.find(p => p.id === id), q }));
  const subtotal = () => cartItems().reduce((s, x) => s + x.price * x.q, 0);
  function saveCart() {
    store.set('cart', cart);
    const n = Object.values(cart).reduce((a, b) => a + b, 0);
    const b = $('#cartCount');
    b.hidden = !n; b.textContent = n;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    $$('[data-add]').forEach(btn => {
      const on = !!cart[btn.dataset.add];
      btn.classList.toggle('done', on);
      btn.querySelector('use').setAttribute('href', on ? '#i-check' : '#i-plus');
    });
    drawCart();
  }
  function drawCart() {
    const items = cartItems();
    if (!items.length) {
      $('#cartBody').innerHTML = `<div class="cart-empty">${icon('bag')}<h3>Your bag is empty</h3><p class="muted">Add beauty favourites or pet essentials.</p><a class="btn" href="#shop">Browse the shop</a></div>`;
      $('#cartFoot').innerHTML = '';
      return;
    }
    $('#cartBody').innerHTML = items.map(x => `<div class="cart-line">
      <div class="thumb">${media(x.src, x.cat, x.name)}</div>
      <div><b>${esc(x.name)}</b><small>${naira(x.price)}</small><br>
        <span class="qty"><button data-q="${x.id}" data-d="-1" aria-label="Decrease">${icon('minus')}</button><span>${x.q}</span><button data-q="${x.id}" data-d="1" aria-label="Increase">${icon('plus')}</button></span></div>
      <div><b class="price">${naira(x.price * x.q)}</b><button class="rm" data-rm="${x.id}">Remove</button></div>
    </div>`).join('');
    const sub = subtotal(), left = FREE_SHIP - sub;
    $('#cartFoot').innerHTML = `
      <p class="small" style="margin:0">${left > 0 ? `Add <b>${naira(left)}</b> for free Lagos delivery` : '<b>You’ve unlocked free Lagos delivery</b>'}</p>
      <div class="ship-bar"><i style="width:${Math.min(100, sub / FREE_SHIP * 100)}%"></i></div>
      <div class="tot"><span>Subtotal</span><b>${naira(sub)}</b></div>
      <p class="muted small">Delivery calculated at checkout.</p>
      <button class="btn full" id="checkoutBtn">Checkout ${icon('arrow')}</button>
      <div class="pay-methods"><span>Bank transfer</span><span>Card</span><span>USSD</span><span>Pay on delivery</span></div>`;
  }
  function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    toast(`${PR.find(p => p.id === id).name} added to your bag`);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'); if (a) { addToCart(a.dataset.add); return; }
    const q = e.target.closest('[data-q]');
    if (q) { const id = q.dataset.q; cart[id] = (cart[id] || 0) + +q.dataset.d; if (cart[id] <= 0) delete cart[id]; saveCart(); return; }
    const r = e.target.closest('[data-rm]'); if (r) { delete cart[r.dataset.rm]; saveCart(); return; }
    if (e.target.closest('#checkoutBtn')) checkout();
  });
  $('#openCart').addEventListener('click', () => openLayer($('#cart')));

  function checkout() {
    closeLayer($('#cart'));
    const items = cartItems(), sub = subtotal();
    modal(`<div class="modal-pad">
      <p class="eyebrow">Checkout</p><h2 id="modalTitle">Delivery &amp; payment</h2>
      <form id="coForm" class="co-grid" novalidate>
        <div>
          <div class="form-grid">
            <label class="field"><span>Full name</span><input name="name" required autocomplete="name"></label>
            <label class="field"><span>Phone (WhatsApp)</span><input name="phone" type="tel" required autocomplete="tel"></label>
            <label class="field full"><span>Delivery address</span><input name="address" autocomplete="street-address"></label>
          </div>
          <p style="margin:22px 0 10px"><b>Delivery</b></p>
          <div class="radio-list">${DZ.map((z, i) => `<label><input type="radio" name="zone" value="${i}" ${i === 0 ? 'checked' : ''}><span>${esc(z[0])}</span><span>${z[1] ? naira(z[1]) : 'Free'}</span></label>`).join('')}</div>
          <p style="margin:22px 0 10px"><b>Payment</b></p>
          <div class="radio-list">
            <label><input type="radio" name="pay" value="Bank transfer" checked><span>Bank transfer</span></label>
            <label><input type="radio" name="pay" value="Card / USSD (payment link)"><span>Card or USSD — we send a secure payment link</span></label>
            <label><input type="radio" name="pay" value="Pay on delivery"><span>Pay on delivery (Lagos only)</span></label>
          </div>
        </div>
        <div class="co-sum">
          ${items.map(x => `<div><span>${esc(x.name)} × ${x.q}</span><span>${naira(x.price * x.q)}</span></div>`).join('')}
          <div><span>Subtotal</span><span>${naira(sub)}</span></div>
          <div><span>Delivery</span><span id="coShip"></span></div>
          <div class="grand"><span>Total</span><span id="coTotal"></span></div>
          <button class="btn full" type="submit" style="margin-top:16px">Place order ${icon('arrow')}</button>
          <p class="err" id="coErr" role="alert"></p>
          <p class="muted small" style="margin:6px 0 0">Your order is sent to us on WhatsApp to confirm stock and payment details.</p>
        </div>
      </form></div>`);
    const f = $('#coForm');
    const calc = () => {
      const z = DZ[+f.zone.value];
      const ship = z[1] && sub >= FREE_SHIP && z[0].startsWith('Lagos') ? 0 : z[1];
      $('#coShip').textContent = ship ? naira(ship) : 'Free';
      $('#coTotal').textContent = naira(sub + ship);
      return { z, ship };
    };
    f.addEventListener('change', calc); calc();
    f.addEventListener('submit', e => {
      e.preventDefault();
      const { z, ship } = calc();
      const pickup = z[1] === 0 && !z[0].startsWith('Lagos');
      const miss = [['name', 'your name'], ['phone', 'a phone number']].concat(pickup ? [] : [['address', 'a delivery address']]).find(([n]) => !f[n].value.trim());
      if (miss) { $('#coErr').textContent = `Please add ${miss[1]}.`; f[miss[0]].focus(); return; }
      const ref = 'SG' + Date.now().toString().slice(-6);
      const msg = [`New order ${ref}`, ...items.map(x => `• ${x.name} × ${x.q} — ${naira(x.price * x.q)}`),
        `Delivery: ${z[0]} (${ship ? naira(ship) : 'Free'})`, `Total: ${naira(sub + ship)}`, `Payment: ${f.pay.value}`,
        `Name: ${f.name.value}`, `Phone: ${f.phone.value}`, pickup ? '' : `Address: ${f.address.value}`].filter(Boolean).join('\n');
      cart = {}; saveCart();
      modal(`<div class="modal-pad success"><div class="tick">${icon('check')}</div>
        <h2 id="modalTitle">Thank you — order ${ref}</h2>
        <p class="muted">Tap below to send your order on WhatsApp. We’ll confirm stock and share payment details right away.</p>
        <div class="cta-row"><a class="btn wa" href="${waLink(msg)}" target="_blank" rel="noopener">${icon('wa')} Send order on WhatsApp</a><button class="btn ghost" data-close>Continue browsing</button></div></div>`);
    });
  }

  /* ---------- booking wizard ---------- */
  const bk = { div: 'glam', service: null, people: 1, loc: 'studio', date: null, time: null, step: 0, month: null };
  const SLOTS = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today); maxDate.setMonth(maxDate.getMonth() + 9);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const niceDate = s => fromIso(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const svc = () => SV.find(s => s.id === bk.service);
  const sundayOk = () => ['bridal', 'trad'].includes(bk.service);
  // Demo availability: a stable pseudo-random set of booked slots per day.
  // Replace with real availability from a booking backend when going live.
  function isBooked(dateStr, slot) {
    let h = 0; for (const c of dateStr + slot) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % 100 < 32;
  }
  function price() {
    const s = svc(); if (!s) return { total: 0, dep: 0 };
    const base = s.price * (1 + (bk.people - 1) * S.extraFaceFee);
    const travel = bk.loc === 'home' ? S.homeServiceFee : 0;
    const total = s.price ? base + travel : travel;
    return { base, travel, total, dep: Math.round(total * S.depositPercent / 100 / 1000) * 1000 };
  }

  function drawOptions() {
    $$('#wizard .seg [data-div]').forEach(b => b.setAttribute('aria-selected', b.dataset.div === bk.div));
    const list = SV.filter(s => s.division === bk.div);
    if (!list.some(s => s.id === bk.service)) bk.service = null;
    $('#svcOptions').innerHTML = list.map(s => `<label class="opt"><input type="radio" name="svc" value="${s.id}" ${s.id === bk.service ? 'checked' : ''}>
      <b>${esc(s.name)}</b><span>${s.price ? 'From ' + naira(s.price) : 'Free'} · ${s.duration} min</span></label>`).join('');
    const pets = bk.div === 'pets';
    $('#locSeg [data-loc="studio"]').textContent = pets ? 'At our kennel' : 'Our studio';
    $('#locSeg [data-loc="home"]').textContent = pets ? 'Home visit' : 'Home / venue';
    $('#people').closest('.field').firstElementChild.textContent = pets ? 'Number of pets' : 'Number of people';
  }
  function drawCal() {
    const m = bk.month || new Date(today.getFullYear(), today.getMonth(), 1);
    bk.month = m;
    const first = new Date(m), startDow = (first.getDay() + 6) % 7; // Monday first
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const canPrev = m > new Date(today.getFullYear(), today.getMonth(), 1);
    const canNext = new Date(m.getFullYear(), m.getMonth() + 1, 1) <= maxDate;
    let cells = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span class="dow">${d}</span>`).join('');
    cells += '<span></span>'.repeat(startDow);
    for (let d = 1; d <= days; d++) {
      const dt = new Date(m.getFullYear(), m.getMonth(), d), s = iso(dt);
      const off = dt < today || dt > maxDate || (dt.getDay() === 0 && !sundayOk()) || SLOTS.every(t => isBooked(s, t));
      cells += `<button type="button" data-date="${s}" ${off ? 'disabled' : ''} class="${+dt === +today ? 'today' : ''}" aria-pressed="${bk.date === s}" aria-label="${niceDate(s)}${off ? ', unavailable' : ''}">${d}</button>`;
    }
    $('#cal').innerHTML = `<div class="cal-top">
        <button type="button" class="icon-btn" data-mon="-1" ${canPrev ? '' : 'disabled'} aria-label="Previous month">${icon('left')}</button>
        <b>${m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
        <button type="button" class="icon-btn" data-mon="1" ${canNext ? '' : 'disabled'} aria-label="Next month">${icon('right')}</button></div>
      <div class="cal-grid">${cells}</div>`;
    drawSlots();
  }
  function drawSlots() {
    if (!bk.date) { $('#slotHead').textContent = 'Select a date to see available times'; $('#slots').innerHTML = ''; return; }
    $('#slotHead').textContent = niceDate(bk.date);
    const now = new Date();
    $('#slots').innerHTML = SLOTS.map(t => {
      const past = bk.date === iso(now) && +t.slice(0, 2) <= now.getHours() + 1;
      const off = past || isBooked(bk.date, t);
      const label = new Date(`2000-01-01T${t}`).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
      return `<button type="button" data-time="${t}" ${off ? 'disabled' : ''} aria-pressed="${bk.time === t}">${label}</button>`;
    }).join('');
  }
  function drawSummary() {
    const s = svc(), p = price();
    const rows = [
      ['Service', s ? s.name : '—'],
      [bk.div === 'pets' ? 'Pets' : 'People', bk.people],
      ['Location', bk.loc === 'home' ? (bk.div === 'pets' ? 'Home visit' : 'Home / venue') : (bk.div === 'pets' ? 'Our kennel' : 'Our studio')],
      ['Date', bk.date ? fromIso(bk.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
      ['Time', bk.time ? new Date(`2000-01-01T${bk.time}`).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }) : '—']
    ];
    if (p.travel) rows.push(['Travel fee', naira(p.travel)]);
    $('#sum').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
    $('#sumTotal').textContent = s ? (p.total ? naira(p.total) : 'Free') : '—';
    $('#sumDep').textContent = s ? (p.dep ? naira(p.dep) : 'None') : '—';
  }
  function goStep(n) {
    bk.step = n;
    $$('#wizard .step').forEach(f => { f.hidden = +f.dataset.step !== n; });
    $$('#progress li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'now' : ''; });
    $('#back').style.visibility = n ? 'visible' : 'hidden';
    $('#next').innerHTML = n === 3 ? `Confirm request ${icon('check')}` : `Continue ${icon('arrow')}`;
    $('#wizErr').textContent = '';
    $('#addrField').hidden = bk.loc !== 'home';
    if (n === 1) drawCal();
    if (n === 3) drawReview();
    const top = $('#wizard').getBoundingClientRect().top + scrollY - 100;
    if (scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }
  function validate() {
    const f = $('#wizard'), err = m => { $('#wizErr').textContent = m; return false; };
    if (bk.step === 0 && !bk.service) return err('Please choose a service.');
    if (bk.step === 1 && !bk.date) return err('Please pick a date.');
    if (bk.step === 1 && !bk.time) return err('Please pick a time.');
    if (bk.step === 2) {
      $$('.field', f).forEach(x => x.classList.remove('invalid'));
      const bad = (n, m) => { f[n].closest('.field')?.classList.add('invalid'); f[n].focus(); return err(m); };
      if (!f.name.value.trim()) return bad('name', 'Please enter your name.');
      if (f.phone.value.replace(/\D/g, '').length < 10) return bad('phone', 'Please enter a valid WhatsApp number.');
      if (f.email.value && !/^\S+@\S+\.\S+$/.test(f.email.value)) return bad('email', 'That email doesn’t look right.');
      if (bk.loc === 'home' && !f.address.value.trim()) return bad('address', 'Please add the venue or home address.');
      if (!f.agree.checked) return err('Please accept the booking policy.');
    }
    return true;
  }
  function drawReview() {
    const f = $('#wizard'), s = svc(), p = price();
    const rows = [['Service', s.name], ['Date', niceDate(bk.date)], ['Time', $(`#slots [data-time="${bk.time}"]`)?.textContent || bk.time],
      [bk.div === 'pets' ? 'Pets' : 'People', bk.people], ['Location', bk.loc === 'home' ? f.address.value : (bk.div === 'pets' ? 'Our kennel' : 'Our studio, ' + S.address)],
      ['Name', f.name.value], ['WhatsApp', f.phone.value], ['Occasion', f.occasion.value]];
    if (f.notes.value.trim()) rows.push(['Notes', f.notes.value]);
    rows.push(['Estimated total', p.total ? naira(p.total) : 'Free']);
    if (p.dep) rows.push(['Deposit to secure', naira(p.dep)]);
    $('#review').innerHTML = rows.map(([a, b]) => `<div><span>${a}</span><span>${esc(b)}</span></div>`).join('') +
      `<p class="note">When you confirm, your request opens in WhatsApp so it reaches us instantly. ${p.dep ? `We’ll reply with account details for the ${naira(p.dep)} deposit; your slot is held for 24 hours.` : 'We’ll reply to confirm your visit.'}</p>`;
  }
  function submitBooking() {
    const f = $('#wizard'), s = svc(), p = price();
    const ref = 'BK' + Date.now().toString().slice(-6);
    const time = $(`#slots [data-time="${bk.time}"]`)?.textContent || bk.time;
    const msg = [`Booking request ${ref}`, `Service: ${s.name}`, `Date: ${niceDate(bk.date)} at ${time}`,
      `${bk.div === 'pets' ? 'Pets' : 'People'}: ${bk.people}`, `Location: ${bk.loc === 'home' ? f.address.value : 'Studio'}`,
      `Occasion: ${f.occasion.value}`, `Name: ${f.name.value}`, `WhatsApp: ${f.phone.value}`, f.email.value ? `Email: ${f.email.value}` : '',
      f.notes.value ? `Notes: ${f.notes.value}` : '', `Estimate: ${p.total ? naira(p.total) : 'Free'}${p.dep ? ` (deposit ${naira(p.dep)})` : ''}`].filter(Boolean).join('\n');
    const mine = store.get('bookings', []);
    mine.unshift({ ref, service: s.name, date: bk.date, time, created: Date.now() });
    store.set('bookings', mine.slice(0, 10));
    drawMyBookings();
    const link = waLink(msg);
    modal(`<div class="modal-pad success"><div class="tick">${icon('check')}</div>
      <h2 id="modalTitle">Request ${ref} ready</h2>
      <p class="muted">${esc(s.name)} · ${esc(niceDate(bk.date))} at ${esc(time)}</p>
      <p>Last step: tap below to send your request to us on WhatsApp. We usually reply within a few hours.</p>
      <div class="cta-row"><a class="btn wa" href="${link}" target="_blank" rel="noopener">${icon('wa')} Send on WhatsApp</a><button class="btn ghost" data-close>Done</button></div></div>`);
    f.reset();
    Object.assign(bk, { service: null, people: 1, loc: 'studio', date: null, time: null });
    $('#people').textContent = 1;
    $$('#locSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.loc === 'studio'));
    drawOptions(); drawSummary(); goStep(0);
  }
  function drawMyBookings() {
    const mine = store.get('bookings', []);
    $('#myBookings').hidden = !mine.length;
    $('#myBookList').innerHTML = mine.map(b => `<li><div><b>${esc(b.service)}</b><small>${esc(niceDate(b.date))} · ${esc(b.time)} · Ref ${esc(b.ref)}</small></div><span class="status">Awaiting confirmation</span></li>`).join('');
  }
  function presetService(id) {
    const s = SV.find(x => x.id === id); if (!s) return;
    bk.div = s.division; bk.service = id;
    drawOptions(); drawSummary(); goStep(0);
  }
  function initBooking() {
    const w = $('#wizard');
    w.addEventListener('click', e => {
      const d = e.target.closest('[data-div]'); if (d) { bk.div = d.dataset.div; drawOptions(); drawSummary(); }
      const l = e.target.closest('[data-loc]');
      if (l) { bk.loc = l.dataset.loc; $$('#locSeg button').forEach(b => b.setAttribute('aria-pressed', b === l)); $('#addrField').hidden = bk.loc !== 'home'; drawSummary(); }
      const q = e.target.closest('[data-qty]');
      if (q) { bk.people = Math.min(10, Math.max(1, bk.people + +q.dataset.qty)); $('#people').textContent = bk.people; drawSummary(); }
      const m = e.target.closest('[data-mon]');
      if (m) { bk.month = new Date(bk.month.getFullYear(), bk.month.getMonth() + +m.dataset.mon, 1); drawCal(); }
      const dt = e.target.closest('[data-date]');
      if (dt) { bk.date = dt.dataset.date; bk.time = null; $$('#cal [data-date]').forEach(b => b.setAttribute('aria-pressed', b === dt)); drawSlots(); drawSummary(); $('#wizErr').textContent = ''; }
      const t = e.target.closest('[data-time]');
      if (t) { bk.time = t.dataset.time; $$('#slots button').forEach(b => b.setAttribute('aria-pressed', b === t)); drawSummary(); $('#wizErr').textContent = ''; }
    });
    w.addEventListener('change', e => {
      if (e.target.name === 'svc') {
        bk.service = e.target.value; $('#wizErr').textContent = '';
        if (bk.date && fromIso(bk.date).getDay() === 0 && !sundayOk()) { bk.date = null; bk.time = null; }
        drawSummary();
      }
    });
    $('#back').addEventListener('click', () => goStep(Math.max(0, bk.step - 1)));
    w.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) return;
      if (bk.step < 3) goStep(bk.step + 1); else submitBooking();
    });
    $('#policyBtn').addEventListener('click', policy);
    drawOptions(); drawSummary(); goStep(0); drawMyBookings();
    // goStep scrolls; undo on first load
    window.scrollTo(0, 0);
  }

  /* ---------- policy ---------- */
  function policy() {
    modal(`<div class="modal-pad prose">
      <p class="eyebrow">Policies</p><h2 id="modalTitle">Booking &amp; delivery</h2>
      <h3 style="margin:18px 0 6px">Deposits</h3><p>A ${S.depositPercent}% deposit secures your date. The balance is paid on the day before the service begins.</p>
      <h3 style="margin:18px 0 6px">Rescheduling</h3><p>One free reschedule with at least 7 days’ notice. Deposits are non-refundable but transferable to a new date within 6 months.</p>
      <h3 style="margin:18px 0 6px">Lateness</h3><p>Please be ready at your booked time. Delays over 30 minutes may shorten the session or attract a waiting fee.</p>
      <h3 style="margin:18px 0 6px">Home service</h3><p>A travel fee of ${naira(S.homeServiceFee)} applies within Lagos. Outside Lagos, transport and accommodation are quoted separately.</p>
      <h3 style="margin:18px 0 6px">Shop orders</h3><p>Lagos deliveries arrive in 1–2 working days; interstate in 3–5. Unopened products can be returned within 7 days.</p>
      <h3 style="margin:18px 0 6px">Pets</h3><p>Puppies are reserved with a ${S.depositPercent}% deposit and go home with a health card. A 72-hour vet-check guarantee applies.</p>
    </div>`);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-policy]')) policy(); });

  /* ---------- search ---------- */
  const INDEX = [
    ...SV.map(s => ({ g: 'Services', t: s.name, d: s.price ? naira(s.price) : 'Free', k: s.name + ' ' + s.blurb, go: () => { pending.service = s.id; location.hash = 'book'; } })),
    ...PE.map(p => ({ g: 'Pets', t: p.name, d: p.status === 'available' ? naira(p.price) : p.status, k: p.name + ' ' + p.type + ' puppy dog cat', go: () => { closeAll(); location.hash = 'pets'; setTimeout(() => petModal(p), 80); } })),
    ...PR.map(p => ({ g: 'Shop', t: p.name, d: naira(p.price), k: p.name + ' ' + p.cat, go: () => { location.hash = 'shop'; setTimeout(() => { $('#shopSearch').value = p.name; renderShop(); }, 30); } })),
    ...FQ.map(([q]) => ({ g: 'Help', t: q, d: 'FAQ', k: q, go: () => { pending.scroll = 'faq'; location.hash = 'about'; if (location.hash === '#about') route(); } })),
    ...[['Gallery', 'gallery'], ['Book an appointment', 'book'], ['About us', 'about'], ['Contact', 'contact']].map(([t, h]) => ({ g: 'Pages', t, d: '', k: t, go: () => { location.hash = h; } }))
  ];
  let results = [];
  function doSearch() {
    const q = $('#searchInput').value.trim().toLowerCase();
    if (!q) { $('#searchResults').innerHTML = '<p class="muted">Try “bridal”, “poodle” or “lipstick”.</p>'; return; }
    const words = q.split(/\s+/);
    results = INDEX.filter(x => words.every(w => x.k.toLowerCase().includes(w))).slice(0, 14);
    if (!results.length) { $('#searchResults').innerHTML = `<p class="muted">Nothing found for “${esc(q)}”. <a data-wa="Hello! I was looking for: ${esc(q)}">Ask us on WhatsApp</a></p>`; wireLinks($('#searchResults')); return; }
    let last = '';
    $('#searchResults').innerHTML = results.map((r, i) => {
      const h = r.g !== last ? `<div class="sr-group">${r.g}</div>` : ''; last = r.g;
      return `${h}<button class="sr-item" data-sr="${i}"><span>${esc(r.t)}</span><span>${esc(r.d)}</span></button>`;
    }).join('');
  }
  $('#searchInput').addEventListener('input', doSearch);
  $('#searchInput').addEventListener('keydown', e => { if (e.key === 'Enter' && results[0]) { closeLayer($('#search')); results[0].go(); } });
  $('#searchResults').addEventListener('click', e => {
    const b = e.target.closest('[data-sr]'); if (!b) return;
    closeLayer($('#search')); results[+b.dataset.sr].go();
  });
  $('#openSearch').addEventListener('click', () => { openLayer($('#search'), '#searchInput'); });
  document.addEventListener('keydown', e => {
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !openStack.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); openLayer($('#search'), '#searchInput');
    }
  });

  /* ---------- about / contact / footer ---------- */
  function initMisc() {
    $('#faqList').innerHTML = FQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
    $('#hours').innerHTML = S.hours.map(([d, h]) => `<div><dt>${esc(d)}</dt><dd>${esc(h)}</dd></div>`).join('');
    $('#yr').textContent = new Date().getFullYear();

    const cf = $('#contactForm');
    cf.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('.err', cf);
      const miss = ['name', 'reach', 'msg'].find(n => !cf[n].value.trim());
      if (miss) { err.textContent = 'Please fill in all fields.'; cf[miss].focus(); return; }
      err.textContent = '';
      const link = waLink(`${cf.topic.value}\n\n${cf.msg.value}\n\n— ${cf.name.value} (${cf.reach.value})`);
      cf.reset();
      modal(`<div class="modal-pad success"><div class="tick">${icon('check')}</div>
        <h2 id="modalTitle">Message ready</h2>
        <p class="muted">Tap below to send it to us on WhatsApp.</p>
        <div class="cta-row"><a class="btn wa" href="${link}" target="_blank" rel="noopener">${icon('wa')} Send on WhatsApp</a><button class="btn ghost" data-close>Close</button></div></div>`);
    });
    $('#news').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('input', e.target);
      if (!/^\S+@\S+\.\S+$/.test(inp.value)) { inp.focus(); toast('Please enter a valid email'); return; }
      const list = store.get('news', []); list.push(inp.value); store.set('news', list);
      inp.value = ''; toast('You’re on the list. Welcome!');
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.sec-head, .duo-card, .steps li, .pkg, .split > *, .values > div, .promise > div, .insta, .perks > div').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- boot ---------- */
  wireLinks();
  renderHome();
  renderServices();
  initPets();
  initGallery();
  initShop();
  initBooking();
  initMisc();
  saveCart();
  $('#cartCount').classList.remove('pop');
  route();
})();
