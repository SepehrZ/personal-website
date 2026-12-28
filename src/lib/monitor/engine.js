/* The monitor tests: drawing, measuring and scoring. Plain JavaScript that works on the page by element id.
   React draws the page once (src/components/monitor) and never changes these elements again, so the two do not clash.
   Import this file once, in the browser, after the page is on the screen. */
{
const noHover=matchMedia('(hover:none)').matches;
const $=i=>document.getElementById(i), TAU=Math.PI*2;
/* the font for text on a canvas. next/font gives Archivo a name of its own and keeps it in this variable */
const FACE=getComputedStyle(document.documentElement).getPropertyValue('--font-archivo')+',Arial,sans-serif';
/* Nothing is saved between visits: marks, answers and results live in memory and are gone when the page is
   reloaded or closed. Anything an older version left in the browser is deleted here. */
const mem={},rd=(k,d)=>{try{return JSON.parse(mem[k]??null)??d}catch{return d}},wr=(k,v)=>{mem[k]=JSON.stringify(v)};
try{Object.keys(localStorage).filter(k=>k.startsWith('moncheck.')).forEach(k=>localStorage.removeItem(k))}catch{}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()}); /* coming back with the Back button is a new visit too */
/* The first monitor uses plain keys and any other monitor has its own set in moncheck.all.
   Each tab remembers its own monitor (CUR), so two tabs on two monitors never mix. */
const KEEP=['wres','nat','inch','name','port','con','want','vrr','results','left','leftn','fast'];let CUR='',NAT=0;
const other=k=>CUR&&CUR!==rd('moncheck.scr','')&&KEEP.includes(k.slice(9)),sets=()=>{const a=rd('moncheck.all',{});return a&&typeof a==='object'&&!Array.isArray(a)?a:{}};
const load=(k,d)=>other(k)?(sets()[CUR]||{})[k.slice(9)]??d:rd(k,d),save=(k,v)=>{if(!other(k))return wr(k,v);const a=sets();(a[CUR]=a[CUR]&&typeof a[CUR]==='object'?a[CUR]:{})[k.slice(9)]=v;wr('moncheck.all',a)};
/* anything read back is checked first, so damaged saved data can't break the page */
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;
function clean(o){
  const i=obj(o),k={};for(const x in i)if(i[x]==='good'||i[x]==='bad'||i[x]==='meas')k[x]=i[x];
  if(typeof i.hv==='string'&&/^\d+(\.\d+)? Hz/.test(i.hv))k.hv=i.hv.slice(0,120);if(num(i.gv,1,4))k.gv=i.gv;if(typeof i.gt==='boolean')k.gt=i.gt;if(typeof i.gc==='string')k.gc=i.gc.slice(0,80);
  if(num(i.bv,1,60))k.bv=i.bv;if(num(i.wv,200,254))k.wv=i.wv;if(num(i.sv,1,60))k.sv=i.sv;if(num(i.od,0,4))k.od=i.od;if(num(i.oh,20,1200))k.oh=i.oh;if(/^(clean|dark|halo)$/.test(i.oq))k.oq=i.oq;if(num(i.mb,.1,400))k.mb=i.mb;if(i.ml===true)k.ml=true;if(num(i.me,.05,20))k.me=i.me;if(i.hu===true)k.hu=true;if(num(i.mh,20,1200))k.mh=i.mh;
  k.ol=(Array.isArray(i.ol)?i.ol:[]).filter(m=>m&&num(m.h,20,1200)&&num(m.o,0,4)&&/^(clean|dark|halo)$/.test(m.q)).slice(0,8).map(m=>({h:m.h,o:m.o,q:m.q}));
  k.marks=(Array.isArray(i.marks)?i.marks:[]).filter(m=>m&&num(m.x,0,1)&&num(m.y,0,1)).slice(0,40).map(m=>({x:m.x,y:m.y,t:/^\w{2,5}$/.test(m.t)?m.t:'dead',c:String(m.c||'').slice(0,60)}));return k}
const list0=v=>Array.isArray(v)?v:[];
let hz=0, results=clean(load('moncheck.results',{}));
/* read, change, write: another tab on the same monitor may have saved since */
const edit=f=>{results=clean(load('moncheck.results',{}));f(results);save('moncheck.results',results)};
const OD=['Lowest setting','Setting 2','Setting 3','Setting 4','Setting 5'];
const OLDR=[24,30,48,50,60,75,85,90,100,120,144,160,165,170,175,180,200,240,260,280,300,320,360,390,400,420,480,500,540,600,720,750,1000];
const RATES=[24,30,48,50,60,70,72,75,85,90,95,100,110,120,125,144,155,160,165,170,175,180,185,200,220,240,250,260,270,275,280,300,310,320,330,340,360,380,390,400,420,475,480,488,500,520,540,560,565,600,610,620,720,750,800,820,920,1000,1060,1080,1100];
const P={blr:48,gw:2.2,gr:2.2,gg:2.2,gb:2.2,ga:2.2,speed:960,blk:12,wht:243,od:0,fx:.5,fy:.5,rate:RATES.indexOf(load('moncheck.want',OLDR[load('moncheck.rate',-1)]||0))};           // values the viewer can adjust during a test

/* ---------- drawing helpers: every canvas is sized in real screen pixels ---------- */
const g=v=>`rgb(${v},${v},${v})`, dpr=()=>window.devicePixelRatio||1;
const fill=(c,w,h,col)=>{c.fillStyle=col;c.fillRect(0,0,w,h)};
const txt=(c,s,x,y,px,col,al='center')=>{c.fillStyle=col;const f=q=>`600 ${q}px ${FACE}`,W=c.canvas.width*.97;c.font=f(px);{const m=c.measureText(s).width;if(m>W)c.font=f(px*W/m)}c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)};
const tiles=new Map();
/* a small repeating tile, built pixel by pixel: f(x,y) gives [r,g,b] */
function tile(c,key,tw,th,f){
  let t=tiles.get(key);
  if(!t){t=document.createElement('canvas');t.width=tw;t.height=th;const k=t.getContext('2d'),d=k.createImageData(tw,th);
    for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const p=f(x,y),i=(y*tw+x)*4;d.data[i]=p[0];d.data[i+1]=p[1];d.data[i+2]=p[2];d.data[i+3]=255}
    k.putImageData(d,0,0);tiles.set(key,t)}
  return c.createPattern(t,'repeat');
}
const W=[255,255,255],K=[0,0,0];
const checker=(c,n)=>tile(c,'ck'+n,2*n,2*n,(x,y)=>((x/n|0)+(y/n|0))%2?K:W);
const vline=(c,n)=>tile(c,'v'+n,2*n,1,x=>(x/n|0)%2?K:W), hline=(c,n)=>tile(c,'h'+n,1,2*n,(x,y)=>(y/n|0)%2?K:W);
const solid=(label,col)=>({label,draw:(c,w,h)=>fill(c,w,h,col)});

function ramp(c,x,y,w,h,ch,steps=256){
  for(let i=0;i<steps;i++){const v=Math.round(i/(steps-1)*255),a=Math.round(i*w/steps),b=Math.round((i+1)*w/steps);
    c.fillStyle=ch==='w'?g(v):`rgb(${ch==='r'?v:0},${ch==='g'?v:0},${ch==='b'?v:0})`;c.fillRect(x+a,y,b-a,h)}
}
function patches(c,w,h,levels,bg,ink,map=v=>v){
  fill(c,w,h,g(bg));const n=levels.length,cols=w>h?5:4,rows=Math.ceil(n/cols),cw=w/cols,ch=h/rows,fs=Math.max(11*dpr(),Math.min(cw,ch)*.13);
  levels.forEach((v,i)=>{const x=(i%cols)*cw,y=(i/cols|0)*ch;c.fillStyle=g(map(v));c.fillRect(Math.round(x+cw*.16),Math.round(y+ch*.12),Math.round(cw*.68),Math.round(ch*.58));txt(c,v,x+cw/2,y+ch*.84,fs,g(ink))});
}
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);

/* gamma: k lit lines out of 4 = k/4 of full light; the box is the solid level that should equal it */
function gamma(c,w,h,ch,gm=P['g'+ch]){
  const on=v=>[ch==='w'||ch==='r'?v:0,ch==='w'||ch==='g'?v:0,ch==='w'||ch==='b'?v:0], css=v=>`rgb(${on(v)})`;
  [1,2,3].forEach((k,i)=>{const x=Math.round(i*w/3),x2=Math.round((i+1)*w/3),lit=k===2?y=>y%2===0:k===1?y=>y===0:y=>y!==0;
    c.fillStyle=tile(c,'g'+ch+k,1,4,(_,y)=>lit(y)?on(255):K);c.fillRect(x,0,x2-x,h);
    const s=Math.round(Math.min(w/3,h)*.46),v=Math.round(255*Math.pow(k/4,1/gm));
    c.fillStyle=css(v);c.fillRect(Math.round((x+x2-s)/2),Math.round((h*.42)-s/2),s,s);
  });
}
function angle(c,w,h){
  c.fillStyle=tile(c,'gw2',1,4,(_,y)=>y%2===0?W:K);c.fillRect(0,0,w,h);
  c.fillStyle=g(Math.round(255*Math.pow(.5,1/P.ga)));const n=w>h?8:4,s=w/n,m=Math.ceil(h/s);
  for(let y=0;y<m;y++)for(let x=0;x<n;x++){c.beginPath();c.arc((x+.5)*s,(y+.5)*h/m,Math.min(s,h/m)*.3,0,TAU);c.fill()}
}
function geometry(c,w,h){
  fill(c,w,h,'#000');const n=16,s=w/n,rows=Math.floor(h/s/2)*2,oy=(h-rows*s)/2,t=Math.max(1,Math.round(dpr()));
  c.fillStyle='#8c8c8c';for(let i=0;i<=n;i++)c.fillRect(Math.min(w-t,Math.round(i*s)),0,t,h);
  for(let i=0;i<=rows;i++)c.fillRect(0,Math.round(oy+i*s),w,t);
  c.strokeStyle='#fff';c.lineWidth=2*t;const ring=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
  {const H=open&&h>600?h-Math.round(164*dpr()):h;ring(w/2,H/2,Math.min(w,H)*.46)}const r=Math.min(w,h)*.13;for(const x of[r*1.2,w-r*1.2])for(const y of[r*1.2,h-r*1.2])ring(x,y,r);
  const edge=(i,k,q)=>{c.fillStyle=q;c.fillRect(i,i,w-2*i,k);c.fillRect(i,h-k-i,w-2*i,k);c.fillRect(i,i,k,h-2*i);c.fillRect(w-k-i,i,k,h-2*i)},E=4*t;edge(E,E,'#000');edge(0,E,'#f00');
}
function sharp(c,w,h){
  const a=[checker(c,1),vline(c,1),hline(c,1),checker(c,2),vline(c,2),hline(c,2)],n=['1 pixel checker','1 pixel columns','1 pixel rows','2 pixel checker','2 pixel columns','2 pixel rows'];
  fill(c,w,h,'#000');const cw=w/3,ch=h/2,f=Math.max(9,Math.min(cw,ch)*.06);
  a.forEach((p,i)=>{const x=Math.round((i%3)*cw),y=Math.round((i/3|0)*ch);c.fillStyle=p;c.fillRect(x,y,Math.ceil(cw),Math.ceil(ch));
    c.fillStyle='#000';c.fillRect(Math.round(x+cw*.2),Math.round(y+ch*.44),Math.round(cw*.6),Math.round(ch*.12));txt(c,n[i],x+cw/2,y+ch/2,f,'#fff')});
}
function text(c,w,h,ink,bg){
  fill(c,w,h,bg);const d=dpr(),s='Quick zebras jump over 0O 1lI rn m, 8B 5S';let y=h*.07;
  for(const p of[9,10,11,12,14,16,20,26,34]){const q=p*d;if(y+q>h*.96)break;c.fillStyle=ink;c.textAlign='left';c.textBaseline='top';c.font=`400 ${q}px Arial,sans-serif`;{const k=(p+' px  '+s).split(' ');while(k.length>3&&c.measureText(k.join(' ')).width>w*.9)k.pop();c.fillText(k.join(' '),w*.05,y)}y+=q*1.75}
}
/* a thin diagonal line worked out separately for each colour stripe, in both stripe orders */
function subpixel(c,w,h){
  const gp=Math.max(26,Math.round(h/14)),th=1.5*dpr(),H2=Math.round(gp/.22),k2=gp/H2,half=w>>1;
  [0,1].forEach(bgr=>{c.fillStyle=tile(c,'sub'+bgr+gp+th,gp,H2,(x,y)=>{const o=[0,0,0];for(let s=0;s<3;s++){let on=0;for(let q=0;q<3;q++){const u=(((x+(s+(q+.5)/3)/3-(y+.5)*k2)%gp)+gp)%gp;if(u<th)on++}o[bgr?2-s:s]=255-Math.round(255*Math.pow(on/3,1/1.2))}return o});c.fillRect(bgr?half:0,0,bgr?w-half:half,h)});
  const f=Math.max(12,h*.045);[['RGB',.25],['BGR',.75]].forEach(([s,p])=>{c.fillStyle='#fff';c.fillRect(w*p-f*2,h*.07,f*4,f*2);txt(c,s,w*p,h*.07+f,f*1.2,'#000')});
  c.fillStyle='#000';c.fillRect(half,0,1,h);
}
const BARS=['#fff','#ff0','#0ff','#0f0','#f0f','#f00','#00f','#000'];
function bars(c,w,h){BARS.forEach((b,i)=>{const x=Math.round(i*w/8);c.fillStyle=b;c.fillRect(x,0,Math.ceil(w/8)+1,h)})}
function hues(c,w,h){
  const a=c.createLinearGradient(0,0,w,0);for(let i=0;i<=12;i++)a.addColorStop(i/12,`hsl(${i*30} 100% 50%)`);fill(c,w,h,a);
  const b=c.createLinearGradient(0,0,0,h);b.addColorStop(0,'#fff');b.addColorStop(.5,'rgba(255,255,255,0)');b.addColorStop(.5,'rgba(0,0,0,0)');b.addColorStop(1,'#000');fill(c,w,h,b);
}
function satur(c,w,h){
  const H=[0,60,120,180,240,300],n=16;H.forEach((u,r)=>{const y=Math.round(r*h/6);for(let i=0;i<n;i++){const s=(i+1)/n,x=Math.round(i*w/n),a=[0,1,2].map(k=>{const m=(k*120-u+540)%360-180,on=Math.abs(m)<=60?1:0;return Math.round(255*(on?1:1-s))});
    c.fillStyle=`rgb(${a})`;c.fillRect(x,y,Math.ceil(w/n)+1,Math.ceil(h/6)+1)}});
}
/* wide colour uses page colours, not canvas, so the browser converts them for the real screen */
const P3=['1 0 0','0 1 0','0 0 1'].map((q,i)=>`<span data-s="background:${['#f00','#0f0','#00f'][i]}"><i data-s="background:color(display-p3 ${q})"></i></span>`).join('');
function card(c,w,h){
  fill(c,w,h,'#6e6e6e');const s=w/16,rows=Math.round(h/s),rh=h/rows,t=Math.max(1,Math.round(w/900));
  c.fillStyle='#d8d8d8';for(let i=1;i<16;i++)c.fillRect(Math.round(i*s),0,t,h);for(let i=1;i<rows;i++)c.fillRect(0,Math.round(i*rh),w,t);
  const R=Math.min(w,h)*.44,X=w/2,Y=h/2;c.save();c.beginPath();c.arc(X,Y,R,0,TAU);c.clip();c.fillStyle='#000';c.fillRect(X-R,Y-R,2*R,2*R);
  const L=X-R,D=2*R;c.fillStyle='#fff';c.fillRect(L,Y-R,D,D*.17);
  ['#ff0','#0ff','#0f0','#f0f','#f00','#00f'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(Math.round(L+i*D/6),Math.round(Y-R*.66),Math.ceil(D/6)+1,Math.round(D*.27))});
  ramp(c,Math.round(L),Math.round(Y-R*.12),Math.round(D),Math.round(D*.12),'w');ramp(c,Math.round(L),Math.round(Y+R*.12),Math.round(D),Math.round(D*.12),'w',12);
  [vline(c,1),checker(c,1),hline(c,1),vline(c,2),checker(c,2),hline(c,2)].forEach((q,i)=>{c.fillStyle=q;c.fillRect(Math.round(L+i*D/6),Math.round(Y+R*.36),Math.ceil(D/6)+1,Math.round(D*.17))});
  c.fillStyle='#000';c.fillRect(L,Y+R*.7,D,R);[8,16,24].forEach((v,i)=>{c.fillStyle=g(v);c.fillRect(X-R*.33+i*R*.22,Y+R*.75,R*.2,R*.13)});
  c.restore();c.strokeStyle='#fff';c.lineWidth=3*t;c.beginPath();c.arc(X,Y,R,0,TAU);c.stroke();
  const r=Math.min(s,rh)*.95;for(const x of[s,w-s])for(const y of[rh,h-rh]){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
}
/* moving targets: position comes from the clock, so a slow frame never changes the speed */
const at=(t,len,w,v)=>Math.round((t/1000*v)%(w+len)-len);
/* whole pixels per refresh, so the page adds no judder of its own */
let hz0=0;const even=v=>hz0>20?Math.max(1,Math.round(v/hz0))*hz0:v;
function ghost(c,w,h,t,n,trail){
  const L=[[255,0],[0,30],[128,40],[60,190],[230,190]],lh=h/L.length;
  L.forEach(([bg,fg],i)=>{const y=Math.round(i*lh),s=Math.round(lh*.6),v=calmV(P.speed,w,s*2.4),x=at(t,s*2.4,w,v),yy=y+Math.round(lh*.2);c.fillStyle=g(bg);c.fillRect(0,y,w,Math.ceil(lh)+1);
    if(trail&&i<2){c.fillStyle=g(fg);for(let k=9;k>0;k--){c.globalAlpha=.34*(1-k/10);c.fillRect(Math.round(x-k*s*.09),yy,s,s)}c.globalAlpha=1}else if(trail&&i>2){c.fillStyle=g(Math.max(0,Math.min(255,bg+(bg>fg?70:-60))));c.fillRect(x-Math.round(s*.28),yy,Math.round(s*.3),s)}

    c.fillStyle=g(fg);c.fillRect(x,yy,s,s);
    if(trail&&/^[024]$/.test(i)){const l=['Smear in its own shade: too slow','','Clean','','Edge in the opposite shade: too high'][i],p=Math.max(10,Math.min(lh*.26,w/28));c.font=`600 ${p}px ${FACE}`;const m=c.measureText(l).width;c.fillStyle='#111';c.fillRect(w*.02,y+lh*.5-p*.85,m+w*.02,p*1.7);txt(c,l,w*.03,y+lh*.5,p,'#fff','left')}});
}
/* our own rocket: thin lines, a round window and small letters show blur and stutter better than a plain shape */
let ship=null;
function rocket(s){
  const W1=Math.round(s*2);if(ship&&ship.height===s)return ship;ship=document.createElement('canvas');ship.width=W1;ship.height=s;const k=ship.getContext('2d'),u=s/100,P2=(f,q)=>{k.fillStyle=f;k.beginPath();q();k.fill()};
  P2('#ff9d3c',()=>{k.moveTo(34*u,34*u);k.lineTo(2*u,50*u);k.lineTo(34*u,66*u)});P2('#ffe08a',()=>{k.moveTo(34*u,42*u);k.lineTo(16*u,50*u);k.lineTo(34*u,58*u)});
  P2('#7fa8d8',()=>{k.moveTo(38*u,30*u);k.lineTo(30*u,4*u);k.lineTo(76*u,27*u)});P2('#7fa8d8',()=>{k.moveTo(38*u,70*u);k.lineTo(30*u,96*u);k.lineTo(76*u,73*u)});
  P2('#e8e8e8',()=>{k.moveTo(34*u,26*u);k.lineTo(140*u,26*u);k.quadraticCurveTo(180*u,30*u,197*u,50*u);k.quadraticCurveTo(180*u,70*u,140*u,74*u);k.lineTo(34*u,74*u)});
  k.strokeStyle='#a9aeb6';k.lineWidth=Math.max(1,u*1.4);for(const x of[44,50,56]){k.beginPath();k.moveTo(x*u,27*u);k.lineTo(x*u,73*u);k.stroke()}
  P2('#2b4a6e',()=>k.arc(140*u,50*u,14*u,0,TAU));P2('#cfe6ff',()=>k.arc(136*u,45*u,4.5*u,0,TAU));
  txt(k,'MC-29',92*u,45*u,15*u,'#2b4a6e');txt(k,'blur check',92*u,61*u,8.5*u,'#5b6573');return ship
}
/* every rocket flies at the same speed; a row only gets a new picture every d-th refresh */
function rates(c,w,h,t,n,div){
  const bad=!!div,big=c===full.c,R=hz||60,u=dpr(),wide=w/u>=700;div=div||(hz0>=200?[1,2,4,8]:[1,2,4]);
  fill(c,w,h,'#202020');const top=big?Math.round((h/u<420?44:64)*u):0,lh=(h-top)/div.length,s=Math.round(Math.min(lh*.5,124*u));
  div.forEach((d,i)=>{const y=top+i*lh;if(n%d===0||!rates.x||rates.x[i]===undefined)(rates.x=rates.x||[])[i]=t;
    const im=rocket(s),x=at(rates.x[i]??t,im.width,w,calmV(P.speed,w,im.width,2));c.drawImage(im,x,Math.round(y+lh*.42));
    const f=Math.round(R/d),want=Math.round(R/[1,2,4][i]),p=Math.max((big?15:12)*u,Math.min(lh*.15,(wide?30:22)*u)),ty=y+p*.95;
    if(bad){txt(c,i<2?`Should be ${want} Hz, looks like ${f} Hz`:f+' Hz',w*.03,y+lh*.16,Math.max(12*u,h*.045),i<2?'#ffb4a8':'#ccc','left')}
    else{txt(c,f+' Hz',w*.03,ty,p,'#fff','left');
      if(big){const m=c.measureText(f+' Hz').width,step=Math.round(P.now*d/R),k=wide?
          i?`New picture every ${d===2?'2nd':d+'th'} refresh, so it looks like a ${f} Hz screen. It jumps ${step} px each time${f<40?', and you can see it stutter':', so it looks blurrier'}.`:`New picture on every refresh. This is your screen at full speed: the smoothest and sharpest row. It moves ${step} px each time.`
          :i?`${f<40?'Stutters':'Blurrier'}: jumps ${step} px each time`:`Full speed: ${step} px each time`;
        txt(c,k,w*.03+m+14*u,ty+p*.06,Math.max(12*u,Math.min(p*.6,17*u)),'#c4c4c4','left')}}
    c.fillStyle='#4a4a4a';c.fillRect(0,Math.round(y+lh)-1,w,1)});
  if(!big)return;
  /* live numbers, measured on this screen */
  const miss=SK.m&&t-SK.t<2000;c.fillStyle='#0d0d0d';c.fillRect(0,0,w,top);c.fillStyle='#4a4a4a';c.fillRect(0,top-1,w,1);
  [[hz?hz.toFixed(wide?1:0)+' Hz':'...',wide?'Your screen refreshes':'Your screen'],[hz?Math.round(SK.f||hz)+' fps':'...',miss?'Missed a frame':wide?'Frame rate, steady':'Steady',miss?'#ffb020':'#7fdc9a'],[Math.round(P.now)+'',wide?'Pixels a second (speed)':'Pixels a sec'],[hz?Math.round(P.now/R)+'':'...',wide?'Pixels a picture, top row':'Per picture']].forEach(([a,b,k],i)=>{const x=w*.03+i*w*.94/4,z=top/64;
    c.save();c.beginPath();c.rect(x,0,w*.94/4,top);c.clip();txt(c,a,x,z*23,Math.max(15*u,z*23),k||'#fff','left');txt(c,b,x,z*48,Math.max(wide?12*u:10.5*u,z*13),k||'#b8b8b8','left');c.restore()})
}
/* enough boxes that none lights up more than 2.4 times a second, however fast the screen is */
const boxes=(w,h)=>{const N=Math.max(60,Math.ceil((hz||60)/2.4)),cols=Math.ceil(Math.sqrt(N*w/h)),rows=Math.ceil(N/cols);return[cols,rows]};
function skip(c,w,h,t,n){
  fill(c,w,h,'#000');const[cols,rows]=boxes(w,h),cw=w/cols,ch=h/rows,k=n%(cols*rows),m=Math.max(2,cw*.04);
  c.strokeStyle='#3a3a3a';c.lineWidth=1;for(let i=0;i<cols*rows;i++)c.strokeRect((i%cols)*cw+m+.5,(i/cols|0)*ch+m+.5,cw-2*m,ch-2*m);
  if(n>=0){c.fillStyle='#fff';c.fillRect((k%cols)*cw+m,(k/cols|0)*ch+m,cw-2*m,ch-2*m)}
}
/* a moving bar flashes each spot it crosses; keep that under 3 a second */
const calmV=(v,w,len,n=1)=>{const lim=2*(w+len)/n;let q=even(v);if(q>lim)q=hz0>20?Math.max(1,Math.floor(lim/hz0))*hz0:lim;P.cap=q<even(v)*.97;return P.now=q};
function tear(c,w,h,t){fill(c,w,h,'#101010');const s=Math.round(w*.05);c.fillStyle='#f0f0f0';c.fillRect(at(t,s,w,calmV(P.speed,w,s)),0,s,h)}
function board(c,w,h){fill(c,w,h,'#000');c.fillStyle='#fff';for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)c.fillRect(Math.round(x*w/4),Math.round(y*h/4),Math.ceil(w/4),Math.ceil(h/4))}
/* refresh rate: time covered / refreshes that fit in it, so one slow frame doesn't lower the reading */
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
/* Walk along the timeline and give each gap a whole number of refreshes, then re-estimate the period and repeat.
   Works with exact times and with browsers such as Firefox that round to 1 ms. */
const walk=(a,p)=>{let t=0,T=0,n=0,miss=0;for(const d of a){t+=d;const k=Math.max(1,Math.round((t-T)/p));T+=k*p;T+=(t-T)*.12;n+=k;miss+=k-1}return{n,miss,p:t/n}};
function rate(a){
  const m=med(a),whole=a.every(d=>Math.abs(d-Math.round(d))<.02),b=a.filter(d=>d<m*1.5+(whole?.6:0));let p=b.reduce((x,y)=>x+y,0)/b.length,w;
  for(let i=0;i<6;i++){w=walk(a,p);if(Math.abs(w.p-p)<1e-5)break;p=w.p}
  return{hz:1000/p,ms:p,lim:p*1.5+(whole?.6:0),rough:w.miss>w.n*.2||!whole&&b.filter(d=>Math.abs(d-p)>p*.25).length>b.length*.2,miss:w.miss,max:Math.max(...a)}}
