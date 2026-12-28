/* Lunar New Year layer: a goat on a snowy mountain, wind from the right, three red lanterns.
   Only runs when html has the class "lunar". Everything is drawn on one small canvas and
   shown bigger, so it stays pixel art. Text is set with textContent (page security rules). */
export function start(){
  var root=document.documentElement;
  if(!root.classList.contains('lunar'))return;
  var $=function(id){return document.getElementById(id)};
  var can=$('lncan'),ctx=can.getContext('2d'),goat=$('goat'),bub=$('goatSay'),hero=can.closest('.hero');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours ---------- */
  var SNOW='#f4f8fc',SNOW2='#c3d3e6',SNOW3='#93a9c4',ROCK='#46526a',ROCK2='#343e52',ROCK3='#262e3e';
  var RED='#e5353b',RED2='#a81f2b',RED3='#ff6a5c',GOLD='#f7d154',GOLD2='#c8952c',WOOD='#7a5234',WOOD2='#533722';
  var FUR='#f3e9d6',FUR2='#d8c6a6',FUR3='#a98f6c',HORN='#8b6a48',HORN2='#5f452d',DARK='#1a1614',PINK='#e79a94',HOOF='#3a2d25';

  /* ---------- size: one picture dot = S screen pixels ---------- */
  var S=3,W=1,H=1,base=0,peakX=0,peakY=0,hill=null,open=null,flakes=[],posts=[];
  function noise(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}

  /* height of the mountain at column x, from three slopes and some rough edges */
  function ground(x){
    var d=x-peakX,h;
    if(Math.abs(d)<=17)h=0;                                   /* the flat top the goat stands on */
    else if(d<0){d=-d-17;h=d<26?d*.98:26*.98+(d-26)*.62}
    else{d-=17;h=d<22?d*1.05:23+(d-22)*.7}
    var r=Math.abs(x-peakX)>17?Math.round((noise(Math.floor(x/3))-.5)*4+(noise(Math.floor(x/7)+50)-.5)*5):0;
    if(Math.abs(x-peakX)<24)r=Math.round(r*.3);
    return Math.round(peakY+h+r);
  }

  /* the mountain never changes, so it is drawn once */
  function drawHill(){
    hill=document.createElement('canvas');hill.width=W;hill.height=H;
    var g=hill.getContext('2d'),dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    function dot(x,y,c){
      var left=H-y,fade=left/(S<=2?13:20);                              /* the foot melts into the page */
      if(fade<1&&dither[(y%4)*4+x%4]/16>=fade)return;
      g.fillStyle=c;g.fillRect(x,y,1,1);
    }
    /* the edge of the mountains: snow and flying lanterns are only drawn above it */
    var edge=[];for(var e=0;e<W;e++)edge[e]=H;
    /* a darker, lower ridge behind */
    for(var x=0;x<W;x++){
      var up=58-Math.abs(x-(peakX-60))*(x<peakX-60?1.05:.8);if(up<1)continue;
      var b=H-up-noise(Math.floor(x/4)+9)*4;
      edge[x]=Math.min(edge[x],Math.round(b));
      for(var y=Math.round(b);y<H;y++)dot(x,y,y<b+4+noise(x)*3?'#5a6a85':'#1f2634');
    }
    for(x=0;x<W;x++){
      var top=ground(x);
      if(top>=H)continue;
      edge[x]=Math.min(edge[x],top);
      /* zigzag edge of the snow */
      var z=Math.abs((x%14)-7),cap=9+z*1.5+noise(Math.floor(x/14))*9-(Math.abs(x-peakX)>50?6:0);
      if(Math.abs(x-peakX)<20)cap+=7;
      for(y=top;y<H;y++){
        var depth=y-top,ridge=x-peakX+Math.round((noise(Math.floor(y/4))-.5)*7)+(y-peakY)*.18,lit=ridge>0;
        var c;
        if(depth<cap)c=depth<2?SNOW:(lit?(depth>cap-2?SNOW2:SNOW):(depth>cap-3?SNOW3:SNOW2));
        else{
          var n=noise(Math.floor((x+y*.6)/5)*13+Math.floor(y/6)*7);
          c=lit?(n>.72?'#5a6882':ROCK):(n>.7?ROCK:n<.2?ROCK3:ROCK2);
          
        }
        dot(x,y,c);
      }
    }
    open=new Path2D();open.moveTo(0,0);
    for(x=0;x<W;x++){open.lineTo(x,edge[x]);open.lineTo(x+1,edge[x])}
    open.lineTo(W,0);open.closePath();
  }

  function layout(){
    if(!root.classList.contains('lunar'))return;
    var w=hero.clientWidth,h=hero.clientHeight;
    /* the biggest size where nobody stands on the name, the text or the button (the name is still being typed, so its width comes from the letter size) */
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function place(z,hi){
      S=z;W=Math.ceil(w/z);H=Math.ceil(h/z);peakX=W-(z<=2?58:66);peakY=H-hi;
      posts=(z<=2?[[-46,17],[-27,15],[31,17]]:[[-62,20],[-32,20],[36,20]]).map(function(p,i){return{x:peakX+p[0],h:p[1],a:0,v:0,n:i}});
    }
    function free(z,hi){
      place(z,hi);
      var boxes=[[peakX-28,peakY-61,peakX+31,peakY+3]];        /* the goat with horns, tail and the stomping leg; the snow below may pass under the text */
      boxes.push([peakX-70,H-58,peakX-50,H-46]);               /* the top of the ridge behind, so it does not stand behind the text line */
      if(w>=720&&w<1000)boxes.push([peakX-28,peakY-61-Math.ceil(90/z),peakX+31,peakY-61]);   /* room for the speech bubble above the horns, also while it jumps */
      posts.forEach(function(p){var y=ground(p.x)+2-p.h;boxes.push([p.x-16,y-1,p.x+5,y+17])});   /* the swinging lanterns */
      return boxes.every(function(a){                          /* picture dots to screen pixels; the canvas stands on the bottom edge */
        var l=a[0]*z,r=a[2]*z,t=h-(H-a[1])*z,d=h-(H-a[3])*z;
        return walls.every(function(b){return r<b[0]||l>b[2]||d<b[1]||t>b[3]});
      });
    }
    var fits=(w<720?[2,1.5]:[w>3200?7:w>2400?6:w>1700?4:3,2,1.5]).some(function(z){
      var most=Math.min(76,Math.round(Math.ceil(h/z)*.30));      /* the normal height first, then lower and lower; big pictures need at least 30, or the hill is only a flat strip */
      return (w<720?{2:[48,34],1.5:[34,24]}[z]:[most,66,58,52,46,40,34,30,24].filter(function(q){return q<=most&&(z<3||q>=30)})).some(function(hi){return free(z,hi)});
    });
    if(!fits)place(1.5,24);
    can.style.visibility=goat.style.visibility=fits?'':'hidden';   /* no room at all: no goat, never on top of the button */
    can.width=W;can.height=H;can.style.width=W*S+'px';can.style.height=H*S+'px';
    drawHill();
    var many=Math.round(Math.min(90,W*H/900));
    flakes=[];for(var i=0;i<many;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,s:.5+Math.random(),p:Math.random()*6});
    gusts=[];
    /* the clickable box and where the speech bubble points */
    goat.style.left=(peakX-24)*S+'px';goat.style.top=(peakY-45)*S+(h-H*S)+'px';
    goat.style.width=52*S+'px';goat.style.height=48*S+'px';
    draw(last);
  }

  /* ---------- goat: simple shapes that can bend, then turned into clean pixels ---------- */
  var GW=72,GH=74,FY=66,GX=22;                                /* its own small canvas; feet at FY */
  var gc=document.createElement('canvas');gc.width=GW;gc.height=GH;
  var g=gc.getContext('2d',{willReadFrequently:true});
  var PAL=[FUR,FUR2,FUR3,HORN,HORN2,DARK,PINK,HOOF,RED,RED2,GOLD,GOLD2,'#ffffff'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});

  function line(pts,wide,c){
    g.strokeStyle=c;g.lineWidth=wide;g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(pts[0],pts[1]);
    for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.stroke();
  }
  function blob(x,y,rx,ry,c,a){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill()}
  function shape(pts,c){g.fillStyle=c;g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}

  /* a leg: hip, how far the knee and the foot swing (radians), colour */
  function leg(x,y,a,b,c,front){
    var L=8.6,kx=x+Math.sin(a)*L,ky=y+Math.cos(a)*L,fx=kx+Math.sin(b)*8.2,fy=ky+Math.cos(b)*8.2;
    line([x,y,kx,ky],front?5:6,c);line([kx,ky,fx,fy],3,c);
    line([fx-.3,fy+.6,fx+1.1,fy+.6],2.6,HOOF);
    return[fx,fy];
  }

  function ease(t){return t<0?0:t>1?1:t*t*(3-2*t)}
  function mix(a,b,t){return a+(b-a)*ease(t)}

  /* stomping: lift, hit the ground, scrape back, twice, then a rest */
  function stomp(t){
    var T=t%3.4,k=T<1.7?T%.85:9,a=0,b=0,hit=0;
    if(k<.26){a=mix(0,.95,k/.26);b=mix(0,-.75,k/.26)}
    else if(k<.36){a=mix(.95,.42,(k-.26)/.1);b=mix(-.75,.2,(k-.26)/.1)}
    else if(k<.66){a=mix(.42,-.32,(k-.36)/.3);b=mix(.2,-.42,(k-.36)/.3);hit=1-(k-.36)/.3}
    else if(k<.85){a=mix(-.32,0,(k-.66)/.19);b=mix(-.42,0,(k-.66)/.19)}
    return{a:a,b:b,hit:hit,strike:k>=.34&&k<.40};
  }

  function drawGoat(t,hop,call){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);g.translate(2,8);
    var st=reduce?{a:.7,b:-.5}:stomp(t),wind=reduce?0:Math.sin(t*7)*.6+Math.sin(t*11.3)*.4;
    if(hop>0){st={a:.7,b:-.3}}
    var breath=reduce?0:Math.sin(t*2.6)*.5,dy=breath*.6;
    var air=hop>0;
    /* far legs */
    leg(20,40,air?-.5:.05,air?-.9:-.05,FUR3);
    leg(39,41,air?.5:.08,air?.1:.02,FUR3,true);
    /* tail, blown to the left */
    shape([13,30+dy,8-wind,25+dy+wind,4-wind,26+dy+wind*1.5,7,30+dy,12,34+dy],FUR2);
    shape([13,30+dy,8-wind,25+dy+wind,8,28+dy],FUR);
    /* body with a shaggy lower edge */
    blob(20,34+dy,9,8.5,FUR);blob(30,34.5+dy,12,8,FUR);blob(38,33+dy,7.5,8.5,FUR);
    var hem=[12,37];for(var i=0;i<=10;i++)hem.push(12.5+i*3+(i%2?-1.6-wind*.5:0),i%2?46.5+dy+(i%4===1?1:0):41+dy);
    hem.push(45,35);shape(hem,FUR2);
    blob(28,33+dy,15,6.8,FUR);
    /* wool curls */
    [[18,33],[25,36],[32,32],[24,30],[37,37]].forEach(function(p){line([p[0],p[1]+dy,p[0]+1.6,p[1]+1.2+dy,p[0]+3.2,p[1]+dy],1,FUR2)});
    /* near back leg */
    leg(17,41,air?-.7:-.08,air?-1:.1,FUR);
    /* near front leg: the one that stomps */
    leg(41,40+dy*.5,st.a,st.b,FUR,true);

    /* head and neck turn a little around the shoulder */
    var nod=reduce?0:Math.sin(t*1.9)*.05+Math.sin(t*.83)*.045+st.a*.07;
    if(call>0)nod=-.24+Math.sin(t*34)*.03;
    g.translate(40,30+dy);g.rotate(nod);g.translate(-40,-30);
    shape([33,33,38,20,43,14,50,19,47,30,44,38,37,38],FUR);
    shape([33,33,36,25,38,27,37,36],FUR2);
    /* neck fringe, blown left */
    line([46,31,43-wind,35+wind*.5],2,FUR2);
    /* red collar with a gold bell */
    line([37.5,25.5,42,28.5,48,27.5],2.6,RED);line([37.5,27,42,30],1,RED2);
    blob(46.5,31,2.2,2.2,GOLD);line([46.5,32.6,46.8,32.8],1,GOLD2);
    /* far horn, then the head */
    line([45,12,43.5,6.5,39,3,34.5,3.2],2.6,HORN2);
    var nose=reduce?0:Math.sin(t*1.9)*.04;
    g.translate(45,16);g.rotate(.2+nose);g.translate(-45,-16);
    blob(46,15.5,6.2,5.2,FUR);
    if(call>0)shape([49,18,57,20.5,55,23.5,48,21.5],FUR2);      /* open mouth */
    if(call>0)shape([51,17.8,56.5,18.6,54.5,21,50.5,20],RED2);
    shape([47,11,57.5,13.6,58.6,16,57,18.4,48,20.2],FUR);
    shape([54.8,13.2,58.4,14.2,58.8,16.4,57,18.4,54.6,18.6],PINK);
    line([57,15.4,57.1,15.5],1,DARK);
    if(!(call>0))line([52.5,18.2,56,17.4],1,FUR3);
    /* beard in the wind */
    shape([48,19.4,52.5,19.6,49-wind,25+wind*.4,44.5-wind*1.6,27.4+wind,46.6,23],FUR2);
    /* ear, blown back */
    shape([42.6,12.6,37+wind*.3,12.4+wind,33.4,15.2+wind*1.6,37.5,16.8+wind,42.4,16],FUR2);
    shape([41,13.6,37,14+wind,35.4,15.3+wind*1.3,39,15.4],PINK);
    /* near horn */
    line([46,11,45,5,41,1,36,.2,32.5,2],3.2,HORN);
    line([45.6,8,43.4,8.6],1,HORN2);line([44.6,4.4,42.8,5.6],1,HORN2);line([41,1.4,40.4,3],1,HORN2);
    /* eye: closes for a moment now and then */
    var blink=!reduce&&(t%4.3)<.13;
    if(blink||call>0)line([48,13.4,50.4,13.6],1.1,DARK);
    else{line([48.8,12.8,48.8,14],1.9,DARK);g.fillStyle='#fff';g.fillRect(49,12,1,1)}
    g.setTransform(1,0,0,1,0,0);

    /* every soft pixel becomes one clean colour, then a dark outline goes around */
    var im=g.getImageData(0,0,GW,GH),d=im.data,n=GW*GH,on=new Uint8Array(n),k,p,q,best,bd;
    for(k=0;k<n;k++){
      p=k*4;if(d[p+3]<120){d[p+3]=0;continue}
      on[k]=1;bd=1e9;
      for(q=0;q<PAL.length;q++){var e=PAL[q],dr=e[0]-d[p],dg=e[1]-d[p+1],db=e[2]-d[p+2],m=dr*dr+dg*dg+db*db;if(m<bd){bd=m;best=e}}
      d[p]=best[0];d[p+1]=best[1];d[p+2]=best[2];d[p+3]=255;
    }
    for(k=0;k<n;k++){
      if(on[k])continue;var x=k%GW;
      if((x>0&&on[k-1])||(x<GW-1&&on[k+1])||on[k-GW]||on[k+GW]){p=k*4;d[p]=30;d[p+1]=24;d[p+2]=26;d[p+3]=255}
    }
    g.putImageData(im,0,0);
    return st;
  }

  /* ---------- lanterns ---------- */
  function drawLantern(p,t){
    var x=p.x,y=ground(x)+2,top=y-p.h,sx=Math.sin(p.a),cy=Math.cos(p.a);
    ctx.fillStyle=WOOD;ctx.fillRect(x,top,2,p.h);ctx.fillStyle=WOOD2;ctx.fillRect(x+1,top+1,1,p.h-1);
    ctx.fillStyle=WOOD;ctx.fillRect(x-6,top,9,1);
    ctx.fillStyle=SNOW;ctx.fillRect(x-5,top-1,7,1);
    var hx=x-5,hy=top+1;
    /* soft light around it */
    var lx=hx+sx*6,ly=hy+cy*6,glow=.08+(reduce?0:Math.sin(t*5+p.n*2)*.02);
    ctx.globalAlpha=glow;ctx.fillStyle='#ff5a3c';ctx.globalCompositeOperation='lighter';
    [11,9,6].forEach(function(r){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j));ctx.fillRect(Math.round(lx)-w,Math.round(ly)+j,w*2+1,1)}});
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    /* each row of the lantern is moved sideways, so it swings */
    var rows=[[1,WOOD2],[1,WOOD2],[3,GOLD],[5,0],[7,0],[9,0],[9,0],[9,0],[7,0],[5,0],[3,GOLD],[1,GOLD2],[1,RED],[1,RED],[1,RED2]];
    rows.forEach(function(r,i){
      var bend=i>10?(i-10)*sx*.7:0,cx=Math.round(hx+sx*i+bend),yy=hy+i,h=(r[0]-1)/2;
      if(r[1]){ctx.fillStyle=r[1];ctx.fillRect(cx-h,yy,r[0],1);return}
      ctx.fillStyle=RED;ctx.fillRect(cx-h,yy,r[0],1);
      ctx.fillStyle=RED2;ctx.fillRect(cx+h,yy,1,1);ctx.fillRect(cx-h,yy,1,1);
      ctx.fillStyle=RED3;ctx.fillRect(cx-1,yy,1,1);
      if(i>4&&i<8){ctx.fillStyle=GOLD;ctx.fillRect(cx,yy,1,1)}
    });
  }

  /* ---------- wind ---------- */
  var gusts=[],nextGust=.2,bits=[];
  var WIND=['#f7d154','#fff0b0'];
  /* a cartoon gust: a long wavy line that ends in a curl */
  function newGust(){
    var small=S<=2,len=small?70+Math.random()*30:95+Math.random()*60,y=peakY-(small?50:78)+Math.random()*(small?58:84);
    var x=W+4-Math.random()*(small?20:50),pts=[],a=Math.random()*6,i,up=Math.random()<.6?1:-1,r=(small?5:7)+Math.random()*4;
    for(i=0;i<len;i++)pts.push([x-i,y+Math.sin(i*.055+a)*3.2]);
    var e=pts[pts.length-1],n=Math.round(r*8.5);
    for(i=1;i<=n;i++){var q=i/n,ang=q*Math.PI*1.75,rr=r*(1-q*.55);pts.push([e[0]-Math.sin(ang)*rr,e[1]-up*(r-Math.cos(ang)*rr)])}
    gusts.push({p:pts,at:0,tail:small?52:78,s:small?95:130});
  }
  function drawGusts(dt){
    gusts=gusts.filter(function(q){
      q.at+=q.s*dt;var n=q.p.length;
      var col=WIND;
      for(var i=Math.max(0,Math.floor(q.at-q.tail));i<Math.min(n,q.at);i++){
        var k=(i-(q.at-q.tail))/q.tail;
        var e=i/n,thick=k>.3&&e<.93?2:1;                       /* thin tail, thick front */
        ctx.globalAlpha=.9*Math.min(1,k*1.5);
        ctx.fillStyle=col[k>.75?1:0];ctx.fillRect(Math.round(q.p[i][0]),Math.round(q.p[i][1]),1,thick);
      }
      ctx.globalAlpha=1;
      return q.at-q.tail<n;
    });
  }

  /* ---------- flying paper lanterns: glow, rise slowly and drift with the wind ---------- */
  var sky=[],skyLeft=0,skyNext=0;
  var skyGap=.35,festival=root.classList.contains('lanterns');
  /* few = together with the fireworks, so only some, one after another */
  function flyLanterns(few){skyLeft=few?(S<=2?7:11):(S<=2?16:26);skyGap=few?.9:.35;skyNext=few?.3:0}
  function drawSky(t,dt){
    skyNext-=dt;
    if(skyLeft>0&&skyNext<=0){
      var big=Math.random()<.45;skyLeft--;skyNext=skyGap*(1+Math.random()*1.4);
      if(festival&&skyLeft<10){skyLeft=10;skyGap=1.3}        /* Lantern Festival: they keep coming all night, but calmer */
      sky.push({x:W*(.12+Math.random()*1.0),y:H+8,v:(big?13:8.5)*(H/256+.35)+Math.random()*2,big:big,p:Math.random()*6});
    }
    sky=sky.filter(function(l){
      l.y-=l.v*dt;l.x-=(l.big?4.5:3)*dt;
      var x=Math.round(l.x+Math.sin(t*.9+l.p)*2),y=Math.round(l.y),w=l.big?4:2,h=l.big?9:6,flick=.85+Math.sin(t*9+l.p*5)*.15;
      var dim=(l.big?1:.7)*Math.min(1,(l.y-14)/22)*Math.min(1,Math.max(.02,(H+2-l.y)/14));   /* fades in at the bottom, out at the top */
      if(dim<=0)return false;
      if(Math.abs(x-W/2)<(S<=2?W*.36:W*.21)&&y>H*.2&&y<H*.84)l.d=Math.max(.3,(l.d||1)-dt*1.5);else l.d=Math.min(1,(l.d||1)+dt*1.5);
      dim*=l.d;                                              /* fainter behind the name and text */
      ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ff8a3c';
      [w+6,w+3].forEach(function(q){ctx.globalAlpha=.055*flick*dim;for(var j=-q;j<=q;j++){var k=Math.round(Math.sqrt(q*q-j*j));ctx.fillRect(x-k,y+Math.round(h/2)+j,k*2+1,1)}});
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=dim;
      for(var j=0;j<h;j++){                                  /* round top, a little narrower at the bottom, brightest near the flame */
        var k=j===0?w-1:j>=h-1?w-1:w;
        ctx.fillStyle=j<h*.35?'#c9402c':j<h*.7?'#ee6a35':'#ffa94d';ctx.fillRect(x-k,y+j,k*2+1,1);
      }
      ctx.fillStyle=WOOD2;ctx.fillRect(x-w+1,y+h,w*2-1,1);
      ctx.globalAlpha=dim*flick;ctx.fillStyle='#fff0b0';ctx.fillRect(x-(l.big?1:0),y+h-2,l.big?3:1,2);
      ctx.globalAlpha=1;
      return true;
    });
  }

  /* ---------- the baby goat on the S ---------- */
  var spot=document.querySelector('h1 .hat'),kid=document.createElement('canvas'),kc=kid.getContext('2d'),kidSay=document.createElement('b');
  var kidAt=-9,sparks=[],popped=true,reply=0,kidHide=0;
  kid.width=22;kid.height=20;kid.className='kid';kidSay.className='bub kidb';
  if(spot){spot.appendChild(kid);spot.appendChild(kidSay)}
  function drawKid(t){
    if(!spot)return;
    if(jumps>0&&t-kidAt>.72){jumps--;kidAt=t}               /* midnight: a few jumps in a row, paper only on the first */
    var k=t-kidAt,call=k<.8,rest=t%6.2;
    /* now and then two tiny hops by himself, a big one when clicked */
    var up=k<.5?Math.sin(k/.5*Math.PI)*9:(!reduce&&rest<.5)?Math.abs(Math.sin(rest/.25*Math.PI))*2.4:0;
    var air=up>1,wag=!reduce&&t%2.6<1.1?Math.round(Math.sin(t*22)):0,nod=reduce?0:(Math.sin(t*1.7)>.55?1:0),ear=!reduce&&Math.sin(t*6)>.3?1:0;
    if(call||air)nod=0;
    var q=function(x,y,w,h,c){kc.fillStyle=c;kc.fillRect(x,y,w,h)};
    kc.clearRect(0,0,22,20);
    /* far legs */
    q(air?8:7,14,2,4,FUR3);q(air?14:11,14,2,4,FUR3);q(air?8:7,18,2,1,HOOF);q(air?15:11,18,2,1,HOOF);
    /* tail */
    q(3+wag,8,2,2,FUR);q(4,9,2,2,FUR2);
    /* body */
    q(5,10,9,5,FUR);q(6,9,8,1,FUR);q(5,14,9,1,FUR2);q(8,11,2,1,FUR2);q(6,12,1,1,FUR2);
    /* near legs */
    if(air){q(4,15,2,2,FUR);q(3,16,2,2,FUR);q(2,18,2,1,HOOF);q(13,14,2,2,FUR);q(14,15,2,2,FUR);q(16,16,2,1,HOOF)}
    else{q(5,15,2,4,FUR);q(5,19,2,1,HOOF);q(12,15,2,4,FUR);q(12,19,2,1,HOOF);q(7,18,2,1,FUR3);q(7,19,2,1,HOOF);q(10,18,2,1,FUR3);q(10,19,2,1,HOOF)}
    /* neck, collar and bell */
    q(11,7,4,4,FUR);q(11,9,5,1,RED);q(15,10,1,1,GOLD);
    /* head */
    var y=2+nod;
    q(12,y-1,1,2,HORN);q(14,y-1,1,2,HORN);
    q(11,y+1,7,6,FUR);q(12,y,5,1,FUR);
    q(17,y+3,3,3,FUR);q(19,y+3,1,2,PINK);q(17,y+6,2,1,FUR2);
    q(8,y+2+ear,4,2,FUR2);q(9,y+3+ear,2,1,PINK);
    if(call)q(17,y+5,3,2,RED2);
    if(!reduce&&t%3.7<.12)q(15,y+3,2,1,DARK);else{q(15,y+2,1,2,DARK);q(16,y+2,1,1,'#ffffff')}
    kid.style.transform='translate3d(0,'+(-up/20*100).toFixed(1)+'%,0)';
  }
  /* he jumps and red paper pops, like a firecracker */
  var jumps=0;
  function kidJump(times){kidAt=clock;popped=false;jumps=(times||1)-1}
  function kidTalk(){
    if(clock-kidAt<1)return;
    kidJump();kidSay.textContent='Meh!';kidSay.classList.add('on');
    clearTimeout(kidHide);kidHide=setTimeout(function(){kidSay.classList.remove('on')},1300);
    clearTimeout(reply);reply=setTimeout(function(){speak('Baaaa!')},750);      /* the big goat answers */
    if(reduce)draw(clock);
  }
  function drawBurn(t,dt){
    if(!popped&&spot){
      popped=true;
      var b=spot.getBoundingClientRect(),c=can.getBoundingClientRect(),x=(b.left+b.width*.45-c.left)/S,y=(b.top+b.height*.8-c.top)/S;
      for(var i=0;i<(S<=2?46:80);i++){
        var a=-Math.PI*Math.random(),v=18+Math.random()*62,paper=Math.random()<.62;
        sparks.push({x:x+(Math.random()-.5)*8,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:paper?1.2+Math.random()*.7:.3+Math.random()*.3,paper:paper,c:paper?[RED,RED2,GOLD][Math.random()*3|0]:(Math.random()<.5?GOLD:'#fff6d0')});
      }
    }
    sparks=sparks.filter(function(p){
      p.l-=dt;p.vy+=(p.paper?34:70)*dt;p.vx*=1-(p.paper?2.2:1.2)*dt;if(p.paper){p.vx-=16*dt;p.vy=Math.min(p.vy,20)}
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      ctx.globalAlpha=Math.max(0,Math.min(1,p.l*3));ctx.fillStyle=p.c;ctx.fillRect(p.x|0,p.y|0,p.paper&&(t*8+p.x|0)%2?2:1,1);
      return p.l>0;
    });
    ctx.globalAlpha=1;
  }

  /* ---------- one picture ---------- */
  var last=0,lifted=0,hopAt=-9,callAt=-9,struck=false;
  function draw(t){
    var dt=Math.min(.1,Math.max(0,t-last));last=t;
    ctx.clearRect(0,0,W,H);
    drawKid(t);
    var i,f;
    ctx.save();ctx.clip(open);
    /* snow behind the mountain */
    ctx.fillStyle='#e6eef6';
    for(i=0;i<flakes.length;i++){
      f=flakes[i];
      f.x-=(26+f.s*30)*dt;f.y+=(7+f.s*7+Math.sin(t*2+f.p)*5)*dt;
      if(f.x<0){f.x=W+Math.random()*8;f.y=Math.random()*H}
      if(f.y>H)f.y=0;
      /* fainter behind the name, so the text stays easy to read */
      ctx.globalAlpha=(f.x<W*.7?.28:.7)*Math.min(1,(H-f.y)/16);
      ctx.fillRect(f.x|0,f.y|0,1,1);
    }
    ctx.globalAlpha=1;
    if(!reduce)drawSky(t,dt);
    ctx.restore();
    ctx.drawImage(hill,0,0);
    if(!reduce){                                             /* wind: in front of the mountain, behind the lanterns and the goat */
      nextGust-=dt;if(nextGust<=0){newGust();nextGust=.75+Math.random()*1.1}
      drawGusts(dt);
    }
    posts.forEach(function(p){
      if(!reduce){
        var push=-.2+Math.sin(t*1.3+p.n*1.7)*.16+Math.sin(t*3.1+p.n)*.07;
        p.v+=((push-p.a)*26-p.v*2.2)*dt;p.a+=p.v*dt;p.a=Math.max(-1,Math.min(.9,p.a));
      }else p.a=-.15;
      drawLantern(p,t);
    });

    var h=t-hopAt,hop=h<.55?Math.sin(h/.55*Math.PI)*9:0,st=drawGoat(t,hop,t-callAt<1.1?1:0);
    if(hop<=0||reduce)hop=0;
    var lift=Math.round(hop)*S;if(lift!==lifted){lifted=lift;bub.style.top=Math.round(sayY-lift)+'px'}   /* jumps with the goat */
    ctx.fillStyle=SNOW3;ctx.fillRect(peakX-13+(hop>4?3:0),peakY,31-(hop>4?6:0),1);   /* shadow */
    ctx.drawImage(gc,peakX-GX-10,Math.round(peakY-FY-hop)+1);

    if(!reduce){
      /* snow kicked up by the hoof */
      if(st.strike&&!struck)for(i=0;i<9;i++)bits.push({x:peakX+16+Math.random()*4,y:peakY-1,vx:-12-Math.random()*34+(i%3===0?30:0),vy:-16-Math.random()*26,l:.7});
      struck=!!st.strike;
      /* loose snow blown off the edge */
      if(Math.random()<dt*9)bits.push({x:peakX-16-Math.random()*20,y:peakY+Math.random()*8-1,vx:-34-Math.random()*22,vy:-6+Math.random()*8,l:1});
      ctx.fillStyle=SNOW;
      bits=bits.filter(function(b){
        b.l-=dt;b.vy+=60*dt*(b.l>.7?.3:1);b.vx-=30*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        ctx.globalAlpha=Math.max(0,Math.min(1,b.l*2.4));ctx.fillRect(b.x|0,b.y|0,1,1);
        return b.l>0;
      });
      ctx.globalAlpha=1;
      drawBurn(t,dt);
    }
  }

  /* ---------- run only while it can be seen, 30 pictures a second ---------- */
  var id=0,seen=true,running=false,clock=0,prev=0;
  function frame(now){
    if(!running)return;
    if(!root.classList.contains('lunar')){check();return}
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    clock+=Math.min(.1,(now-prev)/1000);prev=now;
    draw(clock);
  }
  function check(){
    var go=!reduce&&seen&&!document.hidden&&root.classList.contains('lunar');
    if(go===running)return;
    running=go;
    if(go){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);

  /* ---------- click ---------- */
  /* the bubble sits centred over the head, just above the horns, and never leaves the screen.
     On a phone it would touch the button, so there it goes beside the horns. */
  var sayY=0;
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
  function placeBubble(){sayY=settle(bub,goat,39,14,9,[18,-9],[56,2])}
  var SAY=['Baaaa!','Happy Lunar New Year!','Year of the Goat!','Meh-eh-eh!'],no=0,hide=0;
  goat.addEventListener('click',function(){speak(SAY[no++%SAY.length])});
  function speak(words){
    bub.textContent=words;placeBubble();bub.classList.add('on');
    clearTimeout(hide);hide=setTimeout(function(){bub.classList.remove('on')},2200);
    hopAt=callAt=clock;
    posts.forEach(function(p){p.v+=5+Math.random()*2});       /* the lanterns shake too */
    if(reduce)draw(clock);
  }
  /* clicking the baby must not start the name typing again */
  if(spot)spot.addEventListener('click',function(e){e.stopPropagation();kidTalk()});
  /* midnight: everything at once */
  function party(){kidJump(3);speak('Happy Lunar New Year!');flyLanterns(true)}
  root.addEventListener('midnight',function(){layout();party()});
  if(root.classList.contains('ny-go'))setTimeout(party,2600);   /* opened on the day itself: wait until the name is typed */
  if(festival)flyLanterns();

  var rz=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  layout();check();
  if(reduce)draw(0);
}
