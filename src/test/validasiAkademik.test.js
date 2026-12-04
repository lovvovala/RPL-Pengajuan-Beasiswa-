const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  validasiSemester,
  validasiIps,
  validasiSks,
  validasiAkademik,
} = require('../main/validasiAkademik');

describe('FR-08 Validasi Kelayakan Akademik (validasiAkademik)', () => {
  it('TC-08h: semester 3 harus mengembalikan status ELIGIBLE', () => {
    const hasil = validasiSemester(3, 3);
    assert.equal(hasil.status, 'ELIGIBLE');
    assert.equal(hasil.pesan, 'Semester memenuhi syarat');
  });

  it('TC-08i: semester 2 harus mengembalikan status DITOLAK', () => {
    const hasil = validasiSemester(2, 3);
    assert.equal(hasil.status, 'DITOLAK');
    assert.equal(hasil.pesan, 'Semester minimum 3');
  });

  it('TC-08j: semester 2.5 dan "abc" harus mengembalikan status ERROR', () => {
    const hasilDesimal = validasiSemester(2.5, 3);
    assert.equal(hasilDesimal.status, 'ERROR');
    assert.equal(hasilDesimal.pesan, 'Semester harus bilangan bulat 1-14');

    const hasilTeks = validasiSemester('abc', 3);
    assert.equal(hasilTeks.status, 'ERROR');
    assert.equal(hasilTeks.pesan, 'Semester harus bilangan bulat 1-14');
  });

  it('TC-08k: IPS 4.5 harus ERROR dan IPS 3.4 harus VALID', () => {
    const hasilError = validasiIps(4.5);
    assert.equal(hasilError.status, 'ERROR');
    assert.equal(hasilError.pesan, 'IPS harus angka 0.00 - 4.00');

    const hasilValid = validasiIps(3.4);
    assert.equal(hasilValid.status, 'VALID');
    assert.equal(hasilValid.pesan, 'IPS valid');
  });

  it('TC-08l: SKS 0 atau -5 harus ERROR dan SKS 90 harus VALID', () => {
    const hasilNol = validasiSks(0);
    assert.equal(hasilNol.status, 'ERROR');
    assert.equal(hasilNol.pesan, 'SKS harus bilangan bulat 1-200');

    const hasilNegatif = validasiSks(-5);
    assert.equal(hasilNegatif.status, 'ERROR');
    assert.equal(hasilNegatif.pesan, 'SKS harus bilangan bulat 1-200');

    const hasilValid = validasiSks(90);
    assert.equal(hasilValid.status, 'VALID');
    assert.equal(hasilValid.pesan, 'SKS valid');
  });

  it('TC-08m: semua field valid dan IPK 3.5 harus mengembalikan layak true', () => {
    const evaluasi = validasiAkademik(
      { ipk: 3.5, ips: 3.4, semester: 4, sks: 90 },
      { ipkMin: 3.0, semesterMin: 3 }
    );
    assert.equal(evaluasi.layak, true);
    assert.equal(evaluasi.hasil.ipk.status, 'ELIGIBLE');
    assert.equal(evaluasi.hasil.semester.status, 'ELIGIBLE');
    assert.equal(evaluasi.hasil.ips.status, 'VALID');
    assert.equal(evaluasi.hasil.sks.status, 'VALID');
  });

  it('TC-08n: IPK 2.75 dengan field lain valid harus mengembalikan layak false', () => {
    const evaluasi = validasiAkademik(
      { ipk: 2.75, ips: 3.4, semester: 4, sks: 90 },
      { ipkMin: 3.0, semesterMin: 3 }
    );
    assert.equal(evaluasi.layak, false);
    assert.equal(evaluasi.hasil.ipk.status, 'DITOLAK');
    assert.equal(evaluasi.hasil.semester.status, 'ELIGIBLE');
  });
});
