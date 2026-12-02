# Dokumentasi REST API — FR-08 Validasi Kelayakan Akademik

Base URL: `http://localhost:3000`

---

## 1. Mengambil Profil Mahasiswa (Simulasi SIAKAD)

Mengembalikan profil akademik mahasiswa aktif dari `configs/mahasiswa.json`.

- **Method**: `GET`
- **Path**: `/api/v1/mahasiswa/profil`
- **Headers**: Tidak diperlukan

### Contoh Response `200 OK`

```json
{
  "nama": "Ahmad Rifqi Pratama",
  "nim": "2141720088",
  "prodi": "Sistem Informasi Bisnis",
  "jenjang": "D4"
}
```

### Contoh `curl`

```bash
curl -s http://localhost:3000/api/v1/mahasiswa/profil
```

---

## 2. Mengambil Konfigurasi Batas Minimum Periode Aktif

Mengembalikan nilai batas IPK minimum (`ipkMin`) dan semester minimum (`semesterMin`) dari `configs/default.json`.

- **Method**: `GET`
- **Path**: `/api/v1/pengajuan/config`
- **Headers**: Tidak diperlukan

### Contoh Response `200 OK`

```json
{
  "ipkMin": 3,
  "semesterMin": 3
}
```

### Contoh `curl`

```bash
curl -s http://localhost:3000/api/v1/pengajuan/config
```

---

## 3. Validasi IPK Minimum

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

### Contoh Response `400 Bad Request` — ERROR

```json
{
  "status": "ERROR",
  "pesan": "IPK harus angka 0.00 - 4.00"
}
```

### Contoh `curl`

```bash
curl -i -X POST http://localhost:3000/api/v1/pengajuan/validasi-ipk \
  -H "Content-Type: application/json" \
  -d '{"ipk": 3.5}'
```

---

## 4. Validasi Kelayakan Akademik Lengkap

Memvalidasi seluruh capaian akademik (`ipk`, `ips`, `semester`, `sks`) terhadap aturan format dan ketentuan periode aktif pada `configs/default.json`.

- **Method**: `POST`
- **Path**: `/api/v1/pengajuan/validasi-akademik`
- **Headers**: `Content-Type: application/json`

### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `ipk` | `number` | Ya | Nilai IPK mahasiswa (`0.00` sampai `4.00`). |
| `ips` | `number` | Ya | Nilai IPS terakhir (`0.00` sampai `4.00`). |
| `semester` | `number` | Ya | Semester berjalan (bilangan bulat `1` sampai `14`). |
| `sks` | `number` | Ya | Total SKS tempuh (bilangan bulat `1` sampai `200`). |

### Contoh Response `200 OK` (Tidak Ada Error Format)

```json
{
  "layak": true,
  "hasil": {
    "ipk": { "status": "ELIGIBLE", "pesan": "IPK memenuhi syarat" },
    "semester": { "status": "ELIGIBLE", "pesan": "Semester memenuhi syarat" },
    "ips": { "status": "VALID", "pesan": "IPS valid" },
    "sks": { "status": "VALID", "pesan": "SKS valid" }
  }
}
```

### Contoh Response `400 Bad Request` (Terdapat Error Format)

```json
{
  "layak": false,
  "hasil": {
    "ipk": { "status": "ELIGIBLE", "pesan": "IPK memenuhi syarat" },
    "semester": { "status": "ERROR", "pesan": "Semester harus bilangan bulat 1-14" },
    "ips": { "status": "VALID", "pesan": "IPS valid" },
    "sks": { "status": "VALID", "pesan": "SKS valid" }
  }
}
```

### Contoh `curl`

```bash
curl -i -X POST http://localhost:3000/api/v1/pengajuan/validasi-akademik \
  -H "Content-Type: application/json" \
  -d '{"ipk": 3.5, "ips": 3.4, "semester": 4, "sks": 90}'
```

---

## 5. Kirim Pengajuan Beasiswa (Langkah 2)

Memvalidasi ulang seluruh data capaian akademik di server dan memverifikasi profil mahasiswa dari server (`configs/mahasiswa.json`). Identitas pribadi tidak diambil dari body dan tidak disimpan/dicatat ke log.

- **Method**: `POST`
- **Path**: `/api/v1/pengajuan/kirim`
- **Headers**: `Content-Type: application/json`

### Request Body

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `ipk` | `number` | Ya | Nilai IPK mahasiswa (`0.00` - `4.00`, memenuhi `ipkMin`). |
| `ips` | `number` | Ya | Nilai IPS terakhir (`0.00` - `4.00`). |
| `semester` | `number` | Ya | Semester berjalan (bilangan bulat `1` - `14`, memenuhi `semesterMin`). |
| `sks` | `number` | Ya | Total SKS (bilangan bulat `1` - `200`). |

### Contoh Response `200 OK`

```json
{
  "status": "OK",
  "pesan": "Pengajuan berhasil dikirim"
}
```

### Contoh Response `400 Bad Request`

Hanya field yang bermasalah yang muncul pada objek `galat`.

```json
{
  "status": "ERROR",
  "galat": {
    "semester": "Semester minimum 3"
  }
}
```

### Contoh `curl`

```bash
# Kasus layak (HTTP 200)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{"ipk": 3.5, "ips": 3.4, "semester": 4, "sks": 90}'

# Kasus tidak layak karena semester di bawah batas minimum (HTTP 400)
curl -i -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{"ipk": 3.5, "ips": 3.4, "semester": 2, "sks": 40}'
```
