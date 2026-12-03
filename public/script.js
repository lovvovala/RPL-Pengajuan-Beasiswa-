(function () {
  const IPK_MIN = 3.0;

  const form = document.getElementById('beasiswa-form');
  const namaGroup = document.getElementById('nama-group');
  const namaInput = document.getElementById('nama-input');
  const namaMessage = document.getElementById('nama-message');

  const nimGroup = document.getElementById('nim-group');
  const nimInput = document.getElementById('nim-input');
  const nimMessage = document.getElementById('nim-message');

  const ipkGroup = document.getElementById('ipk-group');
  const ipkInput = document.getElementById('ipk-input');
  const ipkInlineText = document.getElementById('ipk-inline-text');
  const ipkMessage = document.getElementById('ipk-message');

  const validationBox = document.getElementById('validation-result');
  const validationHead = document.getElementById('validation-head');
  const validationTitle = document.getElementById('validation-title');
  const validationBadge = document.getElementById('validation-badge');
  const validationMessage = document.getElementById('validation-message');

  const btnKirim = document.getElementById('btn-kirim');
  const btnKirimLabel = document.getElementById('btn-kirim-label');
  const btnReset = document.getElementById('btn-reset');
  const btnResetForm = document.getElementById('btn-reset-form');
  const submissionSuccess = document.getElementById('submission-success');
  const successSummaryText = document.getElementById('success-summary-text');

  function parseIpk(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return { kosong: true, payload: null, numericValue: null };
    }
    const normalized = trimmed.replace(/,/g, '.');
    if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
      return { kosong: false, payload: trimmed, numericValue: null };
    }
    const nilai = Number(normalized);
    return { kosong: false, payload: nilai, numericValue: nilai };
  }

  function renderIpkDefault() {
    ipkGroup.setAttribute('data-state', 'default');
    ipkInput.setAttribute('aria-invalid', 'false');
    ipkInlineText.textContent = 'Batas Lolos: \u2265 3.00';
    ipkMessage.textContent = 'Skala 0.00 - 4.00 (Gunakan tanda titik "." atau koma ",")';

    validationBox.setAttribute('data-state', 'default');
    validationHead.hidden = true;
    validationMessage.textContent =
      'Masukkan IPK Anda untuk memeriksa kelayakan pengajuan beasiswa (minimum 3.00).';
  }

  function renderPanelHasil(state, title, badge, message) {
    validationBox.setAttribute('data-state', state);
    validationHead.hidden = false;
    validationTitle.textContent = title;
    validationBadge.textContent = badge;
    validationMessage.textContent = message;
  }

  function perbaruiPratinjauIpk() {
    const parsed = parseIpk(ipkInput.value);
    if (parsed.kosong) {
      renderIpkDefault();
      return;
    }

    if (
      parsed.numericValue === null ||
      !Number.isFinite(parsed.numericValue) ||
      parsed.numericValue < 0 ||
      parsed.numericValue > 4
    ) {
      ipkGroup.setAttribute('data-state', 'error');
      ipkInput.setAttribute('aria-invalid', 'true');
      ipkInlineText.textContent = 'Format Tidak Valid';
      ipkMessage.textContent = 'Nilai IPK harus angka dalam rentang 0.00 - 4.00.';
      renderPanelHasil(
        'error',
        'Format IPK Tidak Valid',
        'DITOLAK',
        'IPK tidak valid. Nilai IPK harus berupa angka dalam rentang 0.00 - 4.00.'
      );
      return;
    }

    if (parsed.numericValue < IPK_MIN) {
      ipkGroup.setAttribute('data-state', 'ditolak');
      ipkInput.setAttribute('aria-invalid', 'true');
      ipkInlineText.textContent = 'Di Bawah Syarat';
      ipkMessage.textContent = `IPK ${parsed.numericValue.toFixed(2)} di bawah batas minimum 3.00.`;
      renderPanelHasil(
        'ditolak',
        'IPK Belum Memenuhi Syarat',
        'DITOLAK',
        `Pengajuan beasiswa ditolak. IPK Anda (${parsed.numericValue.toFixed(2)}) berada di bawah batas minimum 3.00.`
      );
      return;
    }

    ipkGroup.setAttribute('data-state', 'eligible');
    ipkInput.setAttribute('aria-invalid', 'false');
    ipkInlineText.textContent = 'Memenuhi Syarat';
    ipkMessage.textContent = 'IPK memenuhi batas minimum 3.00.';
    renderPanelHasil(
      'eligible',
      'IPK Memenuhi Syarat',
      'MENUNGGU_VERIFIKASI',
      `IPK ${parsed.numericValue.toFixed(2)} memenuhi syarat minimum 3.00 dan siap diajukan.`
    );
  }

  function validasiIdentitas() {
    let valid = true;

    const nama = namaInput.value.trim();
    if (!nama) {
      namaGroup.setAttribute('data-state', 'error');
      namaInput.setAttribute('aria-invalid', 'true');
      namaMessage.textContent = 'Nama mahasiswa wajib diisi.';
      valid = false;
    } else {
      namaGroup.setAttribute('data-state', 'valid');
      namaInput.setAttribute('aria-invalid', 'false');
      namaMessage.textContent = 'Nama lengkap valid.';
    }

    const nim = nimInput.value.trim();
    if (!nim) {
      nimGroup.setAttribute('data-state', 'error');
      nimInput.setAttribute('aria-invalid', 'true');
      nimMessage.textContent = 'NIM wajib diisi.';
      valid = false;
    } else {
      nimGroup.setAttribute('data-state', 'valid');
      nimInput.setAttribute('aria-invalid', 'false');
      nimMessage.textContent = 'NIM valid.';
    }

    return valid;
  }

  function resetForm() {
    form.reset();
    namaGroup.setAttribute('data-state', 'neutral');
    namaInput.setAttribute('aria-invalid', 'false');
    namaMessage.textContent = 'Nama lengkap sesuai kartu mahasiswa.';

    nimGroup.setAttribute('data-state', 'neutral');
    nimInput.setAttribute('aria-invalid', 'false');
    nimMessage.textContent = 'Nomor Induk Mahasiswa aktif.';

    submissionSuccess.hidden = true;
    successSummaryText.textContent = '';
    renderIpkDefault();
  }

  ipkInput.addEventListener('input', () => {
    submissionSuccess.hidden = true;
    perbaruiPratinjauIpk();
  });

  namaInput.addEventListener('input', () => {
    submissionSuccess.hidden = true;
    if (namaInput.value.trim()) {
      namaGroup.setAttribute('data-state', 'valid');
      namaInput.setAttribute('aria-invalid', 'false');
      namaMessage.textContent = 'Nama lengkap valid.';
    }
  });

  nimInput.addEventListener('input', () => {
    submissionSuccess.hidden = true;
    if (nimInput.value.trim()) {
      nimGroup.setAttribute('data-state', 'valid');
      nimInput.setAttribute('aria-invalid', 'false');
      nimMessage.textContent = 'NIM valid.';
    }
  });

  btnReset.addEventListener('click', resetForm);
  btnResetForm.addEventListener('click', () => {
    resetForm();
    namaInput.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submissionSuccess.hidden = true;

    const identitasValid = validasiIdentitas();
    const parsedIpk = parseIpk(ipkInput.value);
    if (!identitasValid) {
      return;
    }

    btnKirim.disabled = true;
    btnKirimLabel.textContent = 'Mengirim...';

    fetch('/api/v1/pengajuan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nama: namaInput.value.trim(),
        nim: nimInput.value.trim(),
        ipk: parsedIpk.payload,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        return { ok: res.ok, statusCode: res.status, data };
      })
      .then(({ ok, data }) => {
        if (!ok) {
          ipkGroup.setAttribute('data-state', 'ditolak');
          ipkInput.setAttribute('aria-invalid', 'true');
          ipkInlineText.textContent = 'Pengajuan Ditolak';
          ipkMessage.textContent = data.pesan || 'Pengajuan ditolak.';
          renderPanelHasil(
            'ditolak',
            'Pengajuan Ditolak',
            data.status || 'DITOLAK',
            data.pesan || 'Pengajuan ditolak.'
          );
          return;
        }

        ipkGroup.setAttribute('data-state', 'eligible');
        ipkInput.setAttribute('aria-invalid', 'false');
        ipkInlineText.textContent = 'Memenuhi Syarat';
        renderPanelHasil(
          'eligible',
          'Pengajuan Diterima',
          data.status || 'MENUNGGU_VERIFIKASI',
          data.pesan || 'Pengajuan berstatus MENUNGGU_VERIFIKASI.'
        );

        submissionSuccess.hidden = false;
        const nama = data.data && data.data.nama ? data.data.nama : namaInput.value.trim();
        const nim = data.data && data.data.nim ? data.data.nim : nimInput.value.trim();
        const ipkText =
          data.data && typeof data.data.ipk === 'number'
            ? data.data.ipk.toFixed(2)
            : String(parsedIpk.payload);
        successSummaryText.textContent =
          `Pengajuan atas nama ${nama} (NIM ${nim}, IPK ${ipkText}) berhasil dikirim dengan status ${data.status}.`;
      })
      .catch(() => {
        renderPanelHasil(
          'error',
          'Gangguan Koneksi',
          'ERROR',
          'Gagal menghubungi server. Silakan coba lagi.'
        );
      })
      .finally(() => {
        btnKirim.disabled = false;
        btnKirimLabel.textContent = 'Kirim Pengajuan';
      });
  });

  renderIpkDefault();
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
