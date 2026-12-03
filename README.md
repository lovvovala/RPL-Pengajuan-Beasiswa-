# Sistem Pengajuan Beasiswa — Modul Validasi Kelayakan Akademik (FR-08)

Implementasi fitur **FR-08 (Validasi Kelayakan Akademik)** berdasarkan dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) modul **Pengajuan Beasiswa** pada praktikum **Rekayasa Perangkat Lunak (Pertemuan 14)**, Jurusan Teknologi Informasi, Politeknik Negeri Malang[cite: 1].

---

## 🔗 Tautan Artefak Proyek

| Artefak | Tautan |
| :--- | :--- |
| **Repositori GitHub** | [lovvovala/RPL-Pengajuan-Beasiswa-](https://github.com/lovvovala/RPL-Pengajuan-Beasiswa-) |
| **Aplikasi Berjalan** | [pengajuan-beasiswa.ai.studio](https://pengajuan-beasiswa.ai.studio) |
| **Desain UI (Google Stitch)** | [Proyek Stitch — Langkah 2: Data Akademik](https://stitch.google.com/projects/16269994810948229277) |

---

## 📋 Deskripsi Fitur & Keterlacakan (SRS)

Fitur ini menangani pemeriksaan kelayakan akademik mahasiswa pada **Langkah 2: Data Akademik** sebelum pengajuan dikirimkan ke sistem[cite: 1].

* **Requirement ID:** `FR-08` (Prioritas: *Should* — MoSCoW)[cite: 1]
* **Business Rules:** 
  * `BR-01`: Hanya mahasiswa aktif ber-NIM terdaftar di SIAKAD yang dapat mengajukan beasiswa (data identitas bersifat *read-only*)[cite: 1].
  * `BR-02`: Batas minimum kelayakan ditetapkan oleh panitia per periode melalui berkas konfigurasi[cite: 1].
* **Use Case:** `UC-05` — Mengecek Validitas Syarat[cite: 1]
* **Test Cases:** `TC-08a` s.d. `TC-08q` (17 kasus uji)[cite: 1]

### Aturan Validasi Data Akademik

| Kelompok | Field | Aturan Validasi |
| :--- | :--- | :--- |
| **Read-only (SIAKAD)** | Nama, NIM, Program Studi, Jenjang | Diambil dari server, terkunci (*read-only*) |
| **Input Mahasiswa** | Semester berjalan | Bilangan bulat `1–14`, minimal semester `3` |
| **Input Mahasiswa** | IPK | Angka `0.00–4.00`, minimal `3.00` |
| **Input Mahasiswa** | IPS terakhir | Angka `0.00–4.00` |
| **Input Mahasiswa** | Total SKS | Bilangan bulat `1–200` |

### Fitur Antarmuka (UI/UX)
* **Dua Tema (Dark & Light Mode):** Mendukung pergantian tema gelap (*fintech glassmorphism*) dan tema terang (*pastel lembut*) dengan kontras teks memenuhi standar aksesibilitas WCAG AA[cite: 1].
* **4 State Validasi Real-Time:** `Default`, `ELIGIBLE` (tombol Kirim aktif), `DITOLAK` (tombol Kirim nonaktif), dan `ERROR` (pesan format)[cite: 1].

---

## 📂 Struktur Proyek

```text
RPL-Pengajuan-Beasiswa-/
├── .github/
│   └── workflows/
│       └── ci.yml                  # Pipeline GitHub Actions (Lint, Test, Build)
├── configs/
│   ├── default.json                # Konfigurasi batas IPK & semester minimum (BR-02)
│   └── mahasiswa.json              # Data profil simulasi SIAKAD (BR-01)
├── docs/
│   └── api.md                      # Dokumentasi lengkap kontrak REST API
├── public/
│   ├── index.html                  # Halaman Langkah 2: Data Akademik
│   ├── style.css                   # Styling dua tema (data-theme="dark" / "light")
│   └── script.js                   # Validasi real-time & pengalih tema
├── src/
│   ├── main/
│   │   ├── validasiIpk.js          # Modul inti validasi IPK minimum
│   │   ├── validasiAkademik.js     # Modul validasi kelayakan akademik gabungan
│   │   └── app.js                  # Server Express & routing REST API
│   └── test/
│       ├── validasiIpk.test.js     # Unit test validasi IPK (TC-08a s.d. TC-08g)
│       ├── validasiAkademik.test.js# Unit test kelayakan akademik (TC-08h s.d. TC-08n)
│       └── api.test.js             # Integration test endpoint API (TC-08o s.d. TC-08q)
├── package.json
└── README.md

```

---

## 🚀 Cara Menjalankan Proyek

### Prasyarat

* **Node.js** versi `20.x` atau lebih baru



### Instalasi & Menjalankan Server

```bash
# 1. Clone repositori
git clone [https://github.com/lovvovala/RPL-Pengajuan-Beasiswa-.git](https://github.com/lovvovala/RPL-Pengajuan-Beasiswa-.git)
cd RPL-Pengajuan-Beasiswa-

# 2. Pasang dependensi
npm install

# 3. Jalankan server aplikasi
npm start

```

Aplikasi berjalan pada `http://localhost:3000`.

### Menjalankan Linter, Unit Test & Build

```bash
# Memeriksa standar kode (ESLint)
npm run lint

# Menjalankan 17 kasus uji (node:test)
npm test

# Memeriksa sintaks build
npm run build

```

---

## 📡 Ringkasan Dokumentasi REST API

Dokumentasi lengkap tersedia pada berkas [`docs/api.md`](https://www.google.com/search?q=docs/api.md).

| Metode | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/v1/mahasiswa/profil` | Mengambil data identitas *read-only* dari profil SIAKAD |
| `GET` | `/api/v1/pengajuan/config` | Mengambil batas IPK minimum & semester minimum periode aktif |
| `POST` | `/api/v1/pengajuan/validasi-ipk` | Memvalidasi nilai IPK saja |
| `POST` | `/api/v1/pengajuan/validasi-akademik` | Memvalidasi IPK, semester, IPS, dan total SKS secara bersamaan |
| `POST` | `/api/v1/pengajuan/kirim` | Validasi ulang di server dan mengirimkan pengajuan beasiswa |

### Contoh Request & Response (`POST /api/v1/pengajuan/kirim`)

**Request:**

```bash
curl -X POST http://localhost:3000/api/v1/pengajuan/kirim \
  -H "Content-Type: application/json" \
  -d '{
    "ipk": 3.5,
    "ips": 3.4,
    "semester": 4,
    "sks": 90
  }'

```

**Response Sukses (`200 OK`):**

```json
{
  "status": "OK",
  "pesan": "Pengajuan berhasil dikirim"
}

```

**Response Ditolak / Tidak Valid (`400 Bad Request`):**

```json
{
  "status": "ERROR",
  "galat": {
    "semester": "Semester minimum 3"
  }
}

```

---

## Cakupan Pengujian (17 Test Cases)

* **`validasiIpk.test.js` (`TC-08a` – `TC-08g`):** Menguji batas IPK (`3.5`, `2.75`, batas tepat `3.0`, tepat di bawah batas `2.99`, di luar rentang `4.5`, input non-angka `"abc"`, serta perubahan batas konfigurasi panitia).


* **`validasiAkademik.test.js` (`TC-08h` – `TC-08n`):** Menguji batas semester (`3`, `2`, desimal/teks), validasi rentang IPS (`0–4`), total SKS (`1–200`), serta penggabungan status kelayakan (`layak: true/false`).


* **`api.test.js` (`TC-08o` – `TC-08q`):** Menguji respons HTTP `200` dan `400` pada endpoint `/api/v1/pengajuan/kirim` serta pengambilan profil SIAKAD.



---

## Penyusun

* **Nama:** Rachmah Nur Chotimah


* **NIM:** 254107060052


* **Program Studi:** D-4 Sistem Informasi Bisnis — Politeknik Negeri Malang



```

```