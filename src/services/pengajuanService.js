const IPK_MINIMUM = 3.0;
const IPK_RENTANG_MIN = 0.0;
const IPK_RENTANG_MAX = 4.0;
const STATUS_MENUNGGU_VERIFIKASI = 'MENUNGGU_VERIFIKASI';
const STATUS_DITOLAK = 'DITOLAK';

function validasiIpk(ipk) {
  if (
    typeof ipk !== 'number' ||
    !Number.isFinite(ipk) ||
    ipk < IPK_RENTANG_MIN ||
    ipk > IPK_RENTANG_MAX
  ) {
    return {
      valid: false,
      status: STATUS_DITOLAK,
      pesan: 'IPK tidak valid. Nilai IPK harus berupa angka dalam rentang 0.00 - 4.00.',
    };
  }

  if (ipk < IPK_MINIMUM) {
    return {
      valid: false,
      status: STATUS_DITOLAK,
      pesan: `Pengajuan beasiswa ditolak. IPK Anda (${ipk.toFixed(2)}) berada di bawah batas minimum ${IPK_MINIMUM.toFixed(2)}.`,
    };
  }

  return {
    valid: true,
    status: STATUS_MENUNGGU_VERIFIKASI,
    pesan: 'Pengajuan beasiswa diterima dengan status MENUNGGU_VERIFIKASI.',
  };
}

function prosesPengajuan(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valid: false,
      status: STATUS_DITOLAK,
      pesan: 'Payload pengajuan harus berupa objek JSON yang valid.',
    };
  }

  // Nama dan NIM tetap divalidasi formatnya jika disertakan oleh klien agar data yang tersimpan bersih.
  if (payload.nama !== undefined) {
    if (
      typeof payload.nama !== 'string' ||
      payload.nama.trim().length === 0 ||
      payload.nama.trim().length > 120
    ) {
      return {
        valid: false,
        status: STATUS_DITOLAK,
        pesan: 'Nama mahasiswa harus berupa teks yang valid (1 - 120 karakter).',
      };
    }
  }

  if (payload.nim !== undefined) {
    if (
      typeof payload.nim !== 'string' ||
      payload.nim.trim().length === 0 ||
      payload.nim.trim().length > 30
    ) {
      return {
        valid: false,
        status: STATUS_DITOLAK,
        pesan: 'NIM harus berupa teks yang valid (1 - 30 karakter).',
      };
    }
  }

  const hasilIpk = validasiIpk(payload.ipk);
  if (!hasilIpk.valid) {
    return hasilIpk;
  }

  const dataHasil = {
    ipk: Number(payload.ipk.toFixed(2)),
    ipkMinimum: IPK_MINIMUM,
    status: STATUS_MENUNGGU_VERIFIKASI,
    dibuatPada: new Date().toISOString(),
  };

  if (typeof payload.nama === 'string') {
    dataHasil.nama = payload.nama.trim();
  }
  if (typeof payload.nim === 'string') {
    dataHasil.nim = payload.nim.trim();
  }

  return {
    valid: true,
    status: STATUS_MENUNGGU_VERIFIKASI,
    pesan: hasilIpk.pesan,
    data: dataHasil,
  };
}

module.exports = {
  IPK_MINIMUM,
  IPK_RENTANG_MIN,
  IPK_RENTANG_MAX,
  STATUS_MENUNGGU_VERIFIKASI,
  STATUS_DITOLAK,
  validasiIpk,
  prosesPengajuan,
};
