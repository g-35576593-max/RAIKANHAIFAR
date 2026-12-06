[README.md](https://github.com/user-attachments/files/35928837/README.md)
# Galeri Perkahwinan Haiqal & Farhanah

Laman web (HTML, CSS, JS) untuk mengumpul gambar dan ucapan tetamu. Tema floral cream, maroon, hijau dan putih dengan hiasan 3D.

- **Tetamu**: imbas kod QR, ambil gambar, tulis ucapan ringkas, hantar.
- **Pemilik majlis**: log masuk dengan kata laluan, lihat semua gambar dan ucapan, muat turun (satu gambar, semua dalam ZIP, atau ucapan `.txt`), dan padam.

Gambar disimpan dalam Firebase Storage, data dalam Firestore, log masuk melalui Firebase Authentication.

## Fail
| Fail | Fungsi |
|---|---|
| `index.html`, `style.css`, `app.js` | Laman web |
| `firebase-config.js` | Konfigurasi Firebase dan e-mel pemilik (edit fail ini) |
| `firestore.rules`, `storage.rules` | Peraturan keselamatan (tampal ke Firebase Console) |
| `cors.json` | Untuk butang "Muat Turun Semua (ZIP)" |
| `.github/workflows/pages.yml` | Terbit automatik ke GitHub Pages |

## Pemasangan
1. **Firebase**: buat projek di [console.firebase.google.com](https://console.firebase.google.com) dan tambah *Web app*. Salin `firebaseConfig` ke `firebase-config.js`.
2. **Authentication**: aktifkan *Email/Password*. Di tab *Users*, tambah pengguna dengan e-mel sama seperti `OWNER_EMAIL` dan kata laluan pilihan anda (minimum 6 aksara).
3. **Firestore Database**: *Create database*, kemudian tab *Rules*, tampal isi `firestore.rules`, *Publish*.
4. **Storage**: *Get started*, kemudian tab *Rules*, tampal isi `storage.rules`, *Publish*.
5. **CORS (untuk ZIP)**: buka Google Cloud Shell dan jalankan `gsutil cors set cors.json gs://NAMA-BUCKET` (nama bucket = `storageBucket` dalam config). Muat naik `cors.json` ke Cloud Shell dahulu.
6. **GitHub**: cipta repositori, push semua fail, kemudian *Settings > Pages > Source: GitHub Actions*. Pautan laman muncul selepas workflow selesai.
7. **Firebase Authentication > Settings > Authorized domains**: tambah `USERNAME.github.io`.
8. Jana kod QR kepada pautan laman dan cetak untuk meja tetamu.

## Cuba di komputer sendiri
Buka fail terus tidak sesuai untuk kamera dan Firebase. Gunakan pelayan setempat, contohnya `python3 -m http.server 8000`, kemudian buka `http://localhost:8000`.

## Keselamatan
- Kata laluan pemilik **tidak** ada dalam kod. Ia disemak oleh Firebase Authentication.
- Peraturan membenarkan sesiapa menghantar gambar, tetapi hanya pemilik yang log masuk boleh membaca atau memadam.
- Konfigurasi web Firebase memang awam. Jangan memasukkan kunci perkhidmatan (service account) ke dalam repositori.
- Tukar kata laluan pemilik di Firebase Console selepas majlis, atau gunakan kata laluan yang kuat sejak awal.
- Pelan percuma Firebase mempunyai had storan dan lebar jalur. Semak had semasa di tapak Firebase.
