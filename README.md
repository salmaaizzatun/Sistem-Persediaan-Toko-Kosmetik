# GlowStock — Sistem Persediaan Toko Kosmetik

<div align="center">

# Salma Izzatun Nisa Rahmawati

</div>

## Identitas Mahasiswa

- **Nama**: SALMA IZZATUN NISA RAHMAWATI
- **NIM**: 12030124120044
- **Mata Kuliah / Kelas**: Pengkodean dan Pemrograman / D
- **Dosen Pengampu**: Dr. Totok Dewayanto, S.E., M.Si., Akt., CA
- **Program Studi**: S1 Akuntansi
- **Fakultas**: Ekonomika dan Bisnis
- **Universitas**: Universitas Diponegoro

> 💄 **Kelola produk, stok, pemasok, dan transaksi toko kosmetik dalam satu aplikasi.** GlowStock membantu pemilik toko memantau persediaan, mencatat barang masuk dan keluar, serta melihat ringkasan nilai stok dengan lebih praktis.

## 📌 Tentang Proyek

GlowStock merupakan **Sistem Informasi Akuntansi (SIA)** untuk toko kosmetik yang mengintegrasikan pengelolaan persediaan dengan pencatatan transaksi pembelian dan penjualan. Selain memantau stok, aplikasi mencatat transaksi masuk (`MASUK`), transaksi keluar (`KELUAR`), dan retur, kemudian menyajikan siklus laporan keuangan berupa laporan laba rugi. Informasi tersebut membantu pemilik toko memantau nilai transaksi dan mengambil keputusan operasional secara lebih terukur.

## 🚀 Demo Sistem

