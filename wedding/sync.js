(function () {
  var cfg = window.UV_SB || {}, box = document.createElement('div');
  box.className = 'card';
  box.style.cssText = 'max-width:1150px;margin:12px auto';
  document.querySelector('.wp').before(box);

  V.Tamu = function () {
    var g = D.guests || [];
    return '<h1>Daftar tamu</h1><div class="card"><label>Nama tamu, satu per baris<textarea id="gn" rows="4" style="font:inherit;color:inherit;background:var(--card)"></textarea></label>' +
      sel('Pihak', 'side', ['Pria', 'Wanita']).replace('<select ', '<select id="gs" ') + ' <button class="pri" id="gadd">Tambah tamu</button></div>' +
      '<div class="card scroll"><b>' + g.length + ' tamu</b><table>' + g.map(function (x, i) {
        return '<tr><td>' + esc(x.name) + '<td>' + esc(x.side) + '<td><button data-delg="' + i + '">Hapus</button>';
      }).join('') + '</table></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    D.guests = D.guests || [];
    if (b.id === 'gadd') {
      var have = D.guests.map(function (x) { return x.name.toLowerCase(); }), side = $('gs').value;
      $('gn').value.split('\n').forEach(function (n) {
        n = n.trim();
        if (n && have.indexOf(n.toLowerCase()) < 0) { have.push(n.toLowerCase()); D.guests.push({ name: n, side: side }); }
      });
    } else if (b.dataset.delg && confirm('Hapus tamu ini?')) D.guests.splice(+b.dataset.delg, 1);
    else return;
    save(); render();
  });
  render();

  if (!cfg.url || !cfg.key) { box.textContent = 'Supabase belum diisi (assets/js/config.js). Data hanya di browser ini.'; return; }
  if (!window.supabase) { box.textContent = 'Gagal memuat Supabase. Periksa internet lalu muat ulang.'; return; }
  var db = supabase.createClient(cfg.url, cfg.key), ready = false, ver = null, queue = Promise.resolve();
  window.UVDB = db;
  var local = save, LS = localStorage;
  function status(t) { box.firstChild.textContent = t + ' '; }
  function mark(v) { ver = v; LS.setItem('uv-wedding-ver', v); LS.removeItem('uv-wedding-dirty'); }

  async function push() {
    var now = new Date().toISOString(), row = { data: D, updated_at: now };
    var r = ver ? await db.from('wedding_data').update(row).eq('updated_at', ver).select('updated_at')
                : await db.from('wedding_data').insert(row).select('updated_at');
    if (r.error) return status('Gagal sinkron: ' + r.error.message);
    if (!r.data.length) { alert('Data sudah diubah di perangkat lain. Data terbaru akan dimuat, ulangi perubahan terakhirmu.'); return pull(); }
    mark(r.data[0].updated_at); status('Tersinkron ✓');
  }
  async function pull() {
    var r = await db.from('wedding_data').select('data,updated_at').maybeSingle();
    if (r.error) return status('Gagal memuat: ' + r.error.message);
    ready = true;
    if (!r.data) { ver = null; return push(); }
    if (LS.getItem('uv-wedding-dirty') && LS.getItem('uv-wedding-ver') === r.data.updated_at) { ver = r.data.updated_at; return push(); }
    LS.setItem('uv-wedding-backup', JSON.stringify(D));
    D = r.data.data; mark(r.data.updated_at); local(); render(); status('Tersinkron ✓');
  }
  save = function () {
    local(); LS.setItem('uv-wedding-dirty', '1');
    if (ready) queue = queue.then(push).catch(function () { status('Offline, belum tersinkron.'); });
  };

  db.auth.getSession().then(function (s) {
    if (s.data.session) {
      var uid = s.data.session.user.id, last = LS.getItem('uv-wedding-uid');
      if (last && last !== uid) { D = blank(); LS.removeItem('uv-wedding-dirty'); LS.removeItem('uv-wedding-ver'); local(); render(); }
      LS.setItem('uv-wedding-uid', uid);
      box.innerHTML = '<span>Memuat...</span><button id="out">Keluar</button>';
      box.querySelector('#out').onclick = async function () { if (LS.getItem('uv-wedding-dirty') && !confirm('Ada perubahan belum tersinkron dan akan hilang. Tetap keluar?')) return;
        await db.auth.signOut();
        ['-v1', '-ver', '-dirty', '-uid', '-backup'].forEach(function (k) { LS.removeItem('uv-wedding' + k); });
        location.reload(); };
      document.querySelector('#view > p') && (document.querySelector('#view > p').hidden = true);
      return pull();
    }
    box.innerHTML = '<form><b>Masuk untuk sinkron</b> <input type="email" placeholder="Email" required> <input type="password" placeholder="Password" required> <button class="pri">Masuk</button></form>';
    box.firstChild.onsubmit = async function (e) {
      e.preventDefault();
      var i = e.target.querySelectorAll('input');
      var r = await db.auth.signInWithPassword({ email: i[0].value, password: i[1].value });
      if (r.error) alert('Gagal masuk: ' + r.error.message); else location.reload();
    };
  });
})();
