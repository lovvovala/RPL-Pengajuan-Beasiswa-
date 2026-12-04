const http = require('node:http');
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../main/app');

describe('API Validasi Kelayakan Akademik', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/v1/pengajuan/config mengembalikan HTTP 200 dengan ipkMin dan semesterMin default', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/config`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ipkMin, 3.0);
    assert.equal(data.semesterMin, 3);
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 200 untuk status ELIGIBLE', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5 }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ELIGIBLE');
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 200 untuk status DITOLAK', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 2.75 }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'DITOLAK');
    assert.equal(data.pesan, 'IPK minimum 3.00');
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 400 untuk status ERROR', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 'abc' }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.status, 'ERROR');
  });

  it('POST /api/v1/pengajuan/validasi-ipk mengembalikan HTTP 400 aman saat JSON tidak valid', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-ipk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"ipk": ',
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(data.pesan, 'Format JSON tidak valid');
  });

  it('POST /api/v1/pengajuan/validasi-akademik mengembalikan HTTP 200 saat tidak ada ERROR format', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-akademik`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 3.4, semester: 4, sks: 90 }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.layak, true);
  });

  it('POST /api/v1/pengajuan/validasi-akademik mengembalikan HTTP 400 saat ada field ERROR', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/validasi-akademik`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 3.4, semester: 2.5, sks: 90 }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.layak, false);
    assert.equal(data.hasil.semester.status, 'ERROR');
  });

  it('TC-08o: POST /api/v1/pengajuan/kirim data lengkap layak mengembalikan 200 OK', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 3.4, semester: 4, sks: 90 }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'OK');
    assert.equal(data.pesan, 'Pengajuan berhasil dikirim');
  });

  it('TC-08p: POST /api/v1/pengajuan/kirim dengan semester 2 mengembalikan 400 dan galat.semester', async () => {
    const res = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipk: 3.5, ips: 3.4, semester: 2, sks: 90 }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(data.galat.semester, 'Semester minimum 3');
  });

  it('TC-08q: GET /api/v1/mahasiswa/profil mengembalikan 200 berisi nim dan nama', async () => {
    const res = await fetch(`${baseUrl}/api/v1/mahasiswa/profil`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.nim, '254107060052');
    assert.equal(data.nama, 'Rachmah Nur Chotimah');
    assert.equal(data.prodi, 'Sistem Informasi Bisnis');
    assert.equal(data.jenjang, 'D4');
  });
});
