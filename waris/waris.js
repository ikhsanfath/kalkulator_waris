/*!
 * Mesin hitung waris Islam (faraidh). Tanpa dependensi, pecahan eksak (BigInt).
 * Dipakai oleh index.html (browser) dan test.js (Node).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Waris = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Pecahan eksak ---------- */
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
  class Fr {
    constructor(n, d = 1n) {
      n = BigInt(n); d = BigInt(d);
      if (d < 0n) { n = -n; d = -d; }
      const g = gcd(n, d) || 1n;
      this.n = n / g; this.d = d / g;
    }
    add(o) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Fr(this.n * o.n, this.d * o.d); }
    div(o) { return new Fr(this.n * o.d, this.d * o.n); }
    cmp(o) { const x = this.n * o.d - o.n * this.d; return x < 0n ? -1 : x > 0n ? 1 : 0; }
    isZero() { return this.n === 0n; }
    num() { return Number(this.n) / Number(this.d); }
    toString() { return this.d === 1n ? String(this.n) : this.n + '/' + this.d; }
  }
  const F = (n, d = 1) => new Fr(n, d);
  const ZERO = F(0), ONE = F(1);
  const sum = (arr) => arr.reduce((a, b) => a.add(b), ZERO);
  const fmax = (a, b) => (a.cmp(b) >= 0 ? a : b);
  const fmin = (a, b) => (a.cmp(b) <= 0 ? a : b);

  /* ---------- Daftar ahli waris ---------- */
  const IDS = [
    'suami', 'istri',
    'anak_lk', 'anak_pr', 'cucu_lk', 'cucu_pr',
    'ayah', 'ibu', 'kakek', 'nenek_ibu', 'nenek_ayah',
    'sdr_kandung_lk', 'sdr_kandung_pr', 'sdr_sebapak_lk', 'sdr_sebapak_pr', 'sdr_seibu_lk', 'sdr_seibu_pr',
    'ponakan_kandung', 'ponakan_sebapak', 'paman_kandung', 'paman_sebapak', 'sepupu_kandung', 'sepupu_sebapak'
  ];
  const LABEL = {
    suami: 'Suami', istri: 'Istri',
    anak_lk: 'Anak laki-laki', anak_pr: 'Anak perempuan',
    cucu_lk: 'Cucu laki-laki (dari anak laki-laki)', cucu_pr: 'Cucu perempuan (dari anak laki-laki)',
    ayah: 'Ayah', ibu: 'Ibu', kakek: 'Kakek (ayah dari ayah)',
    nenek_ibu: 'Nenek (ibu dari ibu)', nenek_ayah: 'Nenek (ibu dari ayah)',
    sdr_kandung_lk: 'Saudara laki-laki kandung', sdr_kandung_pr: 'Saudara perempuan kandung',
    sdr_sebapak_lk: 'Saudara laki-laki sebapak', sdr_sebapak_pr: 'Saudara perempuan sebapak',
    sdr_seibu_lk: 'Saudara laki-laki seibu', sdr_seibu_pr: 'Saudara perempuan seibu',
    ponakan_kandung: 'Keponakan laki-laki (anak saudara kandung laki-laki)',
    ponakan_sebapak: 'Keponakan laki-laki (anak saudara sebapak laki-laki)',
    paman_kandung: 'Paman (saudara kandung ayah)', paman_sebapak: 'Paman (saudara sebapak ayah)',
    sepupu_kandung: 'Sepupu laki-laki (anak paman kandung)', sepupu_sebapak: 'Sepupu laki-laki (anak paman sebapak)'
  };
  const MAXC = { suami: 1, istri: 4, ayah: 1, ibu: 1, kakek: 1, nenek_ibu: 1, nenek_ayah: 1 };

  const DEFAULT_OPT = {
    kakek: 'jumhur',      // 'jumhur' = muqasamah kakek dengan saudara; 'hanafi' = kakek menghalangi saudara
    radd: 'kecuali',      // 'kecuali' = radd ke semua selain pasangan; 'semua' = termasuk pasangan; 'tidak' = tanpa radd
    musytarakah: true,    // kasus Himariyyah/Musytarakah
    akdariyyah: true      // kasus Akdariyyah
  };
  const REASON_PENGHALANG = 'Penghalang waris (beda agama, membunuh pewaris, atau berstatus budak): dianggap tidak ada';

  /* Urutan ashabah bin nafs (terdekat lebih dulu) */
  const LEVELS = [
    { m: 'anak_lk', f: 'anak_pr', falone: false, txt: 'Ashabah bil ghair bersama anak laki-laki: laki-laki 2 berbanding perempuan 1 (QS. 4:11)' },
    { m: 'cucu_lk', f: 'cucu_pr', falone: false, txt: 'Ashabah: cucu laki-laki 2 berbanding cucu perempuan 1' },
    { m: 'ayah', txt: 'Ashabah: mengambil sisa harta setelah ashabul furudh' },
    { m: 'kakek', txt: 'Ashabah: mengambil sisa harta setelah ashabul furudh' },
    { m: 'sdr_kandung_lk', f: 'sdr_kandung_pr', falone: true, txt: 'Ashabah: laki-laki 2 berbanding perempuan 1; saudara perempuan kandung menjadi ashabah ma\'al ghair bila ada anak/cucu perempuan (QS. 4:176)' },
    { m: 'sdr_sebapak_lk', f: 'sdr_sebapak_pr', falone: true, txt: 'Ashabah: laki-laki 2 berbanding perempuan 1; saudara perempuan sebapak menjadi ashabah ma\'al ghair bila ada anak/cucu perempuan' },
    { m: 'ponakan_kandung', txt: 'Ashabah: mengambil sisa harta' },
    { m: 'ponakan_sebapak', txt: 'Ashabah: mengambil sisa harta' },
    { m: 'paman_kandung', txt: 'Ashabah: mengambil sisa harta' },
    { m: 'paman_sebapak', txt: 'Ashabah: mengambil sisa harta' },
    { m: 'sepupu_kandung', txt: 'Ashabah: mengambil sisa harta' },
    { m: 'sepupu_sebapak', txt: 'Ashabah: mengambil sisa harta' }
  ];

  /* ---------- Perhitungan utama ---------- */
  function hitung(counts, excluded, optIn) {
    const opt = Object.assign({}, DEFAULT_OPT, optIn || {});
    excluded = excluded || {};
    const notes = [], blocked = [];

    // 1. Normalisasi jumlah
    const R = {};
    for (const id of IDS) {
      let n = Math.floor(Number(counts && counts[id]) || 0);
      if (n < 0) n = 0;
      if (MAXC[id] !== undefined) n = Math.min(n, MAXC[id]);
      R[id] = n;
    }
    for (const id of IDS) {
      if (excluded[id] && R[id] > 0) { blocked.push({ id, count: R[id], reason: REASON_PENGHALANG }); R[id] = 0; }
    }
    if (R.suami > 0 && R.istri > 0) {
      notes.push('Suami dan istri tidak mungkin sama-sama menjadi ahli waris satu pewaris. Hanya suami yang dihitung.');
      R.istri = 0;
    }

    const hasMaleDesc = R.anak_lk > 0 || R.cucu_lk > 0;
    const hasFemaleDesc = R.anak_pr > 0 || R.cucu_pr > 0;
    const hasDesc = hasMaleDesc || hasFemaleDesc;
    const sibCount = R.sdr_kandung_lk + R.sdr_kandung_pr + R.sdr_sebapak_lk + R.sdr_sebapak_pr + R.sdr_seibu_lk + R.sdr_seibu_pr;
    const sibsFP = R.sdr_kandung_lk + R.sdr_kandung_pr + R.sdr_sebapak_lk + R.sdr_sebapak_pr;

    const e = Object.assign({}, R); // jumlah efektif setelah hajb
    const hajb = (id, why) => { if (e[id] > 0) { blocked.push({ id, count: e[id], reason: why }); e[id] = 0; } };

    // 2. Hajb (penghalang) keturunan & leluhur
    if (R.anak_lk > 0) { hajb('cucu_lk', 'Terhalang anak laki-laki'); hajb('cucu_pr', 'Terhalang anak laki-laki'); }
    else if (R.anak_pr >= 2 && R.cucu_lk === 0) hajb('cucu_pr', 'Dua anak perempuan atau lebih sudah mengambil 2/3, dan tidak ada cucu laki-laki yang menjadikannya ashabah');
    if (R.ayah > 0) hajb('kakek', 'Terhalang ayah');
    if (R.ibu > 0) { hajb('nenek_ibu', 'Terhalang ibu'); hajb('nenek_ayah', 'Terhalang ibu'); }
    if (R.ayah > 0) hajb('nenek_ayah', 'Terhalang ayah');

    // 3. Kakek bersama saudara (jumhur: muqasamah)
    const gfSib = opt.kakek === 'jumhur' && e.kakek > 0 && R.ayah === 0 && !hasMaleDesc && sibsFP > 0;

    // 4. Hajb saudara
    const maleAsc = R.ayah > 0 || (opt.kakek === 'hanafi' && e.kakek > 0);
    if (hasMaleDesc || maleAsc) {
      const why = hasMaleDesc ? 'Terhalang anak/cucu laki-laki' : R.ayah > 0 ? 'Terhalang ayah' : 'Terhalang kakek (pendapat Hanafi)';
      ['sdr_kandung_lk', 'sdr_kandung_pr', 'sdr_sebapak_lk', 'sdr_sebapak_pr'].forEach((id) => hajb(id, why));
    } else if (!gfSib) {
      if (e.sdr_kandung_lk > 0) {
        hajb('sdr_sebapak_lk', 'Terhalang saudara laki-laki kandung');
        hajb('sdr_sebapak_pr', 'Terhalang saudara laki-laki kandung');
      } else if (e.sdr_kandung_pr > 0 && hasFemaleDesc) {
        hajb('sdr_sebapak_lk', 'Terhalang saudara perempuan kandung yang menjadi ashabah bersama anak/cucu perempuan');
        hajb('sdr_sebapak_pr', 'Terhalang saudara perempuan kandung yang menjadi ashabah bersama anak/cucu perempuan');
      } else if (e.sdr_kandung_pr >= 2 && e.sdr_sebapak_lk === 0) {
        hajb('sdr_sebapak_pr', 'Dua saudara perempuan kandung sudah mengambil 2/3, dan tidak ada saudara laki-laki sebapak yang menjadikannya ashabah');
      }
    }
    if (hasDesc || R.ayah > 0 || e.kakek > 0) {
      const why = hasDesc ? 'Terhalang anak/cucu (kalalah tidak terpenuhi)' : R.ayah > 0 ? 'Terhalang ayah' : 'Terhalang kakek';
      hajb('sdr_seibu_lk', why); hajb('sdr_seibu_pr', why);
    }

    // 5. Tingkat ashabah aktif, lalu hajb kerabat yang lebih jauh
    let active = -1;
    for (let i = 0; i < LEVELS.length; i++) {
      const L = LEVELS[i];
      if (e[L.m] > 0 || (L.falone && e[L.f] > 0 && hasFemaleDesc)) { active = i; break; }
    }
    if (active >= 0) {
      for (let i = active + 1; i < LEVELS.length; i++) {
        const L = LEVELS[i];
        if (L.m === 'ayah' || L.m === 'kakek') continue;                       // ayah/kakek punya aturan sendiri
        if (gfSib && (L.m === 'sdr_kandung_lk' || L.m === 'sdr_sebapak_lk')) continue; // ditangani muqasamah
        const why = 'Terhalang ashabah yang lebih dekat';
        hajb(L.m, why); if (L.f) hajb(L.f, why);
      }
    }

    // 6. Bagian ashabul furudh
    const fard = {}, asab = {}, why = {};
    const note = (id, t) => { (why[id] = why[id] || []).push(t); };
    const addF = (id, fr, t) => { fard[id] = (fard[id] || ZERO).add(fr); note(id, t); };
    const addA = (id, fr, t) => { asab[id] = (asab[id] || ZERO).add(fr); note(id, t); };

    if (e.suami > 0) addF('suami', hasDesc ? F(1, 4) : F(1, 2), hasDesc ? 'Ada anak/cucu: 1/4 (QS. 4:12)' : 'Tidak ada anak/cucu: 1/2 (QS. 4:12)');
    if (e.istri > 0) addF('istri', hasDesc ? F(1, 8) : F(1, 4), (hasDesc ? 'Ada anak/cucu: 1/8' : 'Tidak ada anak/cucu: 1/4') + (e.istri > 1 ? ', dibagi rata untuk semua istri' : '') + ' (QS. 4:12)');
    const spouseF = (fard.suami || ZERO).add(fard.istri || ZERO);

    if (e.ibu > 0) {
      if (hasDesc) addF('ibu', F(1, 6), 'Ada anak/cucu: 1/6 (QS. 4:11)');
      else if (sibCount >= 2) addF('ibu', F(1, 6), 'Ada dua saudara atau lebih: 1/6 (QS. 4:11)');
      else if (!spouseF.isZero() && e.ayah > 0) {
        addF('ibu', ONE.sub(spouseF).div(F(3)), 'Ibu 1/3 dari sisa setelah bagian pasangan (kasus Umariyyatayn/Gharrawain)');
        notes.push('Kasus Umariyyatayn (Gharrawain): ibu mengambil 1/3 dari sisa setelah bagian suami/istri, bukan 1/3 dari seluruh harta.');
      } else addF('ibu', F(1, 3), 'Tidak ada anak/cucu dan kurang dari dua saudara: 1/3 (QS. 4:11)');
    }

    const gm = e.nenek_ibu + e.nenek_ayah;
    if (gm > 0) {
      const unit = F(1, 6).div(F(gm));
      if (e.nenek_ibu) addF('nenek_ibu', unit.mul(F(e.nenek_ibu)), 'Nenek: 1/6' + (gm > 1 ? ', dibagi rata dengan nenek lain' : '') + ' (hadis Buraidah)');
      if (e.nenek_ayah) addF('nenek_ayah', unit.mul(F(e.nenek_ayah)), 'Nenek: 1/6' + (gm > 1 ? ', dibagi rata dengan nenek lain' : '') + ' (hadis Buraidah)');
    }

    if (e.anak_pr > 0 && e.anak_lk === 0) addF('anak_pr', e.anak_pr === 1 ? F(1, 2) : F(2, 3), e.anak_pr === 1 ? 'Seorang diri tanpa anak laki-laki: 1/2 (QS. 4:11)' : 'Dua atau lebih tanpa anak laki-laki: 2/3 dibagi rata (QS. 4:11)');
    if (e.cucu_pr > 0 && e.cucu_lk === 0) {
      if (e.anak_pr === 0) addF('cucu_pr', e.cucu_pr === 1 ? F(1, 2) : F(2, 3), e.cucu_pr === 1 ? 'Kedudukan seperti anak perempuan: 1/2' : 'Kedudukan seperti anak perempuan: 2/3 dibagi rata');
      else if (e.anak_pr === 1) addF('cucu_pr', F(1, 6), 'Menggenapi 2/3 bersama satu anak perempuan: 1/6');
    }

    if (e.ayah > 0 && hasDesc) addF('ayah', F(1, 6), 'Ada anak/cucu: 1/6 (QS. 4:11)' + (hasMaleDesc ? '' : ', ditambah sisa harta (bila ada) sebagai ashabah'));
    if (e.kakek > 0 && !gfSib && hasDesc) addF('kakek', F(1, 6), 'Kedudukan seperti ayah, ada anak/cucu: 1/6' + (hasMaleDesc ? '' : ', ditambah sisa harta (bila ada) sebagai ashabah'));

    const U = e.sdr_seibu_lk + e.sdr_seibu_pr;
    if (U > 0) {
      const tot = U === 1 ? F(1, 6) : F(1, 3);
      ['sdr_seibu_lk', 'sdr_seibu_pr'].forEach((id) => {
        if (e[id] > 0) addF(id, tot.mul(F(e[id])).div(F(U)), (U === 1 ? 'Seorang diri: 1/6' : 'Dua atau lebih: 1/3 dibagi rata, laki-laki dan perempuan sama') + ' (QS. 4:12)');
      });
    }

    const FB = e.sdr_kandung_lk, FS = e.sdr_kandung_pr, PB = e.sdr_sebapak_lk, PS = e.sdr_sebapak_pr;
    if (!gfSib) {
      if (FS > 0 && FB === 0 && !hasFemaleDesc) addF('sdr_kandung_pr', FS === 1 ? F(1, 2) : F(2, 3), FS === 1 ? 'Kalalah, seorang diri: 1/2 (QS. 4:176)' : 'Kalalah, dua atau lebih: 2/3 dibagi rata (QS. 4:176)');
      if (PS > 0 && PB === 0 && !hasFemaleDesc) {
        if (FS === 0) addF('sdr_sebapak_pr', PS === 1 ? F(1, 2) : F(2, 3), PS === 1 ? 'Kalalah, seorang diri: 1/2' : 'Kalalah, dua atau lebih: 2/3 dibagi rata');
        else if (FS === 1 && FB === 0) addF('sdr_sebapak_pr', F(1, 6), 'Menggenapi 2/3 bersama satu saudara perempuan kandung: 1/6');
      }
    }

    // 7. Kakek bersama saudara (muqasamah / Akdariyyah)
    let akd = false;
    if (gfSib) {
      const totalEff = IDS.reduce((a, id) => a + e[id], 0);
      const others = sum(Object.values(fard));
      const Rm = ONE.sub(others);
      const sixth = F(1, 6);
      if (opt.akdariyyah && e.suami === 1 && e.ibu === 1 && e.kakek === 1 && FS === 1 && totalEff === 4) {
        akd = true;
        addF('kakek', sixth, 'Kasus Akdariyyah: 1/6');
        addF('sdr_kandung_pr', F(1, 2), 'Kasus Akdariyyah: 1/2');
        notes.push('Kasus Akdariyyah: suami 1/2, ibu 1/3, kakek 1/6, saudara perempuan kandung 1/2 sehingga terjadi \'aul. Bagian kakek dan saudara perempuan kemudian digabung dan dibagi 2 berbanding 1.');
      } else if (Rm.cmp(sixth) < 0) {
        addF('kakek', sixth, 'Kakek mendapat 1/6; sisa harta tidak cukup untuk saudara');
        notes.push('Sisa harta setelah ashabul furudh kurang dari 1/6, sehingga kakek tetap diberi 1/6 dan saudara tidak mendapat bagian.');
      } else {
        const units = 2 + 2 * FB + FS + 2 * PB + PS;
        const mq = Rm.mul(F(2, units)), third = Rm.div(F(3));
        let gf = mq, how = 'Muqasamah (kakek dihitung seperti saudara laki-laki)';
        if (third.cmp(gf) > 0) { gf = third; how = '1/3 dari sisa harta'; }
        if (sixth.cmp(gf) > 0) { gf = sixth; how = '1/6 dari seluruh harta'; }
        addF('kakek', gf, 'Kakek bersama saudara, diambil bagian terbesar: ' + how);
        const P = Rm.sub(gf);
        const splitUnits = (ids, amount, text) => {
          const u = ids.reduce((a, [id, w]) => a + w * e[id], 0);
          ids.forEach(([id, w]) => { if (e[id] > 0) addA(id, amount.mul(F(w * e[id])).div(F(u)), text); });
        };
        if (!P.isZero()) {
          if (FB > 0) {
            splitUnits([['sdr_kandung_lk', 2], ['sdr_kandung_pr', 1]], P, 'Sisa setelah bagian kakek; saudara kandung mengambil bagian saudara sebapak (mu\'addah), laki-laki 2 berbanding perempuan 1');
          } else if (FS > 0) {
            if (PB + PS > 0) {
              const cap = FS === 1 ? F(1, 2) : F(2, 3);
              const take = fmin(P, cap);
              addA('sdr_kandung_pr', take, 'Saudara perempuan kandung maksimal ' + (FS === 1 ? '1/2' : '2/3') + ' dari seluruh harta');
              const rest = P.sub(take);
              if (!rest.isZero()) splitUnits([['sdr_sebapak_lk', 2], ['sdr_sebapak_pr', 1]], rest, 'Sisa setelah saudara perempuan kandung, laki-laki 2 berbanding perempuan 1');
            } else addA('sdr_kandung_pr', P, 'Sisa setelah bagian kakek (muqasamah)');
          } else {
            splitUnits([['sdr_sebapak_lk', 2], ['sdr_sebapak_pr', 1]], P, 'Sisa setelah bagian kakek, laki-laki 2 berbanding perempuan 1');
          }
        }
        notes.push('Kakek bersama saudara mengikuti pendapat jumhur (muqasamah): kakek mengambil yang terbesar dari tiga pilihan, yaitu muqasamah, 1/3 sisa, atau 1/6 seluruh harta. Pilih "Hanafi" di opsi bila ingin kakek menghalangi saudara.');
      }
    }

    // 8. Penyelesaian: 'aul, ashabah, radd
    const total = (m) => sum(Object.values(m));
    const T = total(fard);
    let mode = 'biasa';
    const fin = {};
    let unclaimed = ZERO;

    if (T.cmp(ONE) > 0) {
      mode = 'aul';
      for (const id of Object.keys(fard)) fin[id] = fard[id].div(T);
      for (const id of Object.keys(asab)) fin[id] = (fin[id] || ZERO); // ashabah tidak mendapat sisa
      let base = 1n;
      Object.values(fard).forEach((f) => { base = (base * f.d) / gcd(base, f.d); });
      const raised = (T.n * base) / T.d;
      notes.push('\'Aul: jumlah bagian ashabul furudh melebihi harta (' + T + '), sehingga asal masalah dinaikkan dari ' + base + ' menjadi ' + raised + ' dan setiap bagian dikecilkan secara proporsional.');
      if (akd) {
        const pool = fin.kakek.add(fin.sdr_kandung_pr);
        fin.kakek = pool.mul(F(2, 3));
        fin.sdr_kandung_pr = pool.mul(F(1, 3));
        note('kakek', 'Setelah \'aul, bagian kakek digabung dengan saudara perempuan lalu dibagi 2 berbanding 1');
        note('sdr_kandung_pr', 'Setelah \'aul, bagian digabung dengan kakek lalu dibagi 2 berbanding 1');
      }
    } else {
      let rem = ONE.sub(T).sub(total(asab));
      for (const id of Object.keys(fard)) fin[id] = fard[id];
      for (const id of Object.keys(asab)) fin[id] = (fin[id] || ZERO).add(asab[id]);

      if (!rem.isZero() && !gfSib) {
        if (active >= 0) {
          const L = LEVELS[active];
          const wm = L.f ? 2 : 1;
          const units = L.f ? wm * e[L.m] + e[L.f] : e[L.m];
          if (e[L.m] > 0) { const s = rem.mul(F(wm * e[L.m])).div(F(units)); fin[L.m] = (fin[L.m] || ZERO).add(s); note(L.m, L.txt); }
          if (L.f && e[L.f] > 0) { const s = rem.mul(F(e[L.f])).div(F(units)); fin[L.f] = (fin[L.f] || ZERO).add(s); note(L.f, L.txt); }
          rem = ZERO;
        } else {
          // Tidak ada ashabah: radd
          const SP = ['suami', 'istri'];
          const fardIds = Object.keys(fard).filter((id) => !fard[id].isZero());
          const nonSp = fardIds.filter((id) => !SP.includes(id));
          if (opt.radd === 'tidak') {
            unclaimed = rem;
            notes.push('Tersisa ' + rem + ' dari harta karena tidak ada ashabah dan radd dinonaktifkan. Sisa ini dalam fikih klasik diserahkan ke baitul mal.');
          } else if (opt.radd === 'semua') {
            mode = 'radd';
            for (const id of fardIds) fin[id] = fard[id].div(T);
            notes.push('Radd: tidak ada ashabah, sisa ' + rem + ' dikembalikan kepada seluruh ahli waris yang memiliki bagian (termasuk pasangan) secara proporsional.');
          } else {
            const sumNon = sum(nonSp.map((id) => fard[id]));
            if (sumNon.isZero()) {
              unclaimed = rem;
              notes.push('Tersisa ' + rem + ' dari harta, tidak ada kerabat lain yang berhak menerima radd. Dalam fikih klasik sisa ini ke baitul mal atau dzawil arham. Ubah opsi radd bila ingin pasangan menerima sisanya.');
            } else {
              mode = 'radd';
              const spT = sum(SP.map((id) => fard[id] || ZERO));
              const factor = ONE.sub(spT).div(sumNon);
              for (const id of nonSp) fin[id] = fard[id].mul(factor);
              notes.push('Radd: tidak ada ashabah, sisa ' + rem + ' dikembalikan kepada ahli waris selain suami/istri secara proporsional dengan bagian mereka.');
            }
          }
        }
      }

      // Musytarakah (Himariyyah)
      if (opt.musytarakah && !gfSib && ONE.sub(T).isZero() && e.sdr_kandung_lk > 0 && (e.sdr_seibu_lk + e.sdr_seibu_pr) >= 2 && !(fin.sdr_kandung_lk && !fin.sdr_kandung_lk.isZero())) {
        const heads = e.sdr_seibu_lk + e.sdr_seibu_pr + e.sdr_kandung_lk + e.sdr_kandung_pr;
        const unit = F(1, 3).div(F(heads));
        ['sdr_seibu_lk', 'sdr_seibu_pr', 'sdr_kandung_lk', 'sdr_kandung_pr'].forEach((id) => {
          if (e[id] > 0) { fin[id] = unit.mul(F(e[id])); why[id] = ['Kasus Musytarakah (Himariyyah): bagian 1/3 saudara seibu dibagi rata bersama saudara kandung, laki-laki dan perempuan sama']; }
        });
        notes.push('Kasus Musytarakah (Himariyyah): saudara kandung laki-laki tidak mendapat sisa karena harta habis, sehingga mereka digabung dengan saudara seibu dalam 1/3 dan dibagi rata (pendapat Umar bin Khattab, diikuti Syafi\'i dan Maliki; Hanafi dan Hanbali berbeda).');
      }
    }

    // 9. Baris hasil
    const rows = [];
    for (const id of IDS) {
      if (e[id] <= 0) continue;
      const share = fin[id] || ZERO;
      const w = (why[id] || []).filter(Boolean);
      if (share.isZero() && !w.length) w.push('Ashabah, tetapi harta sudah habis dibagi ashabul furudh');
      else if (share.isZero()) w.push('Harta sudah habis dibagi, tidak ada sisa');
      rows.push({ id, label: LABEL[id], count: e[id], share, per: share.div(F(e[id])), why: w });
    }
    const sharesTotal = sum(rows.map((r) => r.share));
    unclaimed = ONE.sub(sharesTotal);
    if (!rows.length) { unclaimed = ONE; notes.push('Tidak ada ahli waris yang dimasukkan. Seluruh harta peninggalan kembali ke baitul mal atau dzawil arham menurut fikih klasik.'); }

    // KPK penyebut (asal masalah)
    let lcm = 1n;
    rows.forEach((r) => { if (!r.share.isZero()) lcm = (lcm * r.share.d) / gcd(lcm, r.share.d); });

    return { rows, blocked, notes, mode, unclaimed, asalMasalah: lcm, aul: mode === 'aul' ? T : null, options: opt };
  }

  /* ---------- Pembagian rupiah (pembulatan sisa terbesar) ---------- */
  function bagi(rows, net, unclaimed) {
    net = BigInt(net);
    const out = {};
    const items = rows.filter((r) => !r.share.isZero());
    const arr = items.map((r) => {
      const num = net * r.share.n;
      return { id: r.id, q: num / r.share.d, rm: num % r.share.d, d: r.share.d };
    });
    const tot = sum(items.map((r) => r.share));
    let left = (net * tot.n) / tot.d - arr.reduce((a, x) => a + x.q, 0n);
    arr.slice().sort((a, b) => { const x = b.rm * a.d, y = a.rm * b.d; return x > y ? 1 : x < y ? -1 : 0; })
      .forEach((x) => { if (left > 0n) { x.q += 1n; left -= 1n; } });
    arr.forEach((x) => { out[x.id] = x.q; });
    rows.forEach((r) => { if (out[r.id] === undefined) out[r.id] = 0n; });
    const given = arr.reduce((a, x) => a + x.q, 0n);
    return { amounts: out, unclaimed: net - given };
  }

  return { hitung, bagi, Fr, F, IDS, LABEL, MAXC, DEFAULT_OPT, LEVELS };
});
