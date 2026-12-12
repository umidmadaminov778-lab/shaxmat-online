// Durak dvigateli: podkidnoy va perevodnoy, 36 karta, 2-4 o'yinchi + bot
// Karta: 0..35, mast = floor(id/9) (0♠ 1♣ 2♥ 3♦), qiymat = id%9 + 6 (6..14)
var Durak = (function () {
  function suit(c) { return (c / 9) | 0; }
  function rank(c) { return c % 9 + 6; }
  function beats(a, d, tr) { // d karta a ni yopadimi
    if (suit(d) === suit(a)) return rank(d) > rank(a);
    return suit(d) === tr && suit(a) !== tr;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function create(n, v) {
    var deck = []; for (var i = 0; i < 36; i++) deck.push(i); shuffle(deck);
    var hands = []; for (var p = 0; p < n; p++) hands.push([]);
    for (var k = 0; k < 6; k++) for (p = 0; p < n; p++) hands[p].push(deck.pop());
    var trumpCard = deck[0], tr = suit(trumpCard);
    var att = -1, low = 99;
    hands.forEach(function (h, p) { h.forEach(function (c) { if (suit(c) === tr && rank(c) < low) { low = rank(c); att = p; } }); });
    if (att < 0) att = (Math.random() * n) | 0;
    var s = { n: n, v: v || 'podkidnoy', deck: deck, trump: tr, trumpCard: trumpCard, hands: hands, table: [], att: att, def: (att + 1) % n,
      phase: 'attack', adders: [], addIdx: 0, taking: false, limit: 6, out: [], discard: 0, result: null, seq: 0, last: null, firstBout: true, firstAtt: att };
    s.limit = Math.min(5, s.hands[s.def].length);
    return s;
  }
  function clone(s) { return JSON.parse(JSON.stringify(s)); }
  function alive(s, p) { return s.out.indexOf(p) < 0; }
  function nextAlive(s, p) { for (var k = 1; k <= s.n; k++) { var q = (p + k) % s.n; if (alive(s, q)) return q; } return -1; }
  function tableRanks(s) { var r = {}; s.table.forEach(function (x) { r[rank(x.a)] = 1; if (x.d !== null) r[rank(x.d)] = 1; }); return r; }
  function unbeaten(s) { return s.table.filter(function (x) { return x.d === null; }).length; }
  function actor(s) {
    if (s.phase === 'attack') return s.att;
    if (s.phase === 'defend') return s.def;
    if (s.phase === 'add') return s.adders[s.addIdx];
    return -1;
  }
  function addersOf(s) { // hujumchi, so'ng soat yo'nalishi bo'yicha qolganlar (himoyachidan tashqari)
    var o = [s.att], q = s.att;
    for (var k = 1; k < s.n; k++) { q = (s.att + k) % s.n; if (q !== s.def && q !== s.att && alive(s, q)) o.push(q); }
    return o.filter(function (p) { return s.hands[p].length > 0; });
  }
  function canAdd(s, c) {
    if (!tableRanks(s)[rank(c)]) return false;
    if (s.table.length >= s.limit) return false;
    if (!s.taking && unbeaten(s) >= s.hands[s.def].length) return false;
    return true;
  }
  function canTransfer(s, c) {
    if (s.v !== 'perevodnoy' || s.phase !== 'defend' || s.taking) return false;
    if (s.table.some(function (x) { return x.d !== null; })) return false;
    if (s.table.some(function (x) { return rank(x.a) !== rank(c); })) return false;
    var nd = nextAlive(s, s.def); if (nd < 0 || nd === s.att && s.n === 2 && false) return false;
    return s.hands[nd].length >= s.table.length + 1;
  }
  // p o'yinchi uchun mumkin bo'lgan harakatlar
  function actions(s, p) {
    var out = []; if (s.result || actor(s) !== p) return out;
    var h = s.hands[p];
    if (s.phase === 'attack') h.forEach(function (c) { out.push({ t: 'attack', c: c }); });
    else if (s.phase === 'defend') {
      s.table.forEach(function (x, i) { if (x.d === null) h.forEach(function (c) { if (beats(x.a, c, s.trump)) out.push({ t: 'beat', i: i, c: c }); }); });
      h.forEach(function (c) { if (canTransfer(s, c)) out.push({ t: 'transfer', c: c }); });
      out.push({ t: 'take' });
    } else if (s.phase === 'add') {
      h.forEach(function (c) { if (canAdd(s, c)) out.push({ t: 'add', c: c }); });
      out.push({ t: 'pass' });
    }
    return out;
  }
  function rm(h, c) { var i = h.indexOf(c); if (i >= 0) h.splice(i, 1); }
  function startAdd(s) { s.phase = 'add'; s.adders = addersOf(s); s.addIdx = 0; if (!s.adders.length) finishBout(s); }
  function act(s0, p, a) {
    var s = clone(s0), h = s.hands[p]; s.seq++; s.last = { p: p, t: a.t, c: a.c === undefined ? null : a.c };
    if (a.t === 'attack') { rm(h, a.c); s.table.push({ a: a.c, d: null }); s.phase = 'defend'; }
    else if (a.t === 'beat') { rm(h, a.c); s.table[a.i].d = a.c; if (!unbeaten(s)) startAdd(s); }
    else if (a.t === 'transfer') {
      rm(h, a.c); s.table.push({ a: a.c, d: null });
      s.att = s.def; s.def = nextAlive(s, s.def);
      s.limit = Math.max(s.table.length, Math.min(s.firstBout ? 5 : 6, s.hands[s.def].length));
    }
    else if (a.t === 'take') { s.taking = true; startAdd(s); }
    else if (a.t === 'add') {
      rm(h, a.c); s.table.push({ a: a.c, d: null });
      if (!s.taking) s.phase = 'defend';
      else if (!s.hands[p].length || s.table.length >= s.limit) { s.addIdx++; if (s.addIdx >= s.adders.length) finishBout(s); }
    }
    else if (a.t === 'pass') { s.addIdx++; if (s.addIdx >= s.adders.length) finishBout(s); }
    return s;
  }
  function finishBout(s) {
    var cards = []; s.table.forEach(function (x) { cards.push(x.a); if (x.d !== null) cards.push(x.d); });
    var took = s.taking, def = s.def, att = s.att;
    if (took) s.hands[def] = s.hands[def].concat(cards); else s.discard += cards.length;
    s.lastBout = { took: took, def: def, n: cards.length };
    s.table = []; s.taking = false; s.firstBout = false;
    // to'ldirish: hujumchi, qolganlar, himoyachi oxirida
    var order = [att], q;
    for (var k = 1; k < s.n; k++) { q = (att + k) % s.n; if (q !== def && alive(s, q)) order.push(q); }
    order.push(def);
    order.forEach(function (pl) { while (s.hands[pl].length < 6 && s.deck.length) s.hands[pl].push(s.deck.pop()); });
    // chiqqanlar
    if (!s.deck.length) for (var i = 0; i < s.n; i++) if (alive(s, i) && !s.hands[i].length) s.out.push(i);
    var al = []; for (i = 0; i < s.n; i++) if (alive(s, i)) al.push(i);
    if (al.length <= 1) { s.phase = 'over'; s.result = { durak: al.length ? al[0] : null }; return; }
    var na = took ? nextAlive(s, def) : (alive(s, def) ? def : nextAlive(s, def));
    if (!alive(s, na)) na = nextAlive(s, na);
    s.att = na; s.def = nextAlive(s, na); s.phase = 'attack';
    s.limit = Math.min(6, s.hands[s.def].length);
  }

  // ---- bot
  function val(c, tr) { return rank(c) + (suit(c) === tr ? 10 : 0); }
  function botAction(s, p, level) {
    var acts = actions(s, p); if (!acts.length) return null;
    var tr = s.trump, deckLeft = s.deck.length;
    if (level === 'easy' && Math.random() < 0.35) {
      var nonTake = acts.filter(function (a) { return a.t !== 'take' && a.t !== 'pass'; });
      if (nonTake.length && Math.random() < 0.8) return nonTake[(Math.random() * nonTake.length) | 0];
      return acts[(Math.random() * acts.length) | 0];
    }
    if (s.phase === 'attack') {
      var h = s.hands[p].slice(), cnt = {}; h.forEach(function (c) { cnt[rank(c)] = (cnt[rank(c)] || 0) + 1; });
      h.sort(function (a, b) { return (val(a, tr) - (cnt[rank(a)] > 1 ? 1.5 : 0)) - (val(b, tr) - (cnt[rank(b)] > 1 ? 1.5 : 0)); });
      return { t: 'attack', c: h[0] };
    }
    if (s.phase === 'defend') {
      var tf = acts.filter(function (a) { return a.t === 'transfer'; }).sort(function (a, b) { return val(a.c, tr) - val(b.c, tr); });
      if (tf.length && (suit(tf[0].c) !== tr || deckLeft === 0) && level !== 'easy') return tf[0];
      // birinchi yopilmagan kartani eng arzon karta bilan yopish
      var idx = -1; s.table.forEach(function (x, i) { if (idx < 0 && x.d === null) idx = i; });
      var bs = acts.filter(function (a) { return a.t === 'beat' && a.i === idx; }).sort(function (a, b) { return val(a.c, tr) - val(b.c, tr); });
      if (!bs.length) return { t: 'take' };
      var b = bs[0];
      if (level !== 'easy' && suit(b.c) === tr && rank(b.c) >= 12 && deckLeft > 8 && s.table.length <= 2 && suit(s.table[idx].a) !== tr) return { t: 'take' };
      // hamma yopilmagan kartalarni yopa olamizmi? (oddiy tekshiruv)
      if (level === 'hard') {
        var hand = s.hands[p].slice(), ok = true;
        s.table.forEach(function (x) { if (x.d !== null) return; var c = hand.filter(function (y) { return beats(x.a, y, tr); }).sort(function (u, v) { return val(u, tr) - val(v, tr); })[0]; if (c === undefined) ok = false; else hand.splice(hand.indexOf(c), 1); });
        if (!ok) return { t: 'take' };
      }
      return b;
    }
    if (s.phase === 'add') {
      var adds = acts.filter(function (a) { return a.t === 'add'; }).sort(function (a, b) { return val(a.c, tr) - val(b.c, tr); });
      if (!adds.length) return { t: 'pass' };
      var c0 = adds[0].c, isTr = suit(c0) === tr;
      if (s.taking) { if (!isTr && (rank(c0) <= 11 || deckLeft === 0)) return adds[0]; return { t: 'pass' }; }
      var dh = s.hands[s.def].length;
      if (!isTr && (rank(c0) <= (level === 'hard' ? 12 : 10) || deckLeft === 0 || dh <= 2)) return adds[0];
      if (isTr && deckLeft === 0 && level === 'hard') return adds[0];
      return { t: 'pass' };
    }
    return acts[0];
  }
  return { suit: suit, rank: rank, beats: beats, create: create, actions: actions, act: act, actor: actor, alive: alive, canTransfer: canTransfer, botAction: botAction, unbeaten: unbeaten };
})();
if (typeof module !== 'undefined') module.exports = Durak;
