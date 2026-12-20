![Ciiis](app/opengraph-image.jpg)

# Ciiis

Photobooth yang jalan di browser HP. Pilih naskahnya, ikuti empat aba-aba, simpan stripnya. Gratis dan tanpa daftar.

Ada tiga cara main:

- **Bilik** untuk foto sendiri atau rame-rame pakai satu HP. Setiap naskah punya empat aba-aba dan benda yang ikut masuk foto. Hasilnya bisa diganti frame dan filternya, ditempeli stiker, lalu disimpan sebagai strip, story, video, lembar cetak 4R, atau foto satuan.
- **Sebelahan** untuk dua orang yang lagi jauh. Yang satu mengisi sisi kiri, mengirim tautan, yang lain mengisi sisi kanan. Tautannya hilang sendiri setelah 24 jam.
- **Hajatan** untuk acara. Tuan rumah mencetak kartu QR, tamu memotret pakai HP masing-masing, dan stripnya terkumpul di satu album yang bisa tampil di TV.

## Menjalankan di komputer sendiri

Butuh Node.js 22 atau yang lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Semua fitur langsung jalan tanpa pengaturan apa pun. Foto Sebelahan dan Hajatan disimpan di folder `.data`, jadi kalau mau mulai dari nol, hapus saja foldernya.

### Mencoba dari HP

Browser cuma mau membuka kamera di `localhost` atau di alamat `https`, jadi membuka alamat IP komputer dari HP tidak akan cukup. Yang paling gampang lewat [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/):

```bash
npm run build
npm start
cloudflared tunnel --url http://localhost:3000
```

Perintah terakhir memberi alamat `https` sementara yang bisa dibuka di HP. Selama terowongannya menyala, siapa pun yang punya alamatnya bisa ikut membuka, jadi matikan kalau sudah selesai.

## Perintah lain

| Perintah          | Gunanya                                                                            |
| ----------------- | ---------------------------------------------------------------------------------- |
| `npm run build`   | Membuat versi produksi                                                             |
| `npm run lint`    | Memeriksa kode dengan ESLint                                                       |
| `npm run rapikan` | Merapikan format dengan Prettier                                                   |
| `npm run tipe`    | Memeriksa tipe TypeScript                                                          |
| `npm run uji`     | Uji logika: tata letak, enkripsi, aturan acara                                     |
| `npm run uji:web` | Uji lewat browser. Pertama kali: `npx playwright install chromium`                 |
| `npm run gambar`  | Membuat ulang gambar contoh, ikon, dan pratinjau tautan (server dev harus menyala) |

## Isi folder

```
app/          halaman dan API
components/   tampilan, dibagi per fitur
lib/          naskah, frame, dan logika lain
  mesin/      perakit strip, filter, video, PDF
  seni/       karakter, properti, dan stiker (semuanya SVG)
  server/     penyimpanan dan aturan Sebelahan serta Hajatan
alat/         skrip pembuat gambar contoh
uji/          pengujian
```

Menambah naskah cukup di `lib/naskah.ts`, menambah frame di `lib/frame.ts`. Setelah itu jalankan `npm run gambar` supaya gambar contohnya ikut diperbarui.

## Menyimpan foto di R2

Di server sungguhan folder `.data` tidak bertahan lama, jadi Sebelahan dan Hajatan butuh bucket Cloudflare R2. Buat bucket yang tidak publik, buat token API dengan izin baca dan tulis khusus bucket itu, lalu isi variabel yang ada di `.env.example`.

Bucketnya perlu dua pengaturan. CORS, supaya HP tamu bisa mengirim langsung ke sana:

```json
[
  {
    "AllowedOrigins": ["https://alamat-situsnya"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedHeaders": ["content-type", "cache-control"],
    "MaxAgeSeconds": 3600
  }
]
```

Dan aturan hapus otomatis:

| Awalan | Dihapus setelah |
| ------ | --------------- |
| `s/`   | 1 hari          |
| `h/`   | 31 hari         |
| `hi/`  | 31 hari         |

Tanpa R2, Bilik tetap jalan seperti biasa.

## Soal privasi

Foto di Bilik diproses di HP dan tidak dikirim ke mana-mana. Foto Sebelahan dienkripsi di HP sebelum diunggah, dan kuncinya cuma ada di tautan, setelah tanda `#`, jadi tidak pernah sampai ke server. Foto Hajatan baru masuk album kalau tamunya menekan setuju.
