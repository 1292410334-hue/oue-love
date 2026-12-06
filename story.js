/* ===== 故事模式：场景 → 对话 → 选择 → 分支（借鉴 webTaleKit / pixi-vn 的轻量结构） ===== */
(() => {
  'use strict';

  const SAVE_KEY = 'love-story-v1';
  const S = (() => {
    const empty = { chapter: 0, clues: {}, choices: {}, finished: false };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign(empty, JSON.parse(raw));
    } catch {}
    return empty;
  })();
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch {} };
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ===== 六个章节。每章： finds = 需要探索的彩蛋，clue = 解锁后看到的线索。 =====
  const CHAPTERS = [
    {
      id: 'beginning', title: '第一章 · 一封没有寄出的信', room: '客厅', target: 'bookshelf',
      icon: '✉',
      intro: [
        { who: '崇新', text: '今天推开家门的时候，我看见书架上多了一封信。' },
        { who: '艺萌', text: '是给我的吗？上面好像写着“等我们准备好了再打开”。' },
        { who: '崇新', text: '先别急。也许它想让我们先找齐散落在屋子里的回忆。' }
      ],
      findHint: '去客厅书架旁，找到那封没寄出的信。',
      clue: '<p class="quote">信的开头只有一句话：「写给那个让我相信永远的人。」字迹是你的。</p><p>信里夹着一张便签：去阳台看看，我们的故事从那里开始发亮。</p>',
      nextRoom: 'balcony', nextHint: '线索指向阳台 · 从客厅左下的玻璃门进去。'
    },
    {
      id: 'balcony', title: '第二章 · 夜色里的两把椅子', room: '阳台', target: 'balcony-chairs',
      icon: '☾',
      intro: [
        { who: '艺萌', text: '这两把椅子，是我们搬进来第一天买的第一件家具。' },
        { who: '崇新', text: '记得吗？那天晚上我们坐在这里，聊到楼下的灯都熄灭了。' },
        { who: '艺萌', text: '你还说，以后每一个晚上都要和我说晚安。' }
      ],
      findHint: '坐在阳台的两把椅子上，看看桌上的星星瓶。',
      clue: '<p class="quote">星星瓶底压着一张小纸条：「致我们的第 100 天——未来还很长，我们慢慢走。」</p><p>纸条背面写着：书房的书桌抽屉里，还有下一封信。</p>',
      nextRoom: 'study', nextHint: '线索指向书房 · 从客厅右侧的门进去。'
    },
    {
      id: 'study', title: '第三章 · 抽屉里的旧钢笔', room: '书房', target: 'study-desk',
      icon: '🖊️',
      intro: [
        { who: '崇新', text: '书桌的抽屉有点卡，里面好像压着什么东西。' },
        { who: '艺萌', text: '是你的旧钢笔！笔帽上还有你咬出来的小牙印。' },
        { who: '崇新', text: '这支笔写过我们第一份旅行计划，也写过很多没说出口的话。' }
      ],
      findHint: '在书房的书桌旁，找到那支旧钢笔。',
      clue: '<p class="quote">钢笔下面压着半张便签：「阁楼的钥匙，藏在卧室的收纳篮后面。虽然我知道你藏东西一向不高明。」</p><p>字迹末尾画了一个笑脸，像在偷偷笑你。</p>',
      nextRoom: 'bedroom', nextHint: '线索指向卧室 · 从客厅中间的门进去。'
    },
    {
      id: 'key', title: '第四章 · 收纳篮后面的秘密', room: '卧室', target: 'collect-key',
      icon: '🗝️',
      intro: [
        { who: '艺萌', text: '你上次在卧室翻来翻去，是在找什么呀？' },
        { who: '崇新', text: '没什么……啊，等等，收纳篮后面好像有什么在发光。' },
        { who: '艺萌', text: '一把小钥匙！上面还系着粉色丝带，是我的风格。' }
      ],
      findHint: '去卧室右侧的收纳篮旁，找到阁楼钥匙。',
      clue: '<p class="quote">钥匙系着一张卡片：「书房的书架后面，有一扇只有我们知道的门。」</p><p>钥匙握在手心里，暖暖的，像攥着一个小秘密。</p>',
      nextRoom: 'study', nextHint: '回到书房，书架后面出现了一道暗门。'
    },
    {
      id: 'attic', title: '第五章 · 阁楼里的旧木箱', room: '秘密阁楼', target: 'attic-chest',
      icon: '📦',
      intro: [
        { who: '艺萌', text: '我从来不知道这里有间阁楼……这么多旧东西。' },
        { who: '崇新', text: '那个木箱，是我们搬进来时你第一个放上去的。' },
        { who: '艺萌', text: '里面会是什么呢？感觉像在拆一个时间胶囊。' }
      ],
      findHint: '打开阁楼里的旧木箱。',
      clue: '<p class="quote">木箱里放着一封泛黄的信，封口写着：「给我们的未来。」字迹有点陌生，却又很熟悉。</p><p>信里说：如果你们读到这里，说明你们已经一起走过了很多日子。请回答我一个问题——</p>',
      nextRoom: null, nextHint: '读完那封信，做出你们的选择。'
    }
  ];

  function currentChapter() {
    return S.chapter < CHAPTERS.length ? CHAPTERS[S.chapter] : null;
  }

  function dialogHtml(lines) {
    return `<div class="story-dialog">${lines.map(line => `
      <div class="story-line"><span class="story-who ${line.who === '艺萌' ? 'her' : 'him'}">${escapeHtml(line.who)}</span><p>${escapeHtml(line.text)}</p></div>`).join('')}</div>`;
  }

  // ---------- 对话播放：按场景逐句推进 ----------
  function playDialog(chapter, after) {
    let index = 0;
    function render() {
      const line = chapter.intro[index];
      openModal({
        badge: chapter.icon,
        eyebrow: `CHAPTER ${String(S.chapter + 1).padStart(2, '0')} · ${chapter.title}`,
        title: chapter.title,
        foot: false,
        body: `<div class="story-scene">
          <div class="story-stage">
            <div class="story-avatar ${line.who === '艺萌' ? 'her' : 'him'}">${line.who === '艺萌' ? '👧' : '👦'}</div>
            <div class="story-bubble"><strong>${escapeHtml(line.who)}</strong><p>${escapeHtml(line.text)}</p></div>
          </div>
          <div class="story-progress">${chapter.intro.map((_, i) => `<span class="${i <= index ? 'on' : ''}"></span>`).join('')}</div>
          <button class="pixel-btn" id="story-next">${index < chapter.intro.length - 1 ? '继续 →' : '开始探索 ♥'}</button>
        </div>`
      });
      const btn = document.getElementById('story-next');
      if (btn) btn.addEventListener('click', () => {
        playTone(660, 0.06);
        index++;
        if (index < chapter.intro.length) render();
        else after();
      });
    }
    render();
  }

  function openChapter(index) {
    const chapter = CHAPTERS[index];
    if (!chapter) return;
    S.chapter = index; save();
    playDialog(chapter, () => {
      openModal({
        badge: chapter.icon, eyebrow: 'YOUR QUEST', title: chapter.title,
        body: `<p class="quote">${escapeHtml(chapter.findHint)}</p>
          <p style="color:var(--muted);font-size:0.75rem">这一章里，有一件关键线索等待你发现。走近它，按互动键就能推进故事 ♥</p>
          <div class="chapter-room">场景：${escapeHtml(chapter.room)}</div>`
      });
    });
  }

  function openMenu() {
    const done = Math.min(S.chapter, CHAPTERS.length);
    openModal({
      badge: '📖', eyebrow: 'STORY MODE', title: '我们的故事',
      body: `<p class="quote">一封没寄出的信，带我们重新走过这个家 ♥</p>
        <div class="chapter-list">
          ${CHAPTERS.map((chapter, i) => {
            const status = i < done ? '已读完' : i === done ? '进行中' : '未解锁';
            const cls = i < done ? 'done' : i === done ? 'active' : 'locked';
            return `<button class="chapter-card ${cls}" data-chapter="${i}" ${i > done ? 'disabled' : ''}>
              <span class="chapter-icon">${i < done ? '✓' : chapter.icon}</span>
              <span class="chapter-title">${escapeHtml(chapter.title)}</span>
              <span class="chapter-status">${status}</span>
            </button>`;
          }).join('')}
        </div>
        <p style="color:var(--muted);font-size:0.7rem;margin-top:12px">
          ${S.finished ? '♥ 故事已读完，但我们的故事还在继续 ♥' : `已探索 ${done} / ${CHAPTERS.length} 章 · 跟着线索一点点往下走`}
        </p>`
    });
    document.querySelectorAll('[data-chapter]').forEach(btn => btn.addEventListener('click', () => {
      const index = Number(btn.dataset.chapter);
      closeModal();
      setTimeout(() => openChapter(index), 120);
    }));
  }

  // ---------- 关键线索被找到时调用 ----------
  function onQuestFound(id) {
    const chapter = currentChapter();
    if (!chapter || id !== chapter.target) return;
    S.clues[chapter.id] = true;
    save();
    setTimeout(() => {
      window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 50, { size: 9, power: 5, up: 3 });
      playTone(784); setTimeout(() => playTone(1047), 140);
      openModal({
        badge: chapter.icon, eyebrow: 'STORY CLUE FOUND', title: `线索 · ${chapter.title}`,
        body: `${chapter.clue}
          <p style="color:var(--gold);font-size:0.8rem;margin-top:14px">${escapeHtml(chapter.nextHint || '')}</p>
          <button class="pixel-btn" id="story-continue" style="margin-top:10px">继续故事 →</button>`
      });
      const btn = document.getElementById('story-continue');
      if (btn) btn.addEventListener('click', () => {
        closeModal();
        if (chapter.nextRoom) {
          setTimeout(() => { PIXEL.setRoom(chapter.nextRoom); }, 150);
        }
        S.chapter++; save();
        const next = currentChapter();
        if (next) setTimeout(() => playDialog(next, () => {
          openModal({
            badge: next.icon, eyebrow: 'YOUR QUEST', title: next.title,
            body: `<p class="quote">${escapeHtml(next.findHint)}</p>`
          });
        }), 500);
        else setTimeout(openFinalChoice, 500);
      });
    }, 400);
  }

  // ---------- 结局选择：借鉴视觉小说的分支选项 ----------
  function openFinalChoice() {
    openModal({
      badge: '💌', eyebrow: 'THE FINAL QUESTION', title: '故事的最后一句话',
      body: `<div class="story-final">
        <p class="quote">「如果未来有一天，我们中的一个先读完了这封信，请替另一个人把故事继续写下去。」</p>
        <p style="font-size:0.8rem;color:var(--muted)">此刻，你想把哪句话写进故事的结尾？</p>
        <div class="story-choices">
          <button class="pixel-btn" data-ending="always">“我会一直在。”</button>
          <button class="pixel-btn" data-ending="home">“有你的地方，就是家。”</button>
          <button class="pixel-btn" data-ending="future">“我们的故事，未完待续。”</button>
        </div>
      </div>`
    });
    document.querySelectorAll('[data-ending]').forEach(btn => btn.addEventListener('click', () => {
      const key = btn.dataset.ending;
      S.choices.ending = key; S.finished = true; S.chapter = CHAPTERS.length; save();
      const texts = {
        always: '“我会一直在。”\n这句话，我从来没收回过。',
        home: '“有你的地方，就是家。”\n所以这个家，永远有我们两个人的位置。',
        future: '“我们的故事，未完待续。”\n下一章，我们一起写。'
      };
      window.Quest.heartRain(160);
      setTimeout(() => window.Quest.heartRain(100), 700);
      window.Quest.burst(window.innerWidth / 2, window.innerHeight / 2, 70, { size: 9, power: 5, up: 3 });
      for (let i = 0; i < 5; i++) setTimeout(() => playTone([523, 659, 784, 1047][i % 4], 0.2), i * 160);
      openModal({
        badge: '♥', eyebrow: 'THE END · AND THE BEGINNING', title: '故事到这里，才刚刚开始',
        body: `<div class="story-ending">
          <p class="quote">${escapeHtml(texts[key]).replace(/\n/g, '<br>')}</p>
          <p style="text-align:center;color:var(--gold)">从 2025.07.08 开始，我们一起走了 ${daysTogether} 天。<br>往后的每一章，都想和你一起写 ♥</p>
        </div>`
      });
    }));
  }

  window.LoveStory = { openMenu, openChapter, onQuestFound, chapters: CHAPTERS, state: S };

  // 接到现有彩蛋系统：任何互动都可能推进当前章节。
  const originalInteract = window.interact;
  window.addEventListener('zone-interact', event => {
    setTimeout(() => onQuestFound(event.detail), 150);
  });

  const startBtn = document.getElementById('start-btn');
  if (startBtn) startBtn.addEventListener('click', () => setTimeout(() => {
    if (document.getElementById('hud-story')) return;
    const btn = document.createElement('button');
    btn.id = 'hud-story';
    btn.className = 'hud-btn story-btn';
    btn.title = '我们的故事';
    btn.innerHTML = '📖 <span>剧情</span>';
    btn.addEventListener('click', openMenu);
    const level = document.getElementById('hud-level');
    if (level) level.before(btn);
  }, 200));
})();
