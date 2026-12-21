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
    { id: 'cerita', nama: 'Buku Cerita Bergambar', ready: false, group: GROUPS[2],
      desc: 'Buku cerita bergambar islami untuk dibaca bersama anak.' },
    { id: 'video', nama: 'Video Animasi', ready: false, group: GROUPS[2],
      desc: 'Video animasi islami untuk belajar dan menghibur.' },
    { id: 'market', nama: 'Marketplace Produk Digital', ready: false, group: GROUPS[2],
      desc: 'Pasar produk digital muslim: template, e-book, dan lainnya.' }
  ];

  // Ikon garis 24x24
  var ICON = {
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
  var LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#ffffff" fill-opacity=".14"/><g transform="translate(13 15) scale(1.6)" fill="none" stroke="#f2b53a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="M18 2v4M16 4h4"/></g></svg>';

  var ready = MODULES.filter(function (m) { return m.ready; });

  function bar() {
    var el = document.getElementById('uv-bar');
    if (!el) return;
    el.className = 'uv-bar';
    el.innerHTML = '<div class="uv-in"><a class="uv-brand" href="' + (root || './') + '">' + LOGO + 'Ummativerse</a>' +
      '<details class="uv-menu"><summary>Menu</summary><nav class="uv-panel" aria-label="Layanan Ummativerse">' +
      '<a href="' + (root || './') + '">Beranda</a>' +
      GROUPS.map(function (g) {
        var ms = ready.filter(function (m) { return m.group === g; });
        return ms.length ? '<p>' + g + '</p>' + ms.map(function (m) { return '<a href="' + root + m.href + '"' + (m.id === active ? ' aria-current="page"' : '') + '>' + m.nama + '</a>'; }).join('') : '';
      }).join('') +
      '</nav></details></div>';
    var menu = el.querySelector('.uv-menu');
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  }

  function foot() {
    var el = document.createElement('div');
    el.className = 'uv-foot';
    el.innerHTML = '<div class="uv-in"><div><b>Ummativerse</b><p>One stop web for ummah. Layanan yang tersedia saat ini gratis dan tanpa akun.</p></div>' +
      '<div class="uv-fl"><a href="' + (root || './') + '">Beranda</a>' +
      ready.map(function (m) { return '<a href="' + root + m.href + '">' + m.nama + '</a>'; }).join('') + '</div>' +
      '<p class="uv-small">Semua alat hanya membantu perhitungan dan informasi. Bukan pengganti fatwa ulama, putusan pengadilan, atau penetapan resmi pemerintah. © ' + new Date().getFullYear() + ' Ummativerse</p></div>';
    document.body.appendChild(el);
  }

  function card(m) {
    var inner = '<span class="ic">' + svg(m.id, 26) + '</span><span class="tx"><h3>' + m.nama + '</h3><p>' + m.desc + '</p></span>' +
      '<span class="chip">' + (m.ready ? 'Siap dipakai' : 'Segera hadir') + '</span>';
    return m.ready
      ? '<a class="card ready" href="' + root + m.href + '">' + inner + '</a>'
      : '<div class="card soon" aria-disabled="true">' + inner + '</div>';
  }

  function grid() {
    var el = document.getElementById('uv-grid');
    if (!el) return;
    el.innerHTML = GROUPS.map(function (g) {
      var ms = MODULES.filter(function (m) { return m.group === g; })
        .sort(function (a, b) { return (b.ready ? 1 : 0) - (a.ready ? 1 : 0); });
      return '<div class="grp"><h2>' + g + '</h2><div class="cards">' + ms.map(card).join('') + '</div></div>';
    }).join('');
    var c = document.getElementById('uv-count');
    if (c) c.innerHTML = '<b>' + ready.length + '</b> layanan siap dipakai <span>dan</span> <b>' + (MODULES.length - ready.length) + '</b> segera hadir';
  }

  window.UV = { modules: MODULES, groups: GROUPS };
  function init() { grid(); foot(); }
  bar(); // elemen #uv-bar selalu ada tepat di atas skrip ini
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
