const { prosesPengajuan } = require('../services/pengajuanService');

function buatPengajuan(req, res) {
  const hasil = prosesPengajuan(req.body);

  if (!hasil.valid) {
    return res.status(400).json({
      success: false,
      status: hasil.status,
      pesan: hasil.pesan,
    });
  }

  return res.status(201).json({
    success: true,
    status: hasil.status,
    pesan: hasil.pesan,
    data: hasil.data,
  });
}

module.exports = {
  buatPengajuan,
};
