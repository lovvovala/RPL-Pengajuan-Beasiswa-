# Pengajuan Beasiswa — FR-08: Validasi IPK Minimum & Identitas

Implementasi fitur **FR-08: Validasi IPK Minimum** untuk modul **Pengajuan Beasiswa** pada mata kuliah Rekayasa Perangkat Lunak (RPL), Politeknik Negeri Malang. Aplikasi memvalidasi identitas mahasiswa (NIM & Nama) serta kelayakan IPK secara real-time pada Langkah 2 formulir pengajuan dengan antarmuka dark glassmorphism.

## Fitur Utama

- **Validasi NIM (`validasiNim`)**: String setelah trim harus berupa 10–12 digit angka. Input non-angka pada form disaring otomatis saat mengetik.
- **Validasi Nama (`validasiNama`)**: String setelah trim dan perapihan spasi ganda harus berpanjang 3–100 karakter, hanya berisi huruf (termasuk huruf beraksen), spasi, titik (`.`), apostrof (`'`), dan tanda hubung (`-`).
- **Validasi IPK (`validasiIpk`)**: Memeriksa rentang `0.00` hingga `4.00` serta kelayakan terhadap batas IPK minimum periode aktif dari `configs/default.json` (`3.00`), mendukung koma (`,`) dan titik (`.`).
- **Pengiriman Tervalidasi Server-Side (`POST /api/v1/pengajuan/kirim`)**: Memverifikasi ulang NIM, Nama, dan IPK di backend sebelum mengembalikan status sukses tanpa menyimpan atau mencatat data identitas ke log.
- **Aksesibilitas & Keamanan**: Pembaruan pesan menggunakan `textContent`, atribut `aria-invalid`, `aria-describedby`, `aria-live="polite"`, ikon + teks status pada setiap field, serta target sentuh minimal 44px.

## Aturan Validasi NIM & Nama

- **NIM**:
  - Harus bertipe `string` dan berisi `10-12` digit angka setelah di-trim (`/^\d{10,12}$/`).
  - Galat: `"NIM harus 10-12 digit angka"`.
- **Nama**:
  - Harus bertipe `string`. Setelah trim dan spasi ganda dirapikan menjadi satu spasi, panjang harus `3-100` karakter dan hanya boleh memuat huruf (termasuk huruf beraksen), spasi, `.`, `'`, dan `-`.
  - Galat: `"Nama 3-100 karakter, hanya huruf, spasi, titik, ' dan -"`.

## Cara Install & Menjalankan

Prasyarat: **Node.js 20+**

```bash
npm install
npm start
```

Buka browser dan akses `http://localhost:3000`.

## Menjalankan Lint, Test, dan Build

```bash
npm run lint
npm test
npm run build
```

## Struktur Folder

```text
pengajuan-beasiswa/
├── src/
│   ├── main/
│   │   ├── validasiIpk.js
│   │   ├── validasiIdentitas.js
│   │   └── app.js
│   └── test/
│       ├── validasiIpk.test.js
│       ├── validasiIdentitas.test.js
│       └── api.test.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── configs/
│   └── default.json
├── docs/
│   └── api.md
├── .github/
│   └── workflows/
│       └── ci.yml
├── eslint.config.js
├── .gitignore
├── package.json
└── README.md
```

## Traceability Matrix

| Requirement | Business Rule | Use Case | Test Case | Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| FR-08 | BR-02 | UC-05 | TC-08a (`3.5` -> `ELIGIBLE`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08b (`2.75` -> `DITOLAK`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08c (`3.0` -> `ELIGIBLE`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08d (`2.99` -> `DITOLAK`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08e (`4.5` -> `ERROR`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08f (`"abc"` -> `ERROR`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08g (`(3.2, 3.5)` -> `DITOLAK`) | `src/main/validasiIpk.js` |
| FR-08 | BR-02 | UC-05 | TC-08h (`"254107060052"` -> `valid`) | `src/main/validasiIdentitas.js` |
| FR-08 | BR-02 | UC-05 | TC-08i (`"12ab"` -> `tidak valid`) | `src/main/validasiIdentitas.js` |
| FR-08 | BR-02 | UC-05 | TC-08j (`"Rachmah Nur Chotimah"` -> `valid`) | `src/main/validasiIdentitas.js` |
| FR-08 | BR-02 | UC-05 | TC-08k (`"R2"` / `""` -> `tidak valid`) | `src/main/validasiIdentitas.js` |
| FR-08 | BR-02 | UC-05 | TC-08l (`POST /kirim` valid -> `200 OK`) | `src/main/app.js` |
| FR-08 | BR-02 | UC-05 | TC-08m (`POST /kirim` NIM salah -> `400 galat.nim`) | `src/main/app.js` |
| FR-08 | BR-02 | UC-05 | TC-08n (`POST /kirim` IPK 2.75 -> `400 galat.ipk`) | `src/main/app.js` |
