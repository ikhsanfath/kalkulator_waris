(function () {
  var db = window.UVDB, all = [], admin = false, note = db ? 'Memuat...' : 'Supabase belum tersambung.';
  var ST = ['Kandidat', 'Shortlist', 'Dipilih', 'Dipesan', 'Ditolak'], TS = ['Belum', 'Dikerjakan', 'Menunggu', 'Selesai', 'Batal'];
  var TPL = [[12,'Tentukan anggaran dan konsep','Lainnya'],[12,'Pesan venue','Venue'],[9,'Pilih WO','Wedding Organizer'],[8,'Pilih katering','Catering & Konsumsi'],[8,'Pilih foto & video','Foto & Video'],[6,'Gaun dan jas','Gaun & Jas'],[6,'Pilih MUA','MUA'],[4,'Pilih dekorasi','Dekorasi'],[3,'Susun daftar tamu','Undangan'],[3,'Urus dokumen nikah / KUA','Lainnya'],[2,'Siapkan mahar dan seserahan','Mahar'],[2,'Pesan souvenir','Souvenir'],[1,'Sebar undangan','Undangan'],[1,'Lunasi vendor','Lainnya'],[0,'Susun rundown dan koordinasi keluarga','Lainnya']];
  var opt = function (l, n, a, v) { return '<label>' + l + '<select name="' + n + '">' + a.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'; };
  var area = function (l, n, v) { return '<label>' + l + '<textarea name="' + n + '" rows="3" style="font:inherit;color:inherit;background:var(--card)">' + esc(v) + '</textarea></label>'; };
  var btnv = function (a, id, t, cls) { return '<button data-v="' + a + '" data-id="' + esc(id) + '" class="' + (cls || '') + '">' + t + '</button>'; };
  var link = function (u, t) { return /^https?:\/\//i.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a> ' : ''; };
  var mine = function () { return D.vendors || (D.vendors = []); }, tasks = function () { return D.tasks || (D.tasks = []); };
  var find = function (a, id) { return a.find(function (x) { return String(x.id) === id; }); };
  function done() { save(); render(); }

  function card1(v) {
    var wa = String(v.whatsapp || '').replace(/\D/g, '').replace(/^0/, '62');
    return '<div class="card">' + (v.photos || []).slice(0, 1).map(function (u) { return '<img src="' + esc(u) + '" alt="" style="width:100%;height:170px;object-fit:cover;border-radius:10px">'; }).join('') +
      '<h2>' + esc(v.name) + '</h2><div class="dim">' + esc(v.category) + ' · ' + esc(v.city) + (v.published ? '' : ' · disembunyikan') + '</div><div>' + (v.price_from ? 'Mulai ' + rp(v.price_from) : 'Harga hubungi vendor') + '</div>' +
      '<p>' + btnv('view', v.id, 'Detail') + ' ' + btnv('pick', v.id, 'Simpan', 'pri') + (admin ? ' ' + btnv('edit', v.id, 'Ubah') + ' ' + btnv('drop', v.id, 'Hapus') : '') + '</p>' +
      (wa ? link('https://wa.me/' + wa, 'WhatsApp') : '') + link(v.website, 'Website') + link(v.instagram, 'Instagram') + link(v.portfolio, 'Portofolio') + '</div>';
  }
  V.Vendor = function () {
    return '<h1>Vendor</h1>' + (admin ? '<p><button class="pri" data-v="new">+ Vendor direktori (admin)</button></p>' : '') +
      '<div class="card scroll"><h2>Vendor saya</h2><button data-v="own">+ Tambah sendiri</button><table>' + mine().slice().sort(function (a, b) { return a.cat.localeCompare(b.cat); }).map(function (m) {
        return '<tr><td>' + esc(m.name) + '<td>' + esc(m.cat) + '<td>' + esc(m.status) + '<td>' + rp(m.contract || m.quote || 0) + '<td>' + esc(m.note) + '<td>' + btnv('mine', m.id, 'Ubah');
      }).join('') + '</table></div><h2>Direktori</h2>' + (note ? '<p class="dim">' + esc(note) + '</p>' : '') + '<div class="grid">' + all.map(card1).join('') + '</div>';
  };
  // Vendor Dipilih/Dipesan otomatis masuk Anggaran.
  function toBudget(m) {
    var ex = D.exp || (D.exp = []), i = ex.findIndex(function (x) { return x.vid === m.id; }), on = m.status === 'Dipilih' || m.status === 'Dipesan';
    if (i < 0) { if (on) ex.push({ vid: m.id, title: m.name, vendor: m.name, cat: m.cat, est: m.quote, actual: m.contract, terms: [] }); }
    else if (!ex[i].terms.length) { if (on) Object.assign(ex[i], { est: m.quote, actual: m.contract, cat: m.cat }); else ex.splice(i, 1); }
    else toast('Sudah ada jadwal bayar. Ubah nilainya di tab Anggaran.');
  }
  function editMine(m, isNew) {
    modal('Vendor saya', fld('Nama', 'name', m.name, 'text', 'required') + opt('Kategori', 'cat', WS.CATS, m.cat) + opt('Status', 'status', ST, m.status) + money('Penawaran (Rp)', 'quote', m.quote) + money('Nilai kontrak (Rp)', 'contract', m.contract) + fld('Kontak / WA', 'phone', m.phone) + fld('Link kontrak', 'file', m.file, 'url') + area('Catatan', 'note', m.note), function (f) {
      f.quote = Number(f.quote) || 0; f.contract = Number(f.contract) || 0;
      Object.assign(m, f); if (isNew) mine().push(m); toBudget(m); done();
    });
  }
  async function shrink(file) {
    var img = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.82); });
  }
  var path = function (u) { return u.split('/vendor/').pop(); };
  function editDir(v) {
    var busy = false;
    var F = [['Nama','name'],['Kota','city'],['Kontak person','contact'],['WhatsApp','whatsapp'],['Telepon','phone'],['Alamat','address'],['Website (https://)','website'],['Instagram (https://)','instagram'],['Portofolio (https://)','portfolio']];
    modal('Vendor direktori', F.map(function (a) { return fld(a[0], a[1], v[a[1]], 'text', a[1] === 'name' ? 'required' : ''); }).join('') + opt('Kategori', 'category', WS.CATS, v.category) + area('Deskripsi', 'description', v.description) +
      money('Harga mulai', 'price_from', v.price_from) + money('Harga sampai', 'price_to', v.price_to) + '<label>Tambah foto (bisa banyak)<input id="ph" type="file" accept="image/*" multiple></label>' +
      ((v.photos || []).length ? '<label><input type="checkbox" name="reset"> Hapus foto lama</label>' : '') + opt('Tampilkan', 'published', ['Ya', 'Tidak'], v.published === false ? 'Tidak' : 'Ya'), function (f) {
      if (busy) return false; busy = true;
      var files = Array.from($('ph').files), reset = !!f.reset; delete f.reset;
      (async function () {
        try {
          var photos = reset ? [] : (v.photos || []).slice();
          for (var file of files) {
            var p = crypto.randomUUID() + '.jpg', up = await db.storage.from('vendor').upload(p, await shrink(file), { contentType: 'image/jpeg' });
            if (up.error) throw up.error;
            photos.push(db.storage.from('vendor').getPublicUrl(p).data.publicUrl);
          }
          f.photos = photos; f.published = f.published === 'Ya';
          f.price_from = Number(f.price_from) || null; f.price_to = Number(f.price_to) || null;
          var r = v.id ? await db.from('vendors').update(f).eq('id', v.id).select() : await db.from('vendors').insert(f).select();
          if (r.error || !r.data.length) throw r.error || new Error('Tidak diizinkan.');
          if (reset && v.photos.length) await db.storage.from('vendor').remove(v.photos.map(path));
          $('dlg').close(); await load(); toast('Vendor tersimpan');
        } catch (e) { busy = false; alert('Gagal: ' + e.message); }
      })();
      return false;
    });
  }
  async function load() {
    var s = await db.auth.getSession();
    admin = !!s.data.session && !!(await db.from('app_admins').select('uid').maybeSingle()).data;
    var r = await db.from('vendors').select('*').order('name');
    all = r.data || []; note = r.error ? 'Gagal memuat: ' + r.error.message : all.length ? '' : 'Belum ada vendor.';
    if (tab === 'Vendor') render();
  }

  V.Checklist = function () {
    var l = tasks().slice().sort(function (a, b) { return a.due.localeCompare(b.due); }), act = l.filter(function (t) { return t.status !== 'Batal'; });
    var ok = act.filter(function (t) { return t.status === 'Selesai'; }).length, pct = act.length ? Math.floor(ok * 100 / act.length) : 0;
    return '<h1>Checklist & timeline</h1><p><button class="pri" data-v="task">+ Tugas</button> <button data-v="tpl">Pakai template 12 bulan</button></p><div class="card">' + pct + '% selesai<progress max="100" value="' + pct + '"></progress></div><div class="card scroll"><table>' +
      l.map(function (t) {
        var late = t.due < today() && t.status !== 'Selesai' && t.status !== 'Batal';
        return '<tr><td>' + esc(t.due) + '<td>' + esc(t.title) + '<td>' + esc(t.cat) + '<td>' + esc(t.who) + '<td>' + esc(t.prio) + '<td>' + (late ? '<b style="color:#c0392b">Terlambat</b>' : esc(t.status)) + '<td>' + btnv('task', t.id, 'Ubah');
      }).join('') + '</table></div>';
  };
  var uid = function () { return mk({}).id; };
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('button[data-v]');
    if (!b) return;
    var a = b.dataset.v, id = b.dataset.id, v = find(all, id);
    if (a === 'new') editDir({});
    if (a === 'edit') editDir(v);
    if (a === 'view') { modal(esc(v.name), (v.photos || []).map(function (u) { return '<img src="' + esc(u) + '" alt="" style="width:100%;border-radius:10px">'; }).join('') + '<p style="white-space:pre-wrap">' + esc(v.description) + '</p><p>' + esc([v.address, v.contact, v.phone].filter(Boolean).join(' · ')) + '</p>' + (v.price_to ? '<p>Hingga ' + rp(v.price_to) + '</p>' : ''), function () {}); $('dlg').querySelector('.pri').textContent = 'Tutup'; }
    if (a === 'drop' && confirm('Hapus ' + v.name + '?')) {
      var r = await db.from('vendors').delete().eq('id', v.id);
      if (r.error) return alert(r.error.message);
      if (v.photos.length) await db.storage.from('vendor').remove(v.photos.map(path));
      load();
    }
    if (a === 'pick') {
      if (mine().some(function (m) { return m.id === v.id; })) return toast('Sudah ada di Vendor saya.');
      mine().push({ id: v.id, name: v.name, cat: v.category, status: 'Kandidat', quote: v.price_from || 0, contract: 0, phone: v.whatsapp || v.phone || '', note: '' });
      done();
    }
    if (a === 'own') editMine({ id: uid(), status: 'Kandidat' }, true);
    if (a === 'mine') editMine(find(mine(), id));
    if (a === 'task') {
      var t = id ? find(tasks(), id) : { id: uid() };
      modal('Tugas', fld('Judul', 'title', t.title, 'text', 'required') + opt('Kategori', 'cat', WS.CATS, t.cat) + fld('Tenggat', 'due', t.due || today(), 'date', 'required') + opt('Prioritas', 'prio', ['Sedang', 'Tinggi', 'Rendah'], t.prio) + opt('Status', 'status', TS, t.status) + fld('Penanggung jawab', 'who', t.who) + area('Catatan', 'note', t.note), function (f) {
        Object.assign(t, f); if (!id) tasks().push(t); done();
      });
    }
    if (a === 'tpl') {
      if (!D.p.date) return toast('Isi tanggal acara di Profil dulu.');
      TPL.forEach(function (x) {
        if (tasks().some(function (t) { return t.title === x[1]; })) return;
        var d = new Date(D.p.date + 'T12:00:00'); d.setDate(d.getDate() - (x[0] ? x[0] * 30 : 7));
        tasks().push({ id: uid(), title: x[1], cat: x[2], due: d.toISOString().slice(0, 10), prio: 'Sedang', status: 'Belum', who: '' });
      });
      done();
    }
  });
  var css = document.createElement('style');
  css.textContent = '@media(max-width:760px){.side{overflow-x:auto}.side button{flex:1 0 auto;padding:8px}}dialog{max-height:85vh}';
  document.head.append(css);
  render();
  if (db) load();
})();
