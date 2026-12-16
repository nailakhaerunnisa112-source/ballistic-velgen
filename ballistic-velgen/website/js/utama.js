(() => {
  'use strict';
  // Ganti nomor di sini DAN di index.html bila nomor toko berubah.
  const WA = '6281196206138';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // Menu
  const burger = $('.burger'), menu = $('#menu');
  const tutupMenu = () => { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('buka'); };
  burger.addEventListener('click', () => { const b = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', b); menu.classList.toggle('buka', b); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) tutupMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('buka')) { tutupMenu(); burger.focus(); } });

  // Judul dipecah per kata; pembaca layar tetap membaca kalimat utuh
  $$('[data-a=kata]').forEach(h => {
    const t = h.textContent; h.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = t; h.append(sr);
    const v = document.createElement('span'); v.setAttribute('aria-hidden', 'true');
    t.split(' ').forEach((k, i) => { if (i) v.append(' '); const a = document.createElement('span'), b = document.createElement('span'); a.className = 'kata'; b.textContent = k; b.style.setProperty('--k', i); a.append(b); v.append(a); });
    h.append(v);
  });
  $$('[data-urut]').forEach(u => [...u.children].forEach((c, i) => c.style.setProperty('--i', i % 4)));
  const muncul = $$('[data-a]');
  if ('IntersectionObserver' in window && !tenang) {
    const io = new IntersectionObserver(r => r.forEach(x => { if (x.isIntersecting) { x.target.classList.add('masuk'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -9% 0px', threshold: 0 });
    muncul.forEach(e => io.observe(e));
  } else muncul.forEach(e => e.classList.add('masuk'));
  // Menu aktif
  if ('IntersectionObserver' in window) {
    const nav = new IntersectionObserver(r => r.forEach(x => { const a = $(`#menu a[href="#${x.target.id}"]`); if (a) a.classList.toggle('kini', x.isIntersecting); }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => nav.observe(s));
  }

  // Velg 3D, dimuat setelah halaman tampil
  const kanvas = $('#velg'), panggung = $('.panggung'); let velg = null;
  const adaGL = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2'))); } catch { return false; } };
  const mulai3D = () => {
    try {
      velg = window.Velg3D.init(kanvas, { model: $('[name=model]:checked').value, finish: $('[name=warna]:checked').value, light: innerWidth < 821, still: tenang });
      requestAnimationFrame(() => panggung.classList.add('siap'));
    } catch (e) { velg = null; }
  };
  const muat3D = () => {
    if (!adaGL()) return;
    if (window.Velg3D) return mulai3D();
    const s = document.createElement('script'); s.src = 'js/velg3d.js'; s.onload = mulai3D; document.body.append(s);
  };
  const nanti = () => ('requestIdleCallback' in window ? requestIdleCallback(muat3D, { timeout: 1500 }) : setTimeout(muat3D, 300));
  document.readyState === 'complete' ? nanti() : addEventListener('load', nanti);
  if (matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => velg && velg.pointer(e.clientX / innerWidth * 2 - 1));
  const rakit = $('.rakit');
  rakit.addEventListener('change', e => {
    const m = $('[name=model]:checked'), w = $('[name=warna]:checked');
    if (velg) e.target.name === 'model' ? velg.setModel(m.value) : velg.setFinish(w.value);
    const n = `${m.nextElementSibling.textContent.toLowerCase()}, ${w.nextElementSibling.textContent.toLowerCase()}`;
    $('#nama-rakit').textContent = n; $('#tanya-rakit').href = wa(`Halo Ballistic Velgen, saya cari velg gaya ${n}.\nMobil saya: `);
  });
  rakit.addEventListener('submit', e => e.preventDefault());

  // Animasi yang mengikuti posisi scroll
  const lint = $('#lintasan'), langkah = $$('li', lint), alat = $('.alat'), r1 = $('#rd1'), r2 = $('#rd2'), der = $('#derajat'), stat = $('#status');
  const putar = $('#putar-ban'), tutup = $('.tutup'), rodaB = $('.roda-besar'), kepala = $('.kepala'), atas = $('#ke-atas'), para = $$('[data-geser]');
  let yLalu = scrollY, antre = false;
  const pos = (el, a, b) => { const k = el.getBoundingClientRect(), h = innerHeight; return { p: jepit((h * a - k.top) / (h * (a - b) + k.height * .5)), ada: k.bottom > -80 && k.top < h + 80 }; };
  const gulir = () => {
    antre = false; const y = scrollY;
    kepala.classList.toggle('gulir', y > 8); if (Math.abs(y - yLalu) > 2) atas.hidden = y < innerHeight * 1.2 || y > yLalu;
    if (velg && !tenang && y < innerHeight * 1.3) velg.gulir(y - yLalu); yLalu = y;
    let q = pos(lint, .85, .45);
    if (q.ada) { const p = tenang ? 1 : q.p; lint.style.setProperty('--p', p.toFixed(4)); langkah.forEach((l, i) => l.classList.toggle('sudah', p >= i * .26)); }
    q = pos(alat, .7, .25);
    if (q.ada) {
      const d = tenang ? 0 : 4 * (1 - jepit(q.p * 1.15)); // digambar 3x lebih besar supaya terlihat
      r1.style.transform = `rotate(${d * 3}deg)`; r2.style.transform = `rotate(${-d * 3}deg)`;
      der.textContent = d.toFixed(1).replace('.', ',') + '°'; const ok = d < .05; alat.classList.toggle('lurus', ok); stat.textContent = ok ? 'Sejajar, siap jalan' : 'Roda depan miring ke dalam';
    }
    if (!tenang) {
      const b = putar.ownerSVGElement.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) putar.setAttribute('transform', `rotate(${(-b.top * .02).toFixed(2)} 600 1010)`);
      const t = tutup.getBoundingClientRect(); if (t.top < innerHeight && t.bottom > 0) rodaB.style.setProperty('--r', (-t.top * .16).toFixed(1));
      para.forEach(e => { const k = e.parentElement.getBoundingClientRect(); if (k.bottom > 0 && k.top < innerHeight) e.style.translate = `0 ${((k.top + k.height / 2 - innerHeight / 2) / innerHeight * -e.dataset.geser).toFixed(1)}px`; });
    }
  };
  const minta = () => { if (!antre) { antre = true; requestAnimationFrame(gulir); } };
  addEventListener('scroll', minta, { passive: true }); addEventListener('resize', minta); gulir();
  atas.addEventListener('click', () => scrollTo({ top: 0, behavior: tenang ? 'auto' : 'smooth' }));

  // Katalog: saring warna dan kartu 3D
  const rak = $('.rak');
  $$('.saring button').forEach(b => b.addEventListener('click', () => {
    $$('.saring button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('li', rak).forEach(l => { l.hidden = b.dataset.s !== 'semua' && !l.dataset.w.includes(b.dataset.s); l.classList.add('masuk'); });
  }));
  if (!tenang && matchMedia('(hover:hover)').matches) $$('.bingkai', rak).forEach(b => {
    b.addEventListener('pointermove', e => { const k = b.getBoundingClientRect(); b.style.setProperty('--ry', ((e.clientX - k.left) / k.width - .5) * 12 + 'deg'); b.style.setProperty('--rx', (.5 - (e.clientY - k.top) / k.height) * 10 + 'deg'); });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); });
  });

  // Ukuran ban
  const L = $('#lebar-ban'), P = $('#profil-ban'), R = $('#ring-ban');
  const ban = () => {
    const k = `${L.value}/${P.value} R${R.value}`;
    $('#kode-svg').textContent = k;
    $('#arti').textContent = `Telapak selebar ${L.value} mm, dinding ban setinggi ${Math.round(L.value * P.value / 100)} mm, untuk velg ${R.value} inci.`;
    $('#cek-ban').href = wa(`Halo Ballistic Velgen, saya mau cek stok dan harga ban ${k}.\nMobil saya: \nJumlah: `);
  };
  [L, P, R].forEach(s => s.addEventListener('change', ban)); ban();
  $('#form-ban').addEventListener('submit', e => e.preventDefault());

  // Galeri
  const kotak = $('#kotak'), foto = $$('.kisi button'); let kini = 0;
  const lihat = i => { kini = (i + foto.length) % foto.length; const s = $('img', foto[kini]), g = $('img', kotak); g.src = s.src; g.alt = s.alt; $('p', kotak).textContent = s.alt; };
  foto.forEach((f, i) => f.addEventListener('click', () => { lihat(i); kotak.showModal(); }));
  kotak.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) lihat(kini + +b.dataset.g); else if (e.target === kotak || e.target.closest('.tutup-foto')) kotak.close(); });
  kotak.addEventListener('keydown', e => { if (e.key === 'ArrowRight') lihat(kini + 1); if (e.key === 'ArrowLeft') lihat(kini - 1); });

  // Ulasan
  const rel = $('#rel'), geser = d => rel.scrollBy({ left: d * 398, behavior: tenang ? 'auto' : 'smooth' });
  $('#u-kiri').addEventListener('click', () => geser(-1)); $('#u-kanan').addEventListener('click', () => geser(1));

  // Status buka, dihitung dengan waktu Tegal (WIB)
  try {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const v = t => f.find(x => x.type === t).value, m = +v('hour') % 24 * 60 + +v('minute'), mg = v('weekday') === 'Sun', b = mg ? 600 : 540, t = mg ? 1020 : 1080, el = $('#buka');
    el.textContent = m >= b && m < t ? `Sekarang buka, sampai pukul ${mg ? '17.00' : '18.00'}.` : 'Sekarang tutup. Chat tetap bisa dikirim, dibalas saat toko buka.';
    el.hidden = false;
  } catch {}

  // Peta dimuat saat diminta
  $('#muat-peta').addEventListener('click', () => {
    const f = document.createElement('iframe'); f.title = 'Peta lokasi Ballistic Velgen Tegal'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://maps.google.com/maps?q=Ballistic%20Velgen%20-%20Toko%20Velg%20dan%20Ban%20Mobil%20Tegal&ll=-6.8548995,109.1413774&z=16&hl=id&output=embed';
    $('#peta').replaceChildren(f);
  });

  // FAQ dengan buka-tutup halus
  if (!tenang) $$('details').forEach(d => {
    const isi = $('div', d); let an;
    $('summary', d).addEventListener('click', e => {
      e.preventDefault(); if (an) an.cancel(); const buka = !d.open; if (buka) d.open = true; const h = isi.scrollHeight;
      an = isi.animate({ height: buka ? ['0px', h + 'px'] : [h + 'px', '0px'] }, { duration: 320, easing: 'cubic-bezier(.2,.75,.2,1)' });
      an.onfinish = () => { if (!buka) d.open = false; an = null; };
    });
  });

  // Formulir ke WhatsApp
  const fw = $('#form-wa'), mob = $('#f-mobil'), gal = $('#e-mobil');
  const salah = s => { gal.hidden = !s; mob.classList.toggle('salah', s); mob.setAttribute('aria-invalid', s); };
  mob.addEventListener('input', () => { if (mob.value.trim()) salah(false); });
  fw.addEventListener('submit', e => {
    e.preventDefault(); if (!mob.value.trim()) { salah(true); mob.focus(); return; }
    const c = $('#f-catatan').value.trim();
    window.open(wa(`Halo Ballistic Velgen.\nMobil: ${mob.value.trim()}\nButuh: ${$('#f-butuh').value}${c ? `\nCatatan: ${c}` : ''}`), '_blank', 'noopener');
  });
})();