let fsOff=0,fsR=null,fsB=0,fs=[],fsN=0,fsMiss=0,fsMax=0,fsT=0;
const fsReset=()=>{fs=[];fsN=fsMiss=fsMax=fsB=0;fsR=null;fsT=performance.now()+700};
const sayHz=()=>{const h=near(fsR.hz),w=goal();$('live').textContent=`Running at ${h} hertz. `+(w?h<w?`Below its full ${w} hertz.`:'That is its full speed.':'')+` ${fsMiss} missed frames.`};
const near=v=>{const n=RATES.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);return Math.abs(n-v)/n<.012?n:Math.round(v)};
function refresh(c,w,h,t,n0,fake){
  fill(c,w,h,'#111');const u=Math.min(w/16,h/9),big=u*2.1;
  if(fake){fs=fake.fs;fsN=fs.length;fsMiss=rate(fs).miss;fsMax=Math.max(...fs)}else if(!open&&gaps.length>=40){fs=gaps.slice();fsN=fs.length;fsMiss=rate(fs).miss;fsMax=Math.max(...fs)}
  if(fs.length<40){txt(c,'Measuring…',w/2,h*.3,u,'#f2f2f2');return}
  const q=fake||!open||!fsR?rate(fs):fsR,n=near(q.hz),want=fake?fake.want:goal();
  txt(c,n+' Hz',w/2,h*.16,big,'#fff');
  let m='Exact reading '+q.hz.toFixed(2)+' Hz.'+(open?dual()?' Pick its full speed at this resolution below.':' Pick what your monitor is sold as below.':''),col='#c8c8c8';
  if(want){const ok=n>=want||q.hz>=want*.99;m=ok?(n>want&&q.hz>want*1.01?'Faster than the '+want+' Hz you set':'Running at its full '+want+' Hz'):'Below the '+want+' Hz you set. Raise it in Windows display settings.';col=ok?'#fff':'#ff8a8a'}
  if(q.rough&&!fake){m='Timing is uneven, so this is rough. Close other apps, or turn off VRR for the browser.';col='#ffd166'}
  const M=w<640*dpr()?m.replace('. ','.|').split('|'):[m],f=Math.min(Math.max(u*.42,15*dpr()),w/Math.max(...M.map(q=>q.length))*1.75);M.forEach((q,i)=>txt(c,q,w/2,h*.33+(i-(M.length-1)/2)*f*1.3,f,col));
  const x=w*.06,W2=w*.88,y=h*.4,H2=h*.28,top=q.ms*4,N=Math.min(240,Math.floor(W2/3)),a=fs.slice(-N),bw=W2/N;
  c.fillStyle='#1e1e1e';c.fillRect(x,y,W2,H2);
  a.forEach((d,i)=>{const bh=Math.min(1,d/top)*H2,bad=d>=q.lim;c.fillStyle=bad?'#ff5a5a':'#d6d6d6';c.fillRect(Math.round(x+i*bw),Math.round(y+H2-bh),Math.max(1,Math.floor(bw)-1),Math.round(bh))});
  const s=[[q.ms.toFixed(2)+' ms','per frame'],[fsMax.toFixed(1)+' ms','longest frame'],[String(fsMiss),'missed of '+(fsN+fsMiss)]],e=Math.max(12*dpr(),u*.3);
  s.forEach(([v,l],i)=>{const X=w*(.2+.3*i);txt(c,v,X,h*.77,Math.min(Math.max(15*dpr(),u*.5),w*.27/v.length*1.7),'#fff');txt(c,l,X,h*.77+Math.max(20*dpr(),u*.52),Math.min(e,w*.3/l.length*2),'#b8b8b8')});
}
/* ---------- interactive pieces ---------- */
/* threshold: a box blinks slowly at one level; the lowest one you still see is the result */
const blink=(key,bg)=>(c,w,h,t)=>{fill(c,w,h,g(bg));const s=Math.round(Math.min(w,h)*.3);if(t%1400<700){c.fillStyle=g(P[key]);c.fillRect(Math.round((w-s)/2),Math.round(h*.36-s/2),s,s)}};
/* finest shade: find the odd tile; the difference shrinks after each hit and grows after a miss */
const SH={};
function shNew(){const n=SH.r<3?3:SH.r<7?4:5;SH.n=n;SH.odd=Math.random()*n*n|0;SH.base=70+(Math.random()*120|0);SH.up=Math.random()<.5?1:-1}
function shReset(){Object.assign(SH,{at:null,d:26,best:0,miss:0,r:0,end:false,msg:(noHover?'Tap':'Click')+' the tile that looks different'});shNew()}
const shBox=(w,h)=>{const s=Math.min(w*.92,h*.84),q=s/SH.n;return{x:(w-s)/2,y:h*.1,q}};
function shade(c,w,h){
  fill(c,w,h,'#000');const f=Math.max(13*dpr(),h*.03);
  if(SH.end){txt(c,SH.best?'Smallest difference you found: '+SH.best+' out of 255':'No difference found',w/2,h*.36,Math.min(f*1.7,w/22),'#fff');txt(c,SH.best&&SH.best<=2?'That is excellent.':SH.best&&SH.best<=5?'That is normal for a good screen.':'Glare, low contrast or tired eyes can cause this. Try again in a darker room.',w/2,h*.45,Math.min(f,w/38),'#bbb');return}
  const b=shBox(w,h),gp=Math.max(2,b.q*.05);for(let i=0;i<SH.n*SH.n;i++){c.fillStyle=g(SH.base+(i===SH.odd?SH.d*SH.up:0));c.fillRect(Math.round(b.x+(i%SH.n)*b.q+gp),Math.round(b.y+(i/SH.n|0)*b.q+gp),Math.round(b.q-2*gp),Math.round(b.q-2*gp))}
  if(SH.at!=null){c.strokeStyle='#6db3ff';c.lineWidth=Math.max(3,gp);c.strokeRect(b.x+(SH.at%SH.n)*b.q+gp/2,b.y+(SH.at/SH.n|0)*b.q+gp/2,b.q-gp,b.q-gp)}
  {const p=Math.max(14*dpr(),Math.min(f,w/34)),one=w>p*30;if(one)txt(c,`${SH.msg}. Difference ${SH.d}, misses ${SH.miss} of 3`,w/2,h*.05,p,'#ccc');else{txt(c,SH.msg,w/2,h*.025+p*.4,p,'#fff');txt(c,`Difference ${SH.d}, misses ${SH.miss} of 3`,w/2,h*.025+p*1.7,p,'#ccc')}}
}
function shHit(x,y,w,h){
  if(SH.end)return false;const b=shBox(w,h),i=Math.floor((x-b.x)/b.q),j=Math.floor((y-b.y)/b.q);if(i<0||j<0||i>=SH.n||j>=SH.n)return true;SH.at=null;shPick(j*SH.n+i);return true;
}
function shPick(i){
  setTimeout(()=>$('live').textContent=SH.end?'Finished. Smallest difference found: '+(SH.best||'none'):SH.msg+'. '+SH.miss+' of 3 misses',30);
  SH.r++;if(i===SH.odd){SH.best=SH.best?Math.min(SH.best,SH.d):SH.d;SH.msg='Right';if(SH.d===1)SH.end=true;else SH.d=Math.max(1,Math.floor(SH.d*.68))}else{SH.miss++;SH.msg='Not that one';SH.d=Math.min(40,SH.d+2);if(SH.miss>=3)SH.end=true}
  if(SH.best)run.say={...run.say,sv:SH.best};shNew();if(SH.at!=null)SH.at=0;
}
shReset();
/* speakers: a quiet tone sent to one side at a time */
let ac=null,osc=null;
function tone(pan,sweep){hushTone();try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),v=ac.createGain(),p=ac.createStereoPanner(),n=ac.currentTime;o.frequency.setValueAtTime(sweep?60:440,n);if(sweep)o.frequency.exponentialRampToValueAtTime(12000,n+8);v.gain.setValueAtTime(0,n);v.gain.linearRampToValueAtTime(.12,n+.06);p.pan.value=pan;o.connect(v).connect(p).connect(ac.destination);o.start();if(sweep)o.stop(n+8.1);osc=[o,v]}catch{}}
function hushTone(){if(!osc)return;const[o,v]=osc;osc=null;try{v.gain.cancelScheduledValues(ac.currentTime);v.gain.setTargetAtTime(0,ac.currentTime,.02);o.stop(ac.currentTime+.15)}catch{}}
const speak=(l,r)=>(c,w,h,t)=>{fill(c,w,h,'#161616');[[.27,l,'Left'],[.73,r,'Right']].forEach(([x,on,s])=>{const R=Math.min(w*.17,h*.24),X=w*x,Y=h*.38;for(let i=4;i>0;i--){c.fillStyle=on?g(60+i*36+Math.round(Math.sin(t/160-i)*16)):g(26+i*7);c.beginPath();c.arc(X,Y,R*(1.05-(4-i)*.24),0,TAU);c.fill()}txt(c,s,X,Y+R*1.35,Math.max(13*dpr(),h*.04),on?'#fff':'#9a9a9a')})};
/* overdrive: mid greys on grey, where slow pixels and overshoot show up most */
const shape=(c,x,y,s,v)=>{c.fillStyle=g(v);c.fillRect(x,y,s,s);};
function drive(c,w,h,t,n,trail){const s=Math.round(h*.17),L=s*2.2,v=calmV(P.speed,w,L);[[0,0,30],[1,118,60],[2,118,178],[3,230,190]].forEach(([i,b,k])=>{const y=Math.round(i*h/4);c.fillStyle=g(b);c.fillRect(0,y,w,Math.ceil(h/4)+1);const x=at(t+i*.25*(w+L)/v*1000,L,w,v),yy=y+Math.round(h*.04);
  if(trail&&i<2){c.fillStyle=g(k);for(let j=9;j>0;j--){c.globalAlpha=.34*(1-j/10);c.fillRect(Math.round(x-j*s*.09),yy,s,s)}c.globalAlpha=1}else if(trail){c.fillStyle=g(b+(b>k?25:-60));c.fillRect(x-Math.round(s*.28),yy,Math.round(s*.3),s)}
  shape(c,x,yy,s,k);if(trail&&(i===0||i===3)){const l=i?'Edge in the opposite shade: too high':'Smear in its own shade: too slow',p=Math.max(10,Math.min(h*.05,w/28));c.font=`600 ${p}px ${FACE}`;const m=c.measureText(l).width;c.fillStyle='#111';c.fillRect(w*.02,yy+s/2-p*.85,m+w*.02,p*1.7);txt(c,l,w*.03,yy+s/2,p,'#fff','left')}})}
function lanes(c,w,h,t){fill(c,w,h,g(118));[1,2,4].forEach((k,i)=>{const lh=h/3,s=Math.round(lh*.52),m=calmV(P.speed*2,w,s*2.2),b1=hz0>20?Math.max(1,Math.floor(m/hz0/4+1e-6))*hz0:m/4,b=b1*4>2.9*(w+s*2.2)?m/4:b1,v=b*k;P.now=b*2;shape(c,at(t,s*2.2,w,v),Math.round(i*lh+lh*.3),s,30);txt(c,`${Math.round(v)} px a second${hz?`, about ${(v/hz).toFixed(1)} px of blur without strobing`:''}`,w*.03,i*lh+lh*.14,Math.max(12*dpr(),Math.min(h*.028,w/38)),'#fff','left')})}
/* strobe crosstalk: the same shape at five heights, edge to edge, because the double image changes from top to bottom */
function strobe(c,w,h,t){fill(c,w,h,g(205));const s=Math.round(h*.16),v=calmV(P.speed,w,s*2.2);[0,1,2,3,4].forEach(i=>shape(c,at(t,s*2.2,w,v),Math.round((h-s)*i/4),s,15))}
const odBest=o=>{const k=Object.keys(o).map(Number),f=q=>k.filter(i=>o[i]===q).sort((a,b)=>b-a)[0];return f('clean')??f('dark')??Math.min(...k)};
function moveText(c,w,h,t){
  P.now=even(P.speed);P.cap=0;fill(c,w,h,'#c9c9c9');const s='Can you still read this line? ',L=[.03,.045,.062];
  L.forEach((k,i)=>{const px=Math.round(Math.min(h*k,[34,46,58][i]*dpr()));c.font=`600 ${px}px ${FACE}`;const m=c.measureText(s).width,o=-Math.round((t/1000*P.now)%m);c.fillStyle='#2a2a2a';c.textAlign='left';c.textBaseline='middle';for(let x=o;x<w;x+=m)c.fillText(s,Math.round(x),h*[.14,.45,.78][i])});
}
/* A sign with fine detail. The ladder under it has one step per frame, so in a photo taken while following
   the sign the steps join into straight lines only when the phone moved at the right speed. */
let sign=null;
function picture(c,w,h,t,n){
  /* a slim sign: fine detail flickers as it passes, so it may only cover a small part of the view */
  fill(c,w,h,g(205));const s=Math.round(Math.min(52*dpr(),h*.16)),W1=Math.round(Math.min(s*6,w*.8)),v=calmV(P.speed,w,W1,2),x=at(t,W1,w,v),y=Math.round(h*.3);
  if(!sign||sign.width!==W1||sign.height!==s){sign=document.createElement('canvas');sign.width=W1;sign.height=s;const k=sign.getContext('2d'),u=W1/600;
    fill(k,W1,s,'#16324a');txt(k,'EXIT 248',100*u,s*.5,Math.min(36*u,s*.6),'#fff');txt(k,'North shore',262*u,s*.3,Math.min(21*u,s*.34),'#ffd166');txt(k,'3 km, keep right',262*u,s*.7,Math.min(17*u,s*.28),'#fff');
    [1,2,3,4].forEach((d,i)=>{const X=Math.round((362+i*58)*u),n=Math.round(46*u);k.fillStyle='#fff';for(let a=0;a<n;a+=2*d)k.fillRect(X+a,Math.round(s*.2),d,Math.round(s*.6))})}
  c.drawImage(sign,x,y);
  const q=Math.max(4,Math.round(h*.012)),Y=y+s+Math.round(h*.09),gap=Math.round(W1/8);c.fillStyle='#111';for(let i=0;i<=8;i++)c.fillRect(x+i*gap-1,Y+(n%4)*q,Math.max(2,Math.round(dpr()*2)),q);
  txt(c,`For a photo: slide the phone along with the sign, shutter about 1/${Math.max(8,Math.round((hz||60)/4))} s`,w/2,Math.min(Y+q*4+h*.05,h*.8),Math.max(12*dpr(),Math.min(h*.026,w/46)),'#222')
}
/* start three times too wide; very thin stripes switch to double speed, so short strobes can be measured too */
const blr0=()=>Math.min(160,Math.round(3*Math.max(960,8*(hz||60))/(hz||60)));
const meltV=()=>{const w=st.clientWidth*dpr()||960,f=P.bx?2:1;return even(Math.min(Math.max(960,8*(hz0||60))*f,(w+Math.min(310*dpr(),w*.45))*f))};
/* Motion blur in milliseconds. While the eye follows, each frame is smeared over the distance moved while it is lit.
   Stripes average out to flat grey exactly when one light and dark pair is as wide as that smear, so time = width / speed.
   186 is the grey that matches half black and half white. The patch is small, so its flicker stays within safe limits. */
function melt(c,w,h,t){
  fill(c,w,h,g(186));const pw=Math.round(Math.min(310*dpr(),w*.45)),ph=Math.round(Math.min(48*dpr(),h*.2)),v=P.now=open?meltV():960,x=at(t,pw,w,v),y=Math.round(h*.34),p=P.blr,k=p>>1;
  c.save();c.translate(x,y);c.fillStyle=tile(c,'m'+p,p,1,a=>a<k?K:p%2&&a===k?[186,186,186]:W);c.fillRect(0,0,pw,ph);c.restore();
  c.fillStyle='#c00000';c.fillRect(x+(pw>>1)-Math.round(3*dpr()),y-Math.round(26*dpr()),Math.round(6*dpr()),Math.round(16*dpr()))
}
let mx=0,my=0;                                    // mouse, 0 to 1
const spot=(c,w,h,x,y,halo)=>{fill(c,w,h,'#000');const s=Math.round(Math.min(w,h)*.08);if(halo){const a=c.createRadialGradient(x,y,s*.3,x,y,s*3.4);a.addColorStop(0,'rgba(190,205,255,.75)');a.addColorStop(1,'rgba(150,170,255,0)');fill(c,w,h,a)}c.fillStyle='#fff';c.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s)};
const path=(w,h,t)=>{const a=t/4500;return[w/2+Math.cos(a)*w*.4,h/2+Math.sin(a*1.6)*h*.38]};
let noise=null;
function exercise(c,w,h){fill(c,w,h,'#000');const n=48,k=Math.max(1,Math.round(dpr())),s=n*k*2;if(!noise){noise=document.createElement('canvas');noise.width=noise.height=n;noise.k=noise.getContext('2d');noise.d=noise.k.createImageData(n,n)}
  const d=noise.d.data;for(let i=0;i<d.length;i+=4){const r=Math.random()*8|0;d[i]=r&1?255:0;d[i+1]=r&2?255:0;d[i+2]=r&4?255:0;d[i+3]=255}noise.k.putImageData(noise.d,0,0);if(P.on)c.drawImage(noise,Math.round(P.fx*w-s/2),Math.round(P.fy*h-s/2),s,s);txt(c,tw(P.on?'Click to move the square. Leave it 10 to 20 minutes.':'Click on the stuck pixel to start the flashing.'),w/2,h*(P.fy<.2?.8:.06),Math.max(11*dpr(),Math.min(h*.022,w/40)),'#999')}

/* ---------- simulated faults, for the preview only ---------- */
const self=(c,...a)=>c.drawImage(c.canvas,...a);
const rad=(c,x,y,r,a,b)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)};
const blur=(c,w,h)=>{c.imageSmoothingEnabled=true;self(c,0,0,w*.94,h*.94,0,0,w,h);c.imageSmoothingEnabled=false};
const BAD={
  card:(c,w,h)=>self(c,w*.12,0,w*.76,h,0,0,w,h),
  dead:(c,w,h)=>{const s=Math.max(3,w/150);[[.24,.3,'#000'],[.61,.22,'#000'],[.72,.66,'#fff'],[.38,.74,'#00f']].forEach(([x,y,q])=>{c.fillStyle=q;c.fillRect(Math.round(x*w),Math.round(y*h),s,s)})},
  uni:(c,w,h)=>{for(const[x,k]of[[.18,.1],[.3,.07],[.52,.12],[.7,.08],[.82,.1]]){const a=c.createLinearGradient(w*(x-.05),0,w*(x+.05),0);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(.5,`rgba(0,0,0,${k})`);a.addColorStop(1,'rgba(0,0,0,0)');fill(c,w,h,a)}for(const x of[0,w])for(const y of[0,h])rad(c,x,y,h*.55,'rgba(0,0,0,.4)','rgba(0,0,0,0)');rad(c,w,h*.6,w*.5,'rgba(255,120,190,.13)','rgba(255,120,190,0)')},
  glow:(c,w,h)=>{rad(c,0,h,h*.77,'rgba(190,190,220,.42)','rgba(190,190,220,0)');rad(c,w,h,h*.5,'rgba(225,200,150,.36)','rgba(225,200,150,0)');rad(c,w,0,h*.42,'rgba(190,190,220,.3)','rgba(190,190,220,0)');rad(c,w*.3,0,h*.26,'rgba(200,200,225,.24)','rgba(200,200,225,0)')},
  burn:(c,w,h)=>{c.fillStyle='rgba(0,0,0,.13)';c.fillRect(0,h*.93,w,h*.07);for(let i=0;i<9;i++)c.fillRect(w*(.36+i*.032),h*.945,w*.02,h*.04);c.beginPath();c.arc(w*.1,h*.8,h*.09,0,TAU);c.fill();c.fillRect(w*.8,h*.05,w*.16,h*.12);for(let i=0;i<4;i++)c.fillRect(w*.8,h*(.2+i*.045),w*(.15-i*.02),h*.025)},
  geo:(c,w,h)=>self(c,w*.035,h*.035,w*.93,h*.93,0,0,w,h),
  blk:(c,w,h)=>patches(c,w,h,range(1,20),0,70,v=>v<10?0:v-6),
  wht:(c,w,h)=>patches(c,w,h,range(235,254),255,120,v=>v>243?255:v+6),
  band:(c,w,h)=>{ramp(c,0,0,w,Math.ceil(h/2),'w',26);ramp(c,0,Math.ceil(h/2),w,h>>1,'w',26)},
  gam:(c,w,h)=>gamma(c,w,h,'w',1.35),
  ang:(c,w,h)=>{for(const x of[0,w])rad(c,x,h/2,w*.5,'rgba(120,90,20,.6)','rgba(120,90,20,0)');const a=c.createLinearGradient(0,0,0,h);a.addColorStop(.45,'rgba(0,0,0,0)');a.addColorStop(1,'rgba(0,0,0,.6)');fill(c,w,h,a)},
  col:(c,w,h)=>{fill(c,w,h,'rgba(150,140,110,.42)')},
  shp:blur,txt:blur,
  hz:(c,w,h)=>refresh(c,w,h,0,0,{fs:Array.from({length:240},(_,i)=>i%57===20?33.3:i%91===40?50:16.67),want:144}),
  gho:(c,w,h,t)=>ghost(c,w,h,t,0,1),ovr:(c,w,h,t)=>drive(c,w,h,t,0,1),
  xt:(c,w,h,t)=>{strobe(c,w,h,t);const s=Math.round(h*.16),x=at(t,s*2.2,w,calmV(P.speed,w,s*2.2));[.16,.08,.04,.14,.3].forEach((a,i)=>{c.fillStyle=`rgba(15,15,15,${a+.12})`;c.fillRect(x-Math.round(s*.3),Math.round((h-s)*i/4),s,s)})},
  fps:(c,w,h,t,n)=>{const k=rates.x;rates.x=rates.b||null;rates(c,w,h,t,n,[4,4,4]);rates.b=rates.x;rates.x=k},
  ter:(c,w,h)=>{self(c,0,h*.38,w,h*.24,w*.045,h*.38,w,h*.24);self(c,0,h*.77,w,h*.38,w*.09,h*.77,w,h*.38)},
  inv:(c,w,h,t)=>{const s=Math.max(3,h/60);c.fillStyle='rgba(255,255,255,.16)';for(let y=(t/60)%(s*2)-s*2;y<h;y+=s*2)c.fillRect(0,y,w,s)},
  pwm:(c,w,h,t)=>{const s=h/5;for(let i=-1;i<6;i++){const y=i*s+(t/40)%s,a=c.createLinearGradient(0,y,0,y+s);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(.5,'rgba(0,0,0,.72)');a.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=a;c.fillRect(0,y,w,s)}}
};
/* previews that differ from the test itself: what a photo should show, and a moving spot */
const EX={
  skp:(c,w,h,t,n,bad)=>{skip(c,w,h,t,-1);const[cols,rows]=boxes(w,h),cw=w/cols,ch=h/rows,m=Math.max(2,cw*.04),k=Math.floor(t/1400)%4*cols+1;c.fillStyle='#e9e9e9';for(let i=0;i<7;i++){if(bad&&(i===2||i===5))continue;const q=(k+i)%(cols*rows);c.fillRect(q%cols*cw+m,(q/cols|0)*ch+m,cw-2*m,ch-2*m)}},
  mpr:(c,w,h)=>{fill(c,w,h,g(186));[['Too wide',48,1],['Just right',0,0],['Too thin',12,.35]].forEach(([l,p,a],i)=>{const W1=Math.round(w*.26),x=Math.round(w*(.05+i*.32)),y=Math.round(h*.34),H1=Math.round(h*.2),q=Math.max(2,Math.round(p*w/1000));if(p)for(let k=0;k<W1;k+=q)for(const[o,v]of[[0,0],[q>>1,255]]){c.fillStyle=`rgba(${v},${v},${v},${a})`;c.fillRect(x+k+o,y,Math.min(q-(q>>1),W1-k-o),H1)}else{c.strokeStyle='#8a8a8a';c.lineWidth=Math.max(1,w/600);c.strokeRect(x,y,W1,H1)}txt(c,l,x+W1/2,y+H1+h*.09,Math.max(11,h*.05),'#111')})},
  blm:(c,w,h,t,n,bad)=>spot(c,w,h,...path(w,h,t),bad)
};

/* ---------- the tests ---------- */
const M=[128,0,128],G=[0,128,0],H=[128,128,128];
const inv=(label,key,tw,th,f)=>({label,draw:(c,w,h)=>{c.fillStyle=tile(c,key,tw,th,f);c.fillRect(0,0,w,h)}});
const spd={key:'speed',min:120,max:3840,step:120,f:v=>Math.round(P.now||v)+' px/s'},blr={key:'blr',min:2,max:160,step:1,say:'mb',f:v=>`${v} px, ${(v/(P.now||960)*1000).toFixed(1)} ms`},gam=(k,say)=>({key:k,min:1.4,max:3,step:.05,f:v=>'Gamma '+v.toFixed(2),say}),rat={key:'rate',min:-1,max:RATES.length-1,step:1,f:v=>''},
 pb={key:'blk',min:1,max:40,step:1,f:v=>'Level '+v,say:'bv'},pw={key:'wht',min:215,max:254,step:1,f:v=>'Level '+v,say:'wv'};
