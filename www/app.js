(function () {
  'use strict';
  var API = (window.ANTBYTE_API || '').replace(/\/$/, '');
  var $ = function (id) { return document.getElementById(id); };
  var USER_RE = /^[a-z0-9_]{3,20}$/;
  var MIN_PASS = 8, MAX_PASS = 64;
  var state = { username: '' };

  // ---------- التنقل ----------
  function show(id) {
    var all = document.querySelectorAll('.screen');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
    $(id).classList.add('active');
  }
  function clearErrors() {
    ['l-err', 'r-err', 'p-err'].forEach(function (i) { $(i).textContent = ''; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { clearErrors(); show(t.getAttribute('data-go')); }
  });

  // ---------- التخزين ----------
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }

  // ---------- الشبكة ----------
  var MESSAGES = {
    invalid_username: 'اسم المستخدم غير صالح',
    invalid_password: 'رمز الدخول غير صالح',
    username_taken: 'اسم المستخدم محجوز، اختر اسماً آخر',
    invalid_credentials: 'اسم المستخدم أو رمز الدخول غير صحيح',
    too_many_requests: 'محاولات كثيرة، حاول لاحقاً',
    server_error: 'خطأ في الخادم، حاول مجدداً',
    network: 'تعذر الاتصال، تحقق من الإنترنت'
  };
  function post(path, body) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 45000);
    return fetch(API + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (r) {
      clearTimeout(timer);
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var err = new Error(j.error || 'server_error'); err.code = j.error || 'server_error'; throw err; }
        return j;
      });
    }, function () {
      clearTimeout(timer);
      var err = new Error('network'); err.code = 'network'; throw err;
    });
  }
  function msg(e) { return MESSAGES[e.code] || MESSAGES.server_error; }
  function busy(btn, on, label) {
    btn.disabled = on;
    if (on) { btn.dataset.l = btn.textContent; btn.textContent = label || '...'; }
    else if (btn.dataset.l) { btn.textContent = btn.dataset.l; }
  }
  function cleanUser(e) { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); }
  function bindShow(checkId, ids) {
    $(checkId).addEventListener('change', function (e) {
      ids.forEach(function (i) { $(i).type = e.target.checked ? 'text' : 'password'; });
    });
  }

  // ---------- تسجيل حساب: 1 اسم المستخدم ----------
  $('r-user').addEventListener('input', cleanUser);
  $('r-next').addEventListener('click', function () {
    var u = $('r-user').value.trim().toLowerCase(), err = $('r-err'), btn = $('r-next');
    err.textContent = '';
    if (!USER_RE.test(u)) { err.textContent = 'اسم المستخدم من 3 إلى 20 خانة (a-z و 0-9 و _)'; return; }
    busy(btn, true, 'جارٍ الفحص...');
    post('/api/check', { username: u }).then(function (r) {
      busy(btn, false);
      if (!r.available) { err.textContent = MESSAGES.username_taken; return; }
      state.username = u;
      $('p1').value = ''; $('p2').value = ''; $('p-err').textContent = '';
      $('p-show').checked = false; $('p1').type = 'password'; $('p2').type = 'password';
      show('s-reg-pass');
    }).catch(function (e) { busy(btn, false); err.textContent = msg(e); });
  });

  // ---------- تسجيل حساب: 2 رمز الدخول مرتين ----------
  bindShow('p-show', ['p1', 'p2']);
  $('p-btn').addEventListener('click', function () {
    var p1 = $('p1').value, p2 = $('p2').value, err = $('p-err'), btn = $('p-btn');
    err.textContent = '';
    if (p1.length < MIN_PASS) { err.textContent = 'رمز الدخول قصير، ' + MIN_PASS + ' خانات على الأقل'; return; }
    if (p1.length > MAX_PASS) { err.textContent = 'رمز الدخول طويل جداً'; return; }
    if (p1 !== p2) { err.textContent = 'الرمزان غير متطابقين'; return; }
    busy(btn, true, 'جارٍ إنشاء الحساب...');
    post('/api/register', { username: state.username, password: p1 }).then(function (r) {
      busy(btn, false);
      save('antbyte_token', r.token);
      save('antbyte_user', r.username);
      $('p1').value = ''; $('p2').value = '';
      show('s-home');
    }).catch(function (e) {
      busy(btn, false);
      if (e.code === 'username_taken') { $('r-err').textContent = MESSAGES.username_taken; show('s-reg-name'); }
      else err.textContent = msg(e);
    });
  });
  $('p2').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('p-btn').click(); });

  // ---------- تسجيل الدخول ----------
  bindShow('l-show', ['l-pass']);
  $('l-user').addEventListener('input', cleanUser);
  function login() {
    var u = $('l-user').value.trim().toLowerCase(), p = $('l-pass').value, err = $('l-err'), btn = $('l-btn');
    err.textContent = '';
    if (!u || !p) { err.textContent = 'أدخل اسم المستخدم ورمز الدخول'; return; }
    busy(btn, true, 'جارٍ الدخول...');
    post('/api/login', { username: u, password: p }).then(function (r) {
      busy(btn, false);
      save('antbyte_token', r.token);
      save('antbyte_user', r.username);
      $('l-pass').value = '';
      show('s-home');
    }).catch(function (e) { busy(btn, false); err.textContent = msg(e); });
  }
  $('l-btn').addEventListener('click', login);
  $('l-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });

  // ---------- للتجربة: 7 نقرات على النملة في الشاشة الفارغة = تسجيل خروج ----------
  var taps = 0, tapTimer;
  $('home-ant').addEventListener('click', function () {
    taps++; clearTimeout(tapTimer);
    tapTimer = setTimeout(function () { taps = 0; }, 2000);
    if (taps >= 7) {
      taps = 0;
      var t = load('antbyte_token');
      if (t) fetch(API + '/api/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + t } }).catch(function () {});
      drop('antbyte_token'); drop('antbyte_user');
      show('s-welcome');
    }
  });

  // ---------- البداية ----------
  if (load('antbyte_token')) show('s-home');
})();
