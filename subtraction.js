/* Module 2: Alt Alta Çıkarma (Onluk Bozmadan & Onluk Bozarak) */
window.SubtractionModule = (() => {
  'use strict';

  const state = {
    mode: 'guided', // 'guided' | 'practice'
    level: 'no_borrow', // 'no_borrow' | 'borrow' | 'mixed'
    questionNumber: 1,
    minuend: 58,
    subtrahend: 23,
    topTens: 5,
    topOnes: 8,
    botTens: 2,
    botOnes: 3,
    needsBorrow: false,
    borrowed: false,
    onesAnswer: 5,
    tensAnswer: 3,
    totalAnswer: 35,
    step: 'ones', // 'borrow' | 'ones' | 'tens' | 'done'
    activeField: 'ones',
    userOnes: '',
    userTens: '',
    hintRevealed: false,
    showBlocks: true,
    solvedCurrent: false
  };

  let els = null;

  function randInt(min, max) {
    return window.MathCore.randInt(min, max);
  }

  function generateProblem(level) {
    if (level === 'no_borrow') {
      const bOnes = randInt(1, 7);
      const tOnes = randInt(bOnes, 9);
      const bTens = randInt(1, 6);
      const tTens = randInt(bTens + 1, 9);
      return [tTens * 10 + tOnes, bTens * 10 + bOnes];
    }
    if (level === 'borrow') {
      const tOnes = randInt(0, 7);
      const bOnes = randInt(tOnes + 1, 9);
      const bTens = randInt(1, 6);
      const tTens = randInt(bTens + 2, 9);
      return [tTens * 10 + tOnes, bTens * 10 + bOnes];
    }
    return Math.random() < 0.5 ? generateProblem('no_borrow') : generateProblem('borrow');
  }

  function loadProblem(pair) {
    const [a, b] = pair;
    state.minuend = a;
    state.subtrahend = b;
    state.topTens = Math.floor(a / 10);
    state.topOnes = a % 10;
    state.botTens = Math.floor(b / 10);
    state.botOnes = b % 10;
    state.needsBorrow = state.topOnes < state.botOnes;
    state.borrowed = false;
    state.totalAnswer = a - b;
    state.onesAnswer = state.totalAnswer % 10;
    state.tensAnswer = Math.floor(state.totalAnswer / 10);

    state.step = (state.mode === 'guided' && state.needsBorrow) ? 'borrow' : 'ones';
    state.activeField = 'ones';
    state.userOnes = '';
    state.userTens = '';
    state.hintRevealed = false;
    state.solvedCurrent = false;

    els.feedbackBar.className = 'feedback-bar hidden';
    els.nextQuestionBtn.classList.add('hidden');
    els.borrowCallout.classList.add('hidden');

    renderAll();
  }

  function doBorrow() {
    if (state.borrowed || !state.needsBorrow || state.solvedCurrent) return;
    state.borrowed = true;
    if (state.mode === 'guided') {
      state.step = 'ones';
      state.activeField = 'ones';
    }
    window.MathSound.carryWhoosh();
    showFeedback(
      'success',
      `Harika! Komşudan 1 onluk aldık: ${state.topTens} onluk → ${state.topTens - 1} oldu, ${state.topOnes} birlik → ${state.topOnes + 10} oldu! ✨`,
      false
    );
    renderAll();
  }

  function renderMathCard() {
    const isGuided = state.mode === 'guided';
    const isOnesStep = isGuided && (state.step === 'ones' || state.step === 'borrow');
    const isTensStep = isGuided && state.step === 'tens';

    els.colHeadOnes.classList.toggle('active-col', state.activeField === 'ones' || isOnesStep);
    els.colHeadTens.classList.toggle('active-col', state.activeField === 'tens' || isTensStep);

    // Borrowed top badges
    const showBorrowRow = state.borrowed;
    els.borrowTensBadge.textContent = showBorrowRow ? String(state.topTens - 1) : '';
    els.borrowOnesBadge.textContent = showBorrowRow ? String(state.topOnes + 10) : '';
    els.borrowTensBadge.classList.toggle('visible', showBorrowRow);
    els.borrowOnesBadge.classList.toggle('visible', showBorrowRow);

    // Top row digits
    els.topTensCell.textContent = String(state.topTens);
    els.topOnesCell.textContent = String(state.topOnes);
    els.topTensCell.classList.toggle('crossed', state.borrowed);
    els.topOnesCell.classList.toggle('crossed', state.borrowed);

    // Bottom row digits
    els.botTensCell.textContent = String(state.botTens);
    els.botOnesCell.textContent = String(state.botOnes);

    // Dimming & highlighting
    [els.topTensCell, els.botTensCell].forEach(c => {
      c.classList.toggle('dimmed', isOnesStep);
      c.classList.toggle('highlighted', isTensStep || (!isGuided && state.activeField === 'tens'));
    });
    [els.topOnesCell, els.botOnesCell].forEach(c => {
      c.classList.toggle('dimmed', isTensStep);
      c.classList.toggle('highlighted', isOnesStep || (!isGuided && state.activeField === 'ones'));
    });

    // Borrow action button visibility
    const showBorrowBtn = state.needsBorrow && !state.borrowed && !state.solvedCurrent;
    els.borrowActionWrap.classList.toggle('hidden', !showBorrowBtn);

    // Answer inputs
    els.onesInputVal.textContent = state.userOnes;
    els.tensInputVal.textContent = state.userTens;

    els.onesInput.classList.remove('active-input', 'correct-input', 'locked');
    els.tensInput.classList.remove('active-input', 'correct-input', 'locked');

    if (state.solvedCurrent) {
      els.onesInput.classList.add('correct-input');
      els.tensInput.classList.add('correct-input');
    } else if (isGuided) {
      if (state.step === 'borrow') {
        els.onesInput.classList.add('locked');
        els.tensInput.classList.add('locked');
      } else if (state.step === 'ones') {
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

    els.questionCounter.textContent = `Soru ${state.questionNumber}`;
  }

  function renderGuideAndNumpad() {
    els.guideBanner.className = 'guide-banner';
    els.numpadTargetLabel.className = 'numpad-target-label';

    if (state.solvedCurrent) {
      els.guideBanner.classList.add('step-done');
      els.guideMascot.textContent = '🎉';
      els.guideStepTag.textContent = 'TAMAMLANDI!';
      els.guideMessage.textContent = `${state.minuend} − ${state.subtrahend} = ${state.totalAnswer}! Harika çıkardın!`;
      els.numpadTargetLabel.textContent = 'Sonraki soruya geçebilirsin →';
      return;
    }

    if (state.mode === 'guided') {
      if (state.step === 'borrow') {
        els.guideBanner.classList.add('step-carry');
        els.guideMascot.textContent = '💡';
        els.guideStepTag.textContent = 'ADIM 1 • KOMŞUDAN ONLUK BOZMA';
        els.guideMessage.textContent = `${state.topOnes}'den ${state.botOnes} çıkmaz! Önce "1 Onluk Bozalım" butonuna dokun!`;
        els.numpadTargetLabel.textContent = 'Önce 1 Onluk Boz butonuna bas!';
        els.numpadTargetLabel.classList.add('carry-mode');
      } else if (state.step === 'ones') {
        els.guideMascot.textContent = '🦉';
        els.guideStepTag.textContent = 'ADIM 2 • BİRLER BASAMAĞI';
        const effectiveTopOnes = state.borrowed ? state.topOnes + 10 : state.topOnes;
        els.guideMessage.textContent = `Şimdi sağdaki turuncu sütunu çıkaralım: ${effectiveTopOnes} − ${state.botOnes} kaç eder?`;
        els.numpadTargetLabel.textContent = 'Turuncu kutuya (Birler) yaz:';
      } else {
        els.guideBanner.classList.add('step-tens');
        els.guideMascot.textContent = '🌟';
        els.guideStepTag.textContent = 'ADIM 3 • ONLAR BASAMAĞI';
        const effectiveTopTens = state.borrowed ? state.topTens - 1 : state.topTens;
        els.guideMessage.textContent = `Şimdi mavi sütunu çıkaralım: ${effectiveTopTens} − ${state.botTens} kaç eder?`;
        els.numpadTargetLabel.textContent = 'Mavi kutuya (Onlar) yaz:';
        els.numpadTargetLabel.classList.add('tens-mode');
      }
    } else {
      if (state.activeField === 'ones') {
        els.guideMascot.textContent = '✏️';
        els.guideStepTag.textContent = 'KENDİN ÇÖZ • BİRLER';
        els.guideMessage.textContent = state.needsBorrow && !state.borrowed
          ? `Birler çıkmıyorsa "1 Onluk Bozalım" butonunu kullanabilirsin!`
          : 'Birler basamağını çıkarıp turuncu kutuya yaz.';
        els.numpadTargetLabel.textContent = 'Birler basamağına yaz:';
      } else {
        els.guideBanner.classList.add('step-tens');
        els.guideMascot.textContent = '✏️';
        els.guideStepTag.textContent = 'KENDİN ÇÖZ • ONLAR';
        els.guideMessage.textContent = 'Onlar basamağını çıkarıp mavi kutuya yaz ve Kontrol’e bas!';
        els.numpadTargetLabel.textContent = 'Onlar basamağına yaz:';
        els.numpadTargetLabel.classList.add('tens-mode');
      }
    }
  }

  function renderHelper() {
    els.stepBreakdown.innerHTML = '';
    const isTens = (state.mode === 'guided' && state.step === 'tens') ||
                   (state.mode === 'practice' && state.activeField === 'tens');

    const effectiveTopOnes = state.borrowed ? state.topOnes + 10 : state.topOnes;
    const effectiveTopTens = state.borrowed ? state.topTens - 1 : state.topTens;

    if (!isTens) {
      if (state.needsBorrow && !state.borrowed) {
        const chip = document.createElement('div');
        chip.className = 'step-chip carry-chip';
        chip.innerHTML = `<span><strong>${state.topOnes}</strong> sayısı <strong>${state.botOnes}</strong>'den küçük! Komşudan 1 onluk (10 birlik) alalım.</span>`;
        els.stepBreakdown.appendChild(chip);
      } else {
        const chip = document.createElement('div');
        chip.className = 'step-chip ones-chip';
        chip.innerHTML = state.hintRevealed
          ? `<span class="step-expr">${effectiveTopOnes} − ${state.botOnes} = <strong>${state.onesAnswer}</strong></span><span class="step-note">${effectiveTopOnes}'dan geriye ${state.botOnes} say</span>`
          : `<span class="step-expr">${effectiveTopOnes} − ${state.botOnes} = ?</span><span class="step-note">Geriye sayarak bulabilirsin</span>`;
        els.stepBreakdown.appendChild(chip);
      }
    } else {
      const chip = document.createElement('div');
      chip.className = 'step-chip tens-chip';
      chip.innerHTML = state.hintRevealed
        ? `<span class="step-expr">${effectiveTopTens} − ${state.botTens} = <strong>${state.tensAnswer}</strong></span><span class="step-note">${state.borrowed ? '1 onluk bozmuştuk' : 'Onlar farkı'}</span>`
        : `<span class="step-expr">${effectiveTopTens} − ${state.botTens} = ?</span><span class="step-note">${state.borrowed ? 'Komşuya 1 onluk vermiştik!' : 'Onları çıkaralım'}</span>`;
      els.stepBreakdown.appendChild(chip);
    }
  }

  function renderBlocks() {
    els.blocksCard.classList.toggle('hidden', !state.showBlocks);
    if (!state.showBlocks) return;

    const effectiveTopTens = state.borrowed ? state.topTens - 1 : state.topTens;
    const effectiveTopOnes = state.borrowed ? state.topOnes + 10 : state.topOnes;

    els.blocksStage.innerHTML = '';

    // Row 1: Top number (Minuend)
    const row = document.createElement('div');
    row.className = 'block-row';
    const lbl = document.createElement('div');
    lbl.className = 'block-row-num';
    lbl.textContent = String(state.minuend);

    const rodsWrap = document.createElement('div');
    rodsWrap.className = 'rods-wrap';
    for (let i = 0; i < effectiveTopTens; i++) {
      const rod = document.createElement('span');
      rod.className = 'ten-rod';
      if (state.solvedCurrent && i >= state.tensAnswer) rod.style.opacity = '0.25';
      rodsWrap.appendChild(rod);
    }

    const cubesWrap = document.createElement('div');
    cubesWrap.className = 'cubes-wrap';
    for (let i = 0; i < effectiveTopOnes; i++) {
      const cube = document.createElement('span');
      cube.className = 'one-cube';
      if (state.borrowed && i >= state.topOnes) cube.classList.add('bundled');
      if ((state.step === 'tens' || state.solvedCurrent) && i >= state.onesAnswer) {
        cube.style.opacity = '0.25';
      }
      cubesWrap.appendChild(cube);
    }

    row.append(lbl, rodsWrap, cubesWrap);
    els.blocksStage.appendChild(row);

    // Row 2: Subtract info
    const subRow = document.createElement('div');
    subRow.className = 'block-row';
    subRow.style.background = '#fff5f5';
    subRow.style.borderColor = '#fecdd3';
    subRow.innerHTML = `<div class="block-row-num" style="color:#be123c;">−${state.subtrahend}</div><div class="step-note">${state.botTens} onluk çıkar</div><div class="step-note">${state.botOnes} birlik çıkar</div>`;
    els.blocksStage.appendChild(subRow);

    els.borrowCallout.classList.toggle('hidden', !state.borrowed);
  }

  function renderAll() {
    window.MathCore.renderProfiles();
    renderMathCard();
    renderGuideAndNumpad();
    renderHelper();
    renderBlocks();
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

  function handleDigitInput(digitStr) {
    if (state.solvedCurrent) return;
    if (state.mode === 'guided' && state.step === 'borrow') {
      window.MathSound.gentleTryAgain();
      showFeedback('try-again', 'Önce "1 Onluk Bozalım" butonuna dokun! 💡', false);
      return;
    }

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

    if (state.activeField === 'ones') {
      state.userOnes = digitStr;
      state.activeField = 'tens';
    } else {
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
      else if (state.userTens) state.userTens = '';
      else state.activeField = 'ones';
    }
    hideFeedback();
    renderAll();
  }

  function checkGuidedStep() {
    if (state.step === 'ones') {
      if (state.userOnes === '') return;
      if (Number(state.userOnes) === state.onesAnswer) {
        state.step = 'tens';
        state.activeField = 'tens';
        state.hintRevealed = false;
        window.MathSound.stepOk();
        showFeedback('success', 'Süper! Birler doğru, şimdi Onlar basamağını çıkaralım!', false);
        renderAll();
      } else {
        window.MathSound.gentleTryAgain();
        shakeInput(els.onesInput);
        const effOnes = state.borrowed ? state.topOnes + 10 : state.topOnes;
        showFeedback('try-again', `Tekrar deneyelim! ${effOnes} − ${state.botOnes} kaç eder?`, false);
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
      if (Number(state.userTens) === state.tensAnswer) {
        completeProblem();
      } else {
        window.MathSound.gentleTryAgain();
        shakeInput(els.tensInput);
        const effTens = state.borrowed ? state.topTens - 1 : state.topTens;
        showFeedback('try-again', `Çok yaklaştın! ${effTens} − ${state.botTens} işlemini tekrar kontrol edelim.`, false);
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
      return;
    }

    const onesOk = Number(state.userOnes) === state.onesAnswer;
    const tensOk = Number(state.userTens) === state.tensAnswer;

    if (onesOk && tensOk) {
      completeProblem();
    } else if (!onesOk) {
      window.MathSound.gentleTryAgain();
      shakeInput(els.onesInput);
      state.activeField = 'ones';
      showFeedback('try-again', 'Birler basamağını tekrar kontrol edelim! Onluk bozma gerekiyor mu?', false);
      renderAll();
    } else {
      window.MathSound.gentleTryAgain();
      shakeInput(els.tensInput);
      state.activeField = 'tens';
      showFeedback('try-again', state.needsBorrow
        ? 'Birler doğru! Komşudan 1 onluk verdiğimizi unutmadan Onları tekrar çıkaralım.'
        : 'Birler doğru! Şimdi Onlar basamağını tekrar çıkaralım.', false);
      renderAll();
    }
  }

  function completeProblem() {
    state.solvedCurrent = true;
    state.step = 'done';
    const msg = window.MathCore.awardStar();
    showFeedback('success', msg, true);
    renderAll();
  }

  function goToNextQuestion() {
    state.questionNumber += 1;
    loadProblem(generateProblem(state.level));
  }

  function handleKeydown(e) {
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
  }

  function init() {
    const root = document.getElementById('subtractionView');
    els = {
      modeTabs: root.querySelectorAll('.mode-tab'),
      levelPills: root.querySelectorAll('.level-pill'),
      questionCounter: document.getElementById('subQuestionCounter'),
      showBlocksToggle: document.getElementById('subShowBlocksToggle'),
      skipBtn: document.getElementById('subSkipBtn'),
      guideBanner: document.getElementById('subGuideBanner'),
      guideMascot: document.getElementById('subGuideMascot'),
      guideStepTag: document.getElementById('subGuideStepTag'),
      guideMessage: document.getElementById('subGuideMessage'),
      colHeadTens: document.getElementById('subColHeadTens'),
      colHeadOnes: document.getElementById('subColHeadOnes'),
      borrowTensBadge: document.getElementById('borrowTensBadge'),
      borrowOnesBadge: document.getElementById('borrowOnesBadge'),
      topTensCell: document.getElementById('subTopTens'),
      topOnesCell: document.getElementById('subTopOnes'),
      botTensCell: document.getElementById('subBotTens'),
      botOnesCell: document.getElementById('subBotOnes'),
      borrowActionWrap: document.getElementById('borrowActionWrap'),
      borrowBtn: document.getElementById('borrowBtn'),
      tensInput: document.getElementById('subTensInput'),
      tensInputVal: document.getElementById('subTensInputVal'),
      onesInput: document.getElementById('subOnesInput'),
      onesInputVal: document.getElementById('subOnesInputVal'),
      stepBreakdown: document.getElementById('subStepBreakdown'),
      hintBtn: document.getElementById('subHintBtn'),
      blocksCard: document.getElementById('subBlocksCard'),
      blocksStage: document.getElementById('subBlocksStage'),
      borrowCallout: document.getElementById('subBorrowCallout'),
      feedbackBar: document.getElementById('subFeedbackBar'),
      feedbackText: document.getElementById('subFeedbackText'),
      nextQuestionBtn: document.getElementById('subNextQuestionBtn'),
      numpadTargetLabel: document.getElementById('subNumpadTargetLabel'),
      numKeys: root.querySelectorAll('.num-key[data-num]'),
      clearKey: document.getElementById('subClearKey'),
      checkKey: document.getElementById('subCheckKey')
    };

    els.modeTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        state.mode = tab.dataset.mode;
        els.modeTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        window.MathSound.tap();
        loadProblem([state.minuend, state.subtrahend]);
      });
    });

    els.levelPills.forEach(pill => {
      pill.addEventListener('click', () => {
        state.level = pill.dataset.level;
        els.levelPills.forEach(p => p.classList.toggle('active', p === pill));
        window.MathSound.tap();
        state.questionNumber = 1;
        loadProblem(generateProblem(state.level));
      });
    });

    els.showBlocksToggle.addEventListener('change', () => {
      state.showBlocks = els.showBlocksToggle.checked;
      renderBlocks();
    });

    els.skipBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

    els.borrowBtn.addEventListener('click', doBorrow);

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

    els.hintBtn.addEventListener('click', () => {
      window.MathSound.tap();
      state.hintRevealed = true;
      renderHelper();
    });

    els.numKeys.forEach(key => {
      key.addEventListener('click', () => handleDigitInput(key.dataset.num));
    });
    els.clearKey.addEventListener('click', handleClear);
    els.checkKey.addEventListener('click', checkPracticeAnswer);
    els.nextQuestionBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

    loadProblem(generateProblem('no_borrow'));
  }

  return { init, handleKeydown };
})();