Klik di sini untuk membuka sistem: [Salma Izzatun - Sistem Persediaan Toko Kosmetik](https://salmaaizzatun.github.io/Sistem-Persediaan-Toko-Kosmetik/)

## 🗺️ ERD Database

Skema Supabase GlowStock mencakup data pemasok, produk, transaksi, serta retur. `detail_transaksi` menghubungkan transaksi dengan produk yang dicatat di dalamnya; retur supplier menyimpan header dan rincian secara terpisah.

```mermaid
erDiagram
	SUPPLIER {
		bigint supplier_id PK
		varchar nama_supplier
		varchar no_telepon
		text alamat
		timestamptz created_at
	}

	PRODUK {
		bigint produk_id PK
		varchar kode_produk UK
		varchar nama_produk
		varchar kategori
		numeric harga_beli
		numeric harga_jual
		integer stok
		integer stok_minimum
		varchar satuan
		date tanggal_kadaluarsa "opsional"
		timestamptz created_at
	}

	TRANSAKSI {
		bigint transaksi_id PK
		varchar nomor_transaksi UK
		date tanggal
		varchar tipe_transaksi
		bigint supplier_id FK
		text keterangan
		numeric total
		varchar nama_pelanggan
		varchar no_telepon_pelanggan
		varchar metode_pembayaran
		numeric jumlah_bayar
		numeric kembalian
		timestamptz created_at
	}

	DETAIL_TRANSAKSI {
		bigint detail_id PK
		bigint transaksi_id FK
		bigint produk_id FK
		integer jumlah
		numeric harga
		numeric subtotal
	}

	RETUR_SUPPLIER {
		bigint retur_supplier_id PK
		bigint transaksi_id FK
		date tanggal
		text keterangan
		numeric total_retur
	}

	DETAIL_RETUR_SUPPLIER {
		bigint retur_supplier_id FK
		bigint produk_id FK
		integer jumlah
		numeric harga
	}

	SUPPLIER o|--o{ TRANSAKSI : "terkait"
	TRANSAKSI ||--o{ DETAIL_TRANSAKSI : "memiliki"
	PRODUK ||--o{ DETAIL_TRANSAKSI : "dicatat pada"
	TRANSAKSI ||--o{ RETUR_SUPPLIER : "menjadi nota asal"
	RETUR_SUPPLIER ||--|{ DETAIL_RETUR_SUPPLIER : "memiliki rincian"
	PRODUK ||--o{ DETAIL_RETUR_SUPPLIER : "diretur"
```

**Relasi singkat:** satu pemasok dapat terkait dengan banyak transaksi, sementara transaksi boleh tidak memiliki pemasok. Setiap detail transaksi wajib menunjuk satu transaksi dan satu produk. Retur supplier selalu merujuk ke transaksi masuk asli dan memiliki rincian produk yang diretur.

## 🧾 Tabel Database

- **`supplier`** — nama, kontak, dan alamat pemasok.
- **`produk`** — kode, nama, kategori, harga beli/jual, jumlah stok, stok minimum, satuan, dan tanggal kadaluarsa opsional.
- **`transaksi`** — nomor, tanggal, tipe (`MASUK` atau `KELUAR`), pemasok opsional, nama dan telepon pelanggan, metode pembayaran, jumlah bayar, kembalian, keterangan, dan total transaksi.
- **`detail_transaksi`** — daftar produk per transaksi, termasuk jumlah dan harga saat transaksi. `subtotal` dihitung otomatis dari jumlah × harga.
- **`retur_supplier`** — header retur yang terkait dengan transaksi `MASUK` asli, termasuk tanggal, keterangan, dan total nominal retur.
- **`detail_retur_supplier`** — rincian produk yang diretur, jumlah, dan harga beli satuan dari nota asal.
- **`pengeluaran` (opsional/legacy)** — tersedia pada skrip database untuk pencatatan biaya terpisah. Laporan laba rugi otomatis saat ini menghitung pengeluaran dari transaksi `MASUK` dan tidak menggunakan tabel ini sebagai sumber perhitungan.

## ✨ Fitur Utama

- 🏠 **Dashboard persediaan** — ringkasan produk, total stok, nilai persediaan, dan jumlah transaksi.
- ⏳ **Peringatan kadaluarsa** — panel Dashboard menampilkan produk yang kadaluarsa dalam 60 hari atau sudah terlewati, diurutkan dari tanggal terdekat.
- 🌙 **Dark Mode** — ganti tema lewat tombol bulan/matahari di topbar. Pilihan disimpan di `localStorage` dengan key `glowstock_theme` dan diterapkan ke sidebar, kartu, tabel, modal, dan komponen lainnya.
- 📈 **Grafik dashboard dengan Chart.js** — grafik garis *Tren Stok* merangkum stok per kategori, sedangkan grafik doughnut menunjukkan jumlah produk per kategori.
- 💄 **Kelola produk** — simpan data produk, harga, kategori, satuan, tanggal kadaluarsa opsional, dan ambang stok minimum; setiap baris menyediakan tombol Edit dan Hapus.
- 📦 **Kelola pemasok** — catat informasi supplier yang bekerja sama dengan toko.
- 🔄 **Transaksi lengkap** — pilih transaksi ke supplier (`MASUK`) atau ke pelanggan (`KELUAR`). Penjualan mencatat nama dan telepon pelanggan. Metode pembayaran pelanggan mencakup Cash, QRIS, Transfer, dan E-Wallet; supplier mendukung Cash, Transfer Bank, QRIS, dan E-Wallet. Jumlah bayar supplier opsional, sedangkan kembalian penjualan dihitung otomatis.
- 🧾 **Cetak struk** — cetak setiap transaksi dengan layout thermal 80mm, lengkap dengan informasi pihak, produk, pembayaran, dan footer.
- ✏️ **Edit dan hapus transaksi** — perubahan transaksi memperbarui rincian dan stok; penghapusan membalik dampak transaksi ke stok.
- 🧩 **Tabel transaksi informatif** — kolom No, Nomor Transaksi, Tanggal, Tipe, Pihak, Metode, Status, Total, dan Aksi; aksi tersedia sebagai ikon Cetak, Edit, dan Hapus.
- 🚦 **Pantau stok menipis** — lihat produk yang perlu segera diperhatikan berdasarkan stok minimum.
- 📊 **Laporan persediaan** — tinjau transaksi dan nilai persediaan produk.
- 💹 **Laporan laba rugi otomatis** — pemasukan berasal dari transaksi `KELUAR`; HPP/pengeluaran pembelian dihitung dari transaksi `MASUK`; retur penjualan dikurangkan dari pemasukan. Laba kotor dihitung dari pemasukan bersih setelah retur dikurangi pengeluaran pembelian.
- 🗓️ **Filter periode laporan** — pilih Bulan Ini, Bulan Lalu, Triwulan, Tahun, Bulan/Tahun Spesifik, atau Custom Range.
- 📈 **Grafik pendapatan vs pengeluaran** — grafik Chart.js mengikuti periode laporan yang dipilih dan merangkum transaksi per hari atau per bulan.
- 🖨️ **Cetak Laporan PDF Profesional** — laporan siap cetak dengan layout formal A4, font Times New Roman, rincian pelanggan/supplier dan retur, serta ringkasan pemasukan bersih, pengeluaran, dan laba kotor.
- ↩️ **Kasir Retur** — tersedia dalam tab Retur Pelanggan dan Retur Supplier. Retur pelanggan dibatasi maksimal 1 hari dari transaksi; retur supplier dibatasi maksimal 2 hari dan harus berdasarkan nota transaksi `MASUK` asli. Total retur supplier dihitung dari jumlah retur × harga beli pada nota.
- 🛡️ **Validasi stok** — transaksi barang keluar ditolak jika jumlah yang diminta melebihi stok tersedia.
- ✨ **Animasi antarmuka** — efek fade/slide, hover, dan ikon produk yang mengambang di hero.

## 🔁 Alur Transaksi

```mermaid
flowchart TD
	A[Mulai transaksi] --> B{Pilih kategori}
	B -- MASUK --> C[Pilih supplier dan metode pembayaran]
	B -- KELUAR --> D[Isi nama/telepon pelanggan dan pembayaran]
	C --> E[Tambahkan produk, jumlah, dan harga]
	D --> E
	E --> F{Input valid dan ada item?}
	F -- Tidak --> G[Tampilkan kesalahan]
	G --> E
	F -- Ya --> H{Kategori transaksi}
	H -- MASUK --> I[Tambahkan jumlah ke stok]
	H -- KELUAR --> J{Stok mencukupi?}
	J -- Tidak --> K[Tolak transaksi]
	K --> E
	J -- Ya --> L[Kurangi jumlah dari stok]
	I --> M[Simpan header dan detail via proses_transaksi]
	L --> M
	M --> N[Hitung subtotal, total, dan kembalian]
	N --> O[Tampilkan di tabel transaksi]
	O --> P{Pilih aksi}
	P -- Cetak --> Q[Cetak struk thermal 80mm]
	P -- Edit --> R[Perbarui transaksi dan sesuaikan stok]
	P -- Hapus --> S[Rollback stok dan hapus transaksi]
```

Pembuatan transaksi dilakukan oleh fungsi database `proses_transaksi`; validasi, detail, total, dan perubahan stok untuk proses ini ditangani dalam satu pemanggilan database. Edit dan hapus dilakukan dari frontend dengan menyesuaikan kembali stok berdasarkan rincian lama dan baru.

## 🚀 Cara Menjalankan

1. Buat project di [Supabase](https://supabase.com/) dan buka **SQL Editor**.
2. Jalankan seluruh isi [`database/database.sql`](database/database.sql) untuk membuat tabel, view, fungsi transaksi, indeks, dan kebijakan demo.
3. Jika fungsi transaksi perlu dipasang ulang, jalankan [`database/rpc_setup.sql`](database/rpc_setup.sql).
4. Periksa URL project dan publishable key pada [`backend/supabase.js`](backend/supabase.js), lalu sesuaikan dengan project Supabase Anda.
5. Pastikan skema Supabase mencakup kolom `produk.tanggal_kadaluarsa` serta tabel `retur_supplier` dan `detail_retur_supplier` beserta relasi yang dijelaskan di atas.
6. Buka [`frontend/index.html`](frontend/index.html) di browser. Aplikasi memerlukan koneksi internet untuk mengakses Supabase.

## 🧭 Panduan Penggunaan

- 🌙 **Ganti tema:** tekan tombol bulan/matahari di topbar. Tema pilihan tersimpan otomatis di browser.
- 📊 **Pantau Dashboard:** lihat grafik stok dan kategori, daftar stok menipis, transaksi terbaru, serta peringatan produk yang kadaluarsa dalam 60 hari atau sudah terlewati.
- 🛒 **Catat transaksi:** pilih kategori Supplier (`MASUK`) atau Pelanggan (`KELUAR`). Pilih metode pembayaran; pada transaksi pelanggan, isi nama pelanggan dan jumlah bayar untuk menghitung kembalian. Jumlah bayar supplier bersifat opsional.
- 🧾 **Kelola transaksi:** gunakan ikon cetak, edit, atau hapus pada kolom Aksi. Struk dicetak pada ukuran thermal 80mm; pilih ukuran kertas yang sesuai di dialog printer.
- 💹 **Lihat laba rugi:** buka halaman **Laporan**, pilih Bulan Ini, Bulan Lalu, Triwulan, Tahun, Bulan/Tahun Spesifik, atau **Custom** dengan tanggal mulai dan akhir, lalu tekan **Terapkan**. Pemasukan berasal dari transaksi `KELUAR`, HPP/pengeluaran pembelian dari transaksi `MASUK`, dan retur penjualan dalam rentang tersebut mengurangi pemasukan. Grafik pendapatan vs pengeluaran akan menyesuaikan periode yang diterapkan.
- 🖨️ **Cetak laba rugi:** tekan **Cetak Laporan** untuk membuka tampilan cetak sesuai periode terpilih. Hasilnya berupa PDF profesional yang siap diarsipkan, dengan rincian pelanggan atau supplier, retur, total, dan laba kotor. Pilih **Save as PDF** pada dialog cetak browser.
- ↩️ **Catat retur pelanggan:** buka menu **Retur > Retur Pelanggan**, pilih transaksi penjualan dan barang yang dikembalikan. Retur harus diproses maksimal 1 hari sejak transaksi.
- ↩️ **Catat retur supplier:** buka menu **Retur > Retur Supplier**, pilih nota pembelian (`MASUK`) yang berumur maksimal 2 hari, lalu isi jumlah retur untuk produk yang tersedia. Total nominal dihitung dari jumlah retur dikali harga beli pada nota dan stok produk berkurang setelah retur berhasil disimpan.

> 🔐 **Catatan keamanan:** SQL saat ini menggunakan kebijakan RLS demo yang mengizinkan akses luas tanpa login. Konfigurasi ini cocok untuk uji coba, bukan untuk data toko sungguhan. Sebelum penggunaan produksi, tambahkan autentikasi dan kebijakan RLS sesuai pengguna. Jangan pernah menaruh `service_role` key di frontend.

## 📁 Struktur Folder

```text
.
├── backend/
│   └── supabase.js          # Konfigurasi koneksi Supabase
├── database/
│   ├── database.sql         # Skema dan fungsi utama database
│   └── rpc_setup.sql        # Skrip pemasangan ulang fungsi transaksi
├── docs/
│   └── erd-skema-database-glowstock.md # Dokumentasi ERD dan kamus data
├── frontend/
│   ├── index.html           # Halaman aplikasi
│   ├── css/
│   │   └── style.css        # Tampilan aplikasi
│   └── js/
│       └── app.js           # Interaksi dan logika frontend
└── README.md
```

## 🧰 Teknologi

- **HTML5** — struktur halaman aplikasi.
- **CSS3** — layout responsif dan aturan `@media print` untuk tata letak laporan PDF.
- **JavaScript** — interaksi antarmuka dan komunikasi dengan database.
- **Chart.js** — grafik Dashboard dan grafik pendapatan vs pengeluaran pada laporan laba rugi.
- **localStorage** — menyimpan pilihan tema pengguna pada browser.
- **Supabase** — layanan API, koneksi client, dan Row Level Security.
- **PostgreSQL / PL/pgSQL** — penyimpanan relasional, view, serta fungsi pemrosesan transaksi.
- **Mermaid** — visualisasi ERD dan alur transaksi di dokumentasi.
