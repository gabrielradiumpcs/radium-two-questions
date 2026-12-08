/* Two Questions (R7): shared helpers, header, footer, search, saved list, cart drawer, theme toggle and in-app browser bar.
   Loaded at the top of <body> so the header is in place before first paint; the footer and sheets mount on DOMContentLoaded.
   Ship dates, prices and the Google rating follow Flagship's helpers (site.js); everything else is new. */
(function () {
  var D = window.RD_DATA, doc = document, root = doc.documentElement;
  var T = window.TQ = {};
  T.D = D;
  T.$ = function (s, el) { return (el || doc).querySelector(s); };
  T.$$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  T.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  T.fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  T.param = function (k) { return new URLSearchParams(location.search).get(k); };
  T.get = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  T.set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  T.icon = function (n, cls) { return '<svg class="' + (cls || 'ic') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var $ = T.$, $$ = T.$$, esc = T.esc;

  /* ---------- catalogue ---------- */
  T.gaming = D.products.filter(function (p) { return p.type !== 'w'; });
  T.ws = D.products.filter(function (p) { return p.type === 'w'; });
  T.gear = D.gear;
  T.find = function (id) { var all = D.products.concat(D.gear); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; };
  T.url = function (p) { return 'product.html?id=' + encodeURIComponent(p.id); };
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  T.med = function (p, i) { var v = []; for (var k in p.fps) v.push(p.fps[k][i]); return med(v); };
  /* the shared plain-label rule: 4K if the 4K median is 60+, else 1440p if the 1440p median is 90+, else 1080p */
  T.screen = function (p) { if (!p.fps) return 0; return T.med(p, 2) >= 60 ? 2160 : T.med(p, 1) >= 90 ? 1440 : 1080; };
  T.label = function (p) {
    if (p.type === 'w') return D.uses[p.use].name;
    if (p.type === 'g') return p.spec;
    var s = T.screen(p); return s === 2160 ? '4K gaming' : s === 1440 ? 'Smooth 1440p gaming' : 'Smooth 1080p gaming';
  };
  T.isSmall = function (p) { return /NR200|Terra|ITX/i.test(p.cs || ''); };
  T.isWhite = function (p) { return /white|light/i.test((p.cs || '') + ' ' + p.name); };

  /* ---------- the two answers ---------- */
  T.FOR = [
    { v: 'game', label: 'Gaming', noun: 'gaming PCs' },
    { v: 'work', label: 'Work and study', noun: 'work and study PCs' },
    { v: 'create', label: 'Creative work', sub: 'Video, CAD, AI', noun: 'creative PCs' }
  ];
  T.BUDGET = [
    { v: 'lt15', label: 'Under $1,500', show: 'Under $1,500', lo: 0, hi: 1500 },
    { v: '15to25', label: '$1,500 to $2,500', show: '$1,500–$2,500', lo: 1500, hi: 2500 },
    { v: '25up', label: '$2,500 and up', show: '$2,500 and up', lo: 2500, hi: 1e9 }
  ];
  T.GBUDGET = [
    { v: 'lt100', label: 'Under $100', show: 'Under $100', lo: 0, hi: 100 },
    { v: '100to250', label: '$100 to $250', show: '$100–$250', lo: 100, hi: 250 },
    { v: '250up', label: '$250 and up', show: '$250 and up', lo: 250, hi: 1e9 }
  ];
  T.opt = function (list, v) { for (var i = 0; i < list.length; i++) if (list[i].v === v) return list[i]; return null; };
  T.inBand = function (p, b) { return !b || (p.price >= b.lo && p.price < b.hi); };
  T.CREATE = ['video', 'cad', 'ai'];
  T.pool = function (f) {
    if (f === 'work') return T.ws.filter(function (p) { return p.use === 'office'; });
    if (f === 'create') return T.ws.filter(function (p) { return p.use !== 'office'; });
    return T.gaming;
  };
  T.answers = function () { var a = T.get('rd-answers', {}); return a && typeof a === 'object' ? a : {}; };
  T.setAnswers = function (a) { T.set('rd-answers', { for: a.for || null, budget: a.budget || null }); };
  T.fitsText = function (f, b) {
    var x = T.opt(T.FOR, f), y = T.opt(T.BUDGET, b), parts = [];
    if (x) parts.push(x.label);
    if (y) parts.push(y.v === 'lt15' ? 'under $1,500' : y.label);
    return parts.join(', ');
  };
  /* best three: split the matches into price thirds and take the best value from each (estimated 1440p fps per dollar for gaming) */
  T.best3 = function (list) {
    list = list.slice().sort(function (a, b) { return a.price - b.price; });
    if (list.length <= 3) return list;
    var out = [], n = list.length;
    for (var i = 0; i < 3; i++) {
      var seg = list.slice(Math.floor(i * n / 3), Math.floor((i + 1) * n / 3));
      if (seg[0].fps) seg.sort(function (a, b) { return T.med(b, 1) / b.price - T.med(a, 1) / a.price; });
      out.push(seg[0]);
    }
    return out;
  };
  T.nearest = function (pool, b, n) {
    return pool.filter(function (p) { return !T.inBand(p, b); }).map(function (p) { return { p: p, d: p.price < b.lo ? b.lo - p.price : p.price - b.hi }; })
      .sort(function (x, y) { return x.d - y.d; }).slice(0, n).map(function (x) { return x.p; });
  };

  /* ---------- delivery dates (ported from Flagship) ---------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
  function dstr(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  T.ship = function (p) {
    var now = new Date(), lo = 5, hi = 8, a;
    if (p.ship === 'rts') { a = addBiz(now, now.getHours() < 12 && now.getDay() % 6 ? 1 : 2); return { rts: true, date: a, d: dstr(a), dm: a.getDate() + ' ' + MON[a.getMonth()], short: 'Usually ships ' + dstr(a), long: 'Ready to ship, usually ships ' + dstr(a) }; }
    if (p.ship === 'acc') { lo = 1; hi = 3; }
    if (p.ship === 'mon') { lo = 3; hi = 5; }
    a = addBiz(now, hi);
    return { rts: false, date: a, d: dstr(a), dm: a.getDate() + ' ' + MON[a.getMonth()], short: 'Usually ships by ' + dstr(a), long: 'Usually ships by ' + dstr(a), lo: lo, hi: hi };
  };

  /* ---------- price: two choice groups only (storage, Windows) ---------- */
  T.groups = function () { return [{ k: 'sto', label: 'Storage', opts: D.up.sto }, { k: 'win', label: 'Windows 11', opts: D.up.win }]; };
  T.defaults = function (p) { return p.type === 'g' ? {} : { sto: 1, win: 'none' }; };
  T.choice = function (g, v) { for (var i = 0; i < g.opts.length; i++) if (String(g.opts[i].v) === String(v)) return g.opts[i]; return g.opts[0]; };
  T.price = function (p, sel) {
    if (p.type === 'g') return p.price;
    var t = p.price; T.groups().forEach(function (g) { t += T.choice(g, sel && sel[g.k]).add; }); return t;
  };
  T.selText = function (p, sel) {
    if (p.type === 'g') return p.spec;
    var gs = T.groups(), s = T.choice(gs[0], sel.sto), w = T.choice(gs[1], sel.win);
    return s.label + ' storage, ' + (w.v === 'none' ? 'no Windows' : w.label);
  };

  /* ---------- photos ---------- */
  T.img = function (p, w, o) {
    o = o || {};
    var alt = esc(o.alt === undefined ? p.name : o.alt), load = o.eager ? ' fetchpriority="high"' : ' loading="lazy"';
    if (p.ph && p.ph.length) return '<img src="' + p.ph[o.i || 0] + '?width=' + w + '" alt="' + alt + '" width="' + w + '" height="' + w + '"' + load + ' decoding="async">';
    var s = p.img || D.stills.frac;
    return '<img class="cv" src="img/' + s.f + '" alt="' + alt + '" style="object-position:' + (s.p || '50% 50%') + '"' + load + ' decoding="async">';
  };
  T.still = function (k, alt) { var s = D.stills[k]; return '<img class="cv" src="img/' + s.f + '" alt="' + esc(alt === undefined ? s.alt : alt) + '" style="object-position:' + (s.p || '50% 50%') + '" loading="lazy" decoding="async">'; };

  /* ---------- product card ---------- */
  T.card = function (p, o) {
    o = o || {};
    var g = p.type === 'g', sh = T.ship(p);
    return '<a class="card' + (g ? ' gcard' : '') + '" href="' + T.url(p) + (o.q || '') + '"><span class="well">' + T.img(p, 400, { alt: '' }) + '</span><span class="info">' +
      '<span class="nm">' + esc(g ? p.short : p.name) + '</span>' +
      (g ? '<span class="gp">' + esc(p.spec) + '</span>' : '<span class="lb">' + esc(T.label(p)) + '</span><span class="gp">' + esc(p.gpu) + '</span>') +
      '<span class="pr">' + T.fmt(p.price) + '</span><span class="dl">' + esc(sh.short) + '</span>' +
      (o.note ? '<span class="ov">' + esc(o.note) + '</span>' : '') + '</span></a>';
  };
  T.stars = function (n) {
    var s = '', i; for (i = 0; i < 5; i++) s += '<svg aria-hidden="true"><use href="#i-star"/></svg>';
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars" style="position:relative"><span class="off" style="display:inline-flex;gap:2px">' + s + '</span>' +
      '<span style="position:absolute;inset:0;overflow:hidden;display:inline-flex;gap:2px;width:' + (n / 5 * 100) + '%">' + s + '</span></span>';
  };
  T.rating = function () { var G = D.google; return '<a class="grt" href="' + G.url + '" target="_blank" rel="noopener">' + T.stars(G.rating) + '<span>' + G.rating + ' on Google, ' + G.read + '</span></a>'; };

  /* ---------- URL state ---------- */
  T.setURL = function (o) {
    var q = new URLSearchParams();
    Object.keys(o).forEach(function (k) { var v = o[k]; if (Array.isArray(v)) v = v.join(','); if (v) q.set(k, v); });
    if (T.param('inapp')) q.set('inapp', T.param('inapp'));
    var s = q.toString().replace(/%2C/g, ','); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  };

  /* ---------- header ---------- */
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></symbol>' +
    '<symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></symbol>' +
    '<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></symbol>' +
    '<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></symbol>' +
    '<symbol id="i-moon" viewBox="0 0 24 24"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/></symbol>' +
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>' +
    '<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></symbol>' +
    '<symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11Z"/><circle cx="12" cy="10" r="2.2"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><path d="M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8Z"/></symbol>' +
    '</svg>';
  var NAV = [['gaming', 'gaming-pcs.html', 'Gaming PCs'], ['ws', 'workstations.html', 'Workstations'], ['gear', 'accessories.html', 'Accessories']];
  var here = doc.body.getAttribute('data-page') || '';
  function navHtml(cls) { return '<nav class="nav ' + cls + '" aria-label="Shop">' + NAV.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === here ? ' aria-current="page"' : '') + '>' + n[2] + '</a>'; }).join('') + '</nav>'; }
  var LOGO = '<img class="l1" src="logo/radium-lockup-dark-ink.png" alt="Radium PCs" width="89" height="34"><img class="l2" src="logo/radium-lockup-light-ink.png" alt="Radium PCs" width="89" height="34">';
  doc.body.insertAdjacentHTML('afterbegin', SPRITE +
    '<div class="inapp" id="inapp" role="region" aria-label="Open in your browser" hidden><p>For a faster checkout, open this page in your browser</p><button class="lnk" type="button" id="copylink">Copy link</button><button class="ib" type="button" id="inappx" aria-label="Dismiss">' + T.icon('close') + '</button></div>' +
    '<header class="hd"><div class="wrap"><div class="hd-row"><a class="logo" href="index.html" aria-label="Radium PCs, home">' + LOGO + '</a>' + navHtml('') +
    '<button class="sbox" type="button" data-open="search">' + T.icon('search') + 'Search PCs and accessories</button>' +
    '<button class="ib s-ph" type="button" data-open="search" aria-label="Search">' + T.icon('search') + '</button>' +
    '<button class="ib" type="button" data-open="saved" aria-label="Saved">' + T.icon('heart') + '<span class="cnt sv" hidden></span></button>' +
    '<button class="ib" type="button" id="themebtn">' + T.icon('moon', 'ic moon') + T.icon('sun', 'ic sun') + '</button>' +
    '<button class="ib" type="button" data-open="cart" aria-label="Cart">' + T.icon('bag') + '<span class="cnt" hidden></span></button>' +
    '</div>' + navHtml('nav-ph') + '</div></header>');

  /* ---------- light / dark ---------- */
  var tb = $('#themebtn');
  function syncTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    tb.setAttribute('aria-pressed', dark ? 'true' : 'false');
    tb.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  tb.addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('rd-theme', t); } catch (e) {}
    syncTheme();
  });
  syncTheme();

  /* ---------- open-in-browser bar ---------- */
  var ua = navigator.userAgent || '', ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  if ((/Instagram|FBAN|FBAV|; wv\)/.test(ua) || T.param('inapp') === '1') && !ss('rd-inapp-off')) $('#inapp').hidden = false;
  $('#inappx').addEventListener('click', function () { ss('rd-inapp-off', '1'); $('#inapp').hidden = true; });
  $('#copylink').addEventListener('click', function () {
    var b = this, url = location.href.replace(/([?&])inapp=1&?/, '$1').replace(/[?&]$/, ''), ok = function () { b.textContent = 'Copied'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { fallback(url); ok(); });
    else { fallback(url); ok(); }
  });
  function fallback(text) { var t = doc.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; doc.body.appendChild(t); t.select(); try { doc.execCommand('copy'); } catch (e) {} t.remove(); }

  /* ---------- sheets ---------- */
  var openEl = null, opener = null, scrim;
  T.open = function (id, from) {
    if (openEl) T.close(true);
    var el = doc.getElementById(id); if (!el) return;
    opener = from || doc.activeElement; openEl = el;
    if (el.classList.contains('qp')) { el.classList.add('on'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); }
    else el.hidden = false;
    scrim.hidden = false; doc.body.style.overflow = 'hidden';
    if (id === 'search') { renderSearch(); setTimeout(function () { $('#q').focus(); }, 30); }
    else if (id === 'cart') { T.renderCart(); focusFirst(el); }
    else if (id === 'saved') { renderSaved(); focusFirst(el); }
    else focusFirst(el);
  };
  function focusFirst(el) { setTimeout(function () { var f = el.querySelector('button,a[href],input'); f && f.focus(); }, 30); }
  T.close = function (quiet) {
    if (!openEl) return;
    if (openEl.classList.contains('qp')) { openEl.classList.remove('on'); openEl.removeAttribute('role'); openEl.removeAttribute('aria-modal'); }
    else openEl.hidden = true;
    openEl = null; scrim.hidden = true; doc.body.style.overflow = '';
    if (!quiet && opener && opener.focus) opener.focus();
  };
  doc.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); T.open(o.getAttribute('data-open'), o); return; }
    if (e.target.closest('[data-close]') || e.target === scrim) T.close();
  });
  doc.addEventListener('keydown', function (e) {
    if (!openEl) return;
    if (e.key === 'Escape') { T.close(); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href],button:not([disabled]),input', openEl).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  T.toast = function (msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(T._tt); T._tt = setTimeout(function () { t.hidden = true; }, 2400);
  };

  /* ---------- search with plain-word synonyms ---------- */
  var CATW = { mon: 'monitor', kb: 'keyboard', mouse: 'mouse', head: 'headset' };
  function isPC(x) { return x.type !== 'g'; }
  var SYN = [
    [/^(small|smaller|mini|itx|sff|compact|tiny)$/, function (x) { return isPC(x) && T.isSmall(x); }],
    [/^(white|light)$/, function (x) { return isPC(x) ? T.isWhite(x) : /white/i.test(x.name); }],
    [/^(stream|streams|streaming|streamer)$/, function (x) { return x.fps && T.screen(x) >= 1440; }],
    [/^4k$/, function (x) { return T.screen(x) === 2160; }],
    [/^1440p?$/, function (x) { return T.screen(x) === 1440 || (x.type === 'g' && /1440p/.test(x.spec)); }],
    [/^1080p?$/, function (x) { return T.screen(x) === 1080 || (x.type === 'g' && /1080p/.test(x.spec)); }],
    [/^(cheap|cheapest|budget|affordable|entry)$/, function (x) { return isPC(x) ? x.price < 1500 : x.price < 100; }],
    [/^(office|work|study|school|student|business|home|everyday)$/, function (x) { return x.use === 'office'; }],
    [/^(video|editing|edit|editor|premiere|resolve|davinci|3d|blender|render|rendering|creator|creative)$/, function (x) { return x.use === 'video'; }],
    [/^(cad|engineering|solidworks|revit|autocad)$/, function (x) { return x.use === 'cad'; }],
    [/^(ai|ml|data|python|pytorch|matlab)$/, function (x) { return x.use === 'ai'; }],
    [/^(ready|fast|quick|now|stock|instock)$/, function (x) { return x.ship === 'rts'; }],
    [/^(monitor|monitors|screen|screens|display|displays)$/, function (x) { return x.cat === 'mon'; }],
    [/^(keyboard|keyboards)$/, function (x) { return x.cat === 'kb'; }],
    [/^(mouse|mice)$/, function (x) { return x.cat === 'mouse'; }],
    [/^(headset|headsets|headphones|headphone|earbuds|iem|iems)$/, function (x) { return x.cat === 'head'; }],
    [/^(gaming|game|games|gamer)$/, function (x) { return x.type === undefined; }],
    [/^(workstation|workstations)$/, function (x) { return x.type === 'w'; }],
    [/^(pc|pcs|computer|computers|desktop|desktops|tower)$/, isPC],
    [/^(accessory|accessories|gear|peripherals)$/, function (x) { return x.type === 'g'; }]
  ];
  function hay(x) {
    var s = x.type === 'g' ? [x.name, x.spec, CATW[x.cat]] : [x.name, x.gpu, x.cpu, x.cs, T.label(x), x.type === 'w' ? D.uses[x.use].apps : ''];
    return ' ' + s.join(' ').toLowerCase().replace(/[^a-z0-9.]+/g, ' ') + ' ';
  }
  T.search = function (q) {
    var toks = String(q).toLowerCase().replace(/[^a-z0-9.\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (!toks.length) return null;
    var hit = function (x) {
      var h = hay(x);
      return toks.every(function (t) {
        for (var i = 0; i < SYN.length; i++) if (SYN[i][0].test(t)) return !!SYN[i][1](x) || h.indexOf(' ' + t + ' ') > -1;
        return t.length <= 2 ? h.indexOf(' ' + t + ' ') > -1 : h.indexOf(t) > -1;
      });
    };
    var byP = function (a, b) { return a.price - b.price; };
    return { pcs: D.products.filter(hit).sort(byP), gear: D.gear.filter(hit).sort(byP) };
  };
  function srow(x) {
    return '<a class="srow" href="' + T.url(x) + '"><span class="well">' + T.img(x, 160, { alt: '' }) + '</span><span><b>' + esc(x.short || x.name) + '</b><span>' + esc(x.type === 'g' ? x.spec : T.label(x) + ', ' + x.gpu) + '</span></span><em>' + T.fmt(x.price) + '</em></a>';
  }
  var TRY = '<div class="chips"><button class="chip" type="button" data-sq="small pc">Small PCs</button><a class="chip" href="gaming-pcs.html?budget=lt15">Gaming under $1,500</a><a class="chip" href="accessories.html?cat=mon">Monitors</a></div>';
  function renderSearch() {
    var q = $('#q').value.trim(), box = $('#sres'), r = T.search(q);
    if (!r) { box.innerHTML = '<div class="chips"><button class="chip" type="button" data-sq="small pc">Small PCs</button><button class="chip" type="button" data-sq="white">White PCs</button><a class="chip" href="gaming-pcs.html?ship=rts">Ready to ship</a><a class="chip" href="workstations.html">Workstations</a><a class="chip" href="accessories.html?cat=mon">Monitors</a></div>'; return; }
    if (!r.pcs.length && !r.gear.length) { box.innerHTML = '<div class="smiss"><p>Nothing for “' + esc(q) + '”. Try:</p>' + TRY + '</div>'; return; }
    var h = '';
    if (r.pcs.length) h += '<div class="sgrp"><h3>PCs (' + r.pcs.length + ')</h3>' + r.pcs.slice(0, 8).map(srow).join('') + '</div>';
    if (r.gear.length) h += '<div class="sgrp"><h3>Accessories (' + r.gear.length + ')</h3>' + r.gear.slice(0, 6).map(srow).join('') + '</div>';
    box.innerHTML = h;
  }

  /* ---------- saved list ---------- */
  T.saved = function () { var s = T.get('rd-saved', []); return Array.isArray(s) ? s.filter(function (id) { return T.find(id); }) : []; };
  T.isSaved = function (id) { return T.saved().indexOf(id) > -1; };
  T.toggleSave = function (id) { var s = T.saved(), i = s.indexOf(id); if (i > -1) s.splice(i, 1); else s.unshift(id); T.set('rd-saved', s); syncSaved(); return i < 0; };
  function syncSaved() {
    var n = T.saved().length;
    $$('.cnt.sv').forEach(function (c) { c.textContent = n; c.hidden = !n; });
    $$('[data-open="saved"]').forEach(function (b) { b.setAttribute('aria-label', 'Saved, ' + n + (n === 1 ? ' item' : ' items')); });
  }
  function renderSaved() {
    var s = T.saved(), box = $('#savedb');
    box.innerHTML = s.length ? s.map(function (id) { var x = T.find(id); return '<div class="cl"><a class="well" href="' + T.url(x) + '" tabindex="-1">' + T.img(x, 200, { alt: '' }) + '</a><div><h3><a href="' + T.url(x) + '">' + esc(x.short || x.name) + '</a></h3><p>' + esc(x.type === 'g' ? x.spec : T.label(x)) + '</p><div class="lr"><span class="lp">' + T.fmt(x.price) + '</span><button class="tl" type="button" data-unsave="' + x.id + '">Remove</button></div></div></div>'; }).join('')
      : '<div class="cempty"><p>Nothing saved yet</p><a class="btn line" href="gaming-pcs.html">See gaming PCs</a></div>';
  }

  /* ---------- cart (localStorage rd-cart) ---------- */
  var cart = T.get('rd-cart', []);
  cart = (Array.isArray(cart) ? cart : []).filter(function (l) { return l && T.find(l.pid); });
  function saveCart() { T.set('rd-cart', cart); T.renderCart(); }
  T.cart = {
    add: function (pid, sel) {
      var k = JSON.stringify(sel || {}), l = cart.filter(function (x) { return x.pid === pid && JSON.stringify(x.sel || {}) === k; })[0];
      if (l) l.qty = (l.qty || 1) + 1; else cart.push({ id: 'l' + Date.now().toString(36), pid: pid, sel: sel || {}, qty: 1 });
      saveCart();
    },
    count: function () { return cart.reduce(function (s, l) { return s + (l.qty || 1); }, 0); },
    total: function () { return cart.reduce(function (s, l) { return s + T.price(T.find(l.pid), l.sel) * (l.qty || 1); }, 0); }
  };
  T.renderCart = function () {
    var n = T.cart.count();
    $$('.cnt:not(.sv)').forEach(function (c) { c.textContent = n; c.hidden = !n; });
    $$('[data-open="cart"]').forEach(function (b) { b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items')); });
    var body = $('#cartb'), foot = $('#cartf');
    if (!body) return;
    if (!n) {
      body.innerHTML = '<div class="cempty"><p>Your cart is empty</p><a class="btn line" href="gaming-pcs.html">Gaming PCs</a><a class="btn line" href="accessories.html">Accessories</a></div>';
      foot.hidden = true; return;
    }
    var latest = null, pc = false;
    body.innerHTML = cart.map(function (l) {
      var p = T.find(l.pid), sh = T.ship(p), q = l.qty || 1;
      if (p.type !== 'g') pc = true;
      if (!latest || sh.date > latest.date) latest = sh;
      return '<div class="cl"><a class="well" href="' + T.url(p) + '" tabindex="-1">' + T.img(p, 200, { alt: '' }) + '</a><div><h3><a href="' + T.url(p) + '">' + esc(p.short || p.name) + '</a></h3>' +
        '<p>' + esc(T.selText(p, l.sel)) + '</p><div class="lr"><span class="qty"><button type="button" data-qty="-1" data-line="' + l.id + '" aria-label="' + (q > 1 ? 'One fewer' : 'Remove') + ' ' + esc(p.short || p.name) + '">−</button><span aria-label="Quantity">' + q + '</span>' +
        '<button type="button" data-qty="1" data-line="' + l.id + '" aria-label="One more ' + esc(p.short || p.name) + '">+</button></span><span class="lp">' + T.fmt(T.price(p, l.sel) * q) + '</span></div></div></div>';
    }).join('');
    var tot = T.cart.total();
    foot.hidden = false;
    foot.innerHTML = '<div class="sums">' + (pc ? '<div><span>Shipping</span><b>Free</b></div>' : '<div><span>Shipping cost shown before you pay</span></div>') +
      '<div><span>' + esc(latest.short) + '</span></div>' +
      '<div class="tot"><span>Total</span><span>' + T.fmt(tot) + '</span></div><div class="gst"><span>Includes GST of ' + T.fmt(tot / 11) + '</span></div></div>' +
      '<a class="btn buy wide" href="checkout.html">Checkout</a><a class="btn line wide" href="checkout.html?express=1">Express checkout</a>';
  };

  /* ---------- end of page: footer, sheets, toast ---------- */
  doc.addEventListener('DOMContentLoaded', function () {
    doc.body.insertAdjacentHTML('beforeend',
      '<footer class="ft"><div class="wrap ft-g"><a class="logo" href="index.html" aria-label="Radium PCs, home">' + LOGO + '</a>' +
      '<nav aria-label="Footer"><a href="gaming-pcs.html">Gaming PCs</a><a href="workstations.html">Workstations</a><a href="accessories.html">Accessories</a></nav>' +
      '<div><p>207 Hyde St, Yarraville VIC 3013, <a href="tel:1300935884">1300 935 884</a></p><p class="demo">Design preview, orders switched off</p></div></div></footer>' +
      '<div class="scrim" id="scrim" hidden></div>' +
      '<div class="sheet top" id="search" role="dialog" aria-modal="true" aria-label="Search" hidden><form class="sform" role="search" id="sform"><label class="sr" for="q">Search PCs and accessories</label>' +
      '<input id="q" type="search" placeholder="Search PCs and accessories" autocomplete="off" enterkeyhint="search"><button class="ib" type="button" data-close aria-label="Close search">' + T.icon('close') + '</button></form><div class="sh-b" id="sres" aria-live="polite"></div></div>' +
      '<div class="sheet side" id="saved" role="dialog" aria-modal="true" aria-labelledby="saved-h" hidden><div class="sh-h"><h2 id="saved-h">Saved</h2><button class="ib" type="button" data-close aria-label="Close saved list">' + T.icon('close') + '</button></div><div class="sh-b" id="savedb"></div></div>' +
      '<div class="sheet side" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-h" hidden><div class="sh-h"><h2 id="cart-h">Your cart</h2><button class="ib" type="button" data-close aria-label="Close cart">' + T.icon('close') + '</button></div><div class="sh-b" id="cartb"></div><div class="sh-f" id="cartf" hidden></div></div>' +
      '<div class="toast" id="toast" role="status" hidden></div>');
    scrim = $('#scrim');
    $('#q').addEventListener('input', renderSearch);
    $('#sform').addEventListener('submit', function (e) {
      e.preventDefault(); var r = T.search($('#q').value.trim()), x = r && (r.pcs[0] || r.gear[0]); if (x) location.href = T.url(x);
    });
    $('#sres').addEventListener('click', function (e) { var c = e.target.closest('[data-sq]'); if (c) { $('#q').value = c.getAttribute('data-sq'); renderSearch(); $('#q').focus(); } });
    $('#savedb').addEventListener('click', function (e) { var u = e.target.closest('[data-unsave]'); if (u) { T.toggleSave(u.getAttribute('data-unsave')); renderSaved(); doc.dispatchEvent(new CustomEvent('tq:saved')); var f = $('#savedb button,#savedb a'); f && f.focus(); } });
    $('#cartb').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qty]'); if (!b) return;
      var id = b.getAttribute('data-line'), d = +b.getAttribute('data-qty');
      cart = cart.map(function (l) { if (l.id === id) l.qty = (l.qty || 1) + d; return l; }).filter(function (l) { return l.qty > 0; });
      saveCart();
      var again = $('#cartb [data-line="' + id + '"][data-qty="' + d + '"]') || $('#cartb button,#cartb a'); again && again.focus();
    });
    T.renderCart(); syncSaved();
  });
})();
