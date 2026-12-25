/* Module 1: Alt Alta Toplama (2-digit, 2 & 3 addends, eldesiz & eldeli) */
window.AdditionModule = (() => {
  'use strict';

  const WORKSHEET_PROBLEMS = [
    [24, 12, 31],
    [23, 13, 11],
    [43, 14, 12],
    [34, 10, 42],
    [24, 14, 31],
    [21, 25, 14],
    [50, 15, 12],
    [35, 10, 23],
    [21, 22, 35],
    [20, 12, 13],
    [33, 12, 22]
  ];

  const state = {
    mode: 'guided',
    level: 'worksheet',
    worksheetIndex: 0,
    questionNumber: 1,
    addends: [24, 12, 31],
    onesDigits: [],
    tensDigits: [],
    onesSum: 0,
    onesAnswer: 0,
    carryValue: 0,
    tensAnswer: 0,
    totalAnswer: 0,
    step: 'ones',
    activeField: 'ones',
    userOnes: '',
    userCarry: '',
    userTens: '',
    hintRevealed: false,
    beadsMode: false,
    countedBeads: 0,
    showBlocks: true,
    solvedCurrent: false
  };

  let els = null;

  function randInt(min, max) {
    return window.MathCore.randInt(min, max);
  }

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

    return Math.random() < 0.5 ? generateProblem('three_no_carry') : generateProblem('three_carry');
  }

  function loadProblem(addends) {
    state.addends = addends;
    state.onesDigits = addends.map(n => n % 10);
    state.tensDigits = addends.map(n => Math.floor(n / 10));
    state.onesSum = state.onesDigits.reduce((a, b) => a + b, 0);
    state.onesAnswer = state.onesSum % 10;
    state.carryValue = Math.floor(state.onesSum / 10);
    state.tensAnswer = state.tensDigits.reduce((a, b) => a + b, 0) + state.carryValue;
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

  function renderMathCard() {
    const isGuided = state.mode === 'guided';
    const isOnesStep = isGuided && state.step === 'ones';
    const isTensStep = isGuided && state.step === 'tens';

    els.colHeadOnes.classList.toggle('active-col', state.activeField === 'ones' || isOnesStep);
    els.colHeadTens.classList.toggle('active-col', state.activeField === 'tens' || state.activeField === 'carry' || isTensStep);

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

    const showCarryVal = isGuided
      ? (state.step !== 'ones' && state.carryValue > 0 ? `+${state.carryValue}` : '')
      : (state.userCarry ? `+${state.userCarry}` : '');

    els.carryVal.textContent = showCarryVal;
    els.carryBox.classList.toggle('has-carry', Boolean(showCarryVal));
    els.carryBox.classList.toggle('active-input', !isGuided && state.activeField === 'carry' && !state.solvedCurrent);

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

    if (state.level === 'worksheet') {
      const idx = ((state.worksheetIndex - 1 + WORKSHEET_PROBLEMS.length) % WORKSHEET_PROBLEMS.length) + 1;
      els.questionCounter.textContent = `Ödev Sorusu ${idx} / ${WORKSHEET_PROBLEMS.length}`;
    } else {
      els.questionCounter.textContent = `Soru ${state.questionNumber}`;
    }
  }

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
        els.guideMessage.textContent = `Önce sağdaki turuncu sütunu (Birler) toplayalım: ${state.onesDigits.join(' + ')} kaç eder? Birler basamağına yaz!`;
        els.numpadTargetLabel.textContent = 'Turuncu kutuya (Birler) yaz:';
      } else {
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

      const totalEl = document.createElement('div');
      totalEl.className = 'bead-counter-total';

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
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'bead-dot' + (isTens ? ' tens-bead' : '');
            dot.addEventListener('click', () => {
              if (!dot.classList.contains('counted')) {
                state.countedBeads += 1;
                dot.classList.add('counted');
                dot.textContent = String(state.countedBeads);
                window.MathSound.tap();
                totalEl.textContent = `Saydığın toplam: ${state.countedBeads}`;
              }
            });
            row.appendChild(dot);
          }
        }

        group.append(lbl, row);
        area.appendChild(group);
      });

      totalEl.textContent = state.countedBeads > 0
        ? `Saydığın toplam: ${state.countedBeads}`
        : 'Noktalara tek tek dokunarak say!';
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
    window.MathCore.renderProfiles();
    renderMathCard();
    renderGuideAndNumpad();
    renderHelper();
    renderBlocks();
  }

  function animateCarry() {
    els.flyingCarry.textContent = `+${state.carryValue}`;
    els.flyingCarry.classList.remove('animate');
    void els.flyingCarry.offsetWidth;
    els.flyingCarry.classList.add('animate');
    window.MathSound.carryWhoosh();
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

  function checkGuidedStep() {
    if (state.step === 'ones') {
      if (state.userOnes === '') return;
      if (Number(state.userOnes) === state.onesAnswer) {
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
      if (Number(state.userTens) === state.tensAnswer) {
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
      showFeedback('try-again', `Birler basamağını tekrar kontrol edelim: ${state.onesDigits.join(' + ')} = ?`, false);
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
    const root = document.getElementById('additionView');
    els = {
      modeTabs: root.querySelectorAll('.mode-tab'),
      levelPills: root.querySelectorAll('.level-pill'),
      questionCounter: document.getElementById('questionCounter'),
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
      numKeys: root.querySelectorAll('.num-key[data-num]'),
      clearKey: document.getElementById('clearKey'),
      checkKey: document.getElementById('checkKey')
    };

    els.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.mode = tab.dataset.mode;
        els.modeTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        window.MathSound.tap();
        loadProblem([...state.addends]);
      });
    });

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

    els.showBlocksToggle.addEventListener('change', () => {
      state.showBlocks = els.showBlocksToggle.checked;
      renderBlocks();
    });

    els.skipBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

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

    els.numKeys.forEach((key) => {
      key.addEventListener('click', () => handleDigitInput(key.dataset.num));
    });
    els.clearKey.addEventListener('click', handleClear);
    els.checkKey.addEventListener('click', checkPracticeAnswer);
    els.nextQuestionBtn.addEventListener('click', () => {
      window.MathSound.tap();
      goToNextQuestion();
    });

    loadProblem(generateProblem('worksheet'));
  }

  return { init, handleKeydown };
})();
