// SHAXMAT - onlayn server (Render.com va boshqa Node.js hostinglar uchun)
// Qo'shimcha kutubxona kerak emas. Ishga tushirish: node server.js
var http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
var HTML = fs.readFileSync(path.join(__dirname, 'Shaxmat.html'));
var PORT = +(process.env.PORT || 8080);
var HOSTED = !!(process.env.RENDER || process.env.HOSTED);
var rooms = {}, MAX_ROOMS = 5000, MAX_BODY = 200000;

function ips() {
  if (HOSTED) return [];
  var o = [], n = os.networkInterfaces();
  Object.keys(n).forEach(function (k) { (n[k] || []).forEach(function (a) { if ((a.family === 'IPv4' || a.family === 4) && !a.internal) o.push(a.address); }); });
  return o;
}
function send(res, body, type) {
  res.writeHead(200, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
// 6 soatdan beri o'zgarmagan xonalarni o'chirish
setInterval(function () {
  var now = Date.now();
  Object.keys(rooms).forEach(function (k) { if (now - rooms[k].upd > 6 * 3600000) delete rooms[k]; });
}, 10 * 60000);

http.createServer(function (req, res) {
  var u = new URL(req.url, 'http://x'), p = u.pathname, now = Date.now();
  if (p === '/' || p === '/index.html') return send(res, HTML, 'text/html; charset=utf-8');
  if (p === '/healthz') return send(res, 'ok', 'text/plain');
  var em = /^\/(engine|assets)\/([A-Za-z0-9._-]+)$/.exec(p);
  if (em) {
    var fp = path.join(__dirname, em[1], em[2]);
    return fs.readFile(fp, function (err, buf) {
      if (err) { res.writeHead(404); return res.end('not found'); }
      var type = /\.wasm$/.test(fp) ? 'application/wasm' : /\.js$/.test(fp) ? 'text/javascript; charset=utf-8' : /\.png$/.test(fp) ? 'image/png' : /\.webmanifest$/.test(fp) ? 'application/manifest+json' : 'text/plain; charset=utf-8';
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' }); res.end(buf);
    });
  }
  if (p === '/api/info') return send(res, JSON.stringify({ ips: ips(), port: PORT, now: now }));
  var code = u.searchParams.get('room') || '';
  if (!/^\d{4}$/.test(code)) return send(res, '{"error":"room","now":' + now + '}');
  var r = rooms[code] || { ver: 0, data: null };
  if (p === '/api/get') return send(res, '{"ver":' + r.ver + ',"now":' + now + ',"data":' + (r.data || 'null') + '}');
  if (p === '/api/put' && req.method === 'POST') {
    var b = '', big = false;
    req.setEncoding('utf8');
    req.on('data', function (c) { b += c; if (b.length > MAX_BODY) { big = true; req.destroy(); } });
    req.on('end', function () {
      if (big) return;
      var ok = true; try { var o = JSON.parse(b); ok = !!o && typeof o === 'object'; } catch (e) { ok = false; }
      if (!ok) return send(res, '{"ok":false,"error":"json","ver":' + r.ver + ',"now":' + now + '}');
      if (!rooms[code] && Object.keys(rooms).length >= MAX_ROOMS) return send(res, '{"ok":false,"error":"full","ver":0,"now":' + now + '}');
      var cur = rooms[code] || { ver: 0, data: null };
      if (+u.searchParams.get('ver') === cur.ver) {
        rooms[code] = { ver: cur.ver + 1, data: b, upd: Date.now() };
        send(res, '{"ok":true,"ver":' + (cur.ver + 1) + ',"now":' + now + '}');
      } else send(res, '{"ok":false,"ver":' + cur.ver + ',"now":' + now + ',"data":' + (cur.data || 'null') + '}');
    });
    return;
  }
  send(res, '{"error":"notfound"}');
}).listen(PORT, '0.0.0.0', function () { console.log('Shaxmat server: http://localhost:' + PORT); });
