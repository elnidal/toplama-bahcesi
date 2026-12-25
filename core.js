/* Shared Core: Profiles, Stars, Stickers, Confetti, Modals, Topic Router */
window.MathCore = (() => {
  'use strict';

  const STORAGE_KEY = 'toplama_bahcesi_v1';

  const STICKERS = [
    { icon: '🦋', name: 'Kelebek' },
    { icon: '🦄', name: 'Tekboynuz' },
    { icon: '🌈', name: 'Gökkuşağı' },
    { icon: '🧁', name: 'Kapkeyk' },
    { icon: '🐱', name: 'Minik Kedi' },
    { icon: '🌸', name: 'Bahar Çiçeği' },
    { icon: '🎀', name: 'Pembe Kurdele' },
    { icon: '🌟', name: 'Süper Yıldız' },
    { icon: '🐞', name: 'Uğur Böceği' },
    { icon: '🍓', name: 'Çilek' },
    { icon: '🎨', name: 'Boya Paleti' },
    { icon: '👑', name: 'Matematik Tacı' },
    { icon: '🐬', name: 'Yunus' },
    { icon: '🎈', name: 'Uçan Balon' },
    { icon: '🦊', name: 'Sevimli Tilki' },
    { icon: '🏆', name: 'Şampiyon Kupa' }
  ];

  const AVATAR_OPTIONS = ['🦋', '🦄', '🐱', '🌸', '🐰', '🐼', '🍓', '🌟'];

  const PRAISE_MESSAGES = [
    'Harika yaptın! 🎉',
    'Süpersin, doğru bildin! 🌟',
    'Aferin sana, çok kolay çözdün! 🦋',
    'Mükemmel! Matematik yıldızısın! ⭐',
    'Bravo! Bir yıldız daha kazandın! 🎀'
  ];

  const state = {
    profiles: [
      { name: '1. Öğrenci', avatar: '🦋', stars: 0, streak: 0, solved: 0 },
      { name: '2. Öğrenci', avatar: '🦄', stars: 0, streak: 0, solved: 0 }
    ],
    activeProfile: 0,
    activeTopic: 'addition' // 'addition' | 'subtraction' | 'muldiv' | 'numbers' | 'timemoney' | 'fracgeo'
  };

  const listeners = {
    profileChange: [],
    topicChange: []
  };

  let els = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.profiles) && saved.profiles.length === 2) {
        state.profiles = saved.profiles;
      }
      if (saved.activeProfile === 0 || saved.activeProfile === 1) {
        state.activeProfile = saved.activeProfile;
      }
      if (typeof saved.soundEnabled === 'boolean') {
        window.MathSound.setEnabled(saved.soundEnabled);
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        profiles: state.profiles,
        activeProfile: state.activeProfile,
        soundEnabled: window.MathSound.isEnabled()
      }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function currentProfile() {
    return state.profiles[state.activeProfile];
  }

  function renderProfiles() {
    if (!els) return;
    state.profiles.forEach((p, idx) => {
      const btn = idx === 0 ? els.profileBtn0 : els.profileBtn1;
      const av = idx === 0 ? els.profileAvatar0 : els.profileAvatar1;
      const nm = idx === 0 ? els.profileName0 : els.profileName1;
      const st = idx === 0 ? els.profileStars0 : els.profileStars1;
      btn.classList.toggle('active', state.activeProfile === idx);
      av.textContent = p.avatar;
      nm.textContent = p.name;
      st.textContent = `⭐ ${p.stars}`;
    });

    const cp = currentProfile();
    const unlockedCount = Math.min(STICKERS.length, Math.floor(cp.stars / 5));
    els.stickerCountBadge.textContent = String(unlockedCount);
    els.soundToggleBtn.textContent = window.MathSound.isEnabled() ? '🔊' : '🔇';

    const modStars = cp.stars % 5;
    document.querySelectorAll('.js-streak-pill').forEach(el => {
      el.textContent = `🔥 Seri: ${cp.streak}`;
    });
    document.querySelectorAll('.js-reward-text').forEach(el => {
      el.textContent = `${modStars} / 5 ⭐`;
    });
    document.querySelectorAll('.js-reward-fill').forEach(el => {
      el.style.width = `${(modStars / 5) * 100}%`;
    });
  }

  function awardStar() {
    const cp = currentProfile();
    const prevStickers = Math.floor(cp.stars / 5);
    cp.stars += 1;
    cp.streak += 1;
    cp.solved += 1;
    const newStickers = Math.floor(cp.stars / 5);
    saveState();
    renderProfiles();

    const praise = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
    let extra = '';
    if (newStickers > prevStickers && newStickers <= STICKERS.length) {
      const unlocked = STICKERS[newStickers - 1];
      extra = ` Yeni çıkartma kazandın: ${unlocked.icon} ${unlocked.name}!`;
      window.MathSound.sticker();
    } else {
      window.MathSound.success();
    }

    launchConfetti();
    return `${praise}${extra}`;
  }

  function launchConfetti() {
    const canvas = els && els.confettiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#f97316', '#8b5cf6', '#ec4899', '#22c55e', '#facc15', '#38bdf8'];
    const pieces = Array.from({ length: 65 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 8,
      size: 7 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1
    }));

    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.rot += p.vrot;
        p.life -= 0.014;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive && frames < 110) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  function openStickersModal() {
    const cp = currentProfile();
    const unlockedCount = Math.min(STICKERS.length, Math.floor(cp.stars / 5));
    els.stickersModalSub.textContent = `${cp.avatar} ${cp.name}: ${cp.stars} yıldızın ve ${unlockedCount} çıkartman var! (Her 5 yıldızda 1 çıkartma)`;

    els.stickersGrid.innerHTML = '';
    STICKERS.forEach((s, idx) => {
      const slot = document.createElement('div');
      const isUnlocked = idx < unlockedCount;
      slot.className = `sticker-slot ${isUnlocked ? 'unlocked' : 'locked'}`;
      slot.innerHTML = `<span>${isUnlocked ? s.icon : '🔒'}</span><span class="sticker-name">${isUnlocked ? s.name : `${(idx + 1) * 5} ⭐`}</span>`;
      els.stickersGrid.appendChild(slot);
    });
    els.stickersModal.classList.remove('hidden');
  }

  function openProfileModal() {
    els.inputName0.value = state.profiles[0].name;
    els.inputName1.value = state.profiles[1].name;

    [0, 1].forEach((idx) => {
      const container = idx === 0 ? els.avatarPicker0 : els.avatarPicker1;
      container.innerHTML = '';
      AVATAR_OPTIONS.forEach((emoji) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'avatar-opt' + (state.profiles[idx].avatar === emoji ? ' selected' : '');
        btn.textContent = emoji;
        btn.addEventListener('click', () => {
          container.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
        container.appendChild(btn);
      });
    });

    els.profileModal.classList.remove('hidden');
  }

  function setTopic(topicId) {
    state.activeTopic = topicId;
    els.topicButtons.forEach(btn => {
      const active = btn.dataset.topic === topicId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    els.additionView.classList.toggle('hidden', topicId !== 'addition');
    els.subtractionView.classList.toggle('hidden', topicId !== 'subtraction');
    els.activityView.classList.toggle('hidden', topicId === 'addition' || topicId === 'subtraction');

    listeners.topicChange.forEach(fn => fn(topicId));
  }

  function isModalOpen() {
    return (
      !els.profileModal.classList.contains('hidden') ||
      !els.stickersModal.classList.contains('hidden')
    );
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function init() {
    els = {
      profileBtn0: document.getElementById('profileBtn0'),
      profileBtn1: document.getElementById('profileBtn1'),
      profileAvatar0: document.getElementById('profileAvatar0'),
      profileAvatar1: document.getElementById('profileAvatar1'),
      profileName0: document.getElementById('profileName0'),
      profileName1: document.getElementById('profileName1'),
      profileStars0: document.getElementById('profileStars0'),
      profileStars1: document.getElementById('profileStars1'),
      editProfileBtn: document.getElementById('editProfileBtn'),
      stickersBtn: document.getElementById('stickersBtn'),
      stickerCountBadge: document.getElementById('stickerCountBadge'),
      soundToggleBtn: document.getElementById('soundToggleBtn'),

      topicButtons: document.querySelectorAll('.topic-pill'),
      additionView: document.getElementById('additionView'),
      subtractionView: document.getElementById('subtractionView'),
      activityView: document.getElementById('activityView'),

      stickersModal: document.getElementById('stickersModal'),
      closeStickersBtn: document.getElementById('closeStickersBtn'),
      stickersModalSub: document.getElementById('stickersModalSub'),
      stickersGrid: document.getElementById('stickersGrid'),

      profileModal: document.getElementById('profileModal'),
      closeProfileBtn: document.getElementById('closeProfileBtn'),
      profileForm: document.getElementById('profileForm'),
      inputName0: document.getElementById('inputName0'),
      inputName1: document.getElementById('inputName1'),
      avatarPicker0: document.getElementById('avatarPicker0'),
      avatarPicker1: document.getElementById('avatarPicker1'),

      confettiCanvas: document.getElementById('confettiCanvas')
    };

    loadState();
    renderProfiles();

    [els.profileBtn0, els.profileBtn1].forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeProfile = Number(btn.dataset.profile);
        saveState();
        window.MathSound.tap();
        renderProfiles();
        listeners.profileChange.forEach(fn => fn(state.activeProfile));
      });
    });

    els.editProfileBtn.addEventListener('click', openProfileModal);
    els.closeProfileBtn.addEventListener('click', () => els.profileModal.classList.add('hidden'));
    els.profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.profiles[0].name = els.inputName0.value.trim() || '1. Öğrenci';
      state.profiles[1].name = els.inputName1.value.trim() || '2. Öğrenci';
      const sel0 = els.avatarPicker0.querySelector('.avatar-opt.selected');
      const sel1 = els.avatarPicker1.querySelector('.avatar-opt.selected');
      if (sel0) state.profiles[0].avatar = sel0.textContent;
      if (sel1) state.profiles[1].avatar = sel1.textContent;
      saveState();
      renderProfiles();
      els.profileModal.classList.add('hidden');
    });

    els.stickersBtn.addEventListener('click', openStickersModal);
    els.closeStickersBtn.addEventListener('click', () => els.stickersModal.classList.add('hidden'));

    els.soundToggleBtn.addEventListener('click', () => {
      window.MathSound.setEnabled(!window.MathSound.isEnabled());
      saveState();
      renderProfiles();
      if (window.MathSound.isEnabled()) window.MathSound.tap();
    });

    els.topicButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        window.MathSound.tap();
        setTopic(btn.dataset.topic);
      });
    });

    [els.stickersModal, els.profileModal].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isModalOpen()) {
        els.profileModal.classList.add('hidden');
        els.stickersModal.classList.add('hidden');
      }
    });
  }

  return {
    init,
    getActiveTopic: () => state.activeTopic,
    setTopic,
    awardStar,
    renderProfiles,
    isModalOpen,
    randInt,
    shuffle,
    onTopicChange: (fn) => listeners.topicChange.push(fn)
  };
})();
