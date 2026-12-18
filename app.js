/* 报名 / 登录 / 我的记录 · 弹窗和独立页共用同一套渲染
   原生 JS，无依赖。接口全站唯一出口是 api.klnw.win。 */
(function (window, document) {
  'use strict';

  var CONFIG = {
    api: 'https://api.klnw.win',
    mail: 'zhaomanccc@outlook.com',
    timeout: 12000
  };

  var GRADES = ['初一及以下', '初二', '初三', '高一'];

  /* ---------- 工具 ---------- */

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function validPhone(p) { return /^1[3-9]\d{9}$/.test(String(p || '').trim()); }

  function maskPhone(p) {
    p = String(p || '');
    return p.length === 11 ? p.slice(0, 3) + '****' + p.slice(7) : p;
  }

  function nowLocal() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
           ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------- 接口 ---------- */

  function request(path, opts) {
    opts = opts || {};
    if (!CONFIG.api) return Promise.reject(new Error('no_api'));

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, CONFIG.timeout);

    return fetch(CONFIG.api + path, {
      method: opts.method || 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      return r.text().then(function (t) {
        var d = {};
        try { d = t ? JSON.parse(t) : {}; } catch (e) { d = {}; }
        if (!r.ok) {
          var err = new Error(d.error || ('http_' + r.status));
          err.code = d.error || 'http_' + r.status;
          err.status = r.status;
          throw err;
        }
        return d;
      });
    }, function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  var api = {
    apply: function (payload) { return request('/api/applications', { method: 'POST', body: payload }); },
    login: function (phone, password) {
      return request('/api/login', { method: 'POST', body: { phone: phone, password: password } });
    },
    logout: function () { return request('/api/logout', { method: 'POST', body: {} }); },
    me: function () { return request('/api/me'); },
    postResult: function (payload) { return request('/api/results', { method: 'POST', body: payload }); },
    postClaim: function (payload) { return request('/api/results/claim', { method: 'POST', body: payload }); }
  };

  /* ---------- 表单渲染 ---------- */

  function fieldRow(f) {
    var req = f.req ? '' : '<span class="field-opt">选填</span>';
    var input;

    if (f.type === 'textarea') {
      input = '<textarea id="f-' + f.k + '" name="' + f.k + '" rows="3" maxlength="' + (f.max || 200) + '"' +
              ' placeholder="' + esc(f.ph || '') + '"></textarea>';
    } else if (f.type === 'radio') {
      input = '<div class="seg">' + f.opts.map(function (o) {
        return '<label><input type="radio" name="' + f.k + '" value="' + esc(o) + '"><span>' + esc(o) + '</span></label>';
      }).join('') + '</div>';
    } else {
      input = '<input id="f-' + f.k + '" name="' + f.k + '" type="' + f.type + '"' +
              (f.ac ? ' autocomplete="' + f.ac + '"' : '') +
              (f.inputmode ? ' inputmode="' + f.inputmode + '"' : '') +
              (f.max ? ' maxlength="' + f.max + '"' : '') +
              ' placeholder="' + esc(f.ph || '') + '">';
    }

    return '<div class="field" data-key="' + f.k + '">' +
             '<label for="f-' + f.k + '">' + esc(f.label) + req + '</label>' +
             '<div class="field-in">' + input + '</div>' +
             '<p class="field-err" hidden></p>' +
           '</div>';
  }

  var FIELDS = [
    { k: 'student_name', label: '学生姓名', type: 'text', req: true, max: 20, ac: 'name', ph: '写常用名即可' },
    { k: 'school', label: '就读学校', type: 'text', req: true, max: 40, ac: 'organization', ph: '例如 育英中学' },
    { k: 'grade', label: '年级', type: 'radio', req: true, opts: GRADES },
    { k: 'phone', label: '手机号', type: 'tel', req: true, inputmode: 'numeric', max: 11, ac: 'tel', ph: '11 位手机号' },
    { k: 'note', label: '想先了解', type: 'textarea', req: false, max: 200, ph: '孩子现在的情况，或者你最想问的问题' }
  ];

  var MODES = [
    { k: 'account', t: '建个账号', d: '用手机号登录，能看到自己的预约和每一套测试成绩。' },
    { k: 'guest',   t: '只登记',   d: '这次留个联系方式，我打电话给你。下次重新填。' }
  ];

  function modeHTML() {
    return '<div class="field" data-key="mode">' +
      '<label>登记方式</label>' +
      '<div class="field-in">' +
        '<div class="mode">' + MODES.map(function (m, i) {
          return '<label class="mode-item' + (i === 0 ? ' is-on' : '') + '">' +
            '<input type="radio" name="mode" value="' + m.k + '"' + (i === 0 ? ' checked' : '') + '>' +
            '<span class="mode-t">' + m.t + '</span>' +
            '<span class="mode-d">' + m.d + '</span>' +
          '</label>';
        }).join('') + '</div>' +
      '</div>' +
    '</div>';
  }

  function applyFormHTML(prefill) {
    return '<form class="apply" id="apply-form" novalidate>' +
      FIELDS.map(fieldRow).join('') +

      modeHTML() +

      '<div class="field field-pw" data-key="password">' +
        '<label for="f-password">设个密码<span class="field-req">必填</span></label>' +
        '<div class="field-in">' +
          '<input id="f-password" name="password" type="password" autocomplete="new-password" placeholder="8 位以上">' +
          '<p class="field-hint">下次用这个手机号和密码登录，能看到自己的预约和测试记录。</p>' +
        '</div>' +
        '<p class="field-err" hidden></p>' +
      '</div>' +

      '<p class="apply-terms">这些信息只用来联系你，不对外公开。想删除，写信到 ' +
        '<a href="mailto:' + CONFIG.mail + '">' + CONFIG.mail + '</a> 说一声就行。' +
        '填写人应为学生监护人。</p>' +

      '<input type="text" name="hp" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<input type="hidden" name="t" value="' + Date.now() + '">' +
      '<input type="hidden" name="source" value="' + esc(prefill.source || 'apply') + '">' +

      '<div class="apply-actions">' +
        '<button class="btn-solid" type="submit" id="apply-submit">提交</button>' +
        '<span class="apply-state" id="apply-state"></span>' +
      '</div>' +
      '<div class="apply-err" id="apply-err" hidden></div>' +
    '</form>';
  }

  function setErr(row, msg) {
    var p = $('.field-err', row);
    if (!p) return;
    if (msg) { p.hidden = false; p.textContent = msg; row.classList.add('is-bad'); }
    else { p.hidden = true; p.textContent = ''; row.classList.remove('is-bad'); }
  }

  function readForm(form) {
    var v = {};
    FIELDS.forEach(function (f) {
      if (f.type === 'radio') {
        var picked = $('input[name="' + f.k + '"]:checked', form);
        v[f.k] = picked ? picked.value : '';
      } else {
        var inp = form.elements[f.k];
        v[f.k] = inp ? String(inp.value || '').trim() : '';
      }
    });
    v.password = String((form.elements.password || {}).value || '');
    var pickedMode = $('input[name="mode"]:checked', form);
    v.mode = pickedMode ? pickedMode.value : 'account';
    v.hp = String((form.elements.hp || {}).value || '');
    v.t = Number((form.elements.t || {}).value || 0);
    v.source = String((form.elements.source || {}).value || '');
    return v;
  }

  function validate(form, v) {
    var bad = 0;

    FIELDS.forEach(function (f) {
      var row = $('.field[data-key="' + f.k + '"]', form);
      if (!row) return;
      setErr(row, '');

      var val = v[f.k];
      if (f.req && !val) { setErr(row, '这一项要填'); bad++; return; }

      if (f.k === 'student_name' && val && (val.length < 2 || val.length > 20)) {
        setErr(row, '写 2 到 20 个字'); bad++;
      }
      if (f.k === 'school' && val && (val.length < 2 || val.length > 40)) {
        setErr(row, '写 2 到 40 个字'); bad++;
      }
      if (f.k === 'phone' && val && !validPhone(val)) {
        setErr(row, '像是少了几位，检查一下'); bad++;
      }
    });

    var pwRow = $('.field-pw', form);
    if (v.mode === 'account') {
      if (!v.password) { setErr(pwRow, '建账号要设一个密码'); bad++; }
      else if (v.password.length < 8) { setErr(pwRow, '密码至少 8 位'); bad++; }
    } else if (pwRow) {
      setErr(pwRow, '');
    }

    return bad === 0;
  }

  function receiptHTML(d) {
    var rows = [
      ['学生', d.student_name + (d.grade ? ' · ' + d.grade : '')],
      ['学校', d.school],
      ['手机', d.phone_masked || maskPhone(d.phone)],
      ['时间', d.created_at_local || nowLocal()]
    ];

    var html = '<div class="receipt">' +
      '<span class="receipt-label">登记号</span>' +
      '<strong class="receipt-code" id="receipt-code">' + esc(d.code) + '</strong>' +
      '<dl>' + rows.map(function (r) {
        return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>';
      }).join('') + '</dl>' +
      '<p class="receipt-note">两天内我会用这个号码联系你。如果三天没有消息，就是漏了——写信到 ' +
        '<a href="mailto:' + CONFIG.mail + '?subject=' + encodeURIComponent('登记号 ' + d.code) + '">' +
        CONFIG.mail + '</a>，附上这个编号。</p>' +
      (d.account
        ? '<p class="receipt-note">账号已建好。下次用这个手机号和密码，在「我的记录」里能看到这条。</p>'
        : '') +
      (d.account_exists
        ? '<p class="receipt-note">这个号之前建过账号，这条登记已经归档，登录后能看到。</p>'
        : '') +
      (d.guest && !d.account && !d.account_exists
        ? '<p class="receipt-note">已登记，没建账号。想登录看记录，下次报名时选「建个账号」。</p>'
        : '') +
      '<div class="apply-actions">' +
        '<button class="btn-quiet" type="button" data-copy="' + esc(d.code) + '">复制登记号</button>' +
      '</div>' +
    '</div>';

    return html;
  }

  function mailtoFallback(v) {
    var body = [
      '学生姓名：' + v.student_name,
      '就读学校：' + v.school,
      '年级：' + v.grade,
      '手机号：' + v.phone,
      '',
      '想先了解：' + (v.note || '')
    ].join('\r\n');
    return 'mailto:' + CONFIG.mail +
      '?subject=' + encodeURIComponent('预约谈话') +
      '&body=' + encodeURIComponent(body);
  }

  function renderApply(root, opts) {
    opts = opts || {};
    if (!root) return;

    var prefill = opts.prefill || {};
    root.innerHTML = applyFormHTML({ source: opts.source || 'apply' });

    var form = $('#apply-form', root);

    form.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'grade') {
        $$('.seg label', form).forEach(function (lab) {
          var inp = lab.querySelector('input');
          lab.classList.toggle('is-on', !!(inp && inp.checked));
        });
      }
      if (e.target && e.target.name === 'mode') {
        var guest = e.target.value === 'guest';
        var pw = $('.field-pw', form);
        if (pw) {
          pw.hidden = guest;
          setErr(pw, '');
          if (guest && form.elements.password) form.elements.password.value = '';
        }
        $$('.mode-item', form).forEach(function (lab) {
          var inp = lab.querySelector('input');
          lab.classList.toggle('is-on', !!(inp && inp.checked));
        });
      }
    });

    if (prefill.note) {
      var noteEl = form.elements.note;
      if (noteEl) noteEl.value = prefill.note;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = readForm(form);
      var errBox = $('#apply-err', root);
      var state = $('#apply-state', root);
      var btn = $('#apply-submit', root);

      errBox.hidden = true;
      if (!validate(form, v)) {
        var firstBad = $('.field.is-bad input, .field.is-bad textarea', form);
        if (firstBad && firstBad.focus) firstBad.focus();
        return;
      }

      if (v.hp) { done({ code: 'SY-DEMO', student_name: v.student_name, school: v.school, grade: v.grade, phone: v.phone }); return; }

      btn.disabled = true;
      state.textContent = '提交中…';

      api.apply({
        student_name: v.student_name,
        school: v.school,
        grade: v.grade,
        phone: v.phone,
        note: v.note,
        password: v.password || '',
        hp: v.hp,
        t: v.t,
        source: v.source
      }).then(function (d) {
        done(d);
      }).catch(function (err) {
        btn.disabled = false;
        state.textContent = '';
        errBox.hidden = false;
        errBox.innerHTML = '<p>提交没成功。不是你的问题。</p>' +
          '<p>内容还在，可以再试一次；或者直接写信，我把内容填好了。</p>' +
          '<div class="apply-actions">' +
            '<button class="btn-quiet" type="button" id="apply-retry">重试</button>' +
            '<a class="btn-quiet" href="' + mailtoFallback(v) + '">用邮件发送</a>' +
          '</div>';
        var retry = $('#apply-retry', errBox);
        if (retry) retry.addEventListener('click', function () { errBox.hidden = true; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });

      function done(d) {
        btn.disabled = false;
        state.textContent = '';
        var wrap = document.createElement('div');
        wrap.className = 'apply-done';
        wrap.innerHTML = receiptHTML({
          code: d.code,
          student_name: d.student_name || v.student_name,
          school: d.school || v.school,
          grade: d.grade || v.grade,
          phone: d.phone || v.phone,
          phone_masked: d.phone_masked,
          created_at_local: d.created_at_local,
          account: d.account,
          account_exists: d.account_exists,
          guest: v.mode === 'guest'
        });
        form.parentNode.replaceChild(wrap, form);

        var copyBtn = $('[data-copy]', wrap);
        if (copyBtn) copyBtn.addEventListener('click', function () {
          var code = copyBtn.getAttribute('data-copy');
          copyText(code, copyBtn);
        });

        if (opts.onDone) opts.onDone(d);
      }
    });
  }

  function copyText(text, btn) {
    var ok = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { ok = false; }

    if (!ok && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { flash('已复制'); }, function () { flash('复制没成功，长按选中'); });
      return;
    }
    flash(ok ? '已复制' : '复制没成功，长按选中');

    function flash(msg) { if (btn) { var old = btn.textContent; btn.textContent = msg; setTimeout(function () { btn.textContent = old; }, 1800); } }
  }

  /* ---------- 登录 ---------- */

  function renderLogin(root, opts) {
    opts = opts || {};
    if (!root) return;

    var compact = !!opts.compact;

    root.innerHTML =
      '<form class="apply' + (compact ? ' apply-compact' : '') + '" id="login-form" novalidate>' +
        '<div class="field" data-key="phone">' +
          '<label for="l-phone">手机号</label>' +
          '<div class="field-in"><input id="l-phone" name="phone" type="tel" inputmode="numeric" maxlength="11" autocomplete="username" placeholder="11 位手机号"></div>' +
          '<p class="field-err" hidden></p>' +
        '</div>' +
        '<div class="field" data-key="password">' +
          '<label for="l-password">密码</label>' +
          '<div class="field-in"><input id="l-password" name="password" type="password" autocomplete="current-password" placeholder="报名时设的密码"></div>' +
          '<p class="field-err" hidden></p>' +
        '</div>' +
        '<div class="apply-actions">' +
          '<button class="btn-solid" type="submit">登录</button>' +
          '<span class="apply-state" id="login-state"></span>' +
        '</div>' +
        '<div class="apply-err" id="login-err" hidden></div>' +
        '<p class="apply-terms">没账号？<a href="apply.html">填一次报名表就有了</a>，选「建个账号」。' +
          '忘了密码写信到 <a href="mailto:' + CONFIG.mail + '">' + CONFIG.mail + '</a>，我手动给你重置。</p>' +
      '</form>';

    var form = $('#login-form', root);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = String(form.elements.phone.value || '').trim();
      var pw = String(form.elements.password.value || '');
      var errBox = $('#login-err', root);
      var state = $('#login-state', root);
      var btn = $('button[type="submit"]', form);

      errBox.hidden = true;
      $('.field[data-key="phone"]', form).classList.remove('is-bad');
      $('.field[data-key="password"]', form).classList.remove('is-bad');

      if (!validPhone(phone)) {
        setErr($('.field[data-key="phone"]', form), '检查一下手机号');
        return;
      }
      if (!pw) {
        setErr($('.field[data-key="password"]', form), '密码不能为空');
        return;
      }

      btn.disabled = true;
      state.textContent = '登录中…';

      api.login(phone, pw).then(function (d) {
        btn.disabled = false;
        state.textContent = '';
        if (opts.onDone) opts.onDone(d);
        else renderRecords(root);
      }).catch(function (err) {
        btn.disabled = false;
        state.textContent = '';
        errBox.hidden = false;
        errBox.textContent = err.code === 'rate_limited'
          ? '试的次数有点多，等 15 分钟再试。'
          : '手机号或密码不对。';
      });
    });
  }

  /* ---------- 我的记录 ---------- */

  function renderRecords(root) {
    if (!root) return;

    root.innerHTML = '<p class="apply-state">读取中…</p>';

    api.me().then(function (d) {
      if (!d || !d.user) { renderLogin(root); return; }

      var apps = d.applications || [];
      var results = d.results || [];

      var html = '<div class="records">' +
        '<div class="records-head">' +
          '<p class="records-who">' + esc(maskPhone(d.user.phone)) + '</p>' +
          '<button class="qz-link" type="button" id="logout">退出登录</button>' +
        '</div>';

      html += '<h2 class="records-h2">预约记录</h2>';
      html += apps.length
        ? '<div class="records-list">' + apps.map(function (a) {
            return '<div class="records-row">' +
              '<span class="records-code">' + esc(a.code) + '</span>' +
              '<span class="records-main">' + esc(a.student_name) + ' · ' + esc(a.grade) + '</span>' +
              '<span class="records-time">' + esc(String(a.created_at_local || '').slice(0, 10)) + '</span>' +
            '</div>';
          }).join('') + '</div>'
        : '<p class="apply-state">还没有预约记录。</p>';

      html += '<h2 class="records-h2">测试记录</h2>';
      html += results.length
        ? '<div class="records-list">' + results.map(function (r) {
            return '<div class="records-row">' +
              '<span class="records-code">' + r.score + ' / ' + r.total + '</span>' +
              '<span class="records-main">' + esc(r.quiz_id || '') + '</span>' +
              '<span class="records-time">' + esc(String(r.created_at_local || '').slice(0, 10)) + '</span>' +
            '</div>';
          }).join('') + '</div>'
        : '<p class="apply-state">还没有测试记录。做完一套会记在这里。</p>';

      html += '</div>';
      root.innerHTML = html;

      var lo = $('#logout', root);
      if (lo) lo.addEventListener('click', function () {
        api.logout().then(function () { renderLogin(root); }, function () { renderLogin(root); });
      });
    }).catch(function (err) {
      if (err && err.status === 401) { renderLogin(root); return; }
      root.innerHTML = '<p class="apply-state">读取失败，稍后再试。' +
        '<button class="qz-link" type="button" id="rec-retry">重试</button></p>';
      var r = $('#retry', root) || $('#rec-retry', root);
      if (r) r.addEventListener('click', function () { renderRecords(root); });
    });
  }

  /* ---------- 弹窗 ---------- */

  var dlg = null;
  var dlgMode = 'apply';

  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.getElementById('dlg');
    if (!dlg) return null;

    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) closeDlg();                      // 点遮罩
      var x = e.target.closest ? e.target.closest('[data-close]') : null;
      if (x) closeDlg();
    });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeDlg(); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('dlg-open');
    });
    return dlg;
  }

  function openDlg(mode, opts) {
    var d = ensureDialog();
    if (!d || typeof d.showModal !== 'function') return false;

    opts = opts || {};
    dlgMode = mode || 'apply';

    var kicker = document.getElementById('dlg-kicker');
    var body = document.getElementById('dlg-body');
    if (kicker) kicker.textContent = dlgMode === 'login' ? '我的记录' : '预约谈话';
    if (!body) return false;

    body.innerHTML = '<div id="dlg-root"></div>';
    var root = document.getElementById('dlg-root');

    if (dlgMode === 'login') renderRecords(root);
    else renderApply(root, { source: opts.source || 'dialog', prefill: opts.prefill });

    d.showModal();
    document.documentElement.classList.add('dlg-open');
    if (d.focus) d.focus();

    if (!history.state || !history.state.dlg) history.pushState({ dlg: 1 }, '');
    return true;
  }

  function closeDlg() {
    if (!dlg) return;
    if (history.state && history.state.dlg) history.back();
    else dlg.close();
  }

  window.addEventListener('popstate', function () {
    if (dlg && dlg.open) dlg.close();
  });

  /* 链接优先，弹窗是增强 */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-open]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (openDlg(a.getAttribute('data-open'))) e.preventDefault();
  });

  /* ---------- 独立页面自动挂载 ---------- */

  function mount() {
    var applyRoot = document.getElementById('apply-root');
    if (applyRoot) {
      var q = new URLSearchParams(location.search);
      var prefill = {};
      if (q.get('from') === 'quiz') {
        var weak = (q.get('weak') || '').split(',').filter(Boolean);
        prefill.note = '测试 ' + (q.get('score') || '?') + ' / ' + (q.get('total') || '?') + ' 分。' +
          (weak.length ? '没做对：' + weak.join('、') + '。' : '全部做对。');
      }
      renderApply(applyRoot, { source: q.get('from') || 'apply_page', prefill: prefill });
    }

    var accRoot = document.getElementById('account-root');
    if (accRoot) renderRecords(accRoot);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* ---------- 导出 ---------- */

  window.App = {
    config: CONFIG,
    api: api,
    open: openDlg,
    close: closeDlg,
    renderApply: renderApply,
    renderLogin: renderLogin,
    renderRecords: renderRecords,
    maskPhone: maskPhone,
    validPhone: validPhone
  };

})(window, document);