const rgbw=(f,say='')=>[['Grey','w'],['Red','r'],['Green','g'],['Blue','b']].map(([label,k],i)=>({label,...(i?{look:`Same again in ${label.toLowerCase()}.${say}`}:{}),draw:(c,w,h)=>f(c,w,h,k)}));
const T=[
 ['Screen faults'],
 {id:'card',name:'All-in-one check',sum:'Shape, colours and shades at a glance',look:'Circles should be round, all corners visible, the grey strip smooth, and the fine patterns even.',v:[{label:'Overview',draw:card}]},
 {id:'dead',name:'Dead and stuck pixels',sum:'Nine solid colours, mark what you find',pi:2,mark:1,look:'Look for any dot that differs from the rest. Use Mark a spot to save where it is.',more:'A dot that is black on every colour is dead. A coloured dot that never changes is stuck.',v:[solid('White','#fff'),solid('Black','#000'),solid('Red','#f00'),solid('Green','#0f0'),solid('Blue','#00f'),solid('Cyan','#0ff'),solid('Magenta','#f0f'),solid('Yellow','#ff0'),solid('Mid grey','#808080')]},
 {id:'uni',name:'Uneven patches',sum:'Dark corners and stains (uniformity)',pi:2,mark:1,look:'The whole screen should be one even shade, with no dark corners, bands or stains.',more:'A slight pink or green tint on one side counts too. Small differences are normal on most LCD screens.',v:[solid('White','#fff'),solid('80% grey',g(204)),solid('50% grey',g(128)),solid('25% grey',g(64)),solid('10% grey',g(26)),solid('5% grey',g(13))]},
 {id:'glow',name:'Light leaks',sum:'Light at the edges on a black screen',mark:1,look:'In a dark room, look at the edges and corners. Glow that moves with your head is normal. Light that stays put is a leak.',more:'Leaks are called backlight bleed. Turn the brightness down to normal before you judge it.',v:[solid('Black','#000'),solid('Almost black',g(5))]},
 {id:'burn',name:'Burn-in',sum:'Old images that stay on the screen',mark:1,look:'Look for faint shapes such as a taskbar, logo or game HUD.',more:'This matters most on OLED. LCD screens can show a temporary version that fades.',v:[solid('Grey',g(110)),solid('Dark grey',g(30)),solid('Red','#b40000'),solid('Green','#00b400'),solid('Blue','#0000b4')]},
 {id:'geo',name:'Shape and edges',sum:'Cut-off edges, stretched picture',look:'All five circles should be round, with a red line of the same thickness on all four edges.',more:'If the red is missing or thinner on one side, the picture is cut off there.',v:[{label:'Grid',draw:geometry}]},
 ['Colours and shades'],
 {id:'blk',name:'Dark details',sum:'Can you see into shadows? With a score',look:'Dim the room. Box 8 and every box after it should be visible. Lower ones are a bonus.',more:'If box 8 or higher is lost, the screen crushes dark detail.',v:[{label:'Levels 1 to 20',draw:(c,w,h)=>patches(c,w,h,range(1,20),0,70)},{label:'Your limit',p:pb,anim:1,look:'A box blinks in the middle. Lower the level until you can only just see it. That number is your result, and lower is better.',draw:blink('blk',0)}]},
 {id:'wht',name:'Bright details',sum:'Can you see into bright areas? With a score',look:'Every box up to 247 should be visible. Higher ones are a bonus.',more:'If box 247 or lower is lost, turn the contrast down.',v:[{label:'Levels 235 to 254',draw:(c,w,h)=>patches(c,w,h,range(235,254),255,120)},{label:'Your limit',p:pw,anim:1,look:'A box blinks in the middle. Raise the level until you can only just see it. That number is your result, and closer to 254 is better.',draw:blink('wht',255)}]},
 {id:'band',name:'Smooth colour fades',sum:'Or do you see steps? (banding)',look:'The top half should look smoother than the bottom half.',more:'The top has 256 steps and the bottom has 64. If both look equally stepped, the panel or cable is limiting colour. Many 6-bit panels hide the steps by dithering, so a smooth top half does not prove a true 8-bit panel.',v:rgbw((c,w,h,k)=>{ramp(c,0,0,w,Math.ceil(h/2),k);ramp(c,0,Math.ceil(h/2),w,h>>1,k,64)})},
 {id:'gam',name:'Middle greys (gamma)',sum:'Too dark, too bright or right',look:'Sit back, squint, and adjust until the boxes melt into the lines.',more:'The number is your gamma, and 2.2 is the usual target. The mouse wheel works too.',v:rgbw(gamma,' Adjust until the boxes melt into the lines.').map((v,i)=>({...v,p:gam('g'+'wrgb'[i],'g'+'wrgb'[i])}))},
 {id:'shd',name:'Tiny shade differences',sum:'Find the odd tile as it gets harder',look:'One tile is a slightly different grey. Click it, or use the arrow keys and Enter. It ends after three misses.',more:'The difference gets smaller after each right answer.',v:[{label:'Odd tile out',draw:shade,hit:shHit,enter:shReset,free:1}]},
 {id:'ang',name:'View from the side',sum:'Does the colour change when you move?',look:'Press − or + until the middle dots vanish, then look at the corners.',more:'Move your head too. Dots that turn darker or lighter show how much the angle changes the picture.',p:gam('ga'),v:[{label:'Dots on lines',draw:angle}]},
 {id:'col',name:'Colours',sum:'Bars, full spectrum, saturation',pi:1,look:'Bars should be pure, and the blends smooth right up to the end.',more:'In the saturation screen, each step should differ from the one next to it.',v:[{label:'Colour bars',draw:bars},{label:'Full spectrum',look:'The blend should be smooth, with no hard lines between colours.',draw:hues},{label:'Saturation steps',look:'Each step should look different from the one next to it.',draw:satur}]},
 {id:'p3',name:'Extra colours',sum:'More than a basic screen can show?',look:'Can you see a red and a green diamond? Then you have wide colour. No diamonds is normal too.',more:'The blue diamond is faint even on a good screen. If the fields look plain, the browser is sending standard colour (sRGB). That is normal, and on Windows it can happen on a wide-colour monitor too if no colour profile is set.',v:[{label:'P3 diamonds on sRGB',p3:1}]},
 ['Sharpness'],
 {id:'shp',name:'Pixel sharpness',sum:'Is each pixel drawn cleanly?',look:'Each pattern should be perfectly even, with no ripples or coloured fringes.',more:'Ripples or waves mean the picture is being scaled. Fringes can mean the sharpness setting is too high.',v:[{label:'All patterns',draw:sharp},{label:'1 pixel checker',draw:(c,w,h)=>{c.fillStyle=checker(c,1);c.fillRect(0,0,w,h)}}]},
 {id:'txt',name:'Text clarity',sum:'Small text on light and dark',look:'Even the small sizes should be crisp, with no coloured halos or shadows.',v:[{label:'Black on white',draw:(c,w,h)=>text(c,w,h,'#000','#fff')},{label:'White on black',draw:(c,w,h)=>text(c,w,h,'#fff','#000')},{label:'Grey on grey',draw:(c,w,h)=>text(c,w,h,'#444','#bbb')}]},
 {id:'sub',name:'Pixel colour order',sum:'RGB or BGR, matters for text',look:'Find the side with the smoother, cleaner lines. That is your panel type. Most are RGB. If yours is BGR, run ClearType in Windows for cleaner text.',more:'To open it, press Start and type ClearType. OLED panels may match neither.',v:[{label:'RGB and BGR',draw:subpixel}]},
 ['Motion'],
 {id:'hz',name:'Refresh rate',sum:'Real rate, steadiness, missed frames',look:'Pick the speed your monitor is sold as. It is on the box or the shop page. The bars should be level. A red bar is a missed frame, and a few are fine.',more:'Missed frames are usually the PC being busy, so close other apps and look again.',p:rat,anim:1,v:[{label:'Live reading',draw:refresh}]},
 {id:'gho',name:'Ghosting',sum:'Trails behind moving things',look:'Follow a shape with your eyes. Look for a smear or a reversed edge behind it. The black row shows black smear best.',more:'A smear in the shape\'s own shade is slow response. An edge in the opposite shade, bright behind a dark shape or dark behind a light one, means overdrive is set too high. High speeds can flicker, so slow it down if that bothers you.',p:spd,anim:1,v:[{label:'Five shade pairs',draw:ghost},{label:'Three speeds',look:'Some blur is normal, and the number says how much. A much longer trail means slow pixels.',draw:lanes},{label:'Moving text',look:'Raise the speed until the smallest line is unreadable. A clearer screen stays readable longer.',draw:moveText},{label:'Detailed sign',look:'Follow the sign. Its words and thin lines should stay readable.',draw:picture}]},
 {id:'mpr',name:'Motion blur',sum:'From refresh rate and strobing, in ms',look:'Follow the red marker. Press − until the stripes first melt into flat grey, then press Done.',more:'The stripes vanish when one pair is exactly as wide as the blur your eye sees, so the number is how long each frame stays lit (MPRT). Without blur reduction that is one refresh: 16.7 ms at 60 Hz, 6.9 at 144, 4.2 at 240. Slow pixels do not show here, so run Ghosting for those.',p:blr,anim:1,v:[{label:'Stripes',draw:melt}]},
 {id:'ovr',name:'Best response time setting',sum:'Find the right overdrive level',look:'Open the monitor menu, find overdrive (often Response Time or OD) and set it to the lowest. A smear in a box\'s own shade is too slow. An edge in the opposite shade is too high.',more:'Overdrive pushes pixels to change faster. Too much looks bright behind a dark box and dark behind a light one. If the rows disagree, judge the worst one. The best setting changes with refresh rate, so test at the rate you really play at.',p:spd,anim:1,v:[{label:'Four shade changes',opts:1,draw:drive}]},
 {id:'xt',name:'Double images',sum:'Only if you use ULMB, DyAc or ELMB',look:'Turn on blur reduction in the monitor menu. If it is greyed out, turn off G-Sync or FreeSync first. Follow a shape and look for a second, fainter copy, at the very top and bottom too. This box hides by itself.',more:'Blur reduction flashes the backlight to sharpen motion. A faint double at the top or bottom is common. A clear double in the middle means the strobe timing is off. Without blur reduction you will just see normal blur.',p:spd,anim:1,v:[{label:'Five heights',draw:strobe}]},
 {id:'fps',name:'Compare 60, 30 and 15 Hz',sum:'See how much smoother more Hz looks',look:'All the rockets fly at the same speed. Only the Hz changes. Follow one with your eyes: at a lower Hz it gets blurry and jumps.',more:'Your screen shows a still picture on each refresh, and your eyes keep moving while it waits. That smears the picture. More Hz means a shorter wait, so less blur. The top row should look the best. If the top two look alike, raise the speed. At 60 Hz the difference is obvious. At 240 Hz and up the top two are close until you raise the speed. If the top rocket stutters or looks no better than the bottom one, frames are being dropped.',p:spd,anim:1,v:[{label:'Same speed, different Hz',draw:rates}]},
 {id:'skp',name:'Skipped frames',sum:'Needs a phone photo',look:'Take a phone photo in Pro or Manual mode with the shutter (S) at 1/10. The lit boxes should have no gaps. No such mode? Skip this test.',more:'Only blame the monitor if the gap shows up in several photos taken while the line at the top says steady. The preview shows what a good and a bad photo look like.',anim:1,v:[{label:'One box per frame',draw:skip}]},
 {id:'ter',name:'Screen tearing',sum:'Broken vertical edges',look:'The bar should stay in one piece from top to bottom. The faster it moves, the wider a break looks.',more:'A sideways break partway down is tearing. Browsers normally sync their frames, so a pass here does not rule out tearing in games. High speeds can flicker, so slow it down if that bothers you.',p:spd,anim:1,v:[{label:'Moving bar',draw:tear}]},
 ['Light, electronics and sound'],
 {id:'blm',name:'Halos around bright things',sum:'Contrast and blooming',look:'Black should stay black around the bright square.',more:'A cloud of light around it is blooming. It comes from local dimming, a backlight that dims in zones.',anim:1,v:[{label:'Moving square',draw:(c,w,h,t)=>spot(c,w,h,...path(w,h,t))},{label:'Follow the mouse',free:1,look:'Move the white square anywhere. Watch for light that lags behind it or jumps between zones.',draw:(c,w,h)=>spot(c,w,h,mx*w,my*h)},{label:'Checkerboard',draw:board}]},
 {id:'inv',name:'Flicker in fine patterns',sum:'Also called pixel inversion',look:'Each pattern should sit still. Skip this if flicker bothers you.',more:'Slight shimmer on one pattern is common. Strong flicker or crawling lines are a fault.',v:[inv('Checker','i1',2,2,(x,y)=>(x+y)%2?K:H),inv('Magenta and green checker','i2',2,2,(x,y)=>(x+y)%2?G:M),inv('Magenta and green columns','i3',2,1,x=>x%2?G:M),inv('Two-row checker','i4',2,4,(x,y)=>(x+(y>>1))%2?G:M)]},
 {id:'pwm',name:'Backlight flicker',sum:'Needs a phone camera',look:'Lower the brightness, then film the screen in Pro or Manual mode with the shutter (S) at 1/2000. No such mode? Skip this test.',more:'Turn off blur reduction (ULMB, ELMB or DyAc) first. Several dark bands mean the backlight flickers to dim itself. One thin band per refresh is normal on OLED.',v:[solid('White','#fff'),solid('Grey',g(150))]},
 {id:'spk',name:'Speakers',sum:'Left, right and a full sweep',look:'Turn the volume down first, then press Play sound.',more:'Sound should come only from the lit side, with no buzz or crackle. If you hear nothing, choose the monitor as the sound output in Windows.',anim:1,v:[{label:'Left',draw:speak(1,0),play:()=>tone(-1)},{label:'Right',draw:speak(0,1),play:()=>tone(1)},{label:'Sweep, low to high',draw:speak(1,1),play:()=>tone(0,1)}]}
];
const tests=T.filter(t=>t.id);
const exOn=()=>{if(!P.on)navigator.wakeLock?.request('screen').then(l=>open?P.lock=l:l.release(),()=>{});P.on=1};
const EXER={id:'exer',name:'Pixel exerciser',tool:1,look:'Flashes quickly in a small square. Do not use it if you have photosensitive epilepsy. Click on the stuck pixel to start, and press Esc to stop. On a keyboard, Enter starts it and the arrows move it.',v:[{label:'Flashing square',anim:1,draw:exercise,free:1,hit:(x,y,w,h)=>{exOn();P.fx=x/w;P.fy=y/h;return true}}]};
let cur=tests[0];

/* ---------- canvases, always sized in real screen pixels ---------- */
let dirty=true;
function surface(a,b,box){
  const s={c:a.getContext('2d',{alpha:false}),w:0,h:0};b.innerHTML=P3;paintCss(b);
  const set=(w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(w===s.w&&h===s.h)return;s.w=a.width=w;s.h=a.height=h;dirty=true;s.on?.()};
  s.ro=new ResizeObserver(e=>{const d=e[0].devicePixelContentBoxSize?.[0];d?set(d.inlineSize,d.blockSize):set(box.clientWidth*dpr(),box.clientHeight*dpr())});
  try{s.ro.observe(box,{box:'device-pixel-content-box'})}catch{s.ro.observe(box)}
  s.draw=(v,f)=>{if(s.w<2)return;a.hidden=!!v.p3;b.hidden=!v.p3;if(!v.p3){s.c.imageSmoothingEnabled=false;f(s.c,s.w,s.h)}};
  return s;
}
const prev=surface($('pv'),$('pv3'),$('scr')),full=surface($('cv'),$('cv3'),$('stage'));

/* ---------- one frame loop: measures the refresh rate and draws ---------- */
const mqR=matchMedia('(prefers-reduced-motion:reduce)');let calm=mqR.matches,pvOff=false;mqR.addEventListener?.('change',()=>{calm=mqR.matches;dirty=true});
const hzT=tests.find(t=>t.id==='hz');
let view='tests',bad=false,wantBad=false,shown=tests[0],lastN=0,nextN=0,last=0,gaps=[],frame=0,open=false,vi=0,run=null;
/* strip kept clear for the slim bar in tests with lanes, tiles or figures */
const floor=h=>{if(!/^(hz|gho|fps|shd|txt|ovr|blk|wht|card|col|shp|ter)$/.test(cur.id))return 0;return Math.round((h<=420*dpr()?(cur.id==='ovr'?168:110):innerWidth<561?(cur.id==='ovr'?356:236):innerWidth>=2200?(cur.id==='ovr'?250:186):cur.id==='ovr'?242:cur.id==='hz'?188:166)*dpr())};
const SK={t:0,m:0,s:0};
const V=()=>cur.v[vi],PA=()=>V().p||cur.p;
function painted(t,c,w,h,at,n,b){const v=t.v[t.pi||0];if(EX[t.id])return EX[t.id](c,w,h,at,n,b);v.draw(c,w,h,at,n);if(b)BAD[t.id](c,w,h,at,n)}
const paint=()=>{full.draw(V(),(c,w,h)=>{const R=floor(h);if(R){fill(c,w,h,'#0b0b0b');c.save();c.beginPath();c.rect(0,0,w,h-R);c.clip()}if(hold&&cur.id==='inv')fill(c,w,h-R,'#262626');else{const D=()=>V().draw(c,w,h-R,hold?1500:P.tm,hold?0:P.fr);D();if(P.nl&&P.now!==P.nl){const k=P.nl/P.now;P.tm*=k;if(rates.x)rates.x=rates.x.map(q=>q*k);P.nl=P.now;param();D()}}if(R)c.restore()});if(P.now!==P.nl){P.nl=P.now;param()}};
const paintP=t=>{const v=shown.v[shown.pi||0];prev.draw(v,(c,w,h)=>painted(shown,c,w,h,calm?700:t,frame,bad))};
full.on=()=>{if(open&&$('ask').hidden)paint()};prev.on=()=>{if(!open&&view==='tests')paintP(last)};
function loop(t){
  const d=t-last;last=t;frame++;
  if(d>.5&&d<250&&open&&cur.id==='hz'&&t>fsT&&$('ask').hidden){fs.push(d);fsN++;if(fs.length>=2000){const q=rate(fs.slice(0,1000));fsB+=q.miss;fs=fs.slice(1000)}if(fs.length>=40&&(fsN%10===0||fsR&&d>=fsR.lim)){fsR=rate(fs);if(run.wait){run.wait=0;$('hL').textContent=tw(V().look||cur.look)}if(fsN===120)sayHz();fsMiss=fsB+fsR.miss}fsMax=Math.max(fsMax,d)}
  if(d>=250&&d<20000&&open&&cur.id==='hz'&&t>fsT&&$('ask').hidden&&fsR&&!document.hidden){fsMax=Math.max(fsMax,d);fsB+=Math.max(1,Math.round(d/fsR.ms)-1);fsMiss=fsB+fsR.miss}
  if(d>.5&&d<100){gaps.push(d);if(gaps.length>=90){hz=rate(gaps).hz;gaps=gaps.slice(45);if(open&&cur.id==='hz'&&fsR&&$('ask').hidden){if(Math.abs(hz/fsR.hz-1)>.03){if(++fsOff>1){fsReset();fsOff=0}}else fsOff=0}$('fHz').textContent=hz.toFixed(hz<100?1:0)+' Hz';if(open)param();else{thumb(hzT);const n=near(hz);if(n!==lastN&&(!lastN||n===nextN)){lastN=n;ports();checks()}nextN=n}}}
  if(open&&!hold&&!P.pause&&d>.5){const e=Math.min(d,1000);if(hz>20&&(hz0<20||Math.abs(hz/hz0-1)>.03)){const o=hz0;hz0=hz;if(o<20&&cur.id==='mpr'&&!run.gs.mb){P.blr=blr0();P.nl=0}}P.rt+=e;
    /* whole refreshes, but never ahead of real time, so a faster refresh rate can't speed the motion up */
    if(hz0>20){const q=1000/hz0;let k=Math.max(1,Math.round(e/q));while(k>0&&P.tc+k*q>P.rt*1.02+1.5*q)k--;P.tc+=k*q;P.tm+=k*q}else P.tm+=e;P.fr++}
  if(open&&!hold&&/^(skp|fps)$/.test(cur.id)&&$('ask').hidden){const p=1000/(hz0||60);if(!SK.t){SK.z=0;SK.f=0;SK.t=SK.s=t;SK.n=0}if(SK.n++>20&&d>p*1.6&&!P.pause){SK.t=t;SK.m=1}SK.q=(SK.q||0)+1;if(!SK.z||t-SK.z>2500)SK.z=t,SK.q=0;else if(t-SK.z>=1000){SK.f=SK.q*1000/(t-SK.z);SK.z=t;SK.q=0}if(t-SK.s>400&&cur.id!=='fps'){SK.s=t;const k=Math.floor((t-SK.t)/1000),e=$('steady');e.hidden=false;e.className=k<2&&SK.m?'no':'';e.textContent=k<2?SK.m?'Your PC missed a frame. Wait for steady':'Checking…':`Steady for ${k} s`}}
  if(open){if((dirty||cur.anim||V().anim)&&$('ask').hidden){dirty=false;paint()}}
  else if(view==='tests'){const mv=!calm&&!pvOff&&(shown.anim||(bad&&/inv|pwm/.test(shown.id)));if(dirty||mv){dirty=false;paintP(t)}}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
/* Details and results belong to one screen. A different resolution means another monitor, so swap to its own set. */
const scrKey=()=>res().slice().sort((a,b)=>b-a).join('x');
function adopt(){
  results=clean(load('moncheck.results',{}));name=str('moncheck.name');portTxt=str('moncheck.port');vrr=list0(load('moncheck.vrr',[]));left=list0(load('moncheck.left',[]));leftN=load('moncheck.leftn',0);if(!num(leftN,1,99))leftN=0;fastAt=load('moncheck.fast',null);
  P.rate=RATES.indexOf(load('moncheck.want',0));$('inch').value=load('moncheck.inch','');$('rated').value=$('hR').value=P.rate;$('con').value=str('moncheck.con');if($('con').selectedIndex<0)$('con').value='';$('rres').value=str('moncheck.wres');if($('rres').selectedIndex<0)$('rres').value='';setNat(load('moncheck.nat',0));
  gaps=[];hz=lastN=0;$('fHz').textContent='Measuring…';facts();ports();list();checks();
}
function wipe(){if(CUR&&CUR!==rd('moncheck.scr','')){const a=sets();a[CUR]={};wr('moncheck.all',a);return}for(const k of KEEP){delete mem['moncheck.'+k];try{localStorage.removeItem('moncheck.'+k)}catch{}}}
/* A new resolution can be another monitor, or the same one set differently. Ask once and remember the answer. */
let KNOWN='';
function swapScreen(){
  if(open)return;const k=scrKey(),home=str('moncheck.scr');if(k===KNOWN){swapScreen.k='';$('mv').hidden=true;return}
  if(!home){wr('moncheck.scr',k);CUR=KNOWN=k;return}
  if(!CUR)CUR=home;
  const raw=zoom()===1&&inStd(screen.width*dpr(),screen.height*dpr()),now=performance.now(),same=obj(rd('moncheck.same',{})),to=k===home?k:typeof same[k]==='string'?same[k]:sets()[k]?k:'';
  if(k!==home&&!raw&&!(to&&!KNOWN)){if(swapScreen.k!==k){swapScreen.k=k;swapScreen.t=now;return}if(now-swapScreen.t<2000)return}
  if(to){const ch=to!==CUR;KNOWN=k;$('mv').hidden=true;if(ch)changeTo(to,'This monitor has its own saved details and results.');return}
  if($('mv').hidden||$('mv').dataset.k!==k){$('mv').dataset.k=k;$('mvT').textContent=`Your screen is now ${k.replace('x',' × ')}. Is this a different monitor?`;$('mv').hidden=false}
}
function changeTo(k,msg){CUR=k;adopt();$('newM').hidden=false;$('newM').textContent=msg}
const mvPick=v=>{const k=$('mv').dataset.k,b=CUR;KNOWN=k;$('mv').hidden=true;
  if(v==='diff'){const a=sets();a[k]=a[k]||{};wr('moncheck.all',a);changeTo(k,'New monitor, so its details and results start fresh. The other one is saved.')}
  else{const m=obj(rd('moncheck.same',{}));m[k]=b;wr('moncheck.same',m);facts();ports();checks()}
  $('say').textContent=v==='diff'?'Details for a different monitor loaded':'Same monitor, details kept'};
$('mvD').onclick=()=>mvPick('diff');$('mvS').onclick=()=>mvPick('same');
/* a second tab on the same monitor: take over what it saved */
addEventListener('storage',e=>{if(e.key===null)for(const k in mem)delete mem[k];else if(e.newValue===null)delete mem[e.key]});
addEventListener('storage',e=>{if(e.key!==null&&!/^moncheck\.(results|all|left|leftn|fast)$/.test(e.key))return;results=clean(load('moncheck.results',{}));if(!open){left=list0(load('moncheck.left',[]));leftN=load('moncheck.leftn',0);if(!num(leftN,1,99))leftN=0;fastAt=load('moncheck.fast',null);list()}else if(marking)rings()});
let late=0;addEventListener('storage',e=>{if(/^moncheck\.(want|nat|inch|con|wres|vrr|name)$/.test(e.key)&&!other(e.key)){if(open)late=1;else adopt()}});
let seen='';setInterval(()=>{if(open){if(!cur.tool&&run.scr!==scrKey()){if((run.far=(run.far||0)+1)>2){stop();toast('The screen size or zoom changed, so the test stopped. Your place is saved.',7000)}}else run.far=0;if(open)return}
  swapScreen();const k=res().join()+dpr();if(k===seen)return;const first=!seen;seen=k;if(!first){gaps=[];hz=lastN=0;$('fHz').textContent='Measuring…';facts();ports();report();checks()}},1000);
document.fonts?.ready.then(()=>{dirty=true;thumbs()});

/* ---------- views ---------- */
function route(){
  const h=location.hash.slice(1);view=['tests','monitor','results','find','reaction','guide'].includes(h)?h:'tests';
  for(const k of['tests','monitor','results','find','reaction','guide'])$('v-'+k).hidden=k!==view;$('go').hidden=view!=='tests';
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));dirty=true;if(route.was!==view)$('toast').hidden=true;if(view==='tests')thumbs();
  const n={tests:'Test my screen',monitor:'My screen and cable',results:'My results',find:'Which monitor to buy',reaction:'Reaction time',guide:'Help'}[view];document.title=(view==='tests'?'':n+', ')+'Full monitor check - Sepehr';if(route.was&&route.was!==view)$('say').textContent=n;route.was=view;
}
addEventListener('hashchange',()=>{if(open)stop();route();scrollTo(0,0)});
$('facts1').onclick=e=>{if(inches())return;e.preventDefault();goTo('monitor');setTimeout(()=>{askSize()},80)};
const goTo=v=>{if(location.hash==='#'+v)route();else{location.hash=v;route()}};

