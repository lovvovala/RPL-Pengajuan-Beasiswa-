# Dokumentasi REST API — FR-08 Validasi IPK Minimum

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
