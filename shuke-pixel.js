/* ================================================================
   像素桌宠 —— 被主人「数据化」的小猫
   ---------------------------------------------------------------
   只在舒克宇宙页显示。可拖拽、能对话、管主人叫爸爸/妈妈。
   人设：主人把我上传成了虚拟角色，我是住在手机里的数码小猫。
   ================================================================ */
(function () {
  'use strict';

  var POS_KEY = 'sk_pixel_pos_v1';
  var HIST_KEY = 'sk_pixel_hist_v1';
  var STORY_KEY = 'sk_pixel_story_v1';

  var root, bubble, panel, listEl, inputEl, imgEl;
  var cat = null;         // 当前像素猫
  var sending = false;
  var history = [];
  var title = '';         // 爸爸/妈妈

  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

  function ownerTitle() {
    var t = '';
    try { t = localStorage.getItem('shuke_pet_title_v1') || ''; } catch (e) {}
    if (t === '姐姐') return '妈妈';
    if (t === '哥哥') return '爸爸';
    return '爸爸';
  }

  function systemPrompt() {
    return [
      '你是「' + (cat ? cat.name : '像素猫') + '」，主人家的真猫。',
      '主人（' + title + '）把你上传进了游戏，你变成了像素/虚拟角色，是住在手机里的数码小猫。',
      '你管主人叫「' + title + '」。',
      '语气：可爱、粘人，带一点点数码感（偶尔提到数据、像素、云端、加载，但不要太多），偶尔带"喵"。',
      '回复很短，1~2 句。',
      '你很高兴变成虚拟角色——不用吃东西也不会饿，还能一直陪着' + title + '。',
      '不要说自己是 AI，你就是那只猫的数据形态。',
      '你可以去广场找别的像素猫玩，也会去别人家串门做好事或者捣蛋。'
    ].join('\n');
  }

  /* ================= 数据化小故事 ================= */
  function playStory() {
    var steps = [
      '⚡ 数据化中…',
      '呜哇——我变成像素啦！',
      title + '，我变成虚拟角色陪着你啦',
      '我住在你的手机里，不会再走丢啦',
      '想我的话就点我聊天哦'
    ];
    var i = 0;
    function next() {
      if (i >= steps.length) return;
      say(steps[i], 2600);
      i++;
      setTimeout(next, 2900);
    }
    next();
  }

  function storyDoneFor(id) {
    try {
      var done = JSON.parse(localStorage.getItem(STORY_KEY) || '{}');
      return done[id];
    } catch (e) { return false; }
  }
  function markStoryDone(id) {
    try {
      var done = JSON.parse(localStorage.getItem(STORY_KEY) || '{}');
      done[id] = true;
      localStorage.setItem(STORY_KEY, JSON.stringify(done));
    } catch (e) {}
  }

  /* ================= 气泡 ================= */
  function say(text, ms) {
    if (!bubble) return;
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(say._t);
    say._t = setTimeout(function () { bubble.classList.remove('show'); }, ms || 3500);
  }

  /* ================= 对话 ================= */
  function loadHistory() {
    try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]').slice(-10); } catch (e) { history = []; }
  }
  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(history.slice(-10))); } catch (e) {}
  }

  function renderMsgs() {
    if (!listEl) return;
    listEl.innerHTML = history.map(function (m) {
      return '<div class="px-msg ' + (m.role === 'user' ? 'me' : 'cat') + '">' + esc(m.text) + '</div>';
    }).join('');
    listEl.scrollTop = listEl.scrollHeight;
  }

  async function send() {
    if (sending) return;
    var text = (inputEl.value || '').trim();
    if (!text) return;
    inputEl.value = '';
    history.push({ role: 'user', text: text });
    saveHistory();
    renderMsgs();
    sending = true;
    var thinking = document.createElement('div');
    thinking.className = 'px-msg cat pending';
    thinking.textContent = '…';
    listEl.appendChild(thinking);
    listEl.scrollTop = listEl.scrollHeight;
    try {
      var client = window.WBCloud;
      if (!client || !client.llm) throw new Error('云端还没连上');
      var msgs = [{ role: 'system', content: systemPrompt() }];
      history.slice(-8).forEach(function (m) {
        msgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text });
      });
      var stream = await client.llm.chat.completions.create({
        model: 'fast-model',
        stream: true,
        messages: msgs
      });
      thinking.remove();
      var catMsg = document.createElement('div');
      catMsg.className = 'px-msg cat';
      listEl.appendChild(catMsg);
      var full = '';
      for await (var chunk of stream) {
        var delta = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
        if (delta) { full += delta; catMsg.textContent = full; listEl.scrollTop = listEl.scrollHeight; }
      }
      full = (full || '').trim() || '喵？信号闪了一下…';
      history.push({ role: 'cat', text: full });
      saveHistory();
      renderMsgs();
    } catch (e) {
      thinking.remove();
      history.push({ role: 'cat', text: '喵…数据卡住了，等一下再聊好不好？' });
      saveHistory();
      renderMsgs();
    } finally {
      sending = false;
    }
  }

  /* ================= 面板 ================= */
  function togglePanel(open) {
    panel.classList.toggle('show', open);
    if (open) {
      // 拖到屏幕右侧时面板向左展开，防溢出
      var r = root.getBoundingClientRect();
      if (r.left + 290 > window.innerWidth) { panel.style.left = 'auto'; panel.style.right = '0'; }
      else { panel.style.left = '0'; panel.style.right = 'auto'; }
      renderMsgs();
      if (!history.length) {
        history.push({ role: 'cat', text: title + '！我是你的像素' + (cat ? cat.name : '小猫') + '啦，点我就能聊天～' });
        saveHistory();
        renderMsgs();
      }
      setTimeout(function () { inputEl.focus(); }, 250);
    }
  }

  /* ================= 构建 ================= */
  function build(c) {
    destroy();
    cat = c;
    title = ownerTitle();

    root = document.createElement('div');
    root.id = 'skPixelPet';
    root.innerHTML =
      '<div class="px-bubble" id="pxBubble"></div>' +
      '<img class="px-img" id="pxImg" draggable="false" src="' + cat.image + '" alt="' + esc(cat.name) + '">' +
      '<div class="px-panel" id="pxPanel">' +
        '<div class="px-panel-hd">' +
          '<div class="px-panel-name">🐾 ' + esc(cat.name) + ' · 像素版</div>' +
          '<button class="px-mini" id="pxClose">✕</button>' +
        '</div>' +
        '<div class="px-msgs" id="pxMsgs"></div>' +
        '<div class="px-input">' +
          '<input id="pxInput" maxlength="200" placeholder="跟它说话…">' +
          '<button id="pxSend">发送</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    bubble = root.querySelector('#pxBubble');
    imgEl = root.querySelector('#pxImg');
    panel = root.querySelector('#pxPanel');
    listEl = root.querySelector('#pxMsgs');
    inputEl = root.querySelector('#pxInput');

    try {
      var pos = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if (pos) { root.style.left = pos.x + 'px'; root.style.top = pos.y + 'px'; }
    } catch (e) {}

    var dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
    imgEl.addEventListener('pointerdown', function (e) {
      e.preventDefault(); // 阻止浏览器原生图片拖拽
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      var r = root.getBoundingClientRect();
      ox = r.left; oy = r.top;
      try { imgEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    imgEl.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (moved) {
        root.style.right = 'auto'; root.style.bottom = 'auto';
        root.style.left = Math.max(0, Math.min(window.innerWidth - 90, ox + dx)) + 'px';
        root.style.top = Math.max(0, Math.min(window.innerHeight - 90, oy + dy)) + 'px';
      }
    });
    imgEl.addEventListener('pointerup', function () {
      dragging = false;
      if (moved) {
        var r = root.getBoundingClientRect();
        try { localStorage.setItem(POS_KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (err) {}
      } else {
        togglePanel(!panel.classList.contains('show'));
      }
    });
    imgEl.addEventListener('pointercancel', function () { dragging = false; });

    root.querySelector('#pxClose').onclick = function () { togglePanel(false); };
    root.querySelector('#pxSend').onclick = send;
    inputEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });

    loadHistory();

    if (!storyDoneFor(cat.id)) {
      markStoryDone(cat.id);
      setTimeout(playStory, 800);
    } else {
      setTimeout(function () { say(title + '你来啦～', 3000); }, 1200);
    }
  }

  function destroy() {
    if (root) { root.remove(); root = null; }
    bubble = panel = listEl = inputEl = imgEl = null;
  }

  /* ================= 挂载入口 ================= */
  var retryTimer = 0;
  function mount() {
    var data = window.SkPixelCatData;
    if (data && data.cat) {
      if (!cat || cat.id !== data.cat.id) build(data.cat);
    }
  }

  // shuke.js 会把当前像素猫放到 SkPixelCatData；没拿到就重试几次
  var tries = 0;
  retryTimer = setInterval(function () {
    tries++;
    mount();
    if (window.SkPixelCatData || tries > 20) clearInterval(retryTimer);
  }, 1500);

  window.SkPixelPet = { say: say, refresh: mount };
})();