/* ---------- test list and preview ---------- */
/* touch screens get touch words */
const tw=s=>noHover?s.replace(', or use the arrow keys and Enter','').replace(' The mouse wheel works too.','').replace(/ On a keyboard[^.]*\./,'').replace('Press M when you are done','Then tap Stop marking').replace('Press Esc to stop','Tap Exit to stop').replace(', and press Esc to stop',', and tap Exit to stop').replace('Follow the mouse','Follow your finger').replace('Move the white square anywhere','Drag the white square anywhere').replace(/\bClick\b/g,'Tap').replace(/\bclick\b/g,'tap'):s;
const word={good:'Good',bad:'Problem',meas:'Not measured'},esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const SETS={Basics:'dead uni band hz txt','New monitor':'dead uni glow geo band shp hz inv',Gaming:'hz fps gho mpr ovr skp ter blk blm','Photo and design':'uni blk wht band gam shd ang col p3','All tests':tests.map(t=>t.id).join(' '),'Clear all':''};
const toast=(t,ms=5000,html)=>{html?$('toast').innerHTML=t:$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,ms)};
let sel=new Set((v=>Array.isArray(v)?v:SETS.Basics.split(' '))(load('moncheck.sel',null)).filter(i=>tests.some(t=>t.id===i)));
const ABOUT={Basics:'The five that matter most on any screen.','New monitor':'Faults worth a return: dead pixels, glow, patches, cut-off edges.',Gaming:'Refresh rate, ghosting, blur, overdrive and tearing. Add Double images if you use ULMB, DyAc or ELMB.','Photo and design':'Even tone, gamma, fine shades and colour range.','All tests':'Every test, for a complete report. You can stop and continue later.','Clear all':'Tick the tests you want.'};
const SEC={card:15,dead:60,uni:45,glow:30,burn:35,geo:15,blk:50,wht:50,band:30,gam:90,shd:75,ang:30,col:30,p3:15,shp:20,txt:25,sub:20,hz:30,gho:90,mpr:45,ovr:120,xt:35,fps:25,skp:75,ter:30,blm:45,inv:35,pwm:60,spk:35};
const mins=a=>{const n=a.reduce((x,t)=>x+SEC[t.id],0);return n<90?'about a minute':`about ${Math.round(n/60)} minutes`};
$('pre').innerHTML=Object.keys(SETS).map(k=>`<button data-k="${k}">${k}</button>`).join('');
$('list').innerHTML=T.map(t=>t.id?`<div class="row" data-id="${t.id}"><input type="checkbox" id="t-${t.id}" aria-label="Include ${t.name}"><button class="pk"><span class="scr">${t.v[0].p3?`<span class="p3">${P3}</span>`:'<canvas></canvas>'}</span><span><b>${t.name}</b><small>${t.sum}</small></span><em></em></button><button class="go" aria-label="Run ${t.name}">Run</button></div>`:`</details><details class="g"${t===T[0]?' open':''}><summary>${t[0]}<span></span></summary>`).join('').replace('</details>','')+'</details>';
$('list').querySelectorAll('details').forEach(d=>d.ontoggle=thumbs);
const rowOf=t=>document.querySelector(`.row[data-id=${t.id}]`),byId=i=>tests.find(t=>t.id===i);
function thumb(t){const c=rowOf(t).querySelector('canvas');if(!c||open||!c.clientWidth)return;const k=c.getContext('2d',{alpha:false}),w=c.width=Math.round(c.clientWidth*dpr()*2),h=c.height=Math.round(c.clientHeight*dpr()*2);painted(t,k,w,h,t.id==='gho'?420:t.id==='ter'?250:700,23,false);if(t.id==='fps')rates.x=null}
function hero(){const c=$('hv');if(!c.clientWidth||open)return;const w=Math.round(c.clientWidth*dpr()),h=Math.round(c.clientHeight*dpr());if(c.width!==w||c.height!==h||!hero.f){c.width=w;c.height=h;card(c.getContext('2d',{alpha:false}),w,h);hero.f=1}}
function thumbs(){tests.forEach(thumb);hero()}
/* the preview has little room, so it shows the first steps; Results has them all */
const brief=x=>{let o='';for(const q of x.replace(/ (?=\d\. )/g,'|').replace(/([a-z)]\.) (?=[A-Z])/g,'$1|').split('|')){if(o&&o.length+q.length>125)break;o+=(o?' ':'')+q}return o};
function preview(t,b=false){
  shown=t;const can=!!(BAD[t.id]||EX[t.id])&&t.id!=='mpr';bad=b&&can;dirty=true;$('sN').textContent=t.name;$('pv').setAttribute('aria-label',t.name+(bad?', simulated problem':', healthy screen'));$('sL').textContent=tw(t.look+' '+(t.more||''));$('seg').hidden=!can;$('sim').hidden=!bad;$('pz').hidden=calm||t.id==='mpr'||!(t.anim||bad&&/inv|pwm/.test(t.id));$('sF').hidden=!bad;$('sL').classList.toggle('swap',bad);$('sF').textContent=bad?'What to do: '+brief(FIX[t.id]):'';
  $('seg').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.b==='1')===bad));document.querySelectorAll('.row').forEach(r=>{const on=r.dataset.id===t.id;r.classList.toggle('on',on);r.querySelector('.pk').setAttribute('aria-current',on)});tick();
}
const tick=()=>$('tick').textContent=sel.has(shown.id)?'Remove from my list':'Add to my list';
function flip(id,on){on?sel.add(id):sel.delete(id);save('moncheck.sel',[...sel]);list()}
const stateOf=t=>({good:'✓ Good',bad:'! Problem',meas:t.id==='hz'?/rough/.test(results.hv||'')?'Run it again':'Add its speed':'Not measured'})[results[t.id]]||'';
function list(){
  tests.forEach(t=>{const e=rowOf(t),r=results[t.id],m=e.querySelector('em'),b=e.querySelector('input'),dn=r==='good'||r==='bad';b.checked=sel.has(t.id);b.dataset.r=dn?r:'';b.title=dn?`Done: ${r==='good'?'good':'problem found'}. Tick to run it again.`:'Tick to add it to your list';m.textContent=stateOf(t);m.className=r||''});
  const key=[...sel].sort().join(' ');document.querySelectorAll('#pre button').forEach(b=>b.setAttribute('aria-pressed',SETS[b.dataset.k].split(' ').filter(Boolean).sort().join(' ')===key));
  $('setD').textContent=ABOUT[Object.keys(SETS).find(k=>SETS[k].split(' ').filter(Boolean).sort().join(' ')===key)]||'Your own mix.';
  $('list').querySelectorAll('details').forEach(d=>{const a=d.querySelectorAll('.row').length,k=d.querySelectorAll('.row input:checked').length,f=d.querySelectorAll('.row input:not([data-r=""])').length;d.querySelector('summary span').textContent=(f?f===a?'All done':`${f} of ${a} done`:a+' tests')+(k?`, ${k} ticked`:'')});
  const n=sel.size,s=tests.filter(t=>sel.has(t.id));
  $('sum').textContent=n?`${n} test${n>1?'s':''}, ${mins(s)}`:'Tick at least one test';$('all').disabled=!n;const go=left.filter(byId);fastBtn();$('cont').hidden=!go.length;$('cont').textContent=`Continue, ${go.length} of ${Math.max(leftN,go.length)} left`;$('all').classList.toggle('main',!go.length);$('all').textContent=go.length?'Start over':n?`Start ${n} test${n>1?'s':''}`:'Start';tick();report();
}
$('list').addEventListener('change',e=>{const i=e.target.closest('.row').dataset.id;flip(i,e.target.checked);preview(byId(i),wantBad)});
$('list').addEventListener('click',e=>{const b=e.target.closest('.row button'),t=b&&byId(b.parentNode.dataset.id);if(t){preview(t,wantBad);if(b.className==='go')start([t])}});
$('pz').onclick=()=>{pvOff=!pvOff;$('pz').textContent=pvOff?'Play':'Pause';$('pz').setAttribute('aria-label',pvOff?'Play the preview':'Pause the preview')};
$('seg').onclick=e=>{if(e.target.dataset.b)preview(shown,wantBad=e.target.dataset.b==='1')};
document.querySelector('.more').onclick=e=>{if(e.target.closest('.note'))e.currentTarget.classList.toggle('x')};
$('tick').onclick=()=>flip(shown.id,!sel.has(shown.id));$('one').onclick=()=>start([shown]);
$('pre').onclick=e=>{const k=e.target.dataset.k;if(k==null)return;sel=new Set(SETS[k].split(' ').filter(Boolean));save('moncheck.sel',[...sel]);list();if(sel.size&&k!=='All tests')$('list').querySelectorAll('details').forEach(d=>d.open=!!d.querySelector('input:checked'))};
$('cont').onclick=()=>{const q=left.map(byId).filter(Boolean);start(q,false,null,Math.max(leftN,q.length)-q.length)};
/* starting over also forgets the spots marked in those tests */
const fresh=ids=>{if($('mv').hidden&&marks().some(m=>ids.includes(m.t)))edit(r=>{r.marks=r.marks.filter(m=>!ids.includes(m.t))})};
$('all').onclick=()=>{const q=tests.filter(t=>sel.has(t.id));if(!q.length)return;if(!$('cont').hidden)fresh(q.map(t=>t.id));start(q)};

/* ---------- results ---------- */
const FIX={ovr:'Use the highest setting with no opposite-shade edge. With VRR, check it at a low frame rate too.',mpr:'Check that blur reduction (ULMB, DyAc, ELMB) is really on. Many monitors turn it off while G-Sync or FreeSync is active, or above a certain refresh rate.',xt:'Adjust the strobe timing or pulse width if the monitor has it, or try another refresh rate. Many monitors strobe better a little below their top speed.',card:'Run the test that covers the part that looked wrong.',dead:'Wipe the screen first, because dust looks the same. Mark where the dot is, then check the warranty. Many makers replace a screen only above a set number of dead pixels.',uni:'Slight shading is normal on LCD. Strong patches in the middle are worth a return or warranty claim.',glow:'Lower the brightness and add a soft light behind the monitor. Strong bleed on a new screen is worth returning.',burn:'Run the pixel refresh in the OLED menu, hide the taskbar and use a screen saver.',geo:'Turn off overscan in the monitor or graphics settings and choose the native resolution.',blk:'1. Raise the monitor\'s brightness a little and look again. 2. If it has Black Equalizer or Shadow Boost, raise that. 3. On HDMI, set the output range to Full in the NVIDIA or AMD app.',wht:'Lower the contrast on the monitor.',band:'Set the output to 8-bit or 10-bit RGB, full range. That is under Change resolution in the NVIDIA Control Panel, or Display in the AMD app. Windows shows the current bit depth under Settings, System, Display, Advanced display.',gam:'Pick gamma 2.2 in the monitor menu, or run Calibrate display colour in Windows.',ang:'Common on TN and VA panels. Face the screen straight on, at eye height.',col:'Reset the picture mode to Standard or sRGB, then test again.',p3:'Odd colours here usually come from HDR or a wrong colour profile. Turn HDR off, install the monitor\'s own profile in Windows and test again.',shp:'Use the native resolution and 100% browser zoom, and set the monitor sharpness to neutral.',txt:'Run the ClearType tuner in Windows and check the monitor sharpness setting.',shd:'Clean the screen, cut glare and check the near black and near white tests.',spk:'Choose the monitor as the output in Windows sound settings, then check its own volume menu and the cable.',sub:'Run the ClearType tuner in Windows and pick the samples that look cleanest.',hz:'1. In Windows, open Settings, System, Display, Advanced display and pick the highest rate. 2. Check the cable and port on the "My screen and cable" tab. 3. With two monitors, make sure this window is on the right one. 4. On a laptop, plug in and turn off the browser\'s Energy Saver.',gho:'A smear needs more overdrive and an opposite-shade edge needs less. Run Best response time setting to find the right level. Dark smearing on VA panels often stays whatever you choose.',fps:'Close other apps, turn on hardware acceleration in the browser, and check the Refresh rate test for missed frames.',skp:'Go back to a standard rate if the monitor is overclocked, and try another cable. If it still skips at its sold speed, ask about the warranty.',ter:'Tearing inside a browser usually points to hardware acceleration or a graphics driver setting. In games, use G-Sync or FreeSync, or V-Sync.',blm:'Lower the local dimming setting, or turn it off for desktop work.',inv:'Try another refresh rate. If it is strong in normal use, ask about the warranty.',pwm:'Keep the brightness higher and darken the picture another way, or choose a flicker-free monitor.'};
/* advice that depends on what was answered */
/* twice the speed often means a dual-mode monitor in its sharper mode */
const maybe=g=>{const w=RATES[P.rate];return!!(w&&g>=119&&!$('rres').value&&w/near(g)>1.4&&w/near(g)<2.6)};
const hzAdv=()=>{const g=parseFloat(results.hv),w=goal(),m=+(/(\d+) missed/.exec(results.hv||'')||[])[1]||0;return!g||!w||isSlow(g)?FIX.hz+(maybe(g)?` 5. If ${w} Hz is only for a lower resolution, choose that on the "My screen and cable" tab.`:''):m?`It runs at full speed but missed ${m} frame${m>1?'s':''}. Close other apps and overlays, turn on hardware acceleration in the browser, and unplug a second monitor to compare.`:'The reading is at full speed with no missed frames, so the refresh rate is fine. If it still looks wrong, run Smoothness.'};
const adv=t=>t.id==='hz'?hzAdv():t.id==='dead'&&marks().some(m=>m.t==='dead')?FIX.dead.replace('Mark where the dot is, then check the warranty.','The position is saved under Marked spots, so check the warranty.'):t.id==='ovr'&&results.oq?`No setting was fully clean. ${OD[results.od]||'The lowest setting'} was closest${results.oq==='halo'?', but it already overshoots, so do not go higher':', with a little smear left'}. Check it again at the frame rate you play at.`:FIX[t.id];
const SV={1:'Check the warranty',2:'Fix in settings',3:'Often normal',4:'Look closer'},SEV={dead:1,glow:1,burn:1,inv:1,card:4,uni:3,ang:3,blm:3,pwm:3,shd:3};
const sev=t=>{const k=SEV[t.id]||2;return[k,SV[k]]};
const steps=x=>/^1\. /.test(x)?`<ol>${x.split(/ ?\d\. /).filter(Boolean).map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:`<small>${esc(x)}</small>`;
const marks=()=>Array.isArray(results.marks)?results.marks:(results.marks=[]);
const nums=()=>[[results.hv,'Refresh rate',()=>[results.hv.split(',')[0],results.hv.split(', ').slice(1).join(', ')]],[results.gam!=='meas'&&results.gv,'Gamma',()=>[(+results.gv).toFixed(2),(results.gt===false?'Left at the starting value':'2.2 is the usual target')+(results.gc?'. '+results.gc:'')]],[results.bv,'Darkest level seen',()=>[results.bv,'Up to 8 is good, and lower is better']],[results.wv,'Brightest level seen',()=>[results.wv,'247 or more is good']],[results.od!=null,'Best response time setting',()=>[+results.od?'Setting '+(+results.od+1):'Lowest',(results.ol.length>1?results.ol.map(m=>`${m.h} Hz: setting ${m.o+1}`).join(', ')+'. With VRR, use the lowest of these.':(results.oh?'At '+results.oh+' Hz. ':'')+`For VRR, set Windows to ${results.oh>75?'60 Hz':'your top speed'}, test again and compare.`)]],[results.mb,'Motion blur',()=>[(results.ml?'under ':'')+results.mb+' ms',`About ${(1000/(results.mh||60)).toFixed(1)} ms is normal at ${results.mh||60} Hz without blur reduction. Give or take ${results.me||1} ms`]],[results.sv,'Tiny shade differences',()=>[results.sv+' / 255','Smallest difference you spotted']],[inches(),'Pixel density',()=>[dens()+' ppi',(p=>p<85?'Low. Single pixels show at desk distance.':p<125?'Typical for a desktop. Text looks clear.':p<180?'Sharp. Text looks smooth at desk distance.':'Very sharp. You will not see single pixels.')(dens())]]].filter(a=>a[0]).map(([,n,f])=>[n,...f()]);
function report(){
  const done=tests.filter(t=>word[results[t.id]]),b=done.filter(t=>results[t.id]==='bad'),good=done.filter(t=>results[t.id]==='good'),ms=done.filter(t=>results[t.id]==='meas'),jd=done.length-ms.length,m=marks(),pl=(n,s)=>n+' '+s+(n===1?'':'s');
  $('nR').textContent=done.length?' ('+done.length+')':'';
  $('rH').textContent=!done.length?(m.length?pl(m.length,'marked spot'):'No results yet'):b.length?`${pl(b.length,'problem')} found`:m.length?`${pl(m.length,'marked spot')} to look at`:jd?(ms.length?'No problems found so far':'No problems found'):'Not measured yet';
  $('rI').textContent=!jd&&!m.length?'':b.length||m.length?'!':'✓';$('rI').className=b.length||m.length?'bad':'';
  $('rS').textContent=done.length?`${done.length} of ${tests.length} tests done.`+(ms.length?` ${(n=>n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0])(ms.map(t=>t.name))} still need${ms.length>1?'':'s'} ${ms.length===1&&ms[0].id==='hz'?/rough/.test(results.hv||'')?'another run, because the timing was uneven':dual()?'its full speed at this resolution':'the speed your monitor is sold as':'a measurement'}.`:''):m.length?'You left before answering, so there are no test results yet.':'Run some tests and your answers, measurements and marked spots show up here.';
  $('rQ').hidden=!(results.hz==='meas'&&results.hv)||/rough/.test(results.hv);if(!$('rQ').hidden){$('rQt').textContent=`Your screen runs at ${parseFloat(results.hv).toFixed(0)} Hz. ${dual()?'What is its full speed at this resolution?':'Is that its full speed?'}`;$('rQs').previousSibling.textContent=dual()?'Full speed here ':'It is sold as ';$('rQs').value=-1}
  $('nums').innerHTML=done.length?nums().map(([n,v,s])=>`<div><dt>${n}</dt><dd>${esc(v)}<small>${esc(s)}</small></dd></div>`).join(''):'';
  $('rT').hidden=!$('nums').children.length;$('rX').hidden=!!done.length||!!m.length;
  $('rN').hidden=!!done.length||!!m.length;{const R=!!m.length||!!$('nums').children.length,D=$('rS2').parentNode;$('rS2').hidden=!R;$('rS2').previousElementSibling.hidden=!b.length&&!m.length;D.classList.toggle('one',!R||!b.length&&!m.length)}
  $('rB').hidden=!b.length;$('rG').hidden=!done.length;$('rM').hidden=$('rE').hidden=!m.length;$('copy').hidden=$('clear').hidden=!done.length&&!m.length;
  $('rl').innerHTML=[...b].sort((x,y)=>sev(x)[0]-sev(y)[0]).map(t=>`<li><i class="sv s${sev(t)[0]}">${sev(t)[1]}</i><b>${t.name}</b>${steps(adv(t))}<button data-r="${t.id}" aria-label="Run ${t.name} again">Run again</button></li>`).join('');paintCss($('list'));
  {const A=[];T.forEach(t=>t.id?A.at(-1)[1].push(t):A.push([t[0],[]]));$('gl').innerHTML=A.filter(a=>a[1].some(t=>word[results[t.id]])).map(([n,l])=>`<div><h4>${n}</h4>${l.filter(t=>word[results[t.id]]).map(t=>`<p class="${results[t.id]}"><span>${t.name}</span><b>${stateOf(t)}</b></p>`).join('')}${(k=>k.length?`<button data-l="${k.map(t=>t.id).join(' ')}" aria-label="Run the other ${k.length} in ${n}">Run the other ${k.length>1?k.length:'one'}</button>`:'')(l.filter(t=>!word[results[t.id]]))}</div>`).join('')}
  const[w,h]=res();$('map').style.aspectRatio=w+'/'+h;$('map').innerHTML=m.map((k,i)=>`<i class="${k.x>.9?'lf':''}" data-s="left:${+k.x*100}%;top:${+k.y*100}%"><b>${i+1}</b></i>`).join('');paintCss($('map'));
  $('ml').innerHTML=m.map((k,i)=>`<li><b>Spot ${i+1}</b><small>${Math.round(k.x*w)} px from the left, ${Math.round(k.y*h)} px from the top. Seen on ${esc(k.c)}.${results[k.t]==='good'?' You later answered Good for this test, so remove it if it was only dust.':''}</small><button data-m="${i}" aria-label="Remove spot ${i+1}">Remove</button></li>`).join('');
}
$('mac').hidden=!/Mac/.test(navigator.platform||'');
$('sk1').onclick=e=>{e.preventDefault();const t=$('v-'+view).querySelector('h2');t.tabIndex=-1;t.focus()};
$('rN1').onclick=()=>$('fast').click();$('rN2').onclick=()=>goTo('tests');
$('kon').checked=!!rd('moncheck.keys',1);$('kon').onchange=()=>wr('moncheck.keys',$('kon').checked?1:0);
$('gl').onclick=e=>{const l=e.target.dataset.l;if(l)start(l.split(' ').map(byId),false,null,0,true)};
$('rl').onclick=e=>{const i=e.target.dataset.r;if(i)start([byId(i)])};
$('ml').onclick=e=>{const i=e.target.dataset.m;if(i!=null){drop(+i);report();$('say').textContent=`Spot ${+i+1} removed`;((l=>l[Math.min(+i,l.length-1)])(document.querySelectorAll('#ml button'))||$('rH')).focus({preventScroll:true})}};
$('fix').onclick=()=>{const m=marks()[0];P.fx=m?m.x:.5;P.fy=m?m.y:.5;start([EXER])};
let sure=0;$('clear').onclick=e=>{if(sure&&e.detail>1)return;if(!sure){sure=setTimeout(()=>{sure=0;$('clear').textContent='Clear results'},3000);$('clear').textContent='Press again to clear';$('say').textContent='Press again to clear all results';return}clearTimeout(sure);sure=0;$('clear').textContent='Clear results';results=clean({});left=[];save('moncheck.left',left);save('moncheck.results',results);$('rep').hidden=true;save('moncheck.fast',fastAt=null);list();$('say').textContent='Results cleared';$('rH').focus({preventScroll:true})};
$('copy').onclick=async()=>{
  const[w,h]=res(),is=k=>tests.filter(t=>results[t.id]===k),b=is('bad'),gd=is('good'),m=marks(),con=$('fCon').textContent,s=['Monitor report, '+new Date().toLocaleDateString(),$('rH').textContent,$('rS').textContent,'','MONITOR',...(name?['- Model: '+name]:[]),`- ${w} × ${h}, ${$('fHz').textContent}${inches()?`, ${inches()} inches, ${dens()} ppi`:''}`,...(/Not known/.test(con)?[]:['- Connection: '+con]),...(b.length?['','PROBLEMS',...b.map(t=>'- '+t.name)]:[]),...(m.length?['','MARKED SPOTS',...m.map((k,i)=>`- Spot ${i+1}: ${Math.round(k.x*w)} px from the left, ${Math.round(k.y*h)} px from the top, seen on ${k.c}`)]:[]),...(nums().length?['','MEASURED',...nums().map(([n,v,x])=>`- ${n}: ${v}${x?' ('+x+')':''}`)]:[]),...(gd.length?['','LOOKED GOOD','- '+gd.map(t=>t.name).join(', ')]:[]),...(b.length?['','WHAT TO TRY',...b.map(t=>`- ${t.name}: ${adv(t).replace('saved under Marked spots','listed above')}`)]:[])].join('\n');
  try{await navigator.clipboard.writeText(s);$('copy').textContent='Copied';$('say').textContent='Report copied';setTimeout(()=>$('copy').textContent='Copy report',1600)}catch{$('rep').hidden=false;$('rep').value=s;$('rep').select()}
};

/* ---------- monitor facts ---------- */
const STD=[[1024,768],[1280,800],[1280,1024],[1366,768],[1440,900],[1680,1050],[1600,900],[1920,1080],[1920,1200],[2256,1504],[2560,1080],[2560,1440],[2560,1600],[2880,1800],[3440,1440],[3840,1600],[3840,2160],[3840,2400],[1280,720],[1360,768],[2160,1440],[2880,1620],[2880,1920],[3000,2000],[3072,1920],[3200,1800],[3200,2000],[3360,2100],[3456,2160],[3840,1080],[2304,1440],[3456,2234],[3024,1964],[2560,1664],[2880,1864],[1920,1280],[2400,1600],[4480,2520],[4500,3000],[7680,2160],[5120,1440],[5120,2160],[5120,2880],[6016,3384],[6144,2560],[6144,3456],[7680,4320],[3072,1728],[1720,720]];
const STEPS=[.25,.33,.5,.67,.75,.8,.9,1.1,1.25,1.5,1.75,2,2.5,3];
const inStd=(w,h)=>STD.some(q=>Math.abs(q[0]-Math.max(w,h))<2.6&&Math.abs(q[1]-Math.min(w,h))<2.6);
/* Chrome mixes browser zoom into the pixel ratio. In its own tab, window size shows the zoom; in a frame, guess it
   only when removing one zoom step turns an odd resolution into a common one. Firefox already corrects for it. */
const zoom=()=>{if(matchMedia('(hover:none)').matches)return 1;let own=false;try{own=window===window.top}catch{}
  if(own){
    if(document.fullscreenElement)return zoom.z||1;
    const W=screen.width*dpr(),H=screen.height*dpr(),err=q=>Math.min(...[0,16].map(e=>Math.abs((outerWidth-e)/innerWidth/q-1))),tall=q=>q===1||(q>1?outerHeight/innerHeight>q*.98:outerHeight-innerHeight*q<Math.max(260,innerHeight*q*.25)),
      all=[1,...STEPS].filter(tall),std=all.filter(q=>inStd(W/q,H/q)),pool=std.length?std:all;if(outerWidth===innerWidth&&outerHeight===innerHeight)return zoom.z=1;
    const best=[...pool].sort((a,b)=>err(a)-err(b))[0];
    if(err(1)<.022&&outerHeight>=innerHeight)return zoom.z=1;
    if(std.length===1)return zoom.z=std[0];
    if(err(best)<(std.length?.04:.022))return zoom.z=best;
    const byH=q=>Math.abs(Math.log(outerHeight/innerHeight/(q*1.1)));
    return zoom.z=std.length?[...std].sort((a,b)=>byH(a)-byH(b))[0]:pool.includes(zoom.z)?zoom.z:1;
  }
  const w=screen.width*dpr(),h=screen.height*dpr();return zoom.z=inStd(w,h)?1:(m=>m.length===1?m[0]:1)(STEPS.filter(q=>q>=.5&&q<=2&&inStd(w/q,h/q)))};
const res=()=>{const zz=dpr()/zoom(),w=screen.width*zz,h=screen.height*zz,a=Math.max(w,h),b=Math.min(w,h),n=STD.find(q=>Math.abs(q[0]-a)<2.6&&Math.abs(q[1]-b)<2.6)||[Math.round(a),Math.round(b)];return w>=h?n:[n[1],n[0]]},gcd=(a,b)=>b?gcd(b,a%b):a;
const inches=()=>{const i=parseFloat($('inch').value);return i>=3&&i<=120?i:0};
const dens=()=>Math.round(Math.hypot(...res())/parseFloat($('inch').value));
const str=k=>{const v=load(k,'');return typeof v==='string'?v.slice(0,60):''};
let name=str('moncheck.name'),portTxt=str('moncheck.port');
function facts(){
  const[w,h]=res(),i=inches(),ok=i>0,m=q=>matchMedia(q).matches,ppi=Math.hypot(w,h)/i,r=w/h,cm=v=>(v/ppi*2.54).toFixed(1)+' cm';
  $('mName').textContent=name||'Your monitor';$('fRes').textContent=w+' × '+h;$('face').style.aspectRatio=w+'/'+h;$('face').style.width=`min(${noHover?'70vw':'440px'}, calc(32vh * ${(w/h).toFixed(4)}))`;$('dW').innerHTML=ok?`<span class="n1">${cm(w)} wide</span><span class="n2">${cm(w).replace(' cm','')} × ${cm(h)}</span>`:'';$('dH').textContent=ok?cm(h)+' tall':'';
  const A=[[16,9],[16,10],[21,9],[32,9],[3,2],[4,3],[5,4]].map(([a,b])=>[a+':'+b,a===21?2.37:a/b]).find(a=>Math.abs(a[1]-Math.max(r,1/r))/Math.max(r,1/r)<.03);
  $('fAsp').textContent=A?(r<1?A[0].split(':').reverse().join(':'):A[0]):(x=>r<1?'9:'+x:x+':9')(+(Math.max(r,1/r)*9).toFixed(1));$('fMp').textContent=(w*h/1e6).toFixed(1)+' million';
  $('fGam').textContent=m('(color-gamut:rec2020)')?'Rec. 2020':m('(color-gamut:p3)')?'Wide (P3)':'Standard sRGB';$('fHdr').textContent=m('(dynamic-range:high)')?'On':'Off or none';$('fScl').textContent=Math.round(dpr()/zoom()*100)+'%';
  const D=[['24-inch 1080p',92],['27-inch 1440p',109],['32-inch 4K',138],['27-inch 4K',163]];if(ok)D.push(['Yours',Math.round(ppi),1]);D.sort((a,b)=>a[1]-b[1]);const top=Math.max(170,ok?ppi:0);
  $('den').innerHTML=D.map(([n,v,me])=>`<div class="${me?'me':''}"><span>${n}</span><i data-s="width:${v/top*100}%"></i><span>${v} ppi</span></div>`).join('');paintCss($('den'));
  $('fPpi').innerHTML=ok?Math.round(ppi)+' ppi':'<button id="goS" class="lnk">Set screen size</button>';
  $('far').textContent=ok?`Sit more than about ${Math.round(3438/ppi*2.54)} cm away and you won't see single pixels.`:'Enter the size to see where yours fits.';checks();
}
let vrr=list0(load('moncheck.vrr',[]));
let sure2=0;$('forget').onclick=e=>{if(sure2&&e.detail>1)return;if(!sure2){sure2=setTimeout(()=>{sure2=0;$('forget').textContent='Start fresh for another monitor'},3500);$('forget').textContent='Press again to clear its details and results';return}clearTimeout(sure2);sure2=0;$('forget').textContent='Start fresh for another monitor';
  const k=scrKey(),m=obj(rd('moncheck.same',{}));if(m[k]){delete m[k];wr('moncheck.same',m);const a=sets();a[k]={};wr('moncheck.all',a);changeTo(k,'This screen now has its own details and results. The other monitor is untouched.');return}wipe();adopt()};
