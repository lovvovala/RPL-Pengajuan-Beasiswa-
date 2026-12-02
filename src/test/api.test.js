const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../main/app');

describe('API Validasi Kelayakan Akademik', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  });

  it('GET /api/v1/pengajuan/config mengembalikan HTTP 200 dengan ipkMin dan semesterMin default', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/config`);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, { ipkMin: 3.0, semesterMin: 3 });
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 200 untuk status ELIGIBLE', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5 }),
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, {
      status: 'ELIGIBLE',
      pesan: 'IPK memenuhi syarat',
    });
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 200 untuk status DITOLAK', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 2.75 }),
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, {
      status: 'DITOLAK',
      pesan: 'IPK minimum 3.00',
    });
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 400 untuk status ERROR', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 4.5 }),
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.deepEqual(data, {
      status: 'ERROR',
      pesan: 'IPK harus angka 0.00 - 4.00',
    });
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 400 aman saat JSON tidak valid', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ "ipk": ',
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(typeof data.pesan, 'string');
    assert.equal('stack' in data, false);
  });

  it('POST /api/v1/pengajuan/validasi-akademik mengembalikan HTTP 200 saat tidak ada ERROR format', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-akademik`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 3.4, semester: 4, sks: 90 }),
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.layak, true);
    assert.equal(data.hasil.ipk.status, 'ELIGIBLE');
  });

  it('POST /api/v1/pengajuan/validasi-akademik mengembalikan HTTP 400 saat ada field ERROR', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-akademik`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 4.5, semester: 4, sks: 90 }),
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.equal(data.layak, false);
    assert.equal(data.hasil.ips.status, 'ERROR');
  });

  it('TC-08o: POST /api/v1/pengajuan/kirim data lengkap layak mengembalikan 200 OK', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ipk: 3.5,
        ips: 3.4,
        semester: 4,
        sks: 90,
      }),
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, {
      status: 'OK',
      pesan: 'Pengajuan berhasil dikirim',
    });
  });

  it('TC-08p: POST /api/v1/pengajuan/kirim dengan semester 2 mengembalikan 400 dan galat.semester', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ipk: 3.5,
        ips: 3.4,
        semester: 2,
        sks: 40,
      }),
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(data.galat.semester, 'Semester minimum 3');
    assert.equal(data.galat.ipk, undefined);
    assert.equal(data.galat.ips, undefined);
    assert.equal(data.galat.sks, undefined);
  });

  it('TC-08q: GET /api/v1/mahasiswa/profil mengembalikan 200 berisi nim dan nama', async () => {
    const response = await fetch(`${baseUrl}/api/v1/mahasiswa/profil`);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.nim, '2141720088');
    assert.equal(data.nama, 'Ahmad Rifqi Pratama');
    assert.equal(data.prodi, 'Sistem Informasi Bisnis');
    assert.equal(data.jenjang, 'D4');
  });
});
