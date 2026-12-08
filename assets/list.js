/* Gaming collection: the two answers sit in a sticky bar (phone) or a side column (desktop), plus an optional screen answer
   and Ready to ship. Results update instantly on the same page; state lives in the URL (history.replaceState). */
(function () {
  var T = window.TQ, $ = T.$, $$ = T.$$, esc = T.esc;
  var SCR = { '1080': 1080, '1440': 1440, '4k': 2160 };
  var st = { budget: T.param('budget'), screen: T.param('screen'), ship: T.param('ship') };
  if (!T.param('budget') && !T.param('screen') && !T.param('ship')) { var a = T.answers(); if (!a.for || a.for === 'game') st.budget = a.budget || null; }
  if (!T.opt(T.BUDGET, st.budget)) st.budget = null;
  if (!SCR[st.screen]) st.screen = null;
  if (st.ship !== 'rts') st.ship = null;

  function match(s) {
    var B = T.opt(T.BUDGET, s.budget);
    return T.gaming.filter(function (p) { return T.inBand(p, B) && (!s.screen || T.screen(p) === SCR[s.screen]) && (!s.ship || p.ship === 'rts'); })
      .sort(function (x, y) { return x.price - y.price || x.name.localeCompare(y.name); });
  }
  function with_(k, v) { var o = { budget: st.budget, screen: st.screen, ship: st.ship }; o[k] = v; return o; }
  function plural(n) { return n + (n === 1 ? ' PC' : ' PCs'); }

  function render() {
    $$('#qp [data-q]').forEach(function (b) { var k = b.getAttribute('data-q'); b.setAttribute('aria-pressed', k === 'for' ? String(b.getAttribute('data-v') === 'game') : String(st[k] === b.getAttribute('data-v'))); });
    var m = match(st), B = T.opt(T.BUDGET, st.budget);
    var sum = ['Gaming', B ? B.show : 'any budget'];
    if (st.screen) sum.push(st.screen === '4k' ? '4K' : st.screen + 'p');
    if (st.ship) sum.push('ready to ship');
    $('#sum').textContent = sum.join(', ');
    $('#count').textContent = plural(m.length);
    $('#show').textContent = m.length ? 'Show ' + plural(m.length) : 'Show results';
    var q = st.budget ? '&for=game&budget=' + st.budget : '';
    $('#cards').innerHTML = m.map(function (p) { return T.card(p, { q: q }); }).join('');
    var empty = $('#empty');
    if (m.length) { empty.hidden = true; empty.innerHTML = ''; }
    else {
      var chips = [];
      if (st.screen) chips.push(['screen', 'Any screen', match(with_('screen', null)).length]);
      if (st.budget) chips.push(['budget', 'Any budget', match(with_('budget', null)).length]);
      if (st.ship) chips.push(['ship', 'Not just ready to ship', match(with_('ship', null)).length]);
      empty.innerHTML = '<h2>Nothing matches all of that</h2><div class="chips">' + chips.filter(function (c) { return c[2]; }).map(function (c) { return '<button class="chip" type="button" data-relax="' + c[0] + '">' + c[1] + ' (' + c[2] + ')</button>'; }).join('') +
        '<button class="chip" type="button" data-relax="all">Clear all</button></div>';
      empty.hidden = false;
    }
    $('#clear').hidden = !(st.budget || st.screen || st.ship);
    T.setURL({ budget: st.budget, screen: st.screen, ship: st.ship });
  }

  $('#qp').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    var k = b.getAttribute('data-q'), v = b.getAttribute('data-v');
    if (k === 'for') {
      if (v === 'game') return;
      T.setAnswers({ for: v, budget: st.budget });
      location.href = 'workstations.html?use=' + (v === 'work' ? 'office' : T.CREATE.join(',')) + (st.budget ? '&budget=' + st.budget : '');
      return;
    }
    st[k] = st[k] === v ? null : v;
    if (k === 'budget') T.setAnswers({ for: 'game', budget: st.budget });
    render();
  });
  $('#clear').addEventListener('click', function () { st = { budget: null, screen: null, ship: null }; T.setAnswers({ for: 'game', budget: null }); render(); });
  $('#empty').addEventListener('click', function (e) {
    var c = e.target.closest('[data-relax]'); if (!c) return;
    var k = c.getAttribute('data-relax');
    if (k === 'all') st = { budget: null, screen: null, ship: null }; else st[k] = null;
    if (k === 'all' || k === 'budget') T.setAnswers({ for: 'game', budget: st.budget });
    render();
  });
  render();
})();
