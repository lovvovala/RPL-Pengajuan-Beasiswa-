(function () {
  const DEBOUNCE_MS = 300;

  const ipkInput = document.getElementById('ipk-input');
  const ipkStatusIcon = document.getElementById('ipk-status-icon');
  const ipkInlineStatus = document.getElementById('ipk-inline-status');
  const ipkHelper = document.getElementById('ipk-helper');
  const minIpkDisplay = document.getElementById('min-ipk-display');
  const inlineMinIpk = document.getElementById('inline-min-ipk');

  const validationBox = document.getElementById('validation-result');
  const validationIcon = document.getElementById('validation-icon');
  const validationHead = document.getElementById('validation-head');
  const validationTitle = document.getElementById('validation-title');
  const validationBadge = document.getElementById('validation-badge');
  const validationMessage = document.getElementById('validation-message');

  const btnKirim = document.getElementById('btn-kirim');
  const btnKembali = document.getElementById('btn-kembali');
  const btnResetForm = document.getElementById('btn-reset-form');
  const form = document.getElementById('beasiswa-form');
  const nimInput = document.getElementById('nim-input');
  const namaInput = document.getElementById('nama-input');
  const navigationNotice = document.getElementById('navigation-notice');
  const submissionSuccess = document.getElementById('submission-success');
  const successSummaryText = document.getElementById('success-summary-text');
  const presetButtons = document.querySelectorAll('.preset-btn');

  let ipkMin = 3.0;
  let currentStatus = 'DEFAULT';
  let debounceTimer = null;
  let activeRequestId = 0;

  const ICONS = {
    defaultBox:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="#64748B" stroke-width="1.8"/><path d="M7 10h2M11 10h2M15 10h2M7 14h10" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/></svg>',
    eligibleSolid:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#16A34A"/><path d="M8 12.4L10.8 15.1L16.2 9.5" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ditolakSolid:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#DC2626"/><path d="M9 9L15 15M15 9L9 15" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/></svg>',
    errorSolid:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3L22 20H2L12 3Z" fill="#D97706"/><path d="M12 10V14" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.1" fill="#FFFFFF"/></svg>',
    inlineCheck:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#16A34A"/><path d="M8 12.4L10.8 15.1L16.2 9.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    inlineCross:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#DC2626"/><path d="M9 9L15 15M15 9L9 15" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></svg>',
    inlineWarn:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 3L22 20H2L12 3Z" fill="#D97706"/><path d="M12 10V14" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.1" fill="#FFFFFF"/></svg>',
  };

  function formatDuaDesimal(nilai) {
    return Number(nilai).toFixed(2);
  }

  function muatKonfigurasi() {
    fetch('/api/v1/pengajuan/config')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Gagal memuat konfigurasi');
        }
        return res.json();
      })
      .then((data) => {
        if (typeof data.ipkMin === 'number' && Number.isFinite(data.ipkMin)) {
          ipkMin = data.ipkMin;
          const formatted = formatDuaDesimal(ipkMin);
          minIpkDisplay.textContent = formatted;
          inlineMinIpk.textContent = formatted;
        }
      })
      .catch(() => {
        // Mempertahankan nilai default 3.00 saat jaringan gagal agar antarmuka tetap berfungsi.
        const formatted = formatDuaDesimal(ipkMin);
        minIpkDisplay.textContent = formatted;
        inlineMinIpk.textContent = formatted;
      });
  }

  function parseNilaiIpk(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { kosong: true, payload: null, numericValue: null };
    }

    // Normalisasi koma ke titik sebelum dikirim agar standar angka JSON tetap valid.
    const normalized = trimmed.replace(/,/g, '.');
    const isNumericLiteral = /^-?\d+(\.\d+)?$/.test(normalized);
    if (!isNumericLiteral) {
      return { kosong: false, payload: trimmed, numericValue: null };
    }

    const numericValue = Number(normalized);
    return { kosong: false, payload: numericValue, numericValue };
  }

  function resetStateClass(el) {
    el.classList.remove('state-default', 'state-eligible', 'state-ditolak', 'state-error');
  }

  function renderStateDefault() {
    currentStatus = 'DEFAULT';
    resetStateClass(ipkInput);
    resetStateClass(ipkInlineStatus);
    resetStateClass(validationBox);

    ipkInput.setAttribute('aria-invalid', 'false');
    ipkStatusIcon.innerHTML = '';

    ipkInlineStatus.classList.add('state-default');
    ipkInlineStatus.innerHTML = `Batas Lolos: &ge; <span class="tabular-nums">${formatDuaDesimal(ipkMin)}</span>`;

    ipkHelper.textContent = 'Skala 0.00 - 4.00 (Gunakan tanda titik "." atau koma ",")';
    ipkHelper.classList.remove('is-error');

    validationBox.classList.add('state-default');
    validationBox.setAttribute('role', 'status');
    validationIcon.innerHTML = ICONS.defaultBox;
    validationHead.hidden = true;
    validationMessage.textContent =
      'Silakan masukkan nilai IPK terakhir Anda untuk memvalidasi kelayakan.';

    btnKirim.disabled = true;
    submissionSuccess.hidden = true;
  }

  function renderStateHasil(hasil, parsed) {
    const minStr = formatDuaDesimal(ipkMin);
    resetStateClass(ipkInput);
    resetStateClass(ipkInlineStatus);
    resetStateClass(validationBox);
    submissionSuccess.hidden = true;

    if (hasil.status === 'ELIGIBLE') {
      currentStatus = 'ELIGIBLE';
      ipkInput.classList.add('state-eligible');
      ipkInput.setAttribute('aria-invalid', 'false');
      ipkStatusIcon.innerHTML = ICONS.eligibleSolid;

      ipkInlineStatus.classList.add('state-eligible');
      ipkInlineStatus.innerHTML = `${ICONS.inlineCheck}<span>Memenuhi Syarat</span>`;

      ipkHelper.textContent = 'Skala 0.00 - 4.00';
      ipkHelper.classList.remove('is-error');

      validationBox.classList.add('state-eligible');
      validationBox.setAttribute('role', 'status');
      validationIcon.innerHTML = ICONS.eligibleSolid;
      validationHead.hidden = false;
      validationTitle.textContent = 'IPK Memenuhi Syarat';
      validationBadge.textContent = 'ELIGIBLE';

      const nilaiStr =
        parsed.numericValue !== null ? formatDuaDesimal(parsed.numericValue) : '';
      validationMessage.textContent = nilaiStr
        ? `${hasil.pesan}. Nilai ${nilaiStr} memenuhi batas minimum ${minStr}.`
        : hasil.pesan;

      btnKirim.disabled = false;
      return;
    }

    if (hasil.status === 'DITOLAK') {
      currentStatus = 'DITOLAK';
      ipkInput.classList.add('state-ditolak');
      ipkInput.setAttribute('aria-invalid', 'false');
      ipkStatusIcon.innerHTML = ICONS.ditolakSolid;

      ipkInlineStatus.classList.add('state-ditolak');
      ipkInlineStatus.innerHTML = `${ICONS.inlineCross}<span>Tidak Memenuhi Syarat</span>`;

      ipkHelper.textContent = 'Skala 0.00 - 4.00';
      ipkHelper.classList.remove('is-error');

      validationBox.classList.add('state-ditolak');
      validationBox.setAttribute('role', 'alert');
      validationIcon.innerHTML = ICONS.ditolakSolid;
      validationHead.hidden = false;
      validationTitle.textContent = 'Pengajuan Beasiswa Ditolak Otomatis';
      validationBadge.textContent = 'DITOLAK';
      validationMessage.textContent = `IPK Anda di bawah batas minimum ${minStr}. Pengajuan tidak dapat dikirim.`;

      btnKirim.disabled = true;
      return;
    }

    currentStatus = 'ERROR';
    ipkInput.classList.add('state-error');
    ipkInput.setAttribute('aria-invalid', 'true');
    ipkStatusIcon.innerHTML = ICONS.errorSolid;

    ipkInlineStatus.classList.add('state-error');
    ipkInlineStatus.innerHTML = `${ICONS.inlineWarn}<span>Format Tidak Valid</span>`;

    ipkHelper.textContent = 'Contoh penulisan yang benar: 3.25 atau 4.00';
    ipkHelper.classList.add('is-error');

    validationBox.classList.add('state-error');
    validationBox.setAttribute('role', 'alert');
    validationIcon.innerHTML = ICONS.errorSolid;
    validationHead.hidden = false;
    validationTitle.textContent = 'Input Nilai Tidak Valid';
    validationBadge.textContent = 'ERROR';
    validationMessage.textContent = 'IPK harus berupa angka 0.00 - 4.00';

    btnKirim.disabled = true;
  }

  function jalankanValidasi() {
    navigationNotice.hidden = true;
    const parsed = parseNilaiIpk(ipkInput.value);

    if (parsed.kosong) {
      activeRequestId += 1;
      renderStateDefault();
      return;
    }

    const requestId = ++activeRequestId;

    fetch('/api/v1/pengajuan/validasi-ipk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: parsed.payload }),
    })
      .then((res) => res.json())
      .then((data) => {
        // Mengabaikan respons lama apabila pengguna sudah mengetik nilai yang lebih baru.
        if (requestId !== activeRequestId) {
          return;
        }
        renderStateHasil(data, parsed);
      })
      .catch(() => {
        if (requestId !== activeRequestId) {
          return;
        }
        renderStateHasil({ status: 'ERROR', pesan: 'IPK harus angka 0.00 - 4.00' }, parsed);
      });
  }

  ipkInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    if (ipkInput.value.trim() === '') {
      activeRequestId += 1;
      renderStateDefault();
      return;
    }

    debounceTimer = setTimeout(() => {
      jalankanValidasi();
    }, DEBOUNCE_MS);
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      clearTimeout(debounceTimer);
      ipkInput.value = btn.getAttribute('data-preset') || '';
      ipkInput.focus();
      jalankanValidasi();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (currentStatus !== 'ELIGIBLE') {
      return;
    }

    const parsed = parseNilaiIpk(ipkInput.value);
    const ipkFormatted =
      parsed.numericValue !== null ? formatDuaDesimal(parsed.numericValue) : ipkInput.value;

    successSummaryText.textContent = `Data akademik atas nama ${namaInput.value} (NIM ${nimInput.value}) dengan IPK ${ipkFormatted} telah tercatat untuk langkah berikutnya.`;
    submissionSuccess.hidden = false;
    navigationNotice.hidden = true;
  });

  btnKembali.addEventListener('click', () => {
    navigationNotice.textContent =
      'Anda sedang berada pada pratinjau Langkah 2: Data Akademik. Langkah 1 (Data Diri) sudah ditandai selesai.';
    navigationNotice.hidden = false;
  });

  btnResetForm.addEventListener('click', () => {
    clearTimeout(debounceTimer);
    ipkInput.value = '';
    navigationNotice.hidden = true;
    renderStateDefault();
    ipkInput.focus();
  });

  muatKonfigurasi();
  renderStateDefault();
})();
