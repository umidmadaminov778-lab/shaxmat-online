// Uzun nard dvigateli: qoidalar + bot
// Har bir o'yinchi o'z yo'lida 0..23 indeks bo'yicha yuradi (0 = "bosh"), 18..23 = uy, 24 = chiqarildi.
// Mutlaq katak: abs = (idx + OFF[p]) % 24. 0-o'yinchi boshi abs 0 da, 1-o'yinchiniki abs 12 da.
var Nard = (function () {
  var OFF = [0, 12];
  function abs(p, i) { return (i + OFF[p]) % 24; }
  function idx(p, a) { return (a - OFF[p] + 24) % 24; }
  function create() {
    var c = [[], []]; for (var a = 0; a < 24; a++) { c[0].push(0); c[1].push(0); }
    c[0][abs(0, 0)] = 15; c[1][abs(1, 0)] = 15;
    return { c: c, off: [0, 0], turn: 0, dice: null, left: [], headUsed: 0, first: [true, true] };
  }
  function clone(s) { return { c: [s.c[0].slice(), s.c[1].slice()], off: s.off.slice(), turn: s.turn, dice: s.dice ? s.dice.slice() : null, left: s.left.slice(), headUsed: s.headUsed, first: s.first.slice() }; }
  function cnt(s, p, i) { return s.c[p][abs(p, i)]; }
  function headLimit(s, p) { var d = s.dice; return (s.first[p] && d && d[0] === d[1] && (d[0] === 6 || d[0] === 4 || d[0] === 3)) ? 2 : 1; }
  function allHome(s, p) { for (var i = 0; i < 18; i++) if (cnt(s, p, i)) return false; return true; }
  function blockOk(s, p) {
    var o = 1 - p, run = 0;
    for (var j = 0; j < 24; j++) {
      if (s.c[p][abs(o, j)] > 0) { run++; if (run >= 6) {
          var ahead = false; for (var k = j + 1; k < 24; k++) if (s.c[o][abs(o, k)] > 0) { ahead = true; break; }
          if (!ahead) return false; } }
      else run = 0;
    }
    return true;
  }
  function rawStep(s, p, i, d) { // qadam mumkinmi (blok qoidasisiz)
    if (!cnt(s, p, i)) return null;
    if (i === 0 && s.headUsed >= headLimit(s, p)) return null;
    var t = i + d;
    if (t <= 23) { if (s.c[1 - p][abs(p, t)] > 0) return null; return { f: i, t: t, d: d }; }
    if (!allHome(s, p)) return null;
    if (t === 24) return { f: i, t: 24, d: d };
    for (var k = 18; k < i; k++) if (cnt(s, p, k)) return null;
    return { f: i, t: 24, d: d };
  }
  function applyStep(s, st) {
    var n = clone(s), p = s.turn;
    n.c[p][abs(p, st.f)]--;
    if (st.t >= 24) n.off[p]++; else n.c[p][abs(p, st.t)]++;
    if (st.f === 0) n.headUsed++;
    var k = n.left.indexOf(st.d); n.left.splice(k, 1);
    return n;
  }
  function stepsRaw(s) {
    var p = s.turn, out = [], seen = {};
    s.left.forEach(function (d) {
      if (seen[d]) return; seen[d] = 1;
      for (var i = 0; i < 24; i++) { var st = rawStep(s, p, i, d); if (st) { var n = applyStep(s, st); if (blockOk(n, p)) out.push(st); } }
    });
    return out;
  }
  function skey(s) { return s.c[0].join(',') + '|' + s.c[1].join(',') + '|' + s.off.join(',') + '|' + s.left.join(',') + '|' + s.headUsed; }
  function maxDepth(s, memo) {
    var k = skey(s); if (memo[k] !== undefined) return memo[k];
    var best = 0, sts = stepsRaw(s);
    for (var i = 0; i < sts.length && best < s.left.length; i++) { var v = 1 + maxDepth(applyStep(s, sts[i]), memo); if (v > best) best = v; }
    memo[k] = best; return best;
  }
  function legalSteps(s) {
    if (!s.left.length) return [];
    var memo = {}, mx = maxDepth(s, memo); if (!mx) return [];
    var sts = stepsRaw(s).filter(function (st) { return 1 + maxDepth(applyStep(s, st), memo) === mx; });
    if (mx === 1 && s.left.length === 2 && s.left[0] !== s.left[1]) {
      var big = Math.max(s.left[0], s.left[1]), bs = sts.filter(function (st) { return st.d === big; });
      if (bs.length) sts = bs;
    }
    return sts;
  }
  function roll(s, a, b) {
    var n = clone(s); n.dice = [a, b]; n.left = a === b ? [a, a, a, a] : [a, b]; n.headUsed = 0; return n;
  }
  function endTurn(s) { var n = clone(s); n.first[n.turn] = false; n.turn = 1 - n.turn; n.dice = null; n.left = []; n.headUsed = 0; return n; }
  function winner(s) { return s.off[0] === 15 ? 0 : s.off[1] === 15 ? 1 : -1; }
  function pip(s, p) { var t = 0; for (var i = 0; i < 24; i++) t += cnt(s, p, i) * (24 - i); return t; }

  // ---- bot: barcha to'liq yurishlarni ko'rib, eng yaxshisini tanlaydi
  function allEnds(s) {
    var ends = {}, list = [];
    (function dfs(st, path) {
      var ls = legalSteps(st);
      if (!ls.length) { var k = skey(st); if (!ends[k]) { ends[k] = 1; list.push({ s: st, path: path }); } return; }
      ls.forEach(function (x) { dfs(applyStep(st, x), path.concat([x])); });
    })(s, []);
    return list;
  }
  function evaluate(s, p, level) {
    var o = 1 - p, sc = (pip(s, o) - pip(s, p)) * 1.0 + (s.off[p] - s.off[o]) * 6;
    // raqib yo'lidagi to'siqlar (raqibning orqadagi donalaridan oldinda)
    var oRear = 24; for (var j = 0; j < 24; j++) if (s.c[o][abs(o, j)]) { oRear = j; break; }
    var run = 0, best = 0;
    for (var j2 = 0; j2 < 24; j2++) {
      var mine = s.c[p][abs(o, j2)] > 0;
      if (mine && j2 > oRear) { sc += 2.5; run++; if (run > best) best = run; } else run = 0;
    }
    sc += best * best * 1.6;
    for (var i = 0; i < 24; i++) { var n = cnt(s, p, i); if (n > 4) sc -= (n - 4) * 1.2; }
    var head = cnt(s, p, 0), moved = 15 - head - s.off[p];
    if (moved > 3) sc -= head * 0.8;
    if (level === 'hard') { // raqib harakatchanligini kamaytirish
      var blocked = 0;
      for (var d = 1; d <= 6; d++) {
        var t = clone(s); t.turn = o; t.left = [d]; t.dice = [d, 0]; t.headUsed = 0;
        if (!stepsRaw(t).length) blocked++;
      }
      sc += blocked * 4;
      var home = 0; for (var h = 18; h < 24; h++) home += cnt(s, p, h); if (pip(s, p) < 120) sc += home * 0.6;
    }
    return sc;
  }
  function botPlay(s, level) {
    var ends = allEnds(s); if (!ends.length) return [];
    if (level === 'easy' && Math.random() < 0.5) return ends[(Math.random() * ends.length) | 0].path;
    var p = s.turn, best = null, bv = -1e9;
    ends.forEach(function (e) { var v = evaluate(e.s, p, level) + (level === 'easy' ? Math.random() * 30 : level === 'medium' ? Math.random() * 3 : 0); if (v > bv) { bv = v; best = e; } });
    return best.path;
  }
  return { OFF: OFF, abs: abs, idx: idx, create: create, clone: clone, cnt: cnt, legalSteps: legalSteps, applyStep: applyStep, roll: roll, endTurn: endTurn, winner: winner, pip: pip, botPlay: botPlay, allHome: allHome };
})();
if (typeof module !== 'undefined') module.exports = Nard;
if (typeof importScripts === 'function') { onmessage = function (e) { postMessage({ id: e.data.id, path: Nard.botPlay(e.data.s, e.data.level) }); }; }
