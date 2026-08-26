# Blog CMS

Ini project simple CMS untuk blog post. Ada 2 bagian:

- Homepage (publik) buat lihat & baca artikel yang sudah dipublish.
- Dashboard admin buat kelola user, post, dan kategori.

Karena backend dan frontend-nya dipisah, isinya ada 2 folder:

- backend/ REST API pakai Laravel
- frontend/ tampilan (homepage + dashboard) pakai Next.js

## Fitur

- Multi user, ada register & login (role Admin dan Author)
- CRUD post: judul, ringkasan, konten, gambar sampul, status (draft/published)
- CRUD kategori, satu post bisa punya banyak kategori
- Kelola user (khusus admin)
- Homepage: daftar post published, filter per kategori, halaman detail
- Author cuma bisa edit/hapus post miliknya sendiri, kalau admin bebas

## Teknologi yang dipakai

- Backend: Laravel 12, Laravel Sanctum (token auth), MySQL
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS

## Yang harus sudah ada di komputer

- PHP 8.2+ dan Composer
- Node.js 20+ (npm)
- MySQL (saya sendiri pakai Laragon di Windows, MySQL-nya sudah include)

## Cara menjalankan di lokal

Ada 2 folder yang harus dijalankan (backend dan frontend), jadi nanti pakai 2 terminal.

### 1. Backend (Laravel)

Masuk ke folder backend lalu install dependency:

```
cd backend
composer install
```

Copy file env dan bikin app key:

```
cp .env.example .env
php artisan key:generate
```

Cek bagian database di file .env, defaultnya sudah seperti ini:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=blog_cms
DB_USERNAME=root
DB_PASSWORD=
```

Kalau MySQL kamu pakai password, tinggal isi di DB_PASSWORD.

Pastikan MySQL sudah jalan (kalau pakai Laragon tinggal klik Start All). Lalu jalankan migrasi sekalian isi data contoh:

```
php artisan migrate --seed
```

Database blog_cms akan dibuat, tinggal jawab yes kalau ditanya dan dibuatin otomatis. Terakhir jalankan servernya:

```
php artisan serve
```

Backend jalan di http://localhost:8000

### 2. Frontend (Next.js)

Buka terminal baru, jangan tutup yang backend. Masuk ke folder frontend:

```
cd frontend
npm install
```

Copy env-nya:

```
cp .env.example .env.local
```

Isinya sudah mengarah ke http://localhost:8000/api, jadi biasanya tidak perlu diubah. Lalu jalankan:

```
npm run dev
```

Frontend jalan di http://localhost:3000. Buka di browser.

## Akun buat coba login

| Role | Email | Password |
|---|---|---|
| Admin | admin@blog.test | password |
| Author | author@blog.test | password |

Login lewat halaman http://localhost:3000/login, nanti masuk ke dashboard di /admin.

## Daftar endpoint API

Semua diawali /api. Yang butuh login harus kirim header Authorization: Bearer <token>.

| Method | Endpoint | Keterangan | Akses |
|---|---|---|---|
| POST | /register | Daftar user baru | Publik |
| POST | /login | Login, dapat token | Publik |
| POST | /logout | Logout | Login |
| GET | /me | Data user yang login | Login |
| GET | /posts | Daftar post (bisa filter status, category, q, page) | Publik (tamu cuma published) |
| GET | /posts/{slug} | Detail post | Publik |
| POST | /posts | Tambah post | Login |
| PATCH | /posts/{slug} | Edit post | Pemilik / Admin |
| DELETE | /posts/{slug} | Hapus post | Pemilik / Admin |
| GET | /categories | Daftar kategori | Publik |
| POST | /categories | Tambah kategori | Login |
| PATCH | /categories/{id} | Edit kategori | Login |
| DELETE | /categories/{id} | Hapus kategori | Admin |
| GET | /users | Daftar user | Admin |
| POST | /users | Tambah user | Admin |
| PATCH | /users/{id} | Edit user | Admin |
| DELETE | /users/{id} | Hapus user | Admin |

## Catatan

- Auth pakai token (Bearer). Setelah login, token disimpan di localStorage browser.
- Kalau mau reset semua data ke awal, jalankan lagi di folder backend:

```
php artisan migrate:fresh --seed
```
