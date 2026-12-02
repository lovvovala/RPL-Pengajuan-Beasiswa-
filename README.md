# Pengajuan Beasiswa — FR-08: Validasi Kelayakan Akademik

Implementasi fitur **FR-08: Validasi Kelayakan Akademik** untuk modul **Pengajuan Beasiswa** pada mata kuliah Rekayasa Perangkat Lunak (RPL), Politeknik Negeri Malang. Aplikasi menampilkan profil mahasiswa dari SIAKAD (read-only) serta memvalidasi capaian akademik (Semester berjalan, IPK, IPS terakhir, dan Total SKS) secara real-time pada Langkah 2 formulir pengajuan.

Aturan **semester minimum** merupakan perluasan dari aturan bisnis **BR-02** yang ditetapkan oleh panitia beasiswa per periode dan dikonfigurasi melalui `configs/default.json`.

## Aturan Validasi Kelayakan Akademik

| Field | Aturan Format & Rentang | Aturan Kelayakan (BR-02) | Status & Pesan |
| :--- | :--- | :--- | :--- |
| **IPK** | Angka finite `0.00 - 4.00` | `ipk >= ipkMin` (`3.00`) | `ELIGIBLE` (`IPK memenuhi syarat`), `DITOLAK` (`IPK minimum X.XX`), `ERROR` (`IPK harus angka 0.00 - 4.00`) |
| **Semester** | Bilangan bulat `1 - 14` | `semester >= semesterMin` (`3`) | `ELIGIBLE` (`Semester memenuhi syarat`), `DITOLAK` (`Semester minimum N`), `ERROR` (`Semester harus bilangan bulat 1-14`) |
| **IPS Terakhir** | Angka finite `0.00 - 4.00` | Wajib valid format | `VALID` (`IPS valid`), `ERROR` (`IPS harus angka 0.00 - 4.00`) |
| **Total SKS** | Bilangan bulat `1 - 200` | Wajib valid format | `VALID` (`SKS valid`), `ERROR` (`SKS harus bilangan bulat 1-200`) |

Pengajuan dinyatakan **layak** (`layak = true`) hanya apabila IPK `ELIGIBLE`, Semester `ELIGIBLE`, IPS `VALID`, dan SKS `VALID`.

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
│   │   ├── validasiAkademik.js
│   │   └── app.js
│   └── test/
│       ├── validasiIpk.test.js
│       ├── validasiAkademik.test.js
│       └── api.test.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── configs/
│   ├── default.json
│   └── mahasiswa.json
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
| FR-08 | BR-02 | UC-05 | TC-08h (`semester 3` -> `ELIGIBLE`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08i (`semester 2` -> `DITOLAK`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08j (`semester 2.5 / "abc"` -> `ERROR`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08k (`IPS 4.5` -> `ERROR`, `3.4` -> `VALID`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08l (`SKS 0 / -5` -> `ERROR`, `90` -> `VALID`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08m (`semua valid & IPK 3.5` -> `layak true`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08n (`IPK 2.75 & lain valid` -> `layak false`) | `src/main/validasiAkademik.js` |
| FR-08 | BR-02 | UC-05 | TC-08o (`POST /kirim` layak -> `200 OK`) | `src/main/app.js` |
| FR-08 | BR-02 | UC-05 | TC-08p (`POST /kirim` semester 2 -> `400 galat.semester`) | `src/main/app.js` |
| FR-08 | BR-02 | UC-05 | TC-08q (`GET /mahasiswa/profil` -> `200 nim & nama`) | `src/main/app.js` |
