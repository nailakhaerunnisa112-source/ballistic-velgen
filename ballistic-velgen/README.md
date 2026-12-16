# Website Ballistic Velgen Tegal

Dibuat oleh OKNOVA Studio. HTML, CSS, dan JavaScript statis, tanpa proses build.

## Isi folder
- `website/` : yang diunggah ke hosting
  - `index.html`, `css/gaya.css`, `js/utama.js`
  - `js/velg3d.js` : velg 3D (Three.js sudah digabung)
  - `img/`, `fonts/`, `_headers`, `robots.txt`, `sitemap.xml`
- `sumber/velg3d.js` : kode asli velg 3D, hanya perlu kalau bentuknya mau diubah

## Publikasi ke Netlify
1. Minta persetujuan pemilik toko untuk isi, foto, dan nomor WhatsApp.
2. Buka app.netlify.com, menu Sites, lalu tarik folder `website` ke halaman itu.
3. Atur nama site atau sambungkan domain di Domain management.

## Setelah domain final siap
1. Di `index.html`, hapus tanda komentar pada `canonical` dan `og:url`, ganti `DOMAIN-ANDA`.
2. Ganti `content="img/og.jpg"` menjadi alamat lengkap, misalnya `https://domain.com/img/og.jpg`.
3. Ganti `DOMAIN-ANDA` di `robots.txt` dan `sitemap.xml`.
4. Unggah ulang, lalu kirim `sitemap.xml` di Google Search Console.

## Mengubah isi
- Nomor WhatsApp: ganti semua `6281196206138` di `index.html` dan `js/utama.js`.
- Jam buka: `index.html` (tabel lokasi, baris fakta, tanya jawab, data JSON-LD) dan bagian "Status buka" di `js/utama.js`.
- Foto: timpa berkas di `img/` dengan nama yang sama. Lebar yang disarankan 1200 px, format WebP.
- Harga spooring: cari `Rp150 ribu` di `index.html`.

## Mengubah velg 3D
    npm i three esbuild
    npx esbuild sumber/velg3d.js --bundle --minify --format=iife --global-name=Velg3D --outfile=website/js/velg3d.js

## Lisensi
Three.js: MIT. Font Saira dan Instrument Sans: SIL Open Font License.
