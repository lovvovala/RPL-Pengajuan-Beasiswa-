# Dokumentasi REST API — FR-08 Validasi IPK Minimum & Pengajuan

Base URL: `http://localhost:3000`

---

## 1. Mengambil Konfigurasi Batas IPK Minimum

Mengembalikan nilai batas IPK minimum aktif yang dibaca dari `configs/default.json`.

- **Method**: `GET`
- **Path**: `/api/v1/pengajuan/config`
- **Headers**: Tidak diperlukan

### Contoh Response `200 OK`

```json
{
  "ipkMin": 3
}
```

### Contoh `curl`

```bash
curl -s http://localhost:3000/api/v1/pengajuan/config
```

---

## 2. Validasi IPK Minimum

Memvalidasi nilai IPK terhadap rentang `0.00 - 4.00` dan batas minimum kelulusan beasiswa (`ipkMin`).

- **Method**: `POST`
- **Path**: `/api/v1/pengajuan/validasi-ipk`
- **Headers**: `Content-Type: application/json`

### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `ipk` | `number` | Ya | Nilai IPK mahasiswa (`0.00` sampai `4.00`). |
| `ipkMin` | `number` | Tidak | Ambang batas IPK minimum kustom (`0.00` sampai `4.00`). Default membaca `configs/default.json` (`3.0`). |

### Contoh Response `200 OK` — ELIGIBLE

```json
{
  "status": "ELIGIBLE",
  "pesan": "IPK memenuhi syarat"
}
```

### Contoh Response `200 OK` — DITOLAK

```json
{
  "status": "DITOLAK",
  "pesan": "IPK minimum 3.00"
}
```

### Contoh Response `400 Bad Request` — ERROR (Di luar rentang / tipe salah)

```json
{
  "status": "ERROR",
  "pesan": "IPK harus angka 0.00 - 4.00"
}
```

### Contoh Response `400 Bad Request` — ERROR (JSON body rusak)

```json
{
  "status": "ERROR",
  "pesan": "Format JSON tidak valid"
}
```

### Contoh `curl`

```bash
# Kasus ELIGIBLE (HTTP 200)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/validasi-ipk \
  -H "Content-Type: application/json" \
  -d '{"ipk": 3.5}'

# Kasus DITOLAK (HTTP 200)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/validasi-ipk \
  -H "Content-Type: application/json" \
  -d '{"ipk": 2.75}'

# Kasus ERROR (HTTP 400)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/validasi-ipk \
  -H "Content-Type: application/json" \
  -d '{"ipk": 4.5}'
```

---

## 3. Kirim Pengajuan Beasiswa (Validasi Lengkap Server-Side)

Memvalidasi `nim`, `nama`, dan `ipk` secara menyeluruh di server sebelum menyetujui pengiriman langkah akademik. Data identitas tidak disimpan atau dicatat pada log.

- **Method**: `POST`
- **Path**: `/api/v1/pengajuan/kirim`
- **Headers**: `Content-Type: application/json`

### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `nim` | `string` | Ya | NIM mahasiswa, 10–12 digit angka setelah trim. |
| `nama` | `string` | Ya | Nama lengkap mahasiswa (3–100 karakter setelah trim & perapihan spasi, hanya huruf termasuk huruf beraksen, spasi, titik, `'`, dan `-`). |
| `ipk` | `number` | Ya | Nilai IPK mahasiswa (`0.00` sampai `4.00`) yang memenuhi batas `ipkMin`. |
| `ipkMin` | `number` | Tidak | Ambang batas IPK minimum kustom (`0.00` sampai `4.00`). Default membaca `configs/default.json`. |

### Contoh Response `200 OK`

```json
{
  "status": "OK",
  "pesan": "Pengajuan berhasil dikirim"
}
```

### Contoh Response `400 Bad Request` — Galat Per Field

Hanya field yang bermasalah yang disertakan di dalam objek `galat`. IPK dengan status `DITOLAK` juga dihitung tidak valid dengan pesan dari `validasiIpk`.

```json
{
  "status": "ERROR",
  "galat": {
    "nim": "NIM harus 10-12 digit angka",
    "ipk": "IPK minimum 3.00"
  }
}
```

### Contoh `curl`

```bash
# Kasus data lengkap valid (HTTP 200)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{"nim": "254107060052", "nama": "Rachmah Nur Chotimah", "ipk": 3.5}'

# Kasus NIM tidak valid (HTTP 400)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{"nim": "12ab", "nama": "Rachmah Nur Chotimah", "ipk": 3.5}'

# Kasus IPK di bawah ambang batas (HTTP 400)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{"nim": "254107060052", "nama": "Rachmah Nur Chotimah", "ipk": 2.75}'
```
