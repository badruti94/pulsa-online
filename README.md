# PulsaOnline

Backend API untuk pemesanan produk digital (pulsa, paket data, dan produk sejenis) dengan alur order, pembayaran, dan pengiriman ke supplier.

> **Status: proyek portofolio / belajar, bukan aplikasi produksi.**
> Repo ini hanya berisi backend API. Frontend ada di repo https://github.com/badruti94/pulsa-online-fe.
> Alur pembayaran dan supplier ditulis sebagai integrasi webhook, tetapi penyedia yang dipakai saat pengembangan sudah tidak aktif. Kode webhook dan logika order tetap bisa dibaca dan diuji secara lokal dengan data dummy.

## Demo live

| Bagian | URL |
| --- | --- |
| Frontend (Vercel) | https://pulsa-online-fe.vercel.app/ |
| Backend yang dipakai demo | https://pulsa-online.sapaai.prod.page |
| Payment simulator | https://payment-simulator-toko-buku-2-alm1.vercel.app/ |
| Halaman portofolio | https://badruti94.github.io/ |

Catatan demo:

- Backend di-hosting di blitz.cloud dan ikut tidur kalau tidak ada trafik. Request pertama
  setelah idle bisa lambat atau membalas `503` sampai halamannya dibuka di browser.
- Pembayaran di demo memakai payment simulator sendiri (repo `payment-simulator-toko-buku-2`),
  diarahkan lewat `PAYMENT_SIMULATOR_URL` dengan `PAYMENT_SIMULATOR_PROJECT=pulsa-online`.
  Simulator itu meniru API QRIS + webhook penyedia asli, jadi alur order -> QR -> webhook ->
  status `completed` tetap bisa dijalankan utuh tanpa akun gateway sungguhan.


## Fitur utama

- **Auth:** register, verifikasi register, login, refresh token, lupa password, reset password, logout. Autentikasi JWT dengan Passport, password di-hash dengan bcrypt, dan guard berbasis role (`admin` / `user`).
- **Kategori:** CRUD kategori produk.
- **Produk:** daftar produk dari supplier berdasarkan `phone_number` dan `type` (misalnya pulsa reguler), dengan validasi nomor HP hanya angka.
- **Order:**
  - Buat order di dalam transaksi database, lalu minta pembayaran ke wallet dan simpan order dengan status `pending`.
  - Lihat daftar order, detail order, dan status order.
  - Cek status pembayaran dan status pengiriman secara manual.
- **Webhook:**
  - `POST /orders/webhook/payment` — saat pembayaran terkonfirmasi, order diteruskan ke supplier untuk dibelikan, lalu status dikirim ke client lewat Socket.io.
  - `POST /orders/webhook/supplier` — saat supplier mengabari hasil pengiriman, status order diperbarui dan dikirim ke client lewat Socket.io.
- **Keamanan dan kualitas API:** validasi input dengan Zod, filter exception terpusat, middleware request-id dan logging, rate limiting (Throttler), dan dokumentasi Swagger.

## Tech stack

- NestJS 11, TypeScript
- PostgreSQL dengan TypeORM
- JWT (`@nestjs/jwt`, Passport), bcrypt
- Zod untuk validasi
- Swagger / OpenAPI (`@nestjs/swagger`)
- Redis (`@nestjs/cache-manager`, Keyv Redis) untuk cache, dipakai antara lain di alur auth/OTP
- RabbitMQ (`@nestjs/microservices`, AMQP) untuk layanan OTP
- Socket.io (`@nestjs/websockets`) untuk update status order secara real-time
- Winston (`nest-winston`) untuk logging
- Jest untuk testing

## Arsitektur

Kode disusun dengan pemisahan lapisan yang jelas (clean architecture):

```text
src/
├── Aplications/      # DTO, use case, service abstraction, gateway abstraction
├── Commons/          # Decorator, filter, helper, interface, hasil pagination
├── Domains/          # Entity dan repository abstraction
├── Infrastructures/  # Entity TypeORM, repository, module, service, security, middleware
└── Interfaces/       # Controller HTTP, guard, pipe validasi, validasi Zod
```

Alur order secara singkat:

```text
POST /orders
  -> transaksi database: buat order
  -> wallet.getPayment() -> order berstatus pending, berisi info pembayaran
  -> webhook payment -> supplier.buy() -> update delivered_status -> Socket.io
  -> webhook supplier -> update delivered_status -> Socket.io
  -> GET /orders/:id/status untuk cek manual
```

## Endpoint

