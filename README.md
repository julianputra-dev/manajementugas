# Task & Activity Tracker

[Tonton Video Demo & Penjelasan Aplikasi](MASUKKAN_LINK_VIDEO_DI_SINI)

Aplikasi manajemen tugas dan pelacakan aktivitas (Task & Activity Tracker) full-stack yang dirancang dengan arsitektur terpisah antara backend RESTful API dan frontend Single Page Application (SPA). Seluruh data disimpan secara relasional di Supabase PostgreSQL melalui Prisma ORM dengan isolasi kepemilikan data per pengguna.

## Fitur Utama

- **Autentikasi & Manajemen Sesi:** Registrasi akun dengan password ter-hash (`bcryptjs`), login berbasis JWT yang disimpan di HTTP-Only Cookie (`SameSite=Lax`, `Secure` di produksi), logout, serta proteksi rute di sisi backend dan frontend.
- **Proteksi Kepemilikan Data (Anti-IDOR):** Setiap endpoint privat memverifikasi kepemilikan tugas maupun kategori berdasarkan `userId` dari JWT. Sistem membedakan respons `403 Forbidden` (resource milik pengguna lain) dan `404 Not Found` (resource tidak ditemukan).
- **Manajemen Kategori Kustom:** Pengguna dapat membuat, mengubah nama/warna, dan menghapus kategori sendiri dengan proteksi duplikasi nama per pengguna (`409 Conflict`).
- **Manajemen Tugas (CRUD) & Validasi Per-Field:** Mendukung atribut `title`, `description`, `status`, `priority`, `dueDate`, dan `categoryId` dengan validasi skema Zod di frontend dan backend yang menampilkan pesan error per-field secara jelas.
- **Server-Side Filtering, Search, Sorting & Pagination:** Filter berdasarkan `status`, `priority`, dan `categoryId`; pencarian judul case-insensitive dengan debounced search 400 ms di frontend; pengurutan berdasarkan `createdAt`, `dueDate`, atau `priority`; serta pagination dari sisi server (`page`, `limit`, `totalItems`, `totalPages`).
- **Activity Log Otomatis Berbasis Transaksi:** Pembuatan tugas (`CREATED`) dan setiap perubahan status (`STATUS_CHANGED`) dicatat otomatis ke tabel `task_logs` menggunakan transaksi atomik `prisma.$transaction` dan ditampilkan sebagai timeline pada modal detail tugas.
- **Antarmuka Utilitarian & Responsif:** Desain bersih berbasis palet netral (`zinc`), konsisten di ukuran layar desktop, tablet, dan mobile, dilengkapi skeleton loading, empty state, dialog konfirmasi hapus permanen, dan notifikasi toast.
- **Nilai Tambah (Bonus):** Automated integration testing (Jest + Supertest), dokumentasi API interaktif (Swagger/OpenAPI di `/api-docs`), rate limiting & HTTP security headers (`helmet`, `express-rate-limit`), serta containerization menggunakan Docker dan Docker Compose.

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| Frontend | React 18 (Vite), TypeScript, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Axios, Lucide Icons, Sonner |
| Backend | Node.js, Express, TypeScript, Zod |
| Database & ORM | Supabase (Managed PostgreSQL) + Prisma ORM |
| Keamanan | Bcryptjs, JSON Web Token (HTTP-Only Cookie), Helmet, Express Rate Limit, CORS Credentials |
| Pengujian & Dokumentasi | Jest, ts-jest, Supertest, Swagger UI Express (OpenAPI 3.0) |
| DevOps & Container | Docker (Multi-Stage Build), Nginx, Docker Compose |

## Arsitektur & Skema Database

### Pola Arsitektur

Proyek ini menggunakan struktur **Decoupled Monorepo** yang memisahkan direktori `backend/` dan `frontend/`. Alur eksekusi di sisi backend dijaga satu arah agar tanggung jawab antar lapisan tetap tegas:

