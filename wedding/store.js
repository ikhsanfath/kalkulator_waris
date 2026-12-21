(function (g) {
  var CATS = ['Venue','Dekorasi','Catering & Konsumsi','Wedding Organizer','Foto & Video','Souvenir','MUA','Gaun & Jas','Busana Keluarga Pria','Busana Keluarga Wanita','Mahar','Seserahan','Undangan','Transportasi','Akomodasi','Dana Darurat','Lainnya'];
  // Semua nilai uang = rupiah bulat (integer).
  function calc(tx) {
    var off = {}, r = { collected: 0, balance: 0, allocated: 0, paid: 0, reserved: 0, free: 0, cats: {}, who: {}, months: {} };
    tx.forEach(function (t) { if (t.type === 'rev') off[t.ref] = 1; });
    CATS.forEach(function (c) { r.cats[c] = { alloc: 0, paid: 0 }; });
    tx.forEach(function (t) {
      if (t.type === 'rev' || off[t.id]) return;
      var m = t.date.slice(0, 7), M = r.months[m] || (r.months[m] = { in: 0, out: 0 });
      if (t.type === 'in') { r.collected += t.amt; r.balance += t.amt; M.in += t.amt; r.who[t.who] = (r.who[t.who] || 0) + t.amt; }
      if (t.type === 'alloc') { r.allocated += t.amt; r.cats[t.cat].alloc += t.amt; }
      if (t.type === 'pay') { r.balance -= t.amt; r.paid += t.amt; r.cats[t.cat].paid += t.amt; M.out += t.amt; }
      if (t.type === 'refund') { r.balance += t.amt; r.paid -= t.amt; r.cats[t.cat].paid -= t.amt; M.out -= t.amt; }
    });
    r.reserved = r.allocated - r.paid; r.free = r.balance - r.reserved;
    return r;
  }
  function check(tx) {
    var r = calc(tx);
    if (r.free < 0) return 'Saldo bebas tidak cukup.';
    for (var c in r.cats) {
      var k = r.cats[c];
      if (k.paid < 0) return 'Refund melebihi pembayaran di ' + c + '.';
      if (k.alloc - k.paid < 0) return 'Alokasi ' + c + ' tidak cukup. Alokasikan dana dulu.';
    }
    return '';
  }
  // Bagi total sesuai bobot; sisa pembulatan diberikan satu rupiah per bagian.
  function split(total, w) {
    var sum = w.reduce(function (a, b) { return a + b; }, 0);
    if (!sum) return w.map(function () { return 0; });
    var out = w.map(function (x) { return Number(BigInt(total) * BigInt(x) / BigInt(sum)); });
    var left = total - out.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; left > 0; i = (i + 1) % w.length) if (w[i]) { out[i]++; left--; }
    return out;
  }
  var api = { CATS: CATS, calc: calc, check: check, split: split };
  if (typeof module !== 'undefined') module.exports = api; else g.WS = api;
})(this);
