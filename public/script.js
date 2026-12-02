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
  const successSummaryTitle = document.getElementById('success-summary-title');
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
      validationMessage.textContent = nilaiStr
        ? `${hasil.pesan}. Nilai ${nilaiStr} memenuhi batas minimum ${minStr}.`
        : hasil.pesan;
      return;
    }

    if (hasil.status === 'DITOLAK') {
      ipkGroup.setAttribute('data-state', 'ditolak');
      ipkInput.setAttribute('aria-invalid', 'true');
      ipkInlineText.textContent = 'Tidak Memenuhi Syarat';
      ipkMessage.textContent = `IPK di bawah batas minimum ${minStr}.`;

      validationBox.setAttribute('data-state', 'ditolak');
      validationBox.setAttribute('role', 'alert');
      validationHead.hidden = false;
      validationTitle.textContent = 'Pengajuan Beasiswa Ditolak Otomatis';
      validationBadge.textContent = 'DITOLAK';
      validationMessage.textContent = `IPK Anda di bawah batas minimum ${minStr}. Pengajuan tidak dapat dikirim.`;
      return;
    }

    ipkGroup.setAttribute('data-state', 'error');
    ipkInput.setAttribute('aria-invalid', 'true');
    ipkInlineText.textContent = 'Format Tidak Valid';
    ipkMessage.textContent = 'Contoh penulisan yang benar: 3.25 atau 4.00';

    validationBox.setAttribute('data-state', 'error');
    validationBox.setAttribute('role', 'alert');
    validationHead.hidden = false;
    validationTitle.textContent = 'Input Nilai Tidak Valid';
    validationBadge.textContent = 'ERROR';
    validationMessage.textContent = 'IPK harus berupa angka 0.00 - 4.00';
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

  function kumpulkanPayload() {
    const semesterParsed = parseBulat(semesterInput.value);
    const ipkParsed = parseDesimal(ipkInput.value);
    const ipsParsed = parseDesimal(ipsInput.value);
    const sksParsed = parseBulat(sksInput.value);

    return {
      parsed: {
        semester: semesterParsed,
        ipk: ipkParsed,
        ips: ipsParsed,
        sks: sksParsed,
      },
      body: {
        semester: semesterParsed.payload,
        ipk: ipkParsed.payload,
        ips: ipsParsed.payload,
        sks: sksParsed.payload,
      },
    };
  }

  function jalankanValidasiAkademik() {
    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;

    const { parsed, body } = kumpulkanPayload();

    if (!touched.semester && parsed.semester.kosong) {
      renderSemesterNetral();
    }
    if (!touched.ipk && parsed.ipk.kosong) {
      renderIpkDefault();
    }
    if (!touched.ips && parsed.ips.kosong) {
      renderIpsNetral();
    }
    if (!touched.sks && parsed.sks.kosong) {
      renderSksNetral();
    }

    const semuaKosong =
      parsed.semester.kosong &&
      parsed.ipk.kosong &&
      parsed.ips.kosong &&
      parsed.sks.kosong &&
      !touched.semester &&
      !touched.ipk &&
      !touched.ips &&
      !touched.sks;

    if (semuaKosong) {
      activeRequestId += 1;
      layakSubmit = false;
      perbaruiTombolKirim();
      return;
    }

    const requestId = ++activeRequestId;

    fetch('/api/v1/pengajuan/validasi-akademik', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((res) => res.json())
      .then((data) => {
        // Mengabaikan respons lama agar status UI selalu mencerminkan ketikan terbaru.
        if (requestId !== activeRequestId || !data || !data.hasil) {
          return;
        }

        if (touched.semester) {
          renderSemesterHasil(data.hasil.semester);
        }

        if (parsed.ipk.kosong && !touched.ipk) {
          renderIpkDefault();
        } else if (touched.ipk) {
          if (parsed.ipk.kosong) {
            renderIpkDefault();
          } else {
            renderIpkHasil(data.hasil.ipk, parsed.ipk);
          }
        }

        if (touched.ips) {
          renderIpsHasil(data.hasil.ips);
        }

        if (touched.sks) {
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

  function jadwalkanValidasi(fieldName) {
    touched[fieldName] = true;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      jalankanValidasiAkademik();
    }, DEBOUNCE_MS);
  }

  semesterInput.addEventListener('input', () => {
    const cleaned = semesterInput.value.replace(/\D/g, '').slice(0, 2);
    if (semesterInput.value !== cleaned) {
      semesterInput.value = cleaned;
    }
    jadwalkanValidasi('semester');
  });

  semesterInput.addEventListener('blur', () => {
    clearTimeout(debounceTimer);
    touched.semester = true;
    jalankanValidasiAkademik();
  });

  ipkInput.addEventListener('input', () => {
    if (ipkInput.value.trim() === '') {
      touched.ipk = false;
      renderIpkDefault();
      layakSubmit = false;
      perbaruiTombolKirim();
      clearTimeout(debounceTimer);
      if (touched.semester || touched.ips || touched.sks) {
        debounceTimer = setTimeout(() => {
          jalankanValidasiAkademik();
        }, DEBOUNCE_MS);
      }
      return;
    }
    jadwalkanValidasi('ipk');
  });

  ipkInput.addEventListener('blur', () => {
    clearTimeout(debounceTimer);
    if (ipkInput.value.trim() === '') {
      touched.ipk = false;
      renderIpkDefault();
      layakSubmit = false;
      perbaruiTombolKirim();
      return;
    }
    touched.ipk = true;
    jalankanValidasiAkademik();
  });

  ipsInput.addEventListener('input', () => {
    jadwalkanValidasi('ips');
  });

  ipsInput.addEventListener('blur', () => {
    clearTimeout(debounceTimer);
    touched.ips = true;
    jalankanValidasiAkademik();
  });

  sksInput.addEventListener('input', () => {
    const cleaned = sksInput.value.replace(/\D/g, '').slice(0, 3);
    if (sksInput.value !== cleaned) {
      sksInput.value = cleaned;
    }
    jadwalkanValidasi('sks');
  });

  sksInput.addEventListener('blur', () => {
    clearTimeout(debounceTimer);
    touched.sks = true;
    jalankanValidasiAkademik();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting || !layakSubmit) {
      return;
    }

    const { parsed, body } = kumpulkanPayload();
    isSubmitting = true;
    btnKirimLabel.textContent = 'Mengirim...';
    perbaruiTombolKirim();
    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;

    fetch('/api/v1/pengajuan/kirim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        const data = await res.json();
        return { ok: res.ok, data };
      })
      .then(({ ok, data }) => {
        if (ok && data.status === 'OK') {
          const ipkFormatted =
            parsed.ipk.numericValue !== null
              ? formatDuaDesimal(parsed.ipk.numericValue)
              : ipkInput.value;
          successSummaryTitle.textContent = data.pesan || 'Pengajuan berhasil dikirim';
          successSummaryText.textContent = `Capaian akademik untuk Semester ${semesterInput.value}, IPK ${ipkFormatted}, IPS ${ipsInput.value.trim().replace(/,/g, '.')}, dan ${sksInput.value} SKS telah tervalidasi dan siap ke tahap berikutnya.`;
          submissionSuccess.hidden = false;
          return;
        }

        layakSubmit = false;
        if (data && data.galat) {
          if (data.galat.semester) {
            touched.semester = true;
            const isDitolak = data.galat.semester.startsWith('Semester minimum');
            renderSemesterHasil({
              status: isDitolak ? 'DITOLAK' : 'ERROR',
              pesan: data.galat.semester,
            });
          }
          if (data.galat.ipk) {
            touched.ipk = true;
            const isDitolak = data.galat.ipk.startsWith('IPK minimum');
            renderIpkHasil(
              {
                status: isDitolak ? 'DITOLAK' : 'ERROR',
                pesan: data.galat.ipk,
              },
              parsed.ipk
            );
          }
          if (data.galat.ips) {
            touched.ips = true;
            renderIpsHasil({ status: 'ERROR', pesan: data.galat.ips });
          }
          if (data.galat.sks) {
            touched.sks = true;
            renderSksHasil({ status: 'ERROR', pesan: data.galat.sks });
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
    clearTimeout(debounceTimer);
    activeRequestId += 1;

    semesterInput.value = '';
    ipkInput.value = '';
    ipsInput.value = '';
    sksInput.value = '';

    touched.semester = false;
    touched.ipk = false;
    touched.ips = false;
    touched.sks = false;
    layakSubmit = false;

    navigationNotice.hidden = true;
    submissionSuccess.hidden = true;

    renderSemesterNetral();
    renderIpkDefault();
    renderIpsNetral();
    renderSksNetral();
    perbaruiTombolKirim();
    semesterInput.focus();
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

