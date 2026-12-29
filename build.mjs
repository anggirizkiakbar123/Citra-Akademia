// Membangun situs dari data/*.json ke folder situs/. Jalankan: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = dirname(fileURLToPath(import.meta.url));
const baca = f => JSON.parse(readFileSync(join(akar, 'data', f), 'utf8'));
const S = baca('situs.json'), J = baca('jurnal.json'), B = baca('buku.json'), A = baca('artikel.json');
// Sidik isi berkas di alamat CSS/JS, supaya browser tidak memakai cache lama setelah berkas berubah
const versi = f => createHash('sha256').update(readFileSync(join(akar, 'aset', f))).digest('hex').slice(0, 8);
const keluar = join(akar, process.env.KELUAR || 'situs');
S.url ||= process.env.SITUS_URL || '';
// Versi publik: abaikan OJS yang masih di localhost
if (process.env.PUBLIK && S.ojs?.includes('localhost')) S.ojs = '';
const adaContoh = [...J, ...B].some(x => x.contoh);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Alamat jurnal di OJS: pakai `url` jurnal bila diisi, kalau tidak gabungan `ojs` dan slug
const ojs = j => (j.url || (S.ojs ? S.ojs.replace(/\/$/, '') + '/' + j.slug : '')).replace(/\/$/, '');
const wa = S.whatsapp.replace(/\D/g, '').replace(/^0/, '62');

// Alamat halaman per bahasa: /jurnal/, /en/journals/, dst.
const F = {
  beranda: ['', ''], profil: ['profil', 'about'], layanan: ['layanan', 'services'],
  jurnal: ['jurnal', 'journals'], buku: ['buku', 'books'], artikel: ['artikel', 'articles'], kontak: ['kontak', 'contact'],
};
const alamat = (k, l, slug) => [l === 'en' && 'en', F[k][l === 'id' ? 0 : 1], slug?.[l] ?? slug].filter(Boolean).map(x => x + '/').join('');
// Tautan internal ditulis '@@/...', lalu diganti jalur relatif sesuai kedalaman halaman
const tulis = (jalur, html) => {
  mkdirSync(join(keluar, jalur), { recursive: true });
  writeFileSync(join(keluar, jalur, 'index.html'), html.replaceAll('@@/', '../'.repeat(jalur.split('/').length - 1) || './'));
};

