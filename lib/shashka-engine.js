// Shashka dvigateli: rus (8x8) va xalqaro (10x10) qoidalar + bot
var Draughts = (function () {
  var DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  function create(v) {
    var N = v === 'int' ? 10 : 8, rows = v === 'int' ? 4 : 3, b = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var dark = (r + c) & 1; b.push(!dark ? 0 : r < rows ? 'b' : r >= N - rows ? 'w' : 0);
    }
    return { v: v, N: N, b: b, turn: 'w', quiet: 0 };
  }
  function col(p) { return p ? (p === 'w' || p === 'W' ? 'w' : 'b') : null; }
  function isKing(p) { return p === 'W' || p === 'B'; }
  function crown(p) { return p === 'w' ? 'W' : p === 'b' ? 'B' : p; }
  function lastRow(c, N) { return c === 'w' ? 0 : N - 1; }

  function captures(s) {
    var N = s.N, b = s.b, me = s.turn, out = [];
    function dfs(sq, king, from, path, caps, promoted) {
      var r = (sq / N) | 0, c = sq % N, found = false, d, k;
      for (k = 0; k < 4; k++) {
        d = DIRS[k];
        if (!king) {
          var r1 = r + d[0], c1 = c + d[1], r2 = r + 2 * d[0], c2 = c + 2 * d[1];
          if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N) continue;
          var mid = r1 * N + c1, land = r2 * N + c2, pm = b[mid];
          if (pm && col(pm) !== me && caps.indexOf(mid) < 0 && (b[land] === 0 || land === from)) {
            found = true;
            var prom = promoted || (s.v === 'ru' && r2 === lastRow(me, N));
            dfs(land, prom && s.v === 'ru', from, path.concat([land]), caps.concat([mid]), prom);
          }
        } else {
          var rr = r + d[0], cc = c + d[1], enemy = -1;
          while (rr >= 0 && rr < N && cc >= 0 && cc < N) {
            var q = rr * N + cc, pq = (q === from) ? 0 : b[q];
            if (enemy < 0) {
              if (pq === 0) { rr += d[0]; cc += d[1]; continue; }
              if (col(pq) === me || caps.indexOf(q) >= 0) break;
              enemy = q; rr += d[0]; cc += d[1]; continue;
            }
            break;
          }
          if (enemy < 0) continue;
          var lands = [], er = (enemy / N) | 0, ec = enemy % N; rr = er + d[0]; cc = ec + d[1];
          while (rr >= 0 && rr < N && cc >= 0 && cc < N) {
            var l = rr * N + cc; if (!(b[l] === 0 || l === from)) break;
            lands.push(l); rr += d[0]; cc += d[1];
          }
          if (!lands.length) continue;
          found = true;
          var ncaps = caps.concat([enemy]);
          var cont = lands.filter(function (l) { return canCapFrom(l, true, from, ncaps); });
          (cont.length ? cont : lands).forEach(function (l) { dfs(l, true, from, path.concat([l]), ncaps, promoted); });
        }
      }
      if (!found && caps.length) {
        var fin = path[path.length - 1], pr = promoted;
        if (s.v === 'int') pr = !king && ((fin / N) | 0) === lastRow(me, N);
        out.push({ from: from, path: path, caps: caps, promote: !!pr && !isKing(b[from]) });
      }
    }
    function canCapFrom(sq, king, from, caps) {
      var r = (sq / N) | 0, c = sq % N;
      for (var k = 0; k < 4; k++) {
        var d = DIRS[k], rr = r + d[0], cc = c + d[1], enemy = -1;
        while (rr >= 0 && rr < N && cc >= 0 && cc < N) {
          var q = rr * N + cc, pq = (q === from) ? 0 : b[q];
          if (enemy < 0) {
            if (pq === 0) { if (!king) break; rr += d[0]; cc += d[1]; continue; }
            if (col(pq) === me || caps.indexOf(q) >= 0) break;
            enemy = q; rr += d[0]; cc += d[1]; continue;
          }
          if (pq === 0) return true;
          break;
        }
      }
      return false;
    }
    for (var i = 0; i < N * N; i++) {
      var p = b[i]; if (!p || col(p) !== me) continue;
      dfs(i, isKing(p), i, [], [], false);
    }
    if (s.v === 'int' && out.length) {
      var mx = 0; out.forEach(function (m) { if (m.caps.length > mx) mx = m.caps.length; });
      out = out.filter(function (m) { return m.caps.length === mx; });
    }
    // bir xil yo'llarni olib tashlash
    var seen = {}, uniq = [];
    out.forEach(function (m) { var k = m.from + ':' + m.path[m.path.length - 1] + ':' + m.caps.slice().sort(function (a, b) { return a - b; }).join(','); if (!seen[k]) { seen[k] = 1; uniq.push(m); } });
    return uniq;
  }
  function quiet(s) {
    var N = s.N, b = s.b, me = s.turn, out = [];
    for (var i = 0; i < N * N; i++) {
      var p = b[i]; if (!p || col(p) !== me) continue;
      var r = (i / N) | 0, c = i % N;
      for (var k = 0; k < 4; k++) {
        var d = DIRS[k];
        if (!isKing(p)) {
          if (d[0] !== (me === 'w' ? -1 : 1)) continue;
          var rr = r + d[0], cc = c + d[1];
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
          var t = rr * N + cc;
          if (b[t] === 0) out.push({ from: i, path: [t], caps: [], promote: rr === lastRow(me, N) });
        } else {
          var r2 = r + d[0], c2 = c + d[1];
          while (r2 >= 0 && r2 < N && c2 >= 0 && c2 < N && b[r2 * N + c2] === 0) {
            out.push({ from: i, path: [r2 * N + c2], caps: [], promote: false }); r2 += d[0]; c2 += d[1];
          }
        }
      }
    }
    return out;
  }
  function legal(s) { var c = captures(s); return c.length ? c : quiet(s); }
  function apply(s, m) {
    var b = s.b.slice(), p = b[m.from], fin = m.path[m.path.length - 1];
    b[m.from] = 0; m.caps.forEach(function (q) { b[q] = 0; });
    b[fin] = m.promote ? crown(p) : p;
    var reset = m.caps.length || !isKing(p);
    return { v: s.v, N: s.N, b: b, turn: s.turn === 'w' ? 'b' : 'w', quiet: reset ? 0 : s.quiet + 1 };
  }
  function key(s) { return s.b.map(function (x) { return x || '.'; }).join('') + s.turn; }
  function sqName(s, i) {
    var N = s.N, r = (i / N) | 0, c = i % N;
    if (s.v === 'int') return String(r * 5 + ((c / 2) | 0) + 1);
    return 'abcdefgh'[c] + (N - r);
  }
  function notation(s, m) {
    var sep = m.caps.length ? (s.v === 'int' ? 'x' : ':') : '-';
    if (s.v === 'int' && m.caps.length) return sqName(s, m.from) + 'x' + sqName(s, m.path[m.path.length - 1]);
    return [m.from].concat(m.path).map(function (q) { return sqName(s, q); }).join(sep);
  }
  function count(s) {
    var o = { w: 0, b: 0, W: 0, B: 0 }; s.b.forEach(function (p) { if (p) o[p]++; }); return o;
  }

  // ---- baholash va qidiruv
  function evaluate(s) {
    var N = s.N, sc = 0, KV = s.v === 'int' ? 320 : 280;
    for (var i = 0; i < N * N; i++) {
      var p = s.b[i]; if (!p) continue;
      var r = (i / N) | 0, c = i % N, v;
      if (p === 'w') v = 100 + (N - 1 - r) * 4 + (r === N - 1 ? 6 : 0);
      else if (p === 'b') v = 100 + r * 4 + (r === 0 ? 6 : 0);
      else v = KV;
      var center = (c > 0 && c < N - 1) ? 3 : 0; if (c >= 2 && c <= N - 3 && r >= 2 && r <= N - 3) center += 3;
      v += center;
      sc += col(p) === 'w' ? v : -v;
    }
    return s.turn === 'w' ? sc : -sc;
  }
  var deadline = 0, stopped = false, nodes = 0, INF = 1e9;
  function search(s, depth, a, bt, ply) {
    if ((++nodes & 511) === 0 && deadline && Date.now() > deadline) stopped = true;
    if (stopped) return 0;
    var ms = legal(s);
    if (!ms.length) return -100000 + ply;
    if (s.quiet >= 30) return 0;
    if (depth <= 0 && !ms[0].caps.length) return evaluate(s);
    if (depth <= -6) return evaluate(s);
    ms.sort(function (x, y) { return y.caps.length - x.caps.length + (y.promote ? 1 : 0) - (x.promote ? 1 : 0); });
    for (var i = 0; i < ms.length; i++) {
      var v = -search(apply(s, ms[i]), depth - 1, -bt, -a, ply + 1);
      if (stopped) return 0;
      if (v >= bt) return bt;
      if (v > a) a = v;
    }
    return a;
  }
  function bestMove(s, level) {
    var ms = legal(s); if (!ms.length) return null;
    if (ms.length === 1) return ms[0];
    stopped = false; nodes = 0; deadline = 0;
    var noise = 0, depth = 4;
    if (level === 'easy') { if (Math.random() < 0.3) return ms[(Math.random() * ms.length) | 0]; depth = 2; noise = 70; }
    else if (level === 'medium') { depth = 4; noise = 12; }
    if (level === 'hard') {
      deadline = Date.now() + 1600; var best = ms[0];
      for (var d = 2; d <= 14; d++) {
        var a = -INF, cur = null;
        for (var i = 0; i < ms.length; i++) {
          var v = -search(apply(s, ms[i]), d - 1, -INF, -a, 1);
          if (stopped) break; if (v > a) { a = v; cur = ms[i]; }
        }
        if (stopped) { if (cur) best = cur; break; }
        if (cur) { best = cur; ms.splice(ms.indexOf(cur), 1); ms.unshift(cur); }
        if (a > 90000) break;
      }
      return best;
    }
    var bm = null, bs = -INF;
    ms.forEach(function (m) { var v = -search(apply(s, m), depth - 1, -INF, INF, 1) + (Math.random() * 2 - 1) * noise; if (v > bs) { bs = v; bm = m; } });
    return bm;
  }
  return { create: create, legal: legal, captures: captures, apply: apply, key: key, notation: notation, sqName: sqName, col: col, isKing: isKing, count: count, bestMove: bestMove, evaluate: evaluate };
})();
if (typeof module !== 'undefined') module.exports = Draughts;
if (typeof importScripts === 'function') {
  onmessage = function (e) { var m = Draughts.bestMove(e.data.s, e.data.level); postMessage({ id: e.data.id, m: m }); };
}
