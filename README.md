# Hi, Joy! 🍓

Satu file `index.html`, tanpa build. Dunia 3D dari blok (Three.js dari CDN), musik kotak musik Web Audio, amplop "buka kalau…", tulis ke bulan, dan kirim foto.

## Pengaturan (paling atas `<script type="module">` di `index.html`)
- `WORKER_URL`: URL Cloudflare Worker buat kirim foto & tulisan. Kalau kosong, website bilang jujur kalau kotaknya belum tersambung (tombol simpan foto tetap jalan).
- `BIRTHDAY`: ulang tahun Joy, format `'MM-DD'`. Kalau diisi, di hari itu muncul banner, confetti, dan amplop ulang tahun bisa dibuka.

## Pasang Worker
1. Cloudflare → Workers & Pages → Create → Worker baru (mis. `kotak-joy`), tempel isi `worker/worker.js`, Deploy.
2. Settings → Variables and Secrets:
   - `BOT_TOKEN` (Secret): token bot dari @BotFather
   - `CHAT_ID` (Text): ID chat pribadimu
   - `ALLOWED_ORIGIN` (Text): origin website Joy, mis. `https://namamu.github.io` (tanpa garis miring di akhir)
3. Salin URL Worker ke `WORKER_URL` di `index.html`.

Token tidak pernah ditulis di kode website.

## Lihat di lokal
```
python3 -m http.server 8777
```
lalu buka http://localhost:8777. Lompat ke bab tertentu: `#bab0` … `#bab10`.

## Game mancing (`mancing/index.html`)
Halaman terpisah, satu file. Simpanan pemain ada di localStorage (`joy_mancing`, cadangan `joy_mancing_bak`). Kalau selimut 24 kotak selesai, `joy_blanket` membuat kasur di Kamar Kos memakai selimut itu. Isi ikan, harga, dan peluang ada di bagian atas script. `?tes&jam=20` buat mencoba jam tertentu.


## Pulau Joy (`/pulau/`)

Pulau besar terpisah biar halaman utama tetap ringan. Joy kecil jalan-jalan bareng si Penyemangat (polo navy), atau keliling sendiri lewat tombol berdua/sendiri; si Penyemangat nunggu di bangku bawah Pohon Raksasa.

- 11 tempat, 15 aktivitas (ayunan, piknik, perahu, api unggun, lihat bintang, balon udara, petik stroberi, senja, foto berdua/baju adat, pita harapan), tiap aktivitas jadi satu kenangan di album.
- 57 rahasia yang bisa diketuk (hewan rajut ngumpet, lampu, kelapa, botol pesan, dll), penghitung di album kenangan.
- Jalan pakai pencarian jalur, jadi nggak nembus pohon/rumah; kamera naik sendiri kalau ketutupan.
- Simpanan: `joy_pulau` (+ `_bak`). Ikut `joy_style` (rajut/blok) dan `joy_wear`.
- Dibangun dari scratchpad: `pshell.html` + `pulau.js`, boneka & tekstur diambil dari `index.html`. Tes: `pulau/?tes&jam=19`.

## Halaman ulang tahun (`ultah/`)

Tiap 24 Desember, situs utama otomatis membuka halaman kue sampai lilinnya ditiup. Bisa juga dibuka langsung lewat `/ultah/`.
Lagu: "Good Morning to All (Happy Birthday to You)", U.S. Marine Corps Band, domain publik, dari https://archive.org/details/GoodMorningToAllhappyBirthdayToYou
Mikrofon hanya dibaca kerasnya di perangkat, tidak direkam dan tidak dikirim.