const T = {
  id: {
    nav: { profil: 'Profil', layanan: 'Layanan', jurnal: 'Jurnal', buku: 'Buku', artikel: 'Artikel' }, kontak: 'Kontak', kirim: 'Kirim naskah', menu: 'Menu', lompat: 'Langsung ke isi',
    desk: 'Penerbitan jurnal ilmiah dan buku akademik, pendampingan HKI, dan penyelenggaraan seminar.',
    h1: 'Naskah Anda, sampai ke pembaca.', lead: 'Kami menerbitkan jurnal ilmiah dan buku akademik, mendampingi pendaftaran HKI, dan menyelenggarakan seminar untuk dosen, peneliti, dan mahasiswa.',
    lihatJ: 'Lihat jurnal', semuaJ: 'Semua jurnal', semuaB: 'Semua buku', semuaA: 'Semua artikel',
    layH: 'Yang kami kerjakan', layP: 'Empat layanan untuk karya akademik, dari naskah pertama sampai terbit.',
    alurH: 'Dari naskah sampai terbit', jurP: 'Pilih jurnal yang cocok dengan bidang Anda, lalu baca fokus dan jadwal terbitnya.', bukP: 'Buku ajar, monograf, buku referensi, dan bunga rampai.', artP: 'Panduan singkat untuk penulis.',
    ctaH: 'Punya naskah yang siap terbit?', ctaP: 'Ceritakan judul, bidang, dan jenis karyanya. Kami bantu tentukan langkah berikutnya.',
    cariJ: 'Cari judul atau topik', cariB: 'Cari judul atau penulis', semua: 'Semua', kosong: 'Tidak ada yang cocok. Coba kata lain atau pilih "Semua".',
    contoh: 'Contoh', bidang: 'Bidang', terbit: 'Terbit', issn: 'e-ISSN', belum: 'Belum tersedia', kirimJ: 'Kirim ke jurnal ini', cakup: 'Fokus dan cakupan',
    profH: 'Penerbit untuk karya akademik', prof: ['Citra Akademik membantu dosen, peneliti, dan mahasiswa menerbitkan hasil kerjanya dalam bentuk jurnal, buku, dan prosiding.', 'Penulis tahu di tahap mana naskahnya berada, apa yang perlu diperbaiki, dan siapa yang bisa dihubungi.'],
    nilH: 'Cara kami bekerja', nil: [['Penelaahan yang jujur', 'Naskah dinilai dari isinya. Keputusan disampaikan bersama alasannya.'], ['Akses terbuka', 'Artikel jurnal dapat dibaca siapa saja tanpa berlangganan.'], ['Etika publikasi', 'Plagiarisme, data rekaan, dan pengiriman ganda tidak kami terima.']], timH: 'Tim',
    kontH: 'Hubungi kami', kontP: 'Isi formulir ini. Pesan akan terbuka di WhatsApp atau email Anda untuk dikirim.', nama: 'Nama lengkap', email: 'Email', afil: 'Institusi', perlu: 'Keperluan', pesan: 'Pesan', pesanH: 'Sebutkan judul naskah dan bidangnya bila ada.', lain: 'Pertanyaan lain',
    viaWa: 'Kirim lewat WhatsApp', viaEm: 'Kirim lewat email', noKon: 'Kontak kami sedang disiapkan, jadi formulir ini belum bisa mengirim pesan.', alamat: 'Alamat', jam: 'Jam layanan', kembali: 'Kembali ke artikel', hal: 'Halaman',
  },
  en: {
    nav: { profil: 'About', layanan: 'Services', jurnal: 'Journals', buku: 'Books', artikel: 'Articles' }, kontak: 'Contact', kirim: 'Submit a manuscript', menu: 'Menu', lompat: 'Skip to content',
    desk: 'Scholarly journal and academic book publishing, IP registration support and seminar organisation.',
    h1: 'Your manuscript, in front of readers.', lead: 'We publish scholarly journals and academic books, support IP registration, and run seminars for lecturers, researchers and students.',
    lihatJ: 'Browse journals', semuaJ: 'All journals', semuaB: 'All books', semuaA: 'All articles',
    layH: 'What we do', layP: 'Four services for academic work, from first manuscript to publication.',
    alurH: 'From manuscript to publication', jurP: 'Find the journal that fits your field, then check its scope and schedule.', bukP: 'Textbooks, monographs, reference books and edited volumes.', artP: 'Short guides for authors.',
    ctaH: 'Have a manuscript ready to publish?', ctaP: 'Tell us the title, field and type of work. We will help you work out the next step.',
    cariJ: 'Search by title or topic', cariB: 'Search by title or author', semua: 'All', kosong: 'Nothing matches. Try another word or choose "All".',
    contoh: 'Sample', bidang: 'Field', terbit: 'Published', issn: 'e-ISSN', belum: 'Not yet available', kirimJ: 'Submit to this journal', cakup: 'Focus and scope',
    profH: 'A publisher for academic work', prof: ['Citra Akademik helps lecturers, researchers and students publish their work as journals, books and proceedings.', 'Authors know which stage their manuscript is at, what needs fixing and whom to contact.'],
    nilH: 'How we work', nil: [['Honest review', 'Manuscripts are judged on their content. Every decision comes with its reasons.'], ['Open access', 'Anyone can read our journal articles without a subscription.'], ['Publication ethics', 'We do not accept plagiarism, fabricated data or duplicate submission.']], timH: 'Team',
    kontH: 'Contact us', kontP: 'Fill in this form. Your message will open in WhatsApp or your email app, ready to send.', nama: 'Full name', email: 'Email', afil: 'Institution', perlu: 'Subject', pesan: 'Message', pesanH: 'Include the manuscript title and field if you have one.', lain: 'Another question',
    viaWa: 'Send via WhatsApp', viaEm: 'Send via email', noKon: 'Our contact details are being set up, so this form cannot send messages yet.', alamat: 'Address', jam: 'Service hours', kembali: 'Back to articles', hal: 'Pages',
  },
};

