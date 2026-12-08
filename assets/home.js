/* Home: the two questions are the hero. Answers are remembered (rd-answers) and the best three matches show at once under them. */
(function () {
  var T = window.TQ, D = T.D, $ = T.$, $$ = T.$$, esc = T.esc;
  var a = T.answers();
  if (T.param('for') || T.param('budget')) a = { for: T.param('for'), budget: T.param('budget') };
  if (!T.opt(T.FOR, a.for)) a.for = null;
  if (!T.opt(T.BUDGET, a.budget)) a.budget = null;
  var PICKS = ['mecha-core', 'delta-core-black', 'talos-elite'];

  function allHref(f, b) {
    var q = b ? 'budget=' + b : '';
    if (f === 'work') return 'workstations.html?use=office' + (q ? '&' + q : '');
    if (f === 'create') return 'workstations.html?use=video,cad,ai' + (q ? '&' + q : '');
    return 'gaming-pcs.html' + (q ? '?' + q : '');
  }

  function render() {
    $$('[data-q]').forEach(function (b) { b.setAttribute('aria-pressed', a[b.getAttribute('data-q')] === b.getAttribute('data-v') ? 'true' : 'false'); });
    var head, note = '', cards, go, all, f = T.opt(T.FOR, a.for), B = T.opt(T.BUDGET, a.budget);
    var noun = f ? f.noun : 'gaming PCs', pool = T.pool(a.for), q = '';
    if (!a.for && !a.budget) {
      head = 'Our picks'; go = 'See our picks';
      cards = PICKS.map(function (id) { return T.card(T.find(id)); });
      all = '<a class="btn line" href="gaming-pcs.html">See all ' + T.gaming.length + ' gaming PCs</a>';
    } else {
      q = '&for=' + (a.for || 'game') + (a.budget ? '&budget=' + a.budget : '');
      var m = pool.filter(function (p) { return T.inBand(p, B); });
      if (m.length >= 3) {
        head = 'Best 3 of ' + m.length + (f ? '' : ' gaming PCs');
        cards = T.best3(m).map(function (p) { return T.card(p, { q: q }); });
        go = 'See ' + m.length + ' PCs';
      } else if (m.length) {
        head = m.length === 1 ? '1 match' : m.length + ' matches';
        note = 'Plus the closest just outside your budget.';
        cards = m.map(function (p) { return T.card(p, { q: q }); }).concat(T.nearest(pool, B, 3 - m.length).map(function (p) { return T.card(p, { note: p.price >= B.hi ? 'Over your budget' : 'Under your budget' }); }));
        go = m.length === 1 ? 'See 1 PC' : 'See ' + m.length + ' PCs';
      } else {
        head = 'Closest to your budget';
        note = 'No ' + noun + ' ' + (B.v === 'lt15' ? 'under $1,500' : B.v === '15to25' ? 'from $1,500 to $2,500' : 'at $2,500 and up') + '.';
        cards = T.nearest(pool, B, 3).map(function (p) { return T.card(p, { note: p.price >= B.hi ? 'Over your budget' : 'Under your budget' }); });
        go = 'See closest PCs';
      }
      var wide = m.length < 3, n = wide ? pool.length : m.length;
      all = '<a class="btn line" href="' + allHref(a.for, wide ? null : a.budget) + '">See all ' + n + ' ' + noun + '</a>';
    }
    $('#res-h').textContent = head;
    $('#res-note').textContent = note; $('#res-note').hidden = !note;
    $('#cards').innerHTML = cards.join('');
    $('#res-all').innerHTML = all;
    $('#go').textContent = go;
  }

  $('.hero').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    var k = b.getAttribute('data-q'), v = b.getAttribute('data-v');
    a[k] = a[k] === v ? null : v;
    T.setAnswers(a); render();
  });
  render();

  /* accessories row: one real product photo per category */
  var CAT = [['mon', 'Monitors', 'msi-mag-275qf-e20'], ['kb', 'Keyboards', 'yunzii-b75-pro'], ['mouse', 'Mice', 'keychron-g4'], ['head', 'Headsets', 'mchose-v9-turbo']];
  $('#cats').innerHTML = CAT.map(function (c) { return '<a class="cat" href="accessories.html?cat=' + c[0] + '"><span class="well">' + T.img(T.find(c[2]), 400, { alt: '' }) + '</span><span>' + c[1] + '</span></a>'; }).join('');

  /* trust: the real Google rating with its date, the warranty, the workshop */
  var G = D.google;
  $('#facts').innerHTML = '<li>' + T.stars(G.rating) + '<a href="' + G.url + '" target="_blank" rel="noopener">' + G.rating + ' on Google, ' + G.read + '</a></li>' +
    '<li>' + T.icon('shield') + '<span>3-year warranty, parts and labour</span></li>' +
    '<li>' + T.icon('pin') + '<span>Pick up from 207 Hyde St, Yarraville</span></li>';
})();
