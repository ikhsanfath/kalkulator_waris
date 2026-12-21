/* Lapisan tampilan: ikon menu dan grafik ringkasan. Tidak mengubah data. */
(function(){
var I={Ringkasan:'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z',Tabungan:'M3 7h18v12H3zM3 11h18M16 15h2',Kategori:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',Profil:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-8 16-8 16 0',Laporan:'M6 3h9l4 4v14H6zM9 12h7M9 16h7'};
function esc2(s){return esc(s)}
function deco(){
[].forEach.call(document.querySelectorAll('#side button'),function(b){if(!b.querySelector('svg'))b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(I[b.dataset.tab]||'M5 6h14M5 12h14M5 18h9')+'"/></svg>')});
var v=$('view'),h=v.querySelector('h1');if(tab!=='Ringkasan'||!h||v.querySelector('.hero'))return;
var r=WS.calc(D.tx),p=D.p,pct=p.target?Math.min(100,Math.floor(r.collected*100/p.target)):0;
var days=p.date?Math.ceil((new Date(p.date)-new Date(today()))/864e5):null;
var ms=Object.keys(r.months).sort().slice(-8),max=Math.max.apply(null,ms.map(function(m){return Math.max(r.months[m].in,r.months[m].out)}).concat(1));
var parts=[['Belum dialokasikan',r.free,'#0a6b5c'],['Dialokasikan',r.reserved,'#e3a72f'],['Sudah dibayar',r.paid,'#c4576b']],tot=parts.reduce(function(a,x){return a+Math.max(0,x[1])},0)||1;
var html='<div class="hero"><div><h1>'+esc2(p.name||'Pernikahan kita')+'</h1>'+(days===null?'<div>Atur tanggal di tab Profil.</div>':days<0?'<div>Tanggal acara sudah lewat</div>':'<div class="days">'+days+'</div><div>hari menuju hari bahagia</div>')+'</div><div class="ring" style="--p:'+pct+'" role="img" aria-label="'+pct+' persen dari target"><span>'+pct+'%</span></div></div>'
+'<div class="card"><h2>Posisi dana</h2><div class="stack" aria-hidden="true">'+parts.map(function(x){return'<span style="width:'+Math.max(0,x[1])*100/tot+'%;background:'+x[2]+'"></span>'}).join('')+'</div><div class="key">'+parts.map(function(x){return'<span><b style="background:'+x[2]+'"></b>'+x[0]+' '+rp(x[1])+'</span>'}).join('')+'</div></div>'
+'<div class="card"><h2>Arus bulanan</h2>'+(ms.length?'<div class="bars">'+ms.map(function(m){var x=r.months[m];return'<figure><div title="Masuk '+rp(x.in)+', keluar '+rp(x.out)+'"><i style="height:'+Math.max(0,x.in)*130/max+'px"></i><i style="height:'+Math.max(0,x.out)*130/max+'px"></i></div>'+esc2(m)+'</figure>'}).join('')+'</div><div class="key"><span><b></b>Masuk</span><span><b class="o"></b>Keluar</span></div>':'<p class="dim">Grafik muncul setelah top-up pertama di tab Tabungan.</p>')+'</div>';
var sub=h.nextElementSibling;h.insertAdjacentHTML('beforebegin',html);if(sub&&sub.tagName==='P')sub.remove();h.remove()}
var o=new MutationObserver(deco);o.observe($('view'),{childList:true});o.observe($('side'),{childList:true});deco();
})();
