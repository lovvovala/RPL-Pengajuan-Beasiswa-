const path = require('node:path');
const express = require('express');
const { buatPengajuan } = require('./controllers/pengajuanController');

const app = express();
const publicDir = path.join(__dirname, '../public');

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.static(publicDir));

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.post('/api/v1/pengajuan', buatPengajuan);

// Menangani JSON body yang rusak agar detail parser internal dan stack trace tidak bocor ke klien.
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      status: 'DITOLAK',
      pesan: 'Format JSON tidak valid.',
    });
  }

  return res.status(500).json({
    success: false,
    status: 'ERROR',
    pesan: 'Terjadi kesalahan pada server.',
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server Pengajuan Beasiswa berjalan di http://localhost:${port}`);
  });
}

module.exports = app;
