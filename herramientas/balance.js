// Balance: N partidos entre clubes de Primera con plantel descansado. Agrupa por diferencia de fuerza.
// Uso: node herramientas/balance.js   (necesita Node.js; no modifica nada del juego)
const fs=require('fs');const path=require('path');const R=path.join(__dirname,'..')+'/';
eval.call(globalThis, fs.readFileSync(R+'nombres.js','utf8'));
for(const f of ['core','data','gen','engine','world','liga','market','staff','intl','dt']) eval.call(globalThis, fs.readFileSync(R+'js/'+f+'.js','utf8'));
const B={}; const bk=d=>d<2?'a) <2':d<4?'b) 2-4':d<6?'c) 4-6':'d) >=6';
let tot={n:0,g:0,sh:0,sot:0,xg:0,big:0,home:0,dr:0};
for(let w=0;w<6;w++){ G.newWorld('T'); G.S.user=-1;
 const cl=G.S.clubs.filter(c=>c.div===0);
 for(let i=0;i<500;i++){ const h=cl[G.ri(0,cl.length-1)], a=cl[G.ri(0,cl.length-1)]; if(h===a) continue;
  G.autoLineup(h);G.autoLineup(a);
  const sh=G.clubStrength(h), sa=G.clubStrength(a), d=Math.abs(sh-sa), fav=sh>=sa?0:1;
  const m=new G.Match(G.sideFor(h),G.sideFor(a),{}).runAll();
  const b=B[bk(d)]||(B[bk(d)]={n:0,g:0,sh:0,sot:0,fw:0,fd:0,fl:0,big:0,favHome:0,fwHome:0,favAway:0,fwAway:0});
  const s=m.score; const res=s[fav]>s[1-fav]?'w':s[0]===s[1]?'d':'l';
  b.n++; b.g+=s[0]+s[1]; b.sh+=m.st[0].sh+m.st[1].sh; b.sot+=m.st[0].sot+m.st[1].sot; b['f'+res]++; b.big+=Math.abs(s[0]-s[1])>=4;
  if(fav===0){b.favHome++; b.fwHome+=res==='w';} else {b.favAway++; b.fwAway+=res==='w';}
  tot.n++; tot.g+=s[0]+s[1]; tot.sh+=m.st[0].sh+m.st[1].sh; tot.sot+=m.st[0].sot+m.st[1].sot; tot.xg+=m.st[0].xg+m.st[1].xg; tot.big+=Math.abs(s[0]-s[1])>=4; tot.home+=s[0]>s[1]; tot.dr+=s[0]===s[1];
  G.squadOf(h).concat(G.squadOf(a)).forEach(p=>{p.cond=100;p.inj=null;p.sus=0;});
 }}
const pc=(x,n)=>(100*x/n).toFixed(0)+'%';
console.log('Diferencia de fuerza | partidos | goles/partido | % remates al arco | favorito G/E/P | gana fav. local | gana fav. visitante | goleadas (dif>=4)');
Object.keys(B).sort().forEach(k=>{const b=B[k];console.log(k.slice(3).padEnd(6),'|',b.n,'|',(b.g/b.n).toFixed(2),'|',pc(b.sot,b.sh),'|',pc(b.fw,b.n)+'/'+pc(b.fd,b.n)+'/'+pc(b.fl,b.n),'|',pc(b.fwHome,b.favHome),'|',pc(b.fwAway,b.favAway),'|',pc(b.big,b.n));});
console.log('TOTAL',tot.n,'partidos | goles',(tot.g/tot.n).toFixed(2),'| remates',(tot.sh/tot.n).toFixed(1),'| al arco',pc(tot.sot,tot.sh),'| xG',(tot.xg/tot.n).toFixed(2),'| goles/xG',(tot.g/tot.xg).toFixed(2),'| local gana',pc(tot.home,tot.n),'| empates',pc(tot.dr,tot.n),'| goleadas',pc(tot.big,tot.n));
