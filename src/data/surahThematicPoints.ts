export interface SurahThematicPoint {
  ayahNumber: number;
  ayahEnd?: number;
  title: string;
  description: string;
}

export const SURAH_THEMATIC_POINTS: Record<number, SurahThematicPoint[]> = {
  // 1. Al-Fatihah
  1: [
    { ayahNumber: 1, title: 'Basmalah', description: 'Memulai segala urusan dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.' },
    { ayahNumber: 5, title: 'Iyyaka Na\'budu wa Iyyaka Nasta\'in', description: 'Puncak tauhid ibadah dan permohonan pertolongan hanya kepada Allah.' },
    { ayahNumber: 6, ayahEnd: 7, title: 'Ihdinash Shirathal Mustaqim', description: 'Permohonan petunjuk jalan yang lurus jalan orang-orang yang diberi nikmat.' },
  ],

  // 2. Al-Baqarah
  2: [
    { ayahNumber: 1, ayahEnd: 5, title: 'Karakter Orang Bertaqwa', description: 'Beriman pada hal ghaib, mendirikan sholat, berinfak, dan yakin hari akhir.' },
    { ayahNumber: 30, ayahEnd: 34, title: 'Penciptaan Nabi Adam AS', description: 'Penetapan manusia sebagai khalifah pemakmur bumi.' },
    { ayahNumber: 153, ayahEnd: 157, title: 'Sabar & Sholat Penolong', description: 'Pertolongan Allah bersama orang sabar dan keutamaan menghadapi cobaan.' },
    { ayahNumber: 183, ayahEnd: 185, title: 'Kewajiban Puasa Ramadhan', description: 'Pensyariatan puasa untuk taqwa, rukhshah kemudahan, dan turunnya Al-Qur\'an.' },
    { ayahNumber: 186, title: 'Pengabulan Doa', description: 'Allah sangat dekat dan mengabulkan doa hamba yang memohon kepada-Nya.' },
    { ayahNumber: 216, title: 'Hikmah di Balik Takdir', description: 'Boleh jadi kamu membenci sesuatu padahal ia amat baik bagimu.' },
    { ayahNumber: 255, title: 'Ayat Kursi (Kekuasaan Allah)', description: 'Ayat teragung tentang keabadian, ilmu, dan perlindungan Allah atas semesta.' },
    { ayahNumber: 256, title: 'Laa Ikraaha fid-Deen', description: 'Tidak ada paksaan dalam memeluk agama Islam; telah jelas jalan yang benar.' },
    { ayahNumber: 261, ayahEnd: 267, title: 'Pahala & Adab Sedekah', description: 'Perumpamaan satu benih tumbuh 700 kali lipat dan menjaga keikhlasan.' },
    { ayahNumber: 275, ayahEnd: 280, title: 'Larangan Riba', description: 'Pemberantasan riba dan anjuran kemudahan bagi yang berutang.' },
    { ayahNumber: 282, title: 'Ayat Muamalah (Transaksi)', description: 'Ayat terpanjang dalam Al-Qur\'an tentang pencatatan dan saksi utang piutang.' },
    { ayahNumber: 284, ayahEnd: 286, title: 'Doa Akhir Al-Baqarah', description: 'Rabbana la tu\'akhidzna in nasiina... perlindungan dan ampunan agung.' },
  ],

  // 3. Ali 'Imran
  3: [
    { ayahNumber: 18, title: 'Persaksian Keesaan Allah', description: 'Allah, malaikat, dan orang berilmu bersaksi atas keadilan Allah.' },
    { ayahNumber: 31, title: 'Bukti Cinta kepada Allah', description: 'Jika kamu mencintai Allah, ikutilah Rasulullah maka Allah mencintaimu.' },
    { ayahNumber: 102, ayahEnd: 104, title: 'Bertaqwa & Berpegang Teguh', description: 'Larangan bercerai-berai dan kewajiban amar ma\'ruf nahi munkar.' },
    { ayahNumber: 110, title: 'Khaira Ummah (Umat Terbaik)', description: 'Umat Islam sebagai panutan penebar manfaat bagi seluruh umat manusia.' },
    { ayahNumber: 133, ayahEnd: 136, title: 'Karakter Muttaqin & Pemaaf', description: 'Bersegera meraih ampunan: infak lapang/sempit, menahan amarah, dan memaafkan.' },
    { ayahNumber: 144, title: 'Keteguhan Tauhid', description: 'Muhammad SAW hanyalah seorang Rasul; jangan goyah dalam beriman.' },
    { ayahNumber: 159, title: 'Sikap Lemah Lembut & Musyawarah', description: 'Pentingnya kelemahlembutan hati dan bertawakal kepada Allah.' },
    { ayahNumber: 190, ayahEnd: 191, title: 'Ulil Albab (Tadabbur Alam)', description: 'Mengingat Allah saat berdiri, duduk, berbaring dan merenungi ciptaan langit/bumi.' },
  ],

  // 4. An-Nisa'
  4: [
    { ayahNumber: 1, title: 'Penciptaan Manusia & Silaturahim', description: 'Bertaqwa kepada Allah dan memelihara hubungan kekeluargaan.' },
    { ayahNumber: 29, ayahEnd: 30, title: 'Larangan Memakan Harta Batil', description: 'Berdagang atas dasar saling rela dan larangan merugikan orang lain.' },
    { ayahNumber: 58, ayahEnd: 59, title: 'Amanah & Taat Pemimpin', description: 'Menegakkan amanah, hukum yang adil, serta taat Allah, Rasul, dan Ulil Amri.' },
    { ayahNumber: 135, title: 'Keadilan yang Kokoh', description: 'Jadilah penegak keadilan karena Allah walau merugikan diri sendiri atau keluarga.' },
  ],

  // 5. Al-Ma'idah
  5: [
    { ayahNumber: 2, title: 'Tolong Menolong dalam Kebaikan', description: 'Tolong-menolonglah dalam kebajikan dan taqwa, jangan dalam dosa.' },
    { ayahNumber: 3, title: 'Kesempurnaan Islam', description: 'Al-Yauma akmaltu lakum diinakum wa atmamtu alaikum ni\'matii.' },
    { ayahNumber: 6, title: 'Syariat Wudhu & Bersuci', description: 'Panduan lengkap wudhu, mandi junub, dan tayamum untuk mendirikan sholat.' },
    { ayahNumber: 32, title: 'Nilai Kehidupan Manusia', description: 'Menyelamatkan satu nyawa manusia seolah menyelamatkan seluruh umat manusia.' },
    { ayahNumber: 90, ayahEnd: 91, title: 'Pengharaman Khamr & Judi', description: 'Menjauhi minuman keras, judi, dan mengundi nasib demi persatuan dan dzikir.' },
  ],

  // 9. At-Taubah
  9: [
    { ayahNumber: 20, title: 'Derajat Orang Beriman', description: 'Tingginya kedudukan orang yang beriman, berhijrah, dan berjuang di jalan Allah.' },
    { ayahNumber: 40, title: 'La Tahzan Innallaha Ma\'ana', description: 'Pertolongan Allah kepada Rasulullah SAW dan Abu Bakar di dalam Gua Tsur.' },
    { ayahNumber: 60, title: '8 Asnaf Penerima Zakat', description: 'Fakir, miskin, amil, muallaf, riqab, gharim, fisabilillah, dan ibnu sabil.' },
    { ayahNumber: 71, title: 'Persaudaraan Mukmin Sejati', description: 'Orang mukmin laki-laki dan perempuan saling melindungi dan menolong.' },
    { ayahNumber: 103, title: 'Zakat Pensuci Jiwa', description: 'Ambillah zakat dari harta mereka guna membersihkan dan menyucikan mereka.' },
    { ayahNumber: 105, title: 'Perintah Bekerja & Beramal', description: 'Bekerjalah kamu, maka Allah, Rasul-Nya, dan orang mukmin akan melihat amalmu.' },
    { ayahNumber: 119, title: 'Bersama Orang-orang yang Benar', description: 'Wahai orang beriman, bertaqwalah kepada Allah dan bersamalah dengan orang jujur.' },
    { ayahNumber: 128, ayahEnd: 129, title: 'Kasih Sayang Rasulullah & Hasbiyallah', description: 'Rasul yang berat merasakan penderitaan umatnya, serta doa Hasbiyallahu la ilaha illa Huwa.' },
  ],

  // 17. Al-Isra'
  17: [
    { ayahNumber: 1, title: 'Peristiwa Isra\' Mi\'raj', description: 'Maha Suci Allah yang memperjalankan hamba-Nya dari Masjidil Haram ke Masjidil Aqsha.' },
    { ayahNumber: 23, ayahEnd: 24, title: 'Berbakti kepada Orang Tua', description: 'Larangan berkata "ah", merendahkan sayap kasih sayang, dan mendoakan keduanya.' },
    { ayahNumber: 32, title: 'Larangan Mendekati Zina', description: 'Menjaga diri dan kehormatan dari perbuatan keji yang merusak tatanan sosial.' },
    { ayahNumber: 78, ayahEnd: 79, title: 'Sholat 5 Waktu & Tahajjud', description: 'Mendirikan sholat dari tergelincir matahari hingga malam, serta tahajjud maqaman mahmuda.' },
    { ayahNumber: 82, title: 'Al-Qur\'an Penyembuh (Syifa\')', description: 'Al-Qur\'an diturunkan sebagai penawar penyakit hati dan rahmat bagi orang beriman.' },
  ],

  // 18. Al-Kahf
  18: [
    { ayahNumber: 1, ayahEnd: 10, title: '10 Ayat Pertama Al-Kahf', description: 'Doa perlindungan Ashabul Kahf dan penjagaan dari fitnah Dajjal.' },
    { ayahNumber: 23, ayahEnd: 24, title: 'Mengucapkan Insya Allah', description: 'Jangan berkata akan melakukan sesuatu besok pagi tanpa menyebut Insya Allah.' },
    { ayahNumber: 28, title: 'Istiqamah Bersama Orang Saleh', description: 'Bersabarlah bersama orang yang menyeru Rabb mereka di pagi dan petang hari.' },
    { ayahNumber: 46, title: 'Harta & Anak vs Amal Kekal', description: 'Harta dan anak adalah perhiasan duniawi, tetapi amal saleh pahalanya kekal.' },
    { ayahNumber: 60, ayahEnd: 82, title: 'Kisah Nabi Musa & Khidir', description: 'Pelajaran ketetapan takdir, kesabaran, dan hikmah yang tak kasat mata.' },
    { ayahNumber: 107, ayahEnd: 110, title: 'Surga Firdaus & Ikhlas', description: 'Balasan surga Firdaus dan seruan beramal saleh tanpa menyekutukan Allah.' },
  ],

  // 24. An-Nur
  24: [
    { ayahNumber: 30, ayahEnd: 31, title: 'Menjaga Pandangan & Aurat', description: 'Perintah ghadhdhul bashar dan menjaga kesucian diri bagi mukmin dan mukminah.' },
    { ayahNumber: 35, title: 'Ayat Cahaya (Nurullah)', description: 'Perumpamaan cahaya petunjuk Allah di langit dan bumi laksana misykat.' },
  ],

  // 36. Yasin
  36: [
    { ayahNumber: 1, ayahEnd: 12, title: 'Peringatan Risalah Kenabian', description: 'Al-Qur\'an penuh hikmah dan peringatan bagi orang yang hidup hatinya.' },
    { ayahNumber: 33, ayahEnd: 40, title: 'Tanda Kebesaran Alam Semesta', description: 'Bumi subur berbuah, malam berganti siang, serta matahari dan bulan di garis edarnya.' },
    { ayahNumber: 58, title: 'Salam Kasih Penghuni Surga', description: 'Salaamun qaulam mir-rabbin rahiim - Salam kedamaian dari Tuhan Maha Penyayang.' },
    { ayahNumber: 65, title: 'Kesaksian Tangan & Kaki', description: 'Pada hari itu mulut dikunci, tangan berbicara dan kaki bersaksi atas segala perbuatan.' },
    { ayahNumber: 82, ayahEnd: 83, title: 'Kun Fa Yakuun', description: 'Sesungguhnya urusan-Nya apabila Dia menghendaki sesuatu hanyalah berkata: "Jadilah!", maka jadilah ia.' },
  ],

  // 55. Ar-Rahman
  55: [
    { ayahNumber: 1, ayahEnd: 4, title: 'Ar-Rahman Pengajar Al-Qur\'an', description: 'Rahmat Allah yang mengajarkan Al-Qur\'an, menciptakan manusia, dan pandai berbicara.' },
    { ayahNumber: 13, title: 'Nikmat yang Mana yang Didustakan?', description: 'Fabi-ayyi aalaa-i Rabbikumaa tukadzdzibaan.' },
    { ayahNumber: 19, ayahEnd: 20, title: 'Pertemuan Dua Lautan', description: 'Dua lautan mengalir berdampingan tanpa saling melampaui batas berkat tabir Allah.' },
  ],

  // 56. Al-Waqi'ah
  56: [
    { ayahNumber: 1, ayahEnd: 10, title: 'Kedahsyatan Hari Kiamat', description: 'Hari kiamat pasti terjadi dan manusia terbagi menjadi 3 golongan.' },
    { ayahNumber: 11, ayahEnd: 26, title: 'As-Sabiqun (Golongan Pelopor)', description: 'Orang-orang yang terdahulu dalam kebaikan dan dekat dengan Allah di surga.' },
    { ayahNumber: 27, ayahEnd: 40, title: 'Ash-habul Yamin (Golongan Kanan)', description: 'Pohon bidara tanpa duri, naungan terbentang, dan buah-buahan melimpah ruah.' },
  ],

  // 67. Al-Mulk
  67: [
    { ayahNumber: 1, ayahEnd: 2, title: 'Tujuan Hidup & Mati', description: 'Menciptakan mati dan hidup untuk menguji siapa yang terbaik amalnya (ahsanu \'amala).' },
    { ayahNumber: 3, ayahEnd: 4, title: 'Kesempurnaan Langit', description: 'Pandanglah langit berulang-ulang, tidak ada cacat atau ketidakseimbangan sedikit pun.' },
    { ayahNumber: 12, title: 'Khauf kepada Allah di Kala Sunyi', description: 'Mereka yang takut kepada Rabbnya dalam kesendirian berhak atas ampunan dan pahala besar.' },
    { ayahNumber: 15, title: 'Menjelajah Menjemput Rezeki', description: 'Berjalanlah di segala penjuru bumi dan makanlah sebagian dari rezeki-Nya.' },
    { ayahNumber: 30, title: 'Nikmat Air yang Mengalir', description: 'Katakanlah: jika airmu surut ke dalam tanah, siapakah yang dapat mendatangkan air mengalir bagimu?' },
  ],
};
