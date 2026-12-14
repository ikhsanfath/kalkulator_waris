// Jalankan: node test.js
const W = require('../waris/waris.js');
const { hitung, bagi, F, IDS } = W;
let pass = 0, fail = 0;

function sh(res) { const o = {}; res.rows.forEach((r) => { o[r.id] = r.share.toString(); }); return o; }
function eq(name, counts, expected, opt, extra) {
  const res = hitung(counts, {}, opt);
  const got = sh(res);
  const keys = new Set([...Object.keys(expected), ...Object.keys(got)]);
  let ok = true;
  for (const k of keys) { if ((got[k] || '0') !== (expected[k] || '0')) ok = false; }
  if (extra && !extra(res)) ok = false;
  if (ok) pass++; else { fail++; console.log('GAGAL:', name, '\n  harap:', expected, '\n  dapat:', got); }
}

// 1. Istri + 2 anak lk + 1 anak pr + ibu
eq('istri+anak+ibu', { istri: 1, anak_lk: 2, anak_pr: 1, ibu: 1 },
  { istri: '1/8', ibu: '1/6', anak_lk: '17/30', anak_pr: '17/120' });
// 2. 'Aul: suami + anak pr + ayah + ibu
eq('aul 13', { suami: 1, anak_pr: 1, ayah: 1, ibu: 1 },
  { suami: '3/13', anak_pr: '6/13', ayah: '2/13', ibu: '2/13' }, null, (r) => r.mode === 'aul');
// 3. Gharrawain
eq('gharrawain', { suami: 1, ayah: 1, ibu: 1 }, { suami: '1/2', ibu: '1/6', ayah: '1/3' });
eq('gharrawain istri', { istri: 1, ayah: 1, ibu: 1 }, { istri: '1/4', ibu: '1/4', ayah: '1/2' });
// 4. Radd
eq('radd', { anak_pr: 1, ibu: 1 }, { anak_pr: '3/4', ibu: '1/4' }, null, (r) => r.mode === 'radd');
eq('radd pasangan kecuali', { suami: 1, anak_pr: 1 }, { suami: '1/4', anak_pr: '3/4' });
eq('radd pasangan semua', { suami: 1, anak_pr: 1 }, { suami: '1/3', anak_pr: '2/3' }, { radd: 'semua' });
eq('radd tidak', { suami: 1, anak_pr: 1 }, { suami: '1/4', anak_pr: '1/2' }, { radd: 'tidak' }, (r) => r.unclaimed.toString() === '1/4');
eq('istri sendirian', { istri: 1 }, { istri: '1/4' }, null, (r) => r.unclaimed.toString() === '3/4');
eq('istri sendirian radd semua', { istri: 1 }, { istri: '1' }, { radd: 'semua' });
// 5. Musytarakah
eq('musytarakah', { suami: 1, ibu: 1, sdr_seibu_lk: 2, sdr_kandung_lk: 1 },
  { suami: '1/2', ibu: '1/6', sdr_seibu_lk: '2/9', sdr_kandung_lk: '1/9' });
eq('musytarakah nonaktif', { suami: 1, ibu: 1, sdr_seibu_lk: 2, sdr_kandung_lk: 1 },
  { suami: '1/2', ibu: '1/6', sdr_seibu_lk: '1/3', sdr_kandung_lk: '0' }, { musytarakah: false });
