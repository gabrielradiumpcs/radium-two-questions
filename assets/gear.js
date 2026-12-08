/* Accessories: category and budget as big buttons. Filtering is instant on the same page (no reload), state in the URL. */
(function () {
  var T = window.TQ, $ = T.$, $$ = T.$$;
  var CAT = [['mon', 'Monitors', 'msi-mag-275qf-e20'], ['kb', 'Keyboards', 'yunzii-b75-pro'], ['mouse', 'Mice', 'keychron-g4'], ['head', 'Headsets', 'mchose-v9-turbo']];
  var st = { cat: T.param('cat'), budget: T.param('budget') };
  if (!CAT.some(function (c) { return c[0] === st.cat; })) st.cat = null;
  if (!T.opt(T.GBUDGET, st.budget)) st.budget = null;

  $('#cats').innerHTML = CAT.map(function (c) {
    return '<button class="tile" type="button" data-q="cat" data-v="' + c[0] + '" aria-pressed="false"><span class="w">' + T.img(T.find(c[2]), 300, { alt: '' }) + '</span><span class="t">' + c[1] + '</span></button>';
  }).join('');

  function match(s) {
    var B = T.opt(T.GBUDGET, s.budget);
    return T.gear.filter(function (x) { return (!s.cat || x.cat === s.cat) && T.inBand(x, B); }).sort(function (x, y) { return x.price - y.price; });
  }
  function render() {
    $$('.gtop [data-q]').forEach(function (b) { b.setAttribute('aria-pressed', String(st[b.getAttribute('data-q')] === b.getAttribute('data-v'))); });
    var m = match(st);
    $('#count').textContent = m.length + (m.length === 1 ? ' accessory' : ' accessories');
    $('#cards').innerHTML = m.map(function (x) { return T.card(x); }).join('');
    var e = $('#empty');
    if (m.length) { e.hidden = true; e.innerHTML = ''; }
    else {
      var nb = match({ cat: st.cat, budget: null }).length, nc = match({ cat: null, budget: st.budget }).length;
      e.innerHTML = '<h2>Nothing in that budget</h2><div class="chips">' + (nb ? '<button class="chip" type="button" data-relax="budget">Any budget (' + nb + ')</button>' : '') +
        (nc ? '<button class="chip" type="button" data-relax="cat">All accessories (' + nc + ')</button>' : '') + '</div>';
      e.hidden = false;
    }
    $('#clear').hidden = !(st.cat || st.budget);
    T.setURL({ cat: st.cat, budget: st.budget });
  }
  $('.gtop').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    var k = b.getAttribute('data-q'), v = b.getAttribute('data-v');
    st[k] = st[k] === v ? null : v; render();
  });
  $('#clear').addEventListener('click', function () { st = { cat: null, budget: null }; render(); });
  $('#empty').addEventListener('click', function (e) { var c = e.target.closest('[data-relax]'); if (c) { st[c.getAttribute('data-relax')] = null; render(); } });
  render();
})();