/* one answer from real speed, sold speed, what the cable can carry, and VRR */
function checks(){
  $('facts1').textContent=`Your screen: ${res().join(' × ')}${hz?', '+near(hz)+' Hz':''}${inches()?', '+dens()+' ppi':'. Add its size for pixel density'}`;
  if(!$('con').options.length)return;
  const m=q=>matchMedia(q).matches,want=RATES[P.rate],now=hz?near(hz):0,z=zoom(),sc=Math.round(dpr()/z*100),c=$('con').value,b=+$('bit').value||8;let[w,h]=res();if(h>w)[w,h]=[h,w];
  const port=PORTS.find(p=>p.id===c),dm=dual(),isD=!!dm,full1=goal(),slow=!!(full1&&now&&isSlow(hz)),half=slow&&maybe(hz),slow0=slow||isD||want&&$('rres').value,
    /* a dual-mode monitor uses its cable for two modes, so judge the one that needs more */
    A1=[w,h,half?now:Math.max(full1,now)],B1=isD?[dm[0],dm[1],want]:null,sz=q=>gbit(q[0],q[1],q[2],b),hard=B1&&want&&sz(B1)>sz(A1)?B1:A1,[cw,ch,aim]=hard,can=p=>{if(!aim)return 1;const k=[A1,B1].filter(q=>q&&q[2]).map(q=>fit(p,...q,b));return k.includes(0)?0:Math.max(...k)},L=[];
  $('rresL').hidden=!slow0;$('rnatL').hidden=!isD;
  const best=k=>PORTS.find(p=>p.k===k&&can(p));
  L.push(!now?['q','Speed','Measuring your refresh rate…']:!want?['q','Speed',`Running at ${now} Hz. Choose what it's sold as to see if that's its best.`]:half?['q','Speed',`Running at ${now} Hz, but sold as ${want} Hz. Is ${want} Hz only for a lower resolution? Some monitors have two modes. Choose it under "That speed is for" above. If it is for this resolution, choose that there too.`]:isD&&!full1?['q','Speed',`Running at ${now} Hz at ${w} × ${h}. Its ${want} Hz mode is for ${dm[0]} × ${dm[1]}. Choose its full speed at this resolution above to see if ${now} Hz is right.`]:slow?['w','Speed',`Running at ${now} Hz, but ${isD?`its full speed at ${w} × ${h} is ${full1}`:`sold as ${want}`} Hz. ${full1/now<1.15?'If the higher speed is an optional overclock, choose the normal speed instead. ':''}${port&&!can(port)?'If you picked the right port, that connection is too slow for it, so fix that first. Then':'In Windows,'} open Settings, System, Display, Advanced display and pick the highest rate. ${isD?'':'If that speed is only for a lower resolution, choose it under "That speed is for" above. '}With two monitors, check this window is on the right one. On a laptop, plug in first, because battery and browser energy savers can lower it.`]:isD?['','Speed',`Running at its full ${full1} Hz at ${w} × ${h}. Its ${want} Hz mode is for ${dm[0]} × ${dm[1]}.`]:['','Speed',now>want?`Running at ${now} Hz, faster than the ${want} Hz you set.`:`Running at its full ${want} Hz.`]);
  if(!aim&&c&&!LINK[c])L.push(['q','Cable','Measuring your refresh rate…']);
  else if(port){const k=can(port),n=best(port.k==='dvi'?'dp':port.k);L.push(k!==1&&b>8&&[A1,B1].filter(q=>q&&q[2]).every(q=>fit(port,...q,8)===1)?['i','Cable',`${port.n} fits ${aim} Hz at ${cw} × ${ch} in 8-bit, which is fine for normal games. 10-bit for HDR ${k===2?'needs DSC compression here':`needs ${n?n.n+' or newer':'a faster port'}`}.`]:!k&&now&&now>=aim&&!isD?(port.b8||gbit(cw,ch,aim,8)/2>port.g?['q','Cable',`${port.n} cannot carry ${now} Hz at ${w} × ${h}, yet that is what you are running. It is probably a newer version, so pick again.`]:['w','Cable',`${port.n} only carries this with reduced colour, which blurs coloured text.${n?` Full colour needs ${n.n} or newer.`:''}`]):k===1?['','Cable',gbit(cw,ch,aim,b)>port.g*.97?`${port.n} just fits ${aim} Hz at ${cw} × ${ch} in ${b}-bit. Some monitors use ${port.d?'DSC or ':''}reduced colour here.`:`${port.n} has room for ${aim} Hz at ${cw} × ${ch} in ${b}-bit.`]:k===2?['','Cable',`${port.n} can do ${aim} Hz at ${cw} × ${ch} with DSC compression, if the monitor and graphics card both support it.`]:['w','Cable',`${port.n} can't carry ${aim} Hz at ${cw} × ${ch} in ${b}-bit. It stops at ${stops(port,cw,ch,b)}.${n?` Use ${n.n} or newer${port.k==='hdmi'&&best('dp')?`, or the DisplayPort socket (${best('dp').n.replace('DisplayPort ','')} or newer)`:''}.`:''}`])}
  else if(KIND[c]&&aim){const n=best(c);L.push([want&&now>=want?'':'q','Cable',n?`${aim} Hz at ${cw} × ${ch} needs ${n.n}${can(n)===2?' with DSC compression':''} or newer on the monitor, the graphics card and the cable. The version is on the monitor's spec page or in its manual.${want&&now>=want?' You are already at full speed, so your cable is fine.':''}`:`No ${KIND[c]} version carries ${aim} Hz here.`])}
  else L.push(/laptop/.test(portTxt)?['','Cable','Built-in laptop screen, so there is no cable to check.']:/VGA/.test(portTxt)?['w','Cable','VGA is an old analogue link with a softer picture and no VRR. Use HDMI or DisplayPort if you can.']:/USB|Wireless/.test(portTxt)?['w','Cable',portTxt+'. It compresses the picture, adds delay and usually has no VRR. Connect straight to the graphics card for games.']:['q','Cable','Choose how it is connected.']);
  const V3=["Adaptive-Sync, FreeSync or VRR is on in the monitor's own menu",'G-Sync or FreeSync is on in the NVIDIA or AMD app','Optional: variable refresh rate is on in Windows graphics settings'],all=vrr.includes(0)&&vrr.includes(1),h20=port&&port.id==='h20',h14=port&&port.id==='h14',no=port&&port.id==='dvi',tp=now||full1,cap=tp?Math.floor(tp-tp*tp/3600):0;
  L.push([no?'w':all?'':'q','Smooth gaming',no?`${port.n} has no standard VRR. Use DisplayPort or HDMI 2.1.`:all?`On. ${h20||h14?port.n+' only does this with some FreeSync monitors, so DisplayPort is the safer choice. ':''}${cap?`Cap games at about ${cap} fps${isD?' at this resolution':''} so VRR stays active. Reflex does this in games that support it, when G-Sync and V-Sync are on. On AMD, set the cap in the game or the AMD app. `:''}With G-Sync, turn V-Sync on in the NVIDIA app and off in the game. If dark scenes flicker, which is common on OLED and VA, keep the frame rate steady or try the monitor's anti-flicker option.`:(h20||h14?port.n+' has no standard VRR, but some FreeSync monitors add it. ':'')+"VRR (variable refresh rate) stops tearing and stutter in games. A web page can't see these, so tick what is on.",no?'':V3.map((t,i)=>`<label for="vr${i}"><input type="checkbox" id="vr${i}" data-v="${i}"${vrr.includes(i)?' checked':''}>${t}</label>`).join('')]);
  L.push(m('(dynamic-range:high)')?['i','HDR','On. Good for HDR games. Turn it off only while you run the tone and colour tests.']:['','HDR','Off, which is right for these tests.']);
  if(z===1&&window!==window.top)L.push(['i','Zoom','This page is inside another one, so it cannot read the browser zoom. If the resolution above looks wrong, press Ctrl+0 or open the page in its own tab.']);
  if(z!==1)L.push(['w','Zoom',`The browser looks zoomed to ${Math.round(z*100)}%. Press Ctrl+0 so the tests line up with real pixels.${window!==window.top?' This page is inside another one, so that is a guess. Open it in its own tab to be sure.':''}`]);
  L.push(sc%100?['q','Scale',`${sc}%. That's fine if it's your Windows setting.`]:['','Scale',`${sc}%, so pixels line up cleanly.`]);
  const f=document.activeElement?.id;$('chk').innerHTML=L.map(([k,n,t,x])=>`<li class="${k}${n==='Smooth gaming'?' sm':''}"><b>${n}<i>${k==='w'?'! Fix':k==='q'?'? Check':k==='i'?'Note':'✓ OK'}</i></b><div>${esc(t)}${x||''}</div></li>`).join('');if(/^vr\d$/.test(f))$(f)?.focus();
  const L3=L.slice(0,3),bad=L3.filter(l=>l[0]==='w').length,todo=L3.filter(l=>l[0]==='q').length;
  $('gH').textContent=slow&&!half?`You're missing ${full1-now} Hz`:bad?'Something is holding it back':todo?'Is it set up right for gaming?':'Set up right for gaming';
  $('gS').textContent=slow&&!half?`${isD?`Its full speed at this resolution is ${full1}`:`It's sold as ${want}`} Hz and you're getting ${now}.`:bad?'Fix first: '+(n=>n==='Smooth gaming'?'smooth gaming (VRR)':n.toLowerCase())(L3.find(l=>l[0]==='w')[1])+'.':todo?`${todo} thing${todo>1?'s':''} left to confirm.`:'Full speed, enough cable and VRR on.';
}
$('chk').onchange=e=>{const v=e.target.dataset.v;if(v==null)return;vrr=e.target.checked?[...new Set([...vrr,+v])]:vrr.filter(x=>x!==+v);save('moncheck.vrr',vrr);checks()};
$('rres').value=str('moncheck.wres');if($('rres').selectedIndex<0)$('rres').value='';$('rres').onchange=()=>{if(!dual())setNat(0),save('moncheck.nat',0);save('moncheck.wres',$('rres').value);judge();list();ports();checks()};
$('inch').value=load('moncheck.inch','');document.addEventListener('click',e=>{if(e.target.id==='goS'){askSize()}});
const setInch=v=>{$('inch').value=v;save('moncheck.inch',String(v));facts();report()};$('inch').addEventListener('wheel',()=>$('inch').blur(),{passive:true});$('inch').oninput=()=>{save('moncheck.inch',$('inch').value);facts();report()};
{const o=r=>`<option value="${RATES.indexOf(r)}">${r} Hz</option>`,cm=[60,75,100,120,144,165,180,240,360];$('rated').innerHTML='<option value="-1">Not sure</option><optgroup label="Common">'+cm.map(o).join('')+'</optgroup><optgroup label="Others">'+RATES.filter(r=>!cm.includes(r)).map(o).join('')+'</optgroup>'}$('hR').innerHTML=$('rQs').innerHTML=$('rnat').innerHTML=$('rated').innerHTML;
$('rQs').onchange=e=>{const w=RATES[+e.target.value],g=parseFloat(results.hv);if(!w)return;if(dual()){setNat(w);save('moncheck.nat',w);judge();ports();checks();list();return}P.rate=+e.target.value;$('rated').value=$('hR').value=P.rate;save('moncheck.want',w);judge();ports();checks();list()};
/* a refresh answer is only right for the speed it was compared with */
/* one rule for the refresh result, used by every path */
const hzRule=g=>!goal()?'meas':isSlow(g)?'bad':'good';
const judge=()=>{const g=parseFloat(results.hv);if(!results.hz||!g||/rough/.test(results.hv))return;edit(r=>{const k=hzRule(g);r.hz=r.hu?'bad':k;r.hv=r.hv.replace(/, rated \d+ Hz/,'')+(goal()?`, rated ${goal()} Hz`:'')})};
const setNat=v=>{NAT=RATES.includes(v)?v:0;$('rnat').value=NAT?RATES.indexOf(NAT):-1};
const both=()=>{$('hR').value=dual()?$('rnat').value:P.rate;$('spd').firstChild.textContent=dual()?'Full speed at this resolution ':'Sold as '};
setNat(load('moncheck.nat',0));$('rnat').onchange=e=>{setNat(RATES[+e.target.value]);save('moncheck.nat',NAT);judge();list();ports();checks()};
$('rated').value=P.rate;$('hR').addEventListener('change',e=>{if(!dual())return;e.stopImmediatePropagation();setNat(RATES[+e.target.value]);save('moncheck.nat',NAT);dirty=true;if(fsR)sayHz();checks()});
$('hR').addEventListener('change',e=>$('rated').onchange(e));$('rated').onchange=e=>{P.rate=+e.target.value;$('rated').value=$('hR').value=P.rate;dirty=true;if(open&&fsR)sayHz();save('moncheck.want',RATES[P.rate]||0);if(!open){judge();list()}ports();checks()};
/* the card step needs a screen bigger than the card, so small screens go to the size box instead */
function askSize(){const small=matchMedia('(max-width:699px),(max-height:520px) and (hover:none)').matches,t=$(small?'inch':'cal');if(!small)t.open=true;t.scrollIntoView({block:'center'});setTimeout(()=>$(small?'inch':'slide').focus({preventScroll:true}),260)}
/* bank card: 85.60 x 53.98 mm (ISO ID-1). On narrow screens the card stands upright. */
function cal(){const up=innerWidth<620,v=+$('slide').value,long=v/dpr()*Math.max(1,dpr()),wid=up?long*53.98/85.6:long;$('card').style.width=wid+'px';$('card').style.aspectRatio=up?'53.98/85.6':'85.6/53.98';const inch=Math.hypot(screen.width,screen.height)/zoom()/(long/(85.6/25.4));cal.v=Math.round(inch*10)/10;$('slide').setAttribute('aria-valuetext',cal.v+' inches');$('cOut').textContent=$('useC').disabled?'Move the slider first.':`That makes it ${cal.v} inches.`}
$('slide').oninput=()=>{$('useC').disabled=false;cal()};$('cal').ontoggle=cal;$('useC').onclick=()=>{setInch(cal.v);$('cal').open=false};
const isBlk=()=>{const z=zoom();return innerWidth*z<screen.width-6||innerHeight*z<screen.height-6};
/* rows sliding under a resting mouse must not flash, so hover waits until the wheel stops */
let scT=0;addEventListener('scroll',()=>{document.documentElement.classList.add('sc');clearTimeout(scT);scT=setTimeout(()=>document.documentElement.classList.remove('sc'),400)},{passive:true});addEventListener('pointermove',e=>{if(e.movementX||e.movementY)document.documentElement.classList.remove('sc')},{passive:true});
let rz=0;addEventListener('resize',()=>{if(open&&blocked!==false){blocked=isBlk();tip()}facts();ports();report();checks();cal();dirty=true;clearTimeout(rz);rz=setTimeout(thumbs,200)});

/* ---------- cable and port ----------
   Data needed = pixels with blanking x refresh x bits. Blanking follows the common reduced timing (CVT-RB2):
   80 extra pixels a line, and at least 460 microseconds a frame. Capacities are usable data, in Gbit/s. */
const PORTS=[
 {id:'dvi',k:'dvi',n:'DVI dual link',g:7.92,b8:1,s:'It is old, with no sound, HDR or VRR.'},
 {id:'h14',k:'hdmi',n:'HDMI 1.4',g:8.16,s:'It has no HDR and no standard VRR.'},
 {id:'h20',k:'hdmi',n:'HDMI 2.0',g:14.4,s:'It supports HDR but has no standard VRR, though some FreeSync monitors add it. Use a Premium High Speed cable. Some ports sold as 2.1 only run at this speed.'},
 {id:'h21b',k:'hdmi',n:'HDMI 2.1, 24 Gbps',g:21,d:1,s:'It supports HDR and VRR. Many monitors have this slower kind of 2.1 port.'},
 {id:'h21c',k:'hdmi',n:'HDMI 2.1, 32 Gbps',g:28,d:1,s:'It supports HDR and VRR. Common on the PS5 and some monitors.'},
 {id:'h21d',k:'hdmi',n:'HDMI 2.1, 40 Gbps',g:35,d:1,s:'It supports HDR and VRR. Common on TVs and the Xbox Series X.'},
 {id:'h21',k:'hdmi',n:'HDMI 2.1, full 48 Gbps',g:42,d:1,s:'It supports HDR, VRR and auto low latency. Use an Ultra High Speed cable, and look for 48 Gbps in the manual, because many 2.1 ports are slower.'},
 {id:'h22',k:'hdmi',n:'HDMI 2.2',g:84,d:1,s:'It supports HDR and VRR, is very new, and needs an Ultra96 cable.'},
 {id:'d12',k:'dp',n:'DisplayPort 1.2',g:17.28,s:'It supports VRR (Adaptive-Sync) from 1.2a, but not HDR.'},
 {id:'d14',k:'dp',n:'DisplayPort 1.4',g:25.92,d:1,s:'It supports HDR and VRR (Adaptive-Sync). Use a VESA certified DP8K (HBR3) cable, because long cheap ones cause black screens.'},
 {id:'d21',k:'dp',n:'DisplayPort 2.1, UHBR10',g:38.69,d:1,s:'It supports HDR and VRR (Adaptive-Sync). Use a DP54 cable, or an older DP40. Some ports sold as 2.1 only run at DisplayPort 1.4 speed, so look for UHBR in the manual.'},
 {id:'d2m',k:'dp',n:'DisplayPort 2.1, UHBR13.5',g:52.22,d:1,s:'It supports HDR and VRR (Adaptive-Sync). Use a DP54 or DP80 cable.'},
 {id:'d22',k:'dp',n:'DisplayPort 2.1, UHBR20',g:77.37,d:1,s:'It supports HDR and VRR (Adaptive-Sync), and needs a DP80 cable.'}];
const gbit=(w,h,f,b)=>{const v=1-460e-6*f;return v<=.05?1e9:(w+80)*Math.ceil(h/v)*f*b*3/1e9};
const top=(w,h,b,g)=>{let f=0;while(f<1200&&gbit(w,h,f+1,b)<=g)f++;return f};
const dsc=(w,h,f)=>gbit(w,h,f,8/3);
/* DVI monitors reach 1080p at 144 Hz by using tighter timing than the formula */
const dviHD=(p,w,h)=>p.b8&&w===1920&&h===1080;
const fit=(p,w,h,f,b)=>p.b8&&b>8?0:dviHD(p,w,h)&&f<=144?1:gbit(w,h,f,b)<=p.g?1:p.d&&dsc(w,h,f)<=p.g?2:0;
const stops=(p,w,h,b)=>{const a=Math.max(top(w,h,b,p.g),dviHD(p,w,h)?144:0),d=p.d?top(w,h,8/3,p.g):0,t=n=>n>=1200?'1200+':n;return d>a?`about ${t(a)} Hz, or up to ${t(d)} Hz with DSC`:`about ${t(a)} Hz`};
const LINK={lap:'Internal laptop link',vga:'VGA'};
const KIND={hdmi:'HDMI',dp:'DisplayPort',dvi:'DVI'};
$('con').innerHTML='<option value="">Not sure</option><optgroup label="I know the plug"><option value="hdmi">HDMI, not sure which</option><option value="dp">DisplayPort or USB-C, not sure which</option><option value="lap">Built-in laptop screen</option><option value="vga">VGA</option></optgroup><optgroup label="I know the exact version">'+PORTS.map(p=>`<option value="${p.id}">${p.n}</option>`).join('')+'</optgroup>';
/* ---------- find a monitor: turns a few answers into a list of features. No products, no links. ---------- */
const FR={fhd:[1920,1080,'1080p'],qhd:[2560,1440,'1440p'],uhd:[3840,2160,'4K'],uw:[3440,1440,'3440 × 1440'],suw:[5120,1440,'5120 × 1440'],k5:[5120,2880,'5K']};
const FU=[['game','Gaming'],['photo','Photo editing'],['video','Video editing'],['work','Work and everyday']];
const FG=[['all','A bit of everything'],['shoot','Shooters, battle royale'],['action','Action and adventure'],['story','Story and RPG'],['sim','Racing and flight'],['strat','Strategy and MMO'],['fight','Fighting games'],['cas','Casual']];
/* what each use wants: h usual Hz, lo and hi the range that makes sense, w why this speed, p headline panel, y why this panel, t tag for IPS, VA, OLED and TN */
const FM={
 all:{h:144,lo:100,hi:360,w:'Much smoother than 60 Hz, in games and on the desktop.',p:'OLED, or VA or IPS for less',s:'IPS or VA',y:'Its perfect blacks are the biggest jump in picture quality you can buy. For less money, VA gives deep blacks and IPS gives colours that hold from any angle.',t:['best', 'good', 'good', 'good', 'good', 'skip']},
 shoot:{h:240,lo:144,hi:480,w:'In fast shooters, more Hz makes a moving target easier to follow.',p:'OLED, or fast IPS for less',s:'Fast IPS',y:'OLED has the clearest movement of all. Fast IPS comes close for less money. On VA, dark things can smear.',t:['best', 'ok', 'skip', 'ok', 'good', 'ok']},
 action:{h:180,lo:120,hi:360,w:'Fast enough for quick fights, without needing an expensive PC.',p:'OLED, or fast IPS for less',s:'Fast IPS',y:'Both stay clear when the camera swings around, and OLED adds perfect blacks. Mini LED is great for bright HDR.',t:['best', 'good', 'ok', 'ok', 'good', 'skip']},
 story:{h:120,lo:100,hi:144,w:'More than this adds little in slower games. Put the money into the panel.',p:'OLED, or mini LED or VA for less',s:'VA',y:'Dark scenes are where blacks matter most, and nothing beats OLED there. Mini LED and VA get closest for less money. IPS looks grey in the dark.',t:['best', 'good', 'good', 'ok', 'ok', 'skip']},
 sim:{h:144,lo:100,hi:240,w:'Smooth when the road or runway rushes by.',p:'OLED, or VA for less',s:'VA',y:'Night drives and cockpits look far better with deep blacks. Many ultrawides are VA, which keeps the price down.',t:['best', 'good', 'good', 'ok', 'ok', 'skip']},
 strat:{h:120,lo:100,hi:144,w:'Smooth scrolling over big maps. More adds little here.',p:'Mini LED, VA or IPS',s:'VA or IPS',y:'Mini LED has deep blacks and no burn-in. VA and IPS cost less. OLED looks best, but menus that never move can leave marks.',t:['good', 'best', 'good', 'good', 'good', 'skip']},
 fight:{h:120,lo:120,hi:240,w:'Many fighting games are locked to 60 fps, but a faster screen still shows each frame sooner.',p:'OLED, or fast IPS for less',s:'Fast IPS',y:'Clear movement matters most here, and OLED is the clearest. Fast IPS comes close for less money.',t:['best', 'ok', 'skip', 'ok', 'good', 'ok']},
 cas:{h:100,lo:100,hi:144,w:'Plenty for relaxed games.',p:'VA or IPS, OLED as a treat',s:'VA or IPS',y:'VA has the deeper blacks, IPS looks better from the side. OLED still has the best picture if you want to treat yourself.',t:['good', 'ok', 'best', 'best', 'good', 'skip']},
 photo:{h:60,lo:60,hi:120,w:'Colour matters more than speed here.',p:'IPS or OLED',s:'IPS',y:'IPS keeps colours the same from any angle and gets no marks. OLED shows shadows better, but editing menus that never move can leave marks over the years.',t:['good', 'ok', 'skip', 'best', 'good', 'skip']},
 video:{h:60,lo:60,hi:120,w:'Enough for editing. Colour matters more than speed.',p:'OLED or IPS',s:'IPS',y:'OLED shows dark scenes and HDR as they really are. IPS is safer for long days with menus that never move.',t:['best', 'good', 'skip', 'best', 'good', 'skip']},
 work:{h:100,lo:60,hi:144,w:'Scrolling and the mouse feel smoother than at 60 Hz. 60 is fine too.',p:'IPS or VA',s:'IPS or VA',y:'Both show clear text with no burn-in. A taskbar that never moves can leave marks on OLED, and small text can be less crisp.',t:['ok', 'ok', 'good', 'best', 'good', 'skip']}};
/* console: n name, m fastest Hz it sends at each resolution, v kind of VRR, r Hz worth paying for, d usual pick, x no HDR */
const FC={
 ps5:{n:'PS5',m:{fhd:120,qhd:120,uhd:120},v:'ps',r:120,d:'uhd'},ps5p:{n:'PS5 Pro',m:{fhd:120,qhd:120,uhd:120},v:'ps',r:120,d:'uhd'},
 xsx:{n:'Xbox Series X',m:{fhd:120,qhd:120,uhd:120},v:'xb',r:120,d:'uhd'},xss:{n:'Xbox Series S',m:{fhd:120,qhd:120,uhd:60},v:'xb',r:120,d:'qhd'},
 sw2:{n:'Switch 2',m:{fhd:120,qhd:120,uhd:60},v:'n2',r:120,d:'qhd'},
 ps4:{n:'PS4',m:{fhd:60},v:0,r:60,d:'fhd'},ps4p:{n:'PS4 Pro',m:{fhd:60,uhd:60},v:0,r:60,d:'uhd'},sw1:{n:'Nintendo Switch',m:{fhd:60},v:0,r:60,d:'fhd',x:1},
 xb1:{n:'Xbox One',m:{fhd:60},v:0,r:60,d:'fhd',x:1},xbs:{n:'Xbox One S',m:{fhd:120,qhd:120,uhd:60},v:'xb',r:60,d:'fhd'},xbx:{n:'Xbox One X',m:{fhd:120,qhd:120,uhd:60},v:'xb',r:60,d:'uhd'}};
/* size and resolution pairs: g good, o fine, w soft, b bad. Pairs that aren't listed are hardly made. */
const FZ={24:{fhd:['g','Good fit'],qhd:['o','Very sharp'],uhd:['b','Waste of money']},27:{fhd:['w','A bit soft'],qhd:['g','Good fit'],uhd:['o','Very sharp'],k5:['o','Super sharp']},32:{fhd:['b','Blurry'],qhd:['o','Fine'],uhd:['g','Good fit']},34:{uw:['g','Good fit']},42:{fhd:['b','Blurry'],qhd:['b','Blurry'],uhd:['g','Good fit']},45:{uw:['w','A bit soft'],suw:['g','Good fit']},49:{suw:['g','Good fit']}};
const pn=p=>{const[a,b]=p.n.split(', ');return b&&b!=='24 Gbps'?`${a} (${b.replace('full ','')})`:a},fPort=i=>PORTS.find(p=>p.id===i);
/* slowest port of one kind that carries the mode, up to cap: [port, 1 plain or 2 with DSC, bits] */
function fNeed(k,cap,w,h,f,min){for(const b of[10,8])for(const p of PORTS)if(p.k===k&&p.g>14&&p.id!=='h22'&&p.g<=cap&&!(min&&p.id==='d12')){const q=fit(p,w,h,f,b);if(q)return[p,q,b]}return null}
const wide=k=>k==='uw'||k==='suw',fName=(z,k)=>`${z}-inch${k==='uw'?' ultrawide':k==='suw'?' super ultrawide':''}, ${FR[k][2]}`;
function advise(o){
  const g=o.use==='game',key=g?o.game:o.use,M=FM[key],con=FC[o.dev]||null,sm=o.dev==='sm',W=[],L=[],px=k=>FR[k][0]*FR[k][1];let bad='',head='',soft='';
  const lo=g&&!con&&key!=='fight'&&+o.fps||0,hi=lo?{30:60,60:100,100:144,144:240,240:360}[lo]:0,cur=g&&!con&&FR[o.cur]?o.cur:'',fast=['shoot','action','fight'].includes(key);
  let size=+o.size||0,res=FR[o.res]?o.res:'',hz=+o.hz||0;const pS=!!size,pR=!!res,pH=!!hz;
  /* resolution */
  if(!res){
    if(size===34||size===45)res='uw';else if(size===49)res='suw';else if(size===42)res='uhd';
    else if(con){const can=k=>!!con.m[k];
      if(size===24)res=con.d==='fhd'||!can('qhd')||fast?'fhd':'qhd';
      else if(size===27)res=!can('qhd')?con.d:con.d==='uhd'&&(!fast||con.r<=60)?'uhd':'qhd';
      else if(size===32)res=con.d==='qhd'?'qhd':'uhd';
      else res=fast&&can('qhd')&&con.r>60?'qhd':con.d}
    else if(!g)res=size===24?(key==='work'?'fhd':'qhd'):size===27||!size?(key==='work'?'qhd':'uhd'):'uhd';
    else if(size===24)res=cur&&cur!=='fhd'&&!fast?'qhd':'fhd';
    else if(size===27)res=cur==='uhd'||cur==='k5'?'uhd':'qhd';
    else if(size===32)res=cur==='uhd'||cur==='k5'||key==='story'&&cur!=='fhd'&&(!lo||lo>=100)?'uhd':'qhd';
    else if(key==='sim')res=cur==='fhd'&&lo&&lo<100?'fhd':cur==='uhd'||cur==='suw'?cur:'uw';
    else if(cur==='fhd')res=['shoot','fight','cas'].includes(key)||lo&&lo<100?'fhd':'qhd';
    else if(cur==='qhd')res=key==='story'&&lo>=144?'uhd':'qhd';
    else if(cur)res=cur==='k5'?'uhd':cur;
    else res=key==='fight'||key==='shoot'&&lo&&lo<144?'fhd':'qhd';
  }
  const[w,h,rn]=FR[res];if(!size)size={fhd:24,qhd:27,uhd:key==='photo'||fast?27:32,uw:34,suw:49,k5:27}[res];
  /* what a console really sends when it can't match the screen */
  const sent=!con||con.m[res]?res:res==='k5'&&con.m.uhd?'uhd':wide(res)&&con.m.qhd?'qhd':res==='qhd'||!con.m.uhd||wide(res)?'fhd':'uhd',sn=FR[sent][2],cap=con?con.m[sent]:0;
  /* refresh rate */
  const grow=cur&&lo?px(res)/px(cur):1,eHi=hi/(grow>1?grow**.7:1);
  let rec=con?con.r:M.h;
  if(!con){if(lo){const t=eHi<=75?100:eHi<=125?144:eHi<=190?180:eHi<=250?240:360;rec=Math.min(lo<100?M.h:M.hi,Math.max(M.lo,t))}
    if(res==='k5'||res==='uhd'&&key==='work')rec=60;if(res==='uhd'||wide(res))rec=Math.min(rec,240);if(sm)rec=Math.min(rec,res==='uhd'?120:240)}
  if(!hz)hz=rec;
  const used=con?Math.min(hz,cap):hz;
  /* 1 size and resolution */
  const ppi=Math.round(Math.hypot(w,h)/size),z=(FZ[size]||{})[res],who=pS&&pR?'You picked':pS?'You picked the size':pR?'You picked the resolution':'Our pick';
  const okp=z&&z[0]==='g'||z&&key==='photo'&&res==='uhd'&&size===27;
  L.push([who,'Size and resolution',`${size} inches, ${rn}${rn.includes('×')?'':` (${w} × ${h})`}`,con&&wide(res)?'Not a good match. Your console can\'t fill this shape.':(z&&z[0]==='b'?'Not a good match. ':okp?'A good match. ':'')+(ppi<76?'Too few pixels for a screen this big, so it looks blurry up close.':ppi<88?'You may notice soft edges on text.'+(wide(res)?' 34 inches is sharper.':''):ppi<115?'Sharp, and text is an easy size to read.':z&&z[0]==='b'?'You would pay for pixels you can\'t see.':ppi<190?`Very sharp.${con?'':' If text looks small, make it bigger in your settings.'}`:`Super sharp for text and photos.${g?' Hard to run in games.':''}`)+(con?' This is for a desk. On a couch, get 42 inches or a TV.':o.dev==='lap'&&size===27&&res==='qhd'?' On a Mac, text looks cleaner at 4K.':''),pS||pR?'k':'']);
  /* 2 refresh rate */
  L.push([pH?'You picked':'Our pick','Refresh rate, how smooth it looks',`${hz} Hz or more`,con?(con.r<=60?`${con.n} games almost all run at 60 frames or less, so more Hz won't show in them.`:cap===60?`${con.n} sends 4K at 60 Hz. For 120 fps games set it to 1440p, so 120 Hz is still worth having.`:hz<con.r?`${con.n} can use up to 120 Hz.`:`${con.n} stops at 120 Hz. A faster monitor is fine too.`):
    pH&&hz<=75?(g?'Fine for slow games. Most games feel smoother from about 120 Hz up.':'Enough for this use.'):lo&&hz*1.3<eHi?'Your PC can make more frames than this screen will show.':lo&&pH&&hz>Math.max(eHi*1.6,rec)?'Well above the frames you get, so you would pay for speed you can\'t use yet.':lo&&eHi*1.25<hz?`Most games won't reach ${hz} on your PC yet, but the extra room smooths out dips.`:lo===240&&!pH?'Worth it if you get 300 fps or more. If not, 240 Hz is enough.':lo?grow>1.05?`This fits what you can expect at ${rn}.`:`This fits the frames you get${cur?'':' now. A higher resolution lowers them'}.`:hz===60&&key==='work'?'Fine for text and video. More is a bonus.':pH?'Smoother than 60 Hz, in games and on the desktop.':M.w,pH?'k':'']);
  /* 3 panel */
  const s24=(size===24||res==='fhd')&&/OLED/.test(M.p),uf=wide(res)&&fast,sun=o.room==='b',so=sun&&!s24&&/OLED/.test(M.p),pan=s24?M.s:so?key==='photo'?'IPS':key==='video'?'IPS or mini LED':fast||key==='fight'?'Fast IPS or mini LED':'Mini LED, or bright VA or IPS':uf?'OLED':M.p;
  L.push(['Look for','Panel type',pan,(s24?(fast?'Fast IPS keeps movement clear.':g?'VA has the deeper blacks, IPS the better side view.':'IPS keeps colours the same from any angle.')+' OLED starts at about 27 inches and 1440p.':so?(key==='photo'?'IPS gets':'These get')+' bright enough for daylight. Many OLEDs stop near 250 nits on a white page, so only get one listed at 300 or more.':uf?'OLED has the clearest movement. Cheaper ultrawides are mostly VA, where dark things can smear.':M.y),'m f','fPh']);
  L.push([sun?'Must have':'Look for','Brightness',sun?'350 nits (cd/m²) or more':o.room==='d'?'250 nits (cd/m²) is plenty':'300 nits (cd/m²) or more',sun?`Below 300, text is hard to read by a window. Use the normal (SDR) number, not the HDR peak, which is only for small spots.${key==='photo'||key==='video'?' Colours are easier to judge in softer light.':' A matt screen cuts reflections.'}`:o.room==='d'?'Check that it can also go low, because a bright screen in the dark tires your eyes.':'A safe number for most rooms. Many OLEDs reach about 250, which is fine away from a window. Use the normal (SDR) number, not the HDR peak.',sun?'m':'']);
  /* 4 port and cable */
  let port,pw,cable,short;const hd=g&&['all','action','story','sim'].includes(key)&&!(con&&con.x)&&size!==24;
  if(con){
    const old=con.r<=60;
    if(sent==='uhd'&&used>60){port='HDMI 2.1 with 4K at 120 Hz';short='HDMI 2.1';pw='Look for "4K 120 Hz" next to HDMI on the spec page. If it lists Gbps, 32 or more keeps the full colour.';cable='c'}
    else if(con.v==='ps'){port=short='HDMI 2.1';pw='The picture fits older HDMI too, but VRR on this console needs 2.1.';cable='c'}
    else if(used>60||sent==='uhd'){port=short='HDMI 2.0 or newer';pw=`Check that ${cap===60&&!old?'4K at 60 Hz and 1440p at 120 Hz are':sn+' at '+used+' Hz is'} listed for HDMI, not only for DisplayPort.`;cable='c'}
    else{port='Any HDMI port';short='HDMI';pw=`Every HDMI version can carry this.${hd?' HDR needs 2.0 or newer.':''}`;cable='c'}
  }else{
    const D=fNeed('dp',sm?fPort('d14').g:1e9,w,h,hz,hd),H=fNeed('hdmi',sm?fPort('h20').g:1e9,w,h,hz),A=[D,H].filter(Boolean),say=x=>pn(x[0])+(x[1]===2?' with DSC':'');
    if(A.length){const q=(D||H)[0];port=A.map(x=>o.dev==='lap'&&x===D?`USB-C (${say(x)})`:say(x)).join(', or ');short=o.dev==='lap'?'USB-C or HDMI':pn(q).replace(/ \(.*/,'')+(['h21','d22'].includes(q.id)?'':' or newer');
      pw=(sm?'The Steam Machine has DisplayPort 1.4 and HDMI 2.0. DisplayPort is the faster one. ':o.dev==='lap'?'Check which plugs your laptop has. Not every USB-C plug can send a picture, so look up your model. ':'Check that your PC and the monitor both have this or newer. ')+(A.some(x=>x[1]===2)?A.every(x=>x[1]===2)?'The monitor must also support DSC, its spec page will say so. ':`If you use ${D&&D[1]===2?'DisplayPort':'HDMI'}, the monitor must support DSC. `:'')+(g&&o.dev!=='lap'&&H&&H[0].id==='h20'?'For VRR, DisplayPort is the safer choice. ':'')+(A.every(x=>x[2]===8)?'HDR won\'t fit at this speed. ':'');
      cable='b'}
    else{const m=(b,P)=>Math.max(...P.map(p=>Math.max(top(w,h,b,p.g),p.d?top(w,h,8/3,p.g):0))),P=sm?[fPort('d14'),fPort('h20')]:[fPort('d22'),fPort('h21')];
      bad=`${sm?'The Steam Machine stops':'Even the newest ports stop'} at about ${m(8,P)} Hz at ${rn}. Pick a lower refresh rate or resolution.`;port='No port is fast enough';short='';pw=bad;cable=''}
  }
  L.push([short?'Must have':'Problem','Port and cable',port,pw.trim()+(cable?` Use the cable from the ${cable==='c'?'console\'s':'monitor\'s'} box.`:''),short?'m':'x']);
  /* 5 and 6 depend on the use */
  if(g){
    const v=con?con.v:'any',xs=con&&con.v==='xb'&&sent!=='uhd';
    if(v===0)L.push(['Skip','VRR, stops tearing',`Not used by ${con.n}`,'Don\'t pay extra for it.','n']);
    else{const must=v==='n2'?0:con?con.r>60:o.st==='n';L.push([must?'Must have':'Good to have','VRR, stops tearing',{ps:'HDMI 2.1 VRR',xb:'FreeSync or HDMI VRR',n2:'HDMI VRR',any:'FreeSync, G-Sync Compatible or Adaptive-Sync'}[v],{ps:'FreeSync alone is not enough for the PS5.',xb:'Check that it works over HDMI, not only over DisplayPort.',n2:'Switch 2 got this on TVs and monitors in September 2026, but each game has to add it and few have so far.',any:o.st==='n'?'Your fps jumps around, so this helps you most. Look for a range that starts at 48 Hz or lower.':'Keeps the picture whole and smooth when your fps jumps.'}[v],must?'m':''])}
    if(hd)L.push(['Good to have','HDR, brighter highlights','Only worth it on OLED or mini LED','Don\'t pay extra for a "DisplayHDR 400" badge on a normal screen, it changes very little.'+(xs?' Xbox normally sends HDR only in 4K mode, so check that the monitor accepts a 4K signal.':''),'f']);
  }else if(key==='work'){
    L.push(['Look for','Comfort','A stand that moves up and down','Or screw holes on the back (VESA) for a monitor arm. The top edge should sit about level with your eyes.','m']);
    if(o.dev==='lap')L.push(['Good to have','One cable','USB-C with charging','Picture, power and USB through one plug. Check that the watts match your laptop\'s charger.','f']);
  }else{
    L.push(['Must have','Colour range',key==='photo'?'100% sRGB, plus 95% Adobe RGB if you print':'100% Rec. 709, plus 95% DCI-P3 for HDR or cinema',key==='photo'?'sRGB is all the web and phones need. Adobe RGB adds colours that good photo printers can show.':'Rec. 709 has the same colours as sRGB, and is enough for YouTube and normal TV.','m']);
    L.push(['Must have','Colour accuracy','Set up in the factory, Delta E under 2','Delta E is how far off the colours are, so lower is better. It drifts with age, so check it now and then with a colour meter.','m f']);
  }
  /* worth knowing first */
  if(con&&wide(res)){head=`Skip ultrawide for ${con.n}`;bad='Consoles can\'t fill it, so you get black bars or a stretched picture. Get 27, 32 or 42 inches.'}
  else if(z&&z[0]==='b'){head=`Skip ${size}-inch ${rn}`;bad=res==='uhd'?'It\'s a waste of money: you pay more for pixels you can\'t see. Get 1440p, or go to 27 or 32 inches for 4K.':`Too big for ${rn}, so it looks blurry up close. Get ${size===42?'4K':'1440p or 4K'}, or ${res==='fhd'?'24 inches for 1080p':'27 inches for 1440p'}.`}
  else if(!z){const best=Object.keys(FZ[size]).map(k=>FR[k][2]);soft=`${size}-inch monitors at ${rn} are very hard to find. At ${size} inches look for ${best.filter((x,i)=>FZ[size][Object.keys(FZ[size])[i]][0]!=='b').join(' or ')}.`}
  else if(size===27&&res==='fhd'&&!(con&&!con.m.qhd))soft='1080p is a bit soft at 27 inches. Get 1440p, or 24 inches for 1080p.';
  if(con&&!con.m[res]&&!wide(res))W.push(`${con.n} can't send ${rn}. It sends ${sn} and the monitor stretches it${sent==='fhd'?res==='uhd'?'. That works fine, but it won\'t look like real 4K':', which looks a bit soft':''}.${res==='qhd'&&con.m.uhd?' A 4K monitor fits it better.':''}`);
  if(con&&pH&&hz>Math.max(used,con.r))W.push(`${con.n} stops at ${Math.max(used,con.r)} Hz, so ${hz} Hz won't look smoother with it.`);
  if(con&&pH&&hz<con.r)W.push(`${con.n} has 120 fps games, and a ${hz} Hz monitor can't show them. Pick 120 Hz if you can.`);
  if(cur&&lo&&grow>1.05){const f=n=>Math.round(n/grow);W.push(`${rn} is harder to run than ${FR[cur][2]}. Your ${lo===30?'under 60':lo===240?'240 or more':lo+' to '+(hi-1)} fps could drop to ${lo===30?'under '+f(60):lo===240?'about '+f(240)+' or more':'about '+f(lo)+' to '+f(hi)} in heavy games.`)}
  if(g&&!con&&pH&&lo>=100&&hz<=75)W.push(`A ${hz} Hz monitor shows only ${hz} of your ${lo}${lo===240?'':' or more'} fps.`);
  if(!g&&pH&&hz>144&&!bad)W.push(`You don't need ${hz} Hz for this. Spend it on ${key==='work'?'size and sharpness':'colour'}.`);
  if(!con&&pH&&!bad&&(res==='uhd'&&hz>240||wide(res)&&hz>240||res==='k5'&&hz>75))W.push(`${rn} at ${hz} Hz is rare. Check that it isn't only for a lower resolution, which is called dual-mode.`);
  /* steps */
  const list=con&&cap===60&&con.r>60?'4K at 60 Hz and 1440p at 120 Hz':`${sn} at ${used} Hz`,D=[
    ...(con?[]:sm?['Use the DisplayPort at the back if the monitor has one.']:o.dev==='lap'?['Search for your exact model and "external display". It lists the highest resolution and Hz it can send.']:[`Look up your PC's DisplayPort version on its spec page. The plug looks the same on all of them.${short?` You need ${short}.`:''}`]),
    `On the monitor's spec page, find the ${con?'HDMI line':'port you will use'}. It should list ${list}.`,
    con?(con.v==='ps'?'After you connect it, open Settings, Screen and Video, Video Output. For 1440p, run Test 1440p Output there.':con.v==='xb'?'After you connect it, open TV & display options, pick the resolution and Hz, then turn on variable refresh rate under Video modes.':`After you connect it, check the resolution in the ${con.n}'s settings.`):'After you connect it, set the full speed. Windows: Settings, System, Display, Advanced display. Mac: System Settings, Displays.'
      +(o.dev==='pc'?' Plug into the graphics card, not the motherboard.':''),
    ...(g?['Turn on the monitor\'s game mode, so it reacts faster.']:[]),'Test it in the first few days, while you can still return it.'];
  const col=L.find(x=>x[1]==='Colour range'),vr=L.find(x=>x[1][0]==='V'),S=[['Panel',pan],...(sun?[['Brightness','350 nits or more']]:[]),['Port',short||'none fast enough'],...(col?[['Colour',key==='photo'?'100% sRGB, Adobe RGB for print':'100% Rec. 709']]:vr&&vr[4]!=='n'&&!(con&&con.v==='n2')?[['VRR (stops tearing)',vr[2]==='HDMI 2.1 VRR'?'HDMI VRR':'yes']]:[])];
  return{size,res,hz,used,key,L,W,D,S,bad,soft,short,port,t:M.t.map((x,i)=>{const n=['OLED','mini LED','VA','IPS','Fast IPS','TN'][i];return s24?i?M.s.split(' or ').includes(n)?'best':x==='best'?'good':x:'ok':!sun?x:i?new RegExp('(^|, |or )(bright )?'+n+'($|,| or)','i').test(pan)&&(i===1||so&&pan!=='Mini LED, or bright VA or IPS')?'best':x==='best'&&so?'good':x:'ok'}),dev:con?con.n:sm?'Steam Machine':o.dev==='lap'?'laptop or Mac':'PC',head:head||`${fName(size,res)}, ${hz} Hz or more`,full:`${fName(size,res)}, ${hz} Hz or more`,
    tip:`Ignore "1 ms" and huge contrast numbers on the box. Every maker measures them its own way.${con||sm?' Console sound goes to the monitor, so look for speakers or a headphone jack.':''}`};
}
const FI={dev:'fDev',room:'fRoom',cur:'fCur',fps:'fFps',st:'fSt',size:'bSize',res:'bRes',hz:'bHz'};
/* keep "144 Hz", "HDMI 2.1", "5120 × 1440" and "G-Sync" on one line */
const nb=s=>String(s).replace(/ × /g,'\u00a0×\u00a0').replace(/(\d) (Hz|Gbps|fps|inches)\b/g,'$1\u00a0$2').replace(/(HDMI|DisplayPort) (\d)/g,'$1\u00a0$2').replace(/(G|Adaptive|DCI)-(Sync|P3)/g,'$1-\u2060$2');
let fu='game',fg='all',fText='',fKeep='';
$('fUse').innerHTML=FU.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');$('fGame').innerHTML=FG.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');
const fLoad=()=>{fKeep='';const a=obj(load('moncheck.find',{}));if(FU.some(x=>x[0]===a.use))fu=a.use;if(FG.some(x=>x[0]===a.game))fg=a.game;
 for(const k in FI)if(typeof a[k]==='string'){const e=$(FI[k]),z=e.value;e.value=a[k];if(e.selectedIndex<0)e.value=z}};fLoad();
