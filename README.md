# Formulir Digital Supervisi PPKB Guru PAI

Aplikasi web React (`.jsx`) + Tailwind CSS v3 + Framer Motion + Lucide Icons untuk dua instrumen supervisi dengan tautan terpisah, database Google Sheets (via Google Apps Script), dan siap deploy ke Cloudflare Workers Static Assets melalui GitHub.

## Fitur Utama
- **Dua Tautan Terpisah:**
  - `/` — Portal utama pemilih instrumen
  - `/instrumen-1` — **Instrumen 1: Observasi Tatap Muka di Kelas** (30 indikator skala 1–4 + kesimpulan)
  - `/instrumen-5` — **Instrumen 5: Supervisi Administrasi dan Sarana Prasarana** (25 butir Ya/Tidak)
- **Identitas Seragam & Pencarian Fasilitator:** Dropdown 25 nama fasilitator terurut A–Z dengan fitur cari cepat (`search`) dan tambah nama lainnya.
- **Form 1 Halaman Vertikal & Wajib Isi:** Seluruh bagian tampil berurutan ke bawah, auto-save draft lokal (`localStorage`), validasi wajib isi semua butir dengan penanda & scroll otomatis, serta pratinjau ringkasan sebelum data dikirim ke Google Sheets.

---

## 1. Setup Backend Google Sheets (Google Apps Script)
1. Buka Google Drive lalu buat **Google Spreadsheet** baru (misal beri nama `Database Supervisi PPKB PAI`).
2. Di dalam Spreadsheet, klik menu **Extensions → Apps Script**.
3. Hapus seluruh kode bawaan (`myFunction`), lalu salin seluruh isi file `backend/Code.gs` ke editor Apps Script dan simpan (`Ctrl + S`).
4. Pilih fungsi `initSheets` pada dropdown toolbar di atas editor, lalu klik **Run** (jika diminta izin, klik *Review permissions* → pilih akun Google → *Advanced* → *Go to ... (unsafe)* → *Allow*). Langkah ini otomatis membuat tab data (`Resp_Instrumen_1`, `Resp_Instrumen_5`) dan 4 tab dashboard visual beserta bagan grafik (`Dashboard_Umum_I1`, `Dashboard_Individu_I1`, `Dashboard_Umum_I5`, `Dashboard_Individu_I5`).
5. Klik **Deploy → New deployment**:
   - Klik ikon gerigi di samping *Select type* → pilih **Web app**
   - **Description:** `API Supervisi PPKB PAI v1`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Klik **Deploy**, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).
   *(Tips: Coba buka URL tersebut di tab baru browser; jika muncul JSON `{"status":"ok","service":"Supervisi PPKB Guru PAI API",...}`, berarti backend sudah aktif).*

---

## 2. Menjalankan di Lokal (Opsional)
```powershell
npm install
copy .env.example .env
```
Edit file `.env` dan isi `VITE_GAS_WEBAPP_URL` dengan URL Web App Google Apps Script Anda, lalu jalankan:
```powershell
npm run dev
```

---

## 3. Push ke GitHub
Jalankan perintah berikut di terminal folder proyek:
```powershell
git init
git add .
git commit -m "feat: form supervisi PPKB Guru PAI dengan React dan Google Apps Script"
git branch -M main
git remote add origin https://github.com/tufitkuinjkt/instrumen.git
git push -u origin main
```

---

## 4. Deploy Online di Cloudflare (dari GitHub)
Konfigurasi Cloudflare sudah disiapkan di `wrangler.jsonc` menggunakan **Workers Static Assets** dengan `not_found_handling: "single-page-application"` agar link `/instrumen-1` dan `/instrumen-5` dapat dibuka langsung tanpa error 404.

1. Masuk ke **Cloudflare Dashboard → Compute (Workers) → Workers & Pages → Create → Import a repository**.
2. Hubungkan akun GitHub dan pilih repositori Anda.
3. Isi pengaturan build & deploy:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. Buka bagian **Build variables / Environment variables** dan tambahkan:
   - **Variable name:** `VITE_GAS_WEBAPP_URL`
   - **Value:** URL Web App Google Apps Script Anda (`https://script.google.com/macros/s/.../exec`)
5. Klik **Save and Deploy**.

Setelah deploy selesai, Anda akan mendapatkan domain online (`https://nama-project.subdomain.workers.dev`) dengan link form terpisah:
- `https://domain-anda.workers.dev/instrumen-1`
- `https://domain-anda.workers.dev/instrumen-5`
