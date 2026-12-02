const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validasiNim, validasiNama } = require('../main/validasiIdentitas');

describe('FR-08 Validasi Identitas Mahasiswa (validasiNim & validasiNama)', () => {
  it('TC-08h: NIM "254107060052" harus valid', () => {
    const hasil = validasiNim('254107060052');
    assert.deepEqual(hasil, {
      valid: true,
      pesan: 'NIM valid',
    });
  });

  it('TC-08i: NIM "12ab" harus tidak valid', () => {
    const hasil = validasiNim('12ab');
    assert.deepEqual(hasil, {
      valid: false,
      pesan: 'NIM harus 10-12 digit angka',
    });
  });

  it('TC-08j: Nama "Rachmah Nur Chotimah" harus valid', () => {
    const hasil = validasiNama('Rachmah Nur Chotimah');
    assert.deepEqual(hasil, {
      valid: true,
      pesan: 'Nama valid',
    });
  });

  it('TC-08k: Nama "R2" dan "" harus tidak valid', () => {
    const pesanDiharapkan = "Nama 3-100 karakter, hanya huruf, spasi, titik, ' dan -";
    assert.deepEqual(validasiNama('R2'), {
      valid: false,
      pesan: pesanDiharapkan,
    });
    assert.deepEqual(validasiNama(''), {
      valid: false,
      pesan: pesanDiharapkan,
    });
  });
});
