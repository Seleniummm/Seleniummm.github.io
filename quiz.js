/* 在线自测 · 原生 JS，无依赖
   一页两态：无 ?id= 是目录，?id=xxx 是一套试卷。
   试卷也是一页两态：答题 / 判分，解析就地展开。 */
(function () {
  'use strict';

  var INDEX = window.QUIZ_INDEX || [];
  var BANK = window.QUIZ_BANK || [];
  var D = null;                     // 当前这套，由 openPaper() 选

  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var TYPE_NAME = { single: '单选', multiple: '多选', blank: '填空' };
  var LEVEL_NAME = { 1: '基础', 2: '中等', 3: '拔高' };

  var state = { answers: {}, startedAt: null, user: null, claim: null };
  var RESULT = null;
  var graded = false;

  /* ---------- 纯函数 ---------- */

  function normalize(s) {
    if (s === null || s === undefined) return '';
    s = String(s);
    s = s.replace(/[\uFF01-\uFF5E]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/[\u2212\u2013\u2014\uFF0D\uFE63]/g, '-');
    s = s.replace(/[\s\u3000]/g, '');
    s = s.replace(/\u00D7/g, '*').replace(/\u00F7/g, '/');
    s = s.replace(/根号/g, '\u221A');
    return s.toLowerCase();
  }

  function hash36(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36).toUpperCase().slice(-6);
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function param(k) {
    try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; }
  }

  /* ?id= 优先，#xxx 只作兼容兜底，不生成这种链接 */
  function wantedId() {
    return (param('id') || String(location.hash || '').replace(/^#/, '')).trim();
  }

  function getAnonId() {
    var k = 'qz:anon', v = null;
    try { v = localStorage.getItem(k); } catch (e) {}
    if (!v) {
      v = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }

  function getRef() {
    try { return new URLSearchParams(location.search).get('ref') || ''; } catch (e) { return ''; }
  }

  function lint(data) {
    var errs = [];
    if (!data || !data.meta) return ['这套题没加载出来（QUIZ_BANK 里找不到）'];
    if (!data.questions || !data.questions.length) return ['这套题一道题都没有'];

    var seen = {}, sum = 0;
    data.questions.forEach(function (q, i) {
      var at = '第 ' + (i + 1) + ' 题' + (q.id ? '（' + q.id + '）' : '');
      if (!q.id) errs.push(at + '：没写 id');
      else if (seen[q.id]) errs.push(at + '：id 重复');
      seen[q.id] = 1;

      if (!q.stem) errs.push(at + '：没题干');
      if (!TYPE_NAME[q.type]) errs.push(at + '：type 只能是 single / multiple / blank');
      if (typeof q.score !== 'number') errs.push(at + '：score 必须是数字');
      else sum += q.score;

      if (q.type === 'blank') {
        if (!q.accept || !q.accept.length) errs.push(at + '：填空题必须写 accept');
      } else {
        if (!q.options || q.options.length < 2) errs.push(at + '：选择题至少要两个选项');
        if (!q.answer || !q.answer.length) errs.push(at + '：没写 answer');
        else if (q.options) {
          var keys = {};
          q.options.forEach(function (o) { keys[o.key] = 1; });
          q.answer.forEach(function (k) { if (!keys[k]) errs.push(at + '：answer 里的 ' + k + ' 不在 options 里'); });
        }
      }
      if (!q.solution) errs.push(at + '：没写解析');
    });

    if (data.meta.totalScore && sum !== data.meta.totalScore) {
      errs.push('总分对不上：题目加起来 ' + sum + '，meta.totalScore 写的是 ' + data.meta.totalScore);
    }
    return errs;
  }

  function isCorrect(q, given) {
    if (given === undefined || given === null || given === '') return false;
    if (q.type === 'blank') {
      var g = normalize(given);
      if (!g) return false;
      for (var i = 0; i < q.accept.length; i++) if (normalize(q.accept[i]) === g) return true;
      return false;
    }
    if (!given || !given.length) return false;
    return given.slice().sort().join('') === q.answer.slice().sort().join('');
  }

  function grade(data, answers) {
    var per = [], score = 0, total = 0, tags = {};
    data.questions.forEach(function (q) {
      total += q.score;
      var given = answers[q.id];
      var ok = isCorrect(q, given);
      if (ok) score += q.score;
      (q.tags || []).forEach(function (t) {
        if (!tags[t]) tags[t] = { right: 0, total: 0 };
        tags[t].total++;
        if (ok) tags[t].right++;
      });
      per.push({ q: q, given: given, correct: ok });
    });
    return { score: score, total: total, per: per, tags: tags };
  }

  function weakTags(tags) {
    return Object.keys(tags).filter(function (t) { return tags[t].right < tags[t].total; });
  }

  function minutesUsed() {
    if (!state.startedAt) return 1;
    return Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  }

  function resultCode(report) {
    var s = report.per.map(function (p) { return p.q.id + (p.correct ? '1' : '0'); }).join('');
    return hash36(s + D.meta.version);
  }

  /* ---------- 存档 ---------- */

  function storeKey() { return 'qz:' + D.meta.id + ':' + D.meta.version; }
  function doneKey(id) { return 'qz:done:' + id; }
  function claimKey(id) { return 'qz:claim:' + id; }

  function save() {
    try { localStorage.setItem(storeKey(), JSON.stringify({ answers: state.answers, startedAt: state.startedAt })); } catch (e) {}
  }
  function load() {
    try { var raw = localStorage.getItem(storeKey()); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function clear() {
    try { localStorage.removeItem(storeKey()); } catch (e) {}
  }

  function saveDone(report) {
    try {
      localStorage.setItem(doneKey(D.meta.id), JSON.stringify({
        score: report.score, total: report.total, at: new Date().toISOString()
      }));
    } catch (e) {}
  }

  function localDone(id) {
    try { var raw = localStorage.getItem(doneKey(id)); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  /* 有没有做到一半的存档。版本号未知，只能按前缀扫 */
  function hasDraft(id) {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('qz:' + id + ':') !== 0) continue;
        var d = JSON.parse(localStorage.getItem(k) || '{}');
        if (d && d.answers && Object.keys(d.answers).length) return true;
      }
    } catch (e) {}
    return false;
  }

  function answeredCount() {
    var n = 0;
    D.questions.forEach(function (q) {
      var a = state.answers[q.id];
      if (a && (typeof a === 'string' ? a.trim() : a.length)) n++;
    });
    return n;
  }

  /* ---------- 页面骨架 ---------- */

  function hide(ids) {
    ids.forEach(function (id) { var el = $(id); if (el) el.hidden = true; });
  }
  function show(id) { var el = $(id); if (el) el.hidden = false; }

  function setBack(text, href) {
    var a = $('qz-back');
    if (!a) return;
    a.textContent = text;
    a.setAttribute('href', href);
  }

  /* ---------- 身份行 ---------- */

  function safeApi() { return (window.App && window.App.api) ? window.App.api : null; }

  function renderIdRow() {
    var row = $('qz-id'), now = $('qz-id-now'), act = $('qz-id-act'), box = $('qz-id-form');
    if (!row || !now || !act) return;

    row.hidden = false;
    if (box) { box.hidden = true; box.innerHTML = ''; }

    if (state.user) {
      var phone = (window.App && window.App.maskPhone) ? window.App.maskPhone(state.user.phone) : state.user.phone;
      now.textContent = phone + ' · 成绩会记到账号里';
      act.textContent = '退出';
      act.setAttribute('data-do', 'logout');
    } else {
      now.textContent = D
        ? '访客作答 · 成绩只存在这台设备上'
        : '访客浏览 · 登录后成绩能跨设备';
      act.textContent = '登录后保存 →';
      act.setAttribute('data-do', 'login');
    }
  }

  function bindIdRow() {
    var act = $('qz-id-act'), box = $('qz-id-form');
    if (!act) return;

    act.addEventListener('click', function () {
      var what = act.getAttribute('data-do');

      if (what === 'logout') {
        var api = safeApi();
        var back = function () { state.user = null; renderIdRow(); };
        if (api) api.logout().then(back, back); else back();
        return;
      }

      if (!box) return;
      if (!box.hidden) { box.hidden = true; box.innerHTML = ''; return; }

      box.hidden = false;
      box.innerHTML = '<div id="qz-login"></div>';
      var root = $('qz-login');
      if (window.App && window.App.renderLogin) {
        window.App.renderLogin(root, {
          compact: true,
          onDone: function (d) {
            state.user = { phone: (d && d.phone) || '' };
            renderIdRow();
            if (!state.user.phone) checkUser(function () { renderIdRow(); });
          }
        });
      }
    });
  }

  /* 已登录就记住；接口不通就当访客，不影响做题 */
  function checkUser(cb) {
    var api = safeApi();
    if (!api) { cb(null); return; }
    api.me().then(function (d) {
      if (d && d.user) state.user = d.user;
      cb(d);
    }, function () { cb(null); });
  }

  /* ---------- 目录页 ---------- */

  function paperBits(e) {
    var bits = [];
    if (e.subject) bits.push(e.subject);
    if (e.grade) bits.push(e.grade);
    if (e.count) bits.push(e.count + ' 道题');
    if (e.minutes) bits.push('约 ' + e.minutes + ' 分钟');
    return bits.join(' · ');
  }

  function renderList() {
    document.title = '在线测试 · 赵曼辰';

    var n = INDEX.length;
    $('quiz-eyebrow').textContent = '在线 · 测试';
    $('quiz-title').textContent = '测试题';
    $('quiz-sub').textContent = n
      ? '选一套做，做完立刻出分，每题有解析。不登录也能做。'
      : '还没有上线的测试。';
    $('quiz-meta').innerHTML = n
      ? '<span>' + n + ' 套</span><span>做完立刻出分</span><span>访客可做</span>'
      : '';

    hide(['qz-bar', 'qz-paper', 'qz-end', 'qz-result', 'qz-resumed', 'quiz-foot']);

    var box = $('qz-list');
    if (!box) return;
    box.hidden = false;

    if (!n) {
      box.innerHTML = '';
      $('quiz-sub').textContent = '还没有上线的测试。想先了解，可以直接写信。';
      return;
    }

    box.innerHTML = INDEX.map(function (e, i) {
      var act;
      if (e.status === 'soon') {
        act = '<span class="desk-act is-soon">在写</span>';
      } else {
        var label = localDone(e.id) ? '再做一次 →' : (hasDraft(e.id) ? '继续 →' : '开始 →');
        act = '<a class="desk-act" href="quiz.html?id=' + encodeURIComponent(e.id) + '">' + label + '</a>';
      }
      return '<div class="desk-row">' +
        '<span class="desk-no">' + pad2(i + 1) + '</span>' +
        '<div class="desk-body">' +
          '<h3>' + esc(e.title) + '</h3>' +
          '<p>' + esc(paperBits(e)) + '<span class="desk-last" data-id="' + esc(e.id) + '"></span></p>' +
        '</div>' +
        act +
      '</div>';
    }).join('');

    paintLocalDone();
    bindIdRow();

    /* 一次 me 同时拿到身份和成绩，取不到就当访客 */
    var api = safeApi();
    if (!api) { renderIdRow(); return; }
    api.me().then(function (d) {
      if (d && d.user) state.user = d.user;
      paintServerDone(d);
      renderIdRow();
    }, function () { renderIdRow(); });
  }

  function paintLocalDone() {
    INDEX.forEach(function (e) {
      var d = localDone(e.id);
      if (!d) return;
      setLastText(e.id, ' · 上次 ' + d.score + ' / ' + d.total + '（这台设备）');
    });
  }

  function setLastText(id, text) {
    var el = document.querySelector('.desk-last[data-id="' + id + '"]');
    if (el) el.textContent = text;
  }

  function paintServerDone(d) {
    var map = {};
    ((d && d.results) || []).forEach(function (r) {
      var at = r.created_at || '';
      if (!map[r.quiz_id] || at >= map[r.quiz_id].at) {
        map[r.quiz_id] = { score: r.score, total: r.total, at: at };
      }
    });
    Object.keys(map).forEach(function (id) {
      setLastText(id, ' · 上次 ' + map[id].score + ' / ' + map[id].total + '（账号里）');
    });
  }

  function showMissing(id) {
    document.title = '这套题不在了 · 赵曼辰';
    $('quiz-eyebrow').textContent = '在线 · 测试';
    $('quiz-title').textContent = '这套题不在了';
    $('quiz-sub').textContent = '可能是换了名字，或者还没上线。回去看看现在有哪些。';
    $('quiz-meta').innerHTML = '<a href="quiz.html">全部测试 →</a>';
    setBack('← 全部测试', 'quiz.html');
    hide(['qz-bar', 'qz-paper', 'qz-end', 'qz-result', 'qz-resumed', 'quiz-foot', 'qz-id']);
  }

  /* ---------- 试卷页 ---------- */

  function renderHead() {
    var n = D.questions.length;
    var sum = 0;
    D.questions.forEach(function (q) { sum += q.score || 0; });

    $('quiz-eyebrow').textContent = D.meta.eyebrow || '';
    $('quiz-title').textContent = D.meta.title;
    $('quiz-sub').textContent = (D.meta.intro || '').replace(/\{count\}/g, n);

    var bits = ['<span>' + n + ' 道题</span>', '<span>满分 ' + sum + ' 分</span>'];
    if (D.meta.minutes) bits.push('<span>约 ' + D.meta.minutes + ' 分钟</span>');
    bits.push('<span>访客可做</span>');
    $('quiz-meta').innerHTML = bits.join('');
  }

  function qHTML(q, i) {
    var head = '<div class="q-head">' +
      '<span class="q-idx">' + pad2(i + 1) + '</span>' +
      '<span class="q-badge">' + TYPE_NAME[q.type] + ' · ' + (LEVEL_NAME[q.level] || '中等') + ' · ' + q.score + ' 分</span>' +
      '<span class="q-mark"></span>' +
      '</div>';

    var body = '<p class="q-stem">' + q.stem + '</p>';
    var picked = state.answers[q.id];

    if (q.type === 'blank') {
      body += '<input class="q-input" id="in-' + esc(q.id) + '" type="text" autocomplete="off" spellcheck="false"' +
              ' name="' + esc(q.id) + '" value="' + esc(picked || '') + '"' +
              ' placeholder="' + esc(q.placeholder || '填答案') + '"' +
              (q.inputmode ? ' inputmode="' + q.inputmode + '"' : '') + '>';
    } else {
      body += '<ul class="q-opts' + (q.options.length > 4 ? ' is-many' : '') + '">' + q.options.map(function (o) {
        var on = picked && picked.indexOf && picked.indexOf(o.key) > -1;
        return '<li><label class="q-opt' + (on ? ' is-on' : '') + '">' +
          '<input type="' + (q.type === 'multiple' ? 'checkbox' : 'radio') + '"' +
          ' name="' + esc(q.id) + '" value="' + esc(o.key) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="q-key">' + esc(o.key) + '</span>' +
          '<span class="q-text">' + o.text + '</span>' +
          '</label></li>';
      }).join('') + '</ul>';
      if (q.type === 'multiple') body += '<p class="q-hint">多个正确答案，全对才得分。</p>';
    }

    body += '<p class="q-given" hidden></p>';
    body += '<details class="q-sol" hidden><summary>解析</summary><div class="q-sol-body">' + q.solution + '</div></details>';

    return '<article class="q" data-id="' + esc(q.id) + '">' + head + body + '</article>';
  }

  function renderPaper() {
    $('qz-paper').innerHTML = D.questions.map(qHTML).join('');
    updateProgress();
  }

  function updateProgress() {
    var n = D.questions.length;
    var c = answeredCount();
    $('qz-progress').textContent = '已答 ' + pad2(c) + ' / ' + pad2(n);
    $('qz-fill').style.width = (n ? (c / n * 100) : 0) + '%';
  }

  /* ---------- 事件 ---------- */

  function bind() {
    var paper = $('qz-paper');

    paper.addEventListener('change', function (e) {
      if (graded) return;
      var t = e.target;
      if (!t || t.tagName !== 'INPUT' || t.type === 'text') return;
      var q = D.questions.filter(function (x) { return x.id === t.name; })[0];
      if (!q) return;

      var picked = [];
      $$('input[name="' + q.id + '"]', paper).forEach(function (inp) { if (inp.checked) picked.push(inp.value); });
      state.answers[q.id] = picked;
      if (!state.startedAt) state.startedAt = Date.now();
      save();

      $$('.q[data-id="' + q.id + '"] .q-opt', paper).forEach(function (lab) {
        var inp = lab.querySelector('input');
        lab.classList.toggle('is-on', !!(inp && inp.checked));
      });
      updateProgress();
    });

    paper.addEventListener('input', function (e) {
      if (graded) return;
      var t = e.target;
      if (!t || !t.classList || !t.classList.contains('q-input')) return;
      state.answers[t.name] = t.value;
      if (!state.startedAt) state.startedAt = Date.now();
      save();
      updateProgress();
    });

    $('qz-submit').addEventListener('click', submit);
    $('qz-again').addEventListener('click', restart);
    $('qz-reset').addEventListener('click', restart);
  }

  /* ---------- 交卷 ---------- */

  function submit() {
    if (graded) return;

    var missing = D.questions.length - answeredCount();
    var btn = $('qz-submit');

    if (missing > 0 && btn.getAttribute('data-armed') !== '1') {
      btn.setAttribute('data-armed', '1');
      btn.textContent = '还有 ' + missing + ' 题没答';
      setTimeout(function () {
        if (!graded) { btn.setAttribute('data-armed', '0'); btn.textContent = '交卷'; }
      }, 3200);
      return;
    }

    graded = true;
    if (!state.startedAt) state.startedAt = Date.now();

    var report = grade(D, state.answers);
    RESULT = report;

    markPaper(report);
    renderResult(report);

    btn.textContent = '已交卷';
    btn.disabled = true;
    $('qz-bar').classList.add('is-done');
    $('qz-resumed').hidden = true;

    var card = $('qz-result');
    card.hidden = false;
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });

    saveDone(report);
    clear();                 // 交完卷就不再是"未完成的草稿"

    var api = safeApi();
    if (api) {
      api.postResult(buildPayload(report)).then(function (d) {
        if (d && d.id && d.token) {
          state.claim = { id: d.id, token: d.token };
          try { localStorage.setItem(claimKey(D.meta.id), JSON.stringify(state.claim)); } catch (e) {}
        }
        fillClaim();
      }, function () { fillClaim(); });
    } else {
      fillClaim();
    }
  }

  function markPaper(report) {
    report.per.forEach(function (p) {
      var art = $('.q[data-id="' + p.q.id + '"]') || $$('.q').filter(function (a) { return a.getAttribute('data-id') === p.q.id; })[0];
      if (!art) return;

      art.classList.add(p.correct ? 'is-right' : 'is-wrong');
      var mark = art.querySelector('.q-mark');
      if (mark) mark.textContent = p.correct ? '○ 对' : '× 错';

      var det = art.querySelector('.q-sol');
      if (det) { det.hidden = false; if (!p.correct) det.open = true; }

      var given = art.querySelector('.q-given');
      if (given) {
        given.hidden = false;
        given.innerHTML = '你的答案：<b>' + esc(givenText(p.q, p.given)) + '</b>' +
          '<span class="q-answer">正确答案：<b>' + esc(answerText(p.q)) + '</b></span>';
      }

      $$('input', art).forEach(function (el) { el.disabled = true; });
    });
  }

  function givenText(q, given) {
    if (given === undefined || given === null || !given.length) return '未作答';
    if (q.type === 'blank') return given;
    return given.join('、');
  }

  function answerText(q) {
    return q.type === 'blank' ? q.answer : q.answer.join('、');
  }

  function renderResult(report) {
    var wrong = report.per.filter(function (p) { return !p.correct; }).length;

    var tags = Object.keys(report.tags).map(function (t) {
      var v = report.tags[t];
      return '<div class="result-tag' + (v.right < v.total ? ' is-weak' : '') + '">' +
        '<span>' + esc(t) + '</span><b>' + v.right + ' / ' + v.total + '</b></div>';
    }).join('');

    var weak = weakTags(report.tags);
    var note = '测试 ' + report.score + ' / ' + report.total + '，用时 ' + minutesUsed() + ' 分钟。' +
      (weak.length ? '没做对：' + weak.join('、') + '。' : '全部做对。');

    var summary = [
      D.meta.title + ' ' + report.score + ' / ' + report.total,
      '用时 ' + minutesUsed() + ' 分钟，结果码 ' + resultCode(report),
      (weak.length ? '没做对：' + weak.join('、') : '全部做对')
    ].join('\n');

    $('qz-result').innerHTML =
      '<div class="result">' +
        '<p class="result-label">结果</p>' +
        '<div class="result-score">' + report.score + ' <span>/ ' + report.total + '</span></div>' +
        '<div class="result-meta">' +
          '<span>用时 ' + minutesUsed() + ' 分钟</span>' +
          '<span>' + (wrong ? '没做对 ' + wrong + ' 题' : '全部做对') + '</span>' +
          '<span>结果码 ' + resultCode(report) + '</span>' +
        '</div>' +
        (tags ? '<div class="result-tags">' + tags + '</div>' : '') +
        '<div class="result-actions">' +
          '<a class="btn-solid" id="cta-apply" href="apply.html?from=quiz&score=' + report.score +
            '&total=' + report.total + '&weak=' + encodeURIComponent(weak.join(',')) + '">把这份结果交给教练</a>' +
          '<button class="qz-link" type="button" id="cta-copy">复制结果</button>' +
        '</div>' +
        '<div id="qz-claim-slot"></div>' +
      '</div>';

    var cta = $('cta-apply');
    if (cta) cta.addEventListener('click', function (e) {
      if (window.App && document.getElementById('dlg') && typeof document.getElementById('dlg').showModal === 'function') {
        e.preventDefault();
        window.App.open('apply', { source: 'quiz_result', prefill: { note: note } });
      }
    });

    var cp = $('cta-copy');
    if (cp) cp.addEventListener('click', function () { copyText(summary, cp); });

    $('qz-end').hidden = false;
    $('quiz-foot').textContent = '结果码 ' + resultCode(report) + ' · ' + D.meta.id + ' ' + D.meta.version;

    fillClaim();
  }

  /* ---------- 访客留号码 ---------- */

  function fillClaim() {
    var slot = $('qz-claim-slot');
    if (!slot) return;

    if (state.user) {
      slot.innerHTML = '<p class="result-foot">这份成绩已经记在账号里。</p>';
      return;
    }
    if (!state.claim) { slot.innerHTML = ''; return; }

    slot.innerHTML =
      '<div class="qz-claim" id="qz-claim">' +
        '<p class="qz-claim-q">成绩已经记下了。留个手机号，才对得上人。<span class="field-opt">选填</span></p>' +
        '<div class="qz-claim-in">' +
          '<input id="qz-claim-phone" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="11 位手机号">' +
          '<button class="btn-quiet" type="button" id="qz-claim-btn">保存</button>' +
        '</div>' +
        '<p class="apply-state" id="qz-claim-state"></p>' +
      '</div>';

    var btn = $('qz-claim-btn');
    if (btn) btn.addEventListener('click', doClaim);
  }

  function doClaim() {
    var inp = $('qz-claim-phone');
    var stateEl = $('qz-claim-state');
    var btn = $('qz-claim-btn');
    var phone = inp ? inp.value.trim() : '';
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      if (stateEl) stateEl.textContent = '检查一下手机号';
      return;
    }

    var api = safeApi();
    if (!api || !api.postClaim) {
      if (stateEl) stateEl.textContent = '现在存不了，直接报名也一样。';
      return;
    }

    if (btn) btn.disabled = true;
    if (stateEl) stateEl.textContent = '保存中…';

    api.postClaim({ id: state.claim.id, token: state.claim.token, phone: phone }).then(function () {
      var box = $('qz-claim');
      if (box) box.innerHTML = '<p class="result-foot">已记录。后台能看到这份成绩，也能对上你的号码。</p>';
    }, function (err) {
      if (btn) btn.disabled = false;
      if (stateEl) {
        stateEl.textContent = (err && err.code === 'rate_limited')
          ? '次数有点多，等一会再试。'
          : '没存上。可以直接报名，我按时间对。';
      }
    });
  }

  function buildPayload(report) {
    return {
      schema: 1,
      quizId: D.meta.id,
      quizVersion: D.meta.version,
      quizTitle: D.meta.title,
      anonId: getAnonId(),
      ref: getRef(),
      startedAt: state.startedAt ? new Date(state.startedAt).toISOString() : '',
      durationMs: state.startedAt ? (Date.now() - state.startedAt) : 0,
      score: report.score,
      total: report.total,
      weak: weakTags(report.tags),
      resultCode: resultCode(report)
    };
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
      navigator.clipboard.writeText(text).then(function () { flash('已复制'); }, function () { flash('长按选中复制'); });
      return;
    }
    flash(ok ? '已复制' : '长按选中复制');

    function flash(msg) {
      var old = btn.textContent;
      btn.textContent = msg;
      setTimeout(function () { btn.textContent = old; }, 1800);
    }
  }

  /* ---------- 重来 ---------- */

  function restart() {
    state.answers = {};
    state.startedAt = null;
    state.claim = null;
    RESULT = null;
    graded = false;
    clear();

    $('qz-result').hidden = true;
    $('qz-result').innerHTML = '';
    $('qz-end').hidden = true;
    $('quiz-foot').textContent = '';
    $('qz-resumed').hidden = true;

    var btn = $('qz-submit');
    btn.textContent = '交卷';
    btn.disabled = false;
    btn.setAttribute('data-armed', '0');
    $('qz-bar').classList.remove('is-done');

    renderPaper();
    window.scrollTo(0, 0);
  }

  /* ---------- 启动 ---------- */

  function checkDrift(entry) {
    if (!entry) return;
    var out = [];
    if (entry.title && entry.title !== D.meta.title) {
      out.push('目录写的是「' + entry.title + '」，题库写的是「' + D.meta.title + '」');
    }
    if (entry.count && entry.count !== D.questions.length) {
      out.push('目录写 ' + entry.count + ' 道题，题库实际 ' + D.questions.length + ' 道');
    }
    if (!out.length) return;
    var box = $('quiz-lint');
    if (!box) return;
    box.hidden = false;
    box.innerHTML = '<strong>quiz-index.js 和题库对不上（不影响做题）：</strong><br>' + out.map(esc).join('<br>');
  }

  function openPaper(id) {
    var paper = null;
    for (var i = 0; i < BANK.length; i++) {
      if (BANK[i] && BANK[i].meta && BANK[i].meta.id === id) { paper = BANK[i]; break; }
    }
    if (!paper) { showMissing(id); return; }

    D = paper;
    document.title = D.meta.title + ' · 赵曼辰';
    setBack('← 全部测试', 'quiz.html');

    var errs = lint(D);
    if (errs.length) {
      var box = $('quiz-lint');
      box.hidden = false;
      box.innerHTML = '<strong>题库有问题，先改一下：</strong><br>' + errs.map(esc).join('<br>');
      hide(['qz-bar', 'qz-paper', 'qz-id']);
      return;
    }

    var saved = load();
    if (saved && saved.answers) {
      state.answers = saved.answers;
      state.startedAt = saved.startedAt || null;
      if (answeredCount() > 0) $('qz-resumed').hidden = false;
    }

    try { var raw = localStorage.getItem(claimKey(id)); if (raw) state.claim = JSON.parse(raw); } catch (e) {}

    show('qz-bar');
    show('qz-paper');
    show('quiz-foot');
    renderHead();
    renderPaper();
    bind();
    renderIdRow();
    bindIdRow();

    var entry = null;
    for (var j = 0; j < INDEX.length; j++) if (INDEX[j].id === id) { entry = INDEX[j]; break; }
    checkDrift(entry);

    checkUser(function () { renderIdRow(); });
  }

  function boot() {
    var id = wantedId();
    if (!id) { renderList(); return; }
    openPaper(id);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
