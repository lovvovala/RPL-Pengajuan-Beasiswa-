# Dokumentasi Kontrak REST API — Pengajuan Beasiswa (FR-08)

Base URL: `http://localhost:3000`

---

## 1. `GET /api/v1/mahasiswa/profil`

Mengambil profil mahasiswa dari sumber SIAKAD simulasi (`configs/mahasiswa.json`) untuk pengisian otomatis field *read-only* (**BR-01**).

### Response `200 OK`

```json
{
  "nama": "Rachmah Nur Chotimah",
  "nim": "254107060052",
  "prodi": "Sistem Informasi Bisnis",
  "jenjang": "D4"
}
```

---

## 2. `GET /api/v1/pengajuan/config`

Mengambil ambang batas kelayakan periode berjalan dari `configs/default.json` (**BR-02**).

### Response `200 OK`

```json
{
  "ipkMin": 3.0,
  "semesterMin": 3
}
```

---

## 3. `POST /api/v1/pengajuan/validasi-ipk`

Memvalidasi nilai IPK terhadap batas minimum periode atau batas kustom `ipkMin`.

### Request Body

```json
{
  "ipk": 3.5,
  "ipkMin": 3.0
}
```

### Response

- `200 OK` (`ELIGIBLE`):
  ```json
  {
    "status": "ELIGIBLE",
    "pesan": "IPK memenuhi syarat"
  }
  ```
- `200 OK` (`DITOLAK`):
  ```json
  {
    "status": "DITOLAK",
    "pesan": "IPK minimum 3.00"
  }
  ```
- `400 Bad Request` (`ERROR` format):
  ```json
  {
    "status": "ERROR",
    "pesan": "IPK harus angka 0.00 - 4.00"
  }
  ```

---

## 4. `POST /api/v1/pengajuan/validasi-akademik`

Memvalidasi IPK, semester berjalan, IPS terakhir, dan total SKS secara bersamaan.

### Request Body

```json
{
  "ipk": 3.5,
  "ips": 3.4,
  "semester": 4,
  "sks": 90
}
```

### Response `200 OK` (Tanpa error format)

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

### Response `400 Bad Request` (Terdapat error format)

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

---

## 5. `POST /api/v1/pengajuan/kirim`

Memvalidasi ulang seluruh kelayakan akademik di sisi server sebelum menerima pengajuan beasiswa.

### Request Body

```json
{
  "ipk": 3.5,
  "ips": 3.4,
  "semester": 4,
  "sks": 90
}
```

### Response `200 OK`

```json
{
  "status": "OK",
  "pesan": "Pengajuan berhasil dikirim"
}
```

### Response `400 Bad Request`

```json
{
  "status": "ERROR",
  "galat": {
    "semester": "Semester minimum 3"
  }
}
```

### Response `400 Bad Request` (JSON tidak valid)

```json
{
  "status": "ERROR",
  "pesan": "Format JSON tidak valid"
}
```
