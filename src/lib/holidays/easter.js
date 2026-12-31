/* Easter layer: a bunny has hidden five eggs. Four lie in the meadow and one stands on the name.
   Found eggs fly into the basket, and when all are found the meadow blooms. Only runs when html has the class
   "easter". Everything is drawn on one small canvas and shown bigger, so it stays pixel art.
   Text is set with textContent (page security rules). */
export function start(){
  var root=document.documentElement;
  if(!root.classList.contains('easter'))return;
  /* the thin box around a button is only for people who use the Tab key. Other keys and the mouse never show it */
  document.addEventListener('keydown',function(e){if(e.key==='Tab')root.classList.add('tabs')},true);
  document.addEventListener('pointerdown',function(){root.classList.remove('tabs')},true);
  var $=function(id){return document.getElementById(id)};
  var can=$('ecan'),ctx=can.getContext('2d'),bun=$('bunny'),bas=$('basket'),bub=$('bunnySay'),hero=can.closest('.hero');
  var hid=['eggA','eggB','eggC','eggD'].map($);
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours ---------- */
  var FUR='#f1dcc0',FUR2='#d3b48f',FUR3='#fff3e0',WHITE='#fffaf2',INK='#2a2027',NOSE='#e8788c',EAR='#f2a9b4',CHEEK='#f7b9ae',TIE='#5fc9b8',TIE2='#35958a';
  var G1='#b7e878',G2='#7fcb5c',G3='#52a24c',G4='#357640',G5='#214a30';
  /* egg: base, light, dark, pattern */
  var EGGS=[['#f58fae','#ffd0de','#c95f82','#fff6d8'],['#7fc4f2','#cdeaff','#4b8fc4','#ffffff'],['#f7cf5e','#fff0b4','#cf9a35','#e9789a'],['#b49af0','#e2d6ff','#8066c4','#aef0cf'],['#8fdcae','#d6f7e2','#57a87c','#ffffff']];

  var asleep=false,S=3,W=1,H=1,footX=0,footY=0,bunX=0,basX=0,hill=null,open=null,air=[];
  function noise(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
  /* the hill, and a low strip that runs over the whole page, so the left side is never empty */
  function low(){return S<=2.5?9:12}
  function ground(x){
    var d=(x-footX)/84,a=footY+d*d*11+Math.pow(Math.abs(d),3)*7,b=H-low()+(Math.sin(x*.043)+Math.sin(x*.019+2))*1.1,k=Math.max(0,Math.min(1,.5+(b-a)/22));
    return Math.round(b+(a-b)*k-11*k*(1-k));
  }

  function drawHill(){
    hill=document.createElement('canvas');hill.width=W;hill.height=H;
    var g=hill.getContext('2d'),dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],edge=[],x,y;
    function dot(x,y,c){
      var fade=(H-y)/Math.max(4,Math.min(S<=2?13:20,(H-ground(x))*.42));
      if(x<0||x>=W||y>=H||(fade<1&&dither[(y%4)*4+x%4]/16>=fade))return;
      g.fillStyle=c;g.fillRect(x,y,1,1);
    }
    for(x=0;x<W;x++){
      var top=ground(x);edge[x]=Math.min(H,top);if(top>=H)continue;
      for(y=top;y<H;y++){
        var q=y-top,wave=Math.sin(x*.1+y*.06)*2.5,c=q<2?G1:q<8+wave?G2:q<21+wave*2?G3:q<33+wave?G4:G5;
        if(q>3&&noise(x*3.1+y*17.7)>.968)c=q<14?G1:G2;                              /* blades of grass */
        dot(x,y,c);
      }
      if(noise(x*5.3)>.55){dot(x,top-1,G1);if(noise(x*2.7)>.6)dot(x,top-2,G2)}
    }
    open=new Path2D();open.moveTo(0,0);
    for(x=0;x<W;x++){open.lineTo(x,edge[x]);open.lineTo(x+1,edge[x])}
    open.lineTo(W,0);open.closePath();
  }

  /* where the four eggs lie: place from the middle, how far down the hill, and what hides them */
  var SPOTS=[[-39,1,'grass'],[-63,3,'tulips'],[1,17,'hole'],[-27,17,'mushroom']];
  function lie(i){var q=SPOTS[i],x=footX+q[0];return[x,ground(x)+q[1]]}

  /* one canvas dot must be a whole number of real screen pixels, or the pixels get uneven */
  function sharp(list){var d=window.devicePixelRatio||1,out=[];list.forEach(function(z){z=Math.max(1,window.innerWidth<960?Math.floor(z*d+.01):Math.round(z*d))/d;if(out.indexOf(z)<0)out.push(z)});return out}
  function layout(){
    if(!root.classList.contains('easter'))return;
    asleep=getComputedStyle(can.parentNode).display==='none';if(asleep){check();return}
    var W0=W,H0=H,X0=footX,Y0=footY;
    var w=hero.clientWidth,h=hero.clientHeight;
    /* the biggest size where nobody stands on the name, the text or the button */
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function place(z,hi){S=z;W=Math.ceil(w/z);H=Math.ceil(h/z);footX=W-(z<=2.5?44:58);footY=H-hi;bunX=footX-14;basX=footX+17}
    function free(z,hi,talk){
      place(z,hi);
      return [[footX-29,footY-49-talk/z,footX+31,footY+3],[footX-73,footY-17,footX-29,footY+14]].every(function(a){     /* bunny with basket, and the eggs and the butterfly on the left */
        var l=a[0]*z,r=a[2]*z,t=h-(H-a[1])*z,d=h-(H-a[3])*z;
        return walls.every(function(b){return r<b[0]||l>b[2]||d<b[1]||t>b[3]});
      });
    }
    /* on phones and tablets the speech bubble must fit under the button too; if that is impossible, only the bunny must fit */
    var fits=(w<960?[62,0]:[0]).some(function(talk){return sharp(w<720?(talk?[2.5,2,1.5]:[1.5,2,1]):w<960?[2.5,2,1.5]:[w>3200?8:w>2400?7:w>1700?5:4,3.5,3,2.5,2,1.5]).some(function(z){
      var most=Math.min(60,Math.round(Math.ceil(h/z)*.24));
      return (w<720?(z>=1.9?[40,34]:[34,30]):[most,60,54,48,42,36,32].filter(function(q){return q<=most||q===32})).some(function(hi){return free(z,hi,talk)});
    })});
    if(!fits)place(1.5,30);
    [can,bun,bas].concat(hid).forEach(function(e){e.style.visibility=fits?'':'hidden'});
    can.width=W;can.height=H;can.style.width=W*S+'px';can.style.height=H*S+'px';
    drawHill();
    var hl=hero.querySelector('.hl');if(hl)hl.style.bottom=(low()+8)*S+'px';          /* the two small lines stay above the ground */
    /* after a change of size everything keeps its place in the scene */
    var many=S<=2.5?9:16;air.length=Math.min(air.length,many);air.forEach(function(q){q.x*=W/W0;q.y*=H/H0});
    bits.forEach(function(b){var dx=footX-X0,dy=footY-Y0;if(b.a){b.a=[b.a[0]+dx,b.a[1]+dy];b.b=[b.b[0]+dx,b.b[1]+dy]}else{b.x+=dx;b.y+=dy;if(b.to)b.to=[b.to[0]+dx,b.to[1]+dy]}});
    for(var i=air.length;i<many;i++)air.push({x:Math.random()*W,y:Math.random()*H,v:5+Math.random()*5,p:Math.random()*6,big:Math.random()<.45,d:.4});
    var off=h-H*S;
    function area(el,x,y,ww,hh){el.style.left=x*S+'px';el.style.top=y*S+off+'px';el.style.width=ww*S+'px';el.style.height=hh*S+'px'}
    area(bun,bunX-13,footY-47,26,49);area(bas,basX-13,footY-24,26,28);
    var pad=Math.max(13,22/S);                                                   /* a finger needs room, also on a phone */
    hid.forEach(function(e,i){var p=lie(i);area(e,p[0]-pad/2,p[1]-5-pad/2,pad,pad)});
    sun=null;draw(last);check();
  }

  /* ---------- small things in pixels ---------- */
  function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  var ROWS=[1,2,3,3,4,4,4,4,3,2];
  /* an egg whose lowest row is y */
  function egg(c,x,y,k){
    var e=EGGS[k];x=Math.round(x);y=Math.round(y);
    c.fillStyle='#20302a';c.fillRect(x-1,y-10,3,1);ROWS.forEach(function(w,i){c.fillRect(x-w-1,y-9+i,w*2+3,1)});c.fillRect(x-2,y+1,5,1);
    ROWS.forEach(function(w,i){
      c.fillStyle=e[0];c.fillRect(x-w,y-9+i,w*2+1,1);
      c.fillStyle=e[2];c.fillRect(x+w-(i>4?1:0),y-9+i,i>4?2:1,1);
      c.fillStyle=e[3];
      if(k===0&&(i===3||i===6))c.fillRect(x-w,y-9+i,w*2,1);                         /* stripes */
      if(k===1&&(i===2||i===5||i===8))for(var j=-w+1+(i===5?1:0);j<w;j+=3)c.fillRect(x+j,y-9+i,1,1);      /* dots */
      if(k===2&&(i===4||i===5))for(var z=-w;z<w;z++)if((z+i+20)%2===0)c.fillRect(x+z,y-9+i,1,1);      /* zigzag */
      if(k===3&&i>=3&&i<=6)c.fillRect(x-w+(i-3),y-9+i,2,1);                         /* a slanted ribbon */
      if(k===4&&i===5)c.fillRect(x-w,y-9+i,w*2,1);
    });
    c.fillStyle=e[1];c.fillRect(x-2,y-7,1,3);c.fillRect(x-1,y-8,1,1);
  }
  function tuft(x,y,n){for(var i=0;i<n;i++){var h=4+Math.round(noise(i*3.3+n)*4),q=x-Math.floor(n/2)+i;px(q,y-h,1,h+1,i%3===0?G1:i%3===1?G2:G3)}}
  function tulip(x,y,h,c,c2){px(x,y-h,1,h,G3);px(x-2,y-3,1,3,G2);px(x-1,y-2,1,2,G2);px(x-2,y-h-4,5,4,c);px(x-2,y-h-5,1,1,c);px(x,y-h-5,1,1,c);px(x+2,y-h-5,1,1,c);px(x+1,y-h-4,2,4,c2);px(x-1,y-h,3,1,c2)}
  function daisy(x,y,c){px(x-1,y-1,1,1,c);px(x+1,y-1,1,1,c);px(x-1,y+1,1,1,c);px(x+1,y+1,1,1,c);px(x,y-2,1,1,c);px(x,y+2,1,1,c);px(x-2,y,1,1,c);px(x+2,y,1,1,c);px(x-1,y,3,1,c);px(x,y-1,1,3,c);px(x,y,1,1,'#f7cf5e')}

  /* an egg in its hiding place, with something in front of it */
  function hideout(i,t){
    var p=lie(i),x=p[0],y=p[1],k=(t+i*1.7)%6.8,wig=!reduce&&!found[i]&&k<.6?Math.round(Math.sin(k*21)*1.2):0;     /* now and then it wiggles */
    if(SPOTS[i][2]==='hole'){
      [[4,-7],[6,-6],[8,-5],[9,-4],[9,-3],[9,-2],[9,-1]].forEach(function(r){px(x-r[0],y+r[1],r[0]*2+1,1,'#8a6a44')});[[4,-6],[6,-5],[7,-4],[7,-3],[7,-2],[7,-1]].forEach(function(r){px(x-r[0],y+r[1],r[0]*2+1,1,'#1b2a1f')});
      if(!found[i]){ctx.save();ctx.beginPath();ctx.rect(x-9,y-16,19,16);ctx.clip();egg(ctx,x+wig,y+2,i);ctx.restore()}
      px(x-9,y,19,1,G2);tuft(x-9,y+1,4);tuft(x+9,y+1,4);
    }else if(SPOTS[i][2]==='mushroom'){
      if(!found[i])egg(ctx,x+3+wig,y,i);
      px(x-5,y-5,4,6,'#f3e6d2');px(x-2,y-5,1,6,'#cdb998');px(x-8,y-9,10,4,'#e2594f');px(x-7,y-10,8,1,'#e2594f');px(x-6,y-11,6,1,'#f07a6c');px(x-8,y-6,10,1,'#a93a3a');px(x-6,y-9,2,2,'#fff');px(x-2,y-10,2,2,'#fff');px(x,y-8,1,1,'#fff');
      tuft(x+4,y+1,5);
    }else if(SPOTS[i][2]==='tulips'){
      tulip(x-6,y,9,'#f7a1bd','#d46c90');if(!found[i])egg(ctx,x+wig,y,i);tulip(x+6,y,8,'#f7cf5e','#cf9a35');tulip(x-1,y+3,5,'#f58f7a','#c9604f');tuft(x+3,y+2,5);tuft(x-5,y+2,3);
    }else{
      if(!found[i])egg(ctx,x+wig,y,i);tuft(x,y+2,13);tuft(x-3,y+3,5);
    }
  }

  /* ---------- basket ---------- */
  var SLOTS=[[-6,-12],[6,-12],[0,-14],[-2,-10]];
  function basketBack(){var x=basX,y=ground(basX)+2;for(var a=0;a<=24;a++){var q=a/24*Math.PI,hx=Math.round(x+Math.cos(q)*10),hy=Math.round(y-11-Math.sin(q)*12);px(hx-1,hy-1,3,3,'#3a2a1c')}for(a=0;a<=24;a++){q=a/24*Math.PI;px(Math.round(x+Math.cos(q)*10),Math.round(y-11-Math.sin(q)*12),1,1,a%3?'#c08a4e':'#e4b878')}px(x-10,y-12,21,2,'#4a3422')}
  function basketFront(){
    var x=basX,y=ground(basX)+2;
    [12,12,12,11,11,11,10,10,9].forEach(function(w,i){
      px(x-w-1,y-9+i,w*2+3,1,'#3a2a1c');
      for(var j=-w;j<=w;j++)px(x+j,y-9+i,1,1,i<2?(j%4<2&&j%4>-2?'#e4b878':'#c08a4e'):((Math.floor((j+40)/3)+Math.floor(i/2))%2?'#c08a4e':'#9a6936'));
    });
    px(x-9,y,19,1,'#3a2a1c');
    px(x-3,y-8,3,2,TIE);px(x+1,y-8,3,2,TIE);px(x,y-8,1,3,TIE2);px(x-2,y-6,1,3,TIE);px(x+2,y-6,1,3,TIE);     /* a ribbon */
  }

  /* ---------- the bunny: simple shapes that bend, turned into clean pixels ---------- */
  var GW=64,GH=70,CX=32,FY=60,gc=document.createElement('canvas');gc.width=GW;gc.height=GH;
  var g=gc.getContext('2d',{willReadFrequently:true});
  var PAL=[FUR,FUR2,FUR3,WHITE,INK,NOSE,EAR,CHEEK,TIE,TIE2,'#8f7468'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function blob(x,y,rx,ry,c,a){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill()}
  function shape(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
  /* one ear in two parts, so the tip can bend */
  function ear(x,y,a,b){
    var mx=x+Math.sin(a)*8.5,my=y-Math.cos(a)*8.5,tx=mx+Math.sin(a+b)*7,ty=my-Math.cos(a+b)*7;
    line([x,y,mx,my,tx,ty],6,FUR);line([x+Math.sin(a)*3,y-Math.cos(a)*3,mx,my,mx+Math.sin(a+b)*5.6,my-Math.cos(a+b)*5.6],2.4,EAR);
  }
  /* o: hop, spin, tilt, glad, blink, ears (angle), flop, arms (0 down .. 1 up), air (1 = legs hang) */
  function bunny(o){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);
    if(o.spin){g.translate(CX,FY-22);g.rotate(o.spin);g.translate(-CX,-(FY-22))}
    var up=o.air||0,n=reduce?0:o.nose||0;
    blob(CX-10.6,FY-6.4,3.8,3.6,WHITE);                                            /* tail */
    blob(CX-6-up,FY-1.6+up*2.4,5.6,2.4,FUR,up*.5);blob(CX+6.4+up,FY-1.6+up*2.4,5.6,2.4,FUR,-up*.5);blob(CX-7.4-up,FY-1.2+up*2.8,2.4,1.1,FUR3);blob(CX+8-up*-1,FY-1.2+up*2.8,2.4,1.1,FUR3);
    g.translate(CX,FY);g.rotate(o.tilt||0);g.translate(-CX,-FY);
    blob(CX,FY-10,10.6,9.6,FUR);blob(CX+6,FY-8,4.4,7,FUR2);blob(CX,FY-10.4,9.2,9,FUR);blob(CX+1.2,FY-8.8,6.6,7,FUR3);
    var a=.25+(o.arms||0)*2.2;
    line([CX-8,FY-15,CX-8-Math.sin(a)*7,FY-15+Math.cos(a)*7],4.4,FUR);line([CX+8,FY-15,CX+8+Math.sin(a)*7,FY-15+Math.cos(a)*7],4.4,FUR2);line([CX+7.6,FY-15,CX+7.6+Math.sin(a)*7,FY-15+Math.cos(a)*7],3,FUR);
    var y=FY-25;
    ear(CX-4.6,y-6,-.16+(o.ears||0),-.05);ear(CX+4.8,y-6,.2+(o.ears||0),.12+(o.flop||0));
    blob(CX,y,10.6,8.8,FUR);blob(CX+7,y+2,3.4,5.4,FUR2);blob(CX-.6,y,9.8,8.6,FUR);blob(CX-4.6,y-5,2.8,1.6,FUR3,-.5);
    blob(CX-1.2,y+3.6,3.6,2.9,WHITE);blob(CX+4,y+3.6,3.6,2.9,WHITE);
    if(o.glad||o.blink){line([CX-5.4,y-.4,CX-4.2,y-1.5,CX-3,y-.4],1.3,INK);line([CX+5.6,y-.4,CX+6.8,y-1.5,CX+8,y-.4],1.3,INK)}
    else{g.fillStyle=INK;g.fillRect(CX-6,y-3,3,4);g.fillRect(CX+5,y-3,3,4);px2(CX-6,y-3);px2(CX+5,y-3)}
    blob(CX-7,y+3,1.9,1.3,CHEEK);blob(CX+8.4,y+3,1.6,1.3,CHEEK);
    n=Math.round(n);g.fillStyle=NOSE;g.fillRect(CX,y+1-n,3,1);g.fillRect(CX+1,y+2-n,1,1);
    g.fillStyle=INK;[[-1,4],[0,5],[1,4],[2,5],[3,4]].forEach(function(m){g.fillRect(CX+m[0],y+m[1],1,1)});     /* a smile */
    shape([CX-5.4,y+8.2,CX-5.4,y+13,CX+.6,y+10.6],TIE);shape([CX+7,y+8.2,CX+7,y+13,CX+1,y+10.6],TIE);blob(CX+.8,y+10.6,1.7,1.7,TIE2);     /* bow tie */
    g.setTransform(1,0,0,1,0,0);
    /* every soft pixel becomes one clean colour, then a dark outline goes around */
    var im=g.getImageData(0,0,GW,GH),d=im.data,m=GW*GH,on=new Uint8Array(m),i,q,z,best,bd;
    for(i=0;i<m;i++){
      q=i*4;if(d[q+3]<120){d[q+3]=0;continue}
      on[i]=1;bd=1e9;
      for(z=0;z<PAL.length;z++){var e=PAL[z],dr=e[0]-d[q],dg=e[1]-d[q+1],db=e[2]-d[q+2],k=dr*dr+dg*dg+db*db;if(k<bd){bd=k;best=e}}
      d[q]=best[0];d[q+1]=best[1];d[q+2]=best[2];d[q+3]=255;
    }
    for(i=0;i<m;i++){
      if(on[i])continue;var x=i%GW;
      if((x>0&&on[i-1])||(x<GW-1&&on[i+1])||on[i-GW]||on[i+GW]){q=i*4;d[q]=42;d[q+1]=30;d[q+2]=34;d[q+3]=255}
    }
    g.putImageData(im,0,0);
    var gy=ground(bunX),far=(o.hop||0)>6;
    ctx.globalAlpha=.35;px(bunX-(far?6:9),gy+1,far?13:19,1,G5);ctx.globalAlpha=1;
    ctx.drawImage(gc,bunX-CX,Math.round(gy+1-FY-(o.hop||0)));
  }
  function px2(x,y){g.fillStyle='#ffffff';g.fillRect(Math.round(x),Math.round(y),1.5,1.5)}

  /* ---------- a soft morning sun behind them ---------- */
  var sun=null;
  function drawSun(){
    if(!sun){
      var r=S<=2.5?24:31,m=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];sun=document.createElement('canvas');sun.width=sun.height=r*2+17;
      var q=sun.getContext('2d'),c=r+8;
      for(var y=0;y<sun.height;y++)for(var x=0;x<sun.width;x++){
        var d=Math.hypot(x-c,y-c);
        if(d<r){q.fillStyle=d<r*.62?'#6b4a2c':d<r*.84?'#5c3f29':'#4c3425';q.fillRect(x,y,1,1)}
        else if(d<r+8&&m[(y%4)*4+x%4]/16>.35+(d-r)/11){q.fillStyle='#2c2018';q.fillRect(x,y,1,1)}
      }
    }
    ctx.drawImage(sun,Math.round(footX-sun.width/2),footY-Math.round(sun.height*.82));
  }

  /* ---------- petals in the air, and butterflies ---------- */
  function drawAir(t,dt){
    air.forEach(function(q){
      q.y+=q.v*dt;q.x+=(Math.sin(t*.8+q.p)*6-3)*dt;
      if(q.y>H+5){q.y=-5;q.x=Math.random()*(W+20)}if(q.x<-5)q.x=W+4;
      var text=Math.abs(q.x-W/2)<(S<=2.5?W*.4:W*.23)&&q.y>H*.15&&q.y<H*.86,x=Math.round(q.x),y=Math.round(q.y),turn=Math.sin(t*1.5+q.p)>0;
      q.d+=((text?.16:q.big?.65:.45)-q.d)*Math.min(1,dt*3);                         /* fainter behind the name and text */
      ctx.globalAlpha=q.d*Math.min(1,Math.max(0,(H-q.y)/14));
      if(q.big){px(x-1,y-1,3,2,'#f7a1bd');px(turn?x-2:x+1,y,2,2,'#f7a1bd');px(x,y,1,1,'#ffd9e4')}else{px(x,y,2,1,'#c97c97');px(turn?x:x+1,y+1,1,1,'#c97c97')}
    });
    ctx.globalAlpha=1;
  }
  function flutter(x,y,t,c,c2){var w=Math.floor(t*11)%3;x=Math.round(x);y=Math.round(y);px(x,y-1,1,4,INK);if(w===0){px(x-3,y-2,3,3,c);px(x+1,y-2,3,3,c);px(x-2,y+1,2,2,c2);px(x+1,y+1,2,2,c2)}else if(w===1){px(x-2,y-2,2,3,c);px(x+1,y-2,2,3,c);px(x-1,y+1,1,2,c2);px(x+1,y+1,1,2,c2)}else{px(x-1,y-3,1,4,c);px(x+1,y-3,1,4,c)}}
  function drawButterflies(t){
    if(reduce)return;
    /* one always visits the flowers on the left; four more rise from the basket at the end */
    var a=t*.5;flutter(footX-56+Math.sin(a)*13,ground(footX-56)-17+Math.sin(a*2.3)*4,t,'#f7cf5e','#e59a3c');
    var T=t-partyAt;if(T<.4||T>LONG)return;
    for(var i=0;i<4;i++){
      var k=Math.min(1,(T-.4-i*.18)/2.6);if(k<=0)continue;
      var ang=-.4+i*1.57+k*4.4,r=k*30;ctx.globalAlpha=Math.min(1,k*6,Math.max(0,(LONG-T)*1.6));
      flutter(basX+(footX-basX)*k+Math.cos(ang)*r,footY-16-k*20+Math.sin(ang)*r*.62,t+i*.3,EGGS[i][0],EGGS[i][2]);
    }
    ctx.globalAlpha=1;
  }

  /* ---------- flowers that open one after the other when all eggs are found ---------- */
  var beds=[];for(var bi=0;bi<34;bi++)beds.push([-104+bi*4.7+noise(bi)*3,5+Math.round(noise(bi*7.7)*24),bi%4,noise(bi*3.1)]);
  function drawFlowers(t){
    beds.forEach(function(b,i){
      var x=Math.round(footX+b[0]),y=ground(x)+b[1];
      if(x<3||x>W-3||y>H-9)return;
      for(var s=0;s<4;s++){var p=lie(s);if(Math.abs(p[0]-x)<12&&y>p[1]-13&&y<p[1]+5)return}          /* never on a hiding place */
      if(i%5===0&&b[3]>.2){daisy(x,y,'#ffffff');return}                                /* a few are open from the start */
      var k=bloomAt<0?0:reduce?1:Math.min(1,Math.max(0,(t-bloomAt-.2-(b[0]+104)*.012)*3));if(k<=0)return;
      if(k<.5){px(x,y-1,1,2,G1);return}
      if(k<1){px(x-1,y-1,3,2,G1);px(x,y-2,1,1,'#fff');return}
      if(b[2]===0)tulip(x,y+2,4,'#f7a1bd','#d46c90');else daisy(x,y,['','#ffffff','#f7a1bd','#cbb6ff'][b[2]]);
    });
  }

  /* ---------- the egg on the S, and who lives in it ---------- */
  var hat=document.querySelector('h1 .hat'),top=document.createElement('canvas'),tc=top.getContext('2d'),peep=document.createElement('b');
  var hatchAt=-9,hatched=false,peepAt=-9,peepHide=0;
  top.width=22;top.height=32;top.className='topegg';peep.className='bub eggb';
  if(hat){hat.appendChild(top);hat.appendChild(peep)}
  function drawTop(t){
    if(!hat)return;
    var q=function(x,y,w,h,c){tc.fillStyle=c;tc.fillRect(x,y,w,h)},D='#20302a',e=EGGS[4];
    var rows=[2,4,5,6,6,7,7,7,8,8,8,8,8,7,7,6,4],k=t-hatchAt,rest=t%5.2,i;
    tc.clearRect(0,0,22,32);
    if(!hatched||(!reduce&&k<.55)){                                                /* the whole egg; it rocks now and then, and shakes before it opens */
      var dx=reduce?0:hatched?(Math.floor(k*22)%2?1:-1):rest<.9?Math.round(Math.sin(rest*14)*1.2):0;
      q(9+dx,14,4,1,D);rows.forEach(function(w,j){q(10-w+dx,15+j,w*2+2,1,D)});q(7+dx,31,8,1,D);
      rows.forEach(function(w,j){if(j<16){q(11-w+dx,15+j,w*2,1,e[0]);q(11+w-2+dx,15+j,2,1,e[2]);if(j===6||j===10)q(11-w+dx,15+j,w*2,1,e[3]);if(j===8)for(var z=-w+1;z<w;z+=3)q(11+z+dx,15+j,1,1,'#f58fae')}});
      q(7+dx,18,2,3,e[1]);if(hatched){q(8+dx,22,1,3,D);q(9+dx,23,2,1,D);q(11+dx,21,1,3,D);q(12+dx,23,2,1,D)}
      return;
    }
    var j=t-peepAt,jump=!reduce&&j<.5?Math.round(Math.sin(j/.5*Math.PI)*4):0,up=reduce?0:Math.round(Math.max(0,(.9-k)/.35)*7),y=20-jump+Math.min(7,up);     /* the chick rises out of the shell */
    [3,5,6,6,6,6,6,6].forEach(function(w,z){q(10-w,y-6+z,w*2+2,1,D)});
    [3,5,5,6,6,6,6].forEach(function(w,z){q(11-w,y-5+z,w*2,1,'#ffdc62');q(11+w-2,y-5+z,2,1,'#e8b03c')});
    q(6,y+1,10,8,'#ffdc62');q(5,y+1,1,8,D);q(16,y+1,1,8,D);q(10,y-7,1,1,'#ffdc62');q(12,y-8,1,2,'#ffdc62');
    var blink=!reduce&&t%3.3<.12;q(7,y-2,2,blink?1:2,D);q(13,y-2,2,blink?1:2,D);q(10,y,2,jump>1?2:1,'#f08a3c');q(6,y,1,1,'#f7a77a');q(15,y,1,1,'#f7a77a');
    if(jump){q(2,y+1,3,3,D);q(3,y+2,2,1,'#e8b03c');q(17,y+1,3,3,D);q(17,y+2,2,1,'#e8b03c')}
    for(i=8;i<17;i++){var w=rows[i];q(10-w,15+i,w*2+2,1,D)}q(7,31,8,1,D);                 /* the lower half of the shell, with a zigzag edge */
    for(i=8;i<16;i++){w=rows[i];q(11-w,15+i,w*2,1,e[0]);q(11+w-2,15+i,2,1,e[2]);if(i===12)q(11-w,15+i,w*2,1,e[3])}
    for(i=0;i<8;i++){if(i%2===0){q(3+i*2,22,2,1,D);q(3+i*2,23,2,1,e[1])}else q(3+i*2,23,2,1,D)}
  }

  /* ---------- the game ---------- */
  var found=[0,0,0,0,0],stored=0,bits=[],partyAt=-99,bloomAt=-1,LONG=4.2,hopAt=-9,hops=0,last=0,busy=false;
  function left(){return 5-found.reduce(function(a,b){return a+b},0)}
  function puff(x,y,n,c){if(!reduce)for(var i=0;i<n;i++)bits.push({x:x,y:y,vx:(Math.random()-.5)*34,vy:-14-Math.random()*20,l:.6+Math.random()*.5,c:c||[G1,'#fff',EGGS[i%5][0]][i%3]})}
  function drawBits(t,dt,eggs){
    bits=bits.filter(function(b){
      if((b.egg!==undefined)!==eggs)return true;
      if(eggs){                                                       /* an egg on its way */
        b.k=Math.min(1,b.k+dt/.7);if(b.k<0){egg(ctx,b.a[0],b.a[1],b.egg);return true}var x=b.a[0]+(b.b[0]-b.a[0])*b.k,y=b.a[1]+(b.b[1]-b.a[1])*b.k-Math.sin(b.k*Math.PI)*24;
        egg(ctx,x,y,b.egg);
        if(b.k<1)return true;
        if(b.done)b.done();return false;
      }
      b.l-=dt;b.vy+=60*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;ctx.globalAlpha=Math.max(0,Math.min(1,b.l*3));px(b.x|0,b.y|0,1,1,b.c);
      return b.l>0;
    });
    ctx.globalAlpha=1;
  }
  function slot(i){return[basX+SLOTS[i][0],ground(basX)+2+SLOTS[i][1]+5]}

  function draw(t){
    var dt=Math.min(.1,Math.max(0,t-last));last=t;
    ctx.clearRect(0,0,W,H);
    drawTop(t);
    ctx.save();ctx.clip(open);drawSun();drawAir(t,dt);ctx.restore();
    ctx.drawImage(hill,0,0);
    drawFlowers(t);
    hideout(1,t);hideout(0,t);drawBits(t,dt,true);
    basketBack();for(var i=0;i<4;i++)if(stored>>i&1){var s=slot(i);egg(ctx,s[0],s[1],i)}basketFront();
    /* the bunny: breathes, twitches an ear, hops when something is found, and dances at the end */
    var k=t-hopAt,len=.5,n=Math.floor(k/len),f=k/len-n,o={ears:0,flop:0},T=t-partyAt,rest=t%7;
    if(!reduce){
      o.nose=Math.sin(t*16)>0&&t%2.6<1?.7:0;o.blink=t%3.7<.13;
      if(rest>4&&rest<4.5)o.flop=Math.sin((rest-4)/.5*Math.PI)*.9;else if(rest>1.8&&rest<2.2)o.ears=Math.sin((rest-1.8)/.4*Math.PI)*-.14;
      if(T>=0&&T<3.3){                                                             /* four big jumps; the third one is a full turn */
        var j=T/.82,m=Math.floor(j),u=j-m,h=Math.max(0,Math.sin(Math.min(1,u/.86)*Math.PI));
        o.hop=h*(m===2?21:13);o.air=Math.min(1,h*1.5);o.arms=h;o.glad=true;o.ears=(u<.43?-.2:.2)*h*.6;if(m===2)o.spin=Math.min(1,u/.86)*Math.PI*2;else o.tilt=(m%2?-1:1)*h*.13;
      }else if(k>=0&&n<hops){o.hop=Math.sin(f*Math.PI)*8;o.air=Math.min(1,o.hop/5);o.arms=o.hop/8*.8;o.glad=true;o.ears=(f<.5?-.12:.12)*(o.hop/8)}
      else if(left()===0)o.glad=t%6<3;
    }else o.glad=left()===0;
    bunny(o);
    var lift=T>=0&&T<3.3?0:Math.round(o.hop||0)*S;
    if(lift!==lifted){lifted=lift;bub.style.top=Math.round(sayY-lift)+'px'}
    hideout(3,t);hideout(2,t);
    drawButterflies(t);
    drawBits(t,dt,false);
  }

  /* ---------- run only while it can be seen, 30 pictures a second ---------- */
  var id=0,seen=true,running=false,clock=0,prev=0;
  function frame(now){
    if(!running)return;
    if(!root.classList.contains('easter')){check();return}
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    clock+=Math.min(.1,(now-prev)/1000);prev=now;draw(clock);
  }
  function check(){
    var on=!reduce&&!asleep&&seen&&!document.hidden&&root.classList.contains('easter');
    if(on===running)return;
    running=on;
    if(on){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  /* a page left open: take everything away when the days are over */
  setInterval(function(){
    var q=window.season;
    if(q&&!q.preview&&q.look(new Date())!=='easter'){root.classList.remove('easter');window.dispatchEvent(new Event('resize'))}
  },30000);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);

  /* ---------- words and clicks ---------- */
  var ASK=["I hid 5 eggs!","Look in the grass!","One is up high!","Happy Easter!"],
      COUNT=['',"That's one!","Two! Keep going!","Three! Great eyes!","Four! One left!"],
      AFTER=["Happy Easter!","You have great eyes!","That was fun!"],
      n1=0,n2=0,sayY=0,lifted=0,hide=0,later=0;
  /* puts a speech bubble in the emptiest spot: above the head, a bit further right, or beside the character.
     Spots that would cover the name, the text, the button or leave the screen lose. Returns the top it got. */
  function settle(bub,el,head,gap,hop,left,right){
    var box=el.getBoundingClientRect(),area=hero.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight,big=hero.querySelector('.big');
    var b=big.getBoundingClientRect(),half=parseFloat(getComputedStyle(big).fontSize)*2.4,mid=area.left+hero.clientWidth/2,g=hero.querySelector('.goal').getBoundingClientRect(),c=hero.querySelector('.cta').getBoundingClientRect();
    var walls=[[mid-half,b.top,mid+half,b.bottom+2],[g.left,g.top-42,g.right,g.bottom],[c.left-6,c.top-6,c.right+6,c.bottom+5]];
    var up=-gap*S-h-8,min=area.left+8-box.left,max=area.right-box.left-w-10,spots=[[Math.max(min,Math.min(head*S-w/2,max)),up,'']],best=null;
    walls.forEach(function(q){spots.push([q[2]+8-box.left,up,'']);spots.push([q[0]-8-w-box.left,up,''])});
    if(left)spots.push([left[0]*S-w-8,left[1]*S,'side']);
    if(right){spots.push([right[0]*S+8,right[1]*S-Math.max(0,h-30),'rside']);spots.push([right[0]*S+8,right[1]*S,'rside'])}
    spots.forEach(function(p,i){
      var l=box.left+p[0],t=box.top+p[1]-hop*S,r=l+w,d=box.top+p[1]+h,cost=i*.01+(Math.max(0,min-p[0])+Math.max(0,p[0]-max))*h*20;
      if(!p[2]&&(head*S-p[0]<14||head*S-p[0]>w-14))cost+=400;                      /* the little tail must still reach the head */
      walls.forEach(function(q){cost+=Math.max(0,Math.min(r,q[2])-Math.max(l,q[0]))*Math.max(0,Math.min(d,q[3])-Math.max(t,q[1]))});
      if(!best||cost<best[3])best=[p[0],p[1],p[2],cost];
    });
    bub.classList.toggle('side',best[2]==='side');bub.classList.toggle('rside',best[2]==='rside');
    bub.style.left=Math.round(best[0])+'px';bub.style.top=Math.round(best[1])+'px';
    bub.style.setProperty('--tail',Math.round(Math.max(8,Math.min(w-18,head*S-best[0]-4)))+'px');
    return best[1];
  }
  function quiet(){clearTimeout(later);clearTimeout(hide);bub.classList.remove('on');peep.classList.remove('on')}
  function speak(words,hop){
    clearTimeout(hide);peep.classList.remove('on');bub.textContent=words;
    sayY=settle(bub,bun,13,S<=2.5?0:4,8,[-1,6],[26,-6]);
    if(hop){hopAt=clock;hops=hop}
    bub.classList.add('on');hide=setTimeout(function(){bub.classList.remove('on')},2400);
    if(reduce)draw(clock);
  }
  function wait(ms,what){clearTimeout(later);later=setTimeout(what,reduce?Math.min(ms,400):ms)}
  /* first the show, then the talking, so no bubble covers it; each bubble is gone before the next one */
  function party(){
    if(partyAt>0&&clock-partyAt<LONG&&bloomAt>=0)return;                          /* never twice */
    quiet();busy=true;partyAt=bloomAt=clock;puff(basX,footY-14,26);
    wait(3500,function(){speak("You found them all!");later=setTimeout(function(){speak("Happy Easter!",1);busy=false},2750)});
    if(reduce)draw(clock);
  }
  function got(i){
    if(left()===0){party();return}
    speak(i===4?"Oh! That one hatched!":COUNT[5-left()],1);
  }
  function find(i){
    if(found[i]||busy)return;
    found[i]=1;
    if(i<4){                                                                       /* the keyboard focus goes to the next egg */
      var f=document.activeElement===hid[i];hid[i].hidden=true;
      if(f)(hid.filter(function(e){return !e.hidden})[0]||(found[4]?bas:hat)||bas).focus();
    }
    quiet();
    if(i===4){
      hatched=true;hatchAt=clock;peepAt=clock+.75;
      setTimeout(function(){peep.textContent='Cheep!';peep.classList.add('on');clearTimeout(peepHide);peepHide=setTimeout(function(){peep.classList.remove('on')},1300)},reduce?0:750);
      wait(2300,function(){got(4)});if(reduce)draw(clock);return;
    }
    var p=lie(i);
    if(reduce){stored|=1<<i;draw(clock);got(i);return}
    puff(p[0],p[1]-5,10);
    bits.push({egg:i,k:0,a:[p[0],p[1]],b:slot(i),done:function(){stored|=1<<i;puff(basX+SLOTS[i][0],footY-14,6);got(i)}});
  }
  /* another round: the eggs fly back to their places */
  function again(){
    busy=true;speak("Let's hide them again!",2);bloomAt=-1;
    [0,1,2,3].forEach(function(i){
      function home(){found[i]=0;hid[i].hidden=false}
      stored&=~(1<<i);
      if(reduce)home();else bits.push({egg:i,k:-.35*i,a:slot(i),b:lie(i),done:home});
    });
    setTimeout(function(){found[4]=0;hatched=false;busy=false;if(reduce)draw(clock)},reduce?0:1900);
  }
  hid.forEach(function(e,i){e.addEventListener('click',function(){find(i)})});
  bun.addEventListener('click',function(){if(busy)return;quiet();speak(left()?ASK[n1++%ASK.length]:AFTER[n2++%AFTER.length],1)});
  bas.addEventListener('click',function(){
    if(busy)return;quiet();var n=left();
    if(n===0)again();else speak(n===1?"One more to find!":n+" more to find!");
  });
  if(hat)hat.addEventListener('click',function(e){
    e.stopPropagation();                                                          /* must not start the name typing again */
    if(!hatched){find(4);return}
    if(clock-peepAt<.5&&!reduce)return;
    peepAt=clock;if(busy)return;quiet();peep.textContent='Cheep!';peep.classList.add('on');clearTimeout(peepHide);peepHide=setTimeout(function(){peep.classList.remove('on')},1300);
    if(reduce)draw(clock);
  });

  /* the one on the S also works with the keyboard */
  if(hat){
    hat.removeAttribute('aria-hidden');hat.setAttribute('role','button');hat.setAttribute('tabindex','0');hat.setAttribute('aria-label','An Easter egg on the name');
    hat.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();hat.click()}});
  }

  var rz=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  layout();check();
  if(reduce)draw(3);
  setTimeout(function(){if(left()===5&&!bub.classList.contains('on'))speak("Psst! I hid 5 eggs!",1)},4000);       /* a small hint, once */
}
