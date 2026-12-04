(function () {
  const DEBOUNCE_MS = 300;

  const form = document.getElementById('beasiswa-form');
  const siakadNama = document.getElementById('siakad-nama');
  const siakadNim = document.getElementById('siakad-nim');
  const siakadProdi = document.getElementById('siakad-prodi');
  const siakadJenjang = document.getElementById('siakad-jenjang');

  const minIpkDisplay = document.getElementById('min-ipk-display');
  const minSemesterDisplay = document.getElementById('min-semester-display');
  const semesterHint = document.getElementById('semester-hint');

  const semesterGroup = document.getElementById('semester-group');
  const semesterInput = document.getElementById('semester-input');
  const semesterMessage = document.getElementById('semester-message');

  const ipkGroup = document.getElementById('ipk-group');
  const ipkInput = document.getElementById('ipk-input');
  const ipkInlineText = document.getElementById('ipk-inline-text');
  const ipkMessage = document.getElementById('ipk-message');

  const ipsGroup = document.getElementById('ips-group');
  const ipsInput = document.getElementById('ips-input');
  const ipsMessage = document.getElementById('ips-message');

  const sksGroup = document.getElementById('sks-group');
  const sksInput = document.getElementById('sks-input');
  const sksMessage = document.getElementById('sks-message');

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
  const successSummaryText = document.getElementById('success-summary-text');

  let ipkMin = 3.0;
  let semesterMin = 3;
  let layakSubmit = false;
  let isSubmitting = false;

  const touched = {
    semester: false,
    ipk: false,
    ips: false,
    sks: false,
  };

  let debounceTimer = null;
  let activeRequestId = 0;

  function formatDuaDesimal(nilai) {
    return Number(nilai).toFixed(2);
  }

  function perbaruiTombolKirim() {
    btnKirim.disabled = isSubmitting || !layakSubmit;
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
        }
        if (typeof data.semesterMin === 'number' && Number.isInteger(data.semesterMin)) {
          semesterMin = data.semesterMin;
        }
        const formattedIpk = formatDuaDesimal(ipkMin);
        minIpkDisplay.textContent = formattedIpk;
        minSemesterDisplay.textContent = String(semesterMin);
        semesterHint.textContent = `Minimum: ${semesterMin}`;
        if (ipkGroup.getAttribute('data-state') === 'default') {
          ipkInlineText.textContent = `Batas Lolos: \u2265 ${formattedIpk}`;
        }
      })
      .catch(() => {
        minIpkDisplay.textContent = formatDuaDesimal(ipkMin);
        minSemesterDisplay.textContent = String(semesterMin);
        semesterHint.textContent = `Minimum: ${semesterMin}`;
      });
  }

  function muatProfilSiakad() {
    fetch('/api/v1/mahasiswa/profil')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Gagal memuat profil');
        }
        return res.json();
      })
      .then((profil) => {
        siakadNama.value = profil.nama || '';
        siakadNim.value = profil.nim || '';
        siakadProdi.value = profil.prodi || '';
        siakadJenjang.value = profil.jenjang || '';
      })
      .catch(() => {
        siakadNama.value = '';
        siakadNim.value = '';
        siakadProdi.value = '';
        siakadJenjang.value = '';
      });
  }

  function parseDesimal(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { kosong: true, payload: null, numericValue: null };
    }
    // Mengubah koma desimal menjadi titik agar diterima parser JSON backend.
    const normalized = trimmed.replace(/,/g, '.');
    if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
      return { kosong: false, payload: trimmed, numericValue: null };
    }
    const nilai = Number(normalized);
    return { kosong: false, payload: nilai, numericValue: nilai };
  }

  function parseBulat(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { kosong: true, payload: null, numericValue: null };
    }
    if (!/^-?\d+$/.test(trimmed)) {
      return { kosong: false, payload: trimmed, numericValue: null };
    }
    const nilai = Number(trimmed);
    return { kosong: false, payload: nilai, numericValue: nilai };
  }

  function renderSemesterNetral() {
    semesterGroup.setAttribute('data-state', 'neutral');
    semesterInput.setAttribute('aria-invalid', 'false');
    semesterMessage.textContent = 'Bilangan bulat semester aktif (1 - 14).';
  }

  function renderSemesterHasil(hasil) {
    if (hasil.status === 'ELIGIBLE') {
      semesterGroup.setAttribute('data-state', 'valid');
      semesterInput.setAttribute('aria-invalid', 'false');
      semesterMessage.textContent = hasil.pesan;
      return;
    }

    if (hasil.status === 'DITOLAK') {
      semesterGroup.setAttribute('data-state', 'invalid');
      semesterInput.setAttribute('aria-invalid', 'true');
      semesterMessage.textContent = hasil.pesan;
      return;
    }

    semesterGroup.setAttribute('data-state', 'error');
    semesterInput.setAttribute('aria-invalid', 'true');
    semesterMessage.textContent = hasil.pesan;
  }

  function renderIpkDefault() {
    ipkGroup.setAttribute('data-state', 'default');
    ipkInput.setAttribute('aria-invalid', 'false');
    ipkInlineText.textContent = `Batas Lolos: \u2265 ${formatDuaDesimal(ipkMin)}`;
    ipkMessage.textContent = 'Skala 0.00 - 4.00 (Gunakan tanda titik "." atau koma ",")';

    validationBox.setAttribute('data-state', 'default');
    validationBox.setAttribute('role', 'status');
    validationHead.hidden = true;
    validationMessage.textContent =
      'Silakan masukkan nilai IPK terakhir Anda untuk memvalidasi kelayakan.';
  }

  function renderIpkHasil(hasil, parsedIpk) {
    const minStr = formatDuaDesimal(ipkMin);

    if (hasil.status === 'ELIGIBLE') {
      ipkGroup.setAttribute('data-state', 'eligible');
      ipkInput.setAttribute('aria-invalid', 'false');
      ipkInlineText.textContent = 'Memenuhi Syarat';
      ipkMessage.textContent = hasil.pesan;

      validationBox.setAttribute('data-state', 'eligible');
      validationBox.setAttribute('role', 'status');
      validationHead.hidden = false;
      validationTitle.textContent = 'IPK Memenuhi Syarat';
      validationBadge.textContent = 'ELIGIBLE';

      const nilaiStr =
        parsedIpk.numericValue !== null ? formatDuaDesimal(parsedIpk.numericValue) : '';
      validationMessage.textContent = `IPK Anda (${nilaiStr}) memenuhi syarat minimum ${minStr}.`;
      return;
    }

    if (hasil.status === 'DITOLAK') {
      ipkGroup.setAttribute('data-state', 'ditolak');
      ipkInput.setAttribute('aria-invalid', 'true');
      ipkInlineText.textContent = 'Di Bawah Batas';
      ipkMessage.textContent = hasil.pesan;

      validationBox.setAttribute('data-state', 'ditolak');
      validationBox.setAttribute('role', 'alert');
      validationHead.hidden = false;
      validationTitle.textContent = 'Tidak Memenuhi Syarat';
      validationBadge.textContent = 'DITOLAK';
      validationMessage.textContent = `IPK di bawah batas minimum ${minStr}. Pengajuan tidak dapat dilanjutkan.`;
      return;
    }

    ipkGroup.setAttribute('data-state', 'error');
    ipkInput.setAttribute('aria-invalid', 'true');
    ipkInlineText.textContent = 'Format Tidak Valid';
    ipkMessage.textContent = hasil.pesan;

    validationBox.setAttribute('data-state', 'error');
    validationBox.setAttribute('role', 'alert');
    validationHead.hidden = false;
    validationTitle.textContent = 'Format Input Salah';
    validationBadge.textContent = 'ERROR';
    validationMessage.textContent = hasil.pesan;
  }

  function renderIpsNetral() {
    ipsGroup.setAttribute('data-state', 'neutral');
    ipsInput.setAttribute('aria-invalid', 'false');
    ipsMessage.textContent = 'Skala 0.00 - 4.00 (titik atau koma).';
  }

  function renderIpsHasil(hasil) {
    if (hasil.status === 'VALID') {
      ipsGroup.setAttribute('data-state', 'valid');
      ipsInput.setAttribute('aria-invalid', 'false');
      ipsMessage.textContent = hasil.pesan;
      return;
    }

    ipsGroup.setAttribute('data-state', 'error');
    ipsInput.setAttribute('aria-invalid', 'true');
    ipsMessage.textContent = hasil.pesan;
  }

  function renderSksNetral() {
    sksGroup.setAttribute('data-state', 'neutral');
    sksInput.setAttribute('aria-invalid', 'false');
    sksMessage.textContent = 'Bilangan bulat total SKS tempuh (1 - 200).';
  }

  function renderSksHasil(hasil) {
    if (hasil.status === 'VALID') {
      sksGroup.setAttribute('data-state', 'valid');
      sksInput.setAttribute('aria-invalid', 'false');
      sksMessage.textContent = hasil.pesan;
      return;
    }

    sksGroup.setAttribute('data-state', 'error');
    sksInput.setAttribute('aria-invalid', 'true');
    sksMessage.textContent = hasil.pesan;
  }

  function jalankanValidasiAkademik() {
    const parsedSemester = parseBulat(semesterInput.value);
    const parsedIpk = parseDesimal(ipkInput.value);
    const parsedIps = parseDesimal(ipsInput.value);
    const parsedSks = parseBulat(sksInput.value);

    const requestId = ++activeRequestId;

    if (
      parsedSemester.kosong &&
      parsedIpk.kosong &&
      parsedIps.kosong &&
      parsedSks.kosong
    ) {
      layakSubmit = false;
      renderSemesterNetral();
      renderIpkDefault();
      renderIpsNetral();
      renderSksNetral();
      perbaruiTombolKirim();
      return;
    }

    fetch('/api/v1/pengajuan/validasi-akademik', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        semester: parsedSemester.payload,
        ipk: parsedIpk.payload,
        ips: parsedIps.payload,
        sks: parsedSks.payload,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        // Abaikan respons lama jika pengguna sudah mengetik ulang agar UI tidak berkedip mundur.
        if (requestId !== activeRequestId) {
          return;
        }

        if (parsedSemester.kosong && !touched.semester) {
          renderSemesterNetral();
        } else {
          renderSemesterHasil(data.hasil.semester);
        }

        if (parsedIpk.kosong && !touched.ipk) {
          renderIpkDefault();
        } else {
          renderIpkHasil(data.hasil.ipk, parsedIpk);
        }

        if (parsedIps.kosong && !touched.ips) {
          renderIpsNetral();
        } else {
          renderIpsHasil(data.hasil.ips);
        }

        if (parsedSks.kosong && !touched.sks) {
          renderSksNetral();
        } else {
          renderSksHasil(data.hasil.sks);
        }

        layakSubmit = Boolean(data.layak);
        perbaruiTombolKirim();
      })
      .catch(() => {
        if (requestId !== activeRequestId) {
          return;
        }
        layakSubmit = false;
        perbaruiTombolKirim();
      });
  }

  function jadwalkanValidasi(fieldName, segera = false) {
    if (fieldName) {
      touched[fieldName] = true;
    }
    submissionSuccess.hidden = true;
    navigationNotice.hidden = true;

    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }

    if (segera) {
      jalankanValidasiAkademik();
      return;
    }

    debounceTimer = setTimeout(() => {
      jalankanValidasiAkademik();
    }, DEBOUNCE_MS);
  }

  semesterInput.addEventListener('input', () => jadwalkanValidasi('semester'));
  semesterInput.addEventListener('blur', () => jadwalkanValidasi('semester', true));

  ipkInput.addEventListener('input', () => jadwalkanValidasi('ipk'));
  ipkInput.addEventListener('blur', () => jadwalkanValidasi('ipk', true));

  ipsInput.addEventListener('input', () => jadwalkanValidasi('ips'));
  ipsInput.addEventListener('blur', () => jadwalkanValidasi('ips', true));

  sksInput.addEventListener('input', () => jadwalkanValidasi('sks'));
  sksInput.addEventListener('blur', () => jadwalkanValidasi('sks', true));

  btnKembali.addEventListener('click', () => {
    navigationNotice.hidden = false;
    navigationNotice.textContent =
      'Navigasi kembali ke Langkah 1 (Data Diri) tersedia pada alur pengajuan penuh.';
  });

  btnResetForm.addEventListener('click', () => {
    submissionSuccess.hidden = true;
    semesterInput.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!layakSubmit || isSubmitting) {
      return;
    }

    const parsedSemester = parseBulat(semesterInput.value);
    const parsedIpk = parseDesimal(ipkInput.value);
    const parsedIps = parseDesimal(ipsInput.value);
    const parsedSks = parseBulat(sksInput.value);

    isSubmitting = true;
    btnKirimLabel.textContent = 'Mengirim...';
    perbaruiTombolKirim();

    fetch('/api/v1/pengajuan/kirim', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        semester: parsedSemester.payload,
        ipk: parsedIpk.payload,
        ips: parsedIps.payload,
        sks: parsedSks.payload,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        return { ok: res.ok, data };
      })
      .then(({ ok, data }) => {
        if (!ok) {
          touched.semester = true;
          touched.ipk = true;
          touched.ips = true;
          touched.sks = true;
          jalankanValidasiAkademik();
          return;
        }

        const nama = siakadNama.value || 'Mahasiswa';
        const nim = siakadNim.value || '-';
        submissionSuccess.hidden = false;
        successSummaryText.textContent =
          `${data.pesan} untuk ${nama} (NIM ${nim}) — Semester ${parsedSemester.numericValue}, ` +
          `IPK ${formatDuaDesimal(parsedIpk.numericValue)}, IPS ${formatDuaDesimal(parsedIps.numericValue)}, ` +
          `Total ${parsedSks.numericValue} SKS.`;
      })
      .catch(() => {
        navigationNotice.hidden = false;
        navigationNotice.textContent = 'Gagal menghubungi server. Silakan coba lagi.';
      })
      .finally(() => {
        isSubmitting = false;
        btnKirimLabel.textContent = 'Kirim Pengajuan';
        perbaruiTombolKirim();
      });
  });

  muatKonfigurasi();
  muatProfilSiakad();
  renderSemesterNetral();
  renderIpkDefault();
  renderIpsNetral();
  renderSksNetral();
  perbaruiTombolKirim();
})();

