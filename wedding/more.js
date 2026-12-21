(function () {
  var L = function (k) { return D[k] || (D[k] = []); };
  // [kunci, label, tipe atau daftar pilihan]
  var S = {
    guests: [['name','Nama'],['side','Pihak',['Pria','Wanita']],['group','Kelompok',['Keluarga','Teman','Rekan kerja','VIP']],['phone','No. HP'],['invite','Undangan',['Belum dikirim','Terkirim']],['rsvp','RSVP',['Belum','Hadir','Tidak Hadir']],['pax','Jumlah orang','number'],['note','Catatan']],
    rundown: [['time','Jam','time'],['act','Kegiatan'],['pic','Penanggung jawab'],['loc','Lokasi'],['contact','Kontak darurat/vendor'],['gear','Perlengkapan'],['backup','Rencana cadangan'],['status','Status',['Belum','Berlangsung','Selesai']]],
    gifts: [['name','Pemberi'],['type','Jenis',['Uang','Barang']],['amt','Nilai (Rp)','number'],['desc','Deskripsi'],['date','Tanggal','date']],
    items: [['name','Barang'],['cat','Jenis',['Seserahan','Mahar']],['qty','Jumlah','number'],['est','Estimasi (Rp)','number'],['actual','Harga asli (Rp)','number'],['store','Toko'],['who','Petugas'],['status','Status',['Belum dibeli','Dibeli']],['photo','Link foto']],
    tables: [['name','Nama/nomor'],['shape','Bentuk',['Bundar','Persegi','Panggung','Pintu masuk','Area VIP','Area Keluarga']],['cap','Kapasitas','number']]
  };
  var find = function (k, id) { return L(k).find(function (x) { return x.id === id; }); };
  var btn = function (a, t, k, id) { return '<button data-m="' + a + '" data-k="' + (k || '') + '" data-id="' + esc(id || '') + '">' + t + '</button>'; };
  var pax = function (g) { return Number(g.pax) || 1; };
  function ids() { Object.keys(S).forEach(function (k) { L(k).forEach(function (x) { if (!x.id) x.id = mk({}).id; }); }); }
  function table(k, list, extra) {
    return '<div class="card scroll"><table><tr>' + S[k].map(function (f) { return '<th>' + f[1]; }).join('') + '<th></tr>' + list.map(function (x) {
      return '<tr>' + S[k].map(function (f) { return '<td>' + esc(x[f[0]]); }).join('') + '<td>' + btn('edit', 'Ubah', k, x.id) + btn('del', 'Hapus', k, x.id) + (extra ? extra(x) : '');
    }).join('') + '</table></div>';
  }
  var head = function (t, k) { return '<h1>' + t + '</h1><p>' + btn('edit', '+ Tambah', k) + ' ' + btn('csv', 'Ekspor Excel (CSV)', k) + '</p>'; };

  V.Tamu = function () {
    ids(); var g = L('guests'), yes = g.filter(function (x) { return x.rsvp === 'Hadir'; }), n = yes.reduce(function (a, x) { return a + pax(x); }, 0);
    return head('Tamu & RSVP', 'guests') + '<p>' + btn('rsvp', 'Ambil RSVP dari undangan') + '</p><div class="grid">' + card('Diundang', g.length) + card('Akan hadir', n + ' orang') + card('Porsi katering', Math.ceil(n * 1.1), 'Sudah termasuk cadangan 10%') + card('Sudah check-in', g.filter(function (x) { return x.in; }).length) + '</div>' +
      table('guests', g, function (x) { return btn('in', x.in ? '✓ Hadir' : 'Check-in', 'guests', x.id) + btn('qr', 'QR', 'guests', x.id); });
  };
  V.Meja = function () {
    ids(); var t = L('tables');
    return head('Denah kursi', 'tables') + '<p>' + btn('print', 'Cetak') + '</p><div class="card scroll"><div id="floor" style="position:relative;width:900px;height:500px">' + t.map(function (m, i) {
      var sit = L('guests').filter(function (g) { return g.table === m.id; }), used = sit.reduce(function (a, g) { return a + pax(g); }, 0);
      return '<div data-drag="' + esc(m.id) + '" style="position:absolute;left:' + (m.x == null ? (i % 6) * 145 : +m.x) + 'px;top:' + (m.y == null ? Math.floor(i / 6) * 135 : +m.y) + 'px;width:125px;min-height:100px;padding:8px;border:2px solid var(--gold);border-radius:' + (m.shape === 'Bundar' ? '60px' : '8px') + ';text-align:center;font-size:.75rem;cursor:move;touch-action:none;background:var(--card)"><b>' + esc(m.name) + '</b><br>' + (Number(m.cap) ? used + '/' + esc(m.cap) + (used > m.cap ? ' ⚠️' : '') : esc(m.shape)) + '<br>' + sit.map(function (g) { return esc(g.name); }).join(', ') + '</div>';
    }).join('') + '</div></div><div class="card"><h2>Tempatkan tamu</h2>' + L('guests').map(function (g) {
      return '<div>' + esc(g.name) + ' <select data-seat="' + esc(g.id) + '"><option value="">Belum ada meja</option>' + t.filter(function (m) { return Number(m.cap); }).map(function (m) { return '<option value="' + esc(m.id) + '"' + (g.table === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>';
    }).join('') + '</div>';
  };
  V['Hari H'] = function () { ids(); return head('Rundown hari H', 'rundown') + table('rundown', L('rundown').slice().sort(function (a, b) { return String(a.time).localeCompare(b.time); })); };
  V.Hadiah = function () { ids(); return head('Hadiah', 'gifts') + table('gifts', L('gifts')) + head('Seserahan & mahar', 'items') + table('items', L('items')); };
  V.Laporan = function () {
    var r = WS.calc(D.tx), b = WS.budget(L('exp'), D.tx), sum = function (k, f) { return L(k).reduce(function (a, x) { return a + (Number(x[f]) || 0); }, 0); }, year = {};
    Object.keys(r.months).forEach(function (m) { var y = year[m.slice(0, 4)] || (year[m.slice(0, 4)] = [0, 0]); y[0] += r.months[m].in; y[1] += r.months[m].out; });
    return '<h1>Laporan</h1><p>' + btn('print', 'Cetak / simpan PDF') + ' ' + btn('ledger', 'Ekspor transaksi (CSV)') + '</p><div class="grid">' + card('Terkumpul', rp(r.collected)) + card('Saldo', rp(r.balance)) + card('Biaya', rp(b.value)) + card('Belum dibayar', rp(b.due)) + card('Hadiah uang', rp(sum('gifts', 'amt'))) + card('Belanja seserahan/mahar', rp(sum('items', 'actual'))) + '</div><div class="card"><h2>Tahunan</h2>' + Object.keys(year).map(function (y) { return '<div>' + esc(y) + ': masuk ' + rp(year[y][0]) + ', keluar ' + rp(year[y][1]) + '</div>'; }).join('') + '</div>';
  };
  var chat = '';
  V['Asisten AI'] = function () { return '<h1>Asisten AI</h1><p class="dim">Ringkasan anggaran, tugas, vendor, dan jumlah tamu dikirim ke layanan AI. Nama dan nomor tamu tidak dikirim.</p><div class="card"><textarea id="ask" rows="3" style="width:100%;box-sizing:border-box;font:inherit;color:inherit;background:var(--card)" placeholder="Apa yang harus saya prioritaskan bulan ini?"></textarea><p>' + btn('ai', 'Tanya') + '</p><div style="white-space:pre-wrap">' + esc(chat) + '</div></div>'; };

  function form(k, x) {
    modal(x ? 'Ubah' : 'Tambah', S[k].map(function (f) {
      var v = x ? x[f[0]] : '';
      return Array.isArray(f[2]) ? '<label>' + f[1] + '<select name="' + f[0] + '">' + f[2].map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>' : fld(f[1], f[0], v, f[2], f[2] === 'number' ? 'min="0" step="1"' : f === S[k][0] ? 'required' : '');
    }).join(''), function (o) {
      S[k].forEach(function (f) { if (f[2] === 'number') o[f[0]] = Number(o[f[0]]) || 0; });
      if (x) Object.assign(x, o); else { o.id = mk({}).id; L(k).push(o); }
      save(); render();
    });
  }
  function csv(name, rows) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n')], { type: 'text/csv' }));
    a.download = name + '.csv'; a.click();
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('button[data-m]');
    if (!b) return;
    var a = b.dataset.m, k = b.dataset.k, x = b.dataset.id ? find(k, b.dataset.id) : null, db = window.UVDB;
    if (a === 'edit') form(k, x);
    if (a === 'del' && confirm('Hapus data ini?')) { L(k).splice(L(k).indexOf(x), 1); save(); render(); }
    if (a === 'in') { x.in = x.in ? '' : new Date().toISOString(); save(); render(); }
    if (a === 'print') window.print();
    if (a === 'csv') csv(k, [S[k].map(function (f) { return f[1]; })].concat(L(k).map(function (r) { return S[k].map(function (f) { return r[f[0]]; }); })));
    if (a === 'ledger') csv('transaksi', [['Tanggal','Jenis','Jumlah','Kontributor','Kategori','Catatan']].concat(D.tx.map(function (t) { return [t.date, TYPE[t.type], t.amt, t.who, t.cat, t.note]; })));
    if (a === 'qr') {
      var base = D.invite || prompt('Alamat undangan (https://.../undangan/nama/)');
      if (!base) return;
      if (!/^https:\/\//.test(base)) return toast('Alamat harus diawali https://');
      D.invite = base; save();
      var url = base + (base.indexOf('?') < 0 ? '?' : '&') + 'to=' + encodeURIComponent(x.name);
      modal('QR ' + esc(x.name), '<div id="qr" style="background:#fff;padding:12px;justify-self:center"></div><p style="word-break:break-all">' + esc(url) + '</p>', function () {});
      if (window.QRCode) new QRCode($('qr'), url);
    }
    if (a === 'rsvp') {
      if (!db) return toast('Supabase belum tersambung.');
      var slug = prompt('Kode unik undangan (sama dengan di builder, tab Online)', D.slug || '');
      if (!slug) return;
      var r = await db.rpc('ambil_rsvp', { p_slug: slug });
      if (r.error) return alert(r.error.message);
      D.slug = slug;
      r.data.forEach(function (u) {
        var g = L('guests').find(function (y) { return y.name.toLowerCase() === u.nama.toLowerCase(); });
        if (!g) L('guests').push(g = { id: mk({}).id, name: u.nama, side: '', note: 'Dari RSVP' });
        g.rsvp = u.hadir; g.pax = u.hadir === 'Hadir' ? u.jumlah || 1 : 0;
      });
      save(); render(); toast(r.data.length + ' RSVP diambil');
    }
    if (a === 'ai') {
      if (!db) return toast('Supabase belum tersambung.');
      var q = $('ask').value.trim();
      if (!q) return;
      chat = 'Berpikir...'; render();
      var bud = WS.budget(L('exp'), D.tx), res = await db.functions.invoke('ai', { body: { question: q, context: { hariIni: today(), acara: D.p.date, target: D.p.target, anggaran: D.budget, tabungan: WS.calc(D.tx).balance, biaya: bud.value, belumBayar: bud.due, kategori: bud.cats, tugas: L('tasks').map(function (t) { return [t.title, t.due, t.status]; }), vendor: L('vendors').map(function (v) { return [v.name, v.cat, v.status, v.quote]; }), tamuHadir: L('guests').filter(function (g) { return g.rsvp === 'Hadir'; }).length, tamu: L('guests').length } } });
      chat = res.error ? 'Gagal. Pastikan fungsi "ai" sudah di-deploy dan kamu admin.' : res.data.answer; render();
    }
  });
  document.addEventListener('change', function (e) {
    var id = e.target.dataset.seat;
    if (!id) return;
    var g = find('guests', id), m = find('tables', e.target.value);
    if (m && L('guests').filter(function (y) { return y !== g && y.table === m.id; }).reduce(function (a, y) { return a + pax(y); }, 0) + pax(g) > m.cap) { toast('Meja penuh.'); return render(); }
    g.table = m ? m.id : ''; save(); render();
  });
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('[data-drag]');
    if (!el) return;
    var dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop;
    var move = function (ev) { el.style.left = Math.max(0, Math.min(775, ev.clientX - dx)) + 'px'; el.style.top = Math.max(0, Math.min(400, ev.clientY - dy)) + 'px'; };
    var up = function () { removeEventListener('pointermove', move); removeEventListener('pointerup', up); var m = find('tables', el.dataset.drag); m.x = el.offsetLeft; m.y = el.offsetTop; save(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  var css = document.createElement('style');
  css.textContent = '@media print{.side,button,select{display:none!important}.wp{display:block}}';
  document.head.append(css);
  render();
})();