const LAYANAN = [
  { k: 'jurnal', id: ['Penerbitan jurnal', 'Pengelolaan jurnal ilmiah dari penerimaan naskah sampai edisi terbit.', ['Pemeriksaan awal dan kesesuaian cakupan', 'Penelaahan oleh mitra bestari', 'Penyuntingan dan tata letak']], en: ['Journal publishing', 'Scholarly journals managed from submission to published issue.', ['Initial and scope check', 'Peer review', 'Copy-editing and layout']] },
  { k: 'buku', id: ['Penerbitan buku', 'Buku ajar, monograf, buku referensi, bunga rampai, dan prosiding.', ['Penyuntingan naskah', 'Desain sampul dan tata letak', 'Pengajuan ISBN']], en: ['Book publishing', 'Textbooks, monographs, reference books, edited volumes and proceedings.', ['Manuscript editing', 'Cover design and layout', 'ISBN application']] },
  { k: 'hki', id: ['Pendampingan HKI', 'Bantuan menyiapkan pendaftaran hak cipta dan kekayaan intelektual lain.', ['Penentuan jenis perlindungan', 'Penyiapan dokumen', 'Pendampingan pengajuan']], en: ['IP registration support', 'Help preparing copyright and other intellectual property applications.', ['Choosing the type of protection', 'Preparing documents', 'Support during filing']] },
  { k: 'seminar', id: ['Seminar dan konferensi', 'Penyelenggaraan seminar nasional, konferensi, dan lokakarya penulisan.', ['Panggilan makalah dan seleksi', 'Pelaksanaan daring atau luring', 'Penerbitan prosiding']], en: ['Seminars and conferences', 'National seminars, conferences and writing workshops.', ['Call for papers and selection', 'Online or in-person delivery', 'Published proceedings']] },
];
const ALUR = {
  id: [['Kirim', 'Penulis mengirim naskah dan data diri.'], ['Telaah', 'Editor dan mitra bestari menilai isi naskah.'], ['Perbaiki', 'Penulis merevisi, editor menyunting dan menata letak.'], ['Terbit', 'Karya terbit dan bisa dibaca serta disitasi.']],
  en: [['Submit', 'The author sends the manuscript and their details.'], ['Review', 'Editors and reviewers assess the content.'], ['Revise', 'The author revises; editors edit and typeset.'], ['Publish', 'The work is out, ready to read and cite.']],
};

