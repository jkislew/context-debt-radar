# Langkah user (yang tidak bisa dikerjakan dari sini)

Deadline submit: **Rabu 23 Des 2026, 03:00 WIB** (22 Des 12:00 PT).
Target: tersubmit 21 Des WIB. Semua gratis; jangan aktifkan Forge LLM.

1. **Akun Devpost** — daftar/login di codegeist2026.devpost.com, klik
   Join/Register hackathon. (Profil Devpost sudah pernah diisi 8 Des —
   pakai akun yang sama.)
2. **Situs Atlassian gratis** — buat Atlassian Cloud developer site
   (Jira) bila belum punya: developer.atlassian.com → get a free
   developer site. Ini yang memberi akses Forge.
3. **Deploy** (di laptop, Node 22+):
   `npm install -g @forge/cli` → `forge login` (browser, akun Atlassian)
   → ikuti README.md: `forge create`, salin file repo ini (jaga app.id
   hasil generate), `npm install`, `npm test`, `forge deploy`,
   `forge install --site <site>.atlassian.net --product jira`.
   Kalau error versi/package, kirim screenshot errornya — diperbaiki dari
   sini. Template hasil `forge create` adalah acuan versi.
4. **Seed + cek** — buat 3 issue demo (demo/seed-issues.md), buka panel
   Context Debt Radar, pastikan skor tampil. Screenshot 4 gambar sesuai
   daftar di file seed.
5. **Installation link** — `forge deploy -e production`, lalu Developer
   Console → app → Distribution → buat installation link. Tes link-nya
   (ideal: situs kedua/incognito) sebelum submit.
6. **Video** — rekam sesuai DEMO-SCRIPT.md (<5 menit, target 2:45),
   upload YouTube **public**. Boleh Torque bantu edit/naskah; rekaman
   layar Jira-nya dari akun user.
7. **Submit Devpost** — paste dari SUBMIT.md, isi installation link +
   link YouTube, kategori Apps for Software Teams, upload screenshot.
   Bonus Rovo hanya dicentang kalau varian Rovo benar-benar terdeploy
   dan terlihat jalan (perlu Rovo aktif di situs).
8. Kirim bukti submit (link project Devpost) ke Torque untuk dicatat.

Catatan jujur: lapangan ~9–11 ribu pendaftar, 33 tempat berbayar —
ini lane long-shot. Nilai pastinya: app Forge nyata yang bisa dipasang
+ peluang swag 300 pengirim eligible pertama. Jangan habiskan berhari-
hari; 1 sesi deploy + 1 sesi video cukup.