addEventListener('storage',e=>{if(e.key==='moncheck.find'){fLoad();find(0)}});
function find(keep){
  const g=fu==='game',d=$('fDev');
  /* consoles are for games, so other uses only offer computers, and the console comes back with Gaming */
  if(!g&&d.selectedIndex>1){fKeep=d.value;d.value='pc'}else if(g&&fKeep){if(d.value==='pc')d.value=fKeep;fKeep=''}
  for(const x of[...d.querySelectorAll('optgroup')].slice(1))x.hidden=x.disabled=!g;
  const o={use:fu,game:fg};for(const k in FI)o[k]=$(FI[k]).value;if(keep!==0)save('moncheck.find',{...o,dev:fKeep||o.dev});
  const pc=g&&!FC[o.dev];$('fMore').hidden=!g;for(const i of['fCurL','fFpsL','fStL'])$(i).hidden=!pc;if(!pc)o.cur=o.fps=o.st='';
  for(const[i,v]of[['fUse',fu],['fGame',fg]])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset.k===v);
  const a=advise(o);
  $('fTop').classList.toggle('no',!!(a.bad||a.soft));$('fK').textContent=a.bad?a.short?'Not a good match':'Too fast for the port':a.soft?'Could be better':'Look for these features';$('fHead').textContent=nb(a.head);
  $('fSub').innerHTML=a.bad||a.soft?`<li>${esc(nb(a.bad||a.soft))}</li>`:a.S.map(x=>`<li>${x[0]}: <b>${esc(nb(x[1]))}</b></li>`).join('');
  $('fWarn').innerHTML=a.W.map(x=>`<li>${esc(nb(x))}</li>`).join('');$('fTip').textContent=a.tip;
  $('fList').innerHTML=a.L.map(x=>`<li class="${x[4]}"><span>${esc(x[1])}</span><em>${esc(x[0])}</em><b>${esc(nb(x[2]))}</b><p>${esc(nb(x[3]))}</p>${x[5]?`<button class="lnk" data-go="${x[5]}">Compare the pros and cons of each</button>`:''}</li>`).join('');
  $('fDo').innerHTML=a.D.map(x=>`<li>${esc(nb(x))}</li>`).join('');
  $('fTab').innerHTML='<thead><tr><th scope="col">Size</th><th scope="col">1080p</th><th scope="col">1440p</th><th scope="col">4K</th></tr></thead><tbody>'+[24,27,32,42].map(z=>`<tr><th scope="row">${z} inches</th>${['fhd','qhd','uhd'].map(k=>[k,fu==='photo'&&z===27&&k==='uhd'?['g','Good fit']:FZ[z][k]]).map(([k,v])=>`<td class="z${v[0]}${z===a.size&&k===a.res?' zme':''}">${v[1]}${z===a.size&&k===a.res?'<span class="vh">, your list</span>':''}</td>`).join('')}</tr>`).join('')+'</tbody>';
  const T={best:'Best pick',good:'Good',ok:'OK',skip:'Skip'};$('fPh').textContent=`The labels are for ${g?FG.find(x=>x[0]===fg)[1].toLowerCase().replace('rpg','RPG').replace('mmo','MMO').replace('casual','casual games').replace('a bit of everything','a mix of games'):FU.find(x=>x[0]===fu)[1].toLowerCase()}. You decide.`;
  [...$('fPan').children].forEach((d,i)=>{d.className='t'+a.t[i].slice(0,2);d.querySelector('em').textContent=T[a.t[i]]});
  const[w,h,n]=FR[a.res],q=w/h,H=a.size/Math.hypot(q,1),c=Math.min(5.2,104/H);$('fPic').innerHTML=`<i data-s="width:${Math.round(H*q*c)}px;height:${Math.round(H*c)}px">${a.size}″</i>`;paintCss($('fPic'));
  fText=[(a.bad?'Not a good match: ':'What to look for: ')+a.full,'For: '+(g?FG.find(x=>x[0]===fg)[1]+', ':FU.find(x=>x[0]===fu)[1]+', ')+a.dev,'',...a.L.map(x=>`- ${x[1]}: ${x[2]} (${x[0].toLowerCase()})`),...(a.bad||a.soft||a.W.length?['','Worth knowing:',...[a.bad,a.soft,...a.W].filter(Boolean).map(x=>'- '+x)]:[])].join('\n');$('fText').hidden=true;$('fCopy').textContent='Copy this list';
}
const fHold=t=>{const y=t.getBoundingClientRect().top;find();const d=t.getBoundingClientRect().top-y;if(Math.abs(d)>1)scrollBy({top:d,behavior:'instant'});fTell()};
const fTell=()=>{$('say').textContent=$('fK').textContent+': '+$('fHead').textContent+'. '+$('fSub').innerText.replace(/\n+/g,', ').replace(/\u2060/g,'').replace(/[^.]$/,'$&.')+($('fWarn').children.length?` ${$('fWarn').children.length} to read first in your list.`:'')};
$('fUse').onclick=e=>{const b=e.target.closest('button');if(b){fu=b.dataset.k;fHold(b)}};$('fGame').onclick=e=>{const b=e.target.closest('button');if(b){fg=b.dataset.k;fHold(b)}};
for(const k in FI)$(FI[k]).onchange=()=>{if(k==='dev')fKeep='';fHold($(FI[k]))};
$('fClr').onclick=()=>{for(const k in FI)$(FI[k]).selectedIndex=0;fu='game';fg='all';fKeep='';fHold($('fClr'));$('say').textContent='Answers cleared'};
let fT=0;$('fCopy').onclick=async()=>{clearTimeout(fT);try{await navigator.clipboard.writeText(fText);$('fCopy').textContent='Copied';$('say').textContent='List copied'}catch{$('fText').hidden=false;$('fText').value=fText;$('fText').select();$('say').textContent=$('fCopy').textContent='Copy the text below'}fT=setTimeout(()=>$('fCopy').textContent='Copy this list',4000)};
const fW=matchMedia('(min-width:700px)'),fO=()=>{for(const d of $('fPan').children)d.open=fW.matches};fW.onchange=fO;fO();
$('fList').onclick=e=>{const b=e.target.closest('[data-go]');if(b){const t=$(b.dataset.go);t.tabIndex=-1;scrollTo(0,t.getBoundingClientRect().top+scrollY-24);t.focus({preventScroll:true})}};
$('fTest').onclick=()=>{goTo('tests');scrollTo(0,0)};$('gfind').onclick=()=>{goTo('find');scrollTo(0,0)};
find(0);

