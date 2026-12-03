# Pengajuan Beasiswa — FR-08: Validasi IPK Minimum

Aplikasi web **Pengajuan Beasiswa** berbasis Node.js dan Express dengan fokus pada implementasi fitur **FR-08: Validasi IPK Minimum**.

## Aturan Domain (FR-08)

- Rentang nilai IPK yang valid adalah **0.00 - 4.00**.
- Batas IPK minimum pengajuan beasiswa adalah **3.00**.
- Jika `ipk < 3.00` atau nilai IPK di luar rentang `0.00 - 4.00` (atau bukan angka), pengajuan **ditolak** (`HTTP 400`, status `DITOLAK`) dengan pesan error yang jelas.
- Jika `ipk >= 3.00`, pengajuan **diterima** (`HTTP 201`, status `MENUNGGU_VERIFIKASI`).

## Struktur Proyek

```text
pengajuan-beasiswa/
├── .github/
│   └── workflows/
│       └── ci.yml
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── src/
│   ├── controllers/
│   │   └── pengajuanController.js
│   ├── services/
│   │   └── pengajuanService.js
│   └── app.js
├── tests/
│   └── pengajuan.test.js
├── eslint.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Cara Menjalankan Aplikasi

Prasyarat: **Node.js 20+**

```bash
npm install
npm start
```

Server berjalan secara default di `http://localhost:3000`.

## Cara Menjalankan Lint, Test, dan Build

```bash
# Cek kualitas kode dengan ESLint
npm run lint

# Jalankan unit test & integrasi API dengan Jest
npm test

# Cek sintaks build seluruh modul
npm run build
```

## Dokumentasi REST API

### `POST /api/v1/pengajuan`

Memvalidasi data pengajuan beasiswa dan menetapkan status awal pengajuan berdasarkan aturan IPK minimum `3.00`.

#### Request Body (`application/json`)

```json
{
  "nama": "Ahmad Rifqi Pratama",
  "nim": "2141720088",
  "ipk": 3.75
}
```

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `ipk` | `number` | Ya | Nilai IPK dalam rentang `0.00` sampai `4.00` |
| `nama` | `string` | Opsional | Nama mahasiswa (`1 - 120` karakter jika disertakan) |
| `nim` | `string` | Opsional | NIM mahasiswa (`1 - 30` karakter jika disertakan) |

#### Response Berhasil (`201 Created`)

```json
{
  "success": true,
  "status": "MENUNGGU_VERIFIKASI",
  "pesan": "Pengajuan beasiswa diterima dengan status MENUNGGU_VERIFIKASI.",
  "data": {
    "ipk": 3.75,
    "ipkMinimum": 3,
    "status": "MENUNGGU_VERIFIKASI",
    "dibuatPada": "2026-12-03T13:45:00.000Z",
    "nama": "Ahmad Rifqi Pratama",
    "nim": "2141720088"
  }
}
```

#### Response Ditolak — IPK di bawah 3.00 (`400 Bad Request`)

```json
{
  "success": false,
  "status": "DITOLAK",
  "pesan": "Pengajuan beasiswa ditolak. IPK Anda (2.95) berada di bawah batas minimum 3.00."
}
```

#### Response Ditolak — Input IPK tidak valid (`400 Bad Request`)

```json
{
  "success": false,
  "status": "DITOLAK",
  "pesan": "IPK tidak valid. Nilai IPK harus berupa angka dalam rentang 0.00 - 4.00."
}
```
