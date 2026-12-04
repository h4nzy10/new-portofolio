# Rencana: "make more interactive"

## Tujuan
Menambah lapisan interaksi substantive (wayfinding, eksplorasi konten, feedback) di atas desain dark yang sudah ada, tanpa gimmick, tanpa dependensi baru, tetap aksesibel dan menghormati `prefers-reduced-motion`.

## Ruang lingkup (10 fitur, urut prioritas)
1. Scrollspy active nav — `index.html`, `src/style.css`, `src/main.js`
2. Dialog prev/next navigasi proyek — `index.html`, `src/style.css`, `src/main.js`
3. Live GitHub stats (cached) — `src/main.js`
4. Command palette fuzzy + highlight + shortcut help — `src/main.js`, `src/style.css`, `index.html`
5. Card pointer-follow glow — `src/style.css`, `src/main.js`
6. Filter FLIP transitions — `src/main.js`, `src/style.css`
7. Back-to-top button — `index.html`, `src/style.css`, `src/main.js`
8. Copy-link toast — `index.html`, `src/style.css`, `src/main.js`
9. Form live counter + autosize textarea — `index.html`, `src/style.css`, `src/main.js`
10. Stack chips roving keyboard + cross-highlight cards — `src/main.js`, `src/style.css`, `index.html`

## Prinsip
- Tidak ada dependensi baru.
- Semua animasi dibatalkan bila `reduced-motion` aktif.
- Focus ring tetap terlihat; dialog tetap trap focus (native `<dialog>`).
- Roving tabindex untuk chip group.
- Fetch GitHub dengan AbortController + sessionStorage cache 1 jam; fallback statis.
- FLIP pakai WAAPI; batal bila reduced.

## Langkah eksekusi
1. Tambah elemen HTML baru (back-to-top, toast, palette help, dialog nav, form counter).
2. Tambah CSS (glow, FLIP, toast, back-to-top, fuzzy highlight, roving focus, dialog nav).
3. Tambah JS (scrollspy, dialog nav, GitHub stats, fuzzy palette, card glow, FLIP, back-to-top, copy toast, form counter/autosize, roving chips + cross-highlight).
4. Build + dev server + screenshot verifikasi.
5. Audit aksesibilitas ulang.

## Verifikasi
- `npm run build` sukses.
- Dev server 200.
- Screenshot desktop/mobile.
- Grep `outline: none` = 0; reduced-motion tetap ada.