$('con').value=load('moncheck.con','');if($('con').selectedIndex<0)$('con').value='';
$('bit').value=load('moncheck.bit',screen.colorDepth>=30?'10':'8');if($('bit').selectedIndex<0)$('bit').value='8';
$('cHz').innerHTML='<option value="0">Same as the check above</option>'+RATES.map(r=>`<option value="${r}">${r} Hz</option>`).join('');
function ports(){
  let[w,h]=res();if(h>w)[w,h]=[h,w];const b=+$('bit').value,D0=!+$('cHz').value&&RATES[P.rate]?dual():null,N0=D0&&[w,h,Math.max(goal(),hz?near(hz):0)],W0=D0&&[...D0,RATES[P.rate]],D=D0&&gbit(...W0,b)>=gbit(...N0,b)?D0:null;let f=+$('cHz').value||RATES[P.rate]||(hz?near(hz):60);if(D)[w,h]=D;else if(D0)f=N0[2];
  const q=gbit(w,h,f,b),c=$('con').value,fits=p=>{if(!D0)return fit(p,w,h,f,b);const a=[N0,W0].map(m=>m[2]?fit(p,...m,b):1);return a.includes(0)?0:Math.max(...a)};
  $('need').textContent=`${(D||res()).join(' × ')} at ${f} Hz in ${b}-bit needs about ${q.toFixed(1)} Gbit/s of cable speed.${D0?' That is the harder of its two modes.':''}${f>500?' Above 500 Hz this is an estimate.':''}`;
  const one=PORTS.find(p=>p.id===c),low=KIND[c]&&PORTS.find(p=>p.k===c&&fits(p));
  $('you').textContent=one?(fits(one)?`${one.n} can carry that${fits(one)===2?' using DSC':''}. Its limit at this resolution is ${stops(one,w,h,b)}. ${one.s}`:one.b8&&b>8?`${one.n} only carries 8-bit colour.`:`${one.n} is too slow for that in full colour. It stops at ${stops(one,w,h,b)} at this resolution.`):low?`This mode needs at least ${low.n}${fits(low)===2?' with DSC compression':''}. Your port may be newer, but this can't tell.`:LINK[c]?(c==='lap'?'This is a built-in screen, so there is no cable to check.':'VGA is analogue, so these figures do not apply to it.'):c?`No ${KIND[c]} version carries that in full.`:'Choose your port under "Connected with" above, or use the Windows step below to look it up.';
  $('fCon').textContent=one?one.n:low?`${KIND[c]}, this mode needs ${low.n.replace(/^\D+/,'')} or newer`:KIND[c]||portTxt||'Not known';
  const M=Math.log(100),pc=g=>Math.max(3,Math.min(100,Math.log(g+1)/M*100));
    $('ports').innerHTML=PORTS.map(p=>{const s=fits(p);return`<div class="port${s?'':' no'}${p.id===c||p.k===c?' me':''}"><b>${p.n}</b><span>${s===1?'Fits':s===2?'Fits with DSC':'Too slow'}</span><div class="bar"><i data-s="width:${pc(p.g)}%"></i><u data-s="left:calc(${pc(q)}% - 2px)"></u></div><small>${p.b8&&b>8?'8-bit only.':`Up to ${stops(p,w,h,b)} at your resolution.`} ${p.s}</small></div>`}).join('');paintCss($('ports'));
}
for(const i of['con','bit','cHz'])$(i).onchange=()=>{if(i==='con'){portTxt=LINK[$('con').value]||'';save('moncheck.port',portTxt)}if(i!=='cHz')save('moncheck.'+i,$(i).value);ports();checks()};
$('cmd').textContent=`Get-CimInstance -Namespace root/wmi -ClassName WmiMonitorID | ForEach-Object {
  $id = $_.InstanceName
  $name = -join ($_.UserFriendlyName | Where-Object { $_ } | ForEach-Object { [char]$_ })
  $port = Get-CimInstance -Namespace root/wmi -ClassName WmiMonitorConnectionParams | Where-Object InstanceName -eq $id
  $size = Get-CimInstance -Namespace root/wmi -ClassName WmiMonitorBasicDisplayParams | Where-Object InstanceName -eq $id
  "MONITOR|$name|$($port.VideoOutputTechnology)|$($size.MaxHorizontalImageSize)|$($size.MaxVerticalImageSize)"
}`;
$('cc').onclick=async()=>{try{await navigator.clipboard.writeText($('cmd').textContent+'\n');$('cc').textContent='Copied';setTimeout(()=>$('cc').textContent='Copy command',1600)}catch{const r=document.createRange();r.selectNodeContents($('cmd'));getSelection().removeAllRanges();getSelection().addRange(r);$('cc').textContent='Selected, press Ctrl+C'}};
const CODE={0:['VGA',''],4:['DVI','dvi'],5:['HDMI','hdmi'],6:['Internal laptop link',''],10:['DisplayPort or USB-C','dp'],11:['Internal laptop link',''],15:['Wireless (Miracast)',''],16:['USB display adapter',''],17:['Virtual display',''],18:['DisplayPort over USB4','dp'],2147483648:['Internal laptop link','']};
let mons=[];
function use(m){
  const other=m.name!==name;name=m.name;save('moncheck.name',name);if(!m.inch&&other){$('inch').value='';save('moncheck.inch','')}portTxt=m.port[1]?'':m.port[0];save('moncheck.port',portTxt);if(m.inch&&Math.abs(inches()-m.inch)>.7){$('inch').value=m.inch;save('moncheck.inch',String(m.inch))}
  $('con').value=m.port[1]||(/laptop/.test(m.port[0])?'lap':m.port[0]==='VGA'?'vga':'');save('moncheck.con',$('con').value);facts();ports();report();checks();
  $('pm').textContent=`${m.name||'Monitor'}: ${m.port[0]}${m.inch?`, about ${m.inch} inches`:', but Windows gave no size, so enter it above'}.${m.inch?' Filled in above.':''}${m.port[1]==='hdmi'||m.port[1]==='dp'?' Windows gives the port type but not its version.':m.port[1]==='dvi'?' Windows does not say if it is single or dual link. This assumes dual.':''}`;
}
$('paste').oninput=()=>{
  mons=[...$('paste').value.matchAll(/MONITOR\|([^|\n]*)\|(-?\d*)\|(\d*)\|(\d*)/g)].map(([,n,c,w,h])=>({name:n.trim().slice(0,40),port:CODE[c<0?+c+4294967296:c]||['Unknown port',''],inch:(d=>d>=3&&d<=120?d:0)(Math.round(Math.hypot(w,h)/2.54*10)/10)}));
  $('found').innerHTML=mons.length>1?mons.map((m,i)=>`<button data-i="${i}">${esc(m.name||'Monitor '+(i+1))}</button>`).join(''):'';
  $('pm').textContent=mons.length>1?'Pick the monitor this page is on.':mons.length||!$('paste').value.trim()?'':'No monitor lines found. Each one should start with MONITOR.';if(mons.length===1)use(mons[0]);
};
$('found').onclick=e=>{const m=mons[e.target.dataset.i];if(m)use(m)};

/* ---------- fullscreen stage ---------- */
let hideT=0,was=false,back=null,sx=0,sy=0,marking=false,auto=0,touch=false;
const st=$('stage');
/* big = every control; otherwise a slim bar. Each step hands over to the next, so the picture is never covered for long. */
let moved=false;
function wake(ms=2200,big){
  if(big!==undefined){st.classList.toggle('slim',!big);if(!big)st.classList.remove('all')}else if(st.classList.contains('quiet'))st.classList.add('slim');
  st.classList.remove('quiet');clearTimeout(hideT);
  hideT=setTimeout(()=>{const f=document.activeElement;if((moved&&!touch&&$('hud').matches(':hover'))||(f?.matches(':focus-visible')&&$('hud').contains(f)))wake(1500);
    else if(hold)wake(60000,true);else if(marking)wake(60000);else if(!st.classList.contains('slim'))wake(2600,false);else if(open&&stay())wake(60000);else st.classList.add('quiet')},ms)}
const stay=()=>V().opts||cur.tool||/^(hz|shd)$/.test(cur.id);
function hush(){clearTimeout(hideT);document.activeElement?.blur();st.focus({preventScroll:true});st.classList.add('quiet')}
function param(){const p=PA(),rt=p&&p.key==='rate';$('spd').hidden=!rt;if(rt)both();$('par').hidden=!p||rt;if(p){const t=p.f(P[p.key]);if($('pV').textContent!==t)$('pV').textContent=t;const sp=p.key==='speed'&&hz0>20,lo=sp&&Math.round(P.speed/hz0)<=(V().draw===lanes?2:1),hi=sp&&(P.cap||P.speed>=Math.min(3840,2*full.w)-1);$('pM').setAttribute('aria-disabled',!!lo);$('pA').setAttribute('aria-disabled',!!hi)}}
function adj(d){const p=PA();if(!p||!$('ask').hidden||p.key==='rate'&&dual())return;
  if(p.key==='speed'&&hz0>20){if(d>0&&P.cap)return wake();const two=V().draw===lanes,s1=Math.max(1,Math.round(120/hz0)),m=Math.round((two?P.now:P.speed)/hz0)+d*(two?2*Math.ceil(s1/2):s1);P.speed=Math.min(3840,2*full.w,Math.max(two?2:1,m)*hz0);dirty=true;param();wake();return}
  if(p.key==='blr'){if(d<0&&!P.bx&&P.blr<=5){P.bx=1;P.blr*=2}else if(d>0&&P.bx&&P.blr>=12){P.bx=0;P.blr=Math.round(P.blr/2)}P.now=meltV()}
  P[p.key]=Math.min(p.key==='speed'?Math.min(p.max,Math.floor(2*full.w/120)*120):p.max,Math.max(p.min,+(P[p.key]+d*p.step).toFixed(2)));if(p.key==='rate'){if(P.rate===(d>0?0:-1)&&hz&&d>0)P.rate=Math.max(0,RATES.indexOf(near(hz)));save('moncheck.want',RATES[P.rate]||0);$('rated').value=P.rate;ports()}if(p.say){run.say={...run.say,[p.say]:p.key==='blr'?+(P.blr/P.now*1000).toFixed(1):P[p.key]};if(p.key==='blr'){run.say.mh=near(hz0)||60;run.say.ml=P.blr<=p.min&&!!P.bx;run.say.me=+(1000/P.now).toFixed(1)}run.gs[p.say]=1}dirty=true;param();wake()}
const odName=()=>{$('oN').textContent=P.od<5?OD[P.od]+':':'All five done.';$('opt').querySelectorAll('button').forEach(b=>b.hidden=b.dataset.o==='undo'?!P.od:P.od>4)};
$('opt').onclick=e=>{const o=e.target.dataset.o,n=performance.now();if(!o||hold||n-(P.ot||0)<350)return;P.ot=n;if(o==='undo'&&P.od){P.od--;delete run.od[P.od];if(P.od)run.say.od=odBest(run.od);else delete run.say.od;$('hL').textContent='Undone. Judge that setting again.';odName();return}if(!o||P.od>4)return;run.od[P.od]=o;P.od++;const b=odBest(run.od);run.say={...run.say,od:b};$('hL').textContent=`Best so far: ${OD[b].toLowerCase()}. ${o==='halo'?'An opposite edge means it is pushed too far, so you can stop here.':P.od<5?'Now raise overdrive one step on the monitor and judge again.':''}`;odName()};
let kx=.5,ky=.5;
const cross=()=>{$('xh').hidden=false;$('xh').style.left=kx*100+'%';$('xh').style.top=ky*100+'%';st.classList.toggle('up',ky>.55)};
let placeT=0;const drop=i=>{const m=marks()[i];if(m)edit(r=>{const j=r.marks.findIndex(q=>q.x===m.x&&q.y===m.y);if(j>=0)r.marks.splice(j,1)})};
/* undo and redo for spots: every step lists what it added and removed, kept per test while the test is open */
const steps1=()=>{const h=run.h=run.h||{};return h[cur.id]=h[cur.id]||{u:[],d:[]}},mine=()=>marks().filter(m=>m.t===cur.id);
const same1=(a,b)=>a.x===b.x&&a.y===b.y&&a.t===b.t;
function spots(add,del){edit(r=>{r.marks=r.marks.filter(m=>!del.some(d=>same1(d,m))&&!add.some(d=>same1(d,m)));
  /* a spot that comes back goes to its old place in the list, so the numbers stay the same */
  for(const{i,...m}of[...add].sort((a,b)=>(a.i??1e3)-(b.i??1e3)))r.marks.splice(i??r.marks.length,0,m)});rings()}
const at1=l=>{const a=marks();return l.map(m=>({...m,i:a.findIndex(q=>same1(q,m))}))};
const full40=n=>{if(marks().length+n<=40)return false;$('live').textContent=$('hL').textContent=tw('40 spots is the limit. Click a ring to remove one.');wake(60000);return true};
const markText=()=>noHover?'Tap to mark. Tap a ring to remove it.':'Click a spot to mark it. Click a ring to remove it.';
function did(add,del){const h=steps1();h.u.push([add,del]);h.d=[];undoUI()}
function undoUI(){for(const i of['mC','bU','bR','bC'])$(i).hidden=!marking;if(!marking)return;if(marks().length<40)$('hL').textContent=markText();const h=steps1(),n=mine().length;$('mC').textContent=n+(n===1?' spot':' spots');$('bU').setAttribute('aria-disabled',!h.u.length&&!n);$('bR').setAttribute('aria-disabled',!h.d.length);$('bC').setAttribute('aria-disabled',!n)}
function undo(){const h=steps1(),n=mine();if(!h.u.length&&!n.length)return none('undo');if(h.u.length&&full40(h.u.at(-1)[1].length-h.u.at(-1)[0].length))return;const[a,d]=h.u.pop()||[at1([n.at(-1)]),[]];h.d.push([a,d]);spots(d,a);said('Undone')}
function redo(){const h=steps1(),q=h.d.at(-1);if(!q)return none('redo');if(full40(q[0].length-q[1].length))return;h.d.pop();h.u.push(q);spots(...q);said('Redone')}
function wipeAll(){const n=at1(mine());if(!n.length)return none('remove');spots([],n);did([],n);said('All removed')}
const none=t=>{$('live').textContent='Nothing to '+t;wake(60000)};
const said=t=>{const n=mine().length;undoUI();$('xh').hidden=true;if(document.activeElement===document.body)st.focus({preventScroll:true});$('live').textContent=`${t}, ${n} spot${n===1?'':'s'} here`;wake(60000)};
function place(x,y){if(full40(1))return;if(mine().some(m=>m.x===+x.toFixed(5)&&m.y===+y.toFixed(5)))return;placeT=performance.now();edit(r=>r.marks.push({x:+x.toFixed(5),y:+y.toFixed(5),t:cur.id,c:(cur.id==='dead'?'':cur.name.toLowerCase()+', ')+V().label.toLowerCase()}));rings();clearTimeout(cross.t);did([mine().at(-1)],[]);$('live').textContent=`Spot ${mine().length} saved, ${Math.round(x*100)}% across, ${Math.round(y*100)}% down`}
function setMark(on){marking=on;$('xh').hidden=true;if(on)setAuto(false);else st.classList.remove('up');$('bM').classList.toggle('main',on);st.classList.toggle('mark',on);if(on!==!!setMark.on){setMark.on=on;$('live').textContent=on?tw('Marking is on. Click on the spot. On a keyboard, arrows move, Enter saves, Control Z undoes and M ends.'):'Marking is off';if(!on&&!st.contains(document.activeElement))st.focus({preventScroll:true})}$('bN').disabled=on;on?wake(60000,true):0;$('bM').textContent=on?'Done':'Mark a spot';$('bM').title=on?'Stop marking (M)':'';$('bF').hidden=!on;if(on)$('hL').textContent=markText();undoUI();if(!on) $('hL').textContent=tw(V().look||cur.look);rings()}
let blocked=false,hold=false;
const tip=()=>{const a=blocked?matchMedia('(hover:none)').matches?'This browser can\'t go fullscreen, so the edges of the screen aren\'t tested and spots can\'t be marked.':'Fullscreen was blocked, so only part of the screen is tested. Open this page in its own tab, or press F11.':run&&run.i===0&&vi===0&&!cur.tool&&!V().hit&&!marking&&!load('moncheck.knows',0)?(matchMedia('(hover:none)').matches?'Tap for next. If this box has hidden, the first tap brings it back.':'Click for next, right-click for back, Esc to exit. Move the mouse to bring this box back.'):'';const wn=hold?'This test moves and can flicker. Press Start when you are ready, or skip it.':'';$('hT').textContent=wn||a;$('hT').hidden=!(wn||a);$('bM').hidden=!cur.mark||blocked};
/* styles are set here, not written in the HTML, so the page also works on sites that block inline styles */
function paintCss(e){for(const x of e.querySelectorAll('[data-s]'))x.style.cssText=x.dataset.s}
function rings(){$('mks').innerHTML=marking?marks().map((k,i)=>k.t!==cur.id?'':`<button class="mk" data-i="${i}" aria-label="Remove spot ${i+1}" data-s="left:${+k.x*100}%;top:${+k.y*100}%"></button>`).join(''):'';paintCss($('mks'))}
function setAuto(on){clearInterval(auto);auto=on?setInterval(()=>{if(vi<cur.v.length-1)next();else setAuto(false)},4000):0;$('bA').setAttribute('aria-pressed',!!on)}
function show(ms){
  if(run.quick)save('moncheck.fast',fastAt=[run.i,vi,run.m0]);
  hold=!run.ok?.[cur.id]&&(/^(gho|mpr|ovr|xt|skp|ter|inv|fps)$/.test(cur.id)||calm&&cur.id==='blm');P.tm=1500;if(cur.id==='shd')delete run.say.sv;P.rt=P.fr=P.tc=0;P.nl=0;if(cur.id!=='mpr'||!run.gs.mb)P.bx=0;P.op=performance.now();if(vi===0&&!run.gs.bv)P.blk=12;if(vi===0&&!run.gs.wv)P.wht=243;hz0=hz;P.pause=0;P.now=0;if(cur.id==='mpr'&&!run.gs.mb)P.blr=blr0();if(vi===0)P.speed=cur.id==='ter'?Math.min(3360,Math.max(960,14*hz)):cur.id==='xt'?Math.min(1920,Math.max(960,8*hz)):960;P.speed=Math.min(P.speed,Math.max(120,Math.floor(2*st.clientWidth*dpr()/120)*120));
  const mv=!!(cur.anim||V().anim)&&!V().hit&&cur.id!=='hz';$('bZ').hidden=!mv;$('bZ').textContent='Pause';$('steady').hidden=true;SK.t=SK.m=0;
  st.classList.toggle('gl',!(cur.anim||V().anim));st.classList.toggle('ov',!!V().opts);st.classList.toggle('sk',!run.quick&&/^(pwm|skp|inv)$/.test(cur.id));const lite=/^(blk|wht|geo|shd|hz|card|gho|xt|fps|skp|ter|ovr|mpr|col|gam|band)$/.test(cur.id)||run.quick&&(run.i>0||vi>0),low=innerHeight<521&&vi===0&&run.i===0;st.classList.add('hint');st.classList.toggle('tool',!!cur.tool);$('bK').hidden=!!cur.tool||!!run.quick;st.classList.toggle('hold',hold);
  if(cur.id==='gam'&&vi===0&&!run.gz){run.gz=1;P.gw=P.gr=P.gg=P.gb=1.8}
  if(vi===0&&!cur.tool&&!run.quick&&run.list&&!run.sub)save('moncheck.left',run.q.slice(run.i).map(t=>t.id));
  $('ask').hidden=true;$('hud').inert=$('mks').inert=false;st.setAttribute('aria-labelledby','hN');$('bO').setAttribute('aria-expanded',false);st.classList.remove('all');hushTone();if(auto)setAuto(true);if(cur.id==='hz')fsReset();if(V().play){if(run.snd)V().play()}else V().enter?.();$('bS').hidden=!V().play;$('opt').hidden=!V().opts;if(V().opts){P.od=0;run.od={};odName()}setMark(false);
  $('hN').textContent=tw(innerWidth<561||innerHeight<521?vi>0?V().label:cur.name:cur.name+(cur.v.length>1?': '+V().label:''));$('hC').textContent=run.q.length+run.off>1?(run.quick?`Screen ${run.q.slice(0,run.i).reduce((a,t)=>a+t.v.length,0)+vi+1} of ${run.q.reduce((a,t)=>a+t.v.length,0)}`:`Test ${run.i+1+run.off} of ${run.q.length+run.off}`):'';$('hL').textContent=V().look||cur.look;$('bN').textContent=hold?'Start':vi<cur.v.length-1||run.quick&&run.i<run.q.length-1?'Next':'Done';$('bN').hidden=$('bP').hidden=!!cur.tool;tip();{const L=tw(V().look||cur.look),M=V().look?'':tw(cur.more||'');$('hL').textContent=L;$('hI').textContent=M;$('hI').hidden=true;$('bI').hidden=!M;$('bI').setAttribute('aria-expanded',false);moved=false;ms=vi===0||V().look||run.res?Math.min(6500,1700+L.split(' ').length*270):0;run.res=false;setTimeout(()=>{if(open)$('live').textContent=[$('hN').textContent,$('hC').textContent,!run.quick&&cur.v.length>1?`Screen ${vi+1} of ${cur.v.length}`:'',L,$('hT').hidden?'':$('hT').textContent].filter(Boolean).join('. ')},60)}$('bA').hidden=cur.v.length<3||!!V().hit;
  {const at=run.quick?run.q.slice(0,run.i).reduce((a,t)=>a+t.v.length,0)+vi:vi,n=run.quick?run.q.reduce((a,t)=>a+t.v.length,0):cur.v.length;$('dots').innerHTML=n>1?Array.from({length:n},(_,i)=>`<i class="${i<=at?'d':''}"></i>`).join(''):''}st.classList.toggle('aim',!!V().hit);param();dirty=true;if(ms)wake(ms,!lite||hold||low);else if(noHover)wake(5000,false);else if(!st.classList.contains('quiet'))wake(2500,false);
}
/* quick test: a few screens from four tests, judged together at the end */
const FAST=[['dead',[0,1,2,3,4],'Look for a dot that differs from the rest. Wipe it first, it may be dust. Still there? Press Mark a spot.','A dot that stays a different colour'],['uni',[2],0,'Dark corners, bands or stained patches'],['band',[0],0,'Clear steps in the smooth top half'],['hz',[0],0,'A lower speed than it is sold as, or lots of red bars'],['glow',[],0,'Light at the edges on black that stays put when I move my head']];
const fastRun=go=>{start(FAST.filter(f=>f[1].length).map(([i,v,k])=>{const t=byId(i);return{...t,look:k||t.look,v:v.map(n=>i==='dead'&&n===1?{...t.v[n],look:'Dim the room. Look for dots, and for light at the edges. Glow that moves with your head is normal. Light that stays put is a leak.'}:t.v[n])}}),true,go)};
let fastAt=load('moncheck.fast',null);
const fastBtn=()=>{const a=Array.isArray(fastAt)&&[0,1,2,3].includes(fastAt[0])&&Number.isInteger(fastAt[1])&&fastAt[1]>=0&&fastAt[1]<FAST[fastAt[0]][1].length?fastAt:null;$('fast0').hidden=!a;$('fast').textContent=a?`Continue, screen ${FAST.slice(0,a[0]).reduce((x,f)=>x+f[1].length,0)+a[1]+1} of 8`:'Start quick test';return a};
$('fullb').textContent='Full check, '+mins(tests);$('fullb').onclick=()=>start(tests);$('gset').onclick=()=>{goTo('monitor');setTimeout(()=>document.querySelector('.setup').scrollIntoView({block:'start'}),60)};$('fast').onclick=()=>fastRun(fastBtn());$('fast0').onclick=()=>{fresh(FAST.map(f=>f[0]));fastRun(null)};
function askFast(){
  const got=fs.length>=40?rate(fs).hz:0,want=goal(),slow=isSlow(got)&&!rate(fs).rough;run.hv=got;run.rf=fs.length>=40&&rate(fs).rough;
  $('qL').innerHTML=FAST.map(([i,,,q])=>`<label for="q-${i}"><input type="checkbox" id="q-${i}" data-i="${i}"${i==='hz'&&slow||marks().slice(run.m0).some(m=>m.t===i)?' checked':''}>${q}${i==='hz'&&got?` (${near(got)} Hz${want?', full speed is '+want:''})`:''}</label>`).join('');qText();
  setAuto(false);setMark(false);clearTimeout(hideT);st.classList.remove('quiet');$('a1').hidden=true;$('a2').hidden=false;openAsk($('a2').querySelector('h2'));
}
const qText=()=>{const n=$('qL').querySelectorAll(':checked').length;$('qG').textContent=n?`Finish with ${n} problem${n>1?'s':''}`:'Nothing wrong, finish'};
$('qL').onchange=qText;$('qR').onclick=()=>{run.i=0;cur=run.q[0];vi=0;stepT=0;st.focus({preventScroll:true});show(5000)};
$('qG').onclick=()=>{const un=!$('q-hz').checked&&(run.rf?2:isSlow(run.hv)?1:0);save('moncheck.fast',fastAt=null);edit(results=>{for(const b of $('qL').querySelectorAll('input')){if(b.dataset.i==='hz'&&!run.hv&&!b.checked){delete results.hz;continue}if(b.dataset.i==='hz')results.hu=b.checked&&!isSlow(run.hv);results[b.dataset.i]=b.checked?'bad':b.dataset.i==='hz'&&(!goal()||run.rf)?'meas':'good'}if(run.hv)results.hv=hvText();else delete results.hv});stop();goTo('results');if(un)toast(un===2?'The frame timing was too uneven to judge the refresh rate. Close other apps and run that test again.':'Refresh rate is still listed, because it runs below its full speed.',8000);setTimeout(()=>$('rH').focus({preventScroll:true}))};
const hvText=()=>rate(fs).hz.toFixed(1)+' Hz, '+fsMiss+' missed of '+(fsN+fsMiss)+' frames'+(rate(fs).rough?', rough reading':'')+(goal()?', rated '+goal()+' Hz':'');
const JD={card:['round circles, all corners visible','stretched, blurry or cut off'],dead:['every colour was clean','a dot that never matched'],uni:['one even shade','dark corners, bands or stains'],glow:['dark, or a glow that moves with your head','bright patches that stay put'],burn:['no shapes','a faint taskbar, logo or HUD'],geo:['an even red line on every edge','an edge cut off, or oval circles'],blk:['box 8 and up visible','box 8 or a higher one missing'],wht:['boxes up to 247 visible','box 247 or a lower one missing'],band:['top half smoother','both halves equally stepped'],gam:['a match near 2.2','far from 2.2, or no match'],shd:['a small difference found','even big differences were hard'],ang:['little change off centre','clear darkening or colour shift'],col:['pure colours, smooth blends','dull, tinted or stepped'],p3:['red and green diamonds, or plain fields','odd or flickering colours'],shp:['perfectly even patterns','ripples or coloured fringes'],txt:['crisp small text','fuzzy or coloured edges'],sub:['one side clearly smoother, which is your panel type','neither, which is normal on OLED. It is not a fault'],hz:['full speed, level bars','too slow, or many red bars'],gho:['clean edges, or slight blur','a long smear, or an edge in the opposite shade'],xt:['one image, or a faint double','a clear second copy'],fps:['top rocket smoothest','stutter in the top rocket'],skp:['an unbroken run in the photo','gaps in several photos'],ter:['the bar in one piece','the bar broken sideways'],blm:['black stayed black','a cloud of light'],inv:['patterns sat still','strong flicker or crawling'],pwm:['an even picture on the phone','several dark bands'],mpr:['one refresh or less','you use blur reduction, but it still reads one full refresh'],spk:['clear, and only from the side that is lit','buzz, silence or the other side']};
let askT=0;
/* a dual-mode monitor reaches its sold speed only at a lower resolution */
const dual=()=>{const m=$('rres').value.split('x').map(Number),w=Math.max(...res());return m.length===2&&m[0]<w?m:null};
/* the speed this screen should reach at the resolution it runs now, or 0 when that is not known */
const goal=()=>dual()?NAT:RATES[P.rate]||0;
const isSlow=g=>{const w=goal();return!!(w&&g&&near(g)<w&&g<w*.99)};
/* what the measurement says, so nobody has to guess: [problem?, sentence] */
const KY={mpr:['mb','mh','ml','me'],blk:['bv'],wht:['wv'],shd:['sv']};
const hint=()=>{const a=run.say,i=cur.id;for(const k of KY[i]||[])if(a[k]==null&&run.all[k]!=null)a[k]=run.all[k];
  if(i==='hz'&&fs.length>=40){const q=rate(fs),pc=fsMiss/Math.max(1,fsN+fsMiss)*100;
    if(q.rough)return[null,'The timing was too uneven to judge. Close other apps, or turn off VRR for the browser, then look again.'];
    if(isSlow(q.hz))return[1,`It runs at ${near(q.hz)} Hz but ${dual()?'its full speed here':'its full speed'} is ${goal()} Hz.${maybe(q.hz)?' If that speed is only for a lower resolution, choose it on the "My screen and cable" tab.':''}`];
    if(pc>1&&fsMiss>2)return[1,`Your PC missed ${pc.toFixed(1)}% of frames, which you can see as stutter.`];
    const sec=Math.round(fs.reduce((a,b)=>a+b,0)/1000);if(sec<8)return[0,`This was only watched for ${sec} second${sec===1?'':'s'}. That proves the speed, but give it 10 seconds to check for missed frames.`]}
  if(i==='mpr'&&a.mb){const o=1000/a.mh,t=`You got ${a.ml?'under ':'about '}${a.mb} ms. One refresh is ${o.toFixed(1)} ms, `;return a.mb>o*1.3?[null,t+'so the stripes had probably not melted yet. Look again and go a little thinner.']:a.mb<o*.8?[null,t+'so this is only right if blur reduction (ULMB, DyAc, ELMB) is on. If it is off, you went past the first melt. Look again and stop at the first flat grey.']:[0,t+'which is normal without blur reduction. Slow pixels do not show here, so run Ghosting too.']}
  if(i==='shd'&&a.sv)return[a.sv>8,`You spotted a difference of ${a.sv} out of 255. Up to 8 is fine.`];
  if(i==='blk'&&a.bv)return[a.bv>8,`The darkest box you could see was level ${a.bv}. Up to 8 is good.`];
  if(i==='wht'&&a.wv)return[a.wv<247,`The brightest box you could see was level ${a.wv}. 247 or more is good.`];
  if(i==='skp'||i==='pwm')return[null,'Judge this from your phone photo. No photo? Press Skip.'];
  if(i==='gam'&&run.gs.gw)return[Math.abs(P.gw-2.2)>.25,`Your gamma is about ${P.gw.toFixed(2)}. 2.0 to 2.4 is fine.`];
  if(/^(mpr|shd|gam)$/.test(i))return[null,'Nothing was set, so there is no result to save. Press Look again to do it, or Skip.',1];
  if(i==='blk'||i==='wht')return[null,'You did not set a limit, so only your answer is saved.'];
  const k=marks().filter(m=>m.t===i).length;return k?[1,`You have ${k} saved spot${k>1?'s':''} for this test.`]:null};
