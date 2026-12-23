![Ciiis](app/opengraph-image.jpg)

# Ciiis

Photobooth online yang jalan di browser HP. Gratis, tanpa daftar, dan dibuat dengan Next.js.

Fiturnya:

- **Foto biasa.** Pilih tema, ikuti arahan posenya, lalu atur frame, filter, stiker, dan tulisannya. Hasilnya bisa disimpan sebagai strip, story, video, file cetak 4R, atau foto satuan.
- **Sebelahan.** Foto berdua dari tempat yang berbeda. Orang pertama foto dan mengirim link, orang kedua melanjutkan dari HP-nya. Link berlaku 24 jam.
- **Hajatan.** Photobooth untuk acara. Tamu scan QR dan foto dari HP masing-masing, hasilnya masuk ke satu album yang bisa ditampilkan di TV.

## Menjalankan di lokal

Butuh Node.js 22 ke atas.

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Tidak perlu mengisi environment variable apa pun. Foto Sebelahan dan Hajatan disimpan di folder `.data`, hapus folder itu kalau mau mulai dari awal.

### Tes di HP

Browser hanya mengizinkan kamera di `localhost` dan `https`, jadi situsnya tidak bisa dites lewat alamat IP komputer. Paling gampang pakai [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/):

```bash
npm run build
npm start
cloudflared tunnel --url http://localhost:3000
```

Nanti muncul alamat `https` sementara yang bisa dibuka di HP. Siapa pun yang tahu alamatnya bisa ikut membuka, jadi matikan setelah selesai.

## Script

| Perintah          | Keterangan                                                               |
| ----------------- | ------------------------------------------------------------------------ |
| `npm run build`   | Build untuk production                                                   |
| `npm run lint`    | Cek kode dengan ESLint                                                   |
| `npm run rapikan` | Format kode dengan Prettier                                              |
| `npm run tipe`    | Cek tipe TypeScript                                                      |
| `npm run uji`     | Unit test                                                                |
| `npm run uji:web` | Test di browser, jalankan `npx playwright install chromium` dulu         |
| `npm run gambar`  | Buat ulang gambar contoh, ikon, dan gambar OG (server dev harus menyala) |

## Struktur folder

```
app/          halaman dan API
components/   komponen, dikelompokkan per fitur
lib/          tema, frame, dan logika lain
  mesin/      pembuat strip, filter, video, dan PDF
  seni/       karakter, properti, dan stiker (SVG)
  server/     penyimpanan dan API Sebelahan dan Hajatan
alat/         script pembuat gambar contoh
uji/          test
```

Tema foto ada di `lib/naskah.ts` dan frame ada di `lib/frame.ts`. Setelah menambah atau mengubah salah satunya, jalankan `npm run gambar` supaya gambar contohnya ikut berubah.

## Deploy

Di Vercel, foto Sebelahan dan Hajatan disimpan di Cloudflare R2. Tanpa R2, foto biasa tetap bisa dipakai tapi dua fitur itu tidak aktif.

1. Buat bucket R2, jangan dibuat publik.
2. Buat API token dengan izin baca dan tulis untuk bucket itu.
3. Isi environment variable sesuai `.env.example`.
4. Pasang CORS di bucket supaya browser bisa upload langsung:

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

5. Pasang lifecycle rule supaya foto lama terhapus otomatis:

   | Prefix | Hapus setelah |
   | ------ | ------------- |
   | `s/`   | 1 hari        |
   | `h/`   | 31 hari       |
   | `hi/`  | 31 hari       |

Foto Sebelahan dienkripsi di browser sebelum di-upload. Kuncinya ada di bagian hash URL, jadi tidak pernah terkirim ke server.
