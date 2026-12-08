/* Product page (gaming PCs, workstations and accessories).
   First phone screen: photo, name, plain label with the graphics card, price, shipping and date, Google rating with date, Add to cart.
   Then two choice groups (storage, Windows) with a live price, save and email, and everything else folded away. */
(function () {
  var T = window.TQ, D = T.D, $ = T.$, $$ = T.$$, esc = T.esc;
  var p = T.find(T.param('id')), box = $('#pdp');
  if (!p) {
    box.innerHTML = '<div class="co"><h1>We couldn’t find that product</h1><a class="btn" href="gaming-pcs.html">See gaming PCs</a></div>';
    return;
  }
  var g = p.type === 'g', ws = p.type === 'w', pc = !g, sh = T.ship(p), sel = T.defaults(p), name = g ? p.short : p.name;
  document.title = name + ' | Radium PCs';
  var home = g ? ['accessories.html', 'Accessories'] : ws ? ['workstations.html', 'Workstations'] : ['gaming-pcs.html', 'Gaming PCs'];
  $$('.nav a').forEach(function (a) { if (a.getAttribute('href') === home[0]) a.setAttribute('aria-current', 'page'); });

  /* "Fits your answers" when the buyer came through the questions and the PC really matches them */
  var f = T.param('for'), bq = T.param('budget'), fits = '';
  if (pc && T.opt(T.FOR, f)) { var B = T.opt(T.BUDGET, bq); if (T.pool(f).indexOf(p) > -1 && T.inBand(p, B)) fits = T.fitsText(f, B ? bq : null); }

  var n = p.ph && p.ph.length ? Math.min(p.ph.length, 5) : 1, i, h = '';
  h += '<nav class="crumb" aria-label="Breadcrumb"><a href="' + home[0] + '">' + home[1] + '</a><span aria-hidden="true">/</span><span>' + esc(name) + '</span></nav><div class="pgrid">';
  h += '<div class="gal' + (g ? ' gear' : '') + '"><div class="track" id="track" tabindex="0" aria-label="Photos">';
  for (i = 0; i < n; i++) h += '<div class="slide">' + T.img(p, 900, { i: i, eager: !i, alt: i ? name + ', photo ' + (i + 1) : name }) + '</div>';
  h += '</div>';
  if (n > 1) {
    var dots = '', th = '';
    for (i = 0; i < n; i++) {
      dots += '<button type="button" data-g="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + n + '" aria-current="' + !i + '"></button>';
      th += '<button type="button" data-g="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + n + '" aria-current="' + !i + '">' + T.img(p, 160, { i: i, alt: '' }) + '</button>';
    }
    h += '<div class="dots">' + dots + '</div><div class="thumbs">' + th + '</div>';
  } else h += '<div class="dots"></div>';
  h += '</div>';

  h += '<div class="buy"><h1>' + esc(name) + '</h1>' +
    '<p class="lbl">' + (g ? esc(p.spec) : esc(T.label(p)) + ', <span class="gp">' + esc(/built in/.test(p.gpu) ? 'built-in graphics' : p.gpu) + '</span>') + '</p>' +
    '<p class="price" id="price">' + T.fmt(T.price(p, sel)) + '</p>' +
    '<p class="ship">' + (pc ? '<b>Ships free,</b> usually ' + (sh.rts ? 'on ' : 'by ') + sh.dm : esc(sh.long)) + '</p>' + T.rating() +
    '<button class="btn buy wide add" type="button" id="add">Add to cart</button>';
  if (pc) h += '<div class="choose">' + T.groups().map(function (gr) {
    return '<div><h2 id="g-' + gr.k + '">' + gr.label + '</h2><div class="opts" role="group" aria-labelledby="g-' + gr.k + '">' + gr.opts.map(function (o) {
      return '<button class="ans" type="button" data-k="' + gr.k + '" data-v="' + o.v + '" aria-pressed="false"><span>' + esc(o.label.replace('Windows 11 ', '')) + '</span>' + (o.add ? '<small>+' + T.fmt(o.add) + '</small>' : '') + '</button>';
    }).join('') + '</div></div>';
  }).join('') + '</div>';
  if (fits) h += '<p class="fits">' + T.icon('check') + '<span>Fits your answers: ' + esc(fits) + '</span></p>';
  h += '<div class="keep"><button class="tl" type="button" id="save" aria-pressed="false">' + T.icon('heart') + '<span>Save</span></button>' +
    '<button class="tl" type="button" id="mail" aria-expanded="false" aria-controls="mailf">' + T.icon('mail') + '<span>Email me this ' + (pc ? 'PC' : 'item') + '</span></button></div>' +
    '<form class="mailf" id="mailf" hidden novalidate><label for="em">Your email</label><input id="em" type="email" autocomplete="email" required><button class="btn" type="submit">Send</button><p class="done" role="status"></p></form></div>';

  /* everything else, folded */
  var acc = function (t, body) { return '<details class="acc"><summary>' + t + T.icon('chev') + '</summary><div class="in">' + body + '</div></details>'; };
  var tick = function (t) { return '<li>' + T.icon('check') + '<span>' + t + '</span></li>'; };
  h += '<div class="more-info">';
  if (p.fps) {
    h += acc('Estimated fps', '<table class="fps"><thead><tr><th scope="col">Game</th><th scope="col">1080p</th><th scope="col">1440p</th><th scope="col">4K</th></tr></thead><tbody>' +
      D.games.map(function (gm) { var v = p.fps[gm.k]; return '<tr><th scope="row">' + gm.name + '</th><td>' + v[0] + '</td><td>' + v[1] + '</td><td>' + v[2] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="note">Radium’s estimates at High settings.</p>');
  }
  if (ws) h += acc('Made for', '<p>' + esc(D.uses[p.use].apps) + '</p>');
  if (pc) {
    h += acc('Full specs', '<dl class="spec" id="specs"></dl>');
    h += acc('What’s in the box', '<ul class="ticks" id="inbox"></ul>');
    h += acc('Warranty and delivery', '<ul class="ticks">' + tick('3-year warranty, parts and labour') + tick('We pay shipping both ways on warranty repairs') + tick('Lifetime tech support') +
      tick('Free shipping on PCs over $1,000') + tick(p.ship === 'rts' ? 'Ready to ship: usually out the next business day (12 pm cut-off)' : 'Usually ships in 5 to 8 business days') +
      tick('Or pick up from 207 Hyde St, Yarraville, Mon to Fri, 9:30 am to 5:30 pm') + '</ul>');
  } else {
    h += acc('Details', '<dl class="spec"><div><dt>Full name</dt><dd>' + esc(p.name) + '</dd></div><div><dt>In short</dt><dd>' + esc(p.spec) + '</dd></div><div><dt>Brand</dt><dd>' + esc(p.brand) + '</dd></div></dl>');
    h += acc('Delivery', '<ul class="ticks">' + tick('Usually ships in ' + sh.lo + ' to ' + sh.hi + ' business days') + tick('Or pick up from 207 Hyde St, Yarraville, Mon to Fri, 9:30 am to 5:30 pm') + '</ul>');
  }
  var G = D.google;
  h += acc('Reviews', '<p>' + G.rating + ' out of 5 from ' + G.count + ' Google reviews of Radium, read ' + G.read + '.</p>' + G.reviews.map(function (r) {
    return '<figure class="rv">' + T.stars(r.stars) + '<blockquote>“' + esc(r.text) + '”</blockquote><figcaption>' + esc(r.name) + ', Google, ' + r.month + '</figcaption></figure>';
  }).join('') + '<a class="tl" href="' + G.url + '" target="_blank" rel="noopener">Read all reviews on Google</a>');
  h += '</div></div>';
  box.innerHTML = h;

  /* specs with plain hints, and the box list; both follow the choices */
  var DIMS = [['NR200', '185 × 292 × 376'], ['Terra', '128 × 217 × 338'], ['Fractal North', '215 × 469 × 447'], ['AP202', '205 × 461 × 350'], ['Antec C8', '240 × 485 × 464'], ['Flux', '220 × 492 × 457'],
    ['DLM 22', '220 × 430 × 400'], ['CG330', '210 × 455 × 410'], ['Focal', '205 × 395 × 400'], ['Athena', '220 × 440 × 410'], ['GC10M', '210 × 420 × 400'], ['Kudan', '210 × 410 × 395'], ['Talos', '215 × 480 × 440']];
  function dims(cs) { for (var k = 0; k < DIMS.length; k++) if (String(cs).indexOf(DIMS[k][0]) > -1) return DIMS[k][1] + ' mm'; return ''; }
  function cpuName(c) { return /^Ryzen/.test(c) ? 'AMD ' + c : /^Core/.test(c) ? 'Intel ' + c : c; }
  function gpuName(x) { return /^RTX PRO/.test(x) ? 'NVIDIA ' + x : /^RTX/.test(x) ? 'NVIDIA GeForce ' + x : /^RX/.test(x) ? 'AMD Radeon ' + x : /^Radeon/.test(x) ? 'AMD ' + x : x; }
  function renderSpecs() {
    if (!pc) return;
    var gs = T.groups(), sto = T.choice(gs[0], sel.sto), win = T.choice(gs[1], sel.win), d = dims(p.cs);
    var rows = [
      ['Graphics', gpuName(p.gpu), /built in/.test(p.gpu) ? 'Built into the processor.' : ws ? 'Speeds up video, 3D and AI work.' : 'Draws the picture. The biggest part of smooth gaming.'],
      ['Processor', cpuName(p.cpu), ws ? 'Runs your apps. More cores help with big projects.' : 'Runs games and everyday apps.'],
      ['Memory', p.ram + ' GB ' + p.ramType, 'Lets you keep lots of apps and tabs open.'],
      ['Storage', sto.label + ' NVMe SSD', ws ? 'Holds Windows, your apps and files.' : 'Holds Windows, your games and files.'],
      ['Case', p.cs, d ? 'Size ' + d + ' (W × H × D).' : 'Holds and cools every part.']
    ];
    if (p.fans) rows.push(['Fans', p.fans + ' fans', 'Move cool air through the case.']);
    rows.push(['Windows', win.label, win.v === 'none' ? 'Add it with the Windows 11 choice above.' : 'The operating system.']);
    rows.push(['Warranty', '3 years, parts and labour', 'We pay shipping both ways on repairs.']);
    $('#specs').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '<span>' + r[2] + '</span></dd></div>'; }).join('');
    $('#inbox').innerHTML = '<li>' + T.icon('check') + '<span>Your ' + esc(name) + ', built and tested in Yarraville</span></li>' +
      (win.v !== 'none' ? '<li>' + T.icon('check') + '<span>' + esc(win.label) + ', installed</span></li>' : '');
  }
  function render() {
    $$('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(String(sel[b.getAttribute('data-k')]) === b.getAttribute('data-v'))); });
    var t = T.fmt(T.price(p, sel));
    $('#price').textContent = t;
    $('#sbar b') && ($('#sbar b').textContent = t);
    renderSpecs();
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    sel[k] = k === 'sto' ? +v : v; render();
  });

  /* gallery */
  var track = $('#track');
  function mark(k) { $$('[data-g]').forEach(function (d) { d.setAttribute('aria-current', String(+d.getAttribute('data-g') === k)); }); }
  if (n > 1) {
    track.addEventListener('scroll', function () { mark(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }, { passive: true });
    box.addEventListener('click', function (e) { var d = e.target.closest('[data-g]'); if (d) { var k = +d.getAttribute('data-g'); track.scrollTo({ left: k * track.clientWidth }); mark(k); } });
  }

  /* add to cart, with a sticky bar on the phone once the main button scrolls away */
  var sbar = $('#sbar');
  sbar.innerHTML = '<span class="sn"><b>' + T.fmt(T.price(p, sel)) + '</b>' + esc(name) + '</span><button class="btn buy" type="button" data-add>Add to cart</button>';
  function add(btn) { T.cart.add(p.id, pc ? { sto: sel.sto, win: sel.win } : {}); T.open('cart', btn); }
  $('#add').addEventListener('click', function () { add(this); });
  sbar.querySelector('[data-add]').addEventListener('click', function () { add(this); });
  var addBtn = $('#add');
  function bar() { var r = addBtn.getBoundingClientRect(); sbar.hidden = r.bottom > 0; }
  window.addEventListener('scroll', bar, { passive: true }); window.addEventListener('resize', bar); bar();

  /* save and email */
  var sv = $('#save');
  function syncSave() { var on = T.isSaved(p.id); sv.setAttribute('aria-pressed', String(on)); sv.querySelector('span').textContent = on ? 'Saved' : 'Save'; }
  sv.addEventListener('click', function () { var on = T.toggleSave(p.id); syncSave(); T.toast(on ? 'Saved. Find it under the heart at the top.' : 'Removed from saved'); });
  document.addEventListener('tq:saved', syncSave);
  syncSave();
  var mf = $('#mailf');
  $('#mail').addEventListener('click', function () { var open = mf.hidden; mf.hidden = !open; this.setAttribute('aria-expanded', String(open)); if (open) $('#em').focus(); });
  mf.addEventListener('submit', function (e) {
    e.preventDefault();
    var em = $('#em'), done = mf.querySelector('.done');
    if (!em.value || !em.checkValidity()) { done.textContent = 'Please enter your email address.'; em.focus(); return; }
    done.textContent = 'Design preview: nothing was sent';
  });
  render();
})();
