/* Ruang Pulih — Kenali Emosi & Latihan Napas 4-4-6 */
(function () {
  const { $, emotionIcon } = window.RP;

  // ===== Pemilih Emosi =====
  const emotions = [
    {
      label: 'Senang',
      meaning: 'Perasaan positif saat kebutuhan atau harapan terpenuhi.',
      action: 'Rasakan dan syukuri. Bagikan kebahagiaan dengan orang terdekat dan catat apa yang membuatmu senang.'
    },
    {
      label: 'Sedih',
      meaning: 'Respons alami terhadap kehilangan, kecewa, atau merasa sendirian.',
      action: 'Izinkan dirimu merasa sedih. Bercerita pada orang tepercaya, menulis, atau beristirahat bisa membantu.'
    },
    {
      label: 'Cemas',
      meaning: 'Rasa khawatir terhadap hal yang belum terjadi, misalnya ujian atau presentasi.',
      action: 'Latihan napas, pecah tugas menjadi langkah kecil, dan fokus pada hal yang bisa kamu kendalikan.'
    },
    {
      label: 'Marah',
      meaning: 'Sinyal bahwa ada batas yang dilanggar atau kebutuhan yang tidak terpenuhi.',
      action: 'Beri jeda sebelum bereaksi. Setelah tenang, sampaikan perasaanmu dengan kalimat “aku merasa…”.'
    },
    {
      label: 'Lelah',
      meaning: 'Tubuh dan pikiran memberi tanda bahwa kamu perlu istirahat.',
      action: 'Atur jadwal tidur, beri waktu rehat, dan periksa apakah bebanmu terlalu banyak.'
    },
    {
      label: 'Malu',
      meaning: 'Muncul saat kita takut dinilai negatif oleh orang lain.',
      action: 'Ingat bahwa kesalahan itu manusiawi. Perlakukan dirimu sebagaimana kamu memperlakukan sahabat.'
    }
  ];

  const chipsWrap = $('#emoChips');
  const emoBox = $('#emoBox');
  const detailCard = $('.emotion-detail');
  const journalLink = $('#journal-emotion');

  let selectedEmotion = emotions[0];

  function showEmotion(emotion, animate = true) {
    selectedEmotion = emotion;
    document.querySelectorAll('#emoChips .chip').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.label === emotion.label));
    });
    if (detailCard) {
      detailCard.dataset.mood = emotion.label;
    }
    if (journalLink) {
      journalLink.setAttribute('href', 'refleksi.html?emosi=' + encodeURIComponent(emotion.label));
    }
    if (!emoBox) return;
    emoBox.classList.remove('is-updating');
    emoBox.innerHTML =
      '<h3>' + emotionIcon(emotion.label) + '<span>' + emotion.label + '</span></h3>' +
      '<p>' + emotion.meaning + '</p>' +
      '<h4>Yang bisa kamu coba</h4>' +
      '<p>' + emotion.action + '</p>';
    if (animate) {
      void emoBox.offsetWidth;
      emoBox.classList.add('is-updating');
    }
  }

  if (chipsWrap) {
    emotions.forEach((emotion) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.dataset.label = emotion.label;
      button.innerHTML = emotionIcon(emotion.label) + '<span>' + emotion.label + '</span>';
      button.addEventListener('click', () => showEmotion(emotion, true));
      chipsWrap.appendChild(button);
    });
    showEmotion(selectedEmotion, false);
  }

  // ===== Latihan Napas 4-4-6 dengan Ring Progres SVG & Penghitung Putaran =====
  const RING_CIRCUMFERENCE = 2 * Math.PI * 68; // r = 68 -> ~427.26
  const breathPhases = [
    { label: 'Tarik napas', secs: 4, cls: 'breath-in', ringCls: '' },
    { label: 'Tahan', secs: 4, cls: 'breath-hold', ringCls: 'phase-hold' },
    { label: 'Buang napas', secs: 6, cls: 'breath-out', ringCls: 'phase-out' }
  ];

  const circle = $('#breath-circle');
  const phaseEl = $('#breath-phase');
  const countEl = $('#breath-count');
  const cyclesEl = $('#breath-cycles');
  const ringFill = $('.breath-ring-fill');
  const startBtn = $('#breath-start');
  const stopBtn = $('#breath-stop');

  let breathTimer = null;
  let breathPhaseIndex = 0;
  let breathRemaining = 0;
  let completedCycles = 0;

  function setRingProgress(progress, instant = false) {
    if (!ringFill) return;
    if (instant) {
      ringFill.classList.add('is-resetting');
    } else {
      ringFill.classList.remove('is-resetting');
    }
    const offset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progress)));
    ringFill.style.strokeDashoffset = String(offset);
  }

  function updateCyclesLabel() {
    if (!cyclesEl) return;
    cyclesEl.textContent = completedCycles > 0
      ? 'Putaran selesai: ' + completedCycles
      : '';
  }

  function breathSetPhase(index) {
    breathPhaseIndex = index;
    const current = breathPhases[index];
    breathRemaining = current.secs;

    if (circle) {
      circle.classList.remove('breath-in', 'breath-hold', 'breath-out');
      void circle.offsetWidth;
      circle.classList.add(current.cls);
    }
    if (ringFill) {
      ringFill.classList.remove('phase-hold', 'phase-out');
      if (current.ringCls) ringFill.classList.add(current.ringCls);
    }
    if (phaseEl) phaseEl.textContent = current.label;
    if (countEl) countEl.textContent = String(breathRemaining);

    // Reset ring to start of this phase, then advance to first tick
    setRingProgress(0, true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setRingProgress(1 / current.secs, false);
      });
    });
  }

  function breathStop(resetCycles = false) {
    if (breathTimer !== null) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    if (circle) circle.classList.remove('breath-in', 'breath-hold', 'breath-out');
    if (ringFill) ringFill.classList.remove('phase-hold', 'phase-out');
    setRingProgress(0, true);
    if (phaseEl) phaseEl.textContent = 'Siap?';
    if (countEl) countEl.textContent = '';
    if (startBtn) startBtn.hidden = false;
    if (stopBtn) stopBtn.hidden = true;
    if (resetCycles) {
      completedCycles = 0;
      updateCyclesLabel();
    }
  }

  function breathStart() {
    if (!circle || !phaseEl || !countEl) return;
    breathStop(false);
    breathSetPhase(0);
    if (startBtn) startBtn.hidden = true;
    if (stopBtn) stopBtn.hidden = false;

    breathTimer = setInterval(() => {
      breathRemaining -= 1;
      const current = breathPhases[breathPhaseIndex];
      if (breathRemaining <= 0) {
        const nextIndex = (breathPhaseIndex + 1) % breathPhases.length;
        if (nextIndex === 0) {
          completedCycles += 1;
          updateCyclesLabel();
        }
        breathSetPhase(nextIndex);
      } else {
        countEl.textContent = String(breathRemaining);
        const elapsed = current.secs - breathRemaining + 1;
        setRingProgress(elapsed / current.secs, false);
      }
    }, 1000);
  }

  if (startBtn) startBtn.addEventListener('click', breathStart);
  if (stopBtn) stopBtn.addEventListener('click', () => breathStop(false));

  // Auto-pause saat tab ditinggalkan agar timer tidak berjalan sendiri di latar belakang
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && breathTimer !== null) {
      breathStop(false);
    }
  });
})();