(function inisialisasiTema() {
  const tombolTema = document.getElementById('themeToggle');
  const labelTema = document.getElementById('themeToggleLabel');
  if (!tombolTema || !labelTema) {
    return;
  }

  function ambilTemaAwal() {
    try {
      const tersimpan = localStorage.getItem('tema');
      if (tersimpan === 'light' || tersimpan === 'dark') {
        return tersimpan;
      }
    } catch {
      // Mengabaikan kegagalan akses localStorage saat browser memblokir penyimpanan lokal.
    }

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function terapkanTema(tema) {
    const modeTerang = tema === 'light';
    document.documentElement.setAttribute('data-theme', modeTerang ? 'light' : 'dark');
    tombolTema.setAttribute('aria-pressed', modeTerang ? 'true' : 'false');
    labelTema.textContent = modeTerang ? 'Terang' : 'Gelap';
  }

  terapkanTema(ambilTemaAwal());

  tombolTema.addEventListener('click', () => {
    const temaSekarang = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const temaBaru = temaSekarang === 'light' ? 'dark' : 'light';
    terapkanTema(temaBaru);
    try {
      localStorage.setItem('tema', temaBaru);
    } catch {
      // Tetap menerapkan tema di sesi aktif meski penyimpanan lokal tidak tersedia.
    }
  });
})();
