/* Ruang Pulih — Refleksi Diri: Jurnal, Statistik Suasana Hati & Kuis Edukasi */
(function () {
  const { $, esc, escAttr, emotionIcon } = window.RP;

  // ===== Tanggal Dinamis di Lembar Jurnal =====
  const journalDateEl = $('.journal-date');
  if (journalDateEl) {
    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    journalDateEl.textContent = todayFormatted + ' ✎';
  }

  // ===== Pemilih Suasana Hati =====
  const moods = ['Senang', 'Sedih', 'Cemas', 'Marah', 'Lelah', 'Malu', 'Tenang', 'Kesal'];
  let mood = '';

  function setJournalMsg(text, tone) {
    const msg = $('#jmsg');
    if (!msg) return;
    msg.textContent = text;
    if (tone && text) msg.dataset.tone = tone;
    else delete msg.dataset.tone;
  }

  function selectJournalMood(label) {
    mood = label;
    document.querySelectorAll('#moods .chip').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.label === label));
    });
  }

  const moodsWrap = $('#moods');
  if (moodsWrap) {
    moods.forEach((label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.dataset.label = label;
      button.innerHTML = emotionIcon(label) + '<span>' + label + '</span>';
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        selectJournalMood(mood === label ? '' : label);
      });
      moodsWrap.appendChild(button);
    });
  }

  // Baca pre-select emosi dari query parameter (?emosi=Cemas)
  const params = new URLSearchParams(location.search);
  const preselectedMood = params.get('emosi');
  if (preselectedMood && moods.includes(preselectedMood)) {
    selectJournalMood(preselectedMood);
    const j1 = $('#j1');
    if (j1) {
      j1.placeholder = 'Ceritakan tentang rasa ' + preselectedMood.toLowerCase() + ' yang kamu rasakan hari ini…';
    }
  }

  // ===== Penyimpanan Jurnal (kompatibel penuh dengan data lama rp_jurnal) =====
  let store = [];
  let journalSnapshot = null;
  let clearPending = false;

  function loadJournal() {
    try {
      journalSnapshot = localStorage.getItem('rp_jurnal');
      const entries = journalSnapshot === null ? [] : JSON.parse(journalSnapshot);
      if (!Array.isArray(entries)) throw new Error('Format jurnal tidak sesuai');

      store = entries
        .filter((entry) => {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
          return ['m', 'a', 'b', 'c'].some((key) => typeof entry[key] === 'string' && entry[key].trim());
        })
        .map((entry) => ({
          t: typeof entry.t === 'string' ? entry.t : '',
          iso: typeof entry.iso === 'string' ? entry.iso : '',
          m: typeof entry.m === 'string' ? entry.m : '',
          a: typeof entry.a === 'string' ? entry.a : '',
          b: typeof entry.b === 'string' ? entry.b : '',
          c: typeof entry.c === 'string' ? entry.c : ''
        }));

      if (store.length !== entries.length) {
        setJournalMsg('Sebagian catatan tidak dapat dibaca.', 'warn');
      }
    } catch (error) {
      store = [];
      setJournalMsg('Catatan sebelumnya tidak dapat dibaca.', 'warn');
    }
  }

  function persist(nextEntries, failureMessage) {
    try {
      if (localStorage.getItem('rp_jurnal') !== journalSnapshot) {
        loadJournal();
        renderJ();
        setJournalMsg('Daftar catatan sudah diperbarui. Silakan coba lagi.', 'warn');
        return false;
      }
      const serialized = JSON.stringify(nextEntries);
      localStorage.setItem('rp_jurnal', serialized);
      journalSnapshot = serialized;
    } catch (error) {
      setJournalMsg(failureMessage, 'warn');
      return false;
    }
    store = nextEntries;
    renderJ();
    renderMoodStats();
    return true;
  }

  function resetClearConfirmation() {
    clearPending = false;
    const clearButton = $('#clearJ');
    if (clearButton) {
      clearButton.textContent = 'Hapus semua catatan';
      clearButton.classList.remove('danger-confirm');
    }
  }

  function renderEditForm(article, entry, index) {
    article.innerHTML =
      '<small>' + esc(entry.t) + '</small>' +
      '<label class="q" for="edit-m-' + index + '">Suasana hati</label>' +
      '<input class="edit-input" id="edit-m-' + index + '" type="text" value="' + escAttr(entry.m) + '">' +
      '<label class="q" for="edit-a-' + index + '">Apa yang kamu rasakan dan apa penyebabnya?</label>' +
      '<textarea id="edit-a-' + index + '">' + esc(entry.a) + '</textarea>' +
      '<label class="q" for="edit-b-' + index + '">Satu hal kecil yang kamu syukuri hari ini?</label>' +
      '<textarea id="edit-b-' + index + '">' + esc(entry.b) + '</textarea>' +
      '<label class="q" for="edit-c-' + index + '">Hal apa yang ingin kamu kembangkan minggu ini?</label>' +
      '<textarea id="edit-c-' + index + '">' + esc(entry.c) + '</textarea>' +
      '<p class="journal-actions">' +
      '<button type="button" class="btn" data-save="' + index + '">Simpan perubahan</button>' +
      '<button type="button" class="entry-delete" data-cancel="' + index + '">Batal</button>' +
      '</p>';
  }

  function renderJ() {
    resetClearConfirmation();
    const clearBtn = $('#clearJ');
    const exportBtn = $('#exportJ');
    const listEl = $('#jlist');
    if (clearBtn) clearBtn.hidden = !store.length;
    if (exportBtn) exportBtn.hidden = !store.length;
    if (!listEl) return;

    listEl.innerHTML = store.map((entry, index) => {
      const fields = [
        ['Perasaan', entry.a],
        ['Disyukuri', entry.b],
        ['Ingin dikembangkan', entry.c]
      ];
      const body = fields
        .filter(([, value]) => value.trim())
        .map(([label, value]) => '<p><strong>' + label + '</strong><br>' + esc(value) + '</p>')
        .join('');
      return (
        '<article class="entry">' +
        '<small>' + esc(entry.t) + '</small>' +
        '<h3>' + emotionIcon(entry.m) + '<span>' + esc(entry.m || 'Catatan pribadi') + '</span></h3>' +
        body +
        '<button type="button" class="entry-delete" data-e="' + index + '">Ubah</button> ' +
        '<button type="button" class="entry-delete" data-i="' + index + '">Hapus</button>' +
        '</article>'
      );
    }).join('') || '<p>Belum ada catatan. Jurnal yang kamu simpan akan muncul di sini.</p>';
  }

  const saveJButton = $('#saveJ');
  if (saveJButton) {
    saveJButton.addEventListener('click', () => {
      const a = $('#j1').value.trim();
      const b = $('#j2').value.trim();
      const c = $('#j3').value.trim();
      if (!mood && !a && !b && !c) {
        setJournalMsg('Isi minimal satu bagian dulu ya.', 'warn');
        return;
      }
      const now = new Date();
      const entry = {
        t: now.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
        iso: now.toISOString(),
        m: mood,
        a,
        b,
        c
      };
      if (!persist([entry, ...store], 'Jurnal belum tersimpan. Isianmu masih ada. Silakan coba lagi.')) return;
      $('#j1').value = '';
      $('#j2').value = '';
      $('#j3').value = '';
      selectJournalMood('');
      setJournalMsg('Jurnal tersimpan.', 'ok');
    });
  }

  const jlistEl = $('#jlist');
  if (jlistEl) {
    jlistEl.addEventListener('click', (ev) => {
      const target = ev.target.closest('button');
      if (!target) return;

      const editIndex = target.getAttribute('data-e');
      if (editIndex !== null) {
        const article = target.closest('article');
        const entry = store[Number(editIndex)];
        if (article && entry) renderEditForm(article, entry, Number(editIndex));
        return;
      }

      const saveIndex = target.getAttribute('data-save');
      if (saveIndex !== null) {
        const idx = Number(saveIndex);
        const current = store[idx];
        if (!current) return;
        const moodInput = $('#edit-m-' + idx);
        const aInput = $('#edit-a-' + idx);
        const bInput = $('#edit-b-' + idx);
        const cInput = $('#edit-c-' + idx);
        if (!moodInput || !aInput || !bInput || !cInput) return;

        const m = moodInput.value.trim();
        const a = aInput.value.trim();
        const b = bInput.value.trim();
        const c = cInput.value.trim();

        if (!m && !a && !b && !c) {
          setJournalMsg('Isi minimal satu bagian sebelum menyimpan perubahan.', 'warn');
          return;
        }

        const nextEntries = store.slice();
        nextEntries[idx] = { t: current.t, iso: current.iso || '', m, a, b, c };
        if (persist(nextEntries, 'Catatan gagal diperbarui. Silakan coba lagi.')) {
          setJournalMsg('Catatan diperbarui.', 'ok');
        }
        return;
      }

      if (target.getAttribute('data-cancel') !== null) {
        renderJ();
        return;
      }

      const deleteIndex = target.getAttribute('data-i');
      if (deleteIndex !== null) {
        const remaining = store.slice();
        remaining.splice(Number(deleteIndex), 1);
        if (persist(remaining, 'Catatan gagal dihapus. Silakan coba lagi.')) {
          setJournalMsg('Catatan dihapus.', 'ok');
        }
      }
    });
  }

  const clearJButton = $('#clearJ');
  if (clearJButton) {
    clearJButton.addEventListener('click', function () {
      if (!store.length) return;
      if (!clearPending) {
        clearPending = true;
        this.textContent = 'Ketuk lagi untuk menghapus semua';
        this.classList.add('danger-confirm');
        return;
      }
      resetClearConfirmation();
      if (persist([], 'Catatan gagal dihapus. Silakan coba lagi.')) {
        setJournalMsg('Semua catatan dihapus.', 'ok');
      }
    });
  }

  const exportJButton = $('#exportJ');
  if (exportJButton) {
    exportJButton.addEventListener('click', () => {
      if (!store.length) {
        setJournalMsg('Belum ada catatan untuk diunduh.', 'warn');
        return;
      }
      const blocks = store.map((entry) => [
        entry.t,
        entry.m || 'Catatan pribadi',
        '',
        'Perasaan: ' + (entry.a || '-'),
        'Disyukuri: ' + (entry.b || '-'),
        'Ingin dikembangkan: ' + (entry.c || '-')
      ].join('\n'));
      const text = 'Jurnal Ruang Pulih\n\n' + blocks.join('\n\n---\n\n');
      try {
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'jurnal-ruang-pulih.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setJournalMsg('Jurnal diunduh.', 'ok');
      } catch (error) {
        setJournalMsg('Jurnal gagal diunduh. Silakan coba lagi.', 'warn');
      }
    });
  }

  // ===== Statistik Suasana Hati & Streak =====
  const moodMonthMap = {
    jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5,
    jul: 6, agu: 7, agt: 7, aug: 7, sep: 8, sept: 8,
    okt: 9, oct: 9, nov: 10, des: 11, dec: 11
  };

  function parseEntryDate(entry) {
    if (entry.iso) {
      const d = new Date(entry.iso);
      if (!isNaN(d.getTime())) return d;
    }
    if (typeof entry.t !== 'string') return null;
    const match = entry.t.match(/(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);
    if (!match) return null;
    const month = moodMonthMap[match[2].toLowerCase()];
    if (month === undefined) return null;
    const date = new Date(Number(match[3]), month, Number(match[1]));
    return isNaN(date.getTime()) ? null : date;
  }

  function dateKey(date) {
    return (
      date.getFullYear() + '-' +
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0')
    );
  }

  function renderMoodStats() {
    const bars = $('#mood-bars');
    const streakEl = $('#mood-streak');
    if (!bars || !streakEl) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);

    const counts = {};
    const daySet = {};

    store.forEach((entry) => {
      const date = parseEntryDate(entry);
      if (!date) return;
      date.setHours(0, 0, 0, 0);
      daySet[dateKey(date)] = true;
      if (date >= weekAgo && date <= today) {
        const label = entry.m.trim() || 'Tanpa suasana hati';
        counts[label] = (counts[label] || 0) + 1;
      }
    });

    const labels = Object.keys(counts);
    let streak = 0;
    let cursor = new Date(today);
    while (daySet[dateKey(cursor)]) {
      streak += 1;
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
    }

    if (!labels.length) {
      streakEl.textContent = 'Belum ada catatan minggu ini. Tulis jurnal pertamamu di atas!';
      bars.innerHTML = '';
      return;
    }

    streakEl.textContent = streak > 0
      ? 'Kamu sudah menulis jurnal ' + streak + ' hari berturut-turut.'
      : 'Ada ' + labels.reduce((sum, l) => sum + counts[l], 0) + ' catatan dalam 7 hari terakhir.';

    const max = Math.max(...labels.map((label) => counts[label]));
    bars.innerHTML = labels.map((label) => {
      const n = counts[label];
      const pct = Math.round((n / max) * 100);
      return (
        '<div class="mood-row">' +
        '<span class="mood-label">' + esc(label) + '</span>' +
        '<span class="mood-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="mood-count">' + n + '</span>' +
        '</div>'
      );
    }).join('');
  }

  if ($('#jlist') && $('#clearJ') && $('#jmsg')) {
    loadJournal();
    renderJ();
    renderMoodStats();
  }

  // ===== Kuis Edukasi (progress bar persisten agar teranimasi halus) =====
  const qs = [
    [
      'Apa yang dimaksud dengan pengenalan diri?',
      ['Menilai orang lain', 'Memahami perasaan, kelebihan, dan kebutuhan diri sendiri', 'Selalu mengikuti tren'],
      1,
      'Pengenalan diri adalah memahami diri apa adanya.'
    ],
    [
      'Langkah pertama mengelola emosi adalah…',
      ['Menyadari dan menamai perasaan', 'Memendam perasaan', 'Menyalahkan orang lain'],
      0,
      'Menyadari dan menamai emosi membantu kita merespons dengan lebih tenang.'
    ],
    [
      'Mana yang termasuk cara sehat menghadapi cemas?',
      ['Menghindari semua tugas', 'Latihan napas dan memecah tugas', 'Begadang terus'],
      1,
      'Napas teratur dan langkah kecil menurunkan rasa kewalahan.'
    ],
    [
      'Menunda tugas sering berkaitan dengan…',
      ['Menghindari rasa tidak nyaman seperti takut gagal', 'Selalu karena malas', 'Belum mendapat tenggat baru'],
      0,
      'Menunda sering menjadi cara menghindari perasaan tidak nyaman.'
    ],
    [
      'Jika merasa butuh dukungan lebih, sebaiknya kamu…',
      ['Menanggung sendiri', 'Bercerita pada orang tepercaya atau tenaga profesional', 'Menunggu sampai hilang sendiri'],
      1,
      'Meminta bantuan adalah tanda kekuatan, bukan kelemahan.'
    ]
  ];

  let qi = 0;
  let sc = 0;

  function quizBestScore() {
    try {
      const raw = localStorage.getItem('rp_kuis_terbaik');
      const n = raw === null ? null : Number(raw);
      if (n === null || isNaN(n)) return null;
      return Math.max(0, Math.min(qs.length, n));
    } catch (error) {
      return null;
    }
  }

  function quizSaveBest(score) {
    const best = quizBestScore();
    if (best === null || score > best) {
      try {
        localStorage.setItem('rp_kuis_terbaik', String(score));
      } catch (error) {
        // Skor terbaik tetap berlaku di sesi ini
      }
      return score;
    }
    return best;
  }

  const quizEl = $('#quiz');
  if (quizEl) {
    quizEl.innerHTML = '<div class="bar2"><i id="quiz-progress"></i></div><div id="quiz-body"></div>';
    const progressEl = $('#quiz-progress');
    const bodyEl = $('#quiz-body');

    function renderQ(animate = false) {
      if (animate) {
        bodyEl.classList.remove('is-updating');
      }

      if (qi >= qs.length) {
        if (progressEl) progressEl.style.width = '100%';
        const best = quizSaveBest(sc);
        const msg = sc >= 4
          ? 'Kamu sudah memahami materinya dengan baik.'
          : sc >= 2
            ? 'Lumayan! Baca lagi materi untuk memperkuat pemahamanmu.'
            : 'Tidak apa-apa. Yuk pelajari lagi halaman Kenali Diri dan Kenali Emosi.';
        bodyEl.innerHTML =
          '<span class="quiz-score">Selesai · ' + sc + '/' + qs.length + ' benar</span>' +
          '<h3>Skor kamu: ' + sc + ' dari ' + qs.length + '</h3>' +
          '<p class="quiz-meta">Skor terbaikmu: ' + best + ' dari ' + qs.length + '</p>' +
          '<p>' + msg + '</p>' +
          '<button type="button" class="btn" id="rq">Ulangi kuis</button>';
        $('#rq').addEventListener('click', () => {
          qi = 0;
          sc = 0;
          renderQ(true);
        });
      } else {
        if (progressEl) progressEl.style.width = ((qi / qs.length) * 100) + '%';
        const d = qs[qi];
        let bestLine = '';
        if (qi === 0) {
          const best0 = quizBestScore();
          if (best0 !== null) {
            bestLine = '<p class="quiz-meta">Skor terbaikmu: ' + best0 + ' dari ' + qs.length + '</p>';
          }
        }
        bodyEl.innerHTML =
          bestLine +
          '<p class="quiz-meta">Pertanyaan ' + (qi + 1) + ' dari ' + qs.length + '</p>' +
          '<h3>' + d[0] + '</h3>' +
          '<div id="opts"></div>' +
          '<p id="fb" role="status"></p>' +
          '<button type="button" class="btn" id="nx" hidden disabled>' +
          (qi === qs.length - 1 ? 'Lihat hasil' : 'Lanjut') +
          '</button>';

        const nextBtn = $('#nx');
        const optsWrap = $('#opts');

        d[1].forEach((optionText, k) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt';
          b.textContent = optionText;
          b.addEventListener('click', () => {
            if (!nextBtn.disabled) return;
            const all = optsWrap.querySelectorAll('.opt');
            all.forEach((x, j) => {
              x.disabled = true;
              if (j === d[2]) x.classList.add('ok');
            });
            if (k === d[2]) sc += 1;
            else b.classList.add('no');

            if (progressEl) progressEl.style.width = (((qi + 1) / qs.length) * 100) + '%';
            $('#fb').textContent = (k === d[2] ? 'Benar! ' : 'Belum tepat. ') + d[3];
            nextBtn.disabled = false;
            nextBtn.hidden = false;
          });
          optsWrap.appendChild(b);
        });

        nextBtn.addEventListener('click', () => {
          if (nextBtn.disabled) return;
          qi += 1;
          renderQ(true);
        });
      }

      if (animate) {
        void bodyEl.offsetWidth;
        bodyEl.classList.add('is-updating');
      }
    }

    renderQ(false);
  }
})();
