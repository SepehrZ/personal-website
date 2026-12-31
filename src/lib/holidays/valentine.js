/* Valentine's Day layer: a penguin brings his partner pebbles, one by one, until they make a heart on the snow.
   A chick stands on the name. Only runs when html has the class "valentine". Everything is drawn on one small
   canvas and shown bigger, so it stays pixel art. Text is set with textContent (page security rules). */
export function start(){
  var root=document.documentElement;
  if(!root.classList.contains('valentine'))return;
  /* the thin box around a button is only for people who use the Tab key. Other keys and the mouse never show it */
  document.addEventListener('keydown',function(e){if(e.key==='Tab')root.classList.add('tabs')},true);
  document.addEventListener('pointerdown',function(){root.classList.remove('tabs')},true);
  var $=function(id){return document.getElementById(id)};
  var can=$('vcan'),ctx=can.getContext('2d'),she=$('pengA'),he=$('pengB'),nest=$('nest'),sheSay=$('pengASay'),heSay=$('pengBSay'),hero=can.closest('.hero');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours ---------- */
  var BODY='#4a5d8a',BODY2='#36466c',BODY3='#7088b8',WHITE='#fbf6f1',WHITE2='#d9d3e0',BEAK='#f5a03c',BEAK2='#cf7424',EYE='#161a28',BLUSH='#f59ab0',RED='#e2445c',RED2='#a92c46',PINK='#ff8fb0',PINK2='#e0608a';
  var S1='#eef4fb',S2='#cddbec',S3='#a5b9d3',S4='#6f88a9',S5='#3d5273';
  var STONES=[['#e8a0b4','#ffd3de','#b56a82'],['#b9a2dc','#e2d5f5','#8470ab'],['#d8dbe6','#ffffff','#979db3'],['#f0b48c','#ffdcc2','#bb7f5b']];

  var asleep=false,S=3,W=1,H=1,footX=0,footY=0,homeA=0,homeB=0,hill=null,open=null,air=[];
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
      edge[x]=H;
    }
    for(x=0;x<W;x++){
      var top=ground(x);if(top>=H)continue;
      edge[x]=Math.min(edge[x],top);
      for(y=top;y<H;y++){
        var q=y-top,wave=Math.sin(x*.09+y*.05)*2.5,c=q<2?S1:q<8+wave?S2:q<20+wave*2?S3:q<32+wave?S4:S5;
        if(q>2&&noise(x*3.1+y*17.7)>.975)c=q<14?'#ffffff':S2;                       /* snow that shines */
        dot(x,y,c);
      }
      if(noise(x*5.3)>.7)dot(x,top-1,S1);
    }
    open=new Path2D();open.moveTo(0,0);
    for(x=0;x<W;x++){open.lineTo(x,edge[x]);open.lineTo(x+1,edge[x])}
    open.lineTo(W,0);open.closePath();
  }

  /* one canvas dot must be a whole number of real screen pixels, or the pixels get uneven */
  function sharp(list){var d=window.devicePixelRatio||1,out=[];list.forEach(function(z){z=Math.max(1,window.innerWidth<960?Math.floor(z*d+.01):Math.round(z*d))/d;if(out.indexOf(z)<0)out.push(z)});return out}
  function layout(){
    if(!root.classList.contains('valentine'))return;
    asleep=getComputedStyle(can.parentNode).display==='none';if(asleep){check();return}
    var W0=W,H0=H,X0=footX,Y0=footY;
    var w=hero.clientWidth,h=hero.clientHeight;
    /* the biggest size where nobody stands on the name, the text or the button */
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function place(z,hi){S=z;W=Math.ceil(w/z);H=Math.ceil(h/z);footX=W-(z<=2.5?44:58);footY=H-hi;homeA=footX-16;homeB=footX+16}
    function free(z,hi,talk){
      place(z,hi);
      var a=[footX-31,footY-47-talk/z,footX+31,footY+3],l=a[0]*z,r=a[2]*z,t=h-(H-a[1])*z,d=h-(H-a[3])*z;
      return walls.every(function(b){return r<b[0]||l>b[2]||d<b[1]||t>b[3]});
    }
    /* on phones the speech bubble must fit under the button too; if that is impossible, only the penguins must fit */
    var fits=(w<960?[62,0]:[0]).some(function(talk){return sharp(w<720?(talk?[2.5,2,1.5]:[1.5,2,1]):w<960?[2.5,2,1.5]:[w>3200?8:w>2400?7:w>1700?5:4,3.5,3,2.5,2,1.5]).some(function(z){
      var most=Math.min(60,Math.round(Math.ceil(h/z)*.24));
      return (w<720?(z>=1.9?[40,32]:[34,28]):[most,60,54,48,42,36,30].filter(function(q){return q<=most||q===30})).some(function(hi){return free(z,hi,talk)});
    })});
    if(!fits)place(1.5,28);
    can.style.visibility=she.style.visibility=he.style.visibility=nest.style.visibility=fits?'':'hidden';
    can.width=W;can.height=H;can.style.width=W*S+'px';can.style.height=H*S+'px';
    drawHill();
    var hl=hero.querySelector('.hl');if(hl)hl.style.bottom=(low()+8)*S+'px';          /* the two small lines stay above the ground */
    /* after a change of size everything keeps its place in the scene */
    var many=S<=2.5?9:16;air.length=Math.min(air.length,many);air.forEach(function(q){q.x*=W/W0;q.y*=H/H0});
    bits.forEach(function(b){var dx=footX-X0,dy=footY-Y0;if(b.a){b.a=[b.a[0]+dx,b.a[1]+dy];b.b=[b.b[0]+dx,b.b[1]+dy]}else{b.x+=dx;b.y+=dy;if(b.to)b.to=[b.to[0]+dx,b.to[1]+dy]}});
    for(var i=air.length;i<many;i++)air.push({x:Math.random()*W,y:Math.random()*H,v:4+Math.random()*5,p:Math.random()*6,big:Math.random()<.4,d:.4});
    var off=h-H*S;
    function area(el,x,y,ww,hh){el.style.left=x*S+'px';el.style.top=y*S+off+'px';el.style.width=ww*S+'px';el.style.height=hh*S+'px'}
    area(she,homeA-14,footY-45,28,47);area(he,homeB-14,footY-45,28,47);area(nest,footX-14,footY+4,28,22);
    if(phase==='love'||phase==='joy'||phase==='give')heX=homeB;
    moon=null;draw(last);check();
  }

  /* ---------- the penguins: simple shapes that bend, turned into clean pixels ---------- */
  var GW=60,GH=64,CX=30,FY=57,gc=document.createElement('canvas');gc.width=GW;gc.height=GH;
  var g=gc.getContext('2d',{willReadFrequently:true});
  var PAL=[BODY,BODY2,BODY3,WHITE,WHITE2,BEAK,BEAK2,EYE,BLUSH,RED,RED2,PINK,PINK2,'#e8a0b4','#ffd3de'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function blob(x,y,rx,ry,c,a){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill()}
  function shape(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
  /* o: x, face (1 right, -1 left), girl, tilt, step, wing (0 down .. 1 up), bow, hop, glad, blink, stone */
  function penguin(o){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);
    if(o.face<0){g.translate(GW,0);g.scale(-1,1)}
    var st=o.step||0,wing=o.wing||0,bow=o.bow||0,sit=o.sit||0;
    var tilt=(o.tilt||0)*o.face;
    /* feet stay flat on the snow, the body rocks above them */
    blob(CX-5,FY-1-Math.max(0,st)*2.6,4.4,2,BEAK);blob(CX+5.4,FY-1-Math.max(0,-st)*2.6,4.4,2,BEAK);
    g.translate(CX,FY);g.rotate(tilt+bow*.2);g.translate(-CX,-FY);
    shape([CX-9,FY-7,CX-15,FY-2.5,CX-6,FY-2.4],BODY2);                             /* tail */
    var a=.32+wing*1.75,fx=function(s){return CX+s*10};
    line([fx(1)-1,FY-22,fx(1)-1+Math.sin(a)*11,FY-22+Math.cos(a)*11],4.6,BODY2);    /* far wing */
    blob(CX,FY-15,11.8,13.6,BODY);blob(CX,FY-22,10,9,BODY);
    blob(CX+1.6,FY-12.6,8.9,11.4,WHITE);blob(CX+5.2,FY-8,5,6.6,WHITE2);blob(CX+1.2,FY-12.8,7.6,10.8,WHITE);
    line([fx(-1)+1,FY-22,fx(-1)+1-Math.sin(a)*11.5,FY-22+Math.cos(a)*11.5],5,BODY);   /* near wing */
    line([fx(-1)+.4,FY-21,fx(-1)+.4-Math.sin(a)*9,FY-21+Math.cos(a)*9],1.2,BODY3);
    /* head */
    g.translate(bow*4.5,bow*5);
    var y=FY-33;
    blob(CX,y,10.6,9.6,BODY);blob(CX-4.5,y-4.6,3,2,BODY3,-.6);
    blob(CX-2.2,y+.4,4.7,4.8,WHITE);blob(CX+5.4,y+.4,4.6,4.8,WHITE);shape([CX-6.4,y+2,CX+9.6,y+2,CX+1.8,y+8.6],WHITE);     /* a heart shaped face */
    if(o.blink||o.glad){line([CX-3.8,y+1,CX-2.6,y,CX-1.4,y+1],1.2,EYE);line([CX+5,y+1,CX+6.2,y,CX+7.4,y+1],1.2,EYE)}
    else{line([CX-2.6,y-.4,CX-2.6,y+1],2,EYE);line([CX+6.2,y-.4,CX+6.2,y+1],2,EYE)}
    blob(CX-4.8,y+4,1.9,1.2,BLUSH);blob(CX+8,y+4,1.6,1.2,BLUSH);
    shape([CX-.4,y+2.2,CX+4.6,y+2.2,CX+2.4,y+5.8],BEAK);line([CX+1,y+4.6,CX+3.4,y+4.6],.9,BEAK2);
    if(o.stone){var c=STONES[o.stone-1];blob(CX+2.6,y+7,3.2,2.4,c[0]);blob(CX+1.8,y+6.2,1.3,.8,c[1])}
    if(o.girl){                                                                    /* a pink bow */
      shape([CX-6,y-8,CX-12.4,y-12,CX-12,y-4.4],PINK);shape([CX-5,y-8,CX+1.6,y-12.6,CX+1,y-5.2],PINK);line([CX-11,y-6,CX-8.6,y-7.6],1.2,PINK2);line([CX-.4,y-6.6,CX-2.4,y-7.8],1.2,PINK2);blob(CX-5.4,y-8.2,2.1,2.1,PINK2);
    }else{                                                                        /* a red scarf */
      line([CX-8.4,y+8.6,CX+1,y+10.6,CX+9,y+8.4],4,RED);line([CX-7.6,y+10.4,CX+1,y+12.2,CX+8,y+10.2],1.2,RED2);
      shape([CX-7.6,y+9,CX-3,y+10,CX-4.4,y+20,CX-9,y+19],RED);line([CX-8.4,y+17.4,CX-4.6,y+18.2],1.2,WHITE);
    }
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
      if((x>0&&on[i-1])||(x<GW-1&&on[i+1])||on[i-GW]||on[i+GW]){q=i*4;d[q]=17;d[q+1]=20;d[q+2]=34;d[q+3]=255}
    }
    g.putImageData(im,0,0);
    var px=Math.round(o.x),gy=ground(px);
    ctx.globalAlpha=.3;ctx.fillStyle=S5;var sw=o.hop>5?6:9;ctx.fillRect(px-sw,gy+1,sw*2,1);ctx.globalAlpha=1;
    ctx.drawImage(gc,px-CX,Math.round(gy+2-FY-(o.hop||0)));
  }

  /* ---------- hearts ---------- */
  function heart(x,y,big,c,c2){
    ctx.fillStyle=c;
    if(big){ctx.fillRect(x-3,y-2,3,3);ctx.fillRect(x+1,y-2,3,3);ctx.fillRect(x-2,y-3,1,1);ctx.fillRect(x+2,y-3,1,1);ctx.fillRect(x-2,y-1,5,3);ctx.fillRect(x-1,y+2,3,1);ctx.fillRect(x,y+3,1,1);if(c2){ctx.fillStyle=c2;ctx.fillRect(x-2,y-2,1,2)}}
    else{ctx.fillRect(x-2,y-1,2,2);ctx.fillRect(x+1,y-1,2,2);ctx.fillRect(x-1,y,3,2);ctx.fillRect(x,y+2,1,1);if(c2){ctx.fillStyle=c2;ctx.fillRect(x-2,y-1,1,1)}}
  }
  function drawAir(t,dt){
    air.forEach(function(q){
      q.y-=q.v*dt;q.x+=Math.sin(t*.9+q.p)*4*dt;
      if(q.y<-6){q.y=H+5;q.x=Math.random()*W}
      var text=Math.abs(q.x-W/2)<(S<=2.5?W*.4:W*.23)&&q.y>H*.15&&q.y<H*.86;
      q.d+=((text?.16:q.big?.6:.42)-q.d)*Math.min(1,dt*3);                         /* fainter behind the name and text */
      ctx.globalAlpha=q.d*Math.min(1,Math.max(0,q.y/14));
      heart(Math.round(q.x),Math.round(q.y),q.big,q.big?PINK2:'#b84a72',q.big?PINK:null);
    });
    ctx.globalAlpha=1;
  }
  var bits=[];
  function love(x,y,n,wide){for(var i=0;i<n;i++)bits.push({x:x+(Math.random()-.5)*(wide||6),y:y,vx:(Math.random()-.5)*(wide||14),vy:-12-Math.random()*13,l:1.5+Math.random()*.9,big:i%2===0,c:i%3===1?RED:PINK,p:Math.random()*6})}
  function drawBits(t,dt){
    bits=bits.filter(function(b){
      b.l-=dt;
      if(b.to){                                                                    /* a pebble on its way to its place */
        b.k=Math.min(1,b.k+dt/.55);var x=b.x+(b.to[0]-b.x)*b.k,y=b.y+(b.to[1]-b.y)*b.k-Math.sin(b.k*Math.PI)*11;
        if(b.k>=1){laid++;love(b.to[0],b.to[1]-2,4);return false}
        stone(Math.round(x),Math.round(y),b.kind);return true;
      }
      b.x+=(b.vx+Math.sin(t*4+b.p)*6)*dt;b.y+=b.vy*dt;b.vx*=1-dt;
      ctx.globalAlpha=Math.max(0,Math.min(1,b.l*2));heart(b.x|0,b.y|0,b.big,b.c,'#ffd3de');
      return b.l>0;
    });
    ctx.globalAlpha=1;
  }

  /* ---------- the heart of pebbles, seen a little from above ---------- */
  var PLACES=[[0,-2],[4,-5],[9,-5],[11,-1],[8,3],[4,6],[0,9],[-4,6],[-8,3],[-11,-1],[-9,-5],[-4,-5]],ORDER=[6,5,7,4,8,3,9,2,10,1,11,0],laid=9,doneAt=1e9;
  /* the inside of the heart, row by row, so the pink always ends under the pebbles */
  var FILL=[];
  for(var fy=-5;fy<=9;fy++){
    var cut=[];
    PLACES.forEach(function(p,i){var q=PLACES[(i+1)%12];if((p[1]<=fy+.5)!==(q[1]<=fy+.5))cut.push(p[0]+(fy+.5-p[1])/(q[1]-p[1])*(q[0]-p[0]))});
    cut.sort(function(m,n){return m-n});
    for(var ci=0;ci+1<cut.length;ci+=2)FILL.push([Math.round(cut[ci]),fy,Math.max(1,Math.round(cut[ci+1])-Math.round(cut[ci]))]);
  }
  function spot(i){var p=PLACES[ORDER[i]];return[footX+p[0],footY+13+p[1]]}
  function stone(x,y,k){var c=STONES[k];ctx.fillStyle='#22304a';ctx.fillRect(x-2,y-1,5,3);ctx.fillRect(x-1,y-2,3,5);ctx.fillStyle=c[0];ctx.fillRect(x-1,y-1,3,3);ctx.fillStyle=c[1];ctx.fillRect(x-1,y-1,1,1);ctx.fillStyle=c[2];ctx.fillRect(x+1,y+1,1,1)}
  function drawStones(t){
    if(laid>=12){                                                                  /* finished: the heart glows softly */
      var a=reduce?.45:(.32+Math.sin((t-doneAt)*2.4)*.16)*Math.max(0,Math.min(1,(t-doneAt)/1.5))+party(t)*.4;ctx.globalAlpha=a;ctx.fillStyle=PINK;
FILL.forEach(function(r){ctx.fillRect(footX+r[0],footY+13+r[1],r[2],1)});ctx.globalAlpha=1;
    }
    var T=t-partyAt;
    for(var i=0;i<12;i++)if(i<laid){
      var p=spot(i),ring=((T*1.1-ORDER[i]/12)%1+1)%1,lit=party(t)>0&&T>.1&&ring<.22;   /* the pebbles stay in place; a light runs around them */
      stone(p[0],p[1],i%4);
      if(lit){ctx.globalAlpha=party(t)*(1-ring/.22);ctx.fillStyle='#ffffff';ctx.fillRect(p[0]-1,p[1]-1,3,3);ctx.globalAlpha=1}
    }
  }

  /* ---------- the finished heart was clicked: a big heart of little hearts opens around the moon ---------- */
  var partyAt=-99,LONG=3.9,fired=0;
  function party(t){var T=t-partyAt;return reduce||T<0||T>LONG?0:Math.min(1,T*2.5,(LONG-T)*1.2)}
  var OUT=[];
  (function(){
    var pts=[],sum=[0],i,a,sn;
    for(i=0;i<=400;i++){a=i/400*Math.PI*2;sn=Math.sin(a);pts.push([16*sn*sn*sn,13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)]);if(i)sum.push(sum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
    for(var k=0,j=0;k<22;k++){while(sum[j]<sum[400]*k/22)j++;OUT.push(pts[j])}
  })();
  function drawParty(t){
    var T=t-partyAt;if(reduce||T<0||T>LONG)return;
    var open=Math.max(0,Math.min(1,(T-.25)/.8)),e=1-Math.pow(1-open,3),beat=1+Math.max(0,Math.sin((T-1)*5.2))*.05*(T>1?1:0),k=2.05*e*beat,n=OUT.length,out=Math.max(0,T-2.8);
    if(open<=0)return;
    for(var i=0;i<n;i++){
      var x=OUT[i][0],y=OUT[i][1];
      var shine=Math.max(0,1-Math.abs(((T*.55+1-i/n)%1)-.5)*7);                    /* a light that runs around */
      ctx.globalAlpha=Math.max(0,Math.min(1,open*3)*(1-out/1.1))*(.75+shine*.25);
      heart(Math.round(footX+x*k),Math.round(footY-33-y*k-out*out*9),true,shine>.35?'#ffd3de':i%4===1?RED:PINK,'#ffffff');
    }
    ctx.globalAlpha=1;
  }
  function partyStep(t){
    var T=t-partyAt;if(T<0||T>LONG)return;
    if(fired===0&&T>.15){fired=1;sheHop=heHop=t}
    if(fired===1&&T>.85){fired=2;sheHop=heHop=t}
    if(fired===2&&T>2.3){fired=3;sheHop=heHop=t}
  }

  /* ---------- a big soft moon behind the two ---------- */
  var moon=null;
  function drawMoon(){
    if(!moon){
      var r=S<=2.5?24:31,m=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];moon=document.createElement('canvas');moon.width=moon.height=r*2+17;
      var q=moon.getContext('2d'),c=r+8;
      for(var y=0;y<moon.height;y++)for(var x=0;x<moon.width;x++){
        var d=Math.hypot(x-c,y-c);
        if(d<r){var sh=Math.hypot(x-c+7,y-c+7)/r;q.fillStyle=sh<.8?'#5b3350':sh<1.02?'#4e2b46':'#42243c';q.fillRect(x,y,1,1)}
        else if(d<r+8&&m[(y%4)*4+x%4]/16>.35+(d-r)/11){q.fillStyle='#2b1829';q.fillRect(x,y,1,1)}
      }
      [[-13,-9,4],[8,-16,3],[15,-2,5],[-4,-20,2],[-18,4,3]].forEach(function(k){for(var j=-k[2];j<=k[2];j++){var w=Math.round(Math.sqrt(k[2]*k[2]-j*j));q.fillStyle='#45263f';q.fillRect(c+k[0]-w,c+k[1]+j,w*2+1,1)}});
    }
    ctx.drawImage(moon,Math.round(footX-moon.width/2),footY-Math.round(moon.height*.86));
  }

  /* ---------- the chick on the S ---------- */
  var hat=document.querySelector('h1 .hat'),chick=document.createElement('canvas'),cc=chick.getContext('2d'),peep=document.createElement('b');
  var peepAt=-9,peepHide=0,answer=0;
  chick.width=22;chick.height=32;chick.className='chick';peep.className='bub chickb';
  if(hat){hat.appendChild(chick);hat.appendChild(peep)}
  function drawChick(t){
    if(!hat)return;
    var k=t-peepAt,jump=!reduce&&k<.9,rest=t%5.5,up=jump?Math.abs(Math.sin(k/.45*Math.PI))*7:0,flap=jump?(Math.floor(k*14)%2?1:2):!reduce&&rest>3.4&&rest<4.1?Math.floor(rest*10)%2:0;
    var look=jump||reduce?0:rest<1.4?-1:rest<2.8?1:0,blink=!reduce&&!jump&&t%3.1<.12,y=Math.round(31-up);
    cc.clearRect(0,0,22,32);
    var q=function(x,yy,w,h,c){cc.fillStyle=c;cc.fillRect(x,y+yy,w,h)};
    var rows=[3,5,6,7,7,7,7,7,6,6,7,8,8,8,8,8,7,6],D='#151a29',F='#a9b4c9',F2='#8592ac',F3='#cdd5e3';
    rows.forEach(function(w,i){q(10-w,i-18,w*2+2,1,D)});                           /* outline, then fluff */
    rows.forEach(function(w,i){if(i>0&&i<17){q(11-w,i-18,w*2,1,F);q(9+w,i-18,2,1,F2)}});
    q(10,-20,1,2,F3);q(12,-19,1,1,F3);q(6,-16,2,1,F3);
    q(5+look,-14,5,5,'#fff');q(12+look,-14,5,5,'#fff');q(8+look,-12,6,4,'#fff');     /* white face */
    q(4+look,-17,14,3,'#4a5674');
    if(jump||blink){q(6+look,-12,3,1,D);q(13+look,-12,3,1,D)}else{q(7+look,-13,2,2,D);q(13+look,-13,2,2,D)}
    q(10+look,-11,2,jump&&k<.6?3:1,BEAK);q(5+look,-10,2,1,BLUSH);q(15+look,-10,2,1,BLUSH);
    if(flap===2){q(0,-10,4,2,D);q(1,-9,3,1,F2);q(18,-10,4,2,D);q(18,-9,3,1,F2)}
    else if(flap===1){q(1,-6,3,4,D);q(2,-5,2,2,F2);q(18,-6,3,4,D);q(18,-5,2,2,F2)}
    else{q(4,-7,1,5,F2);q(17,-7,1,5,F2)}
    q(6,-1,4,1,BEAK);q(12,-1,4,1,BEAK);
  }

  /* ---------- the story: he brings a pebble, they are happy, he goes for the next one ---------- */
  var phase='wait',since=0,heX=1e4,dropped=false,sheHop=-9,heHop=-9,nextHeart=0,last=0;
  function go(p){phase=p;since=last}
  function story(t,dt){
    var k=t-since;
    if(phase==='wait'&&k>.8){heX=W+16;go('come')}
    else if(phase==='come'){heX-=17*dt;if(heX<=homeB){heX=homeB;dropped=false;go('give')}}
    else if(phase==='give'){
      if(!dropped&&k>.55){dropped=true;bits.push({x:homeB-9,y:footY-14,to:spot(laid),k:0,l:9,kind:laid%4})}
      if(k>1.2){if(laid>=12)doneAt=t;love(footX,footY-40,laid>=12?12:7,16);go(laid>=12?'love':'joy')}
    }
    else if(phase==='joy'&&k>2.6&&!heSay.classList.contains('on'))go('leave');          /* he finishes talking before he walks */
    else if(phase==='leave'){heX+=17*dt;if(heX>W+16)go('wait')}
    else if(phase==='love'&&t>nextHeart&&t-partyAt>LONG){nextHeart=t+1.1;love(footX,footY-42,2,10)}
  }
  function jump(t,at){var k=t-at;return !reduce&&k<.55?Math.sin(k/.55*Math.PI)*9:0}

  /* ---------- one picture ---------- */
  function draw(t){
    var dt=Math.min(.1,Math.max(0,t-last));last=t;
    ctx.clearRect(0,0,W,H);
    if(!reduce){story(t,dt);partyStep(t)}
    var k=t-since,close=phase==='joy'||phase==='love'||reduce,near=0,walk=phase==='come'||phase==='leave';
    if(close)near=reduce?1:phase==='love'?Math.min(1,k*3):Math.min(1,k*3,Math.max(0,(2.6-k)*3));   /* they lean in and out slowly, never in one jump */
    near=Math.max(0,near);
    drawChick(t);
    ctx.save();ctx.clip(open);drawMoon();drawAir(t,dt);drawParty(t);ctx.restore();
    ctx.drawImage(hill,0,0);
    drawStones(t);
    var sway=reduce?0:Math.sin(t*2.2)*.035,ha=jump(t,sheHop),hb=jump(t,heHop),coming=phase==='come'&&heX<W-6;
    penguin({x:homeA+near*4,face:1,girl:true,tilt:near*.1+sway*(close?1:.6),wing:ha?1:close?near*.22:coming?.35+Math.sin(t*14)*.25:0,glad:ha>0||near>.5,blink:!reduce&&t%4.3<.13,hop:ha});
    var st=walk?Math.sin(t*9):0,bow=phase==='give'?Math.sin(Math.min(1,k/1.1)*Math.PI):0,leaving=phase==='leave';
    if(reduce||phase!=='wait')penguin({x:(reduce?homeB:heX)-near*4,face:leaving?1:-1,tilt:walk?st*.11:-near*.1+sway,step:st,wing:hb?1:walk?.3+Math.cos(t*9)*.08:near*.22,bow:bow,glad:hb>0||near>.5,blink:!reduce&&(t+1.7)%3.7<.13,hop:hb,stone:!reduce&&(phase==='come'||(phase==='give'&&!dropped))?laid%4+1:0});
    var la=Math.round(ha)*S,lb=Math.round(hb)*S;
    if(la!==liftA){liftA=la;sheSay.style.top=Math.round(topA-la)+'px'}
    if(lb!==liftB){liftB=lb;heSay.style.top=Math.round(topB-lb)+'px'}
    if(!reduce)drawBits(t,dt);
  }

  /* ---------- run only while it can be seen, 30 pictures a second ---------- */
  var id=0,seen=true,running=false,clock=0,prev=0;
  function frame(now){
    if(!running)return;
    if(!root.classList.contains('valentine')){check();return}
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    clock+=Math.min(.1,(now-prev)/1000);prev=now;draw(clock);
  }
  function check(){
    var on=!reduce&&!asleep&&seen&&!document.hidden&&root.classList.contains('valentine');
    if(on===running)return;
    running=on;
    if(on){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  /* a page left open: take everything away when the days are over */
  setInterval(function(){
    var q=window.season;
    if(q&&!q.preview&&q.look(new Date())!=='valentine'){root.classList.remove('valentine');window.dispatchEvent(new Event('resize'))}
  },30000);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);

  /* ---------- clicks ---------- */
  var HERS=["Happy Valentine's Day!","He brings me pebbles!","Best pebble ever!","So sweet of you to visit!"],
      HIS=["I found the best one!","Is it shiny enough?","Happy Valentine's Day!","I waddled all day for this!"],
      GONE=["He'll be right back!","He's looking for a pebble!"],
      /* true = she says it, false = he says it */
      ROCKS=[[true,"Careful, it's a gift!"],[false,"We're making a heart!"],[true,"Every pebble counts!"],[false,"Only the shiny ones!"]],
      DONE=[[[true,"Our heart is finished!"],[false,"Made with love. And rocks."]],[[false,"I carried them all day!"],[true,"And I picked the spot!"]],[[true,"Look how it shines!"],[false,"Just like you!"]]],
      n1=0,n2=0,n3=0,n4=0,n5=0,topA=0,topB=0,liftA=0,liftB=0,hide=0;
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
  var second=0;
  function speak(her,words,quiet){
    clearTimeout(second);
    var bub=her?sheSay:heSay,other=her?heSay:sheSay;
    other.classList.remove('on');peep.classList.remove('on');bub.textContent=words;
    var top=settle(bub,her?she:he,14,S<=2.5?0:6,9,[her||S>=2?-1:-31,4],[29,-8]);
    if(her){topA=top;if(!quiet)sheHop=clock}else{topB=top;if(!quiet)heHop=clock}
    bub.classList.add('on');clearTimeout(hide);hide=setTimeout(function(){bub.classList.remove('on')},2400);
    if(reduce)draw(clock);else if(!quiet)love(her?homeA:homeB,footY-40,5);
  }
  var home=function(){return reduce||phase==='give'||phase==='joy'||phase==='love'};
  /* during the show and the talk after it, a click only makes them hop */
  function showing(){return !reduce&&clock-partyAt<8.5}
  she.addEventListener('click',function(){if(showing()){sheHop=clock;return}speak(true,HERS[n1++%HERS.length])});
  he.addEventListener('click',function(){if(showing()){heHop=clock;return}if(home())speak(false,HIS[n2++%HIS.length]);else speak(true,GONE[n3++%GONE.length])});
  nest.addEventListener('click',function(){
    if(laid<12){
      var one=ROCKS[n4++%ROCKS.length];
      if(one[0]||home())speak(one[0],one[1]);else speak(true,GONE[n3++%GONE.length]);
      return;
    }
    if(showing())return;                                        /* let the party finish first */
    var two=DONE[n5++%DONE.length];partyAt=clock;fired=0;
    clearTimeout(second);clearTimeout(hide);sheSay.classList.remove('on');heSay.classList.remove('on');
    /* first the show, then the talking, so no bubble covers the big heart */
    second=setTimeout(function(){
      speak(two[0][0],two[0][1],true);
      second=setTimeout(function(){speak(two[1][0],two[1][1],true)},2750);         /* the first bubble is gone by then */
    },reduce?0:3300);
  });
  if(hat)hat.addEventListener('click',function(e){
    e.stopPropagation();                                                          /* must not start the name typing again */
    if(clock-peepAt<.5&&!reduce)return;
    peepAt=clock;if(showing())return;
    clearTimeout(second);clearTimeout(hide);sheSay.classList.remove('on');heSay.classList.remove('on');
    peep.textContent='Peep!';peep.classList.add('on');
    clearTimeout(peepHide);peepHide=setTimeout(function(){peep.classList.remove('on')},1400);
    clearTimeout(answer);answer=setTimeout(function(){if(!showing())speak(true,"That one is ours!")},1550);
    if(reduce)draw(clock);
  });

  /* the one on the S also works with the keyboard */
  if(hat){
    hat.removeAttribute('aria-hidden');hat.setAttribute('role','button');hat.setAttribute('tabindex','0');hat.setAttribute('aria-label','Penguin chick on the name. Press to hear it');
    hat.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();hat.click()}});
  }

  var rz=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  if(reduce)laid=12;
  layout();check();
  if(reduce)draw(3);
}
