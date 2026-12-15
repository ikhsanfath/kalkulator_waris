/* Mesin hitung zakat, tanpa dependensi. */
(function(g){
const NISAB_BULAN=7640144, NISAB_TAHUN=91681728; // BAZNAS SK 15/2026
const n=v=>Math.max(0,Number(v)||0);
const uang=(dasar,nisab,haul=true,k=.025)=>{const wajib=haul&&dasar>0&&dasar>=nisab;return{dasar,nisab,wajib,zakat:wajib?Math.round(dasar*k):0}};
// kombinasi a*x+b*y<=jml yang mencakup ternak terbanyak (imbang: pilih y lebih banyak)
function kombi(jml,x,y){let best=[0,0,0];for(let b=0;b*y<=jml;b++){const a=Math.floor((jml-b*y)/x),c=a*x+b*y;if(c>=best[2])best=[a,b,c]}return best}
const Z={NISAB_BULAN,NISAB_TAHUN,
 penghasilan:(total,periode)=>uang(n(total),periode==='tahun'?NISAB_TAHUN:NISAB_BULAN),
 harta(d){const h=n(d.hargaEmas);if(!h)return null;return uang(Math.max(0,n(d.kas)+n(d.investasi)+n(d.gram)*h-n(d.utang)),85*h,d.haul)},
 dagang(d){const h=n(d.hargaEmas);if(!h)return null;return uang(Math.max(0,n(d.stok)+n(d.kas)+n(d.piutang)-n(d.utang)),85*h,d.haul)},
 perak(gram,harga,haul){return uang(n(gram)*n(harga),595*n(harga),haul)},
 tani(kg,air){const k={alami:.1,biaya:.05,campur:.075}[air];const wajib=n(kg)>=653;return{wajib,kadar:k,kg:wajib?Math.round(n(kg)*k*100)/100:0}},
 ternak(jenis,jml){const j=Math.floor(n(jml));
  if(jenis==='kambing'){const e=j<40?0:j<=120?1:j<=200?2:j<400?3:Math.floor(j/100);return e?e+' ekor kambing/domba':''}
  if(jenis==='sapi'){if(j<30)return'';const[a,b]=kombi(j,30,40);return[a&&a+" ekor tabi’ (umur 1 tahun)",b&&b+' ekor musinnah (umur 2 tahun)'].filter(Boolean).join(' dan ')}
  if(j<5)return'';if(j<25)return Math.floor(j/5)+' ekor kambing';
  if(j<=120){const t=[[35,'1 bintu makhadh (unta betina 1 tahun)'],[45,'1 bintu labun (unta betina 2 tahun)'],[60,'1 hiqqah (unta betina 3 tahun)'],[75,'1 jadza’ah (unta betina 4 tahun)'],[90,'2 bintu labun'],[120,'2 hiqqah']];return t.find(r=>j<=r[0])[1]}
  const[a,b]=kombi(j,40,50);return[a&&a+' bintu labun',b&&b+' hiqqah'].filter(Boolean).join(' dan ')},
 fitrah:(jiwa,harga)=>{const j=Math.floor(n(jiwa));return{jiwa:j,kg:j*2.5,rupiah:j*n(harga)}},
 rikaz:v=>Math.round(n(v)*.2)
};
if(typeof module!=='undefined')module.exports=Z;else g.Zakat=Z;
})(this);
