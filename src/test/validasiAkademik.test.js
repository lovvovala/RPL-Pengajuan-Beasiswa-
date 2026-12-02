const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validasiAkademik } = require('../main/validasiAkademik');

const configDefault = { ipkMin: 3.0, semesterMin: 3 };

describe('FR-08 Validasi Kelayakan Akademik (validasiAkademik)', () => {
  it('TC-08h: semester 3 harus mengembalikan status ELIGIBLE', () => {
    const evaluasi = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasi.hasil.semester, {
      status: 'ELIGIBLE',
      pesan: 'Semester memenuhi syarat',
    });
  });

  it('TC-08i: semester 2 harus mengembalikan status DITOLAK', () => {
    const evaluasi = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 2, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasi.hasil.semester, {
      status: 'DITOLAK',
      pesan: 'Semester minimum 3',
    });
  });

  it('TC-08j: semester 2.5 dan "abc" harus mengembalikan status ERROR', () => {
    const evaluasiDesimal = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 2.5, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasiDesimal.hasil.semester, {
      status: 'ERROR',
      pesan: 'Semester harus bilangan bulat 1-14',
    });

    const evaluasiTeks = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 'abc', sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasiTeks.hasil.semester, {
      status: 'ERROR',
      pesan: 'Semester harus bilangan bulat 1-14',
    });
  });

  it('TC-08k: IPS 4.5 harus ERROR dan IPS 3.4 harus VALID', () => {
    const evaluasiError = validasiAkademik(
      { ipk: 3.5, ips: 4.5, semester: 3, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasiError.hasil.ips, {
      status: 'ERROR',
      pesan: 'IPS harus angka 0.00 - 4.00',
    });

    const evaluasiValid = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasiValid.hasil.ips, {
      status: 'VALID',
      pesan: 'IPS valid',
    });
  });

  it('TC-08l: SKS 0 atau -5 harus ERROR dan SKS 90 harus VALID', () => {
    const evaluasiNol = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: 0 },
      configDefault
    );
    assert.deepEqual(evaluasiNol.hasil.sks, {
      status: 'ERROR',
      pesan: 'SKS harus bilangan bulat 1-200',
    });

    const evaluasiNegatif = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: -5 },
      configDefault
    );
    assert.deepEqual(evaluasiNegatif.hasil.sks, {
      status: 'ERROR',
      pesan: 'SKS harus bilangan bulat 1-200',
    });

    const evaluasiValid = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: 90 },
      configDefault
    );
    assert.deepEqual(evaluasiValid.hasil.sks, {
      status: 'VALID',
      pesan: 'SKS valid',
    });
  });

  it('TC-08m: semua field valid dan IPK 3.5 harus mengembalikan layak true', () => {
    const evaluasi = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 3, sks: 90 },
      configDefault
    );
    assert.equal(evaluasi.layak, true);
  });

  it('TC-08n: IPK 2.75 dengan field lain valid harus mengembalikan layak false', () => {
    const evaluasi = validasiAkademik(
      { ipk: 2.75, ips: 3.4, semester: 3, sks: 90 },
      configDefault
    );
    assert.equal(evaluasi.layak, false);
    assert.equal(evaluasi.hasil.ipk.status, 'DITOLAK');
  });
});