function openAsk(h){$('hud').inert=$('mks').inert=true;st.setAttribute('aria-labelledby',h.id);askT=performance.now()+650;if(h.id==='aN')h.setAttribute('aria-describedby','aL aP aJ aM');$('ask').hidden=false;$('ask').classList.add('wait');setTimeout(()=>$('ask').classList.remove('wait'),650);h.tabIndex=-1;h.focus({preventScroll:true})}
$('ask').addEventListener('click',e=>{if(performance.now()<askT){e.preventDefault();e.stopPropagation()}},true);
const behind=on=>document.querySelectorAll('header,main,#go,#mv').forEach(e=>e.inert=on);
function start(q,quick,go,off=0,sub){
  if(!$('mv').hidden&&!q[0].tool){scrollTo(0,0);$('mvS').focus();toast('First, is this a different monitor? Your answer decides where the results are saved.',7000);return}
  back=document.activeElement;run={q,i:0,say:{},all:{},gs:{},list:q.length>1||off>0,sub,res:!!go||off>0,quick,m0:go&&num(go[2],0,40)?Math.min(go[2],marks().length):marks().length,scr:scrKey(),off};if(q.length>1&&!quick&&!sub)save('moncheck.leftn',leftN=q.length+off);open=true;st.hidden=false;behind(true);document.body.style.overflow='hidden';if(go){run.i=go[0];vi=Math.min(go[1],q[go[0]].v.length-1)}else vi=0;cur=q[run.i];st.focus({preventScroll:true});show(6000);stepT=performance.now()+160;
  was=false;const f=st.requestFullscreen||st.webkitRequestFullscreen;try{Promise.resolve(f?f.call(st):Promise.reject()).then(()=>{if(!open){document.exitFullscreen?.();return}blocked=false;st.focus();tip()},()=>{blocked=isBlk();if(open)tip()})}catch{}
}
let left=load('moncheck.left',[]);if(!Array.isArray(left))left=[];let leftN=load('moncheck.leftn',0);if(!num(leftN,1,99))leftN=0;
function stop(){if(!open)return;P.speed=960;P.cap=0;P.gw=P.gr=P.gg=P.gb=2.2;if(!noHover)save('moncheck.knows',1);$('steady').hidden=true;if(!cur.tool&&run.list&&!run.quick&&!run.sub){left=run.q.slice(run.i).map(t=>t.id);save('moncheck.left',left)}open=false;P.on=0;P.lock?.release();P.lock=null;setAuto(false);hushTone();marking=false;$('mks').innerHTML='';st.classList.remove('mark','aim','tool');$('hud').inert=$('mks').inert=false;run=null;vi=0;st.hidden=true;behind(false);$('ask').hidden=true;document.body.style.overflow='';clearTimeout(hideT);if(late){late=0;adopt()}judge();list();checks();dirty=true;stopT=performance.now();const go=!$('cont').hidden;if(go)$('say').textContent='Stopped. '+$('cont').textContent;const el=back===$('all')&&go?$('cont'):back?.isConnected&&back.offsetParent?back:$('all'),f=()=>{if(!open&&document.activeElement===document.body)(view==='results'?$('rH'):el).focus({preventScroll:true})};if(document.fullscreenElement)document.exitFullscreen().then(f,f);el.focus({preventScroll:true});setTimeout(f,150);setTimeout(f,500);setTimeout(f,1000)}
let stopT=0;document.addEventListener('click',e=>{if(!open&&e.detail>1&&performance.now()-stopT<500){e.preventDefault();e.stopPropagation()}},true);
let stepT=0;const soon=()=>{const n=performance.now();if(n-stepT<340)return true;stepT=n;return false};
function next(){if(!$('ask').hidden||cur.tool||soon())return;if(hold){hold=false;(run.ok=run.ok||{})[cur.id]=1;st.classList.remove('hold');dirty=true;$('bN').textContent=cur.v.length>1?'Next':'Done';tip();st.classList.add('hint');wake(4000,false);return}if(cur.id==='hz'&&fs.length<40){run.wait=1;$('hL').textContent='Still measuring. One more second.';wake(3000);return}if(vi<cur.v.length-1){vi++;show()}else if(V().opts){const a=Object.values(run.od);if(!a.length){if(run.no===run.i)return verdict();run.no=run.i;$('hL').textContent='Nothing to save yet. Say what you see first, or press Done again to skip.';$('live').textContent=$('hL').textContent;wake(60000);return}run.oq=run.od[run.say.od];verdict(a.includes('clean')?'good':'bad')}else if(run.quick){if(run.i<run.q.length-1){cur=run.q[++run.i];vi=0;show(5000)}else askFast()}else{{const h=hint(),y=!!h?.[0],un=h?.[0]===null;$('aG').classList.toggle('main',!y&&!un);$('aB').classList.toggle('main',y);$('aG').hidden=$('aB').hidden=!!h?.[2];$('aR').classList.toggle('main',!!h?.[2]);$('aJ').hidden=!!h?.[2];$('aG').textContent=cur.id==='sub'?'One side is smoother':'Looks good';$('aB').textContent=cur.id==='sub'?'Neither side':'Found a problem';$('aM').textContent=h?.[2]?'':tw(cur.more||'');$('aP').hidden=!h;$('ask').classList.toggle('nk',!!h?.[2]);if(h?.[2])$('aN').textContent=cur.name+': nothing set yet';$('aP').textContent=h?h[1]+(un?'':` "${y?'Found a problem':'Looks good'}" fits best.`):''}$('a2').hidden=true;$('a1').hidden=false;setAuto(false);setMark(false);hushTone();clearTimeout(hideT);st.classList.remove('quiet');$('aN').textContent=cur.name+(cur.id==='spk'?': how did it sound?':': how did it look?');{const j=JD[cur.id];$('aJ').innerHTML=j?`<span><b>Good:</b> ${cur.id==='mpr'&&hz?`about ${(1000/hz).toFixed(1)} ms or less on your ${near(hz)} Hz screen`:j[0]}.</span><span class="n"><b>${cur.id==='sub'?'Or':'Problem'}:</b> ${j[1]}.</span>`:''}$('aL').textContent=run.q.length>1?`Test ${run.i+1+run.off} of ${run.q.length+run.off}`:'';openAsk($('aN'))}}
function prevV(){if(cur.tool||soon())return;if(!$('ask').hidden)return show(2200);if(vi>0){vi--;show()}else if(run.i>0){run.say={};run.od={};cur=run.q[--run.i];vi=cur.v.length-1;show(5000)}}
function verdict(r){
  if(r&&!$('ask').hidden&&$('aG').hidden)return;if(cur.id==='sub'&&r)r='good';
  if(r&&(run.sub||!run.list)&&left.includes(cur.id)){left=left.filter(i=>i!==cur.id);save('moncheck.left',left)}
  if(r==='good'&&cur.id==='hz'&&fs.length>=40&&!rate(fs).rough&&isSlow(rate(fs).hz)){r='bad';run.note='Refresh rate is saved as a problem, because it runs below its full speed.'}
  if(r){run.any=1;edit(results=>{results[cur.id]=r==='good'&&(cur.id==='hz'&&(!fs.length||hzRule(rate(fs).hz)==='meas')||cur.id==='gam'&&!run.gs.gw||cur.id==='mpr'&&!run.gs.mb||cur.id==='shd'&&!run.say.sv)?'meas':r;if(cur.id==='gam'){results.gv=P.gw;results.gt=!!run.gs.gw;results.gc=['r','g','b'].filter(k=>run.gs['g'+k]).map(k=>({r:'red ',g:'green ',b:'blue '})[k]+P['g'+k].toFixed(2)).join(', ')}if(cur.id==='blk'&&!run.gs.bv)delete results.bv;if(cur.id==='wht'&&!run.gs.wv)delete results.wv;if(cur.id==='hz'){results.hu=r==='bad'&&!isSlow(rate(fs).hz);if(fs.length>=40)results.hv=hvText();else delete results.hv}if(cur.id==='ovr'){delete results.oq;if(run.oq!=='clean')results.oq=run.oq;const h=near(hz)||60;results.oh=h;results.ol=[...results.ol.filter(m=>m.h!==h),{h,o:run.say.od,q:run.oq}].sort((a,b)=>b.h-a.h).slice(0,8)}Object.assign(results,run.say)})}
  Object.assign(run.all,run.say);run.say={};
  if(++run.i<run.q.length){cur=run.q[run.i];vi=0;st.focus({preventScroll:true});show(6000);stepT=performance.now()+160}else{const many=run.any&&run.list||r==='bad',note=run.note;const nm=cur.name,id=cur.id;stop();const wd=word[results[id]];if(r&&!many){toast(`${nm}: ${wd}. Saved. <a href="#results">See results</a>`,10000,1)}if(many){goTo('results');if(note)toast(note,8000);setTimeout(()=>$('rH').focus({preventScroll:true}))}}
}
$('aG').onclick=()=>verdict('good');$('aB').onclick=()=>verdict('bad');$('aS').onclick=()=>verdict();$('aR').onclick=()=>{vi=0;st.focus({preventScroll:true});show(5000)};
$('bN').onclick=next;$('bP').onclick=prevV;$('bX').onclick=stop;$('bK').onclick=()=>{if(soon())return;hushTone();setAuto(false);setMark(false);verdict()};$('bI').onclick=()=>{const o=$('hI').hidden;$('hI').hidden=!o;$('bI').setAttribute('aria-expanded',o);wake(o?14000:4000,true)};$('bZ').onclick=()=>{P.pause=P.pause?0:1;$('bZ').textContent=P.pause?'Play':'Pause';SK.t=SK.m=0;wake(5000,true)};
$('bO').onclick=()=>{st.classList.add('all');$('bO').setAttribute('aria-expanded',true);wake(9000,true);(cur.tool?$('bX'):$('bN')).focus({preventScroll:true})};$('bF').onclick=()=>{$('live').textContent='Box moved to the '+(st.classList.toggle('up')?'top':'bottom')};$('bS').onclick=()=>{run.snd=1;V().play()};$('bH').onclick=hush;$('bU').onclick=undo;$('bR').onclick=redo;$('bC').onclick=wipeAll;$('pM').onclick=()=>adj(-1);$('pA').onclick=()=>adj(1);$('bM').onclick=()=>{setMark(!marking);if(marking)st.focus({preventScroll:true})};$('bA').onclick=()=>setAuto(!auto);
st.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse';mx=e.clientX/st.clientWidth;my=e.clientY/st.clientHeight});
let boxT=-1e4;st.addEventListener('click',e=>{if(!e.detail)return;const n=performance.now();if(n-boxT<500){e.preventDefault();e.stopPropagation();return}if(e.target.closest('#bO,#bF,#bM'))boxT=n},true);
st.addEventListener('click',e=>{
  const k=e.target.closest('.mk');if(k){if(performance.now()-placeT<500)return;{const m=marks()[+k.dataset.i];if(m){const l=at1([m]);spots([],l);did([],l)}}$('live').textContent=`Spot removed, ${mine().length} left`;(document.querySelector('.mk')||st).focus({preventScroll:true});wake(60000);return}
  if(e.target.closest('#hud,#ask')||!$('ask').hidden)return;const w=st.clientWidth,h=st.clientHeight;
  if(touch&&st.classList.contains('quiet')){wake(marking?60000:6000,false);return}
  if(marking){$('xh').hidden=true;place(e.clientX/w,e.clientY/h);wake(60000);return}
  if(cur.id==='shd'&&!SH.end){const b=shBox(full.w,full.h-floor(full.h)),X=e.clientX/w*full.w,Y=e.clientY/h*full.h;if(X<b.x||Y<b.y||X>b.x+b.q*SH.n||Y>b.y+b.q*SH.n){wake(5000);return}}
  if(V().hit&&performance.now()-Math.max(P.op,P.pk||0)<(P.pk>P.op?300:650))return;P.pk=performance.now();
  if(!hold&&V().hit?.(e.clientX/w*full.w,e.clientY/h*full.h,full.w,full.h-floor(full.h))){dirty=true;return}
  if(touch&&V().free&&!V().hit){wake(1800);return}
  next();if(touch&&$('ask').hidden)wake(5000);
});
st.addEventListener('contextmenu',e=>{e.preventDefault();if(!e.target.closest('#hud,#ask')&&!touch)prevV()});
st.addEventListener('pointermove',e=>{mx=e.clientX/st.clientWidth;my=e.clientY/st.clientHeight;if(e.pointerType==='mouse'&&Math.hypot(e.clientX-sx,e.clientY-sy)>6){sx=e.clientX;sy=e.clientY;moved=true;if($('ask').hidden&&(!V().free||my>.78))wake()}});
let whl=0,whT=0;st.addEventListener('wheel',e=>{const bx=!e.target.closest('#par')&&e.target.closest('#hud,#ask');if(bx){if(bx.scrollHeight<=bx.clientHeight+1)e.preventDefault();return}e.preventDefault();if(!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const n=performance.now();if(n-whT>250)whl=0;whT=n;if(PA()?.key==='rate')return;whl+=e.deltaMode?Math.sign(e.deltaY)*80:e.deltaY;if(Math.abs(whl)>=40){adj(whl<0?1:-1);whl=0}},{passive:false});
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)was=true;else if(was&&open)stop();dirty=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hushTone();else if(open&&cur.id==='hz'&&$('ask').hidden)fsReset();else if(open&&P.on){P.on=0;exOn()}});
document.addEventListener('keydown',e=>{
  if(open&&marking&&(e.ctrlKey||e.metaKey)&&!e.altKey&&/^[zy]$/i.test(e.key)){e.preventDefault();/y/i.test(e.key)||e.shiftKey?redo():undo();return}
  if(!open||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.tagName==='SELECT'&&!/^(Tab|Escape)$/.test(e.key))return;const k=e.key,keys=rd('moncheck.keys',1),btn=e.target.closest?.('button,input'),asking=!$('ask').hidden,l=keys?k.toLowerCase():'';
  if(k==='Escape')stop();
  else if(asking&&performance.now()<askT)e.preventDefault();
  else if(k==='Tab'){if(!asking)st.classList.add('all');wake(6000,true);const f=[...st.querySelectorAll(asking?'#ask input,#ask button':'.mk,#hud button,#hud select')].filter(b=>b.offsetParent&&!b.disabled),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length]?.focus()}
  else if(asking&&!run.quick&&l==='g')verdict('good');else if(asking&&!run.quick&&l==='p')verdict('bad');
  else if(cur.tool&&!btn&&(k==='Enter'||/^Arrow/.test(k))){e.preventDefault();if(k==='Enter'){if(e.repeat||performance.now()-P.op<650)return;exOn()}const q=e.shiftKey?.05:.005;P.fx=Math.min(1,Math.max(0,P.fx+(k==='ArrowRight'?q:k==='ArrowLeft'?-q:0)));P.fy=Math.min(1,Math.max(0,P.fy+(k==='ArrowDown'?q:k==='ArrowUp'?-q:0)));$('live').textContent=`${P.on?'Flashing':'Stopped'}, ${Math.round(P.fx*100)}% across, ${Math.round(P.fy*100)}% down`;dirty=true}
  else if(marking&&/^Arrow/.test(k)){e.preventDefault();st.focus({preventScroll:true});const d=(e.shiftKey?40:4)/st.clientWidth,q=d*st.clientWidth/st.clientHeight;kx=Math.min(1,Math.max(0,kx+(k==='ArrowRight'?d:k==='ArrowLeft'?-d:0)));ky=Math.min(1,Math.max(0,ky+(k==='ArrowDown'?q:k==='ArrowUp'?-q:0)));cross();clearTimeout(cross.t);cross.t=setTimeout(()=>$('live').textContent=`${Math.round(kx*100)}% across, ${Math.round(ky*100)}% down`,350)}
  else if(marking&&k===' '&&!btn)e.preventDefault();
  else if(marking&&k==='Enter'&&!btn){e.preventDefault();cross();place(kx,ky);st.focus({preventScroll:true})}
  else if(cur.id==='shd'&&!asking&&!SH.end&&!btn&&(/^Arrow/.test(k)||k==='Enter'||k===' ')){e.preventDefault();if(!/^Arrow/.test(k)){if(e.repeat||performance.now()-P.op<650||performance.now()-(P.pk||0)<300)return;P.pk=performance.now()}const n=SH.n,m=n*n,mv={ArrowRight:1,ArrowLeft:m-1,ArrowDown:n,ArrowUp:m-n}[k];if(SH.at==null)SH.at=0;else if(mv)SH.at=(SH.at+mv)%m;else shPick(SH.at);if(mv||SH.at===0)$('live').textContent=`Row ${(SH.at/SH.n|0)+1}, column ${SH.at%SH.n+1}`;dirty=true}
  else if(k==='ArrowRight'||((k===' '||k==='Enter')&&!btn)){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();prevV()}
  else if(k==='ArrowUp'){e.preventDefault();adj(1)}else if(k==='ArrowDown'){e.preventDefault();adj(-1)}
  else if(l==='m'&&cur.mark&&!blocked&&!asking){setMark(!marking);if(marking){st.focus({preventScroll:true});cross()}else st.focus({preventScroll:true})}else if(l==='a'&&!asking&&!$('bA').hidden)setAuto(!auto);
  else if(l==='h'&&!asking)st.classList.contains('quiet')?wake(5000,true):$('bH').onclick();
});
if(noHover){const d=document.createElement('details'),u=document.createElement('summary');u.textContent='Checking a desktop monitor? Open this page on it, or look here';d.id='pc';d.append(u,document.querySelector('.setup'),document.querySelector('.con'));$('v-monitor').append(d);$('gset').onclick=()=>{d.open=true;goTo('monitor');setTimeout(()=>d.scrollIntoView(),60)}}
/* ---------- reaction time ---------- */
/* scores are never saved: they live only here and start fresh on every visit */
let RXS=null;
/* the clock starts on the frame after the green one was drawn, and stops at the time stamp of the press itself */
const RX={typ:273,min:100,max:2000,n:5,t:0,from:0,busy:0,fs:false,list:[],
  /* lab averages by age (Woods 2015), each moved up by 42 ms; the number is halfway to the next group */
  ages:[[262,'18 to 24'],[265,'25 to 31'],[268,'32 to 38'],[273,'39 to 45'],[277,'46 to 51'],[280,'52 to 58'],[284,'59 to 65'],[1e9,'over 65']]};
const rx=$('react'),rxOn=()=>!rx.hidden,hitW=noHover?'Tap':'Click or press any key';
function rxSay(s,b,p){rx.dataset.s=s;$('tB').textContent=b;$('tP').textContent=p;$('tN').textContent=`Try ${Math.min(RX.n,RX.list.length+(s==='hit'?0:1))} of ${RX.n}`}
function rxWait(){clearTimeout(RX.t);RX.from=0;rxSay('wait','Wait for green','');RX.t=setTimeout(()=>requestAnimationFrame(()=>{if(!rxOn()||rx.dataset.s!=='wait')return;rxSay('go','Now!','');requestAnimationFrame(t=>{RX.from=t;RX.t=setTimeout(()=>{rxHold();rxSay('slow','Too slow',`${hitW} to try again.`)},RX.max)})}),1500+Math.random()*3500)}
const rxHold=()=>{RX.busy=performance.now()+450};
function rxHit(at){
  const s=rx.dataset.s,now=performance.now();if(!(at>0&&at<=now+5))at=now;if(s!=='wait'&&s!=='go'){if(now<RX.busy)return;return RX.list.length>=RX.n?rxEnd():rxWait()}
  clearTimeout(RX.t);rxHold();const ms=at-RX.from;
  if(s==='wait'||!RX.from||ms<RX.min)return rxSay('soon','Too soon',s==='wait'?`It was still white. ${hitW} to try again.`:`That was a guess, not a reaction. ${hitW} to try again.`);
  const v=Math.round(ms),d=v-RX.typ;RX.list.push(v);rxSay('hit',v+' ms',(Math.abs(d)<8?'About the same as a typical person.':d<0?`${-d} ms faster than a typical person.`:`${d} ms slower than a typical person.`)+(RX.list.length>=RX.n?` ${hitW} for your result.`:` ${hitW} for the next one.`));
}
function rxStart(){RX.list=[];rx.hidden=false;rxHold();rxSay('ready','Ready?',`Hit it the moment the white turns green. ${hitW} to begin.`);rx.focus({preventScroll:true});const f=rx.requestFullscreen||rx.webkitRequestFullscreen;try{f&&Promise.resolve(f.call(rx)).then(()=>{if(rxOn()){RX.fs=true;rx.focus()}else document.exitFullscreen?.()},()=>{})}catch{}}
function rxQuit(){clearTimeout(RX.t);rx.hidden=true;RX.fs=false;if(document.fullscreenElement===rx)document.exitFullscreen?.();$('tGo').focus({preventScroll:true})}
function rxEnd(){const l=RX.list.slice(),a=Math.round(l.reduce((x,y)=>x+y,0)/l.length),o=RXS,b=o&&o.best>0?o.best:0;RXS={l,best:b?Math.min(b,a):a,was:b};rxQuit();rxShow();$('tR').scrollIntoView({block:'nearest'})}
function rxShow(){
  const o=RXS,l=Array.isArray(o?.l)?o.l.filter(v=>v>=RX.min&&v<=RX.max).slice(0,RX.n):[],ok=l.length===RX.n;$('tNo').hidden=ok;$('tYes').hidden=$('tClr').hidden=!ok;$('tGo').textContent=ok?'Go again':'Start';if(!ok)return;
  const a=Math.round(l.reduce((x,y)=>x+y,0)/l.length),lo=Math.min(...l),hi=Math.max(...l),d=a-RX.typ,m=Math.max(hi,RX.typ);
  $('tBig').textContent=a;$('tBig').append(Object.assign(document.createElement('small'),{textContent:'ms'}));
  $('tVs').textContent=Math.abs(d)<8?'About the same as a typical person':d<0?`${-d} ms faster than a typical person`:`${d} ms slower than a typical person`;$('tVs').className=Math.abs(d)<8?'':d<0?'up':'dn';
  $('tBars').innerHTML=[['Fastest',lo,'top'],['Your average',a,'you'],['Slowest',hi,'low'],['Typical',RX.typ,'']].map(([n,v,c])=>`<div class="${c}"><span>${n}</span><i data-s="width:${v/m*100}%"></i><span>${v} ms</span></div>`).join('');paintCss($('tBars'));
  $('tTry').innerHTML=l.map(v=>`<li>${v} ms</li>`).join('');
  $('tAl').textContent='By your reaction time, your age could be';$('tA').textContent=RX.ages.find(k=>a<k[0])[1];
  $('tAn').textContent='Just for fun. People of the same age differ more than age groups do.'+(hz?` Your ${Math.round(hz)} Hz screen can also add up to ${Math.ceil(1000/hz)} ms, and your ${noHover?'touch screen':'mouse'} adds a little more.`:'');
  const b=o.best>0?Math.round(o.best):0;$('tOwn').textContent=!o.was?'':a<o.was?`New best average. Your old one was ${Math.round(o.was)} ms.`:b?`Your best average so far is ${b} ms.`:'';
}
$('tGo').onclick=rxStart;$('tX').onclick=e=>{e.stopPropagation();rxQuit()};$('tClr').onclick=()=>{RXS=null;rxShow();$('tGo').focus()};
rx.addEventListener('pointerdown',e=>{if(e.target===$('tX')||e.button>0)return;e.preventDefault();rx.focus({preventScroll:true});rxHit(e.timeStamp)});rx.addEventListener('contextmenu',e=>e.preventDefault());
/* before every other key handler, so nothing else on the page reacts */
addEventListener('keydown',e=>{if(!rxOn())return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();return rxQuit()}if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('tX')?rx:$('tX')).focus();return}if(e.ctrlKey||e.altKey||e.metaKey||/^(Shift|Control|Alt|Meta|F\d+)$/.test(e.key))return;if(document.activeElement===$('tX')&&/^(Enter| )$/.test(e.key))return;e.preventDefault();if(!e.repeat)rxHit(e.timeStamp)},true);
document.addEventListener('fullscreenchange',()=>{if(rxOn()&&RX.fs&&!document.fullscreenElement)rxQuit()});
document.addEventListener('visibilitychange',()=>{if(rxOn()&&document.hidden&&/wait|go/.test(rx.dataset.s)){clearTimeout(RX.t);RX.from=0;rxSay('ready','Paused',`${hitW} to go on.`)}});
addEventListener('hashchange',()=>{if(rxOn())rxQuit();if(view==='reaction'){RXS=null;rxShow()}});rxShow();
/* keep room for the longest description, so choosing a set never moves the list */
const room=()=>{const d=$('setD');if(!d.offsetParent)return;const t=d.textContent;let m=0;d.style.minHeight='';for(const x of Object.values(ABOUT)){d.textContent=x;m=Math.max(m,d.offsetHeight)}d.textContent=t;d.style.minHeight=m+'px'};
facts();ports();list();preview(byId('uni'),true);route();swapScreen();room();addEventListener('resize',room);addEventListener('hashchange',room);document.fonts?.ready.then(room);
}
export {};
