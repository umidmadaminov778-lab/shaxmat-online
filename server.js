// O'YIN ZALI - server (Render.com va boshqa Node.js hostinglar uchun). Qo'shimcha kutubxona kerak emas.
var http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
var PORT = +(process.env.PORT || 8080);
var HOSTED = !!(process.env.RENDER || process.env.HOSTED);
var rooms = {}, MAX_ROOMS = 5000, MAX_BODY = 300000;
var MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', wasm: 'application/wasm',
  png: 'image/png', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8', json: 'application/json' };

function ips() {
  if (HOSTED) return [];
  var o = [], n = os.networkInterfaces();
  Object.keys(n).forEach(function (k) { (n[k] || []).forEach(function (a) { if ((a.family === 'IPv4' || a.family === 4) && !a.internal) o.push(a.address); }); });
  return o;
}
function send(res, body, type, cache) {
  res.writeHead(200, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': cache || 'no-store' });
  res.end(body);
}
function serveFile(res, rel, cache) {
  var fp = path.join(__dirname, rel);
  fs.readFile(fp, function (err, buf) {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
    send(res, buf, MIME[(rel.split('.').pop() || '').toLowerCase()] || 'application/octet-stream', cache);
  });
}

// ================= Server tomonidagi o'yinlar (yashirin ma'lumot, zarlar, yurish tekshiruvi) =================
var Draughts = require('./lib/shashka-engine.js'), Nard = require('./lib/nard-engine.js'), Durak = require('./lib/durak-engine.js');
var groom = {};
function rnd6() { return 1 + Math.floor(Math.random() * 6); }
function startRoll() { var a, b; do { a = rnd6(); b = rnd6(); } while (a === b); return { a: a, b: b, first: a > b ? 0 : 1 }; }
var GAMES = {
  shashka: {
    init: function (r) {
      var hc = r.settings.hostColor === 'b' ? 'b' : 'w', c0 = r.gen % 2 === 0 ? hc : (hc === 'w' ? 'b' : 'w');
      var s = Draughts.create(r.settings.v === 'int' ? 'int' : 'ru'), k = {}; k[Draughts.key(s)] = 1;
      return { s: s, moves: [], keys: k, colors: [c0, c0 === 'w' ? 'b' : 'w'] };
    },
    act: function (r, seat, a) {
      var st = r.st; if (a.t !== 'move' || !a.m) return 'bad';
      if (st.s.turn !== st.colors[seat]) return 'turn';
      var path = (a.m.path || []).join(','), m = Draughts.legal(st.s).filter(function (x) { return x.from === a.m.from && x.path.join(',') === path; })[0];
      if (!m) return 'illegal';
      var txt = Draughts.notation(st.s, m); st.s = Draughts.apply(st.s, m); st.moves.push({ m: m, txt: txt });
      var k = Draughts.key(st.s); st.keys[k] = (st.keys[k] || 0) + 1;
      if (!Draughts.legal(st.s).length) r.result = { winnerColor: st.s.turn === 'w' ? 'b' : 'w', reason: 'nomoves' };
      else if (st.keys[k] >= 3) r.result = { winnerColor: null, reason: 'rep' };
      else if (st.s.quiet >= 30) r.result = { winnerColor: null, reason: 'quiet' };
    },
    view: function (r) { return r.st; }
  },
  nard: {
    init: function (r) {
      var hc = +r.settings.hostColor === 1 ? 1 : 0, p0 = r.gen % 2 === 0 ? hc : 1 - hc, start = startRoll(), s = Nard.create(); s.turn = start.first;
      return { pl: [p0, 1 - p0], start: start, log: [], s: s };
    },
    act: function (r, seat, a) {
      var st = r.st, p = st.pl[seat]; if (st.s.turn !== p) return 'turn';
      if (a.t === 'roll') {
        if (st.s.dice) return 'bad';
        var x = rnd6(), y = rnd6(); st.s = Nard.roll(st.s, x, y); st.log.push({ type: 'roll', a: x, b: y });
      } else if (a.t === 'step' && a.st) {
        if (!st.s.dice) return 'bad';
        var m = Nard.legalSteps(st.s).filter(function (q) { return q.f === a.st.f && q.t === a.st.t && q.d === a.st.d; })[0];
        if (!m) return 'illegal';
        st.s = Nard.applyStep(st.s, m); st.log.push({ type: 'step', st: m });
        var w = Nard.winner(st.s);
        if (w >= 0) { r.result = { winnerP: w, reason: 'off', mars: st.s.off[1 - w] === 0 }; return; }
      } else return 'bad';
      if (st.s.dice && !Nard.legalSteps(st.s).length) { st.s = Nard.endTurn(st.s); st.log.push({ type: 'end' }); }
    },
    view: function (r) { return { pl: r.st.pl, start: r.st.start, log: r.st.log }; }
  },
  durak: {
    init: function (r) { return Durak.create(2, r.settings.v === 'perevodnoy' ? 'perevodnoy' : 'podkidnoy'); },
    act: function (r, seat, a) {
      var s = r.st; if (s.result) return 'over'; if (Durak.actor(s) !== seat) return 'turn';
      var ok = Durak.actions(s, seat).filter(function (x) { return x.t === a.t && (x.c === undefined || x.c === a.c) && (x.i === undefined || x.i === a.i); })[0];
      if (!ok) return 'illegal';
      r.st = Durak.act(s, seat, ok);
      if (r.st.result) r.result = { durak: r.st.result.durak };
    },
    view: function (r, seat) { // raqib kartalari va koloda yashiriladi
      var s = JSON.parse(JSON.stringify(r.st));
      s.hands = s.hands.map(function (h, p) { return p === seat ? h : h.map(function () { return -1; }); });
      s.deck = s.deck.map(function () { return -1; });
      return s;
    },
    resign: function (r, seat) { r.st.result = { durak: seat }; r.st.phase = 'over'; r.st.seq++; }
  }
};
function gTok() { return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }
function gView(r, seat) {
  return { game: r.game, gen: r.gen, maxP: r.maxP, settings: r.settings, created: r.created, seq: r.ver,
    players: r.players.map(function (p) { return { name: p.name, seat: p.seat }; }),
    state: r.st ? GAMES[r.game].view(r, seat) : null, result: r.result, reactions: r.reactions,
    rematch: r.rematch, drawOffer: r.drawOffer, drawDeclined: r.drawDeclined };
}
function gSeat(r, token) { var p = r.players.filter(function (x) { return x.token === token; })[0]; return p ? p.seat : -1; }
function gCode() { var c, n = 0; do { c = String(1000 + Math.floor(Math.random() * 9000)); n++; } while ((groom[c] || rooms[c]) && n < 100); return c; }
function gHandle(p, body, q, now) {
  if (p === '/api/g/create') {
    if (!GAMES[body.game]) return { error: 'game' };
    if (Object.keys(groom).length >= MAX_ROOMS) return { error: 'full' };
    var code = gCode(), tk = gTok();
    groom[code] = { game: body.game, gen: 0, maxP: 2, settings: body.settings || {}, created: now, upd: now, ver: 1,
      players: [{ name: String(body.name || '').slice(0, 20), token: tk, seat: 0 }], st: null, result: null, reactions: [], rematch: {}, drawOffer: null, drawDeclined: null };
    return { room: code, token: tk, seat: 0, d: gView(groom[code], 0) };
  }
  var code2 = String(body.room || q.get('room') || ''), r = groom[code2];
  if (p === '/api/g/info') return r ? { game: r.game } : { error: 'noroom' };
  if (!r) return { error: 'noroom' };
  if (p === '/api/g/join') {
    if (r.game !== body.game) return { error: 'wrongGame' };
    if (r.players.length >= r.maxP) return { error: 'full' };
    var tk2 = gTok(), seat = r.players.length;
    r.players.push({ name: String(body.name || '').slice(0, 20), token: tk2, seat: seat });
    if (r.players.length >= r.maxP) r.st = GAMES[r.game].init(r);
    r.ver++; r.upd = now;
    return { room: code2, token: tk2, seat: seat, d: gView(r, seat) };
  }
  var me = gSeat(r, body.token || q.get('token'));
  if (me < 0) return { error: 'token' };
  if (p === '/api/g/state') return { d: gView(r, me), seat: me };
  if (p === '/api/g/act') {
    var a = body.a || {}, err = null, other = 1 - me;
    if (a.t === 'react') { r.reactions = r.reactions.concat([{ id: String(a.id || gTok()).slice(0, 10), seat: me, e: String(a.e || '').slice(0, 8), t: now }]).slice(-8); }
    else if (a.t === 'resign') { if (r.result || !r.st) err = 'over'; else { r.result = { winner: other, reason: 'resign', loser: me }; if (GAMES[r.game].resign) GAMES[r.game].resign(r, me); } }
    else if (a.t === 'draw_offer') { if (r.result || !r.st) err = 'over'; else { r.drawOffer = me; r.drawDeclined = null; } }
    else if (a.t === 'draw_accept') { if (r.result || r.drawOffer !== other) err = 'bad'; else { r.result = { winner: null, winnerColor: null, reason: 'agree' }; r.drawOffer = null; } }
    else if (a.t === 'draw_decline') { if (r.drawOffer === other) { r.drawOffer = null; r.drawDeclined = other; } }
    else if (a.t === 'rematch') {
      if (!r.result) err = 'bad';
      else { r.rematch[me] = true; if (r.players.length >= r.maxP && r.players.every(function (x) { return r.rematch[x.seat]; })) {
        r.gen++; r.result = null; r.drawOffer = null; r.drawDeclined = null; r.rematch = {}; r.st = GAMES[r.game].init(r); } }
    }
    else { if (!r.st) err = 'wait'; else if (r.result) err = 'over'; else { err = GAMES[r.game].act(r, me, a) || null; if (!err) { r.drawOffer = null; r.drawDeclined = null; } } }
    if (!err) { r.ver++; r.upd = now; }
    return { ok: !err, error: err, d: gView(r, me), seat: me };
  }
  return { error: 'notfound' };
}
setInterval(function () { var now = Date.now(); Object.keys(groom).forEach(function (k) { if (now - groom[k].upd > 6 * 3600000) delete groom[k]; }); }, 10 * 60000);

setInterval(function () { var now = Date.now(); Object.keys(rooms).forEach(function (k) { if (now - rooms[k].upd > 6 * 3600000) delete rooms[k]; }); }, 10 * 60000);

http.createServer(function (req, res) {
  var u = new URL(req.url, 'http://x'), p = u.pathname, now = Date.now(), m;
  if (p === '/' ) return serveFile(res, 'index.html', 'no-cache');
  if (p === '/healthz') return send(res, 'ok', 'text/plain');
  if ((m = /^\/([a-z0-9_-]+\.html)$/i.exec(p))) return serveFile(res, m[1].toLowerCase(), 'no-cache');
  if ((m = /^\/(lib|engine|assets)\/([A-Za-z0-9._-]+)$/.exec(p))) return serveFile(res, m[1] + '/' + m[2], m[1] === 'lib' ? 'no-cache' : 'public, max-age=86400');
  if (p === '/api/info') return send(res, JSON.stringify({ ips: ips(), port: PORT, now: now, g: true }));
  if (p.indexOf('/api/g/') === 0) {
    if (req.method === 'POST') {
      var gb = '', big2 = false; req.setEncoding('utf8');
      req.on('data', function (c) { gb += c; if (gb.length > 20000) { big2 = true; req.destroy(); } });
      req.on('end', function () { if (big2) return; var body = {}; try { body = JSON.parse(gb || '{}') || {}; } catch (e) {}
        var out; try { out = gHandle(p, body, u.searchParams, Date.now()); } catch (e) { out = { error: 'server' }; console.log(e); }
        out.now = Date.now(); send(res, JSON.stringify(out)); });
      return;
    }
    var o2; try { o2 = gHandle(p, {}, u.searchParams, now); } catch (e) { o2 = { error: 'server' }; console.log(e); }
    o2.now = now; return send(res, JSON.stringify(o2));
  }
  var code = u.searchParams.get('room') || '';
  if (!/^\d{4}$/.test(code)) return send(res, '{"error":"room","now":' + now + '}');
  var r = rooms[code] || { ver: 0, data: null };
  if (p === '/api/get') return send(res, '{"ver":' + r.ver + ',"now":' + now + ',"data":' + (r.data || 'null') + '}');
  if (p === '/api/put' && req.method === 'POST') {
    var b = '', big = false; req.setEncoding('utf8');
    req.on('data', function (c) { b += c; if (b.length > MAX_BODY) { big = true; req.destroy(); } });
    req.on('end', function () {
      if (big) return;
      var ok = true; try { var o = JSON.parse(b); ok = !!o && typeof o === 'object'; } catch (e) { ok = false; }
      if (!ok) return send(res, '{"ok":false,"error":"json","ver":' + r.ver + ',"now":' + now + '}');
      if (!rooms[code] && Object.keys(rooms).length >= MAX_ROOMS) return send(res, '{"ok":false,"error":"full","ver":0,"now":' + now + '}');
      var cur = rooms[code] || { ver: 0, data: null };
      if (+u.searchParams.get('ver') === cur.ver) { rooms[code] = { ver: cur.ver + 1, data: b, upd: Date.now() }; send(res, '{"ok":true,"ver":' + (cur.ver + 1) + ',"now":' + now + '}'); }
      else send(res, '{"ok":false,"ver":' + cur.ver + ',"now":' + now + ',"data":' + (cur.data || 'null') + '}');
    });
    return;
  }
  send(res, '{"error":"notfound"}');
}).listen(PORT, '0.0.0.0', function () { console.log("O'yin zali server: http://localhost:" + PORT); });
