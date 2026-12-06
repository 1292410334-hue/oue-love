/* ===== HUD 收纳：把后来加的功能按钮收进「更多」抽屉，避免手机上挤成一排 ===== */
(() => {
  'use strict';

  const COLLAPSE = [
    { id: 'hud-photo', icon: '📷', label: '照片' },
    { id: 'hud-extra', icon: '💖', label: '心意' },
    { id: 'hud-diary', icon: '📖', label: '日记' },
    { id: 'hud-collect', icon: '🧩', label: '收藏' },
    { id: 'hud-modes', icon: '✨', label: '模式' },
    { id: 'hud-story', icon: '📖', label: '剧情' },
    { id: 'hud-letter', icon: '💌', label: '终极惊喜' }
  ];

  const startBtn = document.getElementById('start-btn');
  if (!startBtn) return;
  startBtn.addEventListener('click', () => setTimeout(setup, 260));

  function setup() {
    if (document.getElementById('hud-more')) return;
    const actions = document.querySelector('.hud-actions');
    if (!actions) return;

    const more = document.createElement('div');
    more.className = 'hud-more';
    more.id = 'hud-more';
    const toggle = document.createElement('button');
    toggle.className = 'hud-btn more-toggle';
    toggle.id = 'more-toggle';
    toggle.title = '更多功能';
    toggle.innerHTML = '⋯ <span>更多</span>';
    const menu = document.createElement('div');
    menu.className = 'more-menu';
    menu.id = 'more-menu';
    menu.hidden = true;

    toggle.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      playTone(660, 0.06);
    });

    more.appendChild(menu);
    more.appendChild(toggle);
    actions.appendChild(more);

    // 把已存在的按钮搬进抽屉；尚未创建的按钮由定时器持续接管。
    tidy();
    const timer = setInterval(() => {
      tidy();
      if (document.querySelectorAll('.hud-actions > .hud-btn').length >= 4) clearInterval(timer);
    }, 200);
    setTimeout(() => clearInterval(timer), 4000);

    document.addEventListener('click', event => {
      if (!event.target.closest('#hud-more') && !menu.hidden) menu.hidden = true;
    });
  }

  function tidy() {
    const menu = document.getElementById('more-menu');
    if (!menu) return;
    let moved = 0;
    COLLAPSE.forEach(item => {
      const btn = document.getElementById(item.id);
      if (!btn || btn.parentElement === menu) return;
      // 保留原有点击事件：cloneNode 会丢事件，所以直接搬移节点。
      btn.classList.remove('hud-btn');
      btn.classList.add('more-item');
      btn.innerHTML = `${item.icon} ${item.label}`;
      menu.appendChild(btn);
      moved++;
    });
    if (moved) {
      const count = document.querySelectorAll('.more-item').length;
      const toggle = document.getElementById('more-toggle');
      if (toggle) toggle.title = `更多功能（${count} 项）`;
    }
  }
})();
