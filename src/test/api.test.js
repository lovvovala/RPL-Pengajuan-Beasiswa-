const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../main/app');

describe('API Validasi IPK Minimum', () => {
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

  it('GET /api/v1/pengajuan/config mengembalikan HTTP 200 dengan ipkMin default', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/config`);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, { ipkMin: 3.0 });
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

  it('TC-08l: POST /api/v1/pengajuan/kirim data lengkap valid mengembalikan 200 OK', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim: '254107060052',
        nama: 'Rachmah Nur Chotimah',
        ipk: 3.5,
      }),
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, {
      status: 'OK',
      pesan: 'Pengajuan berhasil dikirim',
    });
  });

  it('TC-08m: POST /api/v1/pengajuan/kirim dengan NIM salah mengembalikan 400 dan galat.nim', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim: '12ab',
        nama: 'Rachmah Nur Chotimah',
        ipk: 3.5,
      }),
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(data.galat.nim, 'NIM harus 10-12 digit angka');
    assert.equal(data.galat.nama, undefined);
    assert.equal(data.galat.ipk, undefined);
  });

  it('TC-08n: POST /api/v1/pengajuan/kirim dengan IPK 2.75 mengembalikan 400 dan galat.ipk', async () => {
    const response = await fetch(`${baseUrl}/api/v1/pengajuan/kirim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nim: '254107060052',
        nama: 'Rachmah Nur Chotimah',
        ipk: 2.75,
      }),
    });
    assert.equal(response.status, 400);
    const data = await response.json();
    assert.equal(data.status, 'ERROR');
    assert.equal(data.galat.ipk, 'IPK minimum 3.00');
    assert.equal(data.galat.nim, undefined);
    assert.equal(data.galat.nama, undefined);
  });
});
