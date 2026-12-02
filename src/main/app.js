const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { validasiIpk } = require('./validasiIpk');
const { validasiNim, validasiNama } = require('./validasiIdentitas');

const app = express();
const configPath = path.join(__dirname, '../../configs/default.json');
const publicDir = path.join(__dirname, '../../public');

function bacaKonfigurasi() {
  // Membaca ulang file konfigurasi memastikan perubahan batas IPK berlaku tanpa perlu restart hardcode.
  const rawConfig = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(rawConfig);
}

app.use(express.json({ limit: '16kb' }));
app.use(express.static(publicDir));

app.get('/api/v1/pengajuan/config', (req, res, next) => {
  try {
    const config = bacaKonfigurasi();
    res.status(200).json({ ipkMin: config.ipkMin });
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

app.post('/api/v1/pengajuan/kirim', (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const config = bacaKonfigurasi();
    const batasMin = body.ipkMin !== undefined ? body.ipkMin : config.ipkMin;

    const galat = {};
    const hasilNim = validasiNim(body.nim);
    if (!hasilNim.valid) {
      galat.nim = hasilNim.pesan;
    }

    const hasilNama = validasiNama(body.nama);
    if (!hasilNama.valid) {
      galat.nama = hasilNama.pesan;
    }

    if (
      typeof batasMin !== 'number' ||
      !Number.isFinite(batasMin) ||
      batasMin < 0 ||
      batasMin > 4
    ) {
      galat.ipk = 'Batas IPK minimum harus angka 0.00 - 4.00';
    } else {
      const hasilIpk = validasiIpk(body.ipk, batasMin);
      if (hasilIpk.status !== 'ELIGIBLE') {
        galat.ipk = hasilIpk.pesan;
      }
    }

    if (Object.keys(galat).length > 0) {
      return res.status(400).json({
        status: 'ERROR',
        galat,
      });
    }

    // Data NIM dan nama tidak disimpan ataupun dicatat ke log sesuai batasan fitur.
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