// 6. Kakek + saudara
eq('kakek+FB+FS', { kakek: 1, sdr_kandung_lk: 1, sdr_kandung_pr: 1 }, { kakek: '2/5', sdr_kandung_lk: '2/5', sdr_kandung_pr: '1/5' });
eq('kakek+FS', { kakek: 1, sdr_kandung_pr: 1 }, { kakek: '2/3', sdr_kandung_pr: '1/3' });
eq('kakek+3FB', { kakek: 1, sdr_kandung_lk: 3 }, { kakek: '1/3', sdr_kandung_lk: '2/3' });
eq('kakek+FS+PB mu\'addah', { kakek: 1, sdr_kandung_pr: 1, sdr_sebapak_lk: 1 }, { kakek: '2/5', sdr_kandung_pr: '1/2', sdr_sebapak_lk: '1/10' });
eq('kakek hanafi', { kakek: 1, sdr_kandung_lk: 2 }, { kakek: '1' }, { kakek: 'hanafi' });
eq('kakek saja', { kakek: 1 }, { kakek: '1' });
eq('kakek+ibu+suami+FB', { kakek: 1, ibu: 1, suami: 1, sdr_kandung_lk: 1 }, { suami: '1/2', ibu: '1/3', kakek: '1/6', sdr_kandung_lk: '0' });
// 7. Akdariyyah
eq('akdariyyah', { suami: 1, ibu: 1, kakek: 1, sdr_kandung_pr: 1 }, { suami: '1/3', ibu: '2/9', kakek: '8/27', sdr_kandung_pr: '4/27' });
// 8. Mimbariyyah
eq('mimbariyyah', { istri: 1, anak_pr: 2, ayah: 1, ibu: 1 }, { istri: '1/9', anak_pr: '16/27', ayah: '4/27', ibu: '4/27' });
// 9. Cucu
eq('anak pr + cucu pr', { anak_pr: 1, cucu_pr: 1 }, { anak_pr: '3/4', cucu_pr: '1/4' });
eq('2 anak pr + cucu lk + cucu pr', { anak_pr: 2, cucu_lk: 1, cucu_pr: 1 }, { anak_pr: '2/3', cucu_lk: '2/9', cucu_pr: '1/9' });
eq('2 anak pr + cucu pr terhalang', { anak_pr: 2, cucu_pr: 1 }, { anak_pr: '1' }, null, (r) => r.blocked.some((b) => b.id === 'cucu_pr'));
eq('anak lk menghalangi cucu', { anak_lk: 1, cucu_lk: 2, sdr_kandung_lk: 1 }, { anak_lk: '1' });
// 10. Saudara
eq('anak pr + FS ashabah ma\'al ghair', { anak_pr: 1, sdr_kandung_pr: 1 }, { anak_pr: '1/2', sdr_kandung_pr: '1/2' });
eq('ayah + anak pr', { ayah: 1, anak_pr: 1 }, { ayah: '1/2', anak_pr: '1/2' });
eq('2 FS + PB', { sdr_kandung_pr: 2, sdr_sebapak_lk: 1 }, { sdr_kandung_pr: '2/3', sdr_sebapak_lk: '1/3' });
eq('FS + PS takmilah', { sdr_kandung_pr: 1, sdr_sebapak_pr: 1 }, { sdr_kandung_pr: '3/4', sdr_sebapak_pr: '1/4' });
eq('FB menghalangi PB', { sdr_kandung_lk: 1, sdr_sebapak_lk: 1 }, { sdr_kandung_lk: '1' });
eq('FS + anak pr menghalangi PB', { anak_pr: 1, sdr_kandung_pr: 1, sdr_sebapak_lk: 1 }, { anak_pr: '1/2', sdr_kandung_pr: '1/2' });
// 11. Ibu
eq('ibu + 2 saudara', { ibu: 1, ayah: 1, sdr_kandung_lk: 2 }, { ibu: '1/6', ayah: '5/6' });
eq('ibu + 1 saudara', { ibu: 1, sdr_kandung_lk: 1 }, { ibu: '1/3', sdr_kandung_lk: '2/3' });
eq('nenek', { nenek_ibu: 1, nenek_ayah: 1, anak_lk: 1 }, { nenek_ibu: '1/12', nenek_ayah: '1/12', anak_lk: '5/6' });
eq('nenek terhalang ibu', { nenek_ibu: 1, ibu: 1, sdr_kandung_lk: 1 }, { ibu: '1/3', sdr_kandung_lk: '2/3' });
// 12. Kerabat jauh
eq('paman', { paman_kandung: 1, sepupu_kandung: 2 }, { paman_kandung: '1' });
eq('ponakan', { ponakan_kandung: 1, paman_kandung: 1 }, { ponakan_kandung: '1' });
eq('suami + paman', { suami: 1, paman_sebapak: 1 }, { suami: '1/2', paman_sebapak: '1/2' });
// 13. Penghalang syar'i
{
  const res = hitung({ anak_lk: 1, anak_pr: 1, istri: 1 }, { anak_lk: true }, null);
  const g = sh(res);
  if (g.anak_pr === '7/8' && g.istri === '1/8' || (g.anak_pr === '3/4' && g.istri === '1/4' && false)) pass++; else { fail++; console.log('GAGAL: penghalang', g); }
}
// 14. Tanpa ahli waris
{ const r = hitung({}, {}); if (r.unclaimed.toString() === '1' && r.rows.length === 0) pass++; else { fail++; console.log('GAGAL: kosong'); } }

// 15. Pembagian rupiah
{
  const r = hitung({ istri: 1, anak_lk: 2, anak_pr: 1, ibu: 1 });
  const b = bagi(r.rows, 1000000000n);
  const total = Object.values(b.amounts).reduce((a, x) => a + x, 0n);
  if (total === 1000000000n && b.unclaimed === 0n) pass++; else { fail++; console.log('GAGAL: bagi rupiah', total, b.unclaimed); }
}

// 16. Uji acak: invarian (jumlah bagian + sisa = 1, tidak ada bagian negatif, rupiah habis)
{
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let bad = 0;
  for (let i = 0; i < 20000; i++) {
    const c = {};
    IDS.forEach((id) => { const p = rnd(); const mx = W.MAXC[id] === undefined ? 3 : W.MAXC[id]; c[id] = p < 0.62 ? 0 : 1 + Math.floor(rnd() * mx); });
    if (c.suami && c.istri) c.istri = 0;
    const opt = { kakek: rnd() < 0.5 ? 'jumhur' : 'hanafi', radd: ['kecuali', 'semua', 'tidak'][Math.floor(rnd() * 3)], musytarakah: rnd() < 0.5, akdariyyah: rnd() < 0.5 };
    let res;
    try { res = hitung(c, {}, opt); } catch (err) { bad++; console.log('ERROR', err.message, c, opt); continue; }
    const tot = res.rows.reduce((a, r) => a.add(r.share), F(0));
    const neg = res.rows.some((r) => r.share.n < 0n);
    if (tot.add(res.unclaimed).cmp(F(1)) !== 0 || neg || res.unclaimed.n < 0n) { bad++; if (bad < 6) console.log('Invarian gagal', JSON.stringify(c), opt, tot.toString(), res.unclaimed.toString()); }
    const b = bagi(res.rows, 123456789n);
    const given = Object.values(b.amounts).reduce((a, x) => a + x, 0n);
    if (given + b.unclaimed !== 123456789n) { bad++; }
  }
  if (bad === 0) pass++; else { fail++; console.log('Uji acak gagal:', bad); }
}

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