// Motif sampul, digambar sebagai SVG
const rentang = n => [...Array(n).keys()];
const POLA = {
  busur: rentang(7).map(i => `<circle cx="200" cy="0" r="${30 + i * 28}"/>`).join(''),
  gelombang: rentang(9).map(i => `<path d="M-10 ${20 + i * 20}q28-${26 - i * 2} 55 0t55 0 55 0 55 0"/>`).join(''),
  batang: rentang(10).map(i => `<path d="M${10 + i * 20} 200V${[150, 120, 135, 95, 110, 70, 84, 50, 60, 20][i]}" stroke-width="9"/>`).join(''),
  titik: rentang(64).map(i => { const x = i % 8, y = i >> 3; return `<circle cx="${12 + x * 25}" cy="${12 + y * 25}" r="${1 + (x + 7 - y) * .65}" fill="currentColor" stroke="none"/>`; }).join(''),
  simpul: `<path d="M20 160 70 90 130 130 180 40M70 90 60 20 180 40M130 130 190 180M20 160 130 130"/>` + [[20, 160], [70, 90], [130, 130], [180, 40], [60, 20], [190, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="currentColor" stroke="none"/>`).join(''),
};

function buat(l) {
  const t = T[l], link = (k, s) => '@@/' + alamat(k, l, s);
  const sampul = (x, bawah) => `<span class="sampul" style="--w:${e(x.warna)}" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="3">${POLA[x.pola] ?? POLA.busur}</svg><b>${e(x.judul[l])}</b><small>${e(bawah)}</small></span>`;
  const tanda = x => x.contoh ? `<span class="tanda">${t.contoh}</span>` : '';
  const kartuJ = j => `<li class="kartu" data-kat="${e(j.bidang[l])}" data-teks="${e([j.judul[l], j.ringkas[l], j.bidang[l]].join(' ').toLowerCase())}"><a href="${ojs(j) ? e(ojs(j)) + '/' + l : link('jurnal', j.slug)}">${sampul(j, S.nama)}<h3>${e(j.judul[l])}</h3></a><p>${e(j.ringkas[l])}</p><p class="meta">${e(j.terbit[l])}${tanda(j)}</p></li>`;
  const kartuB = b => { const isi = `${sampul(b, b.penulis)}<h3>${e(b.judul[l])}</h3>`; return `<li class="kartu" data-kat="${e(b.jenis[l])}" data-teks="${e([b.judul[l], b.penulis, b.jenis[l]].join(' ').toLowerCase())}">${b.url ? `<a href="${e(b.url)}">${isi}</a>` : isi}<p>${e(b.penulis)}, ${e(b.tahun)}</p><p class="meta">${e(b.jenis[l])}${b.isbn ? ` · ISBN ${e(b.isbn)}` : ''}${tanda(b)}</p></li>`; };
  const tgl = d => new Date(d + 'T00:00:00Z').toLocaleDateString(l === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const barisA = a => `<li><a href="${link('artikel', a.slug)}"><h3>${e(a.judul[l])}</h3></a><p>${e(a.ringkas[l])}</p><time datetime="${a.tanggal}">${tgl(a.tanggal)}</time></li>`;
  const judul = (h, d, a) => `<div class="judul"><div><h2>${h}</h2>${d ? `<p>${d}</p>` : ''}</div>${a ?? ''}</div>`;
  const kepala = (h, d) => `<header class="kepala lebar"><h1>${h}</h1>${d ? `<p class="lead">${d}</p>` : ''}</header>`;
  const alur = `<section class="alur"><div class="lebar"><h2>${t.alurH}</h2><ol>${ALUR[l].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>`;
  const ajak = `<section class="ajak lebar"><div><h2>${t.ctaH}</h2><p>${t.ctaP}</p></div><a class="tombol" href="${link('kontak')}">${t.kirim}</a></section>`;
  const saring = (d, k, cari) => `<div class="saring" hidden><label><span class="sr">${cari}</span><input type="search" placeholder="${cari}"></label><div class="pil">${[t.semua, ...new Set(d.map(x => x[k][l]))].map((x, i) => `<button type="button" data-kat="${i ? e(x) : ''}" aria-pressed="${!i}">${e(x)}</button>`).join('')}</div></div>`;
  const katalog = (d, k, cari, kartu) => `<section class="lebar bagian katalog">${saring(d, k, cari)}<ul class="rak">${d.map(kartu).join('')}</ul><p class="kosong" role="status" hidden>${t.kosong}</p></section>`;

  const halaman = (k, slug, { h, d = t.desk, isi }) => {
    const l2 = l === 'id' ? 'en' : 'id', lain = '@@/' + alamat(k, l2, slug);
    const abs = x => S.url.replace(/\/$/, '') + '/' + alamat(k, x, slug);
    const nav = Object.entries(t.nav).map(([n, x]) => `<a href="${link(n)}"${n === k ? ' aria-current="page"' : ''}>${x}</a>`).join('');
    const sos = Object.entries(S.media_sosial).filter(([, u]) => u);
    const html = `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h ? e(h) + ' | ' : ''}${e(S.nama)}</title>
<meta name="description" content="${e(d)}">
<meta property="og:title" content="${e(h || S.nama)}">
<meta property="og:description" content="${e(d)}">
${adaContoh ? '<meta name="robots" content="noindex">' : ''}${S.url ? `<link rel="canonical" href="${e(abs(l))}"><link rel="alternate" hreflang="id" href="${e(abs('id'))}"><link rel="alternate" hreflang="en" href="${e(abs('en'))}">` : ''}
<link rel="icon" href="@@/aset/ikon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="@@/aset/gaya.css?v=${versi('gaya.css')}">
</head>
<body>
<a class="lompat" href="#isi">${t.lompat}</a>
<header class="atas"><div class="lebar">
<a class="merek" href="${link('beranda')}"><img src="@@/aset/ikon.svg" alt="" width="34" height="34">${e(S.nama)}</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${t.menu}</button>
<nav id="nav">${nav}<span class="bhs">${[['id', 'Bahasa Indonesia'], ['en', 'English']].map(([x, n]) => `<a href="${x === l ? link(k, slug) : lain}" lang="${x}" hreflang="${x}" title="${n}"${x === l ? ' aria-current="true"' : ''}><img src="@@/aset/bendera-${x}.svg" alt="${n}" width="30" height="20"></a>`).join('')}</span><a class="tombol kecil" href="${link('kontak')}"${k === 'kontak' ? ' aria-current="page"' : ''}>${t.kirim}</a></nav>
</div></header>
<main id="isi">${isi}</main>
<footer><div class="lebar">
<div><strong>${e(S.nama)}</strong><p>${t.desk}</p></div>
<nav aria-label="${t.hal}">${nav}<a href="${link('kontak')}">${t.kontak}</a></nav>
<div>${[S.alamat[l] && `<p>${e(S.alamat[l])}</p>`, S.email && `<p><a href="mailto:${e(S.email)}">${e(S.email)}</a></p>`, wa && `<p><a href="https://wa.me/${wa}">WhatsApp +${wa}</a></p>`, ...sos.map(([n, u]) => `<p><a href="${e(u)}">${e(n)}</a></p>`)].filter(Boolean).join('')}</div>
<p class="hak">© ${new Date().getFullYear()} ${e(S.nama)}</p>
</div></footer>
<script src="@@/aset/skrip.js?v=${versi('skrip.js')}" defer></script>
</body>
</html>
`;
    tulis(alamat(k, l, slug), html);
    peta.push(abs(l));
  };

  halaman('beranda', '', { isi: `
<section class="hero"><div class="lebar"><div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><p class="aksi"><a class="tombol" href="${link('kontak')}">${t.kirim}</a><a class="tautan" href="${link('jurnal')}">${t.lihatJ}</a></p></div>
<div class="tumpuk" aria-hidden="true">${J.slice(0, 3).map(j => sampul(j, S.nama)).join('')}</div></div></section>
<section class="lebar bagian">${judul(t.layH, t.layP)}<ul class="layanan">${LAYANAN.map(x => `<li><a href="${link('layanan')}#${x.k}"><h3>${x[l][0]}</h3></a><p>${x[l][1]}</p></li>`).join('')}</ul></section>
<section class="lebar bagian">${judul(t.nav.jurnal, t.jurP, `<a class="tautan" href="${link('jurnal')}">${t.semuaJ}</a>`)}<ul class="rak">${J.slice(0, 5).map(kartuJ).join('')}</ul></section>
${alur}
<section class="lebar bagian dua"><div>${judul(t.nav.buku, t.bukP, `<a class="tautan" href="${link('buku')}">${t.semuaB}</a>`)}<ul class="rak">${B.slice(0, 3).map(kartuB).join('')}</ul></div>
<div>${judul(t.nav.artikel, t.artP, `<a class="tautan" href="${link('artikel')}">${t.semuaA}</a>`)}<ul class="daftar">${A.slice(0, 3).map(barisA).join('')}</ul></div></section>
${ajak}` });

  halaman('profil', '', { h: t.nav.profil, d: t.prof[0], isi: `${kepala(t.profH)}<section class="lebar prosa">${t.prof.map(x => `<p>${x}</p>`).join('')}</section>
<section class="lebar bagian"><h2>${t.nilH}</h2><ul class="layanan tiga">${t.nil.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></section>
${S.tim.length ? `<section class="lebar bagian"><h2>${t.timH}</h2><ul class="layanan tiga">${S.tim.map(o => `<li><h3>${e(o.nama)}</h3><p>${e(o.peran?.[l])}</p></li>`).join('')}</ul></section>` : ''}${ajak}` });

  halaman('layanan', '', { h: t.nav.layanan, d: t.layP, isi: `${kepala(t.layH, t.layP)}<div class="lebar rinci">${LAYANAN.map(x => `<section id="${x.k}"><h2>${x[l][0]}</h2><div><p>${x[l][1]}</p><ul>${x[l][2].map(y => `<li>${y}</li>`).join('')}</ul><a class="tautan" href="${link('kontak')}?perlu=${x.k}">${l === 'id' ? 'Tanya layanan ini' : 'Ask about this service'}</a></div></section>`).join('')}</div>${alur}${ajak}` });

  halaman('jurnal', '', { h: t.nav.jurnal, d: t.jurP, isi: kepala(t.nav.jurnal, t.jurP) + katalog(J, 'bidang', t.cariJ, kartuJ) + ajak });
  // Jurnal yang sudah ada di OJS: halamannya hanya mengalihkan ke OJS
  for (const j of J.filter(ojs)) tulis(alamat('jurnal', l, j.slug), `<!doctype html><html lang="${l}"><meta charset="utf-8"><title>${e(j.judul[l])}</title><meta http-equiv="refresh" content="0; url=${e(ojs(j))}/${l}"><a href="${e(ojs(j))}/${l}">${e(j.judul[l])}</a></html>\n`);
  for (const j of J.filter(j => !ojs(j))) halaman('jurnal', j.slug, { h: j.judul[l], d: j.ringkas[l], isi: `<article class="lebar rincianJ">${sampul(j, S.nama)}<div><p class="meta"><a href="${link('jurnal')}">${t.semuaJ}</a>${tanda(j)}</p><h1>${e(j.judul[l])}</h1><h2>${t.cakup}</h2><p class="lead">${e(j.ringkas[l])}</p>
<dl><dt>${t.bidang}</dt><dd>${e(j.bidang[l])}</dd><dt>${t.terbit}</dt><dd>${e(j.terbit[l])}</dd><dt>${t.issn}</dt><dd>${e(j.eissn) || t.belum}</dd></dl>
<p class="aksi"><a class="tombol" href="${link('kontak')}?perlu=jurnal&amp;judul=${encodeURIComponent(j.judul[l])}">${t.kirimJ}</a></p></div></article>` });

  halaman('buku', '', { h: t.nav.buku, d: t.bukP, isi: kepala(t.nav.buku, t.bukP) + katalog(B, 'jenis', t.cariB, kartuB) + ajak });

  halaman('artikel', '', { h: t.nav.artikel, d: t.artP, isi: `${kepala(t.nav.artikel, t.artP)}<section class="lebar bagian"><ul class="daftar luas">${A.map(barisA).join('')}</ul></section>` });
  for (const a of A) halaman('artikel', a.slug, { h: a.judul[l], d: a.ringkas[l], isi: `<article class="lebar baca"><h1>${e(a.judul[l])}</h1><time datetime="${a.tanggal}">${tgl(a.tanggal)}</time><div class="prosa">${a.isi[l].map(x => `<p>${e(x)}</p>`).join('')}</div><a class="tautan" href="${link('artikel')}">${t.kembali}</a></article>` });

  const adaKontak = wa || S.email;
  const rincian = [[t.email, S.email, 'mailto:' + S.email], ['WhatsApp', wa && '+' + wa, 'https://wa.me/' + wa], [t.alamat, S.alamat[l]], [t.jam, S.jam[l]]].filter(x => x[1]);
  halaman('kontak', '', { h: t.kontak, d: t.ctaP, isi: `<section class="kontak"><div class="lebar">
<div class="sapa"><h1>${t.kontH}</h1><p class="lead">${adaKontak ? t.kontP : t.ctaP}</p>
${rincian.length ? `<dl>${rincian.map(([a, b, u]) => `<div><dt>${a}</dt><dd>${u ? `<a href="${e(u)}">${e(b)}</a>` : e(b)}</dd></div>`).join('')}</dl>` : ''}
<h2>${t.alurH}</h2><ol>${ALUR[l].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div>
<form id="form" data-wa="${wa}" data-email="${e(S.email)}">
${adaKontak ? '' : `<p class="info">${t.noKon}</p>`}
<fieldset class="penuh"><legend>${t.perlu}</legend><div class="pilih">${[...LAYANAN.map(x => [x.k, x[l][0]]), ['', t.lain]].map(([k, n], i) => `<label><input type="radio" name="perlu" value="${e(n)}" data-k="${k}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset>
<label>${t.nama}<input name="nama" autocomplete="name" required></label>
<label>${t.email}<input name="email" type="email" autocomplete="email" required></label>
<label class="penuh">${t.afil}<input name="institusi" autocomplete="organization"></label>
<label class="penuh">${t.pesan}<small>${t.pesanH}</small><textarea name="pesan" rows="5" required></textarea></label>
<p class="aksi penuh">${wa ? `<button class="tombol" value="wa">${t.viaWa}</button>` : ''}${S.email ? `<button class="tombol${wa ? ' garis' : ''}" value="email">${t.viaEm}</button>` : ''}${adaKontak ? '' : `<button class="tombol" disabled>${t.kirim}</button>`}</p>
</form></div></section>` });
}

rmSync(keluar, { recursive: true, force: true });
mkdirSync(join(keluar, 'en'), { recursive: true });
cpSync(join(akar, 'aset'), join(keluar, 'aset'), { recursive: true });
const peta = [];
buat('id'); buat('en');
if (S.url) writeFileSync(join(keluar, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${peta.map(u => `<url><loc>${e(u)}</loc></url>`).join('')}</urlset>\n`);

console.log(`${peta.length} halaman dibuat di situs/`);
const kurang = ['url', 'email', 'whatsapp'].filter(k => !S[k]);
if (kurang.length) console.log('Belum diisi di data/situs.json: ' + kurang.join(', '));
if (S.ojs?.includes('localhost')) console.log('Alamat ojs masih localhost. Ganti di data/situs.json sebelum situs diterbitkan.');
const c = [...J, ...B].filter(x => x.contoh).length;
if (c) console.log(`${c} jurnal/buku masih berupa contoh. Ganti sebelum situs diterbitkan.`);