Base URL lokal: `http://localhost:3000`
Dokumentasi Swagger: `http://localhost:3000/api-docs`

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/health` | Cek kesehatan service |
| POST | `/auth/register` | Registrasi |
| POST | `/auth/register/verify` | Verifikasi registrasi |
| POST | `/auth/login` | Login, mengembalikan JWT |
| POST | `/auth/refresh` | Refresh token |
| POST | `/auth/forget-password` | Minta reset password |
| POST | `/auth/reset-password` | Reset password |
| POST | `/auth/logout` | Logout |
| POST | `/categories` | Buat kategori (admin) |
| GET | `/categories` | Daftar kategori |
| PUT | `/categories/:id` | Ubah kategori (admin) |
| DELETE | `/categories/:id` | Hapus kategori (admin) |
| GET | `/products?phone_number=...&type=...` | Daftar produk supplier untuk nomor tersebut |
| POST | `/orders` | Buat order dan minta pembayaran |
| GET | `/orders` | Daftar order milik user |
| GET | `/orders/:id` | Detail order |
| GET | `/orders/:id/status` | Cek status pembayaran dan pengiriman |
| POST | `/orders/webhook/payment` | Webhook pembayaran |
| POST | `/orders/webhook/supplier` | Webhook supplier |

Detail request/response lengkap ada di Swagger (`/api-docs`).

## Cara menjalankan

Prasyarat: Node.js, PostgreSQL, Redis, dan RabbitMQ.

```bash
npm install
cp .env.example .env   # lalu isi nilainya
npm run start:dev
```

Lalu buka:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/health`

## Konfigurasi environment

Daftar variabel ada di `.env.example`. Yang benar-benar dibaca kode:

- Aplikasi: `PORT`
- JWT access token: `JWT_SECRET`, `JWT_EXPIRES_IN`
- Refresh token: `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRES_IN`
- PostgreSQL: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Redis: `REDIS_HOST`, `REDIS_PORT`
- RabbitMQ (layanan OTP): `RABBITMQ_URL`
- Wallet: `PROJECT_SLUG`, `API_KEY`
- Supplier: `SUPPLIER_API_KEY`, `SUPPLIER_SIGN`

Variabel berikut ada di `.env.example` tetapi belum dibaca kode saat ini: `NODE_ENV`, `DB_MAX_POOL`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_NAME`.

## Database dan migration

Repo ini **tidak menyertakan migration** dan tidak mengaktifkan opsi `synchronize` pada konfigurasi TypeORM (`src/app.module.ts`), jadi TypeORM tidak akan membuat tabel secara otomatis. Database PostgreSQL dan tabel-tabelnya harus disiapkan sendiri, mengikuti entity di `src/Infrastructures/entities`:

| File entity | Tabel | Kolom yang dideklarasikan |
| --- | --- | --- |
| `user.entity.ts` | `users` | `id`, `name`, `email`, `password`, `role` |
| `refresh.entity.ts` | `refresh_token` | `refresh_token` |
| `category.entity.ts` | `categories` | `id`, `name`, `slug`, `description` |
| `order.entity.ts` | `orders` | `id`, `product`, `product_code`, `amount`, `phone_number`, `total_payment`, `payment_number`, `expired_at`, `payment_status`, `delivered_status`, `user_id`, `category_id`, `supplier_trx_id`, `created_at` |

Entity dan `tables-ddl.sql` sudah selaras:

- Primary key `users.id`, `categories.id`, dan `orders.id` bertipe `uuid` (`@PrimaryGeneratedColumn('uuid')`), cocok dengan `uuid DEFAULT gen_random_uuid()` di DDL. Butuh extension `pgcrypto` — sudah dibuat di baris pertama `tables-ddl.sql`.
- `refresh_token` jadi primary key di kedua sisi: `@PrimaryColumn()` di entity, `PRIMARY KEY (refresh_token)` di DDL.
- Kolom `created_at` ada di entity `users`, `categories`, dan `orders` dengan tipe `timestamptz` dan default `now()`, sama dengan DDL.
- `orders.total_payment` bertipe `integer` di kedua sisi.

Catatan: `Commons/interface/order.ts` dan entity domain `Domains/entities/order.entity.ts` masih mendeklarasikan `created_at` sebagai `string`, sedangkan kolom database-nya `timestamptz` (driver PostgreSQL mengembalikan `Date`).

Tanpa kredensial wallet dan supplier yang aktif, pembuatan order bisa berjalan sampai tahap pembayaran pending.

## Testing

```bash
npm test
```

`npm test` menjalankan unit test (`src/**/_test/*.spec.ts`) dengan Jest. Test e2e terpisah ada di `test/app.e2e-spec.ts` dan dijalankan dengan `npm run test:e2e`.