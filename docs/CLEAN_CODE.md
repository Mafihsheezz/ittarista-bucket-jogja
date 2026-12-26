# Panduan Clean Code — Ittarista Bucket Jogja

Aturan ini berlaku untuk semua kode baru dan setiap kali file lama disentuh.
Tujuannya satu: kode gampang dibaca orang lain (dan kamu sendiri 3 bulan lagi).

## 1. Cek otomatis sebelum commit

```bash
npm run format   # rapikan format semua file (Prettier)
npm run check    # typecheck + lint + cek format
```

Jangan commit kalau `npm run check` masih error.

- **Prettier** (`.prettierrc.json`): lebar baris 100, tanpa titik koma, kutip tunggal.
  Urutan class Tailwind juga dirapikan otomatis.
- **oxlint** (`.oxlintrc.json`): menangkap variabel tak terpakai, aturan hooks React,
  `==` vs `===`, dan nama variabel yang menutupi variabel lain.
- **VS Code**: pasang ekstensi _Prettier_ dan aktifkan _Format On Save_.

## 2. Struktur folder

```
src/
  components/
    ui/          komponen kecil yang dipakai di mana-mana (Icon, ProductCard, Skeleton, ...)
                 import dari '@/components/ui'
    layout/      kerangka halaman publik (Navbar, Footer, CartDrawer, ...)
      cart/      bagian-bagian keranjang
    admin/       kerangka & alat bantu dashboard admin
  hooks/         custom hook yang dipakai lintas halaman (useReveal)
  lib/           logika tanpa tampilan: api, format, wa, types, demo
  store/         state global (Zustand), mis. keranjang
  pages/
    Beranda.tsx  satu file per halaman, isinya hanya susunan bagian
    beranda/     bagian-bagian halaman Beranda (Hero, Categories, ...)
    katalog/  rakit/  detail/  galeri/  info/   (sama polanya)
    admin/       halaman dashboard
```

Aturan sederhananya: **file halaman menyusun, file bagian mengerjakan.**

## 3. Ukuran

- Satu file idealnya **di bawah ±250 baris**. Lebih dari itu, pecah per bagian.
- Satu komponen idealnya **satu tanggung jawab** (mis. `ProductGallery` hanya urusan foto).
- Fungsi lebih dari ±40 baris biasanya bisa dipecah.

## 4. Penamaan

- Komponen: `PascalCase` dan berupa kata benda — `CartRow`, `KatalogHero`.
- Hook: diawali `use` — `useReveal`, `useCart`.
- Fungsi: kata kerja — `validate`, `sendToWhatsApp`, `formatToday`.
- Boolean: `is…`, `has…`, `show…` — `isCustom`, `hasError`, `showNote`.
- Konstanta tetap: `UPPER_SNAKE_CASE` — `DEFAULT_SLOTS`, `HERO_SIDE`.
- Hindari singkatan yang tidak jelas (`s`, `p`, `x`) untuk variabel yang hidup lama.
  Boleh untuk lambda pendek: `items.map((item) => ...)`.

## 5. Komponen React

- Props diberi tipe di atas komponen (`type SummaryProps = { ... }`) bila lebih dari 3.
- Logika (validasi, format pesan, hitung total) ditaruh di fungsi terpisah di luar JSX.
- Nilai yang tidak berubah (daftar slot, label) dijadikan konstanta di luar komponen.
- Jangan panggil `new Date()` / `Date.now()` langsung di JSX; hitung sekali di luar render.
- Teks yang tampil ke pembeli ditulis jelas dan spesifik (lihat bagian 7).

## 6. Komentar

- Tulis komentar untuk **kenapa**, bukan **apa**. Kode sudah menjelaskan apa.
- Setiap komponen/fungsi yang diekspor diberi satu baris `/** ... */` tentang gunanya.
- Hapus kode yang dikomentari (pakai git kalau perlu kembali).

## 7. Teks di website

- Kalimat aktif, sederhana, bahasa Indonesia sehari-hari.
- Hindari frasa umum ("momen spesial", "kualitas terbaik"); tulis yang spesifik
  ("wisuda, sidang skripsi, ulang tahun").
- Tombol menyebut apa yang terjadi: "Checkout 2 produk via WhatsApp", bukan "Submit".

## 8. Warna & tampilan

- Pakai token warna dari `src/index.css` (`text-text`, `bg-primary`, ...), jangan hex baru.
- Pilihan aktif = garis hitam (`border-2 border-text`); pink hanya untuk tombol utama.
- Jangan pakai `max-w-xs/sm/md/...` (bentrok dengan token spacing). Pakai angka skala Tailwind: `max-w-120` (= 480px, 1 angka = 4px).
- Tulis class dalam bentuk standar Tailwind v4: `max-w-300` bukan `max-w-[1200px]`, `aspect-4/5` bukan `aspect-[4/5]`, `bg-linear-to-r` bukan `bg-gradient-to-r`. Ekstensi Tailwind CSS IntelliSense memberi saran otomatis; ikuti sarannya. Nilai `[...]` hanya untuk ukuran yang memang tidak ada padanannya.

## 9. Catatan yang masih tersisa

`npm run lint` masih memberi beberapa **peringatan** `set-state-in-effect`, yaitu
pola "isi ulang form saat data dari server datang" dan "reset saat pindah halaman".
Itu bukan error dan aman, tapi bila menyentuh file tersebut, utamakan
mengganti pola itu dengan `key` pada komponen atau menghitung nilai langsung saat render.
