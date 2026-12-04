(function () {
  'use strict';
  var API = (window.ANTBYTE_API || '').replace(/\/$/, '');
  var $ = function (id) { return document.getElementById(id); };
    var MIN_PASS = 8, MAX_PASS = 64;
  // قواعد اسم المستخدم (على نمط إنستقرام) مع سبب واضح لكل خطأ
  function userError(u) {
    if (!u) return 'اكتب اسم المستخدم';
    if (u.length < 3) return 'اسم المستخدم قصير، يجب ألا يقل عن 3 خانات';
    if (u.length > 30) return 'اسم المستخدم طويل، يجب ألا يزيد عن 30 خانة';
    if (!/^[a-z0-9._]+$/.test(u)) return 'اسم المستخدم يقبل الحروف الإنجليزية والأرقام والنقطة (.) والشرطة السفلية (_) فقط';
    if (!/[a-z]/.test(u)) return 'اسم المستخدم يجب أن يحتوي على حرف إنجليزي واحد على الأقل';
    if (u.charAt(0) === '.' || u.charAt(u.length - 1) === '.') return 'اسم المستخدم لا يمكن أن يبدأ بنقطة أو ينتهي بها';
    if (u.indexOf('..') !== -1) return 'اسم المستخدم لا يقبل نقطتين متتاليتين';
    return '';
  }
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
    username_short: 'اسم المستخدم قصير، يجب ألا يقل عن 3 خانات',
    username_long: 'اسم المستخدم طويل، يجب ألا يزيد عن 30 خانة',
    username_chars: 'اسم المستخدم يقبل الحروف الإنجليزية والأرقام والنقطة (.) والشرطة السفلية (_) فقط',
    username_no_letter: 'اسم المستخدم يجب أن يحتوي على حرف إنجليزي واحد على الأقل',
    username_period_edge: 'اسم المستخدم لا يمكن أن يبدأ بنقطة أو ينتهي بها',
    username_double_period: 'اسم المستخدم لا يقبل نقطتين متتاليتين',
    password_short: 'كلمة السر قصيرة، يجب ألا تقل عن 8 خانات',
    password_long: 'كلمة السر طويلة، يجب ألا تزيد عن 64 خانة',
    username_taken: 'اسم المستخدم محجوز، اختر اسماً آخر',
    invalid_credentials: 'اسم المستخدم أو كلمة السر غير صحيحة',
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
  function cleanUser(e) { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''); }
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
    var ue = userError(u);
    if (ue) { err.textContent = ue; return; }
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

  // ---------- تسجيل حساب: 2 كلمة السر مرتين ----------
  bindShow('p-show', ['p1', 'p2']);
  $('p-btn').addEventListener('click', function () {
    var p1 = $('p1').value, p2 = $('p2').value, err = $('p-err'), btn = $('p-btn');
    err.textContent = '';
    if (!p1) { err.textContent = 'اكتب كلمة السر'; return; }
    if (p1.length < MIN_PASS) { err.textContent = 'كلمة السر قصيرة (' + p1.length + ' خانات)، يجب ألا تقل عن ' + MIN_PASS + ' خانات'; return; }
    if (p1.length > MAX_PASS) { err.textContent = 'كلمة السر طويلة، يجب ألا تزيد عن ' + MAX_PASS + ' خانة'; return; }
    if (!p2) { err.textContent = 'أعد كتابة كلمة السر في الخانة الثانية'; return; }
    if (p1 !== p2) { err.textContent = 'كلمتا السر غير متطابقتين، تأكد من كتابتهما بنفس الشكل'; return; }
    busy(btn, true, 'جارٍ إنشاء الحساب...');
    post('/api/register', { username: state.username, password: p1 }).then(function (r) {
      busy(btn, false);
      save('antbyte_token', r.token);
      save('antbyte_user', r.username);
      $('p1').value = ''; $('p2').value = '';
      show('s-home');
    }).catch(function (e) {
      busy(btn, false);
      if (e.code === 'username_taken' || /^username_/.test(e.code)) { $('r-err').textContent = msg(e); show('s-reg-name'); }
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
    if (!u || !p) { err.textContent = 'أدخل اسم المستخدم وكلمة السر'; return; }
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

  // ---------- زر الرجوع في أندرويد: خطوة للخلف، والخروج فقط من الشاشة الأولى أو الرئيسية ----------
  var PARENT = { 's-login': 's-welcome', 's-reg-name': 's-welcome', 's-reg-pass': 's-reg-name' };
  function currentScreen() {
    var a = document.querySelector('.screen.active');
    return a ? a.id : 's-welcome';
  }
  var AppPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppPlugin && AppPlugin.addListener) {
    AppPlugin.addListener('backButton', function () {
      var back = PARENT[currentScreen()];
      if (back) { clearErrors(); show(back); }
      else AppPlugin.exitApp();
    });
  }

  // ---------- البداية ----------
  if (load('antbyte_token')) show('s-home');
})();
