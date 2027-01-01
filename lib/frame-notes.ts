import type { FrameId } from "./frames";

type Note = {
  alt: string;
  about: string;
  examples: readonly Record<string, string>[];
  guide?: { href: string; name: string };
};

const NOTES: Record<Exclude<FrameId, "duo">, Note> = {
  polos: {
    alt: "Strip foto putih polos isi 4 foto dengan tanggal di bawahnya",
    about:
      "Kalau bingung mau pakai frame yang mana, mulai dari sini. Pinggirnya polos, jadi stiker dan coretan yang kamu tambahin kelihatan jelas. Tulisan bawahnya bisa diisi tanggal, nama, atau tempat foto.",
    examples: [
      { bottom: "Reuni kecil-kecilan" },
      { bottom: "Jogja, habis makan gudeg" },
      { bottom: "Hari terakhir magang" },
    ],
  },
  kalender: {
    alt: "Kalender 2027 dengan foto keluarga, tanggal merah, dan hari pasaran Jawa",
    about:
      "Tanggal merah dan pasarannya cocok sama kalender 2027 beneran, jadi habis dicetak bisa dipakai. Bulannya otomatis ngikutin hari kamu foto, tapi bisa juga dipilih sendiri, misalnya bulan ulang tahun. Cetak ukuran 4R, terus tempel di kulkas.",
    examples: [
      { shop: "TOKO BERKAH IBU", slogan: "Jual sembako, terima curhat" },
      { shop: "BENGKEL BAPAK", slogan: "Motor mogok, bawa sini" },
      { shop: "KELUARGA SANTOSO", slogan: "Buka tiap hari, kecuali lagi mager" },
    ],
  },
  film: {
    alt: "Strip foto hitam putih model rol film, satu fotonya dilingkari spidol merah",
    about:
      "Fotonya otomatis jadi hitam putih, lengkap sama lubang di pinggir dan nomor filmnya. Foto kedua dilingkari spidol merah, jadi simpan pose paling bagus buat giliran kedua. Warna rolnya juga bisa diganti.",
    examples: [
      { brand: "JOGJA 2027", note: "cetak ini!" },
      { brand: "ANGKATAN 21", note: "siapa ini?" },
      { brand: "KENANGAN 400", note: "paling cakep" },
    ],
  },
  bunga: {
    alt: "Strip foto dengan jendela bentuk bunga di latar kotak-kotak pink",
    about:
      "Pinggir jendelanya melengkung, jadi usahain mukanya agak di tengah. Paling enak buat foto berdua atau bertiga dari dekat. Tulisan di pitanya muat sampai 30 huruf.",
    examples: [
      { ribbon: "Piknik pertama tahun ini" },
      { ribbon: "Bestie sejak SMP" },
      { ribbon: "Selamat Hari Ibu" },
    ],
  },
  struk: {
    alt: "Strip foto model struk belanja dengan nama kasir dan daftar barang",
    about:
      "Biasanya dipakai habis nongkrong atau makan bareng, terus barangnya diisi kejadian hari itu. Fotonya otomatis jadi bintik-bintik kayak keluar dari printer kasir. Kalau mau dicetak, pilih kertas doff biar makin mirip struk.",
    examples: [
      { cashier: "YANG TRAKTIR", item1: "ES TEH JUMBO", item2: "CURHAT DUA JAM", total: "DIBAYARIN" },
      { cashier: "ANAK MAGANG", item1: "LEMBUR", item2: "KOPI SACHET", total: "SABAR" },
      { cashier: "IBU", item1: "RENDANG", item2: "NAMBAH TERUS", total: "KENYANG" },
    ],
  },
  perangko: {
    alt: "Tiga foto jadi perangko di amplop surat, lengkap dengan cap pos",
    about:
      "Kota di cap posnya diambil dari tulisan setelah koma, jadi isi nama sama kotanya. Bagus buat dikirim ke orang yang lagi jauh. Kalau niat, cetak terus masukin ke amplop beneran.",
    examples: [
      { from: "Adek, Malang", to: "Kakak, Sydney", note: "Oleh-olehnya jangan lupa" },
      { from: "Cucu, Makassar", to: "Nenek, Toraja", note: "Lebaran nanti pulang" },
      { from: "Aku, Bekasi", to: "Kamu, Depok", note: "Dekat, tapi macet" },
    ],
    guide: { href: "/photobooth-ldr", name: "Ide foto buat yang LDR" },
  },
  bukber: {
    alt: "Strip foto bukber warna biru tua dengan gambar bulan sabit",
    about:
      "Judul sama tiga baris tulisannya bisa diganti. Isi aja soal bukber kamu, misalnya udah berapa bulan wacananya di grup. Kalau yang datang banyak, foto per meja aja biar semua mukanya kelihatan.",
    examples: [
      {
        title: "BUKBER",
        sub: "janji jam 5, datang jam 7",
        footer1: "Reservasi: 12 orang",
        footer2: "Yang datang: 5",
      },
      {
        title: "BUKBER",
        sub: "alumni 12 IPA 3",
        footer1: "Terakhir ketemu: perpisahan",
        footer2: "Yang nikah duluan: Doni",
      },
      {
        title: "SAHUR",
        sub: "yang bangun cuma kita",
        footer1: "Menu: mi instan",
        footer2: "Imsak: 5 menit lagi",
      },
    ],
    guide: { href: "/photobooth-bukber", name: "Ide foto buat bukber" },
  },
  karaoke: {
    alt: "Strip foto model layar karaoke dengan lirik dan nilai 97",
    about:
      "Tiap foto dapat satu baris lirik. Isi pakai lirik karangan sendiri, atau kalimat yang paling sering diucapin temen kamu. Nilainya bebas, mau dikasih 100 atau 12 juga bisa.",
    examples: [
      {
        song: "Lagu Nongkrong, ciptaan bersama",
        lyric1: "Katanya cuma sebentar",
        lyric2: "taunya sampai jam dua",
        lyric3: "siapa yang bayar parkir",
        lyric4: "pura-pura nggak dengar",
        score: "100",
        comment: "Juri ikut nyanyi",
      },
      {
        song: "Mars Anak Kos",
        lyric1: "Tanggal satu makan ayam",
        lyric2: "tanggal sepuluh telur dadar",
        lyric3: "tanggal dua puluh mi instan",
        lyric4: "habis itu numpang makan",
        score: "88",
        comment: "Penuh penghayatan",
      },
      {
        song: "Dangdut Bapak-Bapak",
        lyric1: "Kemejanya dimasukin",
        lyric2: "jempolnya ikut goyang",
        lyric3: "istri pura-pura lupa",
        lyric4: "anaknya pura-pura asing",
        score: "100",
        comment: "Minta tambah satu lagu",
      },
    ],
  },
  lebaran: {
    alt: "Strip foto Lebaran warna hijau dengan ketupat dan ucapan mohon maaf lahir batin",
    about:
      "Nama keluarga dan tahunnya bisa diganti, jadi bisa dipakai lagi tahun depan. Buat ucapan di Instagram atau WhatsApp, pilih Story pas mau simpan. Filter Studio bikin warna baju Lebarannya lebih cerah.",
    examples: [
      { title1: "Minal aidin", title2: "wal faizin", family: "Cucu-cucu Mbah Karto" },
      { title1: "Mohon maaf", title2: "lahir & batin", family: "Keluarga Bapak Slamet" },
      { title1: "Maaf ya,", title2: "THR-nya habis", family: "Om dan Tante" },
    ],
  },
  halalbihalal: {
    alt: "Strip foto halal bihalal warna hijau dengan ketupat dan ucapan mohon maaf lahir batin",
    about:
      "Dibikin buat acara halal bihalal keluarga, kantor, atau komunitas. Judul, nama acara, dan tahunnya bisa diganti. Pasangan sama tema Halal bihalal, jadi fotonya ikut arahan pose salaman sampai nyomot nastar.",
    examples: [
      { title1: "Mohon maaf", title2: "lahir & batin", family: "Halal Bihalal RT 05", year: "Syawal 1448 H" },
      { title1: "Maaf ya,", title2: "yang kemarin", family: "Divisi Lembur", year: "Halal Bihalal Kantor" },
      { title1: "Minal aidin", title2: "wal faizin", family: "Sepupu Pihak Ibu", year: "Lebaran ke-8" },
    ],
    guide: { href: "/photobooth-halal-bihalal", name: "Ide foto buat halal bihalal" },
  },
  grup: {
    alt: "Strip foto model chat grup keluarga dengan komentar Ibu, Bapak, dan Om Dedi",
    about:
      "Tulis namanya dulu, kasih titik dua, baru komentarnya. Kalau ada komentar yang dikosongin, gelembung chat-nya hilang. Foto profil grupnya otomatis pakai foto pertama kamu.",
    examples: [
      {
        group: "Sepupu Ngumpul",
        members: "Rara, Dika, Tante Yuli, +9",
        chat1: "Rara: Aku merem",
        chat2: "Dika: Yang penting aku cakep",
        chat3: "Tante Yuli: Kapan ke rumah?",
        chat4: "Rara: Kirim yang HD dong",
      },
      {
        group: "Kos Bu Tini",
        members: "Bu Tini, Andi, Bagas, +6",
        chat1: "Bu Tini: Kosnya belum ya",
        chat2: "Andi: Besok ya Bu",
        chat3: "Bagas: Fotonya bagus Bu",
        chat4: "Bu Tini: Jangan ganti topik",
      },
      {
        group: "Panitia Reuni 2005",
        members: "Pak Ketua, Wulan, Beni, +31",
        chat1: "Pak Ketua: Tolong diisi ya",
        chat2: "Wulan: Siap, besok",
        chat3: "Beni: Izin nyimak",
        chat4: "Pak Ketua: Yang transfer baru 2",
      },
    ],
  },
  spanduk: {
    alt: "Strip foto model spanduk pecel lele dengan gambar lele dan ayam",
    about:
      "Semua menunya bisa kamu tulis sendiri, dari tulisan besar di atas sampai nama cabangnya. Paling pas difoto habis makan di tenda pinggir jalan. Gambar lele sama ayamnya tetap ada apa pun jualannya.",
    examples: [
      {
        title: "SOTO",
        top: "SEDIA",
        menu1: "KUAH BENING",
        menu2: "KUAH SANTAN",
        branch: "Cabang: sebelah kampus",
      },
      {
        title: "CURHAT",
        top: "TERIMA",
        menu1: "PUTUS CINTA",
        menu2: "KERJAAN NUMPUK",
        branch: "Buka sampai subuh",
      },
      {
        title: "LEMBUR",
        top: "SPESIAL",
        menu1: "REVISI GORENG",
        menu2: "DEADLINE BAKAR",
        branch: "Cabang: lantai 7",
      },
    ],
  },
  wisuda: {
    alt: "Strip foto wisuda dengan tulisan Lulus Juga dan predikat Sangat Lega",
    about:
      "Predikatnya bebas mau diisi apa. Baris bawahnya bisa buat nama, jurusan, atau jumlah revisi. Biar topinya nggak kepotong, mundurin HP sedikit sebelum mulai foto.",
    examples: [
      { title: "LULUS JUGA", honors: "CUMLAUDE", name: "Dinda Ayu, S.Psi." },
      { title: "AKHIRNYA", honors: "LULUS DI SEMESTER 13", name: "Teknik Mesin" },
      { title: "SAH, SARJANA", honors: "BANGGA SEKALI", name: "Anak pertama Ibu" },
    ],
    guide: { href: "/photobooth-wisuda", name: "Ide foto buat wisuda" },
  },
  kaleng: {
    alt: "Strip foto model kaleng kerupuk biru dengan tiga jendela bulat",
    about:
      "Mereknya bisa diganti nama geng atau nama temen kamu, rasanya juga. Jendelanya bulat, jadi lebih enak difoto dari dekat. Coba warna lain kalau kaleng di warung langganan kamu bukan biru.",
    examples: [
      { brand: "RENGGINANG", flavor: "rasa kangen rumah", content: "Isi: sekeluarga" },
      { brand: "KOS PUTRI", flavor: "rasa mi instan", content: "Isi: 3 orang, 1 kipas" },
      { brand: "SEPUPU", flavor: "rasa ribut", content: "Isi: kumpul setahun sekali" },
    ],
  },
  ultah: {
    alt: "Strip foto ulang tahun warna pink dengan bendera warna-warni",
    about:
      "Ganti nama dan umurnya, terus baris paling bawah bisa diisi ucapan pendek. Ada pose tiup lilin sama kena krim. Kuenya udah digambar, jadi nggak ada kue beneran juga bisa.",
    examples: [
      { name: "NADIA", age: "Umur: 17 lagi", wish: "Semoga skripsinya beres" },
      { name: "BAPAK", age: "Umur: 50, masih kuat", wish: "Sehat terus ya, Pak" },
      { name: "ADEK", age: "Umur: 5 tahun", wish: "Kadonya dibuka bareng" },
    ],
    guide: { href: "/photobooth-ulang-tahun", name: "Ide foto buat ulang tahun" },
  },
  mudik: {
    alt: "Strip foto model karcis mudik dari Jakarta ke Rumah Ibu",
    about:
      "Kota asal, tujuan, kelas, sampai barang bawaannya bisa ditulis sendiri. Enak dipakai sambil nunggu di stasiun, terminal, atau rest area. Buat yang mudiknya naik motor, tinggal ganti kelasnya.",
    examples: [
      { from: "Bekasi", to: "Wonogiri", class: "Motor, gantian nyetir", luggage: "Ransel sama oleh-oleh" },
      { from: "Kosan", to: "Rumah", class: "Duduk, dapat jendela", luggage: "Cucian seminggu" },
      { from: "Surabaya", to: "Malang", class: "Nebeng mobil Om", luggage: "2 galon kosong" },
    ],
  },
  konser: {
    alt: "Strip foto model tiket konser warna ungu dengan tulisan Baris Depan",
    about:
      "Judul, kategori, dan kursinya bisa disamain sama tiket kamu. Posenya urut dari yang ngantuk di antrean sampai nyanyi tapi lupa liriknya. Nonton konser dari laptop bareng temen juga boleh.",
    examples: [
      { title: "TRIBUN ATAS", category: "YANG PENTING MASUK", seat: "JAUH, TAPI ADA" },
      { title: "KONSER DI RUMAH", category: "LAYAR LAPTOP", seat: "KASUR" },
      { title: "FESTIVAL", category: "DATANG DARI PAGI", seat: "NEMPEL PAGAR" },
    ],
  },
  koran: {
    alt: "Foto bareng jadi berita utama di halaman depan koran",
    about:
      "Nama koran dan judul beritanya bisa kamu tulis sendiri. Paling lucu kalau judulnya soal kejadian kecil yang dibesar-besarin. Foto yang jadi berita utama itu foto pertama, dua sisanya masuk di bawah.",
    examples: [
      { name: "KABAR KOSAN", title1: "AKHIRNYA TERUNGKAP", title2: "SIAPA YANG MAKAN MI" },
      { name: "SUARA KAMPUS", title1: "SETELAH 14 REVISI", title2: "DINDA LULUS JUGA" },
      { name: "POS RT 05", title1: "WARGA KAGET, RONDA", title2: "DIHADIRI LENGKAP" },
    ],
  },
  rapor: {
    alt: "Empat foto di rapor persahabatan lengkap dengan nilai tiap pelajaran",
    about:
      "Tulis nama pelajarannya, kasih titik dua, baru nilainya. Nilai di bawah 50 otomatis jadi merah. Catatan wali kelasnya bisa kamu isi pesan buat temen sendiri.",
    examples: [
      {
        title: "RAPOR ANAK KOS",
        subject1: "Masak nasi: 90",
        subject2: "Cuci piring: 20",
        subject3: "Bayar kos: 75",
        subject4: "Bangun pagi: 10",
        note: "Kipas anginnya dimatiin ya.",
      },
      {
        title: "RAPOR KANTOR",
        subject1: "Ikut meeting: 88",
        subject2: "Kamera nyala: 15",
        subject3: "Balas chat: 45",
        subject4: "Pulang tepat waktu: 100",
        note: "Naik gajinya dipikirin dulu.",
      },
      {
        title: "RAPOR PACARAN",
        subject1: "Perhatian: 95",
        subject2: "Balas chat: 52",
        subject3: "Milih tempat makan: 8",
        subject4: "Foto bareng: 100",
        note: "Tolong dipertahankan.",
      },
    ],
  },
  ktp: {
    alt: "Kartu pertemanan model KTP isi satu foto bareng dan data gengnya",
    about:
      "Fotonya cuma satu, jadi ajak semua masuk dalam sekali jepret. Ukurannya sama kayak KTP, tinggal dicetak, dilaminating, terus disimpan di dompet. Ini kartu buat lucu-lucuan aja ya, nggak berlaku buat identitas.",
    examples: [
      {
        crew: "GENG PARKIRAN BELAKANG",
        since: "OSPEK, 12-09-2022",
        joker: "AB",
        job: "TITIP ABSEN",
        citizenship: "WARGA KANTIN",
      },
      {
        crew: "SEPUPU PIHAK IBU",
        since: "DARI LAHIR",
        joker: "O",
        job: "REBUTAN REMOTE",
        citizenship: "RUMAH NENEK",
      },
      {
        crew: "DIVISI LEMBUR",
        since: "HARI PERTAMA KERJA",
        job: "REVISI",
        validUntil: "SAMPAI RESIGN",
      },
    ],
  },
  pasfoto: {
    alt: "Lembar pas foto latar merah ukuran 4×6, 3×4, dan 2×3",
    about:
      "Satu lembar 4R isinya beberapa ukuran sekaligus, kayak hasil dari studio foto. Seru buat foto gaya bebas terus ditaruh di dompet temen. Kalau mau dipakai buat dokumen resmi, cek dulu aturan foto dari instansinya.",
    examples: [
      { bottom: "buat dompet Ayah" },
      { bottom: "pas foto, tapi gaya bebas" },
      { bottom: "jangan ditempel di ijazah" },
    ],
  },
  imlek: {
    alt: "Strip foto Imlek warna merah emas dengan dua lampion",
    about:
      "Ucapan, tahun, dan tulisan bawahnya bisa diganti. Imlek 2027 jatuh tanggal 6 Februari dan masuk tahun Kambing. Paling enak difoto pas semuanya udah duduk di meja makan.",
    examples: [
      { title: "Xin Nian Kuai Le", year: "Tahun Kambing 2027", bottom: "Keluarga Tan, Semarang" },
      { title: "Gong Xi Fa Cai", year: "Sincia di rumah Popo", bottom: "Kue keranjangnya habis" },
      { title: "Selamat Imlek", year: "Tahun Baru Imlek 2578", bottom: "Yang jomblo dapat angpao" },
    ],
  },
  hajatan: {
    alt: "Strip foto nikahan Rani & Dimas dengan hiasan janur kuning",
    about:
      "Nama, tempat, dan tanggalnya bisa diganti, terus warnanya disamain sama dekorasi. Selain nikahan, cocok juga buat lamaran, khitanan, atau syukuran. Kalau tamunya banyak, pakai Hajatan biar semua foto kumpul di satu album.",
    examples: [
      { name: "Lamaran Sinta", time: "Semarang, 6 Februari 2027" },
      { name: "Khitanan Arka", time: "Sidoarjo, 20 Juni 2027" },
      { name: "Syukuran Rumah Baru", time: "Depok, 14 Maret 2027" },
    ],
    guide: { href: "/photobooth-nikahan", name: "Cara pasang photobooth di nikahan" },
  },
  merdeka: {
    alt: "Strip foto 17 Agustus warna merah putih dengan tulisan Dirgahayu",
    about:
      "Judul dan tulisan juaranya bisa diganti sesuai lomba di kampung atau kantor. Buat acara satu RT, bikin Hajatan terus tempel QR-nya di dekat panggung. Nanti foto semua warga masuk ke satu album.",
    examples: [
      { title: "JUARA", winner: "Balap karung antar-RT" },
      { title: "PANITIA", winner: "Belum tidur dari kemarin" },
      { title: "MERDEKA", winner: "Libur, tapi ikut upacara" },
    ],
  },
};

export const frameNote = (id: FrameId) => NOTES[id as keyof typeof NOTES];
