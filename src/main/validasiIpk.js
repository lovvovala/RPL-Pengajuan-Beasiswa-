function validasiIpk(ipk, ipkMin = 3.0) {
  // Number.isFinite menolak NaN dan Infinity yang secara teknis bertipe number di JavaScript.
  if (typeof ipk !== 'number' || !Number.isFinite(ipk) || ipk < 0 || ipk > 4) {
    return {
      status: 'ERROR',
      pesan: 'IPK harus angka 0.00 - 4.00',
    };
  }

  if (ipk >= ipkMin) {
    return {
      status: 'ELIGIBLE',
      pesan: 'IPK memenuhi syarat',
    };
  }

  // Format dua desimal dijaga agar konsisten dengan ketentuan pesan batas minimum pada SRS.
  return {
    status: 'DITOLAK',
    pesan: `IPK minimum ${ipkMin.toFixed(2)}`,
  };
}

module.exports = { validasiIpk };