```text
routes.ts -> middlewares/ -> controllers/ -> validators/ -> services/ -> repositories/ -> Prisma ORM -> Supabase PostgreSQL
```

### Skema 4 Tabel Relasional

Database berada di schema `public` pada Supabase PostgreSQL (tanpa menggunakan Supabase Auth) dengan 4 tabel inti:

1. **`users`** (`id`, `name`, `email` UNIQUE, `password_hash`, `created_at`, `updated_at`) — menyimpan akun pengguna aplikasi.
2. **`categories`** (`id`, `user_id` FK, `name`, `color`, `created_at`, `updated_at`) — kategori kustom per pengguna dengan constraint unik komposit `UNIQUE(user_id, name)` dan relasi `ON DELETE CASCADE` terhadap `users`.
3. **`tasks`** (`id`, `user_id` FK, `category_id` FK nullable, `title`, `description`, `status`, `priority`, `due_date`, `created_at`, `updated_at`) — daftar tugas dengan relasi `ON DELETE CASCADE` terhadap `users` dan `ON DELETE SET NULL` terhadap `categories` (menghapus kategori tidak menghapus tugas, hanya mengosongkan `category_id`). Dilengkapi indeks komposit pada `(user_id, status)`, `(user_id, priority)`, `(user_id, category_id)`, dan `(user_id, due_date)`.
4. **`task_logs`** (`id`, `task_id` FK, `user_id` FK, `action`, `previous_status`, `new_status`, `created_at`) — riwayat aktivitas tugas dengan relasi `ON DELETE CASCADE` terhadap `tasks` dan `users`, serta indeks `(task_id, created_at DESC)` untuk mengambil riwayat terbaru secara efisien.

## Petunjuk Menjalankan Backend

### 1. Konfigurasi Environment Variable

Masuk ke folder `backend/`, lalu salin file templat `.env.example` menjadi `.env`:

```bash
cd backend
cp .env.example .env
```

Isi seluruh variabel di `backend/.env`:

| Variabel | Fungsi |
| :--- | :--- |
| `PORT` | Port server Express (default `5000`). |
| `DATABASE_URL` | Connection string Supabase Transaction Pooler (port `6543`) dengan parameter `?pgbouncer=true` untuk query runtime Prisma. |
| `DIRECT_URL` | Connection string langsung / Session Pooler Supabase (port `5432`) untuk menjalankan migrasi Prisma. |
| `JWT_SECRET` | Kunci rahasia acak yang panjang untuk menandatangani dan memverifikasi token JWT. |
| `JWT_EXPIRES_IN` | Masa berlaku token JWT dan HTTP-Only Cookie (contoh: `7d`). |
| `FRONTEND_URL` | Origin frontend yang diizinkan oleh CORS (default `http://localhost:5173`). |
| `NODE_ENV` | Mode eksekusi aplikasi (`development`, `production`, atau `test`). |

### 2. Instalasi Dependensi & Setup Database

```bash
npm install
```

Buat struktur tabel di Supabase PostgreSQL melalui salah satu cara berikut:

- **Opsi A (Prisma Migrate):**
  ```bash
  npx prisma migrate dev --name init
  ```
- **Opsi B (Manual via Supabase SQL Editor):**
  Jika koneksi migrasi langsung dari jaringan lokal ke port `5432` dibatasi, eksekusi skrip DDL yang sesuai dengan `backend/prisma/schema.prisma` (misalnya `backend/prisma/supabase_init.sql` jika tersedia secara lokal) di **Supabase Dashboard -> SQL Editor**.

Setelah tabel terbentuk, hasilkan Prisma Client:

```bash
npx prisma generate
```

### 3. Seeding Data Awal (Opsional)

Jalankan perintah berikut untuk membuat 1 akun demo, 3 kategori awal (`Kuliah`, `Proyek`, `Pribadi`), dan 2 tugas contoh beserta `task_logs` awalnya:

```bash
npm run prisma:seed
```

Kredensial akun demo:
- **Email:** `demo@tasktracker.local`
- **Password:** `Password123!`

