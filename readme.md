# Dashboard Monitoring Aset IT

## Deskripsi Proyek

Dashboard Monitoring Aset IT merupakan aplikasi berbasis web yang digunakan untuk memantau dan mengelola aset teknologi informasi dalam suatu organisasi. Sistem ini menyediakan fitur pengelolaan data aset, monitoring status operasional, pencatatan maintenance, serta visualisasi data melalui dashboard yang interaktif.

Aplikasi dikembangkan menggunakan HTML, CSS, dan JavaScript (Vanilla JS) dengan komunikasi data melalui REST API sehingga proses pengelolaan aset dapat dilakukan secara efisien dan terpusat.

---

## Tujuan Sistem

* Memudahkan pengelolaan data aset IT.
* Memantau kondisi dan status aset secara real-time.
* Mencatat riwayat maintenance aset.
* Menyediakan dashboard informatif untuk pengambilan keputusan.
* Mengurangi pencatatan aset secara manual.

---

## Fitur Utama

### 1. Dashboard Monitoring

Menampilkan ringkasan informasi aset seperti:

* Total aset
* Aset aktif
* Aset dalam maintenance
* Aset tidak aktif

### 2. Manajemen Data Aset

Pengguna dapat:

* Menambahkan aset baru
* Melihat daftar aset
* Mengubah data aset
* Menghapus aset

Data yang dikelola meliputi:

* Nama aset
* Kategori aset
* Harga aset
* Status operasional

### 3. Monitoring Penempatan Aset

Mencatat lokasi penempatan setiap aset sehingga memudahkan proses pelacakan.

### 4. Riwayat Maintenance

Menyimpan informasi maintenance aset seperti:

* Tanggal maintenance
* Deskripsi perbaikan
* Status maintenance

### 5. Integrasi REST API

Aplikasi menggunakan Fetch API untuk mengambil dan mengirim data secara dinamis tanpa perlu memuat ulang halaman.

---

## Teknologi yang Digunakan

### Frontend

* HTML
* CSS
* JavaScript (Vanilla JS)

### API

* REST API

### Database

* MySQL

### Tools

* Visual Studio Code
* Postman
* XAMPP

---

## Struktur Database

### Users

Menyimpan data pengguna sistem.

| Field    | Tipe Data |
| -------- | --------- |
| id       | INT       |
| name     | VARCHAR   |
| email    | VARCHAR   |
| password | TEXT      |

### User Roles

Menyimpan data role pengguna.

| Field    | Tipe Data |
| -------- | --------- |
| user_id  | INT       |
| role_id  | VARCHAR   |

### Assets

Menyimpan data aset IT.

| Field              | Tipe Data |
| ------------------ | --------- |
| id                 | INT       |
| nama_aset          | VARCHAR   |
| kategori_id        | VARCHAR   |
| harga              | INT       |
| status_operasional | VARCHAR   |

### Kategori

Menyimpan data kategori assets.

| Field              | Tipe Data |
| ------------------ | --------- |
| id                 | INT       |
| nama_kategori      | VARCHAR   |
| deskripsi          | VARCHAR   |

### Placements

Menyimpan lokasi penempatan aset.

| Field      | Tipe Data |
| --------   | --------- |
| id         | INT       |
| asset_id   | INT       |
| lokasi     | VARCHAR   |
| tanggal    | DATE      |
| keterangan | VARCHAR   |

### Maintenance

Menyimpan riwayat maintenance aset.

| Field     | Tipe Data |
| --------- | --------- |
| id        | INT       |
| asset_id  | INT       |
| tanggal   | DATE      |
| biaya     | VARCHAR   |
| deskripsi | TEXT      |
| status    | VARCHAR   |
| gambar    | VARCHAR   |

---

## Cara Kerja Sistem

1. Pengguna membuka aplikasi melalui browser.
2. JavaScript melakukan request ke REST API menggunakan Fetch API.
3. API mengirimkan data aset dalam format JSON.
4. Data ditampilkan secara dinamis pada dashboard.
5. Pengguna dapat melakukan operasi tambah, ubah, hapus, dan monitoring aset.
6. Setiap perubahan data akan tersimpan pada database melalui API.

---

## Cara Menjalankan Proyek

1. Clone atau download project.
2. Pastikan REST API dan database telah berjalan.
3. Konfigurasi endpoint API pada file JavaScript.
4. Jalankan aplikasi menggunakan Live Server atau web server lokal.
5. Buka aplikasi melalui browser.

Contoh:

```bash
http://localhost:5500
```

atau

```bash
http://127.0.0.1:5500
```

---

## Hasil Implementasi

Dashboard Monitoring Aset IT berhasil menyediakan sistem monitoring aset yang responsif dan mudah digunakan. Dengan memanfaatkan Vanilla JavaScript dan REST API, aplikasi mampu menampilkan data secara dinamis serta mendukung proses pengelolaan aset yang lebih efektif dibandingkan metode manual.

---

## Pengembang

Proyek ini dibuat sebagai implementasi sistem informasi monitoring aset IT berbasis web menggunakan HTML, CSS, JavaScript, REST API, dan MySQL.
