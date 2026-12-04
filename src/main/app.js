const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { validasiIpk } = require('./validasiIpk');
const { validasiAkademik } = require('./validasiAkademik');

const app = express();
const configPath = path.join(__dirname, '../../configs/default.json');
const profilPath = path.join(__dirname, '../../configs/mahasiswa.json');
const publicDir = path.join(__dirname, '../../public');

function bacaKonfigurasi() {
  // Membaca ulang file konfigurasi memastikan perubahan ambang batas berlaku tanpa restart server.
  const rawConfig = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(rawConfig);
}

function bacaProfilMahasiswa() {
  // Data profil dibaca dari sumber SIAKAD simulasi di server agar tidak dapat dipalsukan klien.
  const rawProfil = fs.readFileSync(profilPath, 'utf8');
  return JSON.parse(rawProfil);
}

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.static(publicDir));

app.get('/api/v1/mahasiswa/profil', (req, res, next) => {
  try {
    const profil = bacaProfilMahasiswa();
    res.status(200).json({
      nama: profil.nama,
      nim: profil.nim,
      prodi: profil.prodi,
      jenjang: profil.jenjang,
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/v1/pengajuan/config', (req, res, next) => {
  try {
    const config = bacaKonfigurasi();
    res.status(200).json({
      ipkMin: config.ipkMin,
      semesterMin: config.semesterMin,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/v1/pengajuan/validasi-ipk', (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const config = bacaKonfigurasi();
    const batasMin = body.ipkMin !== undefined ? body.ipkMin : config.ipkMin;

    if (
      typeof batasMin !== 'number' ||
      !Number.isFinite(batasMin) ||
      batasMin < 0 ||
      batasMin > 4
    ) {
      return res.status(400).json({
        status: 'ERROR',
        pesan: 'Batas IPK minimum harus angka 0.00 - 4.00',
      });
    }

    const hasil = validasiIpk(body.ipk, batasMin);
    const statusCode = hasil.status === 'ERROR' ? 400 : 200;
    return res.status(statusCode).json(hasil);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/v1/pengajuan/validasi-akademik', (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const config = bacaKonfigurasi();
    const evaluasi = validasiAkademik(
      {
        ipk: body.ipk,
        ips: body.ips,
        semester: body.semester,
        sks: body.sks,
      },
      {
        ipkMin: config.ipkMin,
        semesterMin: config.semesterMin,
      }
    );

    const adaErrorFormat = Object.values(evaluasi.hasil).some(
      (item) => item.status === 'ERROR'
    );
    const statusCode = adaErrorFormat ? 400 : 200;
    return res.status(statusCode).json(evaluasi);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/v1/pengajuan/kirim', (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const config = bacaKonfigurasi();
    // Mengambil profil di sisi server agar identitas pengaju tidak bergantung pada payload klien.
    const profil = bacaProfilMahasiswa();
    if (!profil || !profil.nim || !profil.nama) {
      return res.status(500).json({
        status: 'ERROR',
        pesan: 'Profil mahasiswa tidak tersedia',
      });
    }

    const evaluasi = validasiAkademik(
      {
        ipk: body.ipk,
        ips: body.ips,
        semester: body.semester,
        sks: body.sks,
      },
      {
        ipkMin: config.ipkMin,
        semesterMin: config.semesterMin,
      }
    );

    if (!evaluasi.layak) {
      const galat = {};
      if (evaluasi.hasil.ipk.status !== 'ELIGIBLE') {
        galat.ipk = evaluasi.hasil.ipk.pesan;
      }
      if (evaluasi.hasil.semester.status !== 'ELIGIBLE') {
        galat.semester = evaluasi.hasil.semester.pesan;
      }
      if (evaluasi.hasil.ips.status !== 'VALID') {
        galat.ips = evaluasi.hasil.ips.pesan;
      }
      if (evaluasi.hasil.sks.status !== 'VALID') {
        galat.sks = evaluasi.hasil.sks.pesan;
      }

      return res.status(400).json({
        status: 'ERROR',
        galat,
      });
    }

    // Data pribadi mahasiswa sengaja tidak disimpan atau dicatat ke log.
    return res.status(200).json({
      status: 'OK',
      pesan: 'Pengajuan berhasil dikirim',
    });
  } catch (err) {
    return next(err);
  }
});

// Menangkap SyntaxError dari parser JSON Express agar detail internal dan stack trace tidak bocor ke klien.
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'ERROR',
      pesan: 'Format JSON tidak valid',
    });
  }

  return res.status(500).json({
    status: 'ERROR',
    pesan: 'Terjadi kesalahan pada server',
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server pengajuan-beasiswa berjalan di http://localhost:${port}`);
  });
}

module.exports = app;
