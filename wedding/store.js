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
// Tahap 2: anggaran. exp = [{title,cat,est,actual,terms:[{amt,due,paidOn,txId}]}]
(function (W) {
  W.budget = function (exp, tx) {
    var off = {}, live = {}, r = W.calc(tx), linked = {};
    tx.forEach(function (t) { if (t.type === 'rev') off[t.ref] = 1; });
    tx.forEach(function (t) { if (t.type === 'pay' && !off[t.id]) live[t.id] = t; });
    var b = { est: 0, value: 0, paid: r.paid, due: 0, cats: {}, months: {}, rows: [] };
    W.CATS.forEach(function (c) { b.cats[c] = 0; });
    Object.keys(r.months).forEach(function (m) { b.months[m] = r.months[m].out; });
    exp.forEach(function (x) {
      var value = x.actual || x.est, paid = 0;
      var terms = x.terms.map(function (k) {
        var t = k.txId && live[k.txId], on = t ? t.date : k.paidOn || '';
        if (on) paid += k.amt;
        if (t) linked[x.cat] = (linked[x.cat] || 0) + k.amt;
        if (k.paidOn) { b.paid += k.amt; var m = k.paidOn.slice(0, 7); b.months[m] = (b.months[m] || 0) + k.amt; }
        return { on: on };
      });
      b.est += x.est; b.value += value; b.cats[x.cat] += value; b.due += Math.max(0, value - paid);
      b.rows.push({ value: value, paid: paid, terms: terms });
    });
    // Pembayaran langsung dari tab Tabungan (tanpa rincian) tetap dihitung sebagai biaya.
    W.CATS.forEach(function (c) {
      var extra = Math.max(0, r.cats[c].paid - (linked[c] || 0));
      b.value += extra; b.cats[c] += extra;
    });
    return b;
  };
})(typeof module !== 'undefined' ? module.exports : this.WS);
