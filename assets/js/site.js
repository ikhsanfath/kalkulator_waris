/*
 * Ummativerse: bilah atas, kaki halaman, dan daftar layanan.
 * Untuk menambah layanan baru, cukup tambah satu baris di MODULES lalu buat foldernya.
 * Pemakaian di tiap halaman: sisipkan elemen div dengan id uv-bar, lalu panggil skrip ini
 * dengan atribut data-root (jalur ke akar situs, misalnya ../) dan data-active (id layanan).
 * Contoh lengkapnya ada di README.md.
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var root = (me && me.getAttribute('data-root')) || '';
  var active = (me && me.getAttribute('data-active')) || '';

  var GROUPS = ['Ibadah dan ilmu', 'Pernikahan dan keluarga', 'Kreasi dan belanja'];

  // ready: true = sudah bisa dipakai. href relatif terhadap akar situs.
  var MODULES = [
    { id: 'quran', nama: 'Al-Qur’an Al-Majid', href: 'quran/', ready: true, group: GROUPS[0],
      desc: 'Baca dan dengarkan Al-Qur’an kata per kata, lengkap dengan arti dan ilustrasi bergerak.' },
    { id: 'ruang-bintang', nama: 'Ruang Bintang Islam', href: 'ruang-bintang/', ready: true, group: GROUPS[0],
      desc: 'Jadwal salat, arah kiblat, globe realtime, simulasi hilal, kalender Hijriah, dan perkiraan hari raya.' },
    { id: 'waris', nama: 'Kalkulator Waris', href: 'waris/', ready: true, group: GROUPS[0],
      desc: 'Hitung pembagian warisan menurut hukum Islam. Atur harta dan keluarga, hasil langsung muncul.' },
    { id: 'zakat', nama: 'Kalkulator Zakat', href: 'zakat/', ready: true, group: GROUPS[0],
      desc: 'Hitung zakat penghasilan, emas, perdagangan, pertanian, ternak, dan fitrah.' },
    { id: 'haid', nama: 'Haid Tracker', href: 'haid/', ready: true, group: GROUPS[0],
  desc: 'Catat siklus haid dan bantu memahami hukum ibadah yang berkaitan.' },
    { id: 'undangan', nama: 'Undangan Digital', href: 'undangan/', ready: true, group: GROUPS[1],
      desc: 'Buat undangan gratis untuk pernikahan, lamaran, Idul Fitri atau Idul Adha, dan aqiqah.' },
    { id: 'wedding', nama: 'Wedding Planner dan Dashboard', href: 'wedding/', ready: true, group: GROUPS[1],
      desc: 'Rencanakan pernikahan lengkap dengan dashboard anggaran dan daftar tugas.' },
    { id: 'talk', nama: 'Before Wedding Talk', href: 'wedding-talk/', ready: true, group: GROUPS[1],
      desc: 'Daftar periksa obrolan penting sebelum menikah bersama calon pasangan.' },
    { id: 'cerita', nama: 'Buku Cerita Bergambar', href: 'cerita/', ready: true, group: GROUPS[2],
      desc: 'Buku cerita bergambar islami untuk dibaca bersama anak.' },
    { id: 'video', nama: 'Video Animasi', ready: false, group: GROUPS[2],
      desc: 'Video animasi islami untuk belajar dan menghibur.' },
    { id: 'market', nama: 'Marketplace Produk Digital', ready: false, group: GROUPS[2],
      desc: 'Pasar produk digital muslim: template, e-book, dan lainnya.' }
  ];

  // Ikon garis 24x24
  var ICON = {
    quran: '<path d="M12 7C10 5 7 4.5 3 5v13c4-.5 7 0 9 2 2-2 5-2.5 9-2V5c-4-.5-7 0-9 2zM12 7v13"/>',
    'ruang-bintang': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    waris: '<path d="M12 4v16M6 20h12M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    zakat: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    haid: '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3z"/>',
    undangan: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    wedding: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    talk: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    cerita: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    market: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>'
  };
  var svg = function (id, size, sw) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[id] + '</svg>';
  };
  var LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><g><path fill="#fff" d="M12 24L22 8L32 24V60A18 18 0 0 0 68 60V24L78 8L88 24V60A38 38 0 0 1 12 60Z"/><polygon fill="#E0A94A" points="50.0,26.0 52.0,38.2 57.1,35.9 54.8,41.0 67.0,43.0 54.8,45.0 57.1,50.1 52.0,47.8 50.0,60.0 48.0,47.8 42.9,50.1 45.2,45.0 33.0,43.0 45.2,41.0 42.9,35.9 48.0,38.2"/></g></svg>';

  var ready = MODULES.filter(function (m) { return m.ready; });

  function bar() {
    var el = document.getElementById('uv-bar');
    if (!el) return;
    el.className = 'uv-bar';
    el.innerHTML = '<div class="uv-in"><a class="uv-brand" href="' + (root || './') + '">' + LOGO + '<span>ummativerse</span></a>' +
      '<a href="' + root + 'akun/" style="margin-left:auto;margin-right:12px;color:inherit">Akun</a>' +
      '<details class="uv-menu"><summary>Semua layanan</summary><nav class="uv-panel" aria-label="Layanan Ummativerse">' +
      '<a href="' + (root || './') + '">Beranda</a>' +
      GROUPS.map(function (g) {
        var ms = ready.filter(function (m) { return m.group === g; });
        return ms.length ? '<p>' + g + '</p>' + ms.map(function (m) { return '<a href="' + root + m.href + '"' + (m.id === active ? ' aria-current="page"' : '') + '>' + svg(m.id, 20) + m.nama + '</a>'; }).join('') : '';
      }).join('') +
      '</nav></details></div>';
    var menu = el.querySelector('.uv-menu');
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  }

  function foot() {
    var el = document.createElement('div');
    el.className = 'uv-foot';
    el.innerHTML = '<div class="uv-in"><div><b>ummativerse</b><p>One stop web for ummah. Layanan gratis. Daftar akun untuk menyimpan data. <a href="' + root + 'privasi/" style="color:inherit">Kebijakan Privasi</a></p></div>' +
      '<div class="uv-fl"><a href="' + (root || './') + '">Beranda</a>' +
      ready.map(function (m) { return '<a href="' + root + m.href + '">' + m.nama + '</a>'; }).join('') + '</div>' +
      '<p class="uv-small">Semua alat hanya membantu perhitungan dan informasi. Bukan pengganti fatwa ulama, putusan pengadilan, atau penetapan resmi pemerintah. © ' + new Date().getFullYear() + ' Ummativerse</p></div>';
    document.body.appendChild(el);
  }

  var fav = [];
  try { fav = JSON.parse(localStorage.getItem('uv-fav')) || []; } catch (e) {}
  var filter = 'Semua', q = '';

  function card(m) {
    var on = fav.indexOf(m.id) > -1;
    var inner = '<span class="ic">' + svg(m.id, 26) + '</span><h3>' + m.nama + '</h3><p>' + m.desc + '</p>';
    if (!m.ready) return '<div class="card soon">' + inner + '<span class="chip">Segera hadir</span></div>';
    return '<div class="card ready"><a href="' + root + m.href + '">' + inner + '</a>' +
      '<button type="button" class="pin" data-id="' + m.id + '" aria-pressed="' + on + '" aria-label="Favoritkan ' + m.nama + '">' + (on ? '★' : '☆') + '</button></div>';
  }

  function list() {
    var el = document.getElementById('uv-grid');
    var found = MODULES.filter(function (m) {
      return (filter === 'Semua' || m.group === filter) && (m.nama + ' ' + m.desc).toLowerCase().indexOf(q) > -1;
    });
    var group = function (title, ms) { return ms.length ? '<section class="grp"><h2>' + title + '</h2><div class="cards">' + ms.map(card).join('') + '</div></section>' : ''; };
    var favs = found.filter(function (m) { return m.ready && fav.indexOf(m.id) > -1; });
    el.innerHTML = found.length
      ? group('Favorit Anda', favs) + GROUPS.map(function (g) { return group(g, found.filter(function (m) { return m.group === g && favs.indexOf(m) < 0; })); }).join('')
      : '<p class="empty">Belum ada layanan yang cocok. Coba kata lain, misalnya “zakat” atau “nikah”.</p>';
  }

  function grid() {
    var el = document.getElementById('uv-grid');
    if (!el) return;
    var tabs = document.getElementById('uv-tabs');
    tabs.innerHTML = ['Semua'].concat(GROUPS).map(function (g) { return '<button type="button" aria-pressed="' + (g === filter) + '">' + g + '</button>'; }).join('');
    tabs.onclick = function (e) {
      var t = e.target.closest('button'); if (!t) return;
      filter = t.textContent;
      [].forEach.call(tabs.children, function (c) { c.setAttribute('aria-pressed', c === t); });
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(list); else list();
    };
    document.getElementById('uv-q').oninput = function (e) { q = e.target.value.trim().toLowerCase(); list(); };
    el.onclick = function (e) {
      var p = e.target.closest('.pin'); if (!p) return;
      var id = p.getAttribute('data-id'), i = fav.indexOf(id);
      if (i < 0) fav.push(id); else fav.splice(i, 1);
      try { localStorage.setItem('uv-fav', JSON.stringify(fav)); } catch (err) {}
      list();
      var n = el.querySelector('.pin[data-id="' + id + '"]'); if (n) n.focus();
    };
    list();
  }

  window.UV = { modules: MODULES, groups: GROUPS };
  function init() { grid(); foot(); }
  bar(); // elemen #uv-bar selalu ada tepat di atas skrip ini
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
