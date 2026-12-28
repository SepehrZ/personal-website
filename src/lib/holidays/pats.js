/* St. Patrick's Day layer: a dancing leprechaun, a pot of gold, a rainbow and a frog under a hat.
   Only runs when html has the class "pats". Everything is drawn on one small canvas and shown bigger,
   so it stays pixel art. Text is set with textContent (page security rules). */
export function start(){
  var root=document.documentElement;
  if(!root.classList.contains('pats'))return;
  var $=function(id){return document.getElementById(id)};
  var can=$('pcan'),ctx=can.getContext('2d'),lep=$('lep'),pot=$('pot'),bub=$('lepSay'),hero=can.closest('.hero');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours ---------- */
  var G1='#8fdc6a',G2='#56b04a',G3='#36863c',G4='#23602f',G5='#173f24';
  var COAT='#2f9e4f',COAT2='#1f7038',COAT3='#58c874',SKIN='#f6c9a0',SKIN2='#dd9c74',BEARD='#e8762c',BEARD2='#b8521c',SHOE='#6b4226',DARK='#17201a',SOCK='#f2f0e6',GOLD='#f7d154',GOLD2='#c8952c',GOLD3='#fff3b8',IRON='#3a4048',IRON2='#23272d',IRON3='#5d6670';
  var BOW=['#e5484d','#f08a3c','#f7d154','#5bc466','#4aa3e0','#8a6bd8'];

  var S=3,W=1,H=1,footX=0,footY=0,potX=0,arc=50,hill=null,open=null,clovers=[];
  function noise(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
  /* a round hill, with a lower one behind it on the left */
  function ground(x){var d=(x-(footX+8))/62;return Math.round(footY+(d*d*13+Math.pow(Math.abs(d),3)*7)*(1))}
  function behind(x){var d=(x-(footX-74))/50;return Math.round(footY+22+d*d*15)}

  function drawHill(){
    hill=document.createElement('canvas');hill.width=W;hill.height=H;
    var g=hill.getContext('2d'),dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],edge=[],x,y;
    function dot(x,y,c){
      var fade=(H-y)/(S<=2?13:20);
      if(x<0||x>=W||y>=H||(fade<1&&dither[(y%4)*4+x%4]/16>=fade))return;
      g.fillStyle=c;g.fillRect(x,y,1,1);
    }
    for(x=0;x<W;x++){
      edge[x]=H;var b=behind(x);
      if(b<H){edge[x]=b;for(y=b;y<H;y++){var q=(x*3+y*7)%23;dot(x,y,y<b+1?G3:q===0?'#1d4d2a':G5)}
        if(x%9<7&&b+5<H){dot(x,b+7,'#4b5a55');dot(x,b+8,'#37433f')}}                /* an old stone wall */
    }
    for(x=0;x<W;x++){
      var top=ground(x);if(top>=H)continue;
      edge[x]=Math.min(edge[x],top);
      for(y=top;y<H;y++){
        var d=y-top,wave=Math.sin(x*.11+y*.05)*2,c=d<2?G1:d<6+wave?G2:d<17+wave*2?G3:G4;
        if(d>3&&noise(x*3.1+y*17.7)>.965)c=d<9?G1:G2;                              /* blades of grass */
        dot(x,y,c);
      }
      if(noise(x*5.3)>.62){dot(x,top-1,G1);if(noise(x*2.7)>.6)dot(x,top-2,G2)}       /* rough upper edge */
    }
    /* small flowers and clover patches */
    for(var i=0;i<26;i++){
      x=Math.round(footX-66+noise(i+3)*132);y=ground(x)+6+Math.round(noise(i*7.7)*30);
      if(y>H-6)continue;
      if(i%3===0){dot(x,y,'#fff');dot(x+2,y,'#fff');dot(x+1,y-1,'#fff');dot(x+1,y+1,'#fff');dot(x+1,y,GOLD)}
      else{dot(x,y,G1);dot(x+2,y,G1);dot(x+1,y-1,G1);dot(x+1,y+1,G2)}
    }
    open=new Path2D();open.moveTo(0,0);
    for(x=0;x<W;x++){open.lineTo(x,edge[x]);open.lineTo(x+1,edge[x])}
    open.lineTo(W,0);open.closePath();
  }

  function layout(){
    if(!root.classList.contains('pats'))return;
    var w=hero.clientWidth,h=hero.clientHeight;
    /* the biggest size where nobody stands on the name, the text or the button (the name is still being typed, so its width comes from the letter size) */
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function place(z,hi){S=z;W=Math.ceil(w/z);H=Math.ceil(h/z);footX=W-(z<=2?68:78);footY=H-hi;potX=footX+31;arc=z<=2?42:50}
    function free(z,hi){
      place(z,hi);
      var boxes=[[footX-20,footY-73,footX+20,footY+3],[potX-14,footY-27,potX+15,footY+6],[potX-arc-22,footY-arc-4,potX-arc+22,footY-arc+10]];   /* the leprechaun with hat and dancing legs, the pot, and the bright top of the rainbow; the hill and the rest of the rainbow may pass under the text */
      return boxes.every(function(a){                          /* picture dots to screen pixels; the canvas stands on the bottom edge */
        var l=a[0]*z,r=a[2]*z,t=h-(H-a[1])*z,d=h-(H-a[3])*z;
        return walls.every(function(b){return r<b[0]||l>b[2]||d<b[1]||t>b[3]});
      });
    }
    var fits=(w<720?[2,1.5]:[w>3200?7:w>2400?6:w>1700?4:3,2,1.5]).some(function(z){
      var most=Math.min(66,Math.round(Math.ceil(h/z)*.26));      /* the normal height first, then lower and lower; big pictures need at least 30, or the hill is only a flat strip */
      return (w<720?{2:[46,34],1.5:[34,24]}[z]:[most,66,58,52,46,40,34,30,24].filter(function(q){return q<=most&&(z<3||q>=30)})).some(function(hi){return free(z,hi)});
    });
    if(!fits)place(1.5,24);
    can.style.visibility=lep.style.visibility=pot.style.visibility=fits?'':'hidden';                     /* no room: never on top of the button */
    can.width=W;can.height=H;can.style.width=W*S+'px';can.style.height=H*S+'px';
    var small=S<=2;
    drawHill();
    clovers=[];var many=small?9:15;
    for(var i=0;i<many;i++)clovers.push({x:Math.random()*W,y:Math.random()*H,v:5+Math.random()*5,p:Math.random()*6,big:Math.random()<.4,d:1});
    lep.style.left=(footX-15)*S+'px';lep.style.top=(footY-56)*S+(h-H*S)+'px';lep.style.width=30*S+'px';lep.style.height=58*S+'px';
    pot.style.left=(potX-14)*S+'px';pot.style.top=(footY-27)*S+(h-H*S)+'px';pot.style.width=30*S+'px';pot.style.height=33*S+'px';
    draw(last);
  }

  /* ---------- the leprechaun: simple shapes that bend, turned into clean pixels ---------- */
  var GW=72,GH=82,CX=34,FY=72,gc=document.createElement('canvas');gc.width=GW;gc.height=GH;
  var g=gc.getContext('2d',{willReadFrequently:true});
  var PAL=[SHOE,COAT,COAT2,COAT3,SKIN,SKIN2,BEARD,BEARD2,DARK,SOCK,GOLD,GOLD2,'#ffffff','#c2483a'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function blob(x,y,rx,ry,c,a){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill()}
  function shape(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
  /* side = -1 left, 1 right. a = thigh, b = shin (0 = straight down, positive = outwards) */
  function leg(side,a,b,by){
    var x=CX+side*4,y=56+by,kx=x+side*Math.sin(a)*7.5,ky=y+Math.cos(a)*7.5,fx=kx+side*Math.sin(b)*7,fy=ky+Math.cos(b)*7;
    line([x,y,kx,ky],6,COAT2);line([kx,ky,fx,fy],3.6,SOCK);
    var toe=b>1?0:1;                                                              /* shoe with a gold buckle */
    line([fx,fy+1,fx+side*3.4*toe+side*1.2*(1-toe),fy+1+(toe?0:-2.6)],4,SHOE);line([fx+side*.6,fy-.4,fx+side*1.4,fy-.4],1.6,GOLD);
  }
  function arm(side,a,b,by){
    var x=CX+side*8,y=40+by,ex=x+side*Math.sin(a)*7,ey=y+Math.cos(a)*7,hx=ex+side*Math.sin(b)*6.4,hy=ey+Math.cos(b)*6.4;
    line([x,y,ex,ey,hx,hy],4.6,COAT);line([ex,ey,hx,hy],1.2,COAT3);blob(hx+side*Math.sin(b)*1.6,hy+Math.cos(b)*1.6,2.4,2.4,SKIN);
    return[hx,hy];
  }
  /* the jig: hop on one foot, kick with the other, twice each side, then a short rest */
  function pose(t){
    var p={by:0,la:.05,lb:0,ra:.05,rb:0,wa:.55,wb:-1.15,tilt:0,hop:0};
    if(reduce)return p;
    var T=t%5.2;
    if(T<3.6){
      var k=T/.45,n=Math.floor(k),f=k-n,kick=Math.sin(f*Math.PI),right=n%2===0,out=n%4<2;
      p.hop=Math.abs(kick)*3.4;p.tilt=(right?1:-1)*.05*kick;
      var a=out?.95*kick:.55*kick,b=out?.55*kick:-.95*kick;
      if(right){p.ra+=a;p.rb+=b;p.la-=.1*kick}else{p.la+=a;p.lb+=b;p.ra-=.1*kick}
    }else{p.by=Math.sin(t*3)*.4;if((t*3%2)<1&&T>4.1){p.rb=.35;p.ra=.2}}             /* resting, tapping a foot */
    return p;
  }
  function drawLep(t){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);
    var p=pose(t),k=t-hopAt,jump=!reduce&&k<.8,by=p.by;
    if(jump){                                                                      /* clicked: he jumps and clicks his heels */
      var u=k/.8,s=Math.sin(u*Math.PI);p.hop=s*13;p.tilt=.16*s;p.wa=.55+1.75*s;p.wb=-1.15+3.7*s;
      p.la=-.1+.55*s;p.lb=.1-1.5*s;p.ra=.1+1.15*s;p.rb=.1+.35*s;by=0;
    }
    var fy=FY-1-by;
    g.translate(CX,56);g.rotate(p.tilt);g.translate(-CX,-56);
    leg(-1,p.la,p.lb,by*0);leg(1,p.ra,p.rb,by*0);
    var toss=!jump&&t-tossAt<.5?Math.sin((t-tossAt)/.5*Math.PI):0;
    arm(-1,p.wa,p.wb,by);
    /* coat */
    shape([CX-8,36+by,CX+8,36+by,CX+10,48+by,CX+11.5,58+by*.5,CX+3,59,CX,56,CX-3,59,CX-11.5,58+by*.5,CX-10,48+by],COAT);
    shape([CX+4,37+by,CX+8,37+by,CX+11.5,58+by*.5,CX+6,58.6],COAT2);
    shape([CX-3.4,37+by,CX+3.4,37+by,CX+2.6,56,CX-2.6,56],'#ffffff');
    line([CX-9.4,50+by,CX+9.6,50+by],3,DARK);shape([CX-2.6,48+by,CX+2.6,48+by,CX+2.6,52.4+by,CX-2.6,52.4+by],GOLD);shape([CX-1,49.4+by,CX+1,49.4+by,CX+1,51+by,CX-1,51+by],DARK);
    line([CX,41+by,CX,41.1+by],1.5,GOLD2);line([CX,45+by,CX,45.1+by],1.5,GOLD2);
    arm(1,p.wa+toss*1.3,p.wb+toss*2.6,by);
    /* head, a little big for the body */
    var nod=reduce?0:Math.sin(t*3.5)*.05;
    g.translate(CX,36+by);g.rotate(nod);g.translate(-CX,-36);
    blob(CX-8.6,26,2.2,2.6,SKIN2);blob(CX+8.6,26,2.2,2.6,SKIN2);
    blob(CX,27,8.6,8.2,SKIN);
    /* beard: a full round one without a moustache in front of the smile */
    shape([CX-9.2,24.6,CX-7,28,CX-4.6,30.2,CX,29,CX+4.6,30.2,CX+7,28,CX+9.2,24.6,CX+10,31,CX+7.4,37,CX+3,40.6,CX,42,CX-3,40.6,CX-7.4,37,CX-10,31],BEARD);
    line([CX-6,34,CX-4.6,37.4],1,BEARD2);line([CX+6,34,CX+4.6,37.4],1,BEARD2);line([CX,37,CX,39.6],1,BEARD2);
    blob(CX,31.4,3.4,jump?2.6:1.5,'#c2483a');shape([CX-2.8,30.2,CX+2.8,30.2,CX+2.4,31.2,CX-2.4,31.2],'#ffffff');
    blob(CX,27.4,2.1,1.7,SKIN2);
    var blink=!reduce&&t%3.9<.13;
    if(blink||jump){line([CX-5,24.6,CX-4,23.8,CX-3,24.6],1.1,DARK);line([CX+3,24.6,CX+4,23.8,CX+5,24.6],1.1,DARK)}
    else{line([CX-4,23.6,CX-4,24.8],1.9,DARK);line([CX+4,23.6,CX+4,24.8],1.9,DARK)}
    line([CX-5.6,21.2,CX-3,20.6],1.3,BEARD2);line([CX+5.6,21.2,CX+3,20.6],1.3,BEARD2);
    /* hat; it lifts a little when he jumps */
    var up=jump?Math.sin(k/.8*Math.PI)*3.5:0;
    g.translate(0,-up);
    shape([CX-7.4,5,CX+7.4,5,CX+6.4,18,CX-6.4,18],COAT);shape([CX+3,5,CX+7.4,5,CX+6.4,18,CX+3,18],COAT2);
    shape([CX-6.8,13,CX+6.8,13,CX+6.5,17,CX-6.5,17],DARK);
    shape([CX-2.8,12.4,CX+2.8,12.4,CX+2.8,17.4,CX-2.8,17.4],GOLD);shape([CX-1.1,14,CX+1.1,14,CX+1.1,16,CX-1.1,16],DARK);
    line([CX-11,18.6,CX+11,18.6],3,COAT);line([CX-10.6,19.4,CX+10.6,19.4],1.2,COAT2);
    g.setTransform(1,0,0,1,0,0);
    /* every soft pixel becomes one clean colour, then a dark outline goes around */
    var im=g.getImageData(0,0,GW,GH),d=im.data,n=GW*GH,on=new Uint8Array(n),i,q,z,best,bd;
    for(i=0;i<n;i++){
      q=i*4;if(d[q+3]<120){d[q+3]=0;continue}
      on[i]=1;bd=1e9;
      for(z=0;z<PAL.length;z++){var e=PAL[z],dr=e[0]-d[q],dg=e[1]-d[q+1],db=e[2]-d[q+2],m=dr*dr+dg*dg+db*db;if(m<bd){bd=m;best=e}}
      d[q]=best[0];d[q+1]=best[1];d[q+2]=best[2];d[q+3]=255;
    }
    for(i=0;i<n;i++){
      if(on[i])continue;var x=i%GW;
      if((x>0&&on[i-1])||(x<GW-1&&on[i+1])||on[i-GW]||on[i+GW]){q=i*4;d[q]=16;d[q+1]=24;d[q+2]=18;d[q+3]=255}
    }
    g.putImageData(im,0,0);
    return p.hop;
  }

  /* ---------- rainbow: draws itself once, then stays, fainter towards the text ---------- */
  function drawBow(t){
    var grown=reduce?1:Math.min(1,Math.max(0,(t-.5)/1.6));if(grown<=0)return;
    var cx=potX-arc,cy=footY+2,to=Math.PI*(1-grown);                             /* from the far hill over to the pot */
    ctx.save();ctx.clip(open);
    for(var i=0;i<6;i++){
      var r=arc+6-i*2;ctx.fillStyle=BOW[i];
      /* the far end runs straight down behind the hill, so it never stops in the air */
      ctx.globalAlpha=.16;ctx.fillRect(Math.round(cx-r),cy+2,2,H);
      for(var s=0,n=Math.ceil(r*4);s<=n;s++){
        var a=Math.PI-(s/n)*(Math.PI-to),side=(1-Math.cos(a+Math.PI))/2;           /* 0 at the far end, 1 at the pot */
        side=(Math.cos(a)+1)/2;
        var shine=reduce?0:Math.max(0,1-Math.abs(side-((t*.22)%1.6-.2))*9)*.25;
        ctx.globalAlpha=.16+side*.5+shine;
        var x=Math.round(cx+Math.cos(a)*r),y=Math.round(cy-Math.sin(a)*r);
        if(x===drawBow.x&&y===drawBow.y)continue;drawBow.x=x;drawBow.y=y;
        ctx.clearRect(x,y,2,2);ctx.fillRect(x,y,2,2);
      }
    }
    ctx.restore();ctx.globalAlpha=1;
  }
  /* the arc itself never changes, so it is drawn on its own canvas and only redrawn while it grows or shines */
  var bowCan=document.createElement('canvas'),bowKey='';
  function bow(t){
    var key=reduce?'r':t<2.4?'g'+Math.round(t*30):Math.round(((t*.22)%1.6)*60)+'';
    if((t*.22)%1.6>1.3&&t>2.4)key='still';
    if(bowCan.width!==W||bowCan.height!==H){bowCan.width=W;bowCan.height=H;bowKey=''}
    if(key!==bowKey){bowKey=key;var keep=ctx;ctx=bowCan.getContext('2d');ctx.clearRect(0,0,W,H);drawBow(t);ctx=keep}
    ctx.drawImage(bowCan,0,0);
  }

  /* ---------- pot of gold ---------- */
  var COINS=[[-7,-19],[-3,-20],[1,-20],[5,-19],[-5,-22],[-1,-23],[3,-22],[0,-25],[-9,-17],[7,-17]];
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function drawPot(t){
    var y=ground(potX)+2,x=potX;
    ctx.globalAlpha=.10;ctx.fillStyle=GOLD;[17,13].forEach(function(r){for(var j=-r;j<=r;j++){var w=Math.round(Math.sqrt(r*r-j*j));ctx.fillRect(x-w,y-18+j,w*2+1,1)}});ctx.globalAlpha=1;
    COINS.forEach(function(c,i){rect(x+c[0]-1,y+c[1],5,3,i%2?GOLD:'#eab93a');rect(x+c[0],y+c[1]-1,3,5,i%2?GOLD:'#eab93a');rect(x+c[0],y+c[1],1,2,GOLD3);rect(x+c[0]+3,y+c[1]+1,1,2,GOLD2)});
    var rows=[11,11,9,11,12,12,12,12,12,11,11,10,9,7];
    rows.forEach(function(w,i){var yy=y-16+i;rect(x-w,yy,w*2+1,1,i<2?IRON3:IRON);rect(x+w-3,yy,4,1,IRON2);if(i>3&&i<10)rect(x-w+2,yy,2,1,IRON3)});
    rect(x-11,y-14,23,1,IRON2);rect(x-8,y-2,3,2,IRON2);rect(x+6,y-2,3,2,IRON2);
    /* a clover painted on the pot */
    rect(x-3,y-9,3,3,G2);rect(x+1,y-9,3,3,G2);rect(x-1,y-12,3,3,G2);rect(x,y-9,1,5,G2);
    if(reduce)return;
    /* sparkles on the coins */
    for(var i=0;i<3;i++){
      var k=(t*.8+i*.37)%1,c=COINS[(Math.floor(t*.8+i*.37)*3+i*4)%COINS.length],r=k<.5?Math.round(k*5):Math.round((1-k)*5);
      if(r<1)continue;ctx.fillStyle='#fff';ctx.fillRect(x+c[0]+1-r,y+c[1],r*2+1,1);ctx.fillRect(x+c[0]+1,y+c[1]-r,1,r*2+1);
    }
  }

  /* ---------- clovers in the air ---------- */
  function clover(x,y,big,turn,c,c2){
    ctx.fillStyle=c;
    if(big){if(turn){ctx.fillRect(x-3,y-1,3,3);ctx.fillRect(x+1,y-1,3,3);ctx.fillRect(x-1,y-4,3,3)}else{ctx.fillRect(x-3,y-2,3,3);ctx.fillRect(x+1,y-1,3,3);ctx.fillRect(x-1,y-4,3,3)}ctx.fillStyle=c2;ctx.fillRect(x,y,1,3);ctx.fillRect(x+(turn?1:-1),y+3,1,1)}
    else{ctx.fillRect(x-2,y,2,2);ctx.fillRect(x+1,y,2,2);ctx.fillRect(x-1+(turn?1:0),y-2,2,2);ctx.fillStyle=c2;ctx.fillRect(x,y+1,1,3)}
  }
  function drawClovers(t,dt){
    clovers.forEach(function(q){
      q.y+=q.v*dt;q.x+=Math.sin(t*.9+q.p)*5*dt;
      if(q.y>H+5){q.y=-6;q.x=Math.random()*W}
      var text=Math.abs(q.x-W/2)<(S<=2?W*.38:W*.21)&&q.y>H*.15&&q.y<H*.86;
      q.d+=((text?.22:q.big?.85:.6)-q.d)*Math.min(1,dt*3);                          /* fainter behind the name and text */
      ctx.globalAlpha=q.d*Math.min(1,Math.max(0,(H-q.y)/14));
      clover(Math.round(q.x),Math.round(q.y),q.big,Math.sin(t*1.6+q.p)>0,q.big?G2:G3,G4);
    });
    ctx.globalAlpha=1;
  }

  /* ---------- the hat on the S and the frog under it ---------- */
  var spot=document.querySelector('h1 .hat'),fr=document.createElement('canvas'),fc=fr.getContext('2d'),frogSay=document.createElement('b');
  var frogAt=-9,frogHide=0,reply=0,bits=[],popped=true;
  fr.width=22;fr.height=32;fr.className='frog';frogSay.className='bub frogb';
  if(spot){spot.appendChild(fr);spot.appendChild(frogSay)}
  function drawFrog(t){
    if(!spot)return;
    var k=t-frogAt,rest=(t+2)%6.5,up=0,wide=k<1.5;
    if(k<1.5)up=k<.2?k/.2*12:k<1.15?12+Math.sin(k*14)*.6:Math.max(0,(1.5-k)/.35*12);     /* clicked: the hat flies up */
    else if(!reduce&&rest<1.7)up=Math.min(1,rest/.25,(1.7-rest)/.25)*5;                 /* now and then he peeks out */
    up=Math.round(up);
    var q=function(x,y,w,h,c){fc.fillStyle=c;fc.fillRect(x,y,w,h)};
    fc.clearRect(0,0,22,32);
    if(up>0){                                                                      /* the frog */
      q(5,27,12,4,G2);q(6,26,10,1,G2);q(4,29,14,2,G2);q(7,29,8,2,'#d5f8bf');q(3,31,4,1,G1);q(15,31,4,1,G1);q(8,31,6,1,G3);
      q(5,24,4,3,G2);q(13,24,4,3,G2);q(6,23,2,1,G1);q(14,23,2,1,G1);
      var look=wide?0:Math.sin(t*3)>0?1:0,shut=!wide&&rest>.8&&rest<.92;
      if(shut){q(6,25,2,1,G4);q(14,25,2,1,G4)}else{q(6,24,2,2,'#fff');q(14,24,2,2,'#fff');q(6+look,24,1,2,DARK);q(14+look,24,1,2,DARK)}
      if(wide)q(8,28,6,2,'#c2483a');else q(8,28,6,1,G4);
    }
    var y=31-up,tip=wide&&up>4?1:0;                                               /* the hat: brim, band, buckle */
    q(2,y-1,18,2,COAT);q(2,y,18,1,COAT2);
    q(6+tip,y-11,10,10,COAT);q(13+tip,y-11,3,10,COAT2);q(7+tip,y-10,1,6,COAT3);
    q(6,y-4,10,3,DARK);q(9,y-5,4,4,GOLD);q(10,y-4,2,2,DARK);
  }
  function popBits(){
    popped=true;var b=spot.getBoundingClientRect(),c=can.getBoundingClientRect(),x=(b.left+b.width*.5-c.left)/S,y=(b.top+b.height*.4-c.top)/S;
    for(var i=0;i<(S<=2?18:30);i++){var a=-Math.PI*Math.random(),v=16+Math.random()*46;bits.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-10,l:1.1+Math.random()*.6,c:[GOLD,G2,G1,GOLD2][i%4],leaf:i%3===0})}
  }
  function drawBits(t,dt){
    if(!popped&&spot)popBits();
    bits=bits.filter(function(b){
      b.l-=dt;b.vy+=(b.coin?110:60)*dt;if(!b.coin)b.vx*=1-1.4*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      ctx.globalAlpha=Math.max(0,Math.min(1,b.l*3));
      if(b.coin){                                                                 /* a spinning coin on its way to the pot */
        if(b.y>ground(potX)-18&&b.vy>0){for(var i=0;i<6;i++)bits.push({x:b.x,y:b.y,vx:(Math.random()-.5)*40,vy:-20-Math.random()*20,l:.4,c:GOLD3});return false}
        var w=Math.abs(Math.sin(t*16+b.p))*2|0;ctx.fillStyle=GOLD;ctx.fillRect((b.x|0)-w,(b.y|0)-1,w*2+1,4);ctx.fillStyle=GOLD3;ctx.fillRect(b.x|0,b.y|0,1,2);
      }else if(b.leaf)clover(b.x|0,b.y|0,false,Math.sin(t*9+b.x)>0,b.c,G3);
      else{ctx.fillStyle=b.c;ctx.fillRect(b.x|0,b.y|0,1,1)}
      return b.l>0;
    });
    ctx.globalAlpha=1;
  }
  /* one coin from his hand into the pot */
  function coin(){bits.push({x:footX+13,y:footY-34,vx:(potX-footX-13)/.92,vy:-34,l:3,coin:true,p:Math.random()*3});tossAt=clock}

  /* ---------- one picture ---------- */
  var last=0,lifted=0,hopAt=-9,tossAt=-9,nextToss=4.2;
  function draw(t){
    var dt=Math.min(.1,Math.max(0,t-last));last=t;
    ctx.clearRect(0,0,W,H);
    drawFrog(t);
    bow(t);
    ctx.save();ctx.clip(open);drawClovers(t,dt);ctx.restore();
    ctx.drawImage(hill,0,0);
    drawPot(t);
    var hop=drawLep(t),lift=t-hopAt<.8?Math.round(hop)*S:0;
    if(lift!==lifted){lifted=lift;bub.style.top=Math.round(sayY-lift)+'px'}          /* the bubble jumps with him */
    ctx.globalAlpha=.35;rect(footX-9+(hop>5?3:0),footY+1,20-(hop>5?6:0),1,G5);ctx.globalAlpha=1;
    ctx.drawImage(gc,footX-CX,Math.round(footY-FY-hop));
    if(!reduce){
      if(t>nextToss){nextToss=t+5.2;coin()}
      drawBits(t,dt);
    }
  }

  /* ---------- run only while it can be seen, 30 pictures a second ---------- */
  var id=0,seen=true,running=false,clock=0,prev=0;
  function frame(now){
    if(!running)return;
    if(!root.classList.contains('pats')){check();return}
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    clock+=Math.min(.1,(now-prev)/1000);prev=now;draw(clock);
  }
  function check(){
    var go=!reduce&&seen&&!document.hidden&&root.classList.contains('pats');
    if(go===running)return;
    running=go;
    if(go){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  /* a page left open: take everything away when the days are over */
  setInterval(function(){
    var q=window.season;
    if(q&&!q.preview&&q.look(new Date())!=='pats'){root.classList.remove('pats');window.dispatchEvent(new Event('resize'))}
  },30000);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);

  /* ---------- clicks ---------- */
  var SAY=["Happy St. Patrick's Day!","May luck find you!","Dance with me!","Lucky you stopped by!"],no=0,
      GRUMPY=["Hands off my gold!","I counted those coins!","Hey! I saw that!","One coin? Nice try!","Get your own rainbow!","That took me 300 years!"],gno=0,hide=0,sayY=0;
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
  function placeBubble(){sayY=settle(bub,lep,15,14,13,[-2,-1],[31,-14])}
  function speak(words,spill){
    bub.textContent=words;placeBubble();bub.classList.add('on');
    clearTimeout(hide);hide=setTimeout(function(){bub.classList.remove('on')},2300);
    hopAt=clock;
    if(reduce)draw(clock);else if(!spill)coin();
    else for(var i=0;i<7;i++)bits.push({x:potX-6+i*2,y:footY-24,vx:(i-3)*5,vy:-46-Math.random()*26,l:3,coin:true,p:i});   /* the coins jump and fall back in */
  }
  lep.addEventListener('click',function(){speak(SAY[no++%SAY.length])});
  pot.addEventListener('click',function(){speak(GRUMPY[gno++%GRUMPY.length],true)});
  if(spot)spot.addEventListener('click',function(e){
    e.stopPropagation();                                                          /* must not start the name typing again */
    if(clock-frogAt<.5&&!reduce)return;
    frogAt=clock;popped=reduce;frogSay.textContent='Ribbit!';frogSay.classList.add('on');
    clearTimeout(frogHide);frogHide=setTimeout(function(){frogSay.classList.remove('on')},1400);
    clearTimeout(reply);reply=setTimeout(function(){speak("That's my spare hat!")},120);
    if(reduce)draw(clock);
  });

  var rz=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  layout();check();
  if(reduce)draw(3);
}
