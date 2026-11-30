PERPUSTAKAANKU — PAKET GITHUB PAGES

ISI:
- index.html: versi index_stable_v4 yang disiapkan sebagai halaman utama
- sw.js: Service Worker untuk cache app shell dan fallback navigasi saat offline
- manifest.webmanifest: konfigurasi instalasi PWA
- icons/: ikon aplikasi 192 dan 512 px
- .nojekyll: menonaktifkan pemrosesan Jekyll untuk file statis

CARA UPLOAD:
1. Buat repository GitHub (misalnya: perpustakaanku).
2. Upload semua ISI folder ini ke ROOT repository, bukan folder github-pages-perpustakaanku.
3. Pastikan nama file utama tepat index.html.
4. Buka Settings > Pages.
5. Pada Build and deployment pilih Deploy from a branch.
6. Pilih branch main dan folder /(root), lalu Save.
7. Tunggu deployment selesai; buka URL yang muncul di halaman Settings > Pages.

CATATAN:
- Paket ini menggunakan sw.js template. File sw.js milik Anda sebelumnya belum diperiksa karena belum diunggah ke percakapan. Jika sw.js lama berisi aturan khusus, bandingkan dahulu sebelum menggantinya.
- Buka aplikasi sekali saat online agar Service Worker terpasang dan cache awal terisi. Setelah itu uji mode pesawat.
- File yang bergantung pada server/layanan eksternal tetap memerlukan internet.
- GitHub Pages adalah hosting publik. Jangan unggah data pribadi/rahasia ke repository.
