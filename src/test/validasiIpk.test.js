const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validasiIpk } = require('../main/validasiIpk');

describe('FR-08 Validasi IPK Minimum (validasiIpk)', () => {
  it('TC-08a: IPK 3.5 harus mengembalikan status ELIGIBLE', () => {
    const hasil = validasiIpk(3.5);
    assert.deepEqual(hasil, {
      status: 'ELIGIBLE',
      pesan: 'IPK memenuhi syarat',
    });
  });

  it('TC-08b: IPK 2.75 harus mengembalikan status DITOLAK dengan batas 3.00', () => {
    const hasil = validasiIpk(2.75);
    assert.deepEqual(hasil, {
      status: 'DITOLAK',
      pesan: 'IPK minimum 3.00',
    });
  });

  it('TC-08c: IPK tepat pada batas 3.0 harus mengembalikan status ELIGIBLE', () => {
    const hasil = validasiIpk(3.0);
    assert.deepEqual(hasil, {
      status: 'ELIGIBLE',
      pesan: 'IPK memenuhi syarat',
    });
  });

  it('TC-08d: IPK tepat di bawah batas 2.99 harus mengembalikan status DITOLAK', () => {
    const hasil = validasiIpk(2.99);
    assert.deepEqual(hasil, {
      status: 'DITOLAK',
      pesan: 'IPK minimum 3.00',
    });
  });

  it('TC-08e: IPK di luar rentang 4.5 harus mengembalikan status ERROR', () => {
    const hasil = validasiIpk(4.5);
    assert.deepEqual(hasil, {
      status: 'ERROR',
      pesan: 'IPK harus angka 0.00 - 4.00',
    });
  });

  it('TC-08f: IPK non-numerik "abc" harus mengembalikan status ERROR', () => {
    const hasil = validasiIpk('abc');
    assert.deepEqual(hasil, {
      status: 'ERROR',
      pesan: 'IPK harus angka 0.00 - 4.00',
    });
  });

  it('TC-08g: validasiIpk(3.2, 3.5) dengan ambang kustom harus mengembalikan DITOLAK', () => {
    const hasil = validasiIpk(3.2, 3.5);
    assert.deepEqual(hasil, {
      status: 'DITOLAK',
      pesan: 'IPK minimum 3.50',
    });
  });
});
