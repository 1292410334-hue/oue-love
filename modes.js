/* ===== 互动模式 · 借鉴 two-of-us-couple-games 的真心话、转盘、猜词、井字棋、情侣挑战 ===== */
(() => {
  'use strict';

  const SAVE_KEY = 'love-modes-v1';
  const S = (() => {
    const empty = { daresDone: 0, spins: 0, ticTacWins: 0, challengesDone: 0, wordsGuessed: 0, modePlays: {} };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign(empty, JSON.parse(raw));
    } catch {}
    return empty;
  })();
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch {} };
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const MODES = [
    { id: 'truth', icon: '💋', name: '真心话大冒险', desc: '轮到谁？选真心话还是大冒险', tag: '双人互动' },
    { id: 'wheel', icon: '🎡', name: '恋爱转盘', desc: '转到什么就做什么，听天由命', tag: '随机' },
    { id: 'word', icon: '💬', name: '你比我猜', desc: '一个人比划，一个人猜', tag: '默契' },
    { id: 'tictactoe', icon: '⭕', name: '爱心井字棋', desc: '崇新 vs 艺萌，谁先连成一线', tag: '对战' },
    { id: 'challenge', icon: '🎯', name: '情侣挑战', desc: '一起完成今天的小挑战', tag: '合作' },
    { id: 'surprise', icon: '🎁', name: '神秘惊喜盒', desc: '随机掉落一个专属小惊喜', tag: '惊喜' }
  ];

  const TRUTHS = [
    '你第一次觉得“就是这个人了”的瞬间是什么时候？',
    '在我们认识的人里，谁最match我们俩？',
    '如果用一个词形容我 today，你会选什么？',
    '你偷偷保存过哪张我们的照片？为什么？',
    '我做过什么事让你最想翻白眼，但又觉得可爱？',
    '你最想和我一起去的地方是哪里？',
    '如果我们重新认识一次，你会先跟我说什么？',
    '你最喜欢我身体的哪个部位？',
    '我说的哪句话让你偷偷心动过？',
    '你有没有偷偷跟朋友炫耀过我？'
  ];
  const DARES = [
    '对着镜头说三句不重样的“我爱你”。',
    '用最夸张的语气朗读一句情话。',
    '模仿对方说话，坚持 30 秒。',
    '给对方一个 20 秒的拥抱，不许先松手。',
    '用五个 emoji 讲一个我们的故事。',
    '现在给对方发一条“突然想到你”。',
    '用儿歌的调子唱一句“我爱你”。',
    '闭眼睛转三圈，然后指出对方在哪。',
    '说十个对方的优点，不许重复。',
    '做一个对方最常做的表情/动作。'
  ];
  const WHEEL_ITEMS = [
    { label: '拥抱 30 秒', icon: '🤗' }, { label: '亲一下脸颊', icon: '😘' },
    { label: '真心话一次', icon: '💋' }, { label: '夸对方三句', icon: '🌟' },
    { label: '一起自拍', icon: '📸' }, { label: '请对方喝奶茶', icon: '🧋' },
    { label: '讲一个冷笑话', icon: '😆' }, { label: '一起听一首歌', icon: '🎵' }
  ];
  const WORDS = [
    { word: '蛋糕', hint: '甜甜的' }, { word: '电影院', hint: '看电影的地方' },
    { word: '奶茶', hint: '幸福的水' }, { word: '晚安', hint: '睡前会说' },
    { word: '旅行', hint: '一起出门' }, { word: '自拍', hint: '手机前置' },
    { word: '草莓', hint: '红色的水果' }, { word: '流星', hint: '划过夜空' },
    { word: '抱抱', hint: '很温暖' }, { word: '纪念日', hint: '每年一次' }
  ];
  const CHALLENGES = [
    '一起看完一部电影，中途不许看手机。',
    '今晚互相说三个“谢谢你”。',
    '一起做一顿饭，或者一起点一顿外卖。',
    '拍一张两个人都在笑的合照。',
    '把手机里的旧照片翻出来，一起回忆十分钟。',
    '给对方写一句 20 字以内的小情书。',
    '一起散步 15 分钟，不许戴耳机。',
    '一起整理我们的收藏册，看看还差哪几件。'
  ];
  const SURPRISES = [
    { icon: '💌', title: '一句悄悄话', text: '艺萌，今天的你也超级可爱，我说的。' },
    { icon: '🌹', title: '一朵玫瑰花', text: '送你一朵不会枯的花，它叫“我一直喜欢你”。' },
    { icon: '🍰', title: '甜品券', text: '凭此券可以兑换一次草莓蛋糕，奶油要多的那种。' },
    { icon: '🌙', title: '晚安吻', text: '今晚的梦里，记得给我留一个位置。' },
    { icon: '⭐', title: '星星一颗', text: '我把今晚最亮的那颗星星送给你，记得签收。' },
    { icon: '🎵', title: '专属歌曲', text: '点开音乐盒，选一首歌，就当我们一起在听。' },
    { icon: '🐶', title: '小狗代传话', text: '汪汪！它说：两个人类要一直幸福哦。' },
    { icon: '💍', title: '一个承诺', text: '不管以后发生什么，我都会站在你这边。' }
  ];

  function play(id) {
    S.modePlays[id] = (S.modePlays[id] || 0) + 1; save();
    if (id === 'truth') return openTruth();
    if (id === 'wheel') return openWheel();
    if (id === 'word') return openWord();
    if (id === 'tictactoe') return openTicTacToe();
    if (id === 'challenge') return openChallenge();
    if (id === 'surprise') return openSurprise();
  }

  function openMenu() {
    openModal({
      badge: '✨', eyebrow: 'INTERACTION MODES', title: '我们的互动模式',
      body: `<p class="quote">不只是小游戏，是两个人一起玩的那些小仪式 ♥</p>
        <div class="mode-grid">
          ${MODES.map(m => `<button class="mode-card" data-mode="${m.id}">
            <span class="mode-icon">${m.icon}</span>
            <span class="mode-name">${m.name}</span>
            <span class="mode-desc">${m.desc}</span>
            <span class="mode-tag">${m.tag}${S.modePlays[m.id] ? ` · 玩过 ${S.modePlays[m.id]} 次` : ''}</span>
          </button>`).join('')}
        </div>`
    });
    document.querySelectorAll('[data-mode]').forEach(card => card.addEventListener('click', () => {
      const id = card.dataset.mode;
      closeModal();
      setTimeout(() => play(id), 120);
    }));
  }

  // ---------- 真心话大冒险 ----------
  function openTruth() {
    openModal({
      badge: '💋', eyebrow: 'TRUTH OR DARE', title: '真心话大冒险',
      body: `<div class="truth-ui">
        <p class="quote">先决定谁被点名，再选真心话还是大冒险 ♥</p>
        <div class="truth-who">
          <button class="pixel-btn" data-who="崇新">点名崇新</button>
          <button class="pixel-btn" data-who="艺萌">点名艺萌</button>
        </div>
        <p class="truth-prompt" id="truth-prompt">准备好被点名了吗？</p>
        <div class="truth-buttons">
          <button class="pixel-btn" id="truth-ask">💋 真心话</button>
          <button class="pixel-btn" id="truth-dare">🔥 大冒险</button>
        </div>
        <button class="pixel-btn ghost-btn" id="truth-next">换一个</button>
      </div>`
    });
    let who = '对方';
    let lastType = '';
    const prompt = document.getElementById('truth-prompt');
    document.querySelectorAll('[data-who]').forEach(btn => btn.addEventListener('click', () => {
      who = btn.dataset.who;
      prompt.textContent = `已点名：${who}。选一个吧 ♥`;
      playTone(660);
    }));
    function show(type) {
      lastType = type;
      S.daresDone++; save();
      const list = type === 'truth' ? TRUTHS : DARES;
      const text = list[Math.floor(Math.random() * list.length)];
      prompt.textContent = `${who}：${text}`;
      window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 24, { size: 7, power: 3 });
      playTone(880);
    }
    document.getElementById('truth-ask').addEventListener('click', () => show('truth'));
    document.getElementById('truth-dare').addEventListener('click', () => show('dare'));
    document.getElementById('truth-next').addEventListener('click', () => { if (lastType) show(lastType); });
  }

  // ---------- 恋爱转盘 ----------
  function openWheel() {
    const size = 260;
    openModal({
      badge: '🎡', eyebrow: 'LOVE WHEEL', title: '恋爱转盘',
      body: `<div class="wheel-ui">
        <p class="quote">点开始，让命运决定今天的甜蜜任务 ♥</p>
        <div class="wheel-wrap"><div class="wheel-pointer">▼</div>
          <canvas id="wheel-canvas" width="${size}" height="${size}"></canvas>
        </div>
        <p class="wheel-result" id="wheel-result">点击开始转动</p>
        <button class="pixel-btn" id="wheel-start">开始转动 🎡</button>
      </div>`
    });
    const canvas = document.getElementById('wheel-canvas');
    const ctx = canvas.getContext('2d');
    const result = document.getElementById('wheel-result');
    const colors = ['#ff5c8a', '#a78bfa', '#5eead4', '#ffd166', '#ff8fab', '#6ba8e8', '#ff5c8a', '#a78bfa'];
    let angle = 0, spinning = false;
    function draw() {
      ctx.clearRect(0, 0, size, size);
      const step = Math.PI * 2 / WHEEL_ITEMS.length;
      WHEEL_ITEMS.forEach((item, i) => {
        const start = angle + i * step, end = start + step;
        ctx.beginPath(); ctx.moveTo(size / 2, size / 2);
        ctx.arc(size / 2, size / 2, 116, start, end); ctx.closePath();
        ctx.fillStyle = colors[i]; ctx.fill();
        ctx.strokeStyle = '#1a1426'; ctx.lineWidth = 3; ctx.stroke();
        ctx.save();
        ctx.translate(size / 2, size / 2);
        ctx.rotate(start + step / 2);
        ctx.textAlign = 'right'; ctx.fillStyle = '#1a1426';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(item.icon + ' ' + item.label, 106, 4);
        ctx.restore();
      });
      ctx.beginPath(); ctx.arc(size / 2, size / 2, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#fff6f8'; ctx.fill();
      ctx.fillStyle = '#ff5c8a'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
      ctx.fillText('♥', size / 2, size / 2 + 6);
    }
    draw();
    document.getElementById('wheel-start').addEventListener('click', () => {
      if (spinning) return;
      spinning = true; result.textContent = '转动中…';
      const turns = 6 + Math.floor(Math.random() * 4);
      const target = Math.floor(Math.random() * WHEEL_ITEMS.length);
      const targetAngle = Math.PI * 2 * turns - (target + 0.5) * (Math.PI * 2 / WHEEL_ITEMS.length);
      const startAngle = angle, duration = 2600, startTime = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 4);
        angle = startAngle + (targetAngle - startAngle) * ease;
        draw();
        if (t < 1) requestAnimationFrame(tick);
        else {
          spinning = false;
          S.spins++; save();
          const item = WHEEL_ITEMS[target];
          result.textContent = `🎯 ${item.icon} ${item.label}`;
          window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 50, { size: 8, power: 5, up: 2 });
          playTone(1047, 0.2);
        }
      }
      requestAnimationFrame(tick);
    });
  }

  // ---------- 你比我猜 ----------
  function openWord() {
    let index = Math.floor(Math.random() * WORDS.length);
    let revealed = false;
    function render() {
      const item = WORDS[index];
      openModal({
        badge: '💬', eyebrow: 'GUESS THE WORD', title: '你比我猜',
        body: `<div class="word-ui">
          <p class="quote">一个人看词比划，另一个人猜 ♥</p>
          <div class="word-card ${revealed ? 'revealed' : ''}">
            <span class="word-hint">提示：${item.hint}</span>
            <strong>${revealed ? escapeHtml(item.word) : '？？'}</strong>
            <small>${revealed ? '猜对啦！' : '点“揭晓答案”前先猜一猜'}</small>
          </div>
          <div class="word-buttons">
            <button class="pixel-btn" id="word-reveal">${revealed ? '下一个词' : '揭晓答案'}</button>
            <button class="pixel-btn ghost-btn" id="word-skip">跳过</button>
          </div>
        </div>`
      });
      document.getElementById('word-reveal').addEventListener('click', () => {
        if (!revealed) {
          revealed = true; S.wordsGuessed++; save();
          window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 30, { size: 7, power: 4 });
          playTone(880);
          render();
        } else { index = (index + 1) % WORDS.length; revealed = false; render(); }
      });
      document.getElementById('word-skip').addEventListener('click', () => {
        index = (index + 1) % WORDS.length; revealed = false; render();
      });
    }
    render();
  }

  // ---------- 爱心井字棋 ----------
  function openTicTacToe() {
    let board = Array(9).fill('');
    let turn = '崇新';
    let winner = null;
    function render(resultText) {
      openModal({
        badge: '⭕', eyebrow: 'TIC TAC TOE', title: '爱心井字棋',
        body: `<div class="ttt-ui">
          <p class="quote">崇新是 ♥，艺萌是 ✦ · 轮到谁就下哪儿 ♥</p>
          <div class="ttt-board">${board.map((cell, i) => `<button class="ttt-cell ${cell ? 'taken' : ''}" data-i="${i}">${cell === '崇新' ? '♥' : cell === '艺萌' ? '✦' : ''}</button>`).join('')}</div>
          <p class="ttt-status">${resultText || `现在轮到 ${turn} 落子`}</p>
          <button class="pixel-btn ghost-btn" id="ttt-reset">重新开始</button>
        </div>`
      });
      document.querySelectorAll('[data-i]').forEach(cell => cell.addEventListener('click', () => {
        const i = Number(cell.dataset.i);
        if (winner || board[i]) return;
        board[i] = turn;
        playTone(turn === '崇新' ? 660 : 880, 0.08);
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        const win = lines.find(line => line.every(pos => board[pos] === turn));
        if (win) {
          winner = turn; S.ticTacWins++; save();
          window.Quest.heartRain(80); playTone(1047, 0.2);
          render(`${turn} 赢啦！三连成线，爱情也连成一线 ♥`);
        } else if (board.every(Boolean)) {
          winner = 'draw'; render('平局！就像我们，谁也赢不了谁 ♥');
        } else {
          turn = turn === '崇新' ? '艺萌' : '崇新';
          render();
        }
      }));
      document.getElementById('ttt-reset').addEventListener('click', () => {
        board = Array(9).fill(''); turn = '崇新'; winner = null; render();
      });
    }
    render();
  }

  // ---------- 情侣挑战 ----------
  function openChallenge() {
    const text = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
    openModal({
      badge: '🎯', eyebrow: 'COUPLE CHALLENGE', title: '今天的小挑战',
      body: `<div class="challenge-ui">
        <p class="quote">${escapeHtml(text)}</p>
        <p style="color:var(--muted);font-size:0.75rem">完成后点击下面的按钮，记录一次共同回忆 ♥</p>
        <button class="pixel-btn" id="challenge-done">我们一起完成了 ♥</button>
      </div>`
    });
    document.getElementById('challenge-done').addEventListener('click', () => {
      S.challengesDone++; save();
      window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 60, { size: 9, power: 5, up: 3 });
      window.Quest.heartRain(60);
      playTone(1047, 0.2);
      openModal({
        badge: '🏆', eyebrow: 'CHALLENGE COMPLETE', title: '又完成一个 ♥',
        body: `<p class="quote">一起完成的第 ${S.challengesDone} 个挑战，已经记在小屋里啦 ♥</p>`
      });
    });
  }

  // ---------- 神秘惊喜盒 ----------
  function openSurprise() {
    const item = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
    window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 40, { size: 8, power: 5, up: 2 });
    window.Quest.heartRain(50);
    playTone(784); setTimeout(() => playTone(1047), 140);
    openModal({
      badge: item.icon, eyebrow: 'MYSTERY GIFT', title: '神秘惊喜盒',
      body: `<div class="surprise-card">
        <div class="surprise-icon">${item.icon}</div>
        <h3>${item.title}</h3>
        <p class="quote">${escapeHtml(item.text)}</p>
      </div>`
    });
  }

  window.LoveModes = { openMenu, play, MODES };

  const startBtn = document.getElementById('start-btn');
  if (startBtn) startBtn.addEventListener('click', () => setTimeout(() => {
    if (document.getElementById('hud-modes')) return;
    const btn = document.createElement('button');
    btn.id = 'hud-modes';
    btn.className = 'hud-btn modes-btn';
    btn.title = '互动模式';
    btn.innerHTML = '✨ <span>模式</span>';
    btn.addEventListener('click', openMenu);
    const level = document.getElementById('hud-level');
    if (level) level.before(btn);
  }, 180));
})();
