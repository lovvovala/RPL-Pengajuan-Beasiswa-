function validasiNim(nim) {
  if (typeof nim !== 'string') {
    return {
      valid: false,
      pesan: 'NIM harus 10-12 digit angka',
    };
  }

  const nimRapih = nim.trim();
  if (!/^\d{10,12}$/.test(nimRapih)) {
    return {
      valid: false,
      pesan: 'NIM harus 10-12 digit angka',
    };
  }

  return {
    valid: true,
    pesan: 'NIM valid',
  };
}

function validasiNama(nama) {
  const pesanGalat = "Nama 3-100 karakter, hanya huruf, spasi, titik, ' dan -";

  if (typeof nama !== 'string') {
    return {
      valid: false,
      pesan: pesanGalat,
    };
  }

  // Merapikan spasi berlebih sebelum validasi panjang agar input dengan spasi ganda tetap konsisten.
  const namaRapih = nama.trim().replace(/\s+/g, ' ');

  if (namaRapih.length < 3 || namaRapih.length > 100) {
    return {
      valid: false,
      pesan: pesanGalat,
    };
  }

  // Flag Unicode memastikan huruf beraksen diterima selain huruf ASCII standar.
  if (!/^[\p{L} .'-]+$/u.test(namaRapih) || !/\p{L}/u.test(namaRapih)) {
    return {
      valid: false,
      pesan: pesanGalat,
    };
  }

  return {
    valid: true,
    pesan: 'Nama valid',
  };
}

module.exports = { validasiNim, validasiNama };
