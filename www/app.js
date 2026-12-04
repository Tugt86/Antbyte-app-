(function () {
  'use strict';
  var API = (window.ANTBYTE_API || '').replace(/\/$/, '');
  var $ = function (id) { return document.getElementById(id); };
  var MIN_PASS = 8, MAX_PASS = 64, MAX_MSG = 500;
  // long-poll: الرسالة تظهر فور وصولها دون استطلاع متكرر

  // ---------- شعار النملة (مضمّن ليشتغل الوميض على WebView) ----------
  var ANT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 18 19" shape-rendering="crispEdges">'
    + '<defs>'
    + '<radialGradient id="gl"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".95"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="gr"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".95"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="gs"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    + '</defs>'
    + '<style type="text/css">@keyframes ant-fade{0%,100%{opacity:0}40%,60%{opacity:1}}.l,.r,.s{opacity:0;animation:ant-fade 2.2s ease-in-out infinite}.r{animation-delay:1.1s}.s{animation-delay:.55s}</style>'
    + '<g fill="#fff">'
    + '<rect x="5" y="0" width="1" height="1"/><rect x="8" y="0" width="1" height="1"/>'
    + '<rect x="2" y="1" width="1" height="1"/><rect x="6" y="1" width="1" height="1"/><rect x="7" y="1" width="1" height="1"/><rect x="11" y="1" width="1" height="1"/>'
    + '<rect x="3" y="2" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="6" y="2" width="1" height="1"/><rect x="7" y="2" width="1" height="1"/><rect x="8" y="2" width="1" height="1"/><rect x="10" y="2" width="1" height="1"/>'
    + '<rect x="3" y="3" width="1" height="1"/><rect x="10" y="3" width="1" height="1"/>'
    + '<rect x="0" y="4" width="1" height="1"/><rect x="1" y="4" width="1" height="1"/><rect x="4" y="4" width="1" height="1"/><rect x="6" y="4" width="1" height="1"/><rect x="7" y="4" width="1" height="1"/><rect x="9" y="4" width="1" height="1"/><rect x="12" y="4" width="1" height="1"/><rect x="13" y="4" width="1" height="1"/>'
    + '<rect x="2" y="5" width="1" height="1"/><rect x="5" y="5" width="1" height="1"/><rect x="6" y="5" width="1" height="1"/><rect x="7" y="5" width="1" height="1"/><rect x="8" y="5" width="1" height="1"/><rect x="11" y="5" width="1" height="1"/>'
    + '<rect x="3" y="6" width="1" height="1"/><rect x="5" y="6" width="1" height="1"/><rect x="6" y="6" width="1" height="1"/><rect x="7" y="6" width="1" height="1"/><rect x="8" y="6" width="1" height="1"/><rect x="10" y="6" width="1" height="1"/>'
    + '<rect x="6" y="7" width="1" height="1"/><rect x="7" y="7" width="1" height="1"/>'
    + '<rect x="4" y="8" width="1" height="1"/><rect x="9" y="8" width="1" height="1"/>'
    + '<rect x="3" y="9" width="1" height="1"/><rect x="6" y="9" width="1" height="1"/><rect x="7" y="9" width="1" height="1"/><rect x="10" y="9" width="1" height="1"/>'
    + '<rect x="2" y="10" width="1" height="1"/><rect x="5" y="10" width="1" height="1"/><rect x="6" y="10" width="1" height="1"/><rect x="7" y="10" width="1" height="1"/><rect x="8" y="10" width="1" height="1"/><rect x="11" y="10" width="1" height="1"/>'
    + '<rect x="2" y="11" width="1" height="1"/><rect x="5" y="11" width="1" height="1"/><rect x="6" y="11" width="1" height="1"/><rect x="7" y="11" width="1" height="1"/><rect x="8" y="11" width="1" height="1"/><rect x="11" y="11" width="1" height="1"/>'
    + '<rect x="1" y="12" width="1" height="1"/><rect x="5" y="12" width="1" height="1"/><rect x="6" y="12" width="1" height="1"/><rect x="7" y="12" width="1" height="1"/><rect x="8" y="12" width="1" height="1"/><rect x="12" y="12" width="1" height="1"/>'
    + '<rect x="5" y="13" width="1" height="1"/><rect x="6" y="13" width="1" height="1"/><rect x="7" y="13" width="1" height="1"/><rect x="8" y="13" width="1" height="1"/>'
    + '<rect x="6" y="14" width="1" height="1"/><rect x="7" y="14" width="1" height="1"/>'
    + '</g>'
    + '<g class="l"><circle cx="2.5" cy="1.5" r="2.2" fill="url(#gl)"/><rect x="2" y="1" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="l"><circle cx="0.5" cy="4.5" r="2.2" fill="url(#gl)"/><rect x="0" y="4" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="l"><circle cx="1.5" cy="12.5" r="2.2" fill="url(#gl)"/><rect x="1" y="12" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="r"><circle cx="11.5" cy="1.5" r="2.2" fill="url(#gr)"/><rect x="11" y="1" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="r"><circle cx="13.5" cy="4.5" r="2.2" fill="url(#gr)"/><rect x="13" y="4" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="r"><circle cx="12.5" cy="12.5" r="2.2" fill="url(#gr)"/><rect x="12" y="12" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="s"><circle cx="5.5" cy="0.5" r="2.2" fill="url(#gs)"/><rect x="5" y="0" width="1" height="1" fill="#ff2a2a"/></g>'
    + '<g class="s"><circle cx="8.5" cy="0.5" r="2.2" fill="url(#gs)"/><rect x="8" y="0" width="1" height="1" fill="#ff2a2a"/></g>'
    + '</svg>';

  function injectLogos() {
    ['logo-welcome', 'logo-login', 'logo-reg', 'logo-pass'].forEach(function (id) {
      var el = $(id);
      if (el) el.innerHTML = ANT_SVG;
    });
  }
  injectLogos();

  // قواعد اسم المستخدم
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

  var state = {
    username: '',
    token: null,
    chatWith: null,
    lastMsgId: null,
    lastUpdate: null,
    replyTo: null,
    editingId: null,
    activeMsg: null,
    msgIndex: {},
    pollTimer: null
  };

  // ---------- التخزين ----------
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }

  // ---------- التنقل ----------
  function show(id) {
    var all = document.querySelectorAll('.screen');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
    $(id).classList.add('active');
    if (id !== 's-chat') stopPoll();
  }
  function clearErrors() {
    ['l-err', 'r-err', 'p-err'].forEach(function (i) { var e = $(i); if (e) e.textContent = ''; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { clearErrors(); show(t.getAttribute('data-go')); }
  });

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
    network: 'تعذر الاتصال، تحقق من الإنترنت',
    unauthorized: 'انتهت الجلسة، سجّل الدخول مجدداً',
    not_found: 'المستخدم غير موجود',
    already_requested: 'طلب المراسلة مُرسل مسبقاً',
    already_contacts: 'أنتما بالفعل جهات اتصال',
    cannot_self: 'لا يمكنك إرسال طلب لنفسك',
    not_contacts: 'يجب قبول طلب المراسلة أولاً',
    empty_message: 'اكتب رسالة'
  };

  function authHeaders() {
    var h = { 'Content-Type': 'application/json' };
    if (state.token) h['Authorization'] = 'Bearer ' + state.token;
    return h;
  }

  function req(method, path, body, timeoutMs) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs || 30000);
    var opts = { method: method, headers: authHeaders(), signal: ctrl.signal };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return fetch(API + path, opts).then(function (r) {
      clearTimeout(timer);
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) {
          // invalid_credentials أثناء تسجيل الدخول ≠ انتهاء جلسة
          var code = j.error || 'unauthorized';
          if (code === 'unauthorized' && state.token) logout(true);
          var err = new Error(code); err.code = code; throw err;
        }
        if (!r.ok) { var err2 = new Error(j.error || 'server_error'); err2.code = j.error || 'server_error'; throw err2; }
        return j;
      });
    }, function () {
      clearTimeout(timer);
      var err = new Error('network'); err.code = 'network'; throw err;
    });
  }
  function post(path, body) { return req('POST', path, body); }
  function get(path) { return req('GET', path); }
  function msg(e) { return MESSAGES[e.code] || MESSAGES.server_error; }
  function busy(btn, on, label) {
    if (!btn) return;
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
  function letter(u) { return (u || '?').charAt(0).toUpperCase(); }
  function setAvatar(el, u) { if (el) el.textContent = letter(u); }

  // ---------- تسجيل حساب ----------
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

  bindShow('p-show', ['p1', 'p2']);
  $('p-btn').addEventListener('click', function () {
    var p1 = $('p1').value, p2 = $('p2').value, err = $('p-err'), btn = $('p-btn');
    err.textContent = '';
    if (!p1) { err.textContent = 'اكتب كلمة السر'; return; }
    if (p1.length < MIN_PASS) { err.textContent = 'كلمة السر قصيرة، يجب ألا تقل عن ' + MIN_PASS + ' خانات'; return; }
    if (p1.length > MAX_PASS) { err.textContent = 'كلمة السر طويلة، يجب ألا تزيد عن ' + MAX_PASS + ' خانة'; return; }
    if (!p2) { err.textContent = 'أعد كتابة كلمة السر'; return; }
    if (p1 !== p2) { err.textContent = 'كلمتا السر غير متطابقتين'; return; }
    busy(btn, true, 'جارٍ إنشاء الحساب...');
    post('/api/register', { username: state.username, password: p1 }).then(function (r) {
      busy(btn, false);
      afterAuth(r);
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
      afterAuth(r);
    }).catch(function (e) { busy(btn, false); err.textContent = msg(e); });
  }
  $('l-btn').addEventListener('click', login);
  $('l-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });

  function afterAuth(r) {
    state.token = r.token;
    state.username = r.username;
    save('antbyte_token', r.token);
    save('antbyte_user', r.username);
    $('l-pass').value = '';
    enterHome();
  }

  function logout(silent) {
    var t = state.token || load('antbyte_token');
    if (t && !silent) {
      fetch(API + '/api/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + t } }).catch(function () {});
    }
    state.token = null;
    state.username = '';
    state.chatWith = null;
    stopPoll();
    drop('antbyte_token');
    drop('antbyte_user');
    show('s-welcome');
  }

  $('btn-logout').addEventListener('click', function () {
    if (confirm('تسجيل الخروج؟')) logout(false);
  });

  // ---------- الرئيسية ----------
  function enterHome() {
    setAvatar($('me-avatar'), state.username);
    $('me-name').textContent = state.username;
    show('s-home');
    loadContacts();
    loadRequestCount();
  }

  function loadContacts() {
    get('/api/contacts').then(function (r) {
      var list = $('contacts-list');
      var contacts = r.contacts || [];
      if (!contacts.length) {
        list.innerHTML = '<div class="empty" id="contacts-empty">لا جهات اتصال بعد.<br>ابحث عن مستخدم وأرسل طلب مراسلة.</div>';
        return;
      }
      list.innerHTML = contacts.map(function (c) {
        return '<div class="row" data-chat="' + escapeAttr(c.username) + '">'
          + '<span class="avatar sm">' + letter(c.username) + '</span>'
          + '<div class="row-body"><div class="row-name">' + escapeHtml(c.username) + '</div>'
          + (c.last ? '<div class="row-sub">' + escapeHtml(c.last) + '</div>' : '')
          + '</div></div>';
      }).join('');
    }).catch(function () {});
  }

  function loadRequestCount() {
    get('/api/requests').then(function (r) {
      var n = (r.requests || []).length;
      var b = $('req-badge');
      if (n > 0) { b.textContent = n > 9 ? '9+' : String(n); b.classList.remove('hidden'); }
      else b.classList.add('hidden');
    }).catch(function () {});
  }

  document.getElementById('contacts-list').addEventListener('click', function (e) {
    var row = e.target.closest('[data-chat]');
    if (row) openChat(row.getAttribute('data-chat'));
  });

  // ---------- البحث ----------
  $('btn-search').addEventListener('click', function () {
    $('search-q').value = '';
    $('search-results').innerHTML = '<div class="empty muted">اكتب اسم مستخدم للبحث</div>';
    show('s-search');
    setTimeout(function () { $('search-q').focus(); }, 100);
  });

  var searchTimer;
  $('search-q').addEventListener('input', function () {
    cleanUser({ target: this });
    clearTimeout(searchTimer);
    var q = this.value.trim().toLowerCase();
    if (q.length < 2) {
      $('search-results').innerHTML = '<div class="empty muted">اكتب حرفين على الأقل</div>';
      return;
    }
    searchTimer = setTimeout(function () {
      post('/api/users/search', { q: q }).then(function (r) {
        var users = r.users || [];
        if (!users.length) {
          $('search-results').innerHTML = '<div class="empty muted">لا نتائج</div>';
          return;
        }
        $('search-results').innerHTML = users.map(function (u) {
          var status = u.status || 'none';
          var action = '';
          if (status === 'none') action = '<button class="btn sm primary" data-req="' + escapeAttr(u.username) + '">طلب مراسلة</button>';
          else if (status === 'pending_out') action = '<span class="muted" style="font-size:12px">بانتظار القبول</span>';
          else if (status === 'pending_in') action = '<span class="muted" style="font-size:12px">طلب وارد</span>';
          else if (status === 'contacts') action = '<button class="btn sm" data-chat="' + escapeAttr(u.username) + '">محادثة</button>';
          else if (status === 'self') action = '<span class="muted" style="font-size:12px">أنت</span>';
          return '<div class="row">'
            + '<span class="avatar sm">' + letter(u.username) + '</span>'
            + '<div class="row-body"><div class="row-name">' + escapeHtml(u.username) + '</div></div>'
            + '<div class="row-actions">' + action + '</div></div>';
        }).join('');
      }).catch(function (e) {
        $('search-results').innerHTML = '<div class="empty" style="color:var(--err)">' + escapeHtml(msg(e)) + '</div>';
      });
    }, 350);
  });

  $('search-results').addEventListener('click', function (e) {
    var reqBtn = e.target.closest('[data-req]');
    if (reqBtn) {
      var un = reqBtn.getAttribute('data-req');
      reqBtn.disabled = true;
      reqBtn.textContent = '...';
      post('/api/requests', { to: un }).then(function () {
        reqBtn.outerHTML = '<span class="muted" style="font-size:12px">بانتظار القبول</span>';
      }).catch(function (err) {
        reqBtn.disabled = false;
        reqBtn.textContent = 'طلب مراسلة';
        alert(msg(err));
      });
      return;
    }
    var chatBtn = e.target.closest('[data-chat]');
    if (chatBtn) openChat(chatBtn.getAttribute('data-chat'));
  });

  // ---------- الطلبات ----------
  $('btn-requests').addEventListener('click', function () {
    show('s-requests');
    loadRequests();
  });

  function loadRequests() {
    get('/api/requests').then(function (r) {
      var list = $('requests-list');
      var reqs = r.requests || [];
      if (!reqs.length) {
        list.innerHTML = '<div class="empty muted">لا طلبات حالياً</div>';
        return;
      }
      list.innerHTML = reqs.map(function (rq) {
        return '<div class="row" data-rid="' + escapeAttr(rq.id) + '">'
          + '<span class="avatar sm">' + letter(rq.from) + '</span>'
          + '<div class="row-body"><div class="row-name">' + escapeHtml(rq.from) + '</div>'
          + '<div class="row-sub">يريد مراسلتك</div></div>'
          + '<div class="row-actions">'
          + '<button class="btn sm primary" data-accept="' + escapeAttr(rq.id) + '">قبول</button>'
          + '<button class="btn sm" data-reject="' + escapeAttr(rq.id) + '">رفض</button>'
          + '</div></div>';
      }).join('');
    }).catch(function () {
      $('requests-list').innerHTML = '<div class="empty" style="color:var(--err)">تعذر التحميل</div>';
    });
  }

  $('requests-list').addEventListener('click', function (e) {
    var acc = e.target.closest('[data-accept]');
    var rej = e.target.closest('[data-reject]');
    if (acc) {
      var id = acc.getAttribute('data-accept');
      post('/api/requests/' + id + '/accept', {}).then(function () {
        loadRequests();
        loadRequestCount();
        loadContacts();
      }).catch(function (err) { alert(msg(err)); });
    } else if (rej) {
      var id2 = rej.getAttribute('data-reject');
      post('/api/requests/' + id2 + '/reject', {}).then(function () {
        loadRequests();
        loadRequestCount();
      }).catch(function (err) { alert(msg(err)); });
    }
  });

  // ---------- الدردشة ----------
  function clearReplyEdit() {
    state.replyTo = null;
    state.editingId = null;
    $('reply-bar').classList.remove('show');
    $('msg-input').placeholder = 'رسالة...';
  }

  function openChat(username) {
    state.chatWith = username;
    state.lastMsgId = null;
    state.lastUpdate = null;
    state.seenIds = {};
    state.msgIndex = {};
    clearReplyEdit();
    setAvatar($('chat-avatar'), username);
    $('chat-name').textContent = username;
    $('messages').innerHTML = '';
    $('msg-input').value = '';
    $('send-btn').disabled = true;
    show('s-chat');
    loadMessages(true, false).then(function () { startPoll(); });
  }

  $('chat-back').addEventListener('click', function () {
    stopPoll();
    state.chatWith = null;
    clearReplyEdit();
    show('s-home');
    loadContacts();
  });

  function loadMessages(scrollBottom, wait) {
    if (!state.chatWith) return Promise.resolve();
    var q = '/api/messages?with=' + encodeURIComponent(state.chatWith);
    if (state.lastMsgId) q += '&after=' + encodeURIComponent(state.lastMsgId);
    if (state.lastUpdate) q += '&since=' + encodeURIComponent(state.lastUpdate);
    if (wait) q += '&wait=1';
    return req('GET', q, undefined, wait ? 35000 : 30000).then(function (r) {
      var msgs = r.messages || [];
      var updates = r.updates || [];
      var box = $('messages');
      var wasBottom = scrollBottom || (box.scrollHeight - box.scrollTop - box.clientHeight < 80);

      updates.forEach(function (m) {
        if (m.updatedAt && (!state.lastUpdate || m.updatedAt > state.lastUpdate)) state.lastUpdate = m.updatedAt;
        applyMsgUpdate(m);
      });

      msgs.forEach(function (m) {
        if (m.id && state.seenIds && state.seenIds[m.id]) {
          applyMsgUpdate(m);
          return;
        }
        if (m.id) {
          if (!state.seenIds) state.seenIds = {};
          state.seenIds[m.id] = 1;
        }
        appendMsg(m);
        state.lastMsgId = m.id;
        if (m.updatedAt && (!state.lastUpdate || m.updatedAt > state.lastUpdate)) state.lastUpdate = m.updatedAt;
        else if (m.at && (!state.lastUpdate || m.at > state.lastUpdate)) state.lastUpdate = m.at;
      });
      if (wasBottom) box.scrollTop = box.scrollHeight;
    }).catch(function (e) {
      if (e && e.code === 'network') return;
    });
  }

  function formatTime(iso) {
    try {
      var d = new Date(iso);
      return pad(d.getHours()) + ':' + pad(d.getMinutes());
    } catch (e) { return ''; }
  }

  function renderReactions(reactions) {
    if (!reactions) return '';
    var keys = Object.keys(reactions);
    if (!keys.length) return '';
    return '<div class="msg-reactions">' + keys.map(function (em) {
      var r = reactions[em];
      var cls = r.mine ? 'rxn mine' : 'rxn';
      return '<span class="' + cls + '" data-rxn="' + escapeAttr(em) + '">' + em + (r.count > 1 ? ' ' + r.count : '') + '</span>';
    }).join('') + '</div>';
  }

  function buildMsgInner(m) {
    if (m.deleted) {
      return '<div class="msg deleted">تم حذف هذه الرسالة</div><div class="msg-meta"><span class="msg-time">' + formatTime(m.at) + '</span></div>';
    }
    var reply = '';
    if (m.replyText) {
      var who = m.replyFrom ? escapeHtml(m.replyFrom) + ': ' : '';
      reply = '<div class="msg-reply-ref">' + who + escapeHtml(m.replyText) + '</div>';
    }
    var meta = '<div class="msg-meta"><span class="msg-time">' + formatTime(m.at) + '</span>'
      + (m.edited ? '<span class="msg-edited">معدّلة</span>' : '') + '</div>';
    return reply + '<div class="msg">' + escapeHtml(m.text) + '</div>' + meta + renderReactions(m.reactions);
  }

  function appendMsg(m) {
    var box = $('messages');
    var wrap = document.createElement('div');
    var mine = m.from === state.username;
    wrap.className = 'msg-wrap ' + (mine ? 'me' : 'them');
    if (m.id) wrap.dataset.id = m.id;
    wrap.innerHTML = buildMsgInner(m);
    box.appendChild(wrap);
    if (m.id) state.msgIndex[m.id] = { el: wrap, data: m };
  }

  function applyMsgUpdate(m) {
    if (!m.id || !state.msgIndex[m.id]) return;
    var entry = state.msgIndex[m.id];
    entry.data = Object.assign({}, entry.data, m);
    entry.el.innerHTML = buildMsgInner(entry.data);
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function startPoll() {
    stopPoll();
    state.pollAlive = true;
    function loop() {
      if (!state.pollAlive || !state.chatWith) return;
      loadMessages(false, true).then(function () {
        if (state.pollAlive && state.chatWith) loop();
      });
    }
    loop();
  }
  function stopPoll() {
    state.pollAlive = false;
  }

  // فتح قائمة الإجراءات بالضغط المطوّل / النقر
  var pressTimer = null;
  $('messages').addEventListener('pointerdown', function (e) {
    var wrap = e.target.closest('.msg-wrap');
    if (!wrap || !wrap.dataset.id) return;
    if (e.target.closest('[data-rxn]')) return;
    pressTimer = setTimeout(function () {
      pressTimer = null;
      openMsgSheet(wrap.dataset.id);
    }, 420);
  });
  $('messages').addEventListener('pointerup', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
  $('messages').addEventListener('pointercancel', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
  $('messages').addEventListener('pointerleave', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
  // نقر عادي على فقاعة أيضاً يفتح القائمة (أسهل على الموبايل)
  $('messages').addEventListener('click', function (e) {
    var rxn = e.target.closest('[data-rxn]');
    if (rxn) {
      var wrap = rxn.closest('.msg-wrap');
      if (wrap && wrap.dataset.id) toggleReact(wrap.dataset.id, rxn.getAttribute('data-rxn'));
    }
  });
  // نقر مزدوج لفتح القائمة بسرعة
  $('messages').addEventListener('dblclick', function (e) {
    var wrap = e.target.closest('.msg-wrap');
    if (wrap && wrap.dataset.id) openMsgSheet(wrap.dataset.id);
  });

  function openMsgSheet(id) {
    var entry = state.msgIndex[id];
    if (!entry || entry.data.deleted) return;
    state.activeMsg = entry.data;
    var mine = entry.data.from === state.username;
    $('sheet-preview').textContent = entry.data.text || '';
    $('act-edit').style.display = mine ? '' : 'none';
    $('act-delete').style.display = mine ? '' : 'none';
    $('msg-sheet').classList.add('show');
  }
  function closeMsgSheet() {
    $('msg-sheet').classList.remove('show');
    state.activeMsg = null;
  }
  $('msg-sheet').addEventListener('click', function (e) {
    if (e.target === $('msg-sheet')) closeMsgSheet();
  });
  $('act-cancel').addEventListener('click', closeMsgSheet);

  $('act-reply').addEventListener('click', function () {
    if (!state.activeMsg) return;
    state.editingId = null;
    state.replyTo = { id: state.activeMsg.id, text: state.activeMsg.text, from: state.activeMsg.from };
    $('reply-label').textContent = 'رد على ' + state.activeMsg.from;
    $('reply-text').textContent = state.activeMsg.text;
    $('reply-bar').classList.add('show');
    $('msg-input').placeholder = 'اكتب ردك...';
    closeMsgSheet();
    $('msg-input').focus();
  });

  $('act-edit').addEventListener('click', function () {
    if (!state.activeMsg || state.activeMsg.from !== state.username) return;
    state.replyTo = null;
    state.editingId = state.activeMsg.id;
    $('reply-bar').classList.remove('show');
    $('msg-input').value = state.activeMsg.text;
    $('msg-input').placeholder = 'تعديل الرسالة...';
    $('send-btn').disabled = !state.activeMsg.text.trim();
    closeMsgSheet();
    $('msg-input').focus();
  });

  $('act-delete').addEventListener('click', function () {
    if (!state.activeMsg || state.activeMsg.from !== state.username) return;
    var id = state.activeMsg.id;
    closeMsgSheet();
    if (!confirm('حذف الرسالة؟')) return;
    req('DELETE', '/api/messages/' + encodeURIComponent(id)).then(function () {
      applyMsgUpdate({ id: id, deleted: true, text: '', reactions: {} });
    }).catch(function (err) { alert(msg(err)); });
  });

  // تفاعل من الشريط
  $('react-row').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-emoji]');
    if (!btn || !state.activeMsg) return;
    var id = state.activeMsg.id;
    var emoji = btn.getAttribute('data-emoji');
    closeMsgSheet();
    toggleReact(id, emoji);
  });

  function toggleReact(id, emoji) {
    post('/api/messages/' + encodeURIComponent(id) + '/react', { emoji: emoji }).then(function (r) {
      applyMsgUpdate({ id: id, reactions: r.reactions || {} });
      if (r.updatedAt && (!state.lastUpdate || r.updatedAt > state.lastUpdate)) state.lastUpdate = r.updatedAt;
    }).catch(function (err) { alert(msg(err)); });
  }

  $('reply-cancel').addEventListener('click', function () {
    clearReplyEdit();
    $('msg-input').value = '';
    $('send-btn').disabled = true;
  });

  $('msg-input').addEventListener('input', function () {
    $('send-btn').disabled = !this.value.trim();
  });

  $('composer').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('msg-input').value.trim();
    if (!text || !state.chatWith) return;
    if (text.length > MAX_MSG) text = text.slice(0, MAX_MSG);

    // تعديل
    if (state.editingId) {
      var eid = state.editingId;
      $('msg-input').value = '';
      $('send-btn').disabled = true;
      clearReplyEdit();
      req('PATCH', '/api/messages/' + encodeURIComponent(eid), { text: text }).then(function (r) {
        applyMsgUpdate({ id: eid, text: r.text || text, edited: true });
        if (r.updatedAt && (!state.lastUpdate || r.updatedAt > state.lastUpdate)) state.lastUpdate = r.updatedAt;
      }).catch(function (err) { alert(msg(err)); });
      return;
    }

    var replyTo = state.replyTo ? state.replyTo.id : null;
    var replyText = state.replyTo ? state.replyTo.text : null;
    var replyFrom = state.replyTo ? state.replyTo.from : null;
    $('msg-input').value = '';
    $('send-btn').disabled = true;
    clearReplyEdit();

    var temp = {
      from: state.username,
      text: text,
      at: new Date().toISOString(),
      replyTo: replyTo,
      replyText: replyText,
      replyFrom: replyFrom,
      reactions: {}
    };
    appendMsg(temp);
    $('messages').scrollTop = $('messages').scrollHeight;

    var body = { to: state.chatWith, text: text };
    if (replyTo) body.replyTo = replyTo;
    post('/api/messages', body).then(function (r) {
      if (r.id) {
        state.lastMsgId = r.id;
        if (!state.seenIds) state.seenIds = {};
        state.seenIds[r.id] = 1;
        // اربط العنصر المؤقت بالمعرّف الحقيقي
        var nodes = $('messages').querySelectorAll('.msg-wrap.me');
        var last = nodes[nodes.length - 1];
        if (last && !last.dataset.id) {
          last.dataset.id = r.id;
          state.msgIndex[r.id] = {
            el: last,
            data: Object.assign({}, temp, {
              id: r.id,
              replyTo: r.replyTo || replyTo,
              replyText: r.replyText || replyText,
              replyFrom: r.replyFrom || replyFrom
            })
          };
        }
        if (r.at && (!state.lastUpdate || r.at > state.lastUpdate)) state.lastUpdate = r.at;
      }
    }).catch(function (err) {
      alert(msg(err));
    });
  });

  // ---------- أدوات ----------
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escapeAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  // ---------- زر الرجوع أندرويد ----------
  var PARENT = {
    's-login': 's-welcome',
    's-reg-name': 's-welcome',
    's-reg-pass': 's-reg-name',
    's-search': 's-home',
    's-requests': 's-home',
    's-chat': 's-home'
  };
  function currentScreen() {
    var a = document.querySelector('.screen.active');
    return a ? a.id : 's-welcome';
  }
  var AppPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (AppPlugin && AppPlugin.addListener) {
    AppPlugin.addListener('backButton', function () {
      var cur = currentScreen();
      if (cur === 's-chat') {
        stopPoll();
        state.chatWith = null;
        show('s-home');
        loadContacts();
        return;
      }
      var back = PARENT[cur];
      if (back) { clearErrors(); show(back); }
      else AppPlugin.exitApp();
    });
  }

  // ---------- البداية ----------
  state.token = load('antbyte_token');
  state.username = load('antbyte_user') || '';
  if (state.token && state.username) {
    enterHome();
  } else {
    show('s-welcome');
  }
})();
