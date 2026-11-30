/* ================================================================
   舒克宇宙 · Shuke Universe
   ---------------------------------------------------------------
   玩点结构：
   1) 抓毛线（主动）——30 秒接毛线/鱼，连击翻倍，体力限制，主要收入
   2) 打工（挂机）——离线也涨，上限随等级，每天回来收
   3) 开箱（收集）——皮肤碎片 / 装扮 / 猫粮，60 抽保底传说
   4) 签到 + 每日任务（习惯）——连签加成产出
   5) 排行（社交）——云端真实积分榜
   6) 星钻（预留付费）——商店/充值通道已写好，默认关闭
   ================================================================ */
(function () {
  'use strict';

  var SAVE_KEY = 'shuke_save_v2';
  var OLD_KEY = 'shuke_save_v1';
  var TOKEN_KEY = 'shuke_token';

  /* ================= 配置 ================= */
  var CONFIG = {
    gachaCost: 80,
    gacha10Cost: 720,
    pity: 60,
    idleRateBase: 12,
    idleCapBase: 240,
    idleCapPerLevel: 24,
    idleMaxHours: 12,
    petDailyLimit: 3,
    petCoins: 3,
    petExp: 5,
    feedFoodCost: 1,
    feedExp: 50,
    playDailyMax: 3,
    playSeconds: 30,
    expBase: 80,
    expGrowth: 40,
    rates: { normal: 0.62, rare: 0.28, epic: 0.08, ssr: 0.02 },
    // 微信收款码通道（图在 pay-qr.jpg）
    pay: {
      enabled: true,
      qrImage: 'pay-qr.jpg',
      tip: '微信扫码转账，备注你的游戏昵称'
    },
    gemPacks: [
      { sku: 'p6',  gems: 60,  price: 6,  label: '60 星钻' },
      { sku: 'p12', gems: 130, price: 12, label: '130 星钻', tag: '划算' },
      { sku: 'p30', gems: 320, price: 30, label: '320 星钻', tag: '热销' },
      { sku: 'p68', gems: 720, price: 68, label: '720 星钻', tag: '大额' }
    ]
  };

  /* ================= 皮肤 / 装扮 / 表情 ================= */
  var SKINS = [
    { id: 's_01', name: '原初舒克', rarity: 'default', need: 0,   emoji: '🐈',  anim: 'idle',        hue: 0,   bonus: 0,    desc: '刚睡醒的样子' },
    { id: 's_02', name: '星空舒克', rarity: 'rare',    need: 20,  emoji: '🌌',  anim: 'sleeping',    hue: 200, bonus: 0.05, desc: '毛里藏着星星' },
    { id: 's_07', name: '雾凇舒克', rarity: 'rare',    need: 24,  emoji: '❄️',  anim: 'alert',       hue: 185, bonus: 0.06, desc: '冬天的尾巴' },
    { id: 's_03', name: '樱花舒克', rarity: 'epic',    need: 40,  emoji: '🌸',  anim: 'scratchSelf', hue: 320, bonus: 0.10, desc: '春天限定' },
    { id: 's_04', name: '赛博舒克', rarity: 'epic',    need: 48,  emoji: '🤖',  anim: 'E',           hue: 160, bonus: 0.12, desc: '机械猫耳会发光' },
    { id: 's_08', name: '熔岩舒克', rarity: 'epic',    need: 56,  emoji: '🌋',  anim: 'S',           hue: 15,  bonus: 0.15, desc: '走路冒火星' },
    { id: 's_05', name: '金龙舒克', rarity: 'ssr',     need: 80,  emoji: '🐉',  anim: 'N',           hue: 45,  sat: 1.7, bonus: 0.20, desc: '传说级，出货率 2%' },
    { id: 's_09', name: '星穹舒克', rarity: 'ssr',     need: 96,  emoji: '🌠',  anim: 'NW',          hue: 260, bonus: 0.24, desc: '银河落在身上' },
    { id: 's_10', name: '微光舒克', rarity: 'ssr',     need: 128, emoji: '✨',  anim: 'alert',       hue: 280, sat: 0.6, bonus: 0.30, desc: '隐藏款，只出碎片' }
  ];
  var ITEMS = [
    { id: 'a_01', name: '蝴蝶结',   need: 4,  emoji: '🎀' },
    { id: 'a_02', name: '铃铛项圈', need: 4,  emoji: '🔔' },
    { id: 'a_03', name: '墨镜',     need: 6,  emoji: '🕶️' },
    { id: 'a_04', name: '小皇冠',   need: 8,  emoji: '👑' },
    { id: 'a_05', name: '耳机',     need: 6,  emoji: '🎧' },
    { id: 'a_06', name: '围巾',     need: 5,  emoji: '🧣' },
    { id: 'a_07', name: '贝雷帽',   need: 6,  emoji: '🎩' },
    { id: 'a_08', name: '小翅膀',   need: 10, emoji: '🪽' },
    { id: 'a_09', name: '魔法棒',   need: 10, emoji: '🪄' },
    { id: 'a_10', name: '小书包',   need: 5,  emoji: '🎒' },
    { id: 'a_11', name: '光环',     need: 12, emoji: '😇' },
    { id: 'a_12', name: '火焰披风', need: 12, emoji: '🔥' }
  ];
  var EMOJIS = [
    { id: 'e_01', name: '卖萌',   need: 3, emoji: '🥺' },
    { id: 'e_02', name: '打哈欠', need: 3, emoji: '🥱' },
    { id: 'e_03', name: '傲娇',   need: 4, emoji: '😼' },
    { id: 'e_04', name: '干饭',   need: 4, emoji: '🍚' },
    { id: 'e_05', name: '吃瓜',   need: 3, emoji: '🍉' },
    { id: 'e_06', name: '泡澡',   need: 5, emoji: '🛁' },
    { id: 'e_07', name: '蹦迪',   need: 5, emoji: '🕺' },
    { id: 'e_08', name: '睡大觉', need: 4, emoji: '😴' }
  ];
  window.ShukeSkinNeed = {};
  SKINS.forEach(function (x) { if (x.need > 0) window.ShukeSkinNeed[x.id] = x.need; });

  var RARITY = {
    default: { label: '默认', color: '#8A8F98', glow: 'rgba(138,143,152,.4)' },
    normal:  { label: '普通', color: '#A0A6B0', glow: 'rgba(160,166,176,.4)' },
    rare:    { label: '稀有', color: '#4FA3FF', glow: 'rgba(79,163,255,.55)' },
    epic:    { label: '史诗', color: '#B678FF', glow: 'rgba(182,120,255,.55)' },
    ssr:     { label: '传说', color: '#FFB23E', glow: 'rgba(255,178,62,.62)' }
  };
  var MOODS = [
    '今天也要好好吃饭哦~', '摸摸头，舒克最喜欢你了', '困了…想睡个午觉',
    '喵~今天的毛线团攒了吗', '舒克在等你回家', '外面下雨了，还好有你在',
    '想和你一起看星星', '今天也要元气满满喵！', '毛线球给你，别难过啦'
  ];
  /* ================= 小猫形象（云端形象库） ================= */
  var skinImgCache = {};
  var skinSmallCache = {};
  function skinAssetImg(skin) {
    var a = window.ShukeAssets;
    if (!a) return null;
    var url = a.get('skin_' + skin.id);
    if (!url) return null;
    if (!skinImgCache[skin.id]) {
      var img = new Image();
      img.src = url;
      skinImgCache[skin.id] = img;
    }
    var im = skinImgCache[skin.id];
    if (!(im.complete && im.naturalWidth)) return null;
    // 降采样到 128px 缓存，每帧画小图更快
    if (!skinSmallCache[skin.id]) {
      var cv = document.createElement('canvas');
      cv.width = 128; cv.height = 128;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, 0, 0, 128, 128);
      skinSmallCache[skin.id] = cv;
    }
    return skinSmallCache[skin.id];
  }
  function curSkin() {
    return SKINS.filter(function (x) { return x.id === SAVE.shuke.skin; })[0] || SKINS[0];
  }
  /** 画布上画舒克：优先形象库，兜底 emoji */
  function drawNeko(ctx, cx, cy, size, frame, skin) {
    var im = skinAssetImg(skin);
    if (im) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, cx - size / 2, cy - size / 2, size, size);
      ctx.restore();
      return;
    }
    ctx.font = Math.round(size * 0.8) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(skin.emoji, cx, cy);
  }

  /* 主页小猫：形象库图 + 呼吸浮动 */
  var heroAnimTimer = 0;
  function startHeroAnim() {
    var cv = $('skCat');
    if (!cv || heroAnimTimer) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var css = 150;
    cv.style.width = css + 'px'; cv.style.height = css + 'px';
    cv.width = css * dpr; cv.height = css * dpr;
    var ctx = cv.getContext('2d');
    function tick() {
      if (currentPage !== 'home') return;
      var skin = curSkin();
      ctx.clearRect(0, 0, cv.width, cv.height);
      var bob = Math.sin(Date.now() / 700) * 3;
      drawNeko(ctx, cv.width / 2, cv.height / 2 + bob * dpr, cv.width * 0.82, null, skin);
    }
    tick();
    heroAnimTimer = setInterval(tick, 60);
  }

