(() => {
  'use strict';

  const STORAGE_KEY = 'toplama_bahcesi_v1';

  // Exact problems from the user's 2nd-grade worksheet photo (IMG_9057)
  // including 21 + 25 + 14 (carry) and 34 + 10 + 42!
  const WORKSHEET_PROBLEMS = [
    [24, 12, 31],
    [23, 13, 11],
    [43, 14, 12],
    [34, 10, 42],
    [24, 14, 31],
    [21, 25, 14], // Eldeli! (1 + 5 + 4 = 10)
    [50, 15, 12],
    [35, 10, 23],
    [21, 22, 35],
    [20, 12, 13],
    [33, 12, 22]
  ];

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
    { icon: '👑', name: 'Matematik Tacı' }
  ];

  const AVATAR_OPTIONS = ['🦋', '🦄', '🐱', '🌸', '🐰', '🐼', '🍓', '🌟'];

  const PRAISE_MESSAGES = [
    'Harika yaptın! 🎉',
    'Süpersin, doğru bildin! 🌟',
    'Aferin sana, çok kolay çözdün! 🦋',
    'Mükemmel! Matematik yıldızısın! ⭐',
    'Bravo! Bir yıldız daha kazandın! 🎀'
  ];

  // State
  const state = {
    profiles: [
      { name: '1. Öğrenci', avatar: '🦋', stars: 0, streak: 0, solved: 0 },
      { name: '2. Öğrenci', avatar: '🦄', stars: 0, streak: 0, solved: 0 }
    ],
    activeProfile: 0,
    mode: 'guided', // 'guided' | 'practice'
    level: 'three_no_carry', // 'worksheet' | 'two_no_carry' | 'three_no_carry' | 'three_carry' | 'mixed'
    worksheetIndex: 0,
    questionNumber: 1,
    addends: [24, 12, 31],
    // Problem math breakdown
    onesDigits: [],
    tensDigits: [],
    onesSum: 0,
    onesAnswer: 0,
    carryValue: 0,
    tensAnswer: 0,
    totalAnswer: 0,
    // Interactive state
    step: 'ones', // 'ones' | 'tens' | 'done'
    activeField: 'ones', // 'ones' | 'carry' | 'tens'
    userOnes: '',
    userCarry: '',
    userTens: '',
    hintRevealed: false,
    beadsMode: false,
    countedBeads: 0,
    showBlocks: true,
    solvedCurrent: false
  };

  // DOM refs
  const els = {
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

    modeTabs: document.querySelectorAll('.mode-tab'),
    levelPills: document.querySelectorAll('.level-pill'),
    questionCounter: document.getElementById('questionCounter'),
    streakPill: document.getElementById('streakPill'),
    showBlocksToggle: document.getElementById('showBlocksToggle'),
    skipBtn: document.getElementById('skipBtn'),

    guideBanner: document.getElementById('guideBanner'),
    guideMascot: document.getElementById('guideMascot'),
    guideStepTag: document.getElementById('guideStepTag'),
    guideMessage: document.getElementById('guideMessage'),

    colHeadTens: document.getElementById('colHeadTens'),
    colHeadOnes: document.getElementById('colHeadOnes'),
    carryBox: document.getElementById('carryBox'),
    carryVal: document.getElementById('carryVal'),
    addendsContainer: document.getElementById('addendsContainer'),
    tensInput: document.getElementById('tensInput'),
    tensInputVal: document.getElementById('tensInputVal'),
    onesInput: document.getElementById('onesInput'),
    onesInputVal: document.getElementById('onesInputVal'),
    flyingCarry: document.getElementById('flyingCarry'),

    helperTitleIcon: document.getElementById('helperTitleIcon'),
    helperTitleText: document.getElementById('helperTitleText'),
    stepBreakdown: document.getElementById('stepBreakdown'),
    hintBtn: document.getElementById('hintBtn'),
    countBeadsBtn: document.getElementById('countBeadsBtn'),
    blocksCard: document.getElementById('blocksCard'),
    blocksStage: document.getElementById('blocksStage'),
    bundleCallout: document.getElementById('bundleCallout'),

    feedbackBar: document.getElementById('feedbackBar'),
    feedbackText: document.getElementById('feedbackText'),
    nextQuestionBtn: document.getElementById('nextQuestionBtn'),

    numpadTargetLabel: document.getElementById('numpadTargetLabel'),
    numKeys: document.querySelectorAll('.num-key[data-num]'),
    clearKey: document.getElementById('clearKey'),
    checkKey: document.getElementById('checkKey'),
    rewardProgressText: document.getElementById('rewardProgressText'),
    rewardBarFill: document.getElementById('rewardBarFill'),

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

  // Persistence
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

  // Random integer inclusive
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Problem Generator (2nd grade Turkish curriculum: sum <= 99)
  function generateProblem(level) {
    if (level === 'worksheet') {
      const prob = WORKSHEET_PROBLEMS[state.worksheetIndex % WORKSHEET_PROBLEMS.length];
      state.worksheetIndex += 1;
      return [...prob];
    }

    if (level === 'two_no_carry') {
      const o1 = randInt(1, 6);
      const o2 = randInt(1, 9 - o1);
      const t1 = randInt(1, 5);
      const t2 = randInt(1, 9 - t1);
      return [t1 * 10 + o1, t2 * 10 + o2];
    }

    if (level === 'three_no_carry') {
      // Ones sum <= 9, tens sum <= 9
      for (let tries = 0; tries < 50; tries++) {
        const o1 = randInt(0, 5);
        const o2 = randInt(0, 5);
        const o3 = randInt(0, 5);
        if (o1 + o2 + o3 > 9 || (o1 === 0 && o2 === 0 && o3 === 0)) continue;
        const t1 = randInt(1, 5);
        const t2 = randInt(1, 4);
        const t3 = randInt(1, 4);
        if (t1 + t2 + t3 > 9) continue;
        return [t1 * 10 + o1, t2 * 10 + o2, t3 * 10 + o3];
      }
      return [24, 12, 31];
    }

    if (level === 'three_carry') {
      // Ones sum between 10 and 19 (carry = 1), tens sum + 1 <= 9
      for (let tries = 0; tries < 80; tries++) {
        const o1 = randInt(1, 8);
        const o2 = randInt(2, 8);
        const o3 = randInt(1, 8);
        const os = o1 + o2 + o3;
        if (os < 10 || os > 19) continue;
        const t1 = randInt(1, 4);
        const t2 = randInt(1, 3);
        const t3 = randInt(1, 3);
        if (t1 + t2 + t3 + 1 > 9) continue;
        return [t1 * 10 + o1, t2 * 10 + o2, t3 * 10 + o3];
      }
      return [21, 25, 14];
    }

    // mixed
    return Math.random() < 0.5 ? generateProblem('three_no_carry') : generateProblem('three_carry');
  }

  function loadProblem(addends) {
    state.addends = addends;
    state.onesDigits = addends.map(n => n % 10);
    state.tensDigits = addends.map(n => Math.floor(n / 10));
    state.onesSum = state.onesDigits.reduce((a, b) => a + b, 0);
    state.onesAnswer = state.onesSum % 10;
    state.carryValue = Math.floor(state.onesSum / 10);
    const tensRaw = state.tensDigits.reduce((a, b) => a + b, 0) + state.carryValue;
    state.tensAnswer = tensRaw;
    state.totalAnswer = addends.reduce((a, b) => a + b, 0);

    state.step = 'ones';
    state.activeField = 'ones';
    state.userOnes = '';
    state.userCarry = '';
    state.userTens = '';
    state.hintRevealed = false;
    state.beadsMode = false;
    state.countedBeads = 0;
    state.solvedCurrent = false;

    els.feedbackBar.className = 'feedback-bar hidden';
    els.nextQuestionBtn.classList.add('hidden');
    els.bundleCallout.classList.add('hidden');
    els.flyingCarry.classList.remove('animate');

    renderAll();
  }

  // Render Header & Profiles
  function renderProfiles() {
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
    els.streakPill.textContent = `🔥 Seri: ${cp.streak}`;

    const modStars = cp.stars % 5;
    els.rewardProgressText.textContent = `${modStars} / 5 ⭐`;
    els.rewardBarFill.style.width = `${(modStars / 5) * 100}%`;
    els.soundToggleBtn.textContent = window.MathSound.isEnabled() ? '🔊' : '🔇';
  }

  // Render Vertical Addition Card
  function renderMathCard() {
    const isGuided = state.mode === 'guided';
    const isOnesStep = isGuided && state.step === 'ones';
    const isTensStep = isGuided && state.step === 'tens';

    // Column headers highlight
    els.colHeadOnes.classList.toggle('active-col', state.activeField === 'ones' || isOnesStep);
    els.colHeadTens.classList.toggle('active-col', state.activeField === 'tens' || state.activeField === 'carry' || isTensStep);

    // Addends rows
    els.addendsContainer.innerHTML = '';
    state.addends.forEach((num, idx) => {
      const tens = Math.floor(num / 10);
      const ones = num % 10;
      const isLast = idx === state.addends.length - 1;

      const row = document.createElement('div');
      row.className = 'addend-row';

      const plus = document.createElement('div');
      plus.className = 'plus-sign';
      plus.textContent = isLast ? '+' : '';

      const tensCell = document.createElement('div');
      tensCell.className = 'digit-cell tens-digit';
      tensCell.textContent = String(tens);
      if (isOnesStep) tensCell.classList.add('dimmed');
      if (isTensStep || (!isGuided && state.activeField === 'tens')) tensCell.classList.add('highlighted');

      const onesCell = document.createElement('div');
      onesCell.className = 'digit-cell ones-digit';
      onesCell.textContent = String(ones);
      if (isTensStep) onesCell.classList.add('dimmed');
      if (isOnesStep || (!isGuided && state.activeField === 'ones')) onesCell.classList.add('highlighted');

      row.append(plus, tensCell, onesCell);
      els.addendsContainer.appendChild(row);
    });

    // Carry Box
    const showCarryVal = isGuided
      ? (state.step !== 'ones' && state.carryValue > 0 ? `+${state.carryValue}` : '')
      : (state.userCarry ? `+${state.userCarry}` : '');

    els.carryVal.textContent = showCarryVal;
    els.carryBox.classList.toggle('has-carry', Boolean(showCarryVal));
    els.carryBox.classList.toggle('active-input', !isGuided && state.activeField === 'carry' && !state.solvedCurrent);

    // Answer inputs
    els.onesInputVal.textContent = state.userOnes;
    els.tensInputVal.textContent = state.userTens;

    els.onesInput.classList.remove('active-input', 'correct-input', 'locked');
    els.tensInput.classList.remove('active-input', 'correct-input', 'locked');

    if (state.solvedCurrent) {
      els.onesInput.classList.add('correct-input');
      els.tensInput.classList.add('correct-input');
    } else if (isGuided) {
      if (state.step === 'ones') {
        els.onesInput.classList.add('active-input');
        els.tensInput.classList.add('locked');
      } else if (state.step === 'tens') {
        els.onesInput.classList.add('correct-input');
        els.tensInput.classList.add('active-input');
      }
    } else {
      if (state.activeField === 'ones') els.onesInput.classList.add('active-input');
      if (state.activeField === 'tens') els.tensInput.classList.add('active-input');
    }

    // Question Counter
    if (state.level === 'worksheet') {
      const idx = ((state.worksheetIndex - 1 + WORKSHEET_PROBLEMS.length) % WORKSHEET_PROBLEMS.length) + 1;
      els.questionCounter.textContent = `Ödev Sorusu ${idx} / ${WORKSHEET_PROBLEMS.length}`;
    } else {
      els.questionCounter.textContent = `Soru ${state.questionNumber}`;
    }
  }

  // Render Guide Banner & Numpad Target
  function renderGuideAndNumpad() {
    els.guideBanner.className = 'guide-banner';
    els.numpadTargetLabel.className = 'numpad-target-label';

    if (state.solvedCurrent) {
      els.guideBanner.classList.add('step-done');
      els.guideMascot.textContent = '🎉';
      els.guideStepTag.textContent = 'TAMAMLANDI!';
      els.guideMessage.textContent = `${state.addends.join(' + ')} = ${state.totalAnswer}! Harika çözdün!`;
      els.numpadTargetLabel.textContent = 'Sonraki soruya geçebilirsin →';
      return;
    }

    if (state.mode === 'guided') {
      if (state.step === 'ones') {
        els.guideMascot.textContent = '🦉';
        els.guideStepTag.textContent = 'ADIM 1 • BİRLER BASAMAĞI';
        const expr = state.onesDigits.join(' + ');
        els.guideMessage.textContent = `Önce sağdaki turuncu sütunu (Birler) toplayalım: ${expr} kaç eder? Birler basamağına yaz!`;
        els.numpadTargetLabel.textContent = 'Turuncu kutuya (Birler) yaz:';
      } else if (state.step === 'tens') {
        els.guideBanner.classList.add('step-tens');
        els.guideMascot.textContent = '🌟';
        els.guideStepTag.textContent = state.carryValue > 0
          ? 'ADIM 2 • ONLAR BASAMAĞI (ELDEYİ UNUTMA!)'
          : 'ADIM 2 • ONLAR BASAMAĞI';
        const parts = state.carryValue > 0
          ? [`Elde ${state.carryValue}`, ...state.tensDigits]
          : [...state.tensDigits];
        els.guideMessage.textContent = `Şimdi mavi sütunu (Onlar) toplayalım: ${parts.join(' + ')} kaç eder?`;
        els.numpadTargetLabel.textContent = 'Mavi kutuya (Onlar) yaz:';
        els.numpadTargetLabel.classList.add('tens-mode');
      }
    } else {
      // Practice mode
      if (state.activeField === 'ones') {
        els.guideMascot.textContent = '✏️';
        els.guideStepTag.textContent = 'KENDİN ÇÖZ • BİRLER';
        els.guideMessage.textContent = 'Önce Birler basamağını yaz, elde varsa ELDE kutusuna dokunabilirsin.';
        els.numpadTargetLabel.textContent = 'Birler basamağına yaz:';
      } else if (state.activeField === 'carry') {
        els.guideBanner.classList.add('step-carry');
        els.guideMascot.textContent = '✨';
        els.guideStepTag.textContent = 'ELDE KUTUSU';
        els.guideMessage.textContent = 'Birler toplamı 10 veya daha büyükse elde gelen onluğu buraya yaz!';
        els.numpadTargetLabel.textContent = 'Elde kutusuna yaz:';
        els.numpadTargetLabel.classList.add('carry-mode');
      } else {
        els.guideBanner.classList.add('step-tens');
        els.guideMascot.textContent = '✏️';
        els.guideStepTag.textContent = 'KENDİN ÇÖZ • ONLAR';
        els.guideMessage.textContent = 'Şimdi Onlar basamağını toplayıp mavi kutuya yaz ve Kontrol’e bas!';
        els.numpadTargetLabel.textContent = 'Onlar basamağına yaz:';
        els.numpadTargetLabel.classList.add('tens-mode');
      }
    }
  }

  // Render Step-by-Step Helper (Pairing strategy for 3-addend addition + Interactive Beads)
  function renderHelper() {
    const isTens = (state.mode === 'guided' && state.step === 'tens') ||
                   (state.mode === 'practice' && state.activeField === 'tens');
    const activeDigits = isTens
      ? (state.carryValue > 0 && (state.mode === 'guided' || state.userCarry)
          ? [state.carryValue, ...state.tensDigits]
          : [...state.tensDigits])
      : [...state.onesDigits];

    els.stepBreakdown.innerHTML = '';

    if (state.beadsMode) {
      els.helperTitleIcon.textContent = '👆';
      els.helperTitleText.textContent = isTens
        ? 'Onlar Noktalarına Dokunarak Say'
        : 'Birler Noktalarına Dokunarak Say';

      const area = document.createElement('div');
      area.className = 'beads-area';

      let totalDots = 0;
      activeDigits.forEach((digit, rowIdx) => {
        const group = document.createElement('div');
        group.className = 'bead-group';

        const lbl = document.createElement('span');
        lbl.className = 'bead-label';
        lbl.textContent = (isTens && state.carryValue > 0 && rowIdx === 0 && (state.mode === 'guided' || state.userCarry))
          ? `+${digit}`
          : String(digit);

        const row = document.createElement('div');
        row.className = 'bead-row';

        if (digit === 0) {
          const zeroTxt = document.createElement('span');
          zeroTxt.className = 'step-note';
          zeroTxt.textContent = '(sıfır — nokta yok)';
          row.appendChild(zeroTxt);
        } else {
          for (let i = 0; i < digit; i++) {
            totalDots++;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'bead-dot' + (isTens ? ' tens-bead' : '');
            dot.addEventListener('click', () => {
              if (!dot.classList.contains('counted')) {
                state.countedBeads += 1;
                dot.classList.add('counted');
                dot.textContent = String(state.countedBeads);
                window.MathSound.tap();
                updateBeadCounter(totalEl);
              }
            });
            row.appendChild(dot);
          }
        }

        group.append(lbl, row);
        area.appendChild(group);
      });

      const totalEl = document.createElement('div');
      totalEl.className = 'bead-counter-total';
      updateBeadCounter(totalEl);
      area.appendChild(totalEl);

      els.stepBreakdown.appendChild(area);
      els.countBeadsBtn.textContent = '🧮 Adımlara Dön';
      return;
    }

    els.countBeadsBtn.textContent = '👆 Noktaları Say';
    els.helperTitleIcon.textContent = '🧮';
    els.helperTitleText.textContent = isTens ? 'Onları İkişer İkişer Topla' : 'Birleri İkişer İkişer Topla';

    const chipClass = isTens ? 'tens-chip' : 'ones-chip';

    if (state.hintRevealed) {
      // Show explicit pairing steps! e.g. 1 + 5 = 6, sonra 6 + 4 = 10
      let running = activeDigits[0];
      for (let i = 1; i < activeDigits.length; i++) {
        const nextVal = activeDigits[i];
        const newSum = running + nextVal;
        const chip = document.createElement('div');
        chip.className = `step-chip ${chipClass}`;
        chip.innerHTML = `<span class="step-expr">${running} + ${nextVal} = <strong>${newSum}</strong></span><span class="step-note">${i}. adım</span>`;
        els.stepBreakdown.appendChild(chip);
        running = newSum;
      }

      if (!isTens && state.carryValue > 0) {
        const carryChip = document.createElement('div');
        carryChip.className = 'step-chip carry-chip';
        carryChip.innerHTML = `<span>Toplam <strong>${state.onesSum}</strong> → Birler’e <strong>${state.onesAnswer}</strong> yaz, <strong>+${state.carryValue}</strong> elde!</span>`;
        els.stepBreakdown.appendChild(carryChip);
      }
    } else {
      // Gentle prompt without spoiling the answer
      const chip = document.createElement('div');
      chip.className = `step-chip ${chipClass}`;
      if (activeDigits.length >= 3) {
        chip.innerHTML = `<span class="step-expr">Önce ${activeDigits[0]} + ${activeDigits[1]}</span><span class="step-note">sonra + ${activeDigits.slice(2).join(' + ')}</span>`;
      } else {
        chip.innerHTML = `<span class="step-expr">${activeDigits.join(' + ')} = ?</span><span class="step-note">Zorlanırsan ipucuna bas</span>`;
      }
      els.stepBreakdown.appendChild(chip);
    }
  }

  function updateBeadCounter(el) {
    el.textContent = state.countedBeads > 0
      ? `Saydığın toplam: ${state.countedBeads}`
      : 'Noktalara tek tek dokunarak say!';
  }

  // Render Ten-Rods and Unit-Cubes
  function renderBlocks() {
    els.blocksCard.classList.toggle('hidden', !state.showBlocks);
    if (!state.showBlocks) return;

    const isGuided = state.mode === 'guided';
    els.blocksStage.className = 'blocks-stage';
    if (isGuided && state.step === 'ones') els.blocksStage.classList.add('dim-tens');
    if (isGuided && state.step === 'tens') els.blocksStage.classList.add('dim-ones');

    els.blocksStage.innerHTML = '';

    const bundledNow = (isGuided && state.step !== 'ones' && state.carryValue > 0) || state.solvedCurrent;
    let bundledRemaining = bundledNow ? state.carryValue * 10 : 0;

    state.addends.forEach((num) => {
      const tens = Math.floor(num / 10);
      const ones = num % 10;

      const row = document.createElement('div');
      row.className = 'block-row';

      const numLbl = document.createElement('div');
      numLbl.className = 'block-row-num';
      numLbl.textContent = String(num);

      const rodsWrap = document.createElement('div');
      rodsWrap.className = 'rods-wrap';
      for (let i = 0; i < tens; i++) {
        const rod = document.createElement('span');
        rod.className = 'ten-rod';
        rodsWrap.appendChild(rod);
      }

      const cubesWrap = document.createElement('div');
      cubesWrap.className = 'cubes-wrap';
      for (let i = 0; i < ones; i++) {
        const cube = document.createElement('span');
        cube.className = 'one-cube';
        if (bundledRemaining > 0) {
          cube.classList.add('bundled');
          bundledRemaining--;
        }
        cubesWrap.appendChild(cube);
      }

      row.append(numLbl, rodsWrap, cubesWrap);
      els.blocksStage.appendChild(row);
    });

    // If carry happened, show the newly created carry rod row!
    if (bundledNow && state.carryValue > 0) {
      const carryRow = document.createElement('div');
      carryRow.className = 'block-row';
      carryRow.style.borderColor = '#f59e0b';
      carryRow.style.background = '#fffbeb';

      const lbl = document.createElement('div');
      lbl.className = 'block-row-num';
      lbl.style.color = '#b45309';
      lbl.textContent = 'Elde';

      const rodsWrap = document.createElement('div');
      rodsWrap.className = 'rods-wrap';
      for (let i = 0; i < state.carryValue; i++) {
        const rod = document.createElement('span');
        rod.className = 'ten-rod carry-rod';
        rodsWrap.appendChild(rod);
      }

      const info = document.createElement('div');
      info.className = 'step-note';
      info.style.color = '#b45309';
      info.textContent = `+${state.carryValue} onluk geldi!`;

      carryRow.append(lbl, rodsWrap, info);
      els.blocksStage.appendChild(carryRow);
      els.bundleCallout.classList.remove('hidden');
    } else {
      els.bundleCallout.classList.add('hidden');
    }
  }

  function renderAll() {
    renderProfiles();
    renderMathCard();
    renderGuideAndNumpad();
    renderHelper();
    renderBlocks();
  }

  // Trigger Carry Flying Animation
  function animateCarry() {
    els.flyingCarry.textContent = `+${state.carryValue}`;
    els.flyingCarry.classList.remove('animate');
    void els.flyingCarry.offsetWidth;
    els.flyingCarry.classList.add('animate');
    window.MathSound.carryWhoosh();
  }

  // Input Handling
  function handleDigitInput(digitStr) {
    if (state.solvedCurrent) return;
    window.MathSound.tap();

    if (state.mode === 'guided') {
      if (state.step === 'ones') {
        state.userOnes = digitStr;
        renderMathCard();
        checkGuidedStep();
      } else if (state.step === 'tens') {
        state.userTens = digitStr;
        renderMathCard();
        checkGuidedStep();
      }
      return;
    }

    // Practice mode
    if (state.activeField === 'ones') {
      state.userOnes = digitStr;
      // Auto-advance to tens for smoothness (user can always click carry or ones)
      state.activeField = 'tens';
    } else if (state.activeField === 'carry') {
      state.userCarry = digitStr;
      state.activeField = 'tens';
    } else if (state.activeField === 'tens') {
      state.userTens = digitStr;
    }
    hideFeedback();
    renderAll();
  }

  function handleClear() {
    if (state.solvedCurrent) return;
    window.MathSound.tap();
    if (state.mode === 'guided') {
      if (state.step === 'ones') state.userOnes = '';
      if (state.step === 'tens') state.userTens = '';
    } else {
      if (state.activeField === 'ones') state.userOnes = '';
      else if (state.activeField === 'carry') state.userCarry = '';
      else if (state.activeField === 'tens') {
        if (state.userTens) state.userTens = '';
        else state.activeField = 'ones';
      }
    }
    hideFeedback();
    renderAll();
  }

  function shakeInput(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 450);
  }

  function showFeedback(type, message, showNext = false) {
    els.feedbackBar.className = `feedback-bar ${type}`;
    els.feedbackText.textContent = message;
    els.nextQuestionBtn.classList.toggle('hidden', !showNext);
  }

  function hideFeedback() {
    els.feedbackBar.className = 'feedback-bar hidden';
  }

  function checkGuidedStep() {
    if (state.step === 'ones') {
      if (state.userOnes === '') return;
      const val = Number(state.userOnes);
      if (val === state.onesAnswer) {
        // Correct ones digit!
        state.step = 'tens';
        state.activeField = 'tens';
        state.hintRevealed = false;
        state.beadsMode = false;
        state.countedBeads = 0;

        if (state.carryValue > 0) {
          animateCarry();
          showFeedback(
            'success',
            `Süper! ${state.onesDigits.join(' + ')} = ${state.onesSum}. Birler'e ${state.onesAnswer} yazdık, elde +${state.carryValue} Onlar'a uçtu! ✨`,
            false
          );
        } else {
          window.MathSound.stepOk();
          showFeedback(
            'success',
            `Harika! ${state.onesDigits.join(' + ')} = ${state.onesSum}. Şimdi Onlar basamağını toplayalım!`,
            false
          );
        }
        renderAll();
      } else {
        window.MathSound.gentleTryAgain();
        shakeInput(els.onesInput);
        const hintMsg = state.carryValue > 0
          ? `Tekrar deneyelim! ${state.onesDigits.join(' + ')} toplamının sadece birler basamağını (son rakamını) yaz.`
          : `Tekrar deneyelim! ${state.onesDigits.join(' + ')} kaç eder? İstersen "Noktaları Say" butonunu kullanabilirsin.`;
        showFeedback('try-again', hintMsg, false);
        setTimeout(() => {
          if (state.step === 'ones') {
            state.userOnes = '';
            renderMathCard();
          }
        }, 480);
      }
      return;
    }

    if (state.step === 'tens') {
      if (state.userTens === '') return;
      const val = Number(state.userTens);
      if (val === state.tensAnswer) {
        completeProblem();
      } else {
        window.MathSound.gentleTryAgain();
        shakeInput(els.tensInput);
        const parts = state.carryValue > 0
          ? `Elde ${state.carryValue} + ${state.tensDigits.join(' + ')}`
          : state.tensDigits.join(' + ');
        showFeedback(
          'try-again',
          `Çok yaklaştın! ${parts} işlemini dikkatlice tekrar sayalım. (İpucu butonuna basabilirsin 💡)`,
          false
        );
        setTimeout(() => {
          if (state.step === 'tens') {
            state.userTens = '';
            renderMathCard();
          }
        }, 480);
      }
    }
  }

  function checkPracticeAnswer() {
    if (state.solvedCurrent) {
      goToNextQuestion();
      return;
    }
    if (state.mode === 'guided') {
      checkGuidedStep();
      return;
    }

    if (state.userOnes === '' || state.userTens === '') {
      window.MathSound.gentleTryAgain();
      showFeedback('try-again', 'Hem Birler hem Onlar basamağını dolduralım! 😊', false);
      if (state.userOnes === '') state.activeField = 'ones';
      else state.activeField = 'tens';
      renderAll();
      return;
    }

    const onesOk = Number(state.userOnes) === state.onesAnswer;
    const tensOk = Number(state.userTens) === state.tensAnswer;

    if (onesOk && tensOk) {
      if (state.carryValue > 0 && !state.userCarry) {
        state.userCarry = String(state.carryValue);
      }
      completeProblem();
    } else if (!onesOk) {
      window.MathSound.gentleTryAgain();
      shakeInput(els.onesInput);
      state.activeField = 'ones';
      showFeedback(
        'try-again',
        `Birler basamağını tekrar kontrol edelim: ${state.onesDigits.join(' + ')} = ?`,
        false
      );
      renderAll();
    } else {
      window.MathSound.gentleTryAgain();
      shakeInput(els.tensInput);
      state.activeField = 'tens';
      const msg = state.carryValue > 0
        ? `Birler doğru! Ama Onlar basamağında Elde +${state.carryValue} eklemeyi unutmuş olabilir misin?`
        : `Birler doğru! Şimdi Onlar basamağını (${state.tensDigits.join(' + ')}) tekrar sayalım.`;
      showFeedback('try-again', msg, false);
      renderAll();
    }
  }

  function completeProblem() {
    state.solvedCurrent = true;
    state.step = 'done';

    const cp = currentProfile();
    const prevStickers = Math.floor(cp.stars / 5);
    cp.stars += 1;
    cp.streak += 1;
    cp.solved += 1;
    const newStickers = Math.floor(cp.stars / 5);
    saveState();

    const praise = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
    let extra = '';
    if (newStickers > prevStickers && newStickers <= STICKERS.length) {
      const unlocked = STICKERS[newStickers - 1];
      extra = ` Yeni çıkartma kazandın: ${unlocked.icon} ${unlocked.name}!`;
      window.MathSound.sticker();
    } else {
      window.MathSound.success();
    }

    showFeedback('success', `${praise}${extra}`, true);
    renderAll();
    launchConfetti();
  }

  function goToNextQuestion() {
    state.questionNumber += 1;
    loadProblem(generateProblem(state.level));
  }

  // Confetti Celebration
  function launchConfetti() {
    const canvas = els.confettiCanvas;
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

  // Modals: Stickers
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

  // Modals: Profile Editor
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

  // Event Bindings
  function bindEvents() {
    // Profiles
    [els.profileBtn0, els.profileBtn1].forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeProfile = Number(btn.dataset.profile);
        saveState();
        window.MathSound.tap();
        renderProfiles();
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

    // Stickers
    els.stickersBtn.addEventListener('click', openStickersModal);
    els.closeStickersBtn.addEventListener('click', () => els.stickersModal.classList.add('hidden'));

    // Sound toggle
    els.soundToggleBtn.addEventListener('click', () => {
      window.MathSound.setEnabled(!window.MathSound.isEnabled());
      saveState();
      renderProfiles();
      if (window.MathSound.isEnabled()) window.MathSound.tap();
    });

    // Mode tabs
    els.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.mode = tab.dataset.mode;
        els.modeTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        window.MathSound.tap();
        // Reset current problem state cleanly for the new mode
        loadProblem([...state.addends]);
      });
    });

    // Level pills
    els.levelPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.level = pill.dataset.level;
        if (state.level === 'worksheet') state.worksheetIndex = 0;
        els.levelPills.forEach(p => p.classList.toggle('active', p === pill));
        window.MathSound.tap();
        state.questionNumber = 1;
        loadProblem(generateProblem(state.level));
      });
    });

    // Blocks toggle & Skip
    els.showBlocksToggle.addEventListener('change', () => {
      state.showBlocks = els.showBlocksToggle.checked;
      renderBlocks();
    });

    els.skipBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

    // Direct field clicks (useful in Practice mode)
    els.onesInput.addEventListener('click', () => {
      if (state.mode === 'practice' && !state.solvedCurrent) {
        state.activeField = 'ones';
        renderAll();
      }
    });

    els.tensInput.addEventListener('click', () => {
      if (state.mode === 'practice' && !state.solvedCurrent) {
        state.activeField = 'tens';
        renderAll();
      }
    });

    els.carryBox.addEventListener('click', () => {
      if (state.mode === 'practice' && !state.solvedCurrent) {
        state.activeField = 'carry';
        renderAll();
      }
    });

    // Helper buttons
    els.hintBtn.addEventListener('click', () => {
      window.MathSound.tap();
      state.beadsMode = false;
      state.hintRevealed = true;
      renderHelper();
    });

    els.countBeadsBtn.addEventListener('click', () => {
      window.MathSound.tap();
      state.beadsMode = !state.beadsMode;
      state.countedBeads = 0;
      renderHelper();
    });

    // Numpad
    els.numKeys.forEach((key) => {
      key.addEventListener('click', () => handleDigitInput(key.dataset.num));
    });
    els.clearKey.addEventListener('click', handleClear);
    els.checkKey.addEventListener('click', checkPracticeAnswer);
    els.nextQuestionBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

    // Physical keyboard support
    window.addEventListener('keydown', (e) => {
      if (!els.profileModal.classList.contains('hidden') || !els.stickersModal.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          els.profileModal.classList.add('hidden');
          els.stickersModal.classList.add('hidden');
        }
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigitInput(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (state.solvedCurrent) goToNextQuestion();
        else checkPracticeAnswer();
      }
    });

    // Close modals on backdrop click
    [els.stickersModal, els.profileModal].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });
  }

  // Init
  loadState();
  bindEvents();
  // Start with the first problem from their worksheet so it feels immediately familiar!
  state.level = 'worksheet';
  els.levelPills.forEach(p => p.classList.toggle('active', p.dataset.level === 'worksheet'));
  loadProblem(generateProblem('worksheet'));
})();
