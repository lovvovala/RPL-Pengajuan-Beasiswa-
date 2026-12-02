(function () {
  const DEBOUNCE_MS = 300;
  const PESAN_NIM_GALAT = 'NIM harus 10-12 digit angka';
  const PESAN_NAMA_GALAT = "Nama 3-100 karakter, hanya huruf, spasi, titik, ' dan -";

  const form = document.getElementById('beasiswa-form');
  const nimGroup = document.getElementById('nim-group');
  const nimInput = document.getElementById('nim-input');
  const nimMessage = document.getElementById('nim-message');

  const namaGroup = document.getElementById('nama-group');
  const namaInput = document.getElementById('nama-input');
  const namaMessage = document.getElementById('nama-message');

  const ipkGroup = document.getElementById('ipk-group');
  const ipkInput = document.getElementById('ipk-input');
  const ipkInlineText = document.getElementById('ipk-inline-text');
  const ipkHelper = document.getElementById('ipk-helper');
  const minIpkDisplay = document.getElementById('min-ipk-display');

  const validationBox = document.getElementById('validation-result');
  const validationHead = document.getElementById('validation-head');
  const validationTitle = document.getElementById('validation-title');
  const validationBadge = document.getElementById('validation-badge');
  const validationMessage = document.getElementById('validation-message');

  const btnKirim = document.getElementById('btn-kirim');
  const btnKirimLabel = document.getElementById('btn-kirim-label');
  const btnKembali = document.getElementById('btn-kembali');
  const btnResetForm = document.getElementById('btn-reset-form');
  const navigationNotice = document.getElementById('navigation-notice');
  const submissionSuccess = document.getElementById('submission-success');
  const successSummaryTitle = document.getElementById('success-summary-title');
  const successSummaryText = document.getElementById('success-summary-text');

  let ipkMin = 3.0;
  let nimValid = false;
  let namaValid = false;
  let ipkStatus = 'DEFAULT';
  let nimTouched = false;
  let namaTouched = false;
  let isSubmitting = false;

  let nimTimer = null;
  let namaTimer = null;
  let ipkTimer = null;
  let activeIpkRequestId = 0;

  function formatDuaDesimal(nilai) {
    return Number(nilai).toFixed(2);
  }

  function perbaruiTombolKirim() {
    btnKirim.disabled = isSubmitting || !(nimValid && namaValid && ipkStatus === 'ELIGIBLE');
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
          if (ipkStatus === 'DEFAULT') {
            ipkInlineText.textContent = `Batas Lolos: \u2265 ${formatted}`;
          }
        }
      })
      .catch(() => {
        const formatted = formatDuaDesimal(ipkMin);
        minIpkDisplay.textContent = formatted;
        if (ipkStatus === 'DEFAULT') {
          ipkInlineText.textContent = `Batas Lolos: \u2265 ${formatted}`;
        }
      });
  }

  function cekNimLokal(raw) {
    const trimmed = raw.trim();
    if (!/^\d{10,12}$/.test(trimmed)) {
      return { valid: false, pesan: PESAN_NIM_GALAT };
    }
    return { valid: true, pesan: 'NIM valid' };
  }

  function cekNamaLokal(raw) {
    const rapih = raw.trim().replace(/\s+/g, ' ');
    if (
      rapih.length < 3 ||
      rapih.length > 100 ||
      !/^[\p{L} .'-]+$/u.test(rapih) ||
      !/\p{L}/u.test(rapih)
    ) {
      return { valid: false, pesan: PESAN_NAMA_GALAT };
    }
    return { valid: true, pesan: 'Nama valid' };
  }

  function renderNimState(state, pesan) {
    nimGroup.setAttribute('data-state', state);
    if (state === 'valid') {
      nimValid = true;
      nimInput.setAttribute('aria-invalid', 'false');
    } else if (state === 'invalid') {
      nimValid = false;
      nimInput.setAttribute('aria-invalid', 'true');
    } else {
      nimValid = false;
      nimInput.setAttribute('aria-invalid', 'false');
    }
    nimMessage.textContent = pesan;
    perbaruiTombolKirim();
  }

  function renderNamaState(state, pesan) {
    namaGroup.setAttribute('data-state', state);
    if (state === 'valid') {
      namaValid = true;
      namaInput.setAttribute('aria-invalid', 'false');
    } else if (state === 'invalid') {
      namaValid = false;
      namaInput.setAttribute('aria-invalid', 'true');
    } else {
      namaValid = false;
      namaInput.setAttribute('aria-invalid', 'false');
    }
    namaMessage.textContent = pesan;
    perbaruiTombolKirim();
  }

  function validasiNimField() {
    const hasil = cekNimLokal(nimInput.value);
    renderNimState(hasil.valid ? 'valid' : 'invalid', hasil.pesan);
  }

  function validasiNamaField() {
    const hasil = cekNamaLokal(namaInput.value);
    renderNamaState(hasil.valid ? 'valid' : 'invalid', hasil.pesan);
  }

  function parseNilaiIpk(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { kosong: true, payload: null, numericValue: null };
    }

    // Mengubah koma desimal ke titik sebelum dikirim agar sesuai parser angka JSON.
    const normalized = trimmed.replace(/,/g, '.');
    const isNumericLiteral = /^-?\d+(\.\d+)?$/.test(normalized);
    if (!isNumericLiteral) {
      return { kosong: false, payload: trimmed, numericValue: null };
    }

    return { kosong: false, payload: Number(normalized), numericValue: Number(normalized) };
  }

  function renderIpkDefault() {
    ipkStatus = 'DEFAULT';
    ipkGroup.setAttribute('data-state', 'default');
    ipkInput.setAttribute('aria-invalid', 'false');
    ipkInlineText.textContent = `Batas Lolos: \u2265 ${formatDuaDesimal(ipkMin)}`;
    ipkHelper.textContent = 'Skala 0.00 - 4.00 (Gunakan tanda titik "." atau koma ",")';

    validationBox.setAttribute('data-state', 'default');
    validationBox.setAttribute('role', 'status');
    validationHead.hidden = true;
    validationMessage.textContent =
      'Silakan masukkan nilai IPK terakhir Anda untuk memvalidasi kelayakan.';

    perbaruiTombolKirim();
  }

  function renderIpkHasil(hasil, parsed) {
    const minStr = formatDuaDesimal(ipkMin);

    if (hasil.status === 'ELIGIBLE') {
      ipkStatus = 'ELIGIBLE';
      ipkGroup.setAttribute('data-state', 'eligible');
      ipkInput.setAttribute('aria-invalid', 'false');
      ipkInlineText.textContent = 'Memenuhi Syarat';
      ipkHelper.textContent = 'Skala 0.00 - 4.00';

      validationBox.setAttribute('data-state', 'eligible');
      validationBox.setAttribute('role', 'status');
      validationHead.hidden = false;
      validationTitle.textContent = 'IPK Memenuhi Syarat';
      validationBadge.textContent = 'ELIGIBLE';

      const nilaiStr =
        parsed.numericValue !== null ? formatDuaDesimal(parsed.numericValue) : '';
      validationMessage.textContent = nilaiStr
        ? `${hasil.pesan}. Nilai ${nilaiStr} memenuhi batas minimum ${minStr}.`
        : hasil.pesan;

      perbaruiTombolKirim();
      return;
    }

    if (hasil.status === 'DITOLAK') {
      ipkStatus = 'DITOLAK';
      ipkGroup.setAttribute('data-state', 'ditolak');
      ipkInput.setAttribute('aria-invalid', 'true');
      ipkInlineText.textContent = 'Tidak Memenuhi Syarat';
      ipkHelper.textContent = 'Skala 0.00 - 4.00';

      validationBox.setAttribute('data-state', 'ditolak');
      validationBox.setAttribute('role', 'alert');
      validationHead.hidden = false;
      validationTitle.textContent = 'Pengajuan Beasiswa Ditolak Otomatis';
      validationBadge.textContent = 'DITOLAK';
      validationMessage.textContent = `IPK Anda di bawah batas minimum ${minStr}. Pengajuan tidak dapat dikirim.`;

      perbaruiTombolKirim();
      return;
    }

    ipkStatus = 'ERROR';
    ipkGroup.setAttribute('data-state', 'error');
    ipkInput.setAttribute('aria-invalid', 'true');
    ipkInlineText.textContent = 'Format Tidak Valid';
    ipkHelper.textContent = 'Contoh penulisan yang benar: 3.25 atau 4.00';

    validationBox.setAttribute('data-state', 'error');
    validationBox.setAttribute('role', 'alert');
    validationHead.hidden = false;
    validationTitle.textContent = 'Input Nilai Tidak Valid';
    validationBadge.textContent = 'ERROR';
    validationMessage.textContent = 'IPK harus berupa angka 0.00 - 4.00';

    perbaruiTombolKirim();
  }

  function jalankanValidasiIpk() {
    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;
    const parsed = parseNilaiIpk(ipkInput.value);

    if (parsed.kosong) {
      activeIpkRequestId += 1;
      renderIpkDefault();
      return;
    }

    const requestId = ++activeIpkRequestId;

    fetch('/api/v1/pengajuan/validasi-ipk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: parsed.payload }),
    })
      .then((res) => res.json())
      .then((data) => {
        // Mengabaikan respons usang apabila pengguna sudah mengetik angka lebih baru.
        if (requestId !== activeIpkRequestId) {
          return;
        }
        renderIpkHasil(data, parsed);
      })
      .catch(() => {
        if (requestId !== activeIpkRequestId) {
          return;
        }
        renderIpkHasil({ status: 'ERROR', pesan: 'IPK harus angka 0.00 - 4.00' }, parsed);
      });
  }

  nimInput.addEventListener('input', () => {
    const cleaned = nimInput.value.replace(/\D/g, '').slice(0, 12);
    if (nimInput.value !== cleaned) {
      nimInput.value = cleaned;
    }
    nimTouched = true;
    submissionSuccess.hidden = true;
    navigationNotice.hidden = true;

    clearTimeout(nimTimer);
    nimTimer = setTimeout(() => {
      validasiNimField();
    }, DEBOUNCE_MS);
  });

  nimInput.addEventListener('blur', () => {
    clearTimeout(nimTimer);
    nimTouched = true;
    validasiNimField();
  });

  namaInput.addEventListener('input', () => {
    namaTouched = true;
    submissionSuccess.hidden = true;
    navigationNotice.hidden = true;

    clearTimeout(namaTimer);
    namaTimer = setTimeout(() => {
      validasiNamaField();
    }, DEBOUNCE_MS);
  });

  namaInput.addEventListener('blur', () => {
    clearTimeout(namaTimer);
    namaTouched = true;
    validasiNamaField();
  });

  ipkInput.addEventListener('input', () => {
    clearTimeout(ipkTimer);
    if (ipkInput.value.trim() === '') {
      activeIpkRequestId += 1;
      renderIpkDefault();
      return;
    }

    ipkTimer = setTimeout(() => {
      jalankanValidasiIpk();
    }, DEBOUNCE_MS);
  });

  ipkInput.addEventListener('blur', () => {
    clearTimeout(ipkTimer);
    if (ipkInput.value.trim() === '') {
      renderIpkDefault();
      return;
    }
    jalankanValidasiIpk();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    if (!nimTouched) {
      nimTouched = true;
      validasiNimField();
    }
    if (!namaTouched) {
      namaTouched = true;
      validasiNamaField();
    }

    const parsedIpk = parseNilaiIpk(ipkInput.value);
    if (!nimValid || !namaValid || ipkStatus !== 'ELIGIBLE' || parsedIpk.kosong) {
      return;
    }

    isSubmitting = true;
    btnKirimLabel.textContent = 'Mengirim...';
    perbaruiTombolKirim();
    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;

    fetch('/api/v1/pengajuan/kirim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim: nimInput.value.trim(),
        nama: namaInput.value,
        ipk: parsedIpk.payload,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        return { ok: res.ok, data };
      })
      .then(({ ok, data }) => {
        if (ok && data.status === 'OK') {
          const ipkFormatted =
            parsedIpk.numericValue !== null
              ? formatDuaDesimal(parsedIpk.numericValue)
              : ipkInput.value;
          successSummaryTitle.textContent = data.pesan || 'Pengajuan berhasil dikirim';
          successSummaryText.textContent = `Data akademik untuk NIM ${nimInput.value.trim()} (${namaInput.value.trim().replace(/\s+/g, ' ')}) dengan IPK ${ipkFormatted} telah tervalidasi dan dikirim.`;
          submissionSuccess.hidden = false;
          return;
        }

        if (data && data.galat) {
          if (data.galat.nim) {
            renderNimState('invalid', data.galat.nim);
          }
          if (data.galat.nama) {
            renderNamaState('invalid', data.galat.nama);
          }
          if (data.galat.ipk) {
            const minStr = formatDuaDesimal(ipkMin);
            const isDitolak = data.galat.ipk.startsWith('IPK minimum');
            renderIpkHasil(
              {
                status: isDitolak ? 'DITOLAK' : 'ERROR',
                pesan: isDitolak ? `IPK minimum ${minStr}` : data.galat.ipk,
              },
              parsedIpk
            );
          }
        }
      })
      .catch(() => {
        navigationNotice.textContent =
          'Gagal terhubung ke server saat mengirim pengajuan. Silakan coba kembali.';
        navigationNotice.hidden = false;
      })
      .finally(() => {
        isSubmitting = false;
        btnKirimLabel.textContent = 'Kirim Pengajuan';
        perbaruiTombolKirim();
      });
  });

  btnKembali.addEventListener('click', () => {
    navigationNotice.textContent =
      'Anda sedang berada pada Langkah 2: Data Akademik. Langkah 1 (Data Diri) sudah ditandai selesai.';
    navigationNotice.hidden = false;
  });

  btnResetForm.addEventListener('click', () => {
    clearTimeout(nimTimer);
    clearTimeout(namaTimer);
    clearTimeout(ipkTimer);
    activeIpkRequestId += 1;

    nimInput.value = '';
    namaInput.value = '';
    ipkInput.value = '';
    nimTouched = false;
    namaTouched = false;
    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;

    renderNimState('neutral', 'Masukkan 10-12 digit angka NIM aktif.');
    renderNamaState('neutral', '3-100 karakter sesuai Kartu Tanda Mahasiswa.');
    renderIpkDefault();
    nimInput.focus();
  });

  muatKonfigurasi();
  renderNimState('neutral', 'Masukkan 10-12 digit angka NIM aktif.');
  renderNamaState('neutral', '3-100 karakter sesuai Kartu Tanda Mahasiswa.');
  renderIpkDefault();
})();