### 4. Menjalankan Server & Automated Test

Menjalankan server development:

```bash
npm run dev
```

Menjalankan seluruh integration test (Auth, validasi `400`, CRUD tugas, auto `task_logs`, dan uji Anti-IDOR `403`):

```bash
npm test
```

## Petunjuk Menjalankan Frontend

Buka terminal baru, masuk ke folder `frontend/`, salin `.env.example` menjadi `.env`, lalu pasang dependensi:

```bash
cd frontend
cp .env.example .env
npm install
```

Pastikan isi `frontend/.env` mengarah ke URL REST API backend:

```env
VITE_API_URL="http://localhost:5000/api"
```

Jalankan server development Vite:

```bash
npm run dev
```

Aplikasi dapat diakses melalui `http://localhost:5173`.

### Menjalankan Backend dan Frontend dengan Docker

Pastikan `backend/.env` sudah terisi kredensial Supabase yang valid, lalu jalankan perintah berikut dari root proyek:

```bash
docker compose up --build
```

Setelah container berjalan:
- Frontend (Nginx): `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`
- Swagger API Docs: `http://localhost:5000/api-docs`

## Screenshot Tampilan Aplikasi

### Halaman Masuk Akun
![Halaman Masuk Akun](docs/screenshots/login.png)

### Dashboard Daftar Tugas, Filter, dan Pengurutan
![Dashboard Daftar Tugas](docs/screenshots/dashboard.png)

### Detail Tugas & Riwayat Perubahan (Activity Log)
![Detail Tugas dan Activity Log](docs/screenshots/detail-log.png)

### Tampilan Responsif Mobile
![Tampilan Responsif Mobile](docs/screenshots/mobile.png)

## Dokumentasi API

Dokumentasi interaktif OpenAPI 3.0 (Swagger UI) dapat diakses secara langsung saat server backend berjalan melalui:

```text
http://localhost:5000/api-docs
```

### Ringkasan Endpoint Utama

Seluruh endpoint berada di bawah prefix `/api`.

| Method & Endpoint | Akses | Deskripsi | Status Code |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | Publik | Pemeriksaan status server backend | `200` |
| `POST /api/auth/register` | Publik | Daftar akun baru & set HTTP-Only Cookie JWT | `201`, `400`, `409`, `429` |
| `POST /api/auth/login` | Publik | Login pengguna & set HTTP-Only Cookie JWT | `200`, `400`, `401`, `429` |
| `POST /api/auth/logout` | Login | Hapus HTTP-Only Cookie sesi | `200`, `401` |
| `GET /api/auth/me` | Login | Ambil profil pengguna yang sedang aktif | `200`, `401` |
| `GET /api/categories` | Login | Ambil daftar kategori milik pengguna aktif | `200`, `401` |
| `POST /api/categories` | Login | Buat kategori kustom baru | `201`, `400`, `401`, `409` |
| `PATCH /api/categories/:id` | Login | Perbarui kategori milik sendiri | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE /api/categories/:id` | Login | Hapus kategori milik sendiri | `200`, `400`, `401`, `403`, `404` |
| `GET /api/tasks` | Login | List tugas (filter `status`/`priority`/`categoryId`, `search`, `sortBy`/`sortOrder`, `page`/`limit`) | `200`, `400`, `401` |
| `GET /api/tasks/:id` | Login | Detail tugas lengkap beserta `logs` (activity log) | `200`, `400`, `401`, `403`, `404` |
| `POST /api/tasks` | Login | Buat tugas baru + catat log `CREATED` otomatis | `201`, `400`, `401`, `403`, `404` |
| `PATCH /api/tasks/:id` | Login | Edit tugas + catat log `STATUS_CHANGED` otomatis jika status berubah | `200`, `400`, `401`, `403`, `404` |
| `DELETE /api/tasks/:id` | Login | Hapus tugas permanen beserta riwayat log terkait | `200`, `400`, `401`, `403`, `404` |
