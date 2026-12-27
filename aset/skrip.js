document.documentElement.classList.add('js');

// Sembunyikan index.html dari alamat
if (location.pathname.endsWith('/index.html')) history.replaceState(null, '', location.pathname.slice(0, -10) + location.search + location.hash);

const tombolMenu = document.querySelector('.menu'), nav = document.getElementById('nav');
tombolMenu.addEventListener('click', () => {
  tombolMenu.setAttribute('aria-expanded', nav.classList.toggle('buka'));
});

const katalog = document.querySelector('.katalog');
if (katalog) {
  const input = katalog.querySelector('input'), pil = [...katalog.querySelectorAll('.pil button')], kartu = [...katalog.querySelectorAll('.kartu')];
  let kat = '';
  const saring = () => {
    const kata = input.value.trim().toLowerCase().split(/\s+/);
    let ada = 0;
    for (const k of kartu) {
      const cocok = (!kat || k.dataset.kat === kat) && kata.every(w => k.dataset.teks.includes(w));
      k.hidden = !cocok;
      ada += cocok;
    }
    katalog.querySelector('.kosong').hidden = ada > 0;
  };
  katalog.querySelector('.saring').hidden = false;
  input.addEventListener('input', saring);
  for (const b of pil) b.addEventListener('click', () => {
    kat = b.dataset.kat;
    pil.forEach(x => x.setAttribute('aria-pressed', x === b));
    saring();
  });
}

const form = document.getElementById('form');
if (form) {
  const q = new URLSearchParams(location.search);
  const pilihan = [...form.perlu.options].find(o => o.dataset.k && o.dataset.k === q.get('perlu'));
  if (pilihan) pilihan.selected = true;
  if (q.get('judul')) form.pesan.value = q.get('judul') + '\n\n';
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const d = new FormData(form), { wa, email } = form.dataset;
    const teks = [d.get('pesan').trim(), '', d.get('nama'), d.get('institusi'), d.get('email')].filter((x, i) => i === 1 || x).join('\n');
    const perlu = d.get('perlu');
    if (ev.submitter?.value === 'email' || !wa) {
      if (email) location.href = `mailto:${email}?subject=${encodeURIComponent(perlu)}&body=${encodeURIComponent(teks)}`;
    } else {
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(perlu + '\n\n' + teks)}`, '_blank', 'noopener');
    }
  });
}
