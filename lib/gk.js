// O'yin zali — umumiy kutubxona (til, tema, ovoz, modal, reaksiyalar, onlayn xona)
var GK = (function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem('shx_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('shx_' + k, JSON.stringify(v)); } catch (e) {} }
  var cfg = { lang: load('lang', 'uz'), dark: load('dark', false), sound: load('sound', true), name: load('name', '') };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- Tarjimalar ----------
  var T = {
    uz: { home: "O'yin zali", newGame: "Yangi o'yin", menu: "Menyu", modeTitle: "O'yin turini tanlang",
      modeLocal: "Ikki kishi — bitta qurilma", modeLocalD: "Navbatma-navbat bitta ekranda",
      modeBot: "Botga qarshi", modeBotD: "Kompyuter bilan: past, o'rta, yuqori",
      modeOnline: "Onlayn — 2 qurilma", modeOnlineD: "Internet yoki Wi‑Fi orqali, xona kodi bilan",
      level: "Bot darajasi", easy: "Past", medium: "O'rta", hard: "Yuqori", start: "Boshlash", back: "Orqaga", close: "Yopish",
      yes: "Ha", no: "Yo'q", resign: "Taslim", offerDraw: "Durang", rematch: "Qayta", undo: "Ortga", flip: "Aylantirish", rules: "Qoidalar",
      waiting: "Raqib kutilmoqda…", shareCode: "Raqibingizga havolani yuboring yoki shu kodni ayting", serverAddr: "Raqibingiz shu havolani ochsin:",
      copyLink: "Havolani nusxalash", copied: "Nusxalandi!", createRoom: "Xona yaratish", joinRoom: "Xonaga kirish", roomCode: "Xona kodi",
      yourName: "Ismingiz", join: "Kirish", joinErr: "Xona topilmadi yoki band", wrongGame: "Bu kod boshqa o'yinga tegishli",
      connLost: "Server bilan aloqa uzildi…", needServer: "Onlayn o'yin uchun saytni internet manzili (yoki Shaxmat-Server.bat) orqali oching.",
      oppJoined: "Raqib ulandi!", rematchWait: "Raqib qayta o'yinni tasdiqlashi kutilmoqda…", rematchAsk: "Raqib qayta o'ynashni taklif qildi",
      accept: "Qabul qilish", decline: "Rad etish", drawOffered: "Raqib durang taklif qilyapti", drawDeclined: "Durang taklifi rad etildi",
      drawSent: "Durang taklif yuborildi", confirmResign: "Rostdan taslim bo'lasizmi?", confirmNew: "Joriy o'yin tugatiladi. Davom etasizmi?",
      you: "Siz", bot: "Bot", opponent: "Raqib", player: "O'yinchi", yourTurn: "Sizning navbatingiz", oppTurn: "Raqib o'ylayapti", botThinking: "Bot o'ylayapti",
      youWin: "Siz yutdingiz!", youLose: "Siz yutqazdingiz", draw: "Durang", wins: "{n} g'alaba qozondi", gameOver: "O'yin tugadi",
      byResign: "Raqib taslim bo'ldi", resigned: "{n} taslim bo'ldi", byAgree: "O'zaro kelishuv bo'yicha", dark: "Tun rejimi", light: "Kun rejimi",
      turnOf: "{n} navbati", players: "O'yinchilar soni" },
    ru: { home: "Игровой зал", newGame: "Новая игра", menu: "Меню", modeTitle: "Выберите режим игры",
      modeLocal: "Два игрока — одно устройство", modeLocalD: "По очереди на одном экране",
      modeBot: "Против бота", modeBotD: "С компьютером: лёгкий, средний, сложный",
      modeOnline: "Онлайн — 2 устройства", modeOnlineD: "Через интернет или Wi‑Fi, по коду комнаты",
      level: "Уровень бота", easy: "Лёгкий", medium: "Средний", hard: "Сложный", start: "Начать", back: "Назад", close: "Закрыть",
      yes: "Да", no: "Нет", resign: "Сдаться", offerDraw: "Ничья", rematch: "Реванш", undo: "Отмена", flip: "Перевернуть", rules: "Правила",
      waiting: "Ожидание соперника…", shareCode: "Отправьте сопернику ссылку или сообщите этот код", serverAddr: "Сопернику нужно открыть эту ссылку:",
      copyLink: "Скопировать ссылку", copied: "Скопировано!", createRoom: "Создать комнату", joinRoom: "Войти в комнату", roomCode: "Код комнаты",
      yourName: "Ваше имя", join: "Войти", joinErr: "Комната не найдена или занята", wrongGame: "Этот код относится к другой игре",
      connLost: "Связь с сервером потеряна…", needServer: "Для онлайн-игры откройте сайт по интернет-адресу (или через Shaxmat-Server.bat).",
      oppJoined: "Соперник подключился!", rematchWait: "Ждём, пока соперник подтвердит реванш…", rematchAsk: "Соперник предлагает реванш",
      accept: "Принять", decline: "Отклонить", drawOffered: "Соперник предлагает ничью", drawDeclined: "Предложение ничьей отклонено",
      drawSent: "Предложение ничьей отправлено", confirmResign: "Вы действительно сдаётесь?", confirmNew: "Текущая партия будет завершена. Продолжить?",
      you: "Вы", bot: "Бот", opponent: "Соперник", player: "Игрок", yourTurn: "Ваш ход", oppTurn: "Соперник думает", botThinking: "Бот думает",
      youWin: "Вы победили!", youLose: "Вы проиграли", draw: "Ничья", wins: "{n} победил(а)", gameOver: "Игра окончена",
      byResign: "Соперник сдался", resigned: "{n} сдался", byAgree: "По соглашению", dark: "Ночной режим", light: "Дневной режим",
      turnOf: "Ход: {n}", players: "Количество игроков" },
    en: { home: "Game Hall", newGame: "New game", menu: "Menu", modeTitle: "Choose game mode",
      modeLocal: "Two players — one device", modeLocalD: "Take turns on the same screen",
      modeBot: "Play vs bot", modeBotD: "Against the computer: easy, medium, hard",
      modeOnline: "Online — 2 devices", modeOnlineD: "Over the internet or Wi‑Fi, with a room code",
      level: "Bot level", easy: "Easy", medium: "Medium", hard: "Hard", start: "Start", back: "Back", close: "Close",
      yes: "Yes", no: "No", resign: "Resign", offerDraw: "Draw", rematch: "Rematch", undo: "Undo", flip: "Flip", rules: "Rules",
      waiting: "Waiting for opponent…", shareCode: "Send your opponent the link or tell them this code", serverAddr: "Your opponent should open this link:",
      copyLink: "Copy link", copied: "Copied!", createRoom: "Create room", joinRoom: "Join room", roomCode: "Room code",
      yourName: "Your name", join: "Join", joinErr: "Room not found or full", wrongGame: "This code belongs to another game",
      connLost: "Lost connection to the server…", needServer: "To play online, open the site by its internet address (or via Shaxmat-Server.bat).",
      oppJoined: "Opponent joined!", rematchWait: "Waiting for the opponent to accept the rematch…", rematchAsk: "Opponent wants a rematch",
      accept: "Accept", decline: "Decline", drawOffered: "Opponent offers a draw", drawDeclined: "Draw offer declined",
      drawSent: "Draw offer sent", confirmResign: "Do you really want to resign?", confirmNew: "The current game will end. Continue?",
      you: "You", bot: "Bot", opponent: "Opponent", player: "Player", yourTurn: "Your turn", oppTurn: "Opponent is thinking", botThinking: "Bot is thinking",
      youWin: "You won!", youLose: "You lost", draw: "Draw", wins: "{n} wins", gameOver: "Game over",
      byResign: "Opponent resigned", resigned: "{n} resigned", byAgree: "By agreement", dark: "Night mode", light: "Day mode",
      turnOf: "{n} to move", players: "Players" }
  };
  function addT(d) { ['uz', 'ru', 'en'].forEach(function (l) { if (d[l]) for (var k in d[l]) T[l][k] = d[l][k]; }); }
  function t(k, o) { var s = (T[cfg.lang] && T[cfg.lang][k]) || T.uz[k] || k; if (o) for (var x in o) s = s.split('{' + x + '}').join(o[x]); return s; }

  // ---------- Sarlavha, til, tema ----------
  var titleKey = 'home', langCbs = [];
  function header(o) {
    titleKey = o.title || 'home';
    var h = '<a class="logo" href="' + (o.isHome ? '#' : 'index.html') + '">' + (o.isHome ? '' : '<span class="hbtn" style="padding:4px 8px">🏠</span>') +
      '<span class="ic">' + (o.icon || '🎲') + '</span><span class="tx" data-i="' + titleKey + '"></span></a><div class="sp"></div>' +
      '<div class="langs" id="gkLangs"><button data-l="uz">UZ</button><button data-l="ru">RU</button><button data-l="en">EN</button></div>' +
      '<button class="hbtn" id="gkTheme"></button><button class="hbtn" id="gkSound"></button>' + (o.extra || '');
    var el = document.createElement('header'); el.className = 'gk'; el.innerHTML = h;
    document.body.insertBefore(el, document.body.firstChild);
    $('gkLangs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { cfg.lang = b.dataset.l; save('lang', cfg.lang); applyLang(); }; });
    $('gkTheme').onclick = function () { cfg.dark = !cfg.dark; save('dark', cfg.dark); applyTheme(); };
    $('gkSound').onclick = function () { cfg.sound = !cfg.sound; save('sound', cfg.sound); $('gkSound').textContent = cfg.sound ? '🔊' : '🔇'; };
    $('gkSound').textContent = cfg.sound ? '🔊' : '🔇';
    var ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'gkOv'; ov.innerHTML = '<div class="modal" id="gkModal"></div>';
    document.body.appendChild(ov);
    ov.addEventListener('pointerdown', function (e) { if (e.target === ov && ov.dataset.closable) closeModal(); });
    var cv = document.createElement('canvas'); cv.id = 'gkConfetti'; document.body.appendChild(cv);
    applyLang();
  }
  function applyTheme() { document.body.classList.toggle('dark', cfg.dark); var b = $('gkTheme'); if (b) { b.textContent = cfg.dark ? '☀️' : '🌙'; b.title = t(cfg.dark ? 'light' : 'dark'); } }
  function applyLang() {
    document.documentElement.lang = cfg.lang; document.title = t(titleKey);
    document.querySelectorAll('[data-i]').forEach(function (el) { el.textContent = t(el.dataset.i); });
    var L = $('gkLangs'); if (L) L.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === cfg.lang); });
    applyTheme();
    langCbs.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function onLang(f) { langCbs.push(f); }

  // ---------- Ovoz ----------
  var AC = null;
  function ctx() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
  function tone(freq, dur, type, vol, delay) {
    if (!cfg.sound) return;
    try { var c = ctx(), o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + (delay || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02); } catch (e) {}
  }
  function noise(vol, delay, freq, len) {
    if (!cfg.sound) return;
    try { var c = ctx(), t0 = c.currentTime + (delay || 0); len = len || 0.08;
      var buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
      var s = c.createBufferSource(); s.buffer = buf; var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900; f.Q.value = 1.2;
      var g = c.createGain(); g.gain.value = vol || 0.9; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0); } catch (e) {}
  }
  var SND = {
    move: function () { noise(0.9); }, capture: function () { noise(1.2); noise(0.7, 0.06); },
    card: function () { noise(0.6, 0, 2500, 0.06); }, shuffle: function () { for (var i = 0; i < 6; i++) noise(0.4, i * 0.05, 2200, 0.05); },
    dice: function () { for (var i = 0; i < 5; i++) noise(0.7, i * 0.07 + Math.random() * 0.03, 1400, 0.05); },
    alert: function () { tone(880, 0.15, 'square', 0.06); tone(660, 0.2, 'square', 0.06, 0.12); },
    good: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.09, i * 0.08); }); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.11, i * 0.13); }); },
    lose: function () { [392, 349, 311, 262].forEach(function (f, i) { tone(f, 0.4, 'sine', 0.11, i * 0.18); }); },
    draw: function () { tone(523, 0.3, 'sine', 0.1); tone(523, 0.4, 'sine', 0.1, 0.3); }
  };
  function vib(p) { try { if (cfg.sound && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- Modal, toast, konfetti ----------
  function openModal(html, closable) { $('gkModal').innerHTML = html; $('gkOv').classList.add('show'); $('gkOv').dataset.closable = closable ? '1' : ''; }
  function closeModal() { $('gkOv').classList.remove('show'); }
  function modalOpen() { return $('gkOv').classList.contains('show'); }
  function toast(text) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = text; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3100); }
  function confirmBox(text, cb) {
    openModal('<h2 style="font-size:20px">' + esc(text) + '</h2><div class="row"><button class="bigbtn gray" id="gkNo">' + t('no') + '</button><button class="bigbtn" id="gkYes">' + t('yes') + '</button></div>', true);
    $('gkNo').onclick = function () { closeModal(); cb(false); }; $('gkYes').onclick = function () { closeModal(); cb(true); };
  }
  function confetti() {
    var cv = $('gkConfetti'), c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    var cols = ['#f7b733', '#81b64c', '#4facfe', '#ff4b4b', '#b06ab3', '#ffffff'], ps = [];
    for (var i = 0; i < 200; i++) ps.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6, vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.3, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[i % cols.length] });
    var st = performance.now();
    (function fr(now) { c.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .04; p.r += p.vr; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); });
      if (now - st < 4500) requestAnimationFrame(fr); else c.clearRect(0, 0, cv.width, cv.height); })(st);
  }
  function banner(host, text, cls) {
    host.querySelectorAll('.banner').forEach(function (b) { b.remove(); });
    var b = document.createElement('div'); b.className = 'banner ' + (cls || ''); b.textContent = text; host.appendChild(b);
    setTimeout(function () { b.remove(); }, 1600);
  }
  function particles(host, x, y, colors, n, spread) {
    for (var i = 0; i < n; i++) {
      var p = document.createElement('div'); p.className = 'particle';
      var a = Math.random() * Math.PI * 2, dist = (spread || 60) * (0.5 + Math.random()), sz = 4 + Math.random() * 9;
      p.style.left = (x - sz / 2) + 'px'; p.style.top = (y - sz / 2) + 'px'; p.style.width = p.style.height = sz + 'px';
      p.style.background = colors[i % colors.length]; p.style.setProperty('--dx', Math.cos(a) * dist + 'px'); p.style.setProperty('--dy', Math.sin(a) * dist + 'px');
      p.style.animationDuration = (0.5 + Math.random() * 0.6) + 's';
      host.appendChild(p); setTimeout(function (x) { x.remove(); }.bind(null, p), 1200);
    }
  }

  // ---------- Reaksiyalar ----------
  var REACTS = ['👍', '😂', '😮', '😡', '🤝', '🔥', '😭', '😎'], lastReact = 0;
  function buildReacts(el, onSend) {
    el.innerHTML = REACTS.map(function (e) { return '<button data-e="' + e + '">' + e + '</button>'; }).join('');
    el.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var n = Date.now(); if (n - lastReact < 1200) return; lastReact = n; onSend(b.dataset.e); }; });
  }
  function showReact(e, anchor, down) {
    if (!anchor) return;
    var r = anchor.getBoundingClientRect(), el = document.createElement('div'); el.className = 'rx' + (down ? ' down' : ''); el.textContent = e;
    el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2300);
    tone(880, 0.08, 'sine', 0.07); tone(1320, 0.12, 'sine', 0.05, 0.06);
  }
  var BOT_ANS = { '👍': ['👍', '🤝'], '😂': ['😂', '😎'], '😮': ['😎', '🔥'], '😡': ['😂', '😎'], '🤝': ['🤝', '👍'], '🔥': ['🔥', '😎'], '😭': ['😂', '🤝'], '😎': ['😮', '🔥'] };
  function botAnswer(e) { var a = BOT_ANS[e] || ['👍']; return a[Math.floor(Math.random() * a.length)]; }

  // ---------- Onlayn (server faqat xona holatini saqlaydi) ----------
  var isServer = location.protocol.indexOf('http') === 0, OFF = 0;
  function sNow() { return Date.now() + OFF; }
  function tok() { return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }
  function req(path, body) {
    var post = body !== undefined;
    return fetch(path, { method: post ? 'POST' : 'GET', headers: post ? { 'Content-Type': 'text/plain' } : {}, body: post ? body : undefined, cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.now) OFF = j.now - Date.now(); return j; });
  }
  function kvGet(room) { return req('/api/get?room=' + room); }
  function kvPut(room, ver, data) { return req('/api/put?room=' + room + '&ver=' + ver, JSON.stringify(data)); }
  function mutate(room, fn) {
    var n = 0;
    function attempt() {
      return kvGet(room).then(function (c) {
        var d = c.data ? JSON.parse(JSON.stringify(c.data)) : null, nd = fn(d);
        if (nd === false) return { ok: false, data: c.data };
        return kvPut(room, c.ver, nd).then(function (r) { if (r.ok) return { ok: true, data: nd }; if (++n < 6) return attempt(); return { ok: false, data: r.data }; });
      });
    }
    return attempt();
  }
  function copyText(txt) {
    function fb() { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); toast(t('copied')); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast(t('copied')); }, fb); else fb();
  }
  function readName() { var el = $('gkName'), n = (el && el.value.trim()) || cfg.name || ''; cfg.name = n; save('name', n); return n || t('player'); }

  // Xona: {game, gen, created, maxP, settings, players:[{name,token,seat}], state, seq, result, reactions, rematch, drawOffer}
  var room = null, poller = null, polling = false, fails = 0;
  function onlinePanelHTML() {
    if (!isServer) return '<div class="msg err">' + t('needServer') + '</div>';
    return '<div class="opt"><label class="t">' + t('yourName') + '</label><input class="txt" id="gkName" maxlength="20" value="' + esc(cfg.name) + '"></div>' +
      '<div class="row"><button class="bigbtn" id="gkCreate">' + t('createRoom') + '</button></div>' +
      '<div class="opt"><label class="t">' + t('joinRoom') + '</label><div style="display:flex;gap:8px"><input class="txt" id="gkCode" maxlength="4" inputmode="numeric" placeholder="' + t('roomCode') + '" style="letter-spacing:6px;text-align:center;font-size:20px"><button class="bigbtn" style="width:auto;padding:0 22px" id="gkJoin">' + t('join') + '</button></div></div><div id="gkMsg"></div>';
  }
  function err(k) { var m = $('gkMsg'); if (m) m.innerHTML = '<div class="msg err">' + t(k) + '</div>'; }
  // o: {game, page, maxP, settings, init(d)->state, onStart(info)}
  function bindOnline(o) {
    if ($('gkCreate')) $('gkCreate').onclick = function () { createRoom(o, 0); };
    var jn = function () { detectG(function (g) { if (g) gJoin(o); else joinRoom(o); }); };
    if ($('gkJoin')) $('gkJoin').onclick = jn;
    if ($('gkCode')) $('gkCode').addEventListener('keydown', function (e) { if (e.key === 'Enter') jn(); });
    var m = /[?&]join=(\d{4})/.exec(location.search);
    if (m && $('gkCode')) { $('gkCode').value = m[1]; ($('gkName').value ? $('gkCode') : $('gkName')).focus(); }
  }
  // server qaysi rejimni qo'llaydi: /api/g (o'yin mantig'i serverda) yoki oddiy saqlash
  var hasG = null;
  function detectG(cb) { if (hasG !== null || !isServer) return cb(!!hasG); req('/api/info').then(function (i) { hasG = !!(i && i.g); cb(hasG); }).catch(function () { hasG = false; cb(false); }); }
  function gpost(path, body) { return req(path, JSON.stringify(body)); }
  function waiting(o, code) {
    req('/api/info').then(function (inf) {
      var local = /^(localhost|127\.|\[?::1)/.test(location.hostname), links;
      var page = location.pathname.replace(/^.*\//, '') || 'index.html';
      if (local && inf.ips && inf.ips.length) links = inf.ips.map(function (ip) { return 'http://' + ip + ':' + inf.port + '/' + page + '?join=' + code; });
      else links = [location.origin + '/' + page + '?join=' + code];
      openModal('<h2>' + t('waiting') + '</h2><div style="text-align:center;color:var(--muted)">' + t('shareCode') + '</div><div class="code" id="gkWaitCode">' + code + '</div>' +
        '<div class="msg">' + t('serverAddr') + links.map(function (l) { return '<div class="addr">' + esc(l) + '</div>'; }).join('') +
        '<div style="margin-top:10px"><button class="bigbtn" id="gkCopy">📋 ' + t('copyLink') + '</button></div></div><div class="row"><button class="bigbtn gray" id="gkWBack">' + t('back') + '</button></div>', false);
      $('gkCopy').onclick = function () { copyText(links[0]); };
      $('gkWBack').onclick = function () { stop(); closeModal(); room = null; if (o.onCancel) o.onCancel(); };
    });
  }
  function gCreate(o) {
    gpost('/api/g/create', { game: o.game, name: readName(), settings: o.settings ? o.settings() : {} }).then(function (r) {
      if (r.error) return err('connLost');
      room = { code: r.room, token: r.token, seat: 0, game: o.game, g: true };
      o.onStart({ code: r.room, seat: 0, data: r.d }); waiting(o, r.room);
    }).catch(function () { err('connLost'); });
  }
  function gJoin(o) {
    var code = ($('gkCode').value || '').trim(); if (!/^\d{4}$/.test(code)) return err('joinErr');
    gpost('/api/g/join', { room: code, game: o.game, name: readName() }).then(function (r) {
      if (r.error) {
        if (r.error === 'noroom') return joinRoom(o); // eski turdagi xona bo'lishi mumkin
        return err(r.error === 'wrongGame' ? 'wrongGame' : 'joinErr');
      }
      room = { code: code, token: r.token, seat: r.seat, game: o.game, g: true };
      closeModal(); o.onStart({ code: code, seat: r.seat, data: r.d });
    }).catch(function () { err('connLost'); });
  }
  function gAct(a) {
    if (!room || !room.g) return Promise.resolve({ ok: false });
    var rm = room;
    return gpost('/api/g/act', { room: rm.code, token: rm.token, a: a }).then(function (r) {
      if (r.d && room === rm && rm.h) handle(rm, r.d, r.seat);
      return r;
    }).catch(function () { toast(t('connLost')); return { ok: false }; });
  }
  function createRoom(o, tries) {
    if (!tries && o.useG !== false) { return detectG(function (g) { if (g) gCreate(o); else createRoom(o, 1); }); }
    if (tries > 20) return err('connLost');
    var name = readName(), tk = tok(), code = String(1000 + Math.floor(Math.random() * 9000)), settings = o.settings ? o.settings() : {};
    mutate(code, function (d) {
      if (d && sNow() - (d.created || 0) < 6 * 3600000) return false;
      return { game: o.game, gen: 0, created: sNow(), maxP: o.maxP || 2, settings: settings, players: [{ name: name, token: tk, seat: 0 }], state: null, seq: 0, result: null, reactions: [], rematch: {}, drawOffer: null };
    }).then(function (r) {
      if (!r.ok) return createRoom(o, tries + 1);
      room = { code: code, token: tk, seat: 0, game: o.game };
      o.onStart({ code: code, seat: 0, data: r.data }); waiting(o, code);
    }).catch(function () { err('connLost'); });
  }
  function joinRoom(o) {
    var code = ($('gkCode').value || '').trim(), name = readName(), tk = tok(), wrong = false;
    if (!/^\d{4}$/.test(code)) return err('joinErr');
    mutate(code, function (d) {
      if (!d || d.players.length >= (d.maxP || 2)) return false;
      if ((d.game || 'chess') !== o.game) { wrong = true; return false; }
      d.players.push({ name: name, token: tk, seat: d.players.length });
      if (d.players.length >= (d.maxP || 2) && !d.state) { d.state = o.init(d); d.seq = 1; }
      return d;
    }).then(function (r) {
      if (!r.ok) return err(wrong ? 'wrongGame' : 'joinErr');
      var me = r.data.players.filter(function (p) { return p.token === tk; })[0];
      room = { code: code, token: tk, seat: me.seat, game: o.game };
      closeModal(); o.onStart({ code: code, seat: me.seat, data: r.data });
    }).catch(function () { err('connLost'); });
  }
  // h: {onData(d, seat), onReact(e, seat)}
  function start(h) {
    stop(); room.h = h; room.seen = null;
    poll(); poller = setInterval(poll, 400);
  }
  function stop() { if (poller) { clearInterval(poller); poller = null; } }
  function handle(rm, d, seat) {
      rm.seat = seat; var me = { seat: seat };
      if (!rm.seen) { rm.seen = {}; (d.reactions || []).forEach(function (x) { rm.seen[x.id] = 1; }); }
      var nr = (d.reactions || []).filter(function (x) { if (rm.seen[x.id]) return false; rm.seen[x.id] = 1; return x.seat !== me.seat && sNow() - x.t < 15000; });
      if (d.players.length >= (d.maxP || 2) && $('gkWaitCode')) { closeModal(); toast(t('oppJoined')); SND.alert(); }
      rm.h.onData(d, me.seat);
      nr.forEach(function (x) { if (rm.h.onReact) rm.h.onReact(x.e, x.seat); });
  }
  function poll() {
    if (!room || polling) return; polling = true; var rm = room;
    if (rm.g) {
      return req('/api/g/state?room=' + rm.code + '&token=' + rm.token).then(function (r) {
        polling = false; fails = 0; if (room !== rm || !r.d) return; handle(rm, r.d, r.seat);
      }).catch(function () { polling = false; if (++fails === 8) toast(t('connLost')); });
    }
    kvGet(rm.code).then(function (c) {
      polling = false; fails = 0; if (room !== rm || !c.data) return;
      var d = c.data, me = d.players.filter(function (p) { return p.token === rm.token; })[0]; if (!me) return;
      handle(rm, d, me.seat);
    }).catch(function () { polling = false; if (++fails === 8) toast(t('connLost')); });
  }
  function update(fn) { if (!room) return Promise.resolve({ ok: false }); var rm = room; return mutate(rm.code, function (d) { if (!d) return false; return fn(d, rm.seat); }).catch(function () { toast(t('connLost')); return { ok: false }; }); }
  function sendReact(e) {
    if (!room) return; var id = tok().slice(0, 8); room.seen = room.seen || {}; room.seen[id] = 1;
    if (room.g) return gAct({ t: 'react', e: e, id: id });
    update(function (d, seat) { d.reactions = (d.reactions || []).concat([{ id: id, seat: seat, e: e, t: sNow() }]).slice(-8); return d; });
  }
  // umumiy harakatlar: taslim, durang, qayta o'yin
  function action(type, init) {
    if (room && room.g) return gAct({ t: type });
    return update(function (d, seat) {
      if (type === 'resign') { if (d.result) return false; d.result = { winner: d.players.length === 2 ? 1 - seat : null, reason: 'resign', loser: seat }; }
      else if (type === 'draw_offer') { if (d.result) return false; d.drawOffer = seat; }
      else if (type === 'draw_accept') { if (d.result || d.drawOffer === null || d.drawOffer === seat) return false; d.result = { winner: null, reason: 'agree' }; d.drawOffer = null; }
      else if (type === 'draw_decline') { d.drawOffer = null; d.drawDeclined = 1 - seat; }
      else if (type === 'rematch') {
        d.rematch = d.rematch || {}; d.rematch[seat] = true;
        var all = d.players.every(function (p) { return d.rematch[p.seat]; });
        if (all) { d.gen++; d.result = null; d.drawOffer = null; d.drawDeclined = null; d.rematch = {}; d.state = init(d); d.seq = (d.seq || 0) + 1; }
      }
      return d;
    });
  }

  function endModal(o) { // {icon, title, sub, onRematch, onNew, win:bool|null}
    if (o.win === true) { SND.win(); confetti(); } else if (o.win === false) SND.lose(); else SND.draw();
    vib([60, 50, 120]);
    openModal('<div class="endIcon">' + (o.icon || '🏆') + '</div><div class="endTitle">' + esc(o.title) + '</div><div class="endSub">' + esc(o.sub || '') + '</div>' +
      '<div class="row"><button class="bigbtn gray" id="gkEClose">' + t('close') + '</button><button class="bigbtn" id="gkEAgain">' + t('rematch') + '</button></div>' +
      '<div class="row" style="margin-top:10px"><button class="bigbtn gray" id="gkENew">' + t('newGame') + '</button></div>', true);
    $('gkEClose').onclick = closeModal;
    $('gkEAgain').onclick = function () { closeModal(); o.onRematch(); };
    $('gkENew').onclick = function () { closeModal(); o.onNew(); };
  }

  return {
    $: $, cfg: cfg, load: load, save: save, esc: esc, t: t, addT: addT, header: header, applyLang: applyLang, onLang: onLang,
    tone: tone, noise: noise, SND: SND, vib: vib, openModal: openModal, closeModal: closeModal, modalOpen: modalOpen, toast: toast,
    confirmBox: confirmBox, confetti: confetti, banner: banner, particles: particles, buildReacts: buildReacts, showReact: showReact, botAnswer: botAnswer,
    isServer: isServer, sNow: sNow, tok: tok, req: req, kvGet: kvGet, mutate: mutate, copyText: copyText,
    onlinePanelHTML: onlinePanelHTML, bindOnline: bindOnline, start: start, stop: stop, update: update, sendReact: sendReact, action: action,
    gAct: gAct, isG: function () { return !!(room && room.g); }, detectG: detectG,
    room: function () { return room; }, clearRoom: function () { stop(); room = null; }, endModal: endModal
  };
})();