/* ================= 存档 ================= */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  function defaultSave() {
    return {
      v: 2,
      user: { name: '小粉丝', level: 1, exp: 0, coins: 120, points: 0, food: 3, gems: 0 },
      checkin: { last: '', streak: 0, days: {} },
      shuke: { skin: 's_01', owned: ['s_01'], shards: {} },
      gacha: { pity: 0, opened: 0 },
      energy: { v: 10, at: Date.now() },
      idle: { pending: 0, at: Date.now() },
      pet: { date: '', count: 0 },
      play: { date: '', games: 0, best: 0, bestCombo: 0 },
      tasks: { date: '', progress: { play: 0, open: 0, pet: 0 }, claimed: {} },
      farm: { plots: [null, null, null, null], seeds: { mint: 3, carrot: 1, pumpkin: 0 }, dew: 0 },
      exchanged: {},
      cloud: { nick: '' }
    };
  }

  function merge(base, patch) {
    var out = JSON.parse(JSON.stringify(base));
    if (!patch || typeof patch !== 'object') return out;
    Object.keys(patch).forEach(function (k) {
      var v = patch[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
        out[k] = merge(out[k], v);
      } else {
        out[k] = v;
      }
    });
    return out;
  }

  function migrateOld() {
    var raw = null;
    try { raw = localStorage.getItem(OLD_KEY); } catch (e) {}
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      var s = defaultSave();
      if (o.user) {
        s.user.name = o.user.name || s.user.name;
        s.user.level = Math.max(1, o.user.level || 1);
        s.user.exp = o.user.exp || 0;
        s.user.coins = Math.max(s.user.coins, o.user.coins || 0);
        s.user.points = o.user.points || 0;
        s.user.food = o.user.food || s.user.food;
      }
      if (o.checkin) { s.checkin.streak = o.checkin.streak || 0; s.checkin.last = o.checkin.lastDate || ''; }
      if (o.shuke) {
        s.shuke.skin = o.shuke.skin || 's_01';
        s.shuke.owned = ['s_01'];
        if (o.shuke.skin && o.shuke.skin !== 's_01') s.shuke.owned.push(o.shuke.skin);
        if (o.shuke.equipped && o.shuke.equipped.length) {
          o.shuke.equipped.forEach(function (id) { if (s.shuke.owned.indexOf(id) < 0) s.shuke.owned.push(id); });
        }
        if (o.shuke.collection) {
          Object.keys(o.shuke.collection).forEach(function (k) { s.shuke.shards[k] = o.shuke.collection[k]; });
        }
      }
      if (o.gacha) { s.gacha.pity = o.gacha.pityCounter || 0; s.gacha.opened = o.gacha.totalOpened || 0; }
      if (o.exchanged) s.exchanged = o.exchanged;
      return s;
    } catch (e) { return null; }
  }

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) return merge(defaultSave(), JSON.parse(raw));
    } catch (e) {}
    var old = migrateOld();
    if (old) { saveLocal(old); return old; }
    return defaultSave();
  }
  function saveLocal(s) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  var SAVE = loadSave();
  var token = '';
  try { token = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
  var myRank = null, serverTotal = 0;
  var currentPage = 'home';
  var authMode = 'login';
  var syncing = false, syncTimer = null;
  var shopList = [];
  var adminPassInput = '';
  var pickedPack = null;

  /* ================= 工具 ================= */
  function $(id) { return document.getElementById(id); }
  function esc(s) { var d = document.createElement('div'); d.textContent = (s == null ? '' : String(s)); return d.innerHTML; }
  function nfmt(n) { return Number(n || 0).toLocaleString('zh-CN'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var toastTimer = null;
  /* 全屏进度遮罩 */
  function showLoading(text) {
    var el = $('skLoading');
    if (!el) {
      el = document.createElement('div');
      el.id = 'skLoading';
      el.className = 'sk-loading-mask';
      el.innerHTML = '<div class="sk-loading-box"><span class="sk-loading-spin"></span><span id="skLoadingText"></span></div>';
      document.body.appendChild(el);
    }
    $('skLoadingText').textContent = text || '加载中…';
    el.classList.add('show');
  }
  function hideLoading() { var el = $('skLoading'); if (el) el.classList.remove('show'); }

  function toast(msg) {
    var el = $('skToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ================= 等级 ================= */
  function expNeed(lv) { return CONFIG.expBase + (lv - 1) * CONFIG.expGrowth; }
  function addExp(n) {
    SAVE.user.exp += n;
    var up = 0;
    while (SAVE.user.exp >= expNeed(SAVE.user.level) && SAVE.user.level < 99) {
      SAVE.user.exp -= expNeed(SAVE.user.level);
      SAVE.user.level++;
      up++;
      addPoints(10);
    }
    if (up > 0) {
      toast('🎉 升级啦！Lv.' + SAVE.user.level + '（+' + (up * 10) + ' 积分）');
      if (window.ShukePet) window.ShukePet.gameNotify('level');
      if (window.SKFX) SKFX.confetti(null, null, { count: 60 });
    }
    return up > 0;
  }

  /* ================= 实时数值 ================= */
  function streakBonus() { return Math.min((SAVE.checkin.streak || 0) * 0.1, 1); }
  function skinBonus() {
    var s = SKINS.filter(function (x) { return x.id === SAVE.shuke.skin; })[0];
    return s ? s.bonus : 0;
  }
  function idleRate() { return CONFIG.idleRateBase * (1 + streakBonus()) * (1 + skinBonus()); }
  function idleCap() { return CONFIG.idleCapBase + (SAVE.user.level - 1) * CONFIG.idleCapPerLevel; }
  if (typeof SAVE.user.totalPoints !== 'number') SAVE.user.totalPoints = SAVE.user.points;

  function tickIdle() {
    var now = Date.now();
    var hours = Math.min((now - SAVE.idle.at) / 3600000, CONFIG.idleMaxHours);
    if (hours > 0) {
      SAVE.idle.pending = Math.min(idleCap(), SAVE.idle.pending + hours * idleRate());
      SAVE.idle.at = now;
    }
  }
  function playsLeft() { return Math.max(0, CONFIG.playDailyMax - SAVE.play.games); }
  /* 积分统一入口：加分时累计历史总分（排行榜用） */
  function addPoints(n) {
    SAVE.user.points += n;
    if (n > 0) SAVE.user.totalPoints = (SAVE.user.totalPoints || 0) + n;
  }

  /* ================= 云端存档 ================= */
  function scheduleSync() {
    saveLocal(SAVE);
    if (!token) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushSave, 1500);
  }
  function pushSave() {
    if (!token || syncing || !window.sb) return;
    syncing = true;
    window.sb.rpc('shuke_sync', {
      p_token: token,
      p_save: SAVE,
      p_points: SAVE.user.points,
      p_level: SAVE.user.level,
      p_skin: SAVE.shuke.skin,
      p_best: SAVE.play.bestCombo || 0,
      p_opens: SAVE.gacha.opened || 0,
      p_total_points: SAVE.user.totalPoints || SAVE.user.points
    }).then(function (r) {
      syncing = false;
      var d = r && r.data;
      if (d && d.ok) {
        myRank = d.rank; serverTotal = d.total;
        // 积分与星钻以服务端为准，避免兑换后又被旧客户端顶回来
        if (typeof d.points === 'number') SAVE.user.points = d.points;
        if (typeof d.gems === 'number') SAVE.user.gems = d.gems;
        saveLocal(SAVE);
        renderAcct();
      } else if (d && !d.ok && d.error) {
        if (String(d.error).indexOf('过期') >= 0) logout(true);
      }
    }).catch(function () { syncing = false; });
  }

  function pullRemote() {
    if (!token || !window.sb) return Promise.resolve(false);
    return window.sb.rpc('shuke_me', { p_token: token }).then(function (r) {
      var d = r && r.data;
      if (!d || !d.ok) return false;
      myRank = d.rank; serverTotal = d.total;
      var remote = d.save && Object.keys(d.save).length ? merge(defaultSave(), d.save) : null;
      if (remote && (remote.gacha.opened > 0 || remote.user.points > 0 || remote.user.level > 1)) {
        SAVE = remote;
      }
      SAVE.user.name = d.player.nickname;
      SAVE.user.gems = d.player.gems || 0;
      if (typeof d.player.points === 'number') SAVE.user.points = d.player.points;
      SAVE.cloud.nick = d.player.nickname;
      saveLocal(SAVE);
      return true;
    }).catch(function () { return false; });
  }

  /* ================= 签到 ================= */
  function canCheckin() { return SAVE.checkin.last !== todayStr(); }

  function doCheckin() {
    var t = todayStr();
    if (SAVE.checkin.last === t) { toast('今天已经签过啦，明天再来~'); return false; }
    var y = new Date(Date.now() - 86400000);
    var yStr = y.getFullYear() + '-' + pad(y.getMonth() + 1) + '-' + pad(y.getDate());
    SAVE.checkin.streak = (SAVE.checkin.last === yStr) ? (SAVE.checkin.streak || 0) + 1 : 1;
    SAVE.checkin.last = t;
    SAVE.checkin.days[t] = true;
    var coins = 30 + Math.min(SAVE.checkin.streak, 10) * 10;
    var pts = 10 + Math.min(SAVE.checkin.streak, 10) * 2;
    SAVE.user.coins += coins;
    addPoints(pts);
    SAVE.user.food += 1;
    var seeds = checkinSeeds(SAVE.checkin.streak);
    grantSeeds(seeds);
    if (SAVE.checkin.streak % 7 === 0) { SAVE.user.coins += 100; toast('连签 7 天！额外 +100 🧶'); }
    scheduleSync();
    toast('签到成功 +' + coins + '🧶 +' + pts + '⭐ ' + seedText(seeds) + '（连签 ' + SAVE.checkin.streak + ' 天）');
    if (window.ShukePet) window.ShukePet.gameNotify('checkin');
    return true;
  }

  /* ================= 每日任务 ================= */
  function resetDaily() {
    var t = todayStr();
    if (SAVE.tasks.date !== t) {
      SAVE.tasks = { date: t, progress: { play: 0, open: 0, pet: 0 }, claimed: {} };
    }
    if (SAVE.play.date !== t) { SAVE.play.date = t; SAVE.play.games = 0; }
    if (SAVE.pet.date !== t) { SAVE.pet.date = t; SAVE.pet.count = 0; }
  }
  var TASKS = [
    { id: 'play', name: '抓 1 局毛线团', need: 1, coins: 40, pts: 12, icon: '🧶' },
    { id: 'open', name: '开 1 次盲盒', need: 1, coins: 40, pts: 12, icon: '🎁' },
    { id: 'pet', name: '撸猫 3 次', need: 3, coins: 40, pts: 12, icon: '🤲' }
  ];
  function taskDone(t) { return (SAVE.tasks.progress[t.id] || 0) >= t.need; }
  function claimTask(id) {
    var t = TASKS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    if (SAVE.tasks.claimed[id]) { toast('这个任务已经领过啦'); return; }
    if (!taskDone(t)) { toast('还没完成哦'); return; }
    SAVE.tasks.claimed[id] = true;
    SAVE.user.coins += t.coins;
    addPoints(t.pts);
    scheduleSync();
    toast('任务奖励 +' + t.coins + '🧶 +' + t.pts + '⭐');
    renderTasks();
  }

  /* ================= 撸猫 / 喂猫 ================= */
  function doPet() {
    resetDaily();
    if (SAVE.pet.count >= CONFIG.petDailyLimit) { toast('今天撸够啦，舒克很满足~'); return; }
    SAVE.pet.count++;
    SAVE.user.coins += CONFIG.petCoins;
    SAVE.tasks.progress.pet = SAVE.pet.count;
    addExp(CONFIG.petExp);
    addPoints(1);
    scheduleSync();
    animCat('pet');
    heart();
    toast('撸猫 +' + CONFIG.petCoins + '🧶 +' + CONFIG.petExp + ' 经验');
    renderHome();
  }

  function doFeed() {
    if (SAVE.user.food < CONFIG.feedFoodCost) { toast('猫粮不够啦，开箱或签到能拿到'); return; }
    SAVE.user.food -= CONFIG.feedFoodCost;
    addExp(CONFIG.feedExp);
    addPoints(2);
    scheduleSync();
    animCat('feed');
    heart();
    toast('喂饱啦 +' + CONFIG.feedExp + ' 经验');
    renderHome();
  }

  function animCat(cls) {
    var cat = $('skCat');
    if (!cat) return;
    cat.classList.add(cls);
    setTimeout(function () { cat.classList.remove(cls); }, 800);
  }
  function heart() {
    var wrap = document.querySelector('.sk-hero');
    if (!wrap) return;
    var h = document.createElement('span');
    h.className = 'sk-heart';
    h.textContent = ['💗', '💖', '✨', '🐾'][Math.floor(Math.random() * 4)];
    h.style.left = (34 + Math.random() * 32) + '%';
    h.style.top = '44%';
    wrap.appendChild(h);
    setTimeout(function () { h.remove(); }, 1100);
  }

  /* ================= 挂机 ================= */
  function claimIdle() {
    tickIdle();
    var amt = Math.floor(SAVE.idle.pending);
    if (amt < 1) { toast('还没攒够，再等等~'); return; }
    SAVE.user.coins += amt;
    SAVE.idle.pending = 0;
    SAVE.idle.at = Date.now();
    scheduleSync();
    toast('收到 ' + amt + ' 猫毛球 🧶');
    renderHome();
  }

  /* ================= 开箱 ================= */
  function rollRarity() {
    if (SAVE.gacha.pity >= CONFIG.pity) { SAVE.gacha.pity = 0; return 'ssr'; }
    var r = Math.random(), acc = 0;
    var order = ['normal', 'rare', 'epic', 'ssr'];
    for (var i = 0; i < order.length; i++) {
      acc += CONFIG.rates[order[i]];
      if (r < acc) {
        SAVE.gacha.pity = order[i] === 'ssr' ? 0 : SAVE.gacha.pity + 1;
        return order[i];
      }
    }
    SAVE.gacha.pity++;
    return 'normal';
  }

  function pickDrop(rarity) {
    if (rarity === 'ssr') {
      var ssrPool = Math.random() < 0.6 ? ['s_05', 's_09'] : ['s_05', 's_09', 's_10'];
      var ssrId = ssrPool[Math.floor(Math.random() * ssrPool.length)];
      var ss = findMeta(ssrId);
      return { type: 'shard', id: ssrId, emoji: ss.emoji, name: ss.name + '碎片', qty: 4 + Math.floor(Math.random() * 3), rarity: 'ssr' };
    }
    if (rarity === 'epic') {
      var ePool = ['s_03', 's_04', 's_08'];
      var eId = ePool[Math.floor(Math.random() * ePool.length)];
      var se = findMeta(eId);
      return { type: 'shard', id: eId, emoji: se.emoji, name: se.name + '碎片', qty: 3 + Math.floor(Math.random() * 2), rarity: 'epic' };
    }
    if (rarity === 'rare') {
      var rr = Math.random();
      if (rr < 0.45) {
        var rarePool = ['s_02', 's_07'];
        var rId = rarePool[Math.floor(Math.random() * rarePool.length)];
        var sr = findMeta(rId);
        return { type: 'shard', id: rId, emoji: sr.emoji, name: sr.name + '碎片', qty: 2 + Math.floor(Math.random() * 2), rarity: 'rare' };
      }
      if (rr < 0.75) {
        var it = ITEMS[Math.floor(Math.random() * ITEMS.length)];
        return { type: 'shard', id: it.id, emoji: it.emoji, name: it.name + '碎片', qty: 2, rarity: 'rare' };
      }
      return { type: 'food', qty: 2, emoji: '🍖', name: '猫粮 x2', rarity: 'rare' };
    }
    var n = Math.random();
    if (n < 0.30) return { type: 'coins', qty: 30 + Math.floor(Math.random() * 31), emoji: '🧶', name: '猫毛球', rarity: 'normal' };
    if (n < 0.50) return { type: 'food', qty: 1, emoji: '🍖', name: '猫粮 x1', rarity: 'normal' };
    if (n < 0.62) return rollSeedDrop(1, 1);
    var e = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    return { type: 'shard', id: e.id, emoji: e.emoji, name: e.name + '碎片', qty: 2, rarity: 'normal' };
  }

  function applyDrop(d) {
    if (d.type === 'coins') SAVE.user.coins += d.qty;
    else if (d.type === 'food') SAVE.user.food += d.qty;
    else if (d.type === 'seeds') addSeed(d.crop, d.qty);
    else {
      SAVE.shuke.shards[d.id] = (SAVE.shuke.shards[d.id] || 0) + d.qty;
      var meta = findMeta(d.id);
      if (meta && meta.need > 0 && (SAVE.shuke.shards[d.id] || 0) >= meta.need && SAVE.shuke.owned.indexOf(d.id) < 0 && d.id.indexOf('s_') === 0) {
        SAVE.shuke.owned.push(d.id);
      }
    }
  }
  function findMeta(id) {
    return SKINS.concat(ITEMS, EMOJIS).filter(function (x) { return x.id === id; })[0];
  }

  var GEM_10COST = 100;
  function doGacha(times, useGems) {
    resetDaily();
    var n = times === 10 ? 10 : 1;
    if (useGems) {
      if (n !== 10) { toast('星钻只能十连哦'); return; }
      spendGems(GEM_10COST, '星钻十连', function () { runGacha(n); });
      return;
    }
    var cost = n === 10 ? CONFIG.gacha10Cost : CONFIG.gachaCost;
    if (SAVE.user.coins < cost) { toast('猫毛球不够，去抓毛线赚一点吧'); return; }
    SAVE.user.coins -= cost;
    runGacha(n);
  }

  /* 服务端扣钻（防本地扣了被同步顶回来） */
  function spendGems(amount, label, onOk) {
    if (!token) { toast('先登录再用星钻'); openAuth(); return; }
    if ((SAVE.user.gems || 0) < amount) { toast('星钻不够，去充值区看看'); openPay && openPay(); return; }
    if (!window.sb) { toast('还没连上云端'); return; }
    showLoading('⏳ 扣星钻…');
    window.sb.rpc('gems_spend', { p_token: token, p_amount: amount, p_reason: label }).then(function (r) {
      hideLoading();
      var d = r && r.data;
      if (!d || !d.ok) { toast((d && d.error) || '扣钻失败'); return; }
      SAVE.user.gems = d.gems;
      scheduleSync();
      renderHome();
      if (onOk) onOk();
    }, function () { hideLoading(); toast('网络不好，稍后再试'); });
  }

  function runGacha(n) {
    var drops = [], best = 'normal';
    for (var i = 0; i < n; i++) {
      var rar = rollRarity();
      var d = pickDrop(rar);
      applyDrop(d);
      drops.push(d);
      if (rankOf(rar) > rankOf(best)) best = rar;
    }
    // 十连保底：至少一个史诗
    if (n === 10 && rankOf(best) < rankOf('epic')) {
      var bonus = { type: 'shard', id: 's_03', emoji: '🌸', name: '樱花碎片', qty: 2, rarity: 'epic' };
      applyDrop(bonus); drops.push(bonus); best = 'epic';
    }
    // 十连保底：至少一份种子（没抽到的补 🥕×3）
    if (n === 10 && !drops.some(function (d) { return d.type === 'seeds'; })) {
      var seedBonus = rollSeedDrop(1, 1);
      applyDrop(seedBonus); drops.push(seedBonus);
    }
    SAVE.gacha.opened += n;
    addPoints(n * 2);
    SAVE.tasks.progress.open = (SAVE.tasks.progress.open || 0) + 1;
    scheduleSync();
    burstBox();
    showResult(best, drops);
    renderHome(); renderGacha();
  }
  function rankOf(r) { return ['normal', 'rare', 'epic', 'ssr'].indexOf(r); }

  function burstBox() {
    var box = $('skBox');
    if (!box) return;
    box.classList.add('open');
    setTimeout(function () { box.classList.remove('open'); }, 600);
  }

  function showResult(best, drops) {
    var r = RARITY[best] || RARITY.normal;
    var first = drops.filter(function (d) { return d.rarity === best; })[0] || drops[0];

    function reveal() {
      $('skResRarity').textContent = r.label + ' · ' + drops.length + ' 件';
      $('skResRarity').style.color = r.color;
      $('skResIcon').textContent = first.emoji || '✨';
      $('skResIcon').style.color = r.color;
      $('skResName').textContent = first.name + (first.qty > 1 ? ' x' + first.qty : '');
      $('skResultBox').style.borderColor = r.color + '66';
      $('skResultBox').style.boxShadow = '0 0 60px ' + r.glow;

      var cards = $('skResCards');
      if (drops.length > 1) {
        cards.innerHTML = drops.map(function (d, i) {
          var cr = RARITY[d.rarity] || RARITY.normal;
          return '<div class="sk-card-mini" style="animation-delay:' + (i * 70) + 'ms;border-color:' + cr.color + '44">' +
            '<div class="sk-card-mini-ico" style="color:' + cr.color + '">' + d.emoji + '</div>' +
            '<div class="sk-card-mini-name" style="color:' + cr.color + '">' + d.name + (d.qty > 1 ? '×' + d.qty : '') + '</div>' +
          '</div>';
        }).join('');
        cards.style.display = 'grid';
      } else {
        cards.style.display = 'none';
      }
      $('skResultModal').classList.add('show');

      if (best === 'ssr' && window.SKFX) {
        SKFX.flash('rgba(255,194,75,.55)', 420);
        SKFX.confetti(null, null, { count: 120, colors: ['#FFB23E', '#FF6B9D', '#FFFFFF', '#FFC24B'] });
        SKFX.shake(4, 200);
      } else if (best === 'epic' && window.SKFX) {
        SKFX.confetti(null, null, { count: 70, colors: ['#B678FF', '#9B6BFF', '#FFFFFF'] });
      }
    }

    // 史诗及以上：先 3D 晶体揭晓，再弹卡
    if (window.SKFX && (best === 'epic' || best === 'ssr')) {
      SKFX.reveal3d(r.color, r.glow).then(reveal);
    } else {
      reveal();
    }
  }
  function closeResult() { $('skResultModal').classList.remove('show'); }

  /* ================= 合成 / 装备 ================= */
  function canCraft(s) { return (SAVE.shuke.shards[s.id] || 0) >= s.need; }
  function isOwned(s) { return SAVE.shuke.owned.indexOf(s.id) >= 0; }

  function craftSkin(id) {
    var s = SKINS.filter(function (x) { return x.id === id; })[0];
    if (!s || s.need === 0) return;
    if (isOwned(s)) { toast('已经拥有啦'); return; }
    if (!canCraft(s)) { toast('碎片不足：' + (SAVE.shuke.shards[id] || 0) + '/' + s.need); return; }
    SAVE.shuke.shards[id] -= s.need;
    SAVE.shuke.owned.push(id);
    SAVE.shuke.skin = id;
    scheduleSync();
    toast('合出「' + s.name + '」并换上了！🎉');
    if (window.ShukePet) window.ShukePet.gameNotify('craft');
    if (window.SKFX) SKFX.confetti(null, null, { count: 80 });
    renderCollection(); renderHome();
  }
  function equipSkin(id) {
    if (SAVE.shuke.owned.indexOf(id) < 0) { toast('还没有这款皮肤'); return; }
    SAVE.shuke.skin = id;
    scheduleSync();
    toast('已换上');
    if (window.ShukePet) window.ShukePet.gameNotify('equip');
    renderCollection(); renderHome();
  }

  /* ================= 商店（积分兑换，记录进云端） ================= */
  function loadShop() {
    if (!window.sb) return;
    window.sb.from('shuke_shop').select('*').order('sort').then(function (r) {
      if (r && r.data) { shopList = r.data; renderShop(); }
    }).catch(function () {});
  }

  function buy(id) {
    var g = shopList.filter(function (x) { return x.id === id; })[0];
    if (!g) { toast('商品还没加载好，稍后再试'); return; }
    if (!token) { toast('先登录再兑换，兑换记录要留给你'); openAuth(); return; }
    if (g.once && SAVE.exchanged[id]) { toast('这个已经兑换过啦'); return; }
    if (SAVE.user.points < g.cost) { toast('积分不够，还差 ' + nfmt(g.cost - SAVE.user.points)); return; }
    if (!window.sb) { toast('还没连上云端'); return; }
    var btn = document.querySelector('[data-redeem="' + id + '"]');
    if (btn) btn.disabled = true;
    window.sb.rpc('shuke_redeem', { p_token: token, p_item: id }).then(function (r) {
      if (btn) btn.disabled = false;
      var d = r && r.data;
      if (!d || !d.ok) { toast((d && d.error) || '兑换失败'); return; }
      SAVE.user.points = d.points;
      if (g.once) SAVE.exchanged[id] = { at: new Date().toISOString(), name: g.name, cost: g.cost };
      scheduleSync();
      toast('兑换成功：' + g.name + '，记得截图发给小光');
      if (window.SKFX) SKFX.confetti(null, null, { count: 60 });
      renderShop(); renderHome();
    }).catch(function (e) {
      if (btn) btn.disabled = false;
      toast('兑换失败：' + (e && e.message || '网络错误'));
    });
  }

  /* ================= 排行榜 ================= */
  function loadLeaderboard() {
    var box = $('skRankList');
    if (box) box.innerHTML = '<div class="sk-loading">加载中…</div>';
    if (!window.sb) { if (box) box.innerHTML = '<div class="sk-loading">还没连上云端</div>'; return; }
    window.sb.rpc('shuke_lb', { p_limit: 30 }).then(function (r) {
      var d = r && r.data;
      if (!d || !d.ok) { box.innerHTML = '<div class="sk-loading">榜单加载失败</div>'; return; }
      serverTotal = d.total;
      var rows = d.rows || [];
      if (!rows.length) { box.innerHTML = '<div class="sk-loading">还没有人上榜，来当第一个吧</div>'; return; }
      box.innerHTML = rows.map(function (p) {
        var medal = p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : p.rank;
        var skin = SKINS.filter(function (s) { return s.id === p.skin; })[0] || SKINS[0];
        var me = SAVE.cloud.nick && p.nickname === SAVE.cloud.nick;
        return '<div class="sk-rank-row' + (me ? ' me' : '') + '">' +
          '<div class="sk-rank-no' + (p.rank <= 3 ? ' top' : '') + '">' + medal + '</div>' +
          '<div class="sk-rank-av">' + skin.emoji + '</div>' +
          '<div class="sk-rank-name">' + esc(p.nickname) + '<span class="sk-rank-lv">Lv.' + p.level + '</span></div>' +
          '<div class="sk-rank-pts">' + nfmt(p.total_points || p.points) + '</div>' +
        '</div>';
      }).join('');
      $('skTotalPlayers').textContent = nfmt(d.total);
      $('skMyRank').textContent = myRank ? ('#' + myRank) : '—';
      $('skMyPts').textContent = nfmt(SAVE.user.totalPoints || SAVE.user.points);
      $('skRankHint').textContent = myRank ? ('我的名次 #' + myRank) : '登录后上榜';
    }).catch(function () {
      if (box) box.innerHTML = '<div class="sk-loading">榜单加载失败</div>';
    });
  }

  /* ================= 充值（预留，默认关闭） ================= */
  function openPay() {
    var modal = $('skPayModal');
    if (!modal) return;
    pickedPack = null;
    renderPay();
    modal.classList.add('show');
  }
  function closePay() { var m = $('skPayModal'); if (m) m.classList.remove('show'); }

  function renderPay() {
    var body = $('skPayBody');
    if (!body) return;
    var disabled = !CONFIG.pay.enabled;
    body.innerHTML =
      '<div class="sk-pay-grid">' + CONFIG.gemPacks.map(function (pk) {
        return '<button class="sk-pay-pack" data-sku="' + pk.sku + '" onclick="SK.pickPack(\'' + pk.sku + '\')">' +
          (pk.tag ? '<span class="sk-pay-tag">' + pk.tag + '</span>' : '') +
          '<div class="sk-pay-gems">💎 ' + pk.gems + '</div>' +
          '<div class="sk-pay-price">¥' + pk.price + '</div>' +
        '</button>';
      }).join('') + '</div>' +
      '<div class="sk-pay-note">' +
        '微信扫下面二维码转账，<b>备注你的游戏昵称</b>，小光核对后星钻到账' +
      '</div>' +
      '<div class="sk-pay-qr"><img src="' + CONFIG.pay.qrImage + '" alt="微信收款码"></div>' +
      (disabled ? '' : '<input id="skPayProof" class="sk-pay-input" maxlength="60" placeholder="转账备注 / 订单号（可选）">') +
      '<button class="sk-btn primary" style="width:100%" id="skPayGo" ' + (disabled ? 'disabled' : '') + ' onclick="SK.submitPay()">' +
        (disabled ? '敬请期待' : '选择充值包后点我') +
      '</button>';
  }

  function pickPack(sku) {
    pickedPack = sku;
    document.querySelectorAll('.sk-pay-pack').forEach(function (el) {
      el.classList.toggle('active', el.dataset.sku === sku);
    });
    if (!CONFIG.pay.enabled) { toast('充值通道正在装修，敬请期待'); return; }
    $('skPayGo').textContent = '我已转账，提交给小光核对';
  }

  function submitPay() {
    if (!CONFIG.pay.enabled) { toast('充值通道正在装修，敬请期待'); return; }
    if (!pickedPack) { toast('先选一个星钻包'); return; }
    if (!token) { toast('先登录再充值'); openAuth(); return; }
    var proof = (($('skPayProof') || {}).value || '').trim();
    if (!window.sb) { toast('还没连上云端'); return; }
    window.sb.rpc('shuke_pay_create', { p_token: token, p_sku: pickedPack, p_proof: proof }).then(function (r) {
      var d = r && r.data;
      if (!d || !d.ok) { toast((d && d.error) || '提交失败'); return; }
      toast('已提交，小光核对后星钻到账');
      closePay();
    }).catch(function (e) {
      toast('提交失败：' + (e && e.message || '网络错误'));
    });
  }

  /* ================= 管理台（兑换 / 充值核销） ================= */
  var ADMIN_PASS_KEY = 'shuke_admin_pass_v1';
  var adminTab = 'pay';

  function openAdmin() {
    var m = $('skAdminModal');
    if (!m) return;
    m.classList.add('show');
    if (!adminPassInput) {
      try { adminPassInput = localStorage.getItem(ADMIN_PASS_KEY) || ''; } catch (e) {}
    }
    if (adminPassInput) loadAdminLists();
    else $('skAdminBody').innerHTML =
      '<input id="skAdminPass" type="password" placeholder="管理口令" class="sk-pay-input">' +
      '<button class="sk-btn primary" style="width:100%;margin-top:10px" onclick="SK.adminLogin()">进入</button>';
  }
  function closeAdmin() { var m = $('skAdminModal'); if (m) m.classList.remove('show'); }

  function adminLogin() {
    var p = ($('skAdminPass') || {}).value || '';
    if (!p) { toast('先输入口令'); return; }
    if (!window.adminLogin) { toast('通道未就绪'); return; }
    window.adminLogin(p).then(function (r) {
      if (!r || !r.ok) { toast('口令不对'); return; }
      adminPassInput = p;
      try { localStorage.setItem(ADMIN_PASS_KEY, p); } catch (e) {}
      loadAdminLists();
    });
  }
  function adminLogout() {
    adminPassInput = '';
    try { localStorage.removeItem(ADMIN_PASS_KEY); } catch (e) {}
    $('skAdminBody').innerHTML =
      '<input id="skAdminPass" type="password" placeholder="管理口令" class="sk-pay-input">' +
      '<button class="sk-btn primary" style="width:100%;margin-top:10px" onclick="SK.adminLogin()">进入</button>';
  }

  function admTabSwitch(t) { adminTab = t; loadAdminLists(); }

  function loadAdminLists() {
    var body = $('skAdminBody');
    body.innerHTML = '<div class="sk-loading">加载中…</div>';
    var tabHtml = '<div class="sk-adm-tabs">' +
      [['pay', '💎 充值'], ['redeem', '📦 兑换'], ['cats', '🐱 审核'], ['plaza', '🦊 广场'], ['users', '👥 用户']].map(function (t) {
        return '<button class="sk-adm-tab' + (adminTab === t[0] ? ' on' : '') + '" onclick="SK.admTabSwitch(\'' + t[0] + '\')">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<button class="sk-adm-logout" onclick="SK.adminLogout()">退出管理台</button>';

    if (adminTab === 'pay') {
      window.adminRpc('shuke_pay_list', {}).then(function (r) {
        var pays = (r && r.ok && r.rows) || [];
        var html = tabHtml + '<div class="sk-adm-sec">💎 充值核销（' + pays.filter(function (x) { return x.status === 'pending'; }).length + ' 待办）</div>';
        if (!pays.length) html += '<div class="sk-loading">还没有充值订单</div>';
        pays.slice(0, 40).forEach(function (o) {
          html += '<div class="sk-adm-row' + (o.status !== 'pending' ? ' done' : '') + '">' +
            '<div class="sk-adm-info"><b>' + esc(o.nickname) + '</b> · ' + esc(o.label) + ' · ¥' + o.amount_cny +
            '<small>' + fmtTime(o.created_at) + '</small>' +
            (o.proof ? '<small>凭证：' + esc(o.proof) + '</small>' : '') + '</div>' +
            (o.status === 'pending'
              ? '<div class="sk-adm-act"><button onclick="SK.admPay(\'' + o.id + '\',1)">已到账</button><button onclick="SK.admPay(\'' + o.id + '\',0)">驳回</button></div>'
              : '<div class="sk-adm-status">' + (o.status === 'paid' ? '已到账' : '已驳回') + '</div>') +
          '</div>';
        });
        body.innerHTML = html;
      });
      return;
    }

    if (adminTab === 'redeem') {
      window.adminRpc('shuke_redeem_list', {}).then(function (r) {
        var redeems = (r && r.ok && r.rows) || [];
        var html = tabHtml + '<div class="sk-adm-sec">📦 兑换核销（' + redeems.filter(function (x) { return x.status === 'pending'; }).length + ' 待办）</div>';
        if (!redeems.length) html += '<div class="sk-loading">还没有兑换记录</div>';
        redeems.slice(0, 40).forEach(function (x) {
          html += '<div class="sk-adm-row' + (x.status !== 'pending' ? ' done' : '') + '">' +
            '<div class="sk-adm-info"><b>' + esc(x.nickname) + '</b> · ' + esc(x.item_name) +
            '<small>' + nfmt(x.cost) + ' 积分 · ' + fmtTime(x.created_at) + '</small>' +
            (x.note ? '<small>' + esc(x.note) + '</small>' : '') + '</div>' +
            (x.status === 'pending'
              ? '<div class="sk-adm-act"><button onclick="SK.admMark(\'' + x.id + '\',\'done\')">完成</button><button onclick="SK.admMark(\'' + x.id + '\',\'rejected\')">驳回</button></div>'
              : '<div class="sk-adm-status">' + (x.status === 'done' ? '已完成' : '已驳回') + '</div>') +
          '</div>';
        });
        body.innerHTML = html;
      });
      return;
    }

    if (adminTab === 'cats') {
      window.adminRpc('cats_rpc', { p_action: 'pending' }).then(function (r) {
        var cats = (r && r.ok && r.rows) || [];
        var html = tabHtml + '<div class="sk-adm-sec">🐱 猫咪审核（' + cats.length + ' 待办）</div>';
        if (!cats.length) html += '<div class="sk-loading">没有待审核的猫</div>';
        cats.forEach(function (c) {
          html += '<div class="sk-adm-row">' +
            '<img src="' + c.image + '" class="sk-adm-cat adm-zoom" onclick="SK.admZoom(this.src)" title="点我放大">' +
            '<div class="sk-adm-info"><b>' + esc(c.name) + '</b><small>' + esc(c.owner_nick) + ' · ' + (c.kind === 'ai' ? '会动的' : c.kind === 'custom' ? '自定义' : c.kind === 'pixel' ? '像素' : '照片') + ' · ' + fmtTime(c.created_at) + '</small></div>' +
            '<div class="sk-adm-act">' +
              '<button onclick="SK.admCat(\'' + c.id + '\',1)">通过</button>' +
              '<button onclick="SK.admCat(\'' + c.id + '\',0)">驳回</button>' +
              (c.kind !== 'photo' && c.kind !== 'pixel' ? '<button class="sk-adm-ai" onclick="SK.admCatAi(\'' + c.id + '\')">上传AI图</button>' : '') +
            '</div>' +
          '</div>';
        });
        body.innerHTML = html;
      });
      return;
    }

    if (adminTab === 'plaza') {
      window.adminRpc('cats_rpc', { p_action: 'list_all' }).then(function (r) {
        var cats = (r && r.ok && r.rows) || [];
        var html = tabHtml + '<div class="sk-adm-sec">🦊 广场管理（' + cats.length + ' 只）</div>';
        if (!cats.length) html += '<div class="sk-loading">广场还没有猫</div>';
        cats.forEach(function (c) {
          html += '<div class="sk-adm-row">' +
            '<div class="sk-adm-info"><b>' + esc(c.name) + '</b><small>' + esc(c.owner_nick) + ' · ' + (c.kind === 'pixel' ? '像素' : c.kind === 'ai' ? '会动的' : c.kind === 'custom' ? '自定义' : '照片') + ' · ' + (c.status === 'approved' ? '已通过' : c.status === 'pending' ? '待审' : '已驳回') + '</small></div>' +
            '<div class="sk-adm-act adm-likes">' +
              '<input type="number" id="lk_' + c.id + '" value="' + c.likes + '" min="0">' +
              '<button onclick="SK.admPlazaSet(\'' + c.id + '\')">保存</button>' +
              '<button class="sk-adm-del" onclick="SK.admPlazaDel(\'' + c.id + '\')">删</button>' +
            '</div>' +
          '</div>';
        });
        body.innerHTML = html;
      });
      return;
    }

    if (adminTab === 'users') {
      window.adminRpc('players_admin', { p_action: 'list' }).then(function (r) {
        var users = (r && r.ok && r.rows) || [];
        var html = tabHtml + '<div class="sk-adm-sec">👥 用户管理（' + users.length + ' 人）</div>';
        if (!users.length) html += '<div class="sk-loading">还没有用户</div>';
        users.forEach(function (u) {
          html += '<div class="sk-adm-row adm-user-row">' +
            '<div class="sk-adm-info"><b>' + esc(u.nickname) + '</b><small>累计 ' + nfmt(u.total_points) + ' · 开箱 ' + u.total_opens + ' 次</small></div>' +
            '<div class="sk-adm-user-fields">' +
              '<label>积分<input type="number" id="up_' + u.id + '" value="' + u.points + '"></label>' +
              '<label>星钻<input type="number" id="ug_' + u.id + '" value="' + u.gems + '"></label>' +
              '<label>等级<input type="number" id="ul_' + u.id + '" value="' + u.level + '" min="1" max="99"></label>' +
              '<button onclick="SK.admUserSave(\'' + u.id + '\')">保存</button>' +
            '</div>' +
          '</div>';
        });
        body.innerHTML = html;
      });
      return;
    }
  }

  function admPlazaSet(id) {
    var likes = parseInt(($('lk_' + id) || {}).value, 10);
    if (isNaN(likes) || likes < 0) { toast('点赞数不合法'); return; }
    window.adminRpc('cats_rpc', { p_action: 'set', p_payload: { id: id, likes: likes } }).then(function (r) {
      if (r && r.ok) { toast('已保存'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }
  function admPlazaDel(id) {
    if (!confirm('把这只猫从广场删掉？（不可恢复）')) return;
    window.adminRpc('cats_rpc', { p_action: 'delete', p_payload: { id: id } }).then(function (r) {
      if (r && r.ok) { toast('已删除'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }
  function admUserSave(id) {
    var payload = { id: id };
    var pv = parseInt(($('up_' + id) || {}).value, 10);
    var gv = parseInt(($('ug_' + id) || {}).value, 10);
    var lv = parseInt(($('ul_' + id) || {}).value, 10);
    if (!isNaN(pv)) payload.points = pv;
    if (!isNaN(gv)) payload.gems = gv;
    if (!isNaN(lv)) payload.level = lv;
    window.adminRpc('players_admin', { p_action: 'update', p_payload: payload }).then(function (r) {
      if (r && r.ok) { toast('已保存'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }

  function fmtTime(t) {
    try { return new Date(t).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  /* 审核图放大查看（方便截图去 AI 生成） */
  function admZoom(src) {
    var ov = document.createElement('div');
    ov.className = 'adm-zoom-mask';
    ov.innerHTML = '<img src="' + src + '"><span>点任意处关闭</span>';
    ov.onclick = function () { ov.remove(); };
    document.body.appendChild(ov);
  }

  function admCat(id, ok) {
    window.adminRpc('cats_rpc', { p_action: 'review', p_payload: { id: id, ok: ok ? '1' : '0' } }).then(function (r) {
      if (r && r.ok) { toast(ok ? '已通过' : '已驳回'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }
  /* 绿幕抠图 + 统一 256px + 角落水印检测 */
  function chromaKeyGreen(dataUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var s0 = Math.min(img.naturalWidth, img.naturalHeight);
        var cv = document.createElement('canvas');
        cv.width = 256; cv.height = 256;
        var ctx = cv.getContext('2d');
        ctx.drawImage(img, (img.naturalWidth - s0) / 2, (img.naturalHeight - s0) / 2, s0, s0, 0, 0, 256, 256);
        var d = ctx.getImageData(0, 0, 256, 256);
        var px = d.data;
        for (var i = 0; i < px.length; i += 4) {
          var r = px[i], g = px[i + 1], b = px[i + 2];
          // 绿幕判定：绿色明显占优 → 透明
          if (g > 100 && g > r + 35 && g > b + 35) px[i + 3] = 0;
        }
        ctx.putImageData(d, 0, 0);
        // 水印检测：只看最角落 32px（猫本体在中间，角落应透明），有孤立内容就疑似「AI生成」字样
        var cornerWarn = false;
        var corners = [[0, 0], [224, 0], [0, 224], [224, 224]];
        for (var c = 0; c < 4; c++) {
          var dd = ctx.getImageData(corners[c][0], corners[c][1], 32, 32).data;
          var opaque = 0;
          for (var j = 3; j < dd.length; j += 4) if (dd[j] > 40) opaque++;
          if (opaque > 8) { cornerWarn = true; break; }
        }
        resolve({ url: cv.toDataURL('image/png'), watermark: cornerWarn });
      };
      img.onerror = function () { resolve({ url: dataUrl, watermark: false }); };
      img.src = dataUrl;
    });
  }

  function admCatAi(id) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.onchange = function () {
      setTimeout(function () { input.remove(); }, 30000);
      var files = Array.from(input.files || []).slice(0, 4);
      if (!files.length) return;
      toast('抠绿幕处理中…');
      Promise.all(files.map(function (f) {
        return window.MediaUtil.blobToDataUrl(f, { maxDim: 512, maxBytes: 300000 });
      })).then(function (urls) {
        return Promise.all(urls.map(chromaKeyGreen));
      }).then(function (results) {
        var hasWatermark = results.some(function (r) { return r.watermark; });
        var imgs = results.map(function (r) { return r.url; });
        // 先给管理员看处理效果再确认
        var ov = document.createElement('div');
        ov.className = 'adm-preview';
        ov.innerHTML = '<div class="adm-preview-box">' +
          '<b>抠图预览（棋盘格=透明）</b>' +
          '<div class="adm-preview-imgs">' + imgs.map(function (u) { return '<img src="' + u + '">'; }).join('') + '</div>' +
          (hasWatermark ? '<div class="adm-preview-warn">⚠️ 检测到角落有内容，可能有「AI生成」水印，请先裁掉水印再上传</div>' : '') +
          '<div class="adm-preview-btns">' +
          '<button id="admPrevOk">确认上传</button><button id="admPrevNo">取消</button>' +
          '</div></div>';
        document.body.appendChild(ov);
        ov.querySelector('#admPrevNo').onclick = function () { ov.remove(); };
        ov.querySelector('#admPrevOk').onclick = function () {
          if (hasWatermark) { toast('有水印风险，不能上传'); return; }
          ov.remove();
          window.adminRpc('cats_rpc', { p_action: 'fulfill', p_payload: { id: id, images: imgs, kind: 'custom' } }).then(function (r) {
            if (r && r.ok) { toast('已上传，形象就绪 ✅'); loadAdminLists(); }
            else toast('失败：' + ((r && r.error) || ''));
          });
        };
      });
    };
    input.click();
  }

  function admMark(id, status) {
    window.adminRpc('shuke_redeem_mark', { p_id: id, p_status: status }).then(function (r) {
      if (r && r.ok) { toast('已处理'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }
  function admPay(id, ok) {
    window.adminRpc('shuke_pay_confirm', { p_id: id, p_ok: !!ok }).then(function (r) {
      if (r && r.ok) { toast('已处理'); loadAdminLists(); }
      else toast('失败：' + ((r && r.error) || ''));
    });
  }

  /* ================= 渲染 ================= */
  /* 串门：别家猫偶尔来做客（每天最多一次） */
  function maybeVisit() {
    var t = todayStr();
    if (SAVE.visitDate === t) return;
    SAVE.visitDate = t;
    if (Math.random() > 0.35) return;
    catsRpc('visitors', {}).then(function (r) {
      var rows = ((r.ok && r.rows) || []).filter(function (c) { return (c.kind === 'pixel' || c.kind === 'custom') && c.owner_nick !== (SAVE.cloud.nick || SAVE.user.name); });
      if (!rows.length) return;
      var cat = rows[Math.floor(Math.random() * rows.length)];
      var roll = Math.random();
      if (roll < 0.4) {
        // 做好事
        SAVE.user.coins += 5;
        addPoints(2);
        scheduleSync(); renderHome();
        if (window.ShukePet) window.ShukePet.say(cat.name + ' 来串门啦！帮你捡了 5 个毛球 🧶', 5000);
      } else if (roll < 0.7) {
        // 捣蛋
        if (window.ShukePet) window.ShukePet.say(cat.name + ' 来捣蛋，把我的毛线球藏起来了！真是的…', 5000);
      } else {
        // 做朋友
        addPoints(3);
        scheduleSync(); renderHome();
        if (window.ShukePet) window.ShukePet.say(cat.name + ' 和我成了好朋友，我们都好开心喵～（+3 积分）', 5000);
      }
    });
  }

  function renderHome() {
    tickIdle(); resetDaily();
    $('skName').textContent = SAVE.user.name;
    $('skLevel').textContent = 'Lv.' + SAVE.user.level;
    $('skMood').textContent = MOODS[hashStr(todayStr()) % MOODS.length];
    $('skCoins').textContent = nfmt(SAVE.user.coins);
    $('skPoints').textContent = nfmt(SAVE.user.points);
    $('skEnergy').textContent = playsLeft();
    if ($('skGems')) $('skGems').textContent = nfmt(SAVE.user.gems || 0);

    var need = expNeed(SAVE.user.level);
    $('skExpBar').style.width = clamp(SAVE.user.exp / need * 100, 0, 100) + '%';
    $('skExpText').textContent = SAVE.user.exp + '/' + need;
    $('skStreak').textContent = '🔥 连签 ' + (SAVE.checkin.streak || 0) + ' 天 · 产出 +' + Math.round(streakBonus() * 100) + '%';

    var skin = curSkin();
    $('skLogo').textContent = skin.emoji;
    if ($('skPetLeft')) startHeroAnim();

    $('skPetLeft').textContent = Math.max(0, CONFIG.petDailyLimit - SAVE.pet.count) + '/' + CONFIG.petDailyLimit;
    $('skFoodLeft').textContent = SAVE.user.food + ' 粮';

    var pend = Math.floor(SAVE.idle.pending);
    $('skIdleAmount').textContent = nfmt(pend);
    $('skIdleCap').textContent = nfmt(idleCap());
    $('skIdleRate').textContent = '+' + idleRate().toFixed(1) + '/时';
    $('skIdleBar').style.width = clamp(SAVE.idle.pending / idleCap() * 100, 0, 100) + '%';
    $('skIdleBtn').disabled = pend < 1;

    $('skCheckinHint').textContent = canCheckin() ? '今天还没签' : ('已签 · 连 ' + SAVE.checkin.streak + ' 天');
    var doneCount = TASKS.filter(function (t) { return SAVE.tasks.claimed[t.id]; }).length;
    $('skTaskHint').textContent = doneCount + '/3 已领';
    $('skRankHint').textContent = myRank ? ('我的名次 #' + myRank) : '登录后上榜';

  }

  function renderGacha() {
    var col = collectionPct();
    $('skGachaCost').textContent = CONFIG.gachaCost;
    $('skGacha10').textContent = CONFIG.gacha10Cost;
    $('skPity').textContent = Math.max(0, CONFIG.pity - SAVE.gacha.pity);
    $('skPityBar').style.width = (SAVE.gacha.pity / CONFIG.pity * 100) + '%';
    $('skOpened').textContent = SAVE.gacha.opened;
    $('skColPct').textContent = col + '%';
    $('skDraw1').disabled = SAVE.user.coins < CONFIG.gachaCost;
    $('skDraw10').disabled = SAVE.user.coins < CONFIG.gacha10Cost;
    if ($('skGemsMini')) $('skGemsMini').textContent = nfmt(SAVE.user.gems || 0);
  }

  function collectionPct() {
    var all = SKINS.filter(function (s) { return s.need > 0; }).length + ITEMS.length + EMOJIS.length;
    var got = SAVE.shuke.owned.filter(function (id) { return id.indexOf('s_') === 0 && id !== 's_01'; }).length;
    ITEMS.concat(EMOJIS).forEach(function (x) { if ((SAVE.shuke.shards[x.id] || 0) >= x.need) got++; });
    return Math.round(got / all * 100);
  }

  function renderCollection() {
    var html = SKINS.map(function (s) {
      var owned = isOwned(s), cur = SAVE.shuke.skin === s.id, shard = SAVE.shuke.shards[s.id] || 0;
      var r = RARITY[s.rarity];
      var btn;
      if (s.need === 0) btn = '<button class="sk-skin-btn' + (cur ? ' cur' : '') + '" onclick="SK.equip(\'' + s.id + '\')">' + (cur ? '使用中' : '换上') + '</button>';
      else if (!owned) btn = '<button class="sk-skin-btn' + (canCraft(s) ? ' ready' : '') + '" ' + (canCraft(s) ? '' : 'disabled') + ' onclick="SK.craft(\'' + s.id + '\')">' + (canCraft(s) ? '合成' : (shard + '/' + s.need)) + '</button>';
      else btn = '<button class="sk-skin-btn' + (cur ? ' cur' : '') + '" onclick="SK.equip(\'' + s.id + '\')">' + (cur ? '使用中' : '换上') + '</button>';
      var assetUrl = window.ShukeAssets && ShukeAssets.get('skin_' + s.id);
      var thumb = assetUrl
        ? '<img class="sk-skin-img" src="' + assetUrl + '" style="' + (owned ? '' : 'filter:grayscale(1) brightness(.55);') + '">'
        : '<span style="font-size:40px;filter:' + (owned ? 'none' : 'grayscale(1) brightness(.55)') + '">' + s.emoji + '</span>';
      return '<div class="sk-skin' + (owned ? ' owned' : '') + (cur ? ' equipped' : '') + '" style="--r:' + r.color + ';--g:' + r.glow + '">' +
        '<div class="sk-skin-ico">' + thumb + '</div>' +
        '<div class="sk-skin-name">' + s.name + '</div>' +
        '<div class="sk-skin-rar">' + r.label + '</div>' +
        '<div class="sk-skin-bonus">' + (s.bonus > 0 ? '产出 +' + Math.round(s.bonus * 100) + '%' : '&nbsp;') + '</div>' +
        '<div class="sk-skin-desc">' + s.desc + '</div>' +
        btn + '</div>';
    }).join('');
    $('skSkins').innerHTML = html;
    $('skSkinCount').textContent = SAVE.shuke.owned.length + '/' + SKINS.length;

    $('skItems').innerHTML = ITEMS.concat(EMOJIS).map(function (x) {
      var cnt = SAVE.shuke.shards[x.id] || 0;
      var got = cnt >= x.need;
      return '<div class="sk-item">' +
        '<div class="sk-item-ico" style="--grey:' + (got ? 0 : 1) + ';--op:' + (got ? 1 : .6) + '">' + x.emoji + '</div>' +
        '<div class="sk-item-name">' + x.name + '</div>' +
        '<div class="sk-item-cnt">' + cnt + '/' + x.need + '</div></div>';
    }).join('');
  }

  function renderRank() {
    $('skMyRank').textContent = myRank ? ('#' + myRank) : '—';
    $('skMyPts').textContent = nfmt(SAVE.user.totalPoints || SAVE.user.points);
    $('skTotalPlayers').textContent = nfmt(serverTotal);
  }

  function renderMe() {
    loadMyCats();
    $('skMeName').textContent = SAVE.cloud.nick || (SAVE.user.name + '（本地）');
    $('skMeLevel').textContent = 'Lv.' + SAVE.user.level;
    $('skMePoints').textContent = nfmt(SAVE.user.points);
    if ($('skMeGems')) $('skMeGems').textContent = nfmt(SAVE.user.gems || 0);
    $('skMeCombo').textContent = SAVE.play.bestCombo || 0;
    $('skMeOpens').textContent = SAVE.gacha.opened || 0;
    $('skMeOutBtn').style.display = token ? '' : 'none';
    $('skMeAuthBtn').style.display = token ? 'none' : '';
    $('skBest').textContent = SAVE.play.best || 0;
    $('skBestCombo').textContent = SAVE.play.bestCombo || 0;
  }

  function renderAcct() {
    var box = $('skAcct');
    if (!box) return;
    if (token && SAVE.cloud.nick) {
      box.classList.add('on');
      $('skAcctTxt').textContent = '☁️ ' + SAVE.cloud.nick + (myRank ? ' · 全服第 ' + myRank + ' 名' : ' · 已登录');
      $('skAcctBtn').textContent = '退出';
      $('skAcctBtn').className = 'sk-acct-btn ghost';
      $('skAcctBtn').onclick = function () { SK.logout(); };
    } else {
      box.classList.remove('on');
      $('skAcctTxt').textContent = '本地模式 · 登录后可上排行榜';
      $('skAcctBtn').textContent = '登录 / 注册';
      $('skAcctBtn').className = 'sk-acct-btn';
      $('skAcctBtn').onclick = function () { SK.openAuth(); };
    }
  }

  function renderAll() {
    renderHome(); renderGacha(); renderCollection(); renderRank(); renderMe(); renderAcct();
  }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  /* ================= 弹层内容 ================= */
  function openSheet(title, bodyHtml) {
    $('skSheetTitle').textContent = title;
    $('skSheetBody').innerHTML = bodyHtml;
    $('skSheetModal').classList.add('show');
  }
  function closeSheet() { $('skSheetModal').classList.remove('show'); }

  function openCheckin() {
    var d = new Date();
    var y = d.getFullYear(), m = d.getMonth();
    var total = new Date(y, m + 1, 0).getDate();
    var grid = '';
    for (var i = 1; i <= total; i++) {
      var key = y + '-' + pad(m + 1) + '-' + pad(i);
      var done = SAVE.checkin.days[key];
      var isToday = i === d.getDate();
      grid += '<div class="sk-day' + (done ? ' done' : '') + (isToday ? ' today' : '') + '">' + i + '</div>';
    }
    // 预览按「真实连签」推算，与实际发放保持一致
    var yd = new Date(Date.now() - 86400000);
    var yKey = yd.getFullYear() + '-' + pad(yd.getMonth() + 1) + '-' + pad(yd.getDate());
    var nextStreak = (SAVE.checkin.last === yKey) ? (SAVE.checkin.streak || 0) + 1 : 1;
    var coins = 30 + Math.min(nextStreak, 10) * 10;
    var pts = 10 + Math.min(nextStreak, 10) * 2;
    var seedPrev = checkinSeeds(nextStreak);
    openSheet('📅 每日签到',
      '<div class="sk-reward-row">' +
        '<div class="sk-reward"><b>+' + coins + '</b><small>猫毛球</small></div>' +
        '<div class="sk-reward"><b>+' + pts + '</b><small>积分</small></div>' +
        '<div class="sk-reward"><b>+1</b><small>猫粮</small></div>' +
        '<div class="sk-reward"><b style="font-size:12px">' + seedMini(seedPrev) + '</b><small>种子</small></div>' +
      '</div>' +
      '<div class="sk-checkin-grid">' + grid + '</div>' +
      '<button class="sk-btn primary" style="width:100%" ' + (canCheckin() ? '' : 'disabled') + ' onclick="SK.checkin()">' +
        (canCheckin() ? '签 · 连签第 ' + nextStreak + ' 天' : '今日已签到 ✅') + '</button>' +
      '<p style="font-size:11px;color:var(--ts);text-align:center;margin-top:10px;line-height:1.7">连签 +10% 产出；连签满 3 天起多送 🌿×1，每满 7 天再送 🎃×1；断签从 1 重来</p>');
  }

  function renderTasks() {
    var html = TASKS.map(function (t) {
      var cur = Math.min(SAVE.tasks.progress[t.id] || 0, t.need);
      var done = taskDone(t), claimed = SAVE.tasks.claimed[t.id];
      return '<div class="sk-task">' +
        '<div class="sk-shop-ico">' + t.icon + '</div>' +
        '<div class="sk-task-info">' +
          '<div class="sk-task-name">' + t.name + '</div>' +
          '<div class="sk-task-prog">' + cur + '/' + t.need + ' · +' + t.coins + '🧶 +' + t.pts + '⭐</div>' +
          '<div class="sk-task-bar"><div style="width:' + (cur / t.need * 100) + '%"></div></div>' +
        '</div>' +
        '<button class="sk-task-btn" ' + (done && !claimed ? '' : 'disabled') + ' onclick="SK.claimTask(\'' + t.id + '\')">' +
          (claimed ? '已领' : done ? '领取' : '进行中') + '</button>' +
      '</div>';
    }).join('');
    $('skSheetBody').innerHTML = html +
      '<p style="font-size:11px;color:var(--ts);text-align:center;margin-top:8px">每天 0 点重置，3 个全领 = 75🧶 + 30⭐</p>';
  }

  function openTasks() { resetDaily(); openSheet('✅ 今日任务', '<div id="skTaskList"></div>'); renderTasks(); }

  function renderShop() {
    var html = shopList.map(function (g) {
      var got = g.once && SAVE.exchanged[g.id];
      var enough = SAVE.user.points >= g.cost;
      return '<div class="sk-shop-item">' +
        '<div class="sk-shop-ico">' + g.icon + '</div>' +
        '<div class="sk-shop-info"><div class="sk-shop-name">' + g.name + '</div>' +
          '<div class="sk-shop-cost">' + nfmt(g.cost) + ' 积分 · ' + g.detail + '</div></div>' +
        '<button class="sk-shop-btn" data-redeem="' + g.id + '" ' + (got || !enough ? 'disabled' : '') + ' onclick="SK.buy(\'' + g.id + '\')">' +
          (got ? '已兑换' : enough ? '兑换' : '积分不足') + '</button>' +
      '</div>';
    }).join('');
    $('skSheetBody').innerHTML = html +
      '<p style="font-size:11px;color:var(--ts);text-align:center;margin-top:8px">我的积分：<b style="color:var(--gold)">' + nfmt(SAVE.user.points) + '</b> · 兑换记录小光能在后台看到</p>';
  }

  function openShop() { openSheet('🎁 积分商店', '<div class="sk-loading">加载中…</div>'); loadShop(); renderShop(); }

  /* ================= 抓毛线（Canvas 小游戏） ================= */
  var G = {
    running: false, raf: 0, ctx: null, canvas: null, dpr: 1,
    t: 0, score: 0, combo: 0, mult: 1, maxCombo: 0,
    catX: 0.5, items: [], spawnAcc: 0, last: 0, catchFx: [], particles: []
  };

  function fitGame() {
    var cv = $('skGame');
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    if (rect.width < 10) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(rect.width * dpr);
    cv.height = Math.round(rect.height * dpr);
    G.canvas = cv;
    G.ctx = cv.getContext('2d');
    G.dpr = dpr;
  }

  function startGame() {
    resetDaily();
    if (SAVE.play.games >= CONFIG.playDailyMax) { toast('今天玩够 3 局啦，明天再来陪我玩吧'); return; }
    scheduleSync();

    if (!G.canvas) fitGame();
    G.running = true;
    G.t = CONFIG.playSeconds;
    G.score = 0; G.combo = 0; G.mult = 1; G.maxCombo = 0;
    G.items = []; G.spawnAcc = 0; G.catchFx = []; G.particles = [];
    G.catX = 0.5;
    G.last = performance.now();

    $('skStageOverlay').classList.add('hide');
    $('skHud').classList.add('show');
    $('skScore').textContent = '0';
    $('skTimeLeft').textContent = CONFIG.playSeconds;
    $('skCombo').classList.remove('on');
    if (G.raf) cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    G.running = false;
    if (G.raf) cancelAnimationFrame(G.raf);
    $('skHud').classList.remove('show');
    var coins = Math.round(G.score * 3 * (1 + streakBonus() * 0.5));
    var pts = Math.max(1, Math.round(G.score / 20));
    SAVE.user.coins += coins;
    addPoints(pts);
    SAVE.play.games++;
    SAVE.play.best = Math.max(SAVE.play.best || 0, G.score);
    SAVE.play.bestCombo = Math.max(SAVE.play.bestCombo || 0, G.maxCombo || 0);
    SAVE.tasks.progress.play = (SAVE.tasks.progress.play || 0) + 1;
    addExp(10 + Math.round(G.score / 10));
    scheduleSync();

    $('skStageOverlay').classList.remove('hide');
    $('skStageOverlay').innerHTML =
      '<div class="sk-stage-ico">' + (G.score > 60 ? '🎉' : G.score > 30 ? '✨' : '🐾') + '</div>' +
      '<div class="sk-stage-title">本局 ' + G.score + ' 分</div>' +
      '<div class="sk-stage-desc">获得 <b>' + coins + ' 🧶</b> 和 <b>' + pts + ' ⭐</b><br>最高连击 ' + (G.maxCombo || 0) + '</div>' +
      '<button class="sk-btn primary" id="skStartBtn" onclick="SK.startGame()">再来一局</button>' +
      '<div class="sk-stage-tip">今天还能玩 ' + playsLeft() + ' 局 · 每天 3 局</div>';
    if (window.ShukePet) window.ShukePet.gameNotify('game', { score: G.score });
    if (window.SKFX && G.score > 0) SKFX.confetti(null, null, { count: 50, spread: 0.7 });
    renderAll();
    if (myRank) pushSave();
    loadLeaderboard();
  }

  function spawnItem() {
    var r = Math.random();
    var type = 'yarn', pts = 1;
    if (r < 0.12) { type = 'bomb'; pts = 0; }
    else if (r < 0.42) { type = 'fish'; pts = 3; }
    else if (r < 0.48) { type = 'star'; pts = 6; }
    G.items.push({
      x: 0.1 + Math.random() * 0.8,
      y: -0.06,
      vy: 0.42 + Math.random() * 0.22 + (1 - G.t / CONFIG.playSeconds) * 0.25,
      type: type, pts: pts, rot: Math.random() * 6.28
    });
  }

  function spawnCatchParticles(x, y, color) {
    for (var i = 0; i < 8; i++) {
      var ang = Math.random() * 6.28;
      var sp = 60 + Math.random() * 120;
      G.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 40,
        life: 0.45 + Math.random() * 0.25,
        color: color
      });
    }
  }

  function gameLoop(now) {
    if (!G.running) return;
    var dt = Math.min((now - G.last) / 1000, 0.05);
    G.last = now;
    G.t -= dt;

    var W = G.canvas.width, H = G.canvas.height;
    var ctx = G.ctx;
    ctx.clearRect(0, 0, W, H);

    if (!G.grad || G.gradH !== H) {
      G.grad = ctx.createLinearGradient(0, 0, 0, H);
      G.grad.addColorStop(0, 'rgba(155,107,255,.18)');
      G.grad.addColorStop(0.6, 'rgba(20,8,40,0)');
      G.grad.addColorStop(1, 'rgba(255,107,157,.16)');
      G.gradH = H;
    }
    ctx.fillStyle = G.grad;
    ctx.fillRect(0, 0, W, H);

    G.spawnAcc += dt;
    var interval = 0.62 - Math.min(0.3, (CONFIG.playSeconds - G.t) * 0.008);
    if (G.spawnAcc >= interval) { G.spawnAcc = 0; spawnItem(); }

    var catY = H - 90 * G.dpr;
    var catX = G.catX * W;
    var basketW = 92 * G.dpr;
    var skin = curSkin();
    if (typeof G.lastCatX !== 'number') G.lastCatX = G.catX;
    G.lastCatX = G.catX;

    for (var i = G.items.length - 1; i >= 0; i--) {
      var it = G.items[i];
      it.y += it.vy * dt;
      it.rot += dt * 1.6;
      var x = it.x * W, y = it.y * H;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(it.rot) * 0.25);
      ctx.font = (34 * G.dpr) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var glyph = it.type === 'bomb' ? '💣' : it.type === 'fish' ? '🐟' : it.type === 'star' ? '⭐' : '🧶';
      ctx.fillText(glyph, 0, 0);
      ctx.restore();

      if (y > catY - 20 * G.dpr && y < catY + 50 * G.dpr && Math.abs(x - catX) < basketW / 2) {
        G.items.splice(i, 1);
        var rect = G.canvas.getBoundingClientRect();
        var cx = rect.left + it.x * rect.width;
        var cy = rect.top + it.y * rect.height;
        if (it.type === 'bomb') {
          G.combo = 0; G.mult = 1;
          G.score = Math.max(0, G.score - 5);
          G.catchFx.push({ x: x, y: y, life: 0.5, text: '-5 💥', color: '#FF5C7A' });
          if (window.SKFX) { SKFX.shake(5, 220); SKFX.flash('rgba(255,92,122,.25)', 180); }
        } else {
          G.combo++;
          G.maxCombo = Math.max(G.maxCombo || 0, G.combo);
          G.mult = Math.min(5, 1 + Math.floor(G.combo / 5));
          G.score += it.pts * G.mult;
          G.catchFx.push({ x: x, y: y, life: 0.5, text: '+' + (it.pts * G.mult), color: '#FFC24B' });
          spawnCatchParticles(x, y, it.type === 'star' ? '#FFC24B' : it.type === 'fish' ? '#4DE3FF' : '#9B6BFF');
          if (window.SKFX && G.combo % 5 === 0) SKFX.confetti(cx, cy, { count: 24, spread: 0.5 });
        }
        $('skScore').textContent = G.score;
        $('skCombo').textContent = 'x' + G.mult + (G.combo > 1 ? ' · ' + G.combo + ' 连' : '');
        $('skCombo').classList.toggle('on', G.combo > 1);
        continue;
      }
      if (it.y > 1.1) G.items.splice(i, 1);
    }

    drawNeko(ctx, catX, catY, 84 * G.dpr, null, skin);

    // 接住粒子
    for (var pi = G.particles.length - 1; pi >= 0; pi--) {
      var pt = G.particles[pi];
      pt.life -= dt;
      if (pt.life <= 0) { G.particles.splice(pi, 1); continue; }
      pt.vy += 220 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3 * G.dpr, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }

    for (var j = G.catchFx.length - 1; j >= 0; j--) {
      var fx = G.catchFx[j];
      fx.life -= dt;
      if (fx.life <= 0) { G.catchFx.splice(j, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, fx.life * 2);
      ctx.fillStyle = fx.color;
      ctx.font = 'bold ' + (18 * G.dpr) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - (0.5 - fx.life) * 60);
      ctx.restore();
    }

    $('skTimeLeft').textContent = Math.max(0, Math.ceil(G.t));
    if (G.t <= 0) { endGame(); return; }
    G.raf = requestAnimationFrame(gameLoop);
  }

  function bindGameInput() {
    var cv = $('skGame');
    if (!cv) return;
    function move(e) {
      var rect = cv.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      G.catX = clamp(cx / rect.width, 0.06, 0.94);
    }
    cv.addEventListener('pointermove', move, { passive: true });
    cv.addEventListener('pointerdown', move, { passive: true });
    cv.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('resize', function () { if (!G.running) fitGame(); });
  }

  /* ================= 导航 ================= */
  function switchPage(page) {
    currentPage = page;
    document.querySelectorAll('.sk-page').forEach(function (p) { p.classList.remove('active'); });
    var el = $('sk-page-' + page);
    if (el) el.classList.add('active');
    document.querySelectorAll('.sk-tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.page === page);
    });
    if (page === 'home') { renderHome(); maybeVisit(); }
    if (page === 'gacha') renderGacha();
    if (page === 'collection') renderCollection();
    if (page === 'rank') { renderRank(); loadLeaderboard(); }
    if (page === 'me') renderMe();
    if (page === 'farm') renderFarm();
    if (page === 'plaza') loadPlaza();
    if (page === 'play') {
      setTimeout(fitGame, 30);
      if (!G.running) fitGame();
      var eb = $('skEnergyBig'); if (eb) eb.textContent = playsLeft();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ================= 账号 ================= */
  function openAuth() {
    setAuthMode('login');
    $('skAuthNick').value = SAVE.cloud.nick || '';
    $('skAuthPass').value = '';
    $('skAuthErr').textContent = '';
    $('skAuthModal').classList.add('show');
  }
  function closeAuth() {
    $('skAuthModal').classList.remove('show');
    if (!token) toast('可以先随便玩，登录后存档才会上云');
  }
  function setAuthMode(mode) {
    authMode = mode;
    $('skTabLogin').classList.toggle('active', mode === 'login');
    $('skTabReg').classList.toggle('active', mode === 'register');
    $('skAuthTitle').textContent = mode === 'login' ? '欢迎回来' : '取个名字吧';
    $('skAuthSub').textContent = mode === 'login' ? '登录后存档上云、能上排行榜' : '注册后存档跟着账号走，换设备不丢';
    $('skAuthSubmit').textContent = mode === 'login' ? '登录' : '注册并开始';
  }

  function submitAuth() {
    var nick = $('skAuthNick').value.trim();
    var pass = $('skAuthPass').value;
    var err = $('skAuthErr');
    err.textContent = '';
    if (nick.length < 2) { err.textContent = '昵称至少 2 个字'; return; }
    if (pass.length < 4) { err.textContent = '密码至少 4 位'; return; }
    if (!window.sb) { err.textContent = '还没连上云端，稍后再试'; return; }
    var btn = $('skAuthSubmit');
    btn.disabled = true; btn.textContent = '处理中…';

    var fn = authMode === 'login' ? 'shuke_login' : 'shuke_register';
    window.sb.rpc(fn, { p_nick: nick, p_pass: pass }).then(function (r) {
      btn.disabled = false;
      var d = r && r.data;
      if (r && r.error) { err.textContent = r.error.message || '请求失败'; btn.textContent = authMode === 'login' ? '登录' : '注册并开始'; return; }
      if (!d || !d.ok) { err.textContent = (d && d.error) || '失败，稍后再试'; btn.textContent = authMode === 'login' ? '登录' : '注册并开始'; return; }
      token = d.token;
      try { localStorage.setItem(TOKEN_KEY, token); } catch (e) {}
      SAVE.cloud.nick = d.player.nickname;
      SAVE.user.name = d.player.nickname;
      if (typeof d.player.gems === 'number') SAVE.user.gems = d.player.gems;
      if (authMode === 'login' && d.save && Object.keys(d.save).length) {
        var remote = merge(defaultSave(), d.save);
        if ((remote.gacha.opened || 0) > 0 || (remote.user.level || 1) > 1) {
          SAVE = remote;
          SAVE.user.name = d.player.nickname;
        }
      }
      closeAuth();
      renderAll();
      pushSave();
      loadLeaderboard();
      toast(authMode === 'login' ? '登录成功，存档已同步 ☁️' : '注册成功，开始养舒克吧 🐈');
    }).catch(function (e) {
      btn.disabled = false;
      btn.textContent = authMode === 'login' ? '登录' : '注册并开始';
      err.textContent = (e && e.message) || '网络错误';
    });
  }

  function logout(silent) {
    token = '';
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    SAVE.cloud.nick = '';
    myRank = null;
    saveLocal(SAVE);
    renderAcct(); renderMe();
    if (!silent) toast('已退出登录，存档还在本机');
  }

  /* ================= 改名 ================= */
  function currentNick() { return (token && SAVE.cloud.nick) ? SAVE.cloud.nick : SAVE.user.name; }

  function openRename() {
    var cur = currentNick() || '';
    $('skRenameInput').value = (cur === '小粉丝' || cur === '本地玩家') ? '' : cur;
    $('skRenameErr').textContent = '';
    $('skRenameSub').textContent = token
      ? '改名会同步到云端排行榜'
      : '只改这台设备上的名字';
    $('skRenameBtn').disabled = false;
    $('skRenameBtn').textContent = '保存';
    $('skRenameModal').classList.add('show');
    setTimeout(function () { try { $('skRenameInput').focus(); } catch (e) {} }, 60);
  }

  function closeRename() { $('skRenameModal').classList.remove('show'); }

  function submitRename() {
    var err = $('skRenameErr'), btn = $('skRenameBtn');
    var nick = ($('skRenameInput').value || '').replace(/\s+/g, ' ').trim();
    if (nick.length < 2 || nick.length > 12) { err.textContent = '昵称要 2~12 个字'; return; }
    if (nick === currentNick()) { err.textContent = '和现在的名字一样哦'; return; }

    // 本地模式：直接改本机存档
    if (!token) {
      SAVE.user.name = nick;
      saveLocal(SAVE);
      closeRename(); renderHome(); renderMe();
      toast('名字改好啦：' + nick);
      return;
    }

    if (!window.sb) { err.textContent = '还没连上云端，稍后再试'; return; }
    err.textContent = '';
    btn.disabled = true; btn.textContent = '保存中…';
    window.sb.rpc('shuke_rename', { p_token: token, p_nick: nick }).then(function (r) {
      btn.disabled = false; btn.textContent = '保存';
      var d = r && r.data;
      if (!d || !d.ok) { err.textContent = (d && d.error) || '改名失败，稍后再试'; return; }
      SAVE.user.name = d.nickname;
      SAVE.cloud.nick = d.nickname;
      saveLocal(SAVE);
      closeRename();
      renderAll();
      loadMyCats();
      loadLeaderboard();
      toast('名字改好啦：' + d.nickname);
    }).catch(function (e) {
      btn.disabled = false; btn.textContent = '保存';
      err.textContent = (e && e.message) || '网络不太顺，稍后再试';
    });
  }


  /* ================= 菜园（demo，本机存档） ================= */
  var CROPS = {
    mint:    { name: '猫薄荷', icon: '🌿', hours: 8,  coins: [80, 120],  pts: 0,  dew: 0 },
    carrot:  { name: '小萝卜', icon: '🥕', hours: 24, coins: [200, 300], pts: 8,  dew: 0 },
    pumpkin: { name: '金南瓜', icon: '🎃', hours: 48, coins: [300, 500], pts: 15, dew: 2 }
  };
  var PLOT_UNLOCK = [0, 3, 10, 25];
  var WATER_INTERVAL = 4 * 3600000;
  var WILT_AFTER = 12 * 3600000;
  var WATER_BOOST = 3600000;

  function farm() { SAVE.farm = SAVE.farm || { plots: [null, null, null, null], seeds: { mint: 3, carrot: 1, pumpkin: 0 }, dew: 0 }; return SAVE.farm; }

  /* ---------- 种子产出（签到 / 开箱共用） ---------- */
  var SEED_META = {
    mint:    { name: '猫薄荷种子', icon: '🌿' },
    carrot:  { name: '小萝卜种子', icon: '🥕' },
    pumpkin: { name: '金南瓜种子', icon: '🎃' }
  };

  function addSeed(id, n) {
    var f = farm();
    f.seeds[id] = (f.seeds[id] || 0) + (n || 1);
    return f.seeds[id];
  }

  /** { mint:2, carrot:1 } → "🌿×2 🥕×1"，用于提示文案 */
  function seedText(map) {
    return Object.keys(map).filter(function (k) { return map[k] > 0; })
      .map(function (k) { return SEED_META[k].icon + '×' + map[k]; }).join(' ');
  }

  /** 紧凑写法 "🌿2 🥕1"，用于窄格子 */
  function seedMini(map) {
    return Object.keys(map).filter(function (k) { return map[k] > 0; })
      .map(function (k) { return SEED_META[k].icon + map[k]; }).join(' ');
  }

  /** 签到种子规则：基础 🌿×2 🥕×1；连签满 3 天起 +🌿×1；每满 7 天 +🎃×1 */
  function checkinSeeds(streak) {
    var s = streak || 1;
    var out = { mint: 1, carrot: 1 };
    if (s >= 3) out.mint += 1;
    if (s % 7 === 0) out.pumpkin = 1;
    return out;
  }

  function grantSeeds(map) {
    Object.keys(map).forEach(function (k) { if (map[k] > 0) addSeed(k, map[k]); });
  }

  /** 开箱种子：🌿60% / 🥕30% / 🎃10% */
  function rollSeedDrop(minQty, maxQty) {
    var r = Math.random();
    var id = r < 0.6 ? 'mint' : (r < 0.9 ? 'carrot' : 'pumpkin');
    var qty = minQty + Math.floor(Math.random() * (maxQty - minQty + 1));
    return { type: 'seeds', crop: id, emoji: SEED_META[id].icon, name: SEED_META[id].name, qty: qty, rarity: 'normal' };
  }

  function plotInfo(i) {
    var p = farm().plots[i];
    if (!p) return { state: 'empty' };
    var c = CROPS[p.crop];
    var now = Date.now();
    var elapsed = now - p.plantedAt + (p.wateredCount || 0) * WATER_BOOST;
    var need = c.hours * 3600000;
    var progress = Math.min(1, elapsed / need);
    var ready = progress >= 1;
    var wilted = !ready && (now - p.waterAt) > WILT_AFTER;
    var canWater = !ready && (now - p.waterAt) > WATER_INTERVAL;
    var remain = Math.max(0, need - elapsed);
    return { state: ready ? 'ready' : wilted ? 'wilt' : 'grow', progress: progress, canWater: canWater, remain: remain, crop: c };
  }

  function fmtRemain(ms) {
    var h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h > 0 ? h + '小时' + (m ? m + '分' : '') : m + '分钟';
  }

  /* 别家像素猫来访：捣蛋 or 帮忙（每 2 小时最多一次） */
  function maybeFarmVisitor() {
    var f = farm();
    if (f.visitor) return;
    if (Date.now() - (f.visitorTs || 0) < 2 * 3600000) return;
    if (Math.random() > 0.5) return;
    var growing = f.plots.map(function (p, i) { return i; }).filter(function (i) {
      return f.plots[i] && plotInfo(i).state === 'grow';
    });
    if (!growing.length) return;
    catsRpc('visitors', {}).then(function (r) {
      var rows = ((r.ok && r.rows) || []).filter(function (c) {
        return (c.kind === 'pixel' || c.kind === 'custom') && c.owner_nick !== (SAVE.cloud.nick || SAVE.user.name);
      });
      if (!rows.length) return;
      var cat = rows[Math.floor(Math.random() * rows.length)];
      var type = Math.random() < 0.45 ? 'prank' : 'help';
      var plotIdx = growing[Math.floor(Math.random() * growing.length)];
      var p = f.plots[plotIdx];
      f.visitor = { name: cat.name, image: cat.image, type: type, plotIdx: plotIdx };
      f.visitorTs = Date.now();
      if (type === 'prank') {
        // 捣乱：这块地进度倒退 25%
        p.plantedAt += Math.round(CROPS[p.crop].hours * 3600000 * 0.25);
      } else {
        // 帮忙：直接加 4 小时进度
        p.wateredCount = (p.wateredCount || 0) + 4;
      }
      scheduleSync();
      renderFarm();
      toast((type === 'prank' ? '😼 ' : '🐾 ') + cat.name + ' 溜进了你的菜园…');
    });
  }

  function catchFarmVisitor() {
    var f = farm();
    var v = f.visitor;
    if (!v) return;
    f.visitor = null;
    if (v.type === 'prank') {
      SAVE.user.coins += 20;
      toast('抓到 ' + v.name + ' 啦！"哎呀，被抓包了！" 赔你 20 🧶');
      if (window.ShukePet) window.ShukePet.say('抓到捣蛋鬼了！是 ' + v.name + '！', 4000);
    } else {
      SAVE.user.coins += 5;
      toast(v.name + '："嘿嘿，我帮你浇水啦！"（+5 🧶 谢礼）');
    }
    scheduleSync();
    renderFarm();
  }

  function renderFarm() {
    var f = farm();
    $('farmDew').textContent = f.dew;
    var cat = approvedCat();
    var cw = $('farmCatRow');
    if (cw) {
      if (cat) {
        var used = f.catWaterDate === todayStr();
        cw.innerHTML = '<button class="farm-cathelp" onclick="SK.farmCatWater()"' + (used ? ' disabled' : '') + '>🐱 ' + esc(cat.name) + ' 帮浇（直接跳 4 小时）' + (used ? ' · 今日已用' : '') + '</button>';
      } else {
        cw.innerHTML = '<div class="farm-cathelp-off">上传你家猫并通过审核后，它可以帮你浇水加速</div>';
      }
    }
    var seedHtml = Object.keys(CROPS).map(function (id) {
      var c = CROPS[id], n = f.seeds[id] || 0;
      return '<span class="farm-seed' + (n ? '' : ' off') + '">' + c.icon + ' ' + c.name + ' ×' + n + '</span>';
    }).join('');
    // 种子合成：3 低级 → 1 高级
    var synth = '';
    if ((f.seeds.mint || 0) >= 3) synth += '<button class="farm-synth" onclick="SK.farmSynth(\'mint\')">🌿×3 → 🥕×1</button>';
    if ((f.seeds.carrot || 0) >= 3) synth += '<button class="farm-synth" onclick="SK.farmSynth(\'carrot\')">🥕×3 → 🎃×1</button>';
    $('farmSeeds').innerHTML = seedHtml + (synth ? '<div class="farm-synth-row">' + synth + '</div>' : '');
    var lv = SAVE.user.level;
    var grid = '';
    for (var i = 0; i < 4; i++) {
      var need = PLOT_UNLOCK[i];
      if (lv < need) {
        grid += '<div class="farm-plot locked">🔒<small>Lv.' + need + ' 解锁</small></div>';
        continue;
      }
      var pi = plotInfo(i);
      // 访客覆盖层：捣蛋/帮忙的像素猫趴在这块地上
      var visitorHtml = '';
      if (f.visitor && f.visitor.plotIdx === i) {
        visitorHtml = '<div class="farm-visitor" onclick="event.stopPropagation();SK.catchFarmVisitor()">' +
          '<img src="' + f.visitor.image + '">' +
          '<span>' + (f.visitor.type === 'prank' ? '😼 捣乱中！点我抓包' : '💧 帮忙中！点我道谢') + '</span>' +
        '</div>';
      }
      if (pi.state === 'empty') {
        grid += '<div class="farm-plot empty" onclick="SK.farmPlant(' + i + ')">＋<small>播种</small>' + visitorHtml + '</div>';
      } else if (pi.state === 'ready') {
        grid += '<div class="farm-plot ready" onclick="SK.farmHarvest(' + i + ')">' +
          '<div class="farm-crop big">' + pi.crop.icon + '</div><b>熟啦！点我收获</b>' + visitorHtml + '</div>';
      } else {
        var icon = pi.state === 'wilt' ? '🥀' : (pi.progress < 0.33 ? '🌱' : pi.progress < 0.66 ? '🌿' : pi.crop.icon);
        grid += '<div class="farm-plot ' + pi.state + '">' +
          '<div class="farm-crop">' + icon + '</div>' +
          '<b>' + pi.crop.name + (pi.state === 'wilt' ? '（蔫了）' : '') + '</b>' +
          '<div class="farm-bar"><i style="width:' + Math.round(pi.progress * 100) + '%"></i></div>' +
          '<small>' + (pi.state === 'wilt' ? '救活它吧' : '还差 ' + fmtRemain(pi.remain)) + '</small>' +
          '<button class="farm-water" onclick="event.stopPropagation();SK.farmWater(' + i + ')"' + (pi.canWater || pi.state === 'wilt' ? '' : ' disabled') + '>💧 浇水</button>' +
          visitorHtml +
        '</div>';
      }
    }
    $('farmGrid').innerHTML = grid;
    maybeFarmVisitor();
  }

  /* 种子合成：3 低级 → 1 高级 */
  var SYNTH_MAP = { mint: 'carrot', carrot: 'pumpkin' };
  function farmSynth(from) {
    var f = farm();
    var to = SYNTH_MAP[from];
    if (!to || (f.seeds[from] || 0) < 3) return;
    f.seeds[from] -= 3;
    f.seeds[to] = (f.seeds[to] || 0) + 1;
    scheduleSync();
    renderFarm();
    toast('合成成功！' + SEED_META[from].icon + '×3 → ' + SEED_META[to].icon + '×1');
  }

  function farmPlant(i) {
    if (SAVE.user.level < PLOT_UNLOCK[i]) { toast('Lv.' + PLOT_UNLOCK[i] + ' 解锁这块地'); return; }
    var f = farm();
    var has = Object.keys(CROPS).filter(function (id) { return (f.seeds[id] || 0) > 0; });
    if (!has.length) { toast('没有种子了，签到或开箱可以获得'); return; }
    var html = has.map(function (id) {
      var c = CROPS[id];
      return '<button class="sk-btn ghost" style="width:100%;margin-bottom:8px" onclick="SK.farmDoPlant(' + i + ',\'' + id + '\')">' + c.icon + ' ' + c.name + ' ×' + f.seeds[id] + ' · ' + c.hours + 'h</button>';
    }).join('');
    openSheet('🌱 选一颗种子', html);
  }
  function farmDoPlant(i, cropId) {
    closeSheet();
    if (SAVE.user.level < PLOT_UNLOCK[i]) { toast('Lv.' + PLOT_UNLOCK[i] + ' 解锁这块地'); return; }
    var f = farm();
    if ((f.seeds[cropId] || 0) <= 0) return;
    f.seeds[cropId]--;
    f.plots[i] = { crop: cropId, plantedAt: Date.now(), waterAt: Date.now(), wateredCount: 0 };
    scheduleSync();
    renderFarm();
    if (window.ShukePet) window.ShukePet.gameNotify('farm_plant');
  }
  function farmWater(i) {
    var p = farm().plots[i];
    if (!p) return;
    var pi = plotInfo(i);
    if (!pi.canWater && pi.state !== 'wilt') { toast('刚浇过，4 小时后再来'); return; }
    p.waterAt = Date.now();
    p.wateredCount = (p.wateredCount || 0) + 1;
    scheduleSync();
    renderFarm();
    if (window.SKFX) SKFX.confetti(null, null, { count: 12, spread: 0.4 });
    if (window.ShukePet && Math.random() < 0.4) window.ShukePet.gameNotify('farm_water');
  }
  function farmHarvest(i) {
    var f = farm();
    var p = f.plots[i];
    if (!p) return;
    var pi = plotInfo(i);
    if (pi.state !== 'ready') return;
    var c = pi.crop;
    var wilted = (Date.now() - p.waterAt) > WILT_AFTER;
    var coins = Math.round((c.coins[0] + Math.random() * (c.coins[1] - c.coins[0])) * (wilted ? 0.5 : 1));
    var pts = Math.round(c.pts * (wilted ? 0.5 : 1));
    SAVE.user.coins += coins;
    addPoints(pts);
    f.dew += c.dew;
    f.plots[i] = null;
    scheduleSync();
    renderFarm();
    renderHome();
    toast('收获 ' + c.icon + ' +' + coins + '🧶' + (pts ? ' +' + pts + '⭐' : '') + (c.dew ? ' +' + c.dew + '💧' : '') + (wilted ? '（蔫了减半）' : ''));
    if (window.SKFX) SKFX.confetti(null, null, { count: 60 });
    if (window.ShukePet) window.ShukePet.gameNotify('farm_harvest');
  }


  /* ================= 猫咪伙伴（三层方案） ================= */
  var myCats = [];      // 我自己的猫（含待审）
  var plazaCats = [];   // 广场（仅已通过）
  var likedCats = {};   // 本机点过赞的

  try { likedCats = JSON.parse(localStorage.getItem('shuke_cats_liked') || '{}'); } catch (e) {}
  function saveLiked() { try { localStorage.setItem('shuke_cats_liked', JSON.stringify(likedCats)); } catch (e) {} }

  function catsRpc(action, payload) {
    if (!window.sb) return Promise.resolve({ ok: false, error: '未连接' });
    return window.sb.rpc('cats_rpc', { p_action: action, p_payload: payload || {} }).then(function (r) {
      return (r && r.data) || { ok: false, error: (r && r.error) || '失败' };
    }).catch(function (e) { return { ok: false, error: e && e.message || '失败' }; });
  }
  function catsAdminRpc(action, payload) {
    return window.adminRpc('cats_rpc', Object.assign({ p_action: action }, payload || {})).then(function (r) {
      return r || { ok: false };
    }).catch(function () { return { ok: false }; });
  }
  /* adminRpc 的签名是 adminRpc(fn, extraArgs)，cats_rpc 需要 p_action 在 args 里 */

  function loadMyCats() {
    var nick = SAVE.cloud.nick || SAVE.user.name;
    if (!nick || nick === '小粉丝' || nick === '本地玩家') { myCats = []; renderMyCats(); return; }
    catsRpc('mine', { owner_nick: nick }).then(function (r) {
      myCats = (r.ok && r.rows) || [];
      renderMyCats();
      renderCompanion();
    });
  }

  function approvedCats() {
    return myCats.filter(function (c) { return c.status === 'approved'; });
  }
  function approvedCat() {
    var cats = approvedCats();
    if (!cats.length) return null;
    if (SAVE.activeCatId) {
      var pick = cats.filter(function (c) { return c.id === SAVE.activeCatId; })[0];
      if (pick) return pick;
    }
    return cats.filter(function (c) { return c.kind === 'pixel'; })[0] || cats[0];
  }
  /* 英雄区只放照片猫；像素猫变成独立桌宠 */
  function photoCompanionCat() {
    var cats = approvedCats();
    if (!cats.length) return null;
    if (SAVE.activeCatId) {
      var pick = cats.filter(function (c) { return c.id === SAVE.activeCatId; })[0];
      if (pick && pick.kind !== 'pixel') return pick;
    }
    return cats.filter(function (c) { return c.kind !== 'pixel'; })[0] || null;
  }
  function pixelCompanionCat() {
    var cats = approvedCats();
    if (!cats.length) return null;
    if (SAVE.activeCatId) {
      var pick = cats.filter(function (c) { return c.id === SAVE.activeCatId; })[0];
      if (pick && pick.kind === 'pixel') return pick;
    }
    return cats.filter(function (c) { return c.kind === 'pixel'; })[0] || null;
  }
  /* 像素桌宠数据出口（shuke-pixel.js 读取） */
  function publishPixelCat() {
    var pc = pixelCompanionCat();
    window.SkPixelCatData = pc ? { cat: pc } : null;
    if (window.SkPixelPet && window.SkPixelPet.refresh) window.SkPixelPet.refresh();
  }
  /* 删除自己的猫 */
  function deleteCat(id) {
    var c = myCats.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    if (!confirm('删掉「' + c.name + '」？（不可恢复）')) return;
    catsRpc('delete', { id: id, owner_nick: SAVE.cloud.nick || SAVE.user.name }).then(function (r) {
      if (r && r.ok) {
        if (SAVE.activeCatId === id) SAVE.activeCatId = '';
        toast('已删除');
        loadMyCats();
      } else toast('删除失败：' + (r && r.error || ''));
    });
  }
  function setActiveCat(id) {
    SAVE.activeCatId = id;
    saveLocal(SAVE);
    renderMyCats();
    renderCompanion();
    var c = myCats.filter(function (x) { return x.id === id; })[0];
    toast('已换上「' + (c ? c.name : '') + '」做伙伴');
  }
  function toggleCompanion() {
    SAVE.hideCompanion = !SAVE.hideCompanion;
    saveLocal(SAVE);
    renderMyCats();
    renderCompanion();
  }

  /* 首页伙伴展示 */
  var companionTimer = 0;
  function renderCompanion() {
    var el = $('skCompanion');
    if (!el) return;
    var cat = photoCompanionCat();
    if (!cat || SAVE.hideCompanion) { el.style.display = 'none'; return; }
    el.style.display = '';
    var imgs = [cat.image].concat(cat.extra_images || []);
    el.innerHTML = '<div class="cp-bubble" id="cpBubble"></div>' + imgs.map(function (u, i) {
      return '<img src="' + u + '" class="cp-img' + (i === 0 ? ' on' : '') + '">';
    }).join('') + '<span class="cp-name">' + esc(cat.name) + '</span>';
    el.dataset.catName = cat.name;
    el.dataset.catKind = cat.kind;
    clearInterval(companionTimer);
    if (imgs.length > 1) {
      var idx = 0;
      companionTimer = setInterval(function () {
        idx = (idx + 1) % imgs.length;
        el.querySelectorAll('.cp-img').forEach(function (im, i) { im.classList.toggle('on', i === idx); });
      }, 1600);
    }
  }

  /* 伙伴说话（小气泡） */
  function companionSay(text, ms) {
    var b = $('cpBubble');
    if (!b || SAVE.hideCompanion) return;
    b.textContent = text;
    b.classList.add('show');
    clearTimeout(companionSay._t);
    companionSay._t = setTimeout(function () { b.classList.remove('show'); }, ms || 3500);
  }

  /* 伙伴闲聊：偶尔冒一句话，也会接舒克的话 */
  var CP_LINES = [
    '喵～', '想出去玩…', '今天天气不错喵', '盯——', '舒克在干嘛呀',
    '我也想吃小鱼干', '嘿嘿，我是来监督你的'
  ];
  var CP_REPLIES = [
    '说得对喵！', '我也是这么想的', '喵？', '好耶！', '困困…', '一起玩嘛'
  ];
  var cpIdleTimer = 0;
  function startCompanionIdle() {
    clearInterval(cpIdleTimer);
    cpIdleTimer = setInterval(function () {
      if (currentPage !== 'home' || SAVE.hideCompanion || document.hidden) return;
      if (Math.random() < 0.5) return;
      companionSay(CP_LINES[Math.floor(Math.random() * CP_LINES.length)], 3000);
    }, 25000);
  }
  window.SkCompanion = {
    say: companionSay,
    reply: function () {
      companionSay(CP_REPLIES[Math.floor(Math.random() * CP_REPLIES.length)], 3000);
    }
  };

  /* 上传：先选滤镜，再提交 */
  var catFilters = [
    { id: 'none', name: '原图', css: '' },
    { id: 'warm', name: '暖阳', css: 'sepia(.25) saturate(1.2) brightness(1.05)' },
    { id: 'soft', name: '柔光', css: 'brightness(1.1) contrast(.92) saturate(1.1)' },
    { id: 'sketch', name: '线稿感', css: 'grayscale(1) contrast(1.6) brightness(1.15)' },
    { id: 'poster', name: '海报风', css: 'saturate(1.6) contrast(1.25)' }
  ];
  var pendingCatImage = '';

  function uploadCat() {
    var nick = SAVE.cloud.nick || SAVE.user.name;
    if (!token || !SAVE.cloud.nick) { toast('先登录账号再上传猫咪哦'); openAuth(); return; }
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.onchange = function () {
      var f = input.files && input.files[0];
      setTimeout(function () { input.remove(); }, 30000);
      if (!f) return;
      showLoading && showLoading('⏳ 处理图片中…');
      if (!window.MediaUtil) { toast('图片组件没加载好，刷新再试'); return; }
      window.MediaUtil.blobToDataUrl(f, { maxDim: 640, maxBytes: 400000 }).then(function (dataUrl) {
        pendingCatImage = dataUrl;
        hideLoading && hideLoading();
        openCatFilterSheet();
      }).catch(function () { hideLoading && hideLoading(); toast('图片处理失败'); });
    };
    input.click();
  }

  function openCatFilterSheet() {
    var html = '<div class="cat-filter-grid">' + catFilters.map(function (f) {
      return '<div class="cat-filter" data-f="' + f.id + '" onclick="SK.pickCatFilter(\'' + f.id + '\')">' +
        '<img src="' + pendingCatImage + '" style="filter:' + f.css + '">' +
        '<span>' + f.name + '</span></div>';
    }).join('') + '</div>' +
    '<input id="catName" maxlength="8" placeholder="猫咪名字" class="sk-pay-input" style="margin-top:10px">';
    openSheet('📷 给猫咪选个滤镜', html);
  }

  function pickCatFilter(fid) {
    var f = catFilters.filter(function (x) { return x.id === fid; })[0] || catFilters[0];
    var name = ($('catName') || {}).value || '';
    if (!name.trim()) { toast('先给猫咪起个名字'); return; }
    // 应用滤镜
    applyFilter(pendingCatImage, f.css).then(function (finalUrl) {
      var nick = SAVE.cloud.nick || SAVE.user.name;
      showLoading && showLoading('⏳ 上传中…');
      catsRpc('submit', { owner_nick: nick, name: name.trim(), image: finalUrl, kind: 'photo' }).then(function (r) {
        hideLoading && hideLoading();
        if (r && r.ok) {
          closeSheet();
          toast('已提交审核，通过后就会出现在广场和主页 🐱');
          loadMyCats();
          if (window.ShukePet) window.ShukePet.say('你家猫咪好可爱！审核通过就能跟我一起玩啦', 4500);
        } else toast('提交失败：' + (r && r.error || ''));
      });
    });
  }

  /* 本地像素化：中心方裁 → 缩到 40 格 → 关闭平滑放大，马赛克像素风 */
  function pixelate(dataUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var s0 = Math.min(img.naturalWidth, img.naturalHeight);
        var sx = (img.naturalWidth - s0) / 2, sy = (img.naturalHeight - s0) / 2;
        var tiny = document.createElement('canvas');
        tiny.width = 40; tiny.height = 40;
        tiny.getContext('2d').drawImage(img, sx, sy, s0, s0, 0, 0, 40, 40);
        var out = document.createElement('canvas');
        out.width = 240; out.height = 240;
        var octx = out.getContext('2d');
        octx.imageSmoothingEnabled = false;
        octx.drawImage(tiny, 0, 0, 40, 40, 0, 0, 240, 240);
        resolve(out.toDataURL('image/png'));
      };
      img.onerror = function () { resolve(dataUrl); };
      img.src = dataUrl;
    });
  }

  function applyFilter(dataUrl, css) {
    return new Promise(function (resolve) {
      if (!css) return resolve(dataUrl);
      var img = new Image();
      img.onload = function () {
        var cv = document.createElement('canvas');
        cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        var ctx = cv.getContext('2d');
        ctx.filter = css;
        ctx.drawImage(img, 0, 0);
        resolve(cv.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { resolve(dataUrl); };
      img.src = dataUrl;
    });
  }

  /* 我的猫咪列表 */
  function renderMyCats() {
    var el = $('myCatsList');
    if (!el) return;
    var active = approvedCat();
    var head = '<div class="mycat-vis">' +
      '<span>主页显示伙伴</span>' +
      '<button class="mycat-vis-btn' + (SAVE.hideCompanion ? '' : ' on') + '" onclick="SK.toggleCompanion()">' + (SAVE.hideCompanion ? '已隐藏' : '显示中') + '</button>' +
    '</div>';
    if (!myCats.length) {
      el.innerHTML = head + '<div class="sk-loading" style="padding:14px">还没有上传猫咪</div>';
    } else {
      el.innerHTML = head + myCats.map(function (c) {
        var st = c.status === 'approved' ? '✅ 已通过' : c.status === 'pending' ? '⏳ 审核中' : '❌ 未通过';
        var cls = c.status === 'approved' ? 'ok' : c.status === 'pending' ? 'wait' : 'no';
        var isActive = active && active.id === c.id;
        var actBtn = c.status === 'approved'
          ? '<button class="mycat-pick' + (isActive ? ' on' : '') + '" onclick="SK.setActiveCat(\'' + c.id + '\')">' + (isActive ? '当前伙伴 ✓' : '设为伙伴') + '</button>'
          : '';
        var delBtn = '<button class="mycat-del" onclick="SK.deleteCat(\'' + c.id + '\')" title="删除">🗑</button>';
        return '<div class="mycat-row">' +
          '<img src="' + c.image + '" class="mycat-ava">' +
          '<div class="mycat-info"><b>' + esc(c.name) + '</b><small>' + (c.kind === 'pixel' ? '像素形象 · 可串门' : c.kind === 'ai' ? '会动的形象' : c.kind === 'custom' ? '自定义形象' : '照片') + ' · ' + c.likes + ' ❤️</small></div>' +
          '<span class="mycat-st ' + cls + '">' + st + '</span>' +
          actBtn + delBtn +
        '</div>';
      }).join('');
    }
    renderTiers();
    publishPixelCat();
  }

  /* 三层闸：AI 成就解锁 / 星钻月限 */
  function renderTiers() {
    var aiBtn = $('tierAiBtn');
    if (aiBtn) { aiBtn.disabled = false; aiBtn.textContent = '生成（10💎）'; }
    var cuBtn = $('tierCustomBtn');
    if (cuBtn) {
      var hasCuReq = myCats.some(function (c) { return c.kind === 'custom' && c.status === 'pending'; });
      if (hasCuReq) { cuBtn.disabled = true; cuBtn.textContent = '绘制中'; }
      else { cuBtn.disabled = false; cuBtn.textContent = '定制（100💎）'; }
    }
  }

  function needPhotoCat() {
    var cat = approvedCat();
    if (!cat) { toast('先上传一张自家猫照片并等审核通过，AI 会照它画'); return null; }
    return cat;
  }

  function requestAiCat() {
    var cat = needPhotoCat();
    if (!cat) return;
    if (!confirm('用 10 星钻给「' + cat.name + '」生成像素形象？立即可用，可重复生成')) return;
    showLoading('⏳ 正在像素化…');
    pixelate(cat.image).then(function (pixelUrl) {
      hideLoading();
      spendGems(10, '像素形象', function () {
        showLoading('⏳ 保存中…');
        catsRpc('submit_pixel', { owner_nick: SAVE.cloud.nick || SAVE.user.name, name: cat.name + '（像素）', image: pixelUrl }).then(function (r) {
          hideLoading();
          if (r && r.ok) {
            toast('像素形象生成好了！已加入你的猫咪 🎉');
            loadMyCats();
            if (window.ShukePet) window.ShukePet.say('哇，像素版的' + cat.name + '好可爱！', 4000);
          } else toast('生成失败：' + (r && r.error || ''));
        });
      });
    });
  }

  function requestCustomCat() {
    var cat = needPhotoCat();
    if (!cat) return;
    if (!confirm('用 100 星钻给「' + cat.name + '」定制 AI 形象？不限次数，小光会用 AI 按你家猫的样子绘制')) return;
    spendGems(100, '自定义形象', function () {
      showLoading('⏳ 提交申请…');
      catsRpc('submit', { owner_nick: SAVE.cloud.nick || SAVE.user.name, name: cat.name + '（自定义）', image: cat.image, kind: 'custom' }).then(function (r) {
        hideLoading();
        if (r && r.ok) {
          toast('申请成功！小光会尽快绘制');
          loadMyCats();
        } else toast('申请失败：' + (r && r.error || ''));
      });
    });
  }

  /* ================= 猫咪广场 ================= */
  function loadPlaza() {
    // 懒结算：上周点赞前三发奖并重置（幂等，第一个进来的人触发）
    if (window.sb) window.sb.rpc('cats_weekly_settle', {}).then(function () {}, function () {});
    catsRpc('plaza', {}).then(function (r) {
      plazaCats = (r.ok && r.rows) || [];
      renderPlaza();
    });
  }
  function renderPlaza() {
    var el = $('plazaGrid');
    if (!el) return;
    $('plazaCount').textContent = plazaCats.length + ' 只';
    if (!plazaCats.length) {
      el.innerHTML = '<div class="sk-loading" style="padding:30px">还没有猫通过审核，快去上传你家的！</div>';
      return;
    }
    el.innerHTML = plazaCats.map(function (c, i) {
      var liked = likedCats[c.id];
      var crown = i === 0 ? '<span class="plaza-crown">🥇</span>' : i === 1 ? '<span class="plaza-crown">🥈</span>' : i === 2 ? '<span class="plaza-crown">🥉</span>' : '';
      var animated = (c.extra_images && c.extra_images.length > 1) ? ' animated' : '';
      return '<div class="plaza-card' + animated + '">' + crown +
        '<div class="plaza-img">' +
          (c.extra_images && c.extra_images.length > 1
            ? [c.image].concat(c.extra_images).map(function (u, k) { return '<img src="' + u + '" class="plaza-frame' + (k === 0 ? ' on' : '') + '">'; }).join('')
            : '<img src="' + c.image + '">') +
        '</div>' +
        '<div class="plaza-info"><b>' + esc(c.name) + '</b><small>' + esc(c.owner_nick) + ' 家的</small></div>' +
        '<button class="plaza-like' + (liked ? ' on' : '') + '" onclick="SK.likeCat(\'' + c.id + '\')">❤️ ' + c.likes + '</button>' +
      '</div>';
    }).join('');
    // 动画帧切换
    el.querySelectorAll('.plaza-card.animated .plaza-img').forEach(function (box) {
      var frames = box.querySelectorAll('.plaza-frame');
      if (frames.length < 2) return;
      var idx = 0;
      setInterval(function () {
        idx = (idx + 1) % frames.length;
        frames.forEach(function (f, k) { f.classList.toggle('on', k === idx); });
      }, 1500);
    });
  }
  function likeCat(id) {
    if (likedCats[id]) { toast('已经点过啦'); return; }
    likedCats[id] = true;
    saveLiked();
    catsRpc('like', { id: id }).then(function (r) {
      if (r && r.ok) {
        var c = plazaCats.filter(function (x) { return x.id === id; })[0];
        if (c) c.likes++;
        renderPlaza();
      }
    });
  }

  /* ================= 菜园：猫咪帮浇 ================= */
  function farmCatWater() {
    var cat = approvedCat();
    if (!cat) { toast('先上传并审核通过一只猫'); return; }
    var t = todayStr();
    if (farm().catWaterDate === t) { toast(cat.name + ' 今天已经浇过了'); return; }
    // 找一块没熟的地直接跳 4 小时
    var f = farm();
    var target = -1;
    for (var i = 0; i < f.plots.length; i++) {
      if (f.plots[i] && plotInfo(i).state !== 'ready') { target = i; break; }
    }
    if (target < 0) { toast('没有需要浇水的地'); return; }
    f.plots[target].plantedAt -= 4 * 3600000;
    f.plots[target].waterAt = Date.now();
    f.catWaterDate = t;
    scheduleSync();
    renderFarm();
    toast(cat.name + ' 帮你浇了水，这块地快进 4 小时！');
    if (window.ShukePet) window.ShukePet.say(cat.name + ' 好能干！帮你把地浇啦', 4000);
    if (window.SKFX) SKFX.confetti(null, null, { count: 20, spread: 0.5 });
  }

  /* ================= 初始化 ================= */
  function init() {
    window.SK = {
      switchPage: switchPage,
      doPet: doPet, doFeed: doFeed, claimIdle: claimIdle,
      openCheckin: openCheckin, openTasks: openTasks, openShop: openShop,
      closeSheet: closeSheet, checkin: function () { if (doCheckin()) { openCheckin(); renderHome(); } },
      claimTask: claimTask, buy: buy,
      doGacha: doGacha, closeResult: closeResult,
      craft: craftSkin, equip: equipSkin,
      startGame: startGame,
      openAuth: openAuth, closeAuth: closeAuth, authMode: setAuthMode,
      submitAuth: submitAuth, logout: logout,
      openRename: openRename, closeRename: closeRename, submitRename: submitRename,
      loadLeaderboard: loadLeaderboard,
      openPay: openPay, closePay: closePay, pickPack: pickPack, submitPay: submitPay,
      openAdmin: openAdmin, closeAdmin: closeAdmin, adminLogin: adminLogin,
      admMark: admMark, admPay: admPay, admCat: admCat, admCatAi: admCatAi,
      admTabSwitch: admTabSwitch, adminLogout: adminLogout,
      admPlazaSet: admPlazaSet, admPlazaDel: admPlazaDel, admUserSave: admUserSave, admZoom: admZoom,
      farmPlant: farmPlant, farmDoPlant: farmDoPlant, farmWater: farmWater, farmHarvest: farmHarvest,
      uploadCat: uploadCat, pickCatFilter: pickCatFilter, requestAiCat: requestAiCat, requestCustomCat: requestCustomCat,
      likeCat: likeCat, farmCatWater: farmCatWater, loadMyCats: loadMyCats,
      setActiveCat: setActiveCat, toggleCompanion: toggleCompanion, deleteCat: deleteCat,
      farmSynth: farmSynth, catchFarmVisitor: catchFarmVisitor
    };

    document.querySelectorAll('.sk-tab').forEach(function (t) {
      t.addEventListener('click', function () { switchPage(t.dataset.page); });
    });
    $('skTabLogin').onclick = function () { setAuthMode('login'); };
    $('skTabReg').onclick = function () { setAuthMode('register'); };
    $('skAuthPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitAuth(); });
    $('skRenameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitRename(); });
    $('skCat').addEventListener('click', doPet);

    bindGameInput();
    fitGame();
    resetDaily();
    tickIdle();

    if (window.whenCloudReady) {
      window.whenCloudReady(function () {
        loadShop();
        if (token) {
          pullRemote().then(function () { renderAll(); loadLeaderboard(); });
        } else {
          loadLeaderboard();
        }
      });
    }
    if (!window.sb && window.cloudReady) {
      window.cloudReady().then(function () { loadShop(); if (token) pullRemote().then(renderAll); });
    }

    renderAll();
    loadLeaderboard();
    loadShop();
    loadMyCats();
    startCompanionIdle();
    if (window.ShukeAssets) window.ShukeAssets.refresh(function () { renderCollection(); renderHome(); });

    setInterval(function () {
      tickIdle();
      if (currentPage === 'home') renderHome();
      if (currentPage === 'play') $('skEnergyBig').textContent = playsLeft();
    }, 15000);
    setInterval(function () { if (token) pushSave(); }, 45000);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { saveLocal(SAVE); if (token) pushSave(); }
      else { tickIdle(); if (currentPage === 'home') renderHome(); }
    });
    window.addEventListener('pagehide', function () { saveLocal(SAVE); });
  }

  /* 桌宠每日聊天奖励：走游戏内存存档，避免被覆盖 */
  window.ShukeGame = {
    dailyChatReward: function () {
      var t = todayStr();
      SAVE.play.chatRewardDate = SAVE.play.chatRewardDate || '';
      if (SAVE.play.chatRewardDate === t) return false;
      SAVE.play.chatRewardDate = t;
      SAVE.user.coins += 15;
      addPoints(5);
      scheduleSync();
      renderHome();
      return true;
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
