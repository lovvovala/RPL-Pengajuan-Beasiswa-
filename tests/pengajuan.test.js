const request = require('supertest');
const app = require('../src/app');
const {
  STATUS_MENUNGGU_VERIFIKASI,
  STATUS_DITOLAK,
  validasiIpk,
  prosesPengajuan,
} = require('../src/services/pengajuanService');

describe('FR-08: Validasi IPK Minimum - Unit Test Service', () => {
  test('Kasus 1: IPK memenuhi syarat (> 3.00, misal 3.75) -> Berhasil dengan status MENUNGGU_VERIFIKASI', () => {
    const hasil = prosesPengajuan({
      nama: 'Ahmad Rifqi Pratama',
      nim: '2141720088',
      ipk: 3.75,
    });

    expect(hasil.valid).toBe(true);
    expect(hasil.status).toBe(STATUS_MENUNGGU_VERIFIKASI);
    expect(hasil.data.ipk).toBe(3.75);
    expect(hasil.data.status).toBe('MENUNGGU_VERIFIKASI');
  });

  test('Kasus 2: IPK batas minimum tepat (3.00) -> Berhasil dengan status MENUNGGU_VERIFIKASI', () => {
    const hasil = prosesPengajuan({
      nama: 'Siti Nurhaliza',
      nim: '2141720099',
      ipk: 3.0,
    });

    expect(hasil.valid).toBe(true);
    expect(hasil.status).toBe(STATUS_MENUNGGU_VERIFIKASI);
    expect(hasil.data.ipk).toBe(3.0);
  });

  test('Kasus 3: IPK di bawah syarat (< 3.00, misal 2.95) -> Ditolak dengan pesan error jelas', () => {
    const hasil = prosesPengajuan({
      nama: 'Budi Santoso',
      nim: '2141720010',
      ipk: 2.95,
    });

    expect(hasil.valid).toBe(false);
    expect(hasil.status).toBe(STATUS_DITOLAK);
    expect(hasil.pesan).toMatch(/2\.95/);
    expect(hasil.pesan).toMatch(/3\.00/);
  });

  test('Kasus 4: Input IPK tidak valid (negatif, > 4.00, atau bukan angka) -> Ditolak', () => {
    const hasilNegatif = validasiIpk(-0.5);
    expect(hasilNegatif.valid).toBe(false);
    expect(hasilNegatif.status).toBe(STATUS_DITOLAK);
    expect(hasilNegatif.pesan).toMatch(/0\.00 - 4\.00/);

    const hasilLebihDariEmpat = validasiIpk(4.25);
    expect(hasilLebihDariEmpat.valid).toBe(false);
    expect(hasilLebihDariEmpat.status).toBe(STATUS_DITOLAK);
    expect(hasilLebihDariEmpat.pesan).toMatch(/0\.00 - 4\.00/);

    const hasilNonAngka = validasiIpk('abc');
    expect(hasilNonAngka.valid).toBe(false);
    expect(hasilNonAngka.status).toBe(STATUS_DITOLAK);
  });
});

describe('FR-08: Endpoint POST /api/v1/pengajuan', () => {
  test('Mengembalikan HTTP 201 dan status MENUNGGU_VERIFIKASI ketika IPK >= 3.00', async () => {
    const response = await request(app)
      .post('/api/v1/pengajuan')
      .send({ nama: 'Ahmad Rifqi Pratama', nim: '2141720088', ipk: 3.75 });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('MENUNGGU_VERIFIKASI');
    expect(response.body.data.ipk).toBe(3.75);
  });

  test('Mengembalikan HTTP 201 ketika IPK tepat di batas minimum 3.00', async () => {
    const response = await request(app)
      .post('/api/v1/pengajuan')
      .send({ nama: 'Siti Nurhaliza', nim: '2141720099', ipk: 3.0 });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('MENUNGGU_VERIFIKASI');
  });

  test('Mengembalikan HTTP 400 ketika IPK di bawah 3.00', async () => {
    const response = await request(app)
      .post('/api/v1/pengajuan')
      .send({ nama: 'Budi Santoso', nim: '2141720010', ipk: 2.95 });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.status).toBe('DITOLAK');
    expect(response.body.pesan).toMatch(/3\.00/);
  });

  test('Mengembalikan HTTP 400 ketika input IPK negatif, > 4.00, atau JSON tidak valid', async () => {
    const resNegatif = await request(app)
      .post('/api/v1/pengajuan')
      .send({ ipk: -1 });
    expect(resNegatif.status).toBe(400);
    expect(resNegatif.body.status).toBe('DITOLAK');

    const resOver = await request(app)
      .post('/api/v1/pengajuan')
      .send({ ipk: 4.5 });
    expect(resOver.status).toBe(400);
    expect(resOver.body.status).toBe('DITOLAK');

    const resBrokenJson = await request(app)
      .post('/api/v1/pengajuan')
      .set('Content-Type', 'application/json')
      .send('{"ipk": ');
    expect(resBrokenJson.status).toBe(400);
    expect(resBrokenJson.body.pesan).toBe('Format JSON tidak valid.');
  });
});
