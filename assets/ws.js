/* Workstations: "What work do you do?" as big photo buttons (choose one or more), then the budget. Instant results, URL state. */
(function () {
  var T = window.TQ, D = T.D, $ = T.$, $$ = T.$$;
  var USES = [['office', 'Office'], ['video', 'Video and 3D'], ['cad', 'CAD and engineering'], ['ai', 'AI and data']];
  var valid = function (u) { return USES.some(function (x) { return x[0] === u; }); };
  var st = { use: (T.param('use') || '').split(',').filter(valid), budget: T.param('budget') };
  if (!T.param('use') && !T.param('budget')) {
    var a = T.answers();
    if (a.for === 'work') st.use = ['office']; else if (a.for === 'create') st.use = T.CREATE.slice();
    if (a.for === 'work' || a.for === 'create') st.budget = a.budget;
  }
  if (!T.opt(T.BUDGET, st.budget)) st.budget = null;

  $('#uses').innerHTML = USES.map(function (u) {
    var s = D.uses[u[0]].img;
    return '<button class="tile" type="button" data-q="use" data-v="' + u[0] + '" aria-pressed="false"><span class="w"><img src="img/' + s.f + '" alt="" style="object-position:' + (s.p || '50% 50%') + '" loading="lazy" decoding="async"></span><span class="t">' + u[1] + '</span></button>';
  }).join('');

  function forOf(use) {
    if (use.length === 1 && use[0] === 'office') return 'work';
    if (use.length && use.every(function (u) { return u !== 'office'; })) return 'create';
    return null;
  }
  function match(s) {
    var B = T.opt(T.BUDGET, s.budget);
    return T.ws.filter(function (p) { return (!s.use.length || s.use.indexOf(p.use) > -1) && T.inBand(p, B); }).sort(function (x, y) { return x.price - y.price; });
  }
  function render() {
    $$('[data-q="use"]').forEach(function (b) { b.setAttribute('aria-pressed', String(st.use.indexOf(b.getAttribute('data-v')) > -1)); });
    $$('[data-q="budget"]').forEach(function (b) { b.setAttribute('aria-pressed', String(st.budget === b.getAttribute('data-v'))); });
    var m = match(st), f = forOf(st.use);
    $('#count').textContent = m.length + (m.length === 1 ? ' workstation' : ' workstations');
    var q = f && st.budget ? '&for=' + f + '&budget=' + st.budget : '';
    $('#cards').innerHTML = m.map(function (p) { return T.card(p, { q: q }); }).join('');
    var e = $('#empty');
    if (m.length) { e.hidden = true; e.innerHTML = ''; }
    else {
      var nb = match({ use: st.use, budget: null }).length;
      e.innerHTML = '<h2>No workstations in that budget</h2><div class="chips">' + (nb ? '<button class="chip" type="button" data-relax="budget">Any budget (' + nb + ')</button>' : '') + '<button class="chip" type="button" data-relax="all">Clear all</button></div>';
      e.hidden = false;
    }
    $('#clear').hidden = !(st.use.length || st.budget);
    if (f) T.setAnswers({ for: f, budget: st.budget });
    T.setURL({ use: st.use, budget: st.budget });
  }
  $('.wq').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    var v = b.getAttribute('data-v');
    if (b.getAttribute('data-q') === 'use') { var i = st.use.indexOf(v); if (i > -1) st.use.splice(i, 1); else st.use.push(v); }
    else st.budget = st.budget === v ? null : v;
    render();
  });
  $('#clear').addEventListener('click', function () { st = { use: [], budget: null }; render(); });
  $('#empty').addEventListener('click', function (e) {
    var c = e.target.closest('[data-relax]'); if (!c) return;
    if (c.getAttribute('data-relax') === 'all') st = { use: [], budget: null }; else st.budget = null;
    render();
  });
  render();
})();
