/* Modules 3-6: Çarpma & Bölme, Sayılar & Örüntü, Saat & Para, Kesir & Geometri (MEB 2. Sınıf) */
window.CurriculumModules = (() => {
  'use strict';

  const TOPIC_CONFIG = {
    muldiv: {
      title: '✖️ Çarpma ve Bölme',
      sublevels: [
        { id: 'mul', label: '🍓 Çarpma (2–5)' },
        { id: 'div', label: '🧺 Eşit Paylaştırma (Bölme)' },
        { id: 'mixed', label: '🚀 Karışık' }
      ]
    },
    numbers: {
      title: '🔢 Ritmik Sayma, Örüntü & Basamak',
      sublevels: [
        { id: 'skip', label: '🐛 Ritmik Sayma' },
        { id: 'pattern', label: '🎨 Sayı Örüntüsü' },
        { id: 'place', label: '🧱 Onluk–Birlik & Karşılaştırma' }
      ]
    },
    timemoney: {
      title: '⏰ Saatler ve Paralarımız',
      sublevels: [
        { id: 'clock', label: '🕒 Saat Kaç?' },
        { id: 'money', label: '🪙 Paralarımız (TL)' },
        { id: 'mixed', label: '🚀 Karışık' }
      ]
    },
    fracgeo: {
      title: '🍰 Kesirler ve Geometri',
      sublevels: [
        { id: 'fractions', label: '🍕 Bütün, Yarım, Çeyrek' },
        { id: 'geometry', label: '🔷 Şekiller & Simetri' },
        { id: 'mixed', label: '🚀 Karışık' }
      ]
    }
  };

  const state = {
    topic: 'muldiv',
    sublevel: 'mul',
    questionNumber: 1,
    currentQ: null,
    solvedCurrent: false,
    hintShown: false
  };

  let els = null;

  function randInt(min, max) {
    return window.MathCore.randInt(min, max);
  }

  function shuffle(arr) {
    return window.MathCore.shuffle(arr);
  }

  function makeNumericChoices(correct, minVal = 1, maxVal = 99) {
    const set = new Set([correct]);
    const offsets = shuffle([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10, -10]);
    for (const off of offsets) {
      if (set.size >= 4) break;
      const cand = correct + off;
      if (cand >= minVal && cand <= maxVal && cand !== correct) {
        set.add(cand);
      }
    }
    while (set.size < 4) {
      set.add(randInt(minVal, maxVal));
    }
    return shuffle([...set]).map(v => ({ label: String(v), value: String(v) }));
  }

  // ============ 1. ÇARPMA & BÖLME ============
  const FRUITS = ['🍓', '🍒', '🌼', '⭐', '🧁', '🦋', '🍎'];

  function genMulDiv(sub) {
    const pick = sub === 'mixed' ? (Math.random() < 0.5 ? 'mul' : 'div') : sub;
    const icon = FRUITS[randInt(0, FRUITS.length - 1)];

    if (pick === 'mul') {
      const groups = randInt(2, 5);
      const perGroup = randInt(2, 5);
      const ans = groups * perGroup;
      const repeated = Array(groups).fill(perGroup).join(' + ');

      const basketsHtml = Array.from({ length: groups }, (_, i) => `
        <div class="visual-basket">
          <div class="basket-items">${Array(perGroup).fill(`<span>${icon}</span>`).join('')}</div>
          <div class="basket-tag">${i + 1}. grup (${perGroup})</div>
        </div>
      `).join('');

      return {
        tag: 'ÇARPMA İŞLEMİ • TEKRARLI TOPLAMA',
        mascot: '🍓',
        prompt: `${groups} grupta her birinde ${perGroup} tane var. ${groups} × ${perGroup} kaç eder?`,
        visualHtml: `
          <div class="equation-pill">${groups} × ${perGroup} = ?</div>
          <div class="baskets-grid">${basketsHtml}</div>
        `,
        hint: `Tekrarlı toplama gibi düşün: ${repeated} = ${ans}`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 2, 30)
      };
    }

    // Division (equal sharing)
    const groups = randInt(2, 5);
    const each = randInt(2, 5);
    const total = groups * each;
    const animals = ['🐰', '🐱', '🐼', '🦊', '🐥'];

    const platesHtml = Array.from({ length: groups }, (_, i) => `
      <div class="visual-basket div-basket">
        <div class="basket-animal">${animals[i % animals.length]}</div>
        <div class="basket-tag">${i + 1}. arkadaş</div>
      </div>
    `).join('');

    return {
      tag: 'BÖLME İŞLEMİ • EŞİT PAYLAŞTIRMA',
      mascot: '🧺',
      prompt: `${total} tane ${icon} ${groups} arkadaşa eşit paylaştırılırsa her birine kaç tane düşer?`,
      visualHtml: `
        <div class="equation-pill">${total} ÷ ${groups} = ?</div>
        <div class="pool-box">${Array(total).fill(`<span>${icon}</span>`).join('')}</div>
        <div class="baskets-grid">${platesHtml}</div>
      `,
      hint: `${groups} kere kaç ${total} eder? (${groups} × ${each} = ${total}) → Herkese ${each} tane düşer!`,
      answer: String(each),
      choices: makeNumericChoices(each, 1, 10)
    };
  }

  // ============ 2. RİTMİK SAYMA, ÖRÜNTÜ & BASAMAK ============
  function genNumbers(sub) {
    if (sub === 'skip') {
      const steps = [2, 3, 4, 5, 10];
      const step = steps[randInt(0, steps.length - 1)];
      const backward = Math.random() < 0.3;
      const start = backward ? step * randInt(6, 9) : step * randInt(1, 5);
      const seq = Array.from({ length: 5 }, (_, i) => backward ? start - i * step : start + i * step);
      const missingIdx = randInt(2, 4);
      const ans = seq[missingIdx];

      const stonesHtml = seq.map((n, i) => `
        <div class="caterpillar-node ${i === missingIdx ? 'missing' : ''}">
          ${i === missingIdx ? '?' : n}
        </div>
      `).join('<span class="step-arrow">→</span>');

      return {
        tag: backward ? `GERİYE ${step}'ER RİTMİK SAYMA` : `İLERİYE ${step}'ER RİTMİK SAYMA`,
        mascot: '🐛',
        prompt: `${backward ? 'Geriye' : 'İleriye'} doğru ${step}'er ritmik sayarken soru işareti yerine hangi sayı gelmelidir?`,
        visualHtml: `<div class="caterpillar-track">${stonesHtml}</div>`,
        hint: `Her adımda ${backward ? `${step} azaltıyoruz (−${step})` : `${step} ekliyoruz (+${step})`}: ${seq[missingIdx - 1]} ${backward ? '−' : '+'} ${step} = ${ans}`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 1, 99)
      };
    }

    if (sub === 'pattern') {
      const rule = randInt(2, 6);
      const start = randInt(3, 25);
      const seq = Array.from({ length: 5 }, (_, i) => start + i * rule);
      const ans = seq[4];

      const cardsHtml = seq.slice(0, 4).map(n => `<div class="caterpillar-node pattern-node">${n}</div>`).join('<span class="step-arrow">→</span>')
        + '<span class="step-arrow">→</span><div class="caterpillar-node missing">?</div>';

      return {
        tag: 'SAYI ÖRÜNTÜSÜ • KURALI BUL',
        mascot: '🎨',
        prompt: 'Bu sayı örüntüsünün kuralını bul! Sıradaki sayı hangisi olmalı?',
        visualHtml: `<div class="caterpillar-track">${cardsHtml}</div>`,
        hint: `Örüntü her adımda +${rule} artıyor! ${seq[3]} + ${rule} = ${ans}`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 5, 99)
      };
    }

    // Place value & comparison
    if (Math.random() < 0.6) {
      const tens = randInt(1, 9);
      const ones = randInt(0, 9);
      const ans = tens * 10 + ones;
      const rods = Array(tens).fill('<span class="ten-rod big-rod"></span>').join('');
      const cubes = Array(ones).fill('<span class="one-cube big-cube"></span>').join('');

      return {
        tag: 'BASAMAK DEĞERİ • ONLUK VE BİRLİK',
        mascot: '🧱',
        prompt: `${tens} onluk ve ${ones} birlikten oluşan sayı hangisidir?`,
        visualHtml: `
          <div class="place-visual">
            <div class="place-box tens-box">
              <div class="place-box-title">${tens} Onluk</div>
              <div class="rods-wrap">${rods}</div>
            </div>
            <div class="place-box ones-box">
              <div class="place-box-title">${ones} Birlik</div>
              <div class="cubes-wrap">${cubes || '<span class="step-note">0 birlik</span>'}</div>
            </div>
          </div>
        `,
        hint: `${tens} tane onluk = ${tens * 10}, üzerine ${ones} birlik eklersek ${ans} olur!`,
        answer: String(ans),
        choices: makeNumericChoices(ans, 10, 99)
      };
    } else {
      const a = randInt(12, 95);
      let b = randInt(12, 95);
      while (b === a) b = randInt(12, 95);
      const ans = a > b ? '>' : '<';
      return {
        tag: 'SAYILARI KARŞILAŞTIRMA',
        mascot: '⚖️',
        prompt: 'İki sayının arasına hangi işaret gelmelidir?',
        visualHtml: `
          <div class="compare-stage">
            <span class="compare-num">${a}</span>
            <span class="compare-blank">?</span>
            <span class="compare-num">${b}</span>
          </div>
        `,
        hint: `Önce onlar basamağına bak! ${a} sayısı ${b} sayısından ${a > b ? 'büyüktür (>)' : 'küçüktür (<)'}.`,
        answer: ans,
        choices: [
          { label: '> (Büyüktür)', value: '>' },
          { label: '< (Küçüktür)', value: '<' },
          { label: '= (Eşittir)', value: '=' }
        ]
      };
    }
  }

  // ============ 3. SAATLER & PARALARIMIZ ============
  function buildClockSVG(hour, minute) {
    const minAngle = minute * 6;
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const nums = Array.from({ length: 12 }, (_, idx) => {
      const n = idx + 1;
      const rad = ((n * 30) - 90) * (Math.PI / 180);
      const x = 100 + Math.cos(rad) * 72;
      const y = 100 + Math.sin(rad) * 72 + 5;
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="14" font-weight="700" fill="#3b2d63">${n}</text>`;
    }).join('');

    return `
      <svg viewBox="0 0 200 200" class="clock-svg" role="img" aria-label="Analog saat">
        <circle cx="100" cy="100" r="92" fill="#ffffff" stroke="#8b5cf6" stroke-width="6"/>
        <circle cx="100" cy="100" r="85" fill="#fcfbff" stroke="#ede9fe" stroke-width="2"/>
        ${nums}
        <line x1="100" y1="100" x2="100" y2="52" stroke="#4f46e5" stroke-width="7" stroke-linecap="round" transform="rotate(${hourAngle} 100 100)"/>
        <line x1="100" y1="100" x2="100" y2="34" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round" transform="rotate(${minAngle} 100 100)"/>
        <circle cx="100" cy="100" r="6.5" fill="#3b2d63"/>
      </svg>
    `;
  }

  const HOUR_ACCUSATIVE = {
    1: "1'i", 2: "2'yi", 3: "3'ü", 4: "4'ü", 5: "5'i", 6: "6'yı",
    7: "7'yi", 8: "8'i", 9: "9'u", 10: "10'u", 11: "11'i", 12: "12'yi"
  };

  function formatTimeTr(h, m) {
    const hh = String(h).padStart(2, '0');
    const mm = String(m).padStart(2, '0');
    if (m === 0) return `${hh}:00 (Saat ${h})`;
    if (m === 30) return `${hh}:30 (${h} buçuk)`;
    if (m === 15) return `${hh}:15 (${HOUR_ACCUSATIVE[h]} çeyrek geçiyor)`;
    return `${hh}:${mm}`;
  }

  function genTimeMoney(sub) {
    const pick = sub === 'mixed' ? (Math.random() < 0.5 ? 'clock' : 'money') : sub;

    if (pick === 'clock') {
      const hour = randInt(1, 12);
      const minsList = [0, 30, 15];
      const minute = minsList[randInt(0, minsList.length - 1)];
      const correctVal = `${hour}:${minute}`;

      const distractors = new Set([correctVal]);
      while (distractors.size < 4) {
        const dh = randInt(1, 12);
        const dm = minsList[randInt(0, minsList.length - 1)];
        distractors.add(`${dh}:${dm}`);
      }

      const choices = shuffle([...distractors]).map(key => {
        const [h, m] = key.split(':').map(Number);
        return { label: formatTimeTr(h, m), value: key };
      });

      const minuteHint = minute === 0
        ? 'Turuncu yelkovan 12’de → tam saat!'
        : minute === 30
          ? 'Turuncu yelkovan 6’da → buçuklu saat (:30)!'
          : 'Turuncu yelkovan 3’te → çeyrek geçiyor (:15)!';

      return {
        tag: 'ZAMAN ÖLÇME • SAAT KAÇ?',
        mascot: '🕒',
        prompt: 'Mavi akrep saati, turuncu yelkovan dakikayı gösterir. Saat kaç?',
        visualHtml: `<div class="clock-wrap">${buildClockSVG(hour, minute)}</div>`,
        hint: `Mavi akrep ${HOUR_ACCUSATIVE[hour]} ${minute > 0 ? 'biraz geçmiş' : 'gösteriyor'}. ${minuteHint}`,
        answer: correctVal,
        choices
      };
    }

    // Turkish Money (TL)
    const denoms = [
      { val: 20, cls: 'bill-20', label: '20 TL' },
      { val: 10, cls: 'bill-10', label: '10 TL' },
      { val: 5, cls: 'bill-5', label: '5 TL' },
      { val: 1, cls: 'coin-1', label: '1 TL' }
    ];

    const count = randInt(3, 5);
    const chosen = [];
    for (let i = 0; i < count; i++) {
      chosen.push(denoms[randInt(0, denoms.length - 1)]);
    }
    chosen.sort((a, b) => b.val - a.val);
    const total = chosen.reduce((s, d) => s + d.val, 0);

    const moneyHtml = chosen.map(d => `<div class="tl-money ${d.cls}">${d.label}</div>`).join('');

    return {
      tag: 'PARALARIMIZ • TÜRK LİRASI',
      mascot: '🪙',
      prompt: 'Kumbaradaki paraların toplamı kaç TL eder?',
      visualHtml: `<div class="money-stage">${moneyHtml}</div>`,
      hint: `Büyük paralardan başlayarak topla: ${chosen.map(d => d.val).join(' + ')} = ${total} TL`,
      answer: `${total} TL`,
      choices: makeNumericChoices(total, 5, 95).map(c => ({ label: `${c.label} TL`, value: `${c.value} TL` }))
    };
  }

  // ============ 4. KESİRLER & GEOMETRİ ============
  function buildPizzaSVG(type) {
    // type: 'butun' | 'yarim' | 'ceyrek'
    if (type === 'butun') {
      return `
        <svg viewBox="0 0 180 180" class="frac-svg">
          <circle cx="90" cy="90" r="76" fill="#fb923c" stroke="#c2410c" stroke-width="6"/>
          <circle cx="90" cy="90" r="64" fill="#fde68a"/>
          <circle cx="66" cy="70" r="8" fill="#ef4444"/><circle cx="112" cy="72" r="8" fill="#ef4444"/>
          <circle cx="88" cy="112" r="8" fill="#ef4444"/><circle cx="115" cy="108" r="7" fill="#22c55e"/>
        </svg>`;
    }
    if (type === 'yarim') {
      return `
        <svg viewBox="0 0 180 180" class="frac-svg">
          <circle cx="90" cy="90" r="76" fill="#f3f4f6" stroke="#d1d5db" stroke-width="4" stroke-dasharray="6 5"/>
          <path d="M 90 14 A 76 76 0 0 1 90 166 Z" fill="#fb923c" stroke="#c2410c" stroke-width="5"/>
          <path d="M 90 26 A 64 64 0 0 1 90 154 Z" fill="#fde68a"/>
          <circle cx="116" cy="72" r="8" fill="#ef4444"/><circle cx="118" cy="112" r="8" fill="#ef4444"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 180 180" class="frac-svg">
        <circle cx="90" cy="90" r="76" fill="#f3f4f6" stroke="#d1d5db" stroke-width="4" stroke-dasharray="6 5"/>
        <line x1="90" y1="14" x2="90" y2="166" stroke="#d1d5db" stroke-width="2" stroke-dasharray="5 5"/>
        <line x1="14" y1="90" x2="166" y2="90" stroke="#d1d5db" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M 90 90 L 90 14 A 76 76 0 0 1 166 90 Z" fill="#fb923c" stroke="#c2410c" stroke-width="5"/>
        <path d="M 94 86 L 94 26 A 60 60 0 0 1 154 86 Z" fill="#fde68a"/>
        <circle cx="118" cy="64" r="8" fill="#ef4444"/>
      </svg>`;
  }

  const SHAPES = [
    {
      name: 'Üçgen',
      corners: 3,
      edges: 3,
      svg: '<svg viewBox="0 0 160 140" class="geo-svg"><polygon points="80,14 146,126 14,126" fill="#fde68a" stroke="#d97706" stroke-width="6" stroke-linejoin="round"/></svg>'
    },
    {
      name: 'Kare',
      corners: 4,
      edges: 4,
      svg: '<svg viewBox="0 0 160 140" class="geo-svg"><rect x="30" y="20" width="100" height="100" rx="4" fill="#c7d2fe" stroke="#4f46e5" stroke-width="6"/></svg>'
    },
    {
      name: 'Dikdörtgen',
      corners: 4,
      edges: 4,
      svg: '<svg viewBox="0 0 180 140" class="geo-svg"><rect x="16" y="32" width="148" height="76" rx="4" fill="#fbcfe8" stroke="#db2777" stroke-width="6"/></svg>'
    },
    {
      name: 'Çember',
      corners: 0,
      edges: 0,
      svg: '<svg viewBox="0 0 160 140" class="geo-svg"><circle cx="80" cy="70" r="52" fill="#bbf7d0" stroke="#16a34a" stroke-width="6"/></svg>'
    }
  ];

  function genFracGeo(sub) {
    const pick = sub === 'mixed' ? (Math.random() < 0.5 ? 'fractions' : 'geometry') : sub;

    if (pick === 'fractions') {
      if (Math.random() < 0.55) {
        const types = [
          { id: 'butun', label: 'Bütün', hint: 'Hiç bölünmemiş, tamamı duruyor → Bütün!' },
          { id: 'yarim', label: 'Yarım', hint: 'Bir bütünün 2 eş parçasından biri → Yarım!' },
          { id: 'ceyrek', label: 'Çeyrek', hint: 'Bir bütünün 4 eş parçasından biri → Çeyrek!' }
        ];
        const target = types[randInt(0, types.length - 1)];
        return {
          tag: 'KESİRLER • BÜTÜN, YARIM, ÇEYREK',
          mascot: '🍕',
          prompt: 'Resimdeki pizza parçası hangisini göstermektedir?',
          visualHtml: `<div class="frac-wrap">${buildPizzaSVG(target.id)}</div>`,
          hint: target.hint,
          answer: target.label,
          choices: shuffle(types).map(t => ({ label: t.label, value: t.label }))
        };
      } else {
        const wordBank = [
          { q: '2 tane yarım elma kaç bütün elma eder?', visual: '🍎½ + 🍎½ = ?', ans: 1, hint: '2 yarım birleşince 1 bütün olur!' },
          { q: '4 tane çeyrek pasta kaç bütün pasta eder?', visual: '🍰¼ + 🍰¼ + 🍰¼ + 🍰¼ = ?', ans: 1, hint: '4 çeyrek birleşince 1 bütün olur!' },
          { q: '2 bütün ekmekte kaç tane yarım ekmek vardır?', visual: '🥖 + 🥖 → kaç yarım?', ans: 4, hint: 'Her bütünde 2 yarım var: 2 + 2 = 4 yarım!' },
          { q: '3 bütün elmada kaç tane yarım elma vardır?', visual: '🍎 + 🍎 + 🍎 → kaç yarım?', ans: 6, hint: 'Her bütünde 2 yarım var: 2 + 2 + 2 = 6 yarım!' },
          { q: '1 bütün pizzada kaç tane çeyrek dilim vardır?', visual: '🍕 → kaç çeyrek?', ans: 4, hint: 'Bir bütünü 4 eş parçaya bölersek 4 çeyrek olur!' }
        ];
        const item = wordBank[randInt(0, wordBank.length - 1)];
        return {
          tag: 'KESİR PROBLEMLERİ',
          mascot: '🍰',
          prompt: item.q,
          visualHtml: `<div class="equation-pill">${item.visual}</div>`,
          hint: item.hint,
          answer: String(item.ans),
          choices: makeNumericChoices(item.ans, 1, 10)
        };
      }
    }

    // Geometry & Symmetry
    const modePick = randInt(0, 2);
    if (modePick === 0) {
      const shape = SHAPES[randInt(0, SHAPES.length - 1)];
      return {
        tag: 'GEOMETRİK ŞEKİLLER',
        mascot: '🔷',
        prompt: 'Bu geometrik şeklin adı nedir?',
        visualHtml: `<div class="geo-wrap">${shape.svg}</div>`,
        hint: shape.corners === 0
          ? 'Hiç köşesi ve kenarı yok, yuvarlak → Çember!'
          : `Bu şeklin ${shape.corners} köşesi ve ${shape.edges} kenarı var → ${shape.name}!`,
        answer: shape.name,
        choices: shuffle(SHAPES).map(s => ({ label: s.name, value: s.name }))
      };
    } else if (modePick === 1) {
      const shape = SHAPES[randInt(0, SHAPES.length - 1)];
      return {
        tag: 'GEOMETRİ • KÖŞE SAYISI',
        mascot: '📐',
        prompt: `Bu ${shape.name.toLowerCase()} şeklinin kaç tane köşesi vardır?`,
        visualHtml: `<div class="geo-wrap">${shape.svg}</div>`,
        hint: shape.corners === 0
          ? 'Çemberin hiç köşesi yoktur (0 köşe)!'
          : `Sivri uçlarını tek tek sayalım: ${shape.corners} köşe!`,
        answer: String(shape.corners),
        choices: [
          { label: '0 köşe', value: '0' },
          { label: '3 köşe', value: '3' },
          { label: '4 köşe', value: '4' },
          { label: '5 köşe', value: '5' }
        ]
      };
    } else {
      const symItems = [
        { icon: '🦋', label: 'Kelebek', sym: 'Evet, simetrik' },
        { icon: '❤️', label: 'Kalp', sym: 'Evet, simetrik' },
        { icon: '⭐', label: 'Yıldız', sym: 'Evet, simetrik' },
        { icon: '🎷', label: 'Saksafon', sym: 'Hayır, simetrik değil' },
        { icon: '🔑', label: 'Anahtar', sym: 'Hayır, simetrik değil' }
      ];
      const item = symItems[randInt(0, symItems.length - 1)];
      return {
        tag: 'SİMETRİ DOĞRUSU',
        mascot: '🦋',
        prompt: `Ortadan dikey bir çizgi çekersek "${item.label}" iki eş parçaya ayrılır mı (simetrik mi)?`,
        visualHtml: `
          <div class="symmetry-box">
            <div class="sym-line"></div>
            <span class="sym-emoji">${item.icon}</span>
          </div>
        `,
        hint: 'Sağ ve sol taraf birbirinin ayna görüntüsü gibiyse simetriktir!',
        answer: item.sym,
        choices: [
          { label: '✅ Evet, simetrik', value: 'Evet, simetrik' },
          { label: '❌ Hayır, simetrik değil', value: 'Hayır, simetrik değil' }
        ]
      };
    }
  }

  function generateCurrentQuestion() {
    if (state.topic === 'muldiv') return genMulDiv(state.sublevel);
    if (state.topic === 'numbers') return genNumbers(state.sublevel);
    if (state.topic === 'timemoney') return genTimeMoney(state.sublevel);
    return genFracGeo(state.sublevel);
  }

  function renderSublevels() {
    const cfg = TOPIC_CONFIG[state.topic];
    els.sublevelsContainer.innerHTML = '';
    cfg.sublevels.forEach(s => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-pill' + (state.sublevel === s.id ? ' active' : '');
      btn.textContent = s.label;
      btn.addEventListener('click', () => {
        state.sublevel = s.id;
        state.questionNumber = 1;
        window.MathSound.tap();
        renderSublevels();
        loadNextQuestion(false);
      });
      els.sublevelsContainer.appendChild(btn);
    });
  }

  function loadNextQuestion(increment = true) {
    if (increment) state.questionNumber += 1;
    state.currentQ = generateCurrentQuestion();
    state.solvedCurrent = false;
    state.hintShown = false;

    els.questionCounter.textContent = `Soru ${state.questionNumber}`;
    els.guideBanner.className = 'guide-banner';
    els.guideMascot.textContent = state.currentQ.mascot;
    els.guideStepTag.textContent = state.currentQ.tag;
    els.guideMessage.textContent = state.currentQ.prompt;

    els.visualStage.innerHTML = state.currentQ.visualHtml;
    els.hintBox.classList.add('hidden');
    els.hintBox.textContent = `💡 İpucu: ${state.currentQ.hint}`;

    els.feedbackBar.className = 'feedback-bar hidden';
    els.nextBtn.classList.add('hidden');

    els.choicesGrid.innerHTML = '';
    state.currentQ.choices.forEach(ch => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = ch.label;
      btn.addEventListener('click', () => handleChoice(btn, ch.value));
      els.choicesGrid.appendChild(btn);
    });
  }

  function handleChoice(btn, value) {
    if (state.solvedCurrent) return;

    if (value === state.currentQ.answer) {
      state.solvedCurrent = true;
      btn.classList.add('choice-correct');
      els.guideBanner.classList.add('step-done');
      const msg = window.MathCore.awardStar();
      els.feedbackBar.className = 'feedback-bar success';
      els.feedbackText.textContent = msg;
      els.nextBtn.classList.remove('hidden');
    } else {
      window.MathSound.gentleTryAgain();
      btn.classList.add('choice-wrong', 'shake');
      setTimeout(() => btn.classList.remove('shake'), 450);
      els.feedbackBar.className = 'feedback-bar try-again';
      els.feedbackText.textContent = 'Çok yaklaştın! İstersen 💡 İpucu butonuna basıp tekrar dene.';
    }
  }

  function openTopic(topicId) {
    if (!TOPIC_CONFIG[topicId]) return;
    state.topic = topicId;
    state.sublevel = TOPIC_CONFIG[topicId].sublevels[0].id;
    state.questionNumber = 1;
    renderSublevels();
    loadNextQuestion(false);
  }

  function init() {
    els = {
      sublevelsContainer: document.getElementById('actSublevels'),
      questionCounter: document.getElementById('actQuestionCounter'),
      skipBtn: document.getElementById('actSkipBtn'),
      guideBanner: document.getElementById('actGuideBanner'),
      guideMascot: document.getElementById('actGuideMascot'),
      guideStepTag: document.getElementById('actGuideStepTag'),
      guideMessage: document.getElementById('actGuideMessage'),
      visualStage: document.getElementById('actVisualStage'),
      hintBtn: document.getElementById('actHintBtn'),
      hintBox: document.getElementById('actHintBox'),
      choicesGrid: document.getElementById('actChoicesGrid'),
      feedbackBar: document.getElementById('actFeedbackBar'),
      feedbackText: document.getElementById('actFeedbackText'),
      nextBtn: document.getElementById('actNextBtn')
    };

    els.hintBtn.addEventListener('click', () => {
      window.MathSound.tap();
      state.hintShown = true;
      els.hintBox.classList.remove('hidden');
    });

    els.skipBtn.addEventListener('click', () => {
      window.MathSound.tap();
      loadNextQuestion(true);
    });

    els.nextBtn.addEventListener('click', () => {
      window.MathSound.tap();
      loadNextQuestion(true);
    });

    window.MathCore.onTopicChange((topicId) => {
      if (TOPIC_CONFIG[topicId]) {
        openTopic(topicId);
      }
    });
  }

  return { init, openTopic };
})();
