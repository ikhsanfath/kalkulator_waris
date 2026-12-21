(function () {
  var list = function () { return D.exp || (D.exp = []); };
  V.Anggaran = function () {
    var b = WS.budget(list(), D.tx), total = D.budget || 0, warn = [];
    if (total && b.value > total) warn.push('Total biaya melebihi anggaran ' + rp(b.value - total));
    WS.CATS.forEach(function (c) { var t = (D.cat[c] || {}).target; if (t && b.cats[c] > t) warn.push(c + ' melebihi target ' + rp(b.cats[c] - t)); });
    var due = [];
    list().forEach(function (x, i) { x.terms.forEach(function (k, j) { if (!b.rows[i].terms[j].on) due.push({ x: x, k: k, i: i, j: j }); }); });
    due.sort(function (a, c) { return a.k.due.localeCompare(c.k.due); });
    var max = Math.max.apply(null, Object.values(b.months).concat(1));
    return '<h1>Anggaran</h1><p><button class="pri" data-a="exp">+ Pengeluaran</button> <button data-a="total">Atur total anggaran</button></p>' +
      warn.map(function (w) { return '<div class="card" style="border-color:#c0392b">⚠️ ' + esc(w) + '</div>'; }).join('') +
      '<div class="grid">' + card('Total anggaran', rp(total), total ? Math.floor(b.value * 100 / total) + '% terpakai' : 'Belum diatur') +
      card('Estimasi', rp(b.est)) + card('Biaya (aktual atau estimasi)', rp(b.value)) + card('Sudah dibayar', rp(b.paid)) +
      card('Belum dibayar', rp(b.due)) + card('Sisa anggaran', (total - b.value < 0 ? '-' : '') + rp(Math.abs(total - b.value))) + '</div>' +
      '<div class="card scroll"><h2>Jadwal pembayaran</h2><table>' + (due.map(function (d) {
        return '<tr><td>' + esc(d.k.due) + (d.k.due < today() ? ' <b style="color:#c0392b">terlambat</b>' : '') + '<td>' + esc(d.x.title) + ' · ' + esc(d.k.label) + '<td>' + rp(d.k.amt) + '<td><button class="pri" data-a="pay" data-i="' + d.i + '" data-j="' + d.j + '">Bayar</button>';
      }).join('') || '<tr><td class="dim">Tidak ada tagihan terjadwal.') + '</table></div>' +
      list().map(function (x, i) {
        var r = b.rows[i];
        return '<div class="card"><h2>' + esc(x.title) + '</h2><div class="dim">' + esc(x.cat) + (x.vendor ? ' · ' + esc(x.vendor) : '') + '</div><div>Biaya ' + rp(r.value) + ' · dibayar ' + rp(r.paid) + ' · sisa ' + rp(Math.max(0, r.value - r.paid)) + '</div>' +
          x.terms.map(function (k) { return /^https?:\/\//.test(k.link || '') ? '<a href="' + esc(k.link) + '" target="_blank" rel="noopener">Bukti ' + esc(k.label) + '</a> ' : ''; }).join('') +
          '<p><button data-a="term" data-i="' + i + '">+ Jadwal bayar</button> <button data-a="edit" data-i="' + i + '">Ubah</button> <button data-a="del" data-i="' + i + '">Hapus</button></p></div>';
      }).join('') +
      '<div class="card scroll"><h2>Per kategori</h2><table>' + WS.CATS.filter(function (c) { return b.cats[c]; }).map(function (c) { return '<tr><td>' + esc(c) + '<td>' + rp(b.cats[c]); }).join('') + '</table></div>' +
      '<div class="card"><h2>Pengeluaran bulanan</h2>' + Object.keys(b.months).sort().map(function (m) { return '<div>' + esc(m) + ' · ' + rp(b.months[m]) + '<progress max="' + max + '" value="' + b.months[m] + '"></progress></div>'; }).join('') + '</div>';
  };
  function done() { save(); render(); }
  function expense(i) {
    var x = i === undefined ? {} : list()[i];
    var cats = x.cat ? [x.cat].concat(WS.CATS.filter(function (c) { return c !== x.cat; })) : WS.CATS;
    // Kategori dikunci setelah ada jadwal bayar agar cocok dengan buku transaksi.
    modal('Pengeluaran', fld('Nama', 'title', x.title, 'text', 'required') + (x.terms && x.terms.length ? '' : sel('Kategori', 'cat', cats)) + fld('Vendor', 'vendor', x.vendor) + money('Estimasi (Rp)', 'est', x.est) + money('Harga sebenarnya / kontrak (Rp)', 'actual', x.actual), function (f) {
      f.est = Number(f.est) || 0; f.actual = Number(f.actual) || 0;
      var planned = (x.terms || []).reduce(function (a, k) { return a + k.amt; }, 0);
      if (planned > (f.actual || f.est)) { toast('Biaya lebih kecil dari total jadwal bayar.'); return false; }
      if (i !== undefined) Object.assign(x, f);
      else if (list().some(function (o) { return o.title.toLowerCase() === f.title.toLowerCase() && o.cat === f.cat; }) && !confirm('Pengeluaran serupa sudah ada. Tetap tambah?')) return false;
      else { f.terms = []; list().push(f); }
      done();
    });
  }
  function term(x) {
    var left = (x.actual || x.est) - x.terms.reduce(function (a, k) { return a + k.amt; }, 0);
    if (left <= 0) return toast('Seluruh biaya sudah dijadwalkan.');
    modal('Jadwal bayar', sel('Jenis', 'label', ['DP', 'Cicilan', 'Pelunasan']) + money('Jumlah (Rp), maks ' + rp(left), 'amt', left) + fld('Jatuh tempo', 'due', today(), 'date', 'required'), function (f) {
      f.amt = Number(f.amt);
      if (!Number.isSafeInteger(f.amt) || f.amt < 1 || f.amt > left) { toast('Jumlah tidak valid.'); return false; }
      x.terms.push(f); done();
    });
  }
  function pay(x, k) {
    modal('Bayar ' + rp(k.amt), sel('Sumber dana', 'src', ['Tabungan', 'Di luar tabungan']) + fld('Tanggal bayar', 'date', today(), 'date', 'required') + fld('Link bukti (opsional)', 'link', '', 'url'), function (f) {
      delete k.txId; delete k.paidOn; k.link = f.link;
      if (f.src !== 'Tabungan') { k.paidOn = f.date; done(); return; }
      var t = mk({ type: 'pay', amt: k.amt, cat: x.cat, date: f.date, note: x.title + ' - ' + k.label });
      k.txId = t.id;
      if (!commit([t])) { delete k.txId; return false; }
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]');
    if (!b) return;
    var a = b.dataset.a, i = +b.dataset.i, x = list()[i];
    if (a === 'exp') expense();
    if (a === 'edit') expense(i);
    if (a === 'term') term(x);
    if (a === 'pay') pay(x, x.terms[+b.dataset.j]);
    if (a === 'total') modal('Total anggaran', money('Rupiah', 'v', D.budget), function (f) { D.budget = Number(f.v) || 0; done(); });
    if (a === 'del') {
      if (WS.budget(list(), D.tx).rows[i].paid) return toast('Sudah ada pembayaran, tidak bisa dihapus.');
      if (confirm('Hapus ' + x.title + '?')) { list().splice(i, 1); done(); }
    }
  });
})();
