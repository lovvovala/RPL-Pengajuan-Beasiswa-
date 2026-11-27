# Pengajuan Beasiswa — FR-08: Validasi IPK Minimum

Implementasi fitur **FR-08: Validasi IPK Minimum** untuk modul **Pengajuan Beasiswa** pada mata kuliah Rekayasa Perangkat Lunak (RPL), Politeknik Negeri Malang. Aplikasi memvalidasi kelayakan IPK mahasiswa secara real-time pada Langkah 2 formulir pengajuan sebelum data dapat dikirim.

## Fitur Utama

- Validasi rentang nilai IPK (`0.00` hingga `4.00`) serta penolakan input non-numerik.
- Perbandingan otomatis terhadap batas IPK minimum periode aktif dari `configs/default.json` (`3.00`).
- Dukungan pemisah desimal koma (`,`) dan titik (`.`) dengan debounce 300 ms ke REST API.
- Empat state antarmuka yang aksesibel (`Default`, `ELIGIBLE`, `DITOLAK`, `ERROR`) dengan atribut ARIA serta indikator ikon dan teks (tidak hanya mengandalkan warna).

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
│   │   └── app.js
│   └── test/
│       ├── validasiIpk.test.js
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
