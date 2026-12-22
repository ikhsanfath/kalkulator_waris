(function () {
  var asli = P.Tamu;
  async function ambil() {
    var c = window.UV_SB || {};
    if (!c.url || !c.key || !window.supabase) return alert('Supabase belum diisi di assets/js/config.js.');
    var db = supabase.createClient(c.url, c.key);
    var s = await db.auth.getSession();
    if (!s.data.session) return alert('Masuk dulu di halaman Wedding Planner, lalu kembali ke sini.');
    var r = await db.from('wedding_data').select('data').maybeSingle();
    if (r.error) return alert('Gagal: ' + r.error.message);
    var names = ((r.data && r.data.data.guests) || []).map(function (x) { return x.name; });
    if (!names.length) return alert('Belum ada tamu di Wedding Planner.');
    addNames(names);
    alert(names.length + ' tamu dari Wedding Planner sudah dimasukkan.');
  }
  P.Tamu = function () { return [btn('Ambil tamu dari Wedding Planner', ambil)].concat(asli()); };
})();
