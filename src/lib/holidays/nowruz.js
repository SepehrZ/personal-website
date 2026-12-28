/* Nowruz layer: a Persian cat at a haft-sin table, a goldfish, tulips, blossoms and a little bird.
   Only runs when html has the class "nowruz". Everything is drawn on one small canvas and shown bigger,
   so it stays pixel art. Text is set with textContent (page security rules). */
export function start(){
  var root=document.documentElement;
  if(!root.classList.contains('nowruz'))return;
  var $=function(id){return document.getElementById(id)};
  var can=$('ncan'),ctx=can.getContext('2d'),cat=$('cat'),bowl=$('bowl'),haji=$('haji'),hbub=$('hajiSay'),bub=$('catSay'),hero=can.closest('.hero');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var spring=root.classList.contains('ny-go')||!root.classList.contains('ny-wait');   /* flowers are open after the moment, buds before it */

  /* ---------- colours ---------- */
  var RED='#b32636',RED2='#8c1a2b',RED3='#6b1322',RED4='#cf3d49',GOLD='#f7d154',GOLD2='#c8952c',TURQ='#38b6b0',TURQ2='#1f827f',CREAM='#f6ead2';
  var F1='#f4f1ee',F2='#d5d3da',F3='#a9a8b6',PINK='#f0a3ab',PINK2='#d97a88',EYE='#4aa8e0',DARK='#1b1a22';
  var G1='#8fdc6a',G2='#56b04a',G3='#36863c',G4='#23602f',G5='#173f24';

  var S=3,W=1,H=1,x0=0,topY=0,catX=0,bowlX=0,floorY=0,still=null,petals=[],tulips=[];
  function noise(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}

  /* ---------- everything that never moves, drawn once: garden, table, cloth and the things on it ---------- */
  /* the ground: a hill at the table, a small hill on the far left where Haji Firuz dances, and a meadow between them.
     The three are melted together, so one flows into the next without a step. */
  function soil(x){
    var a=(x-(x0+2))/70,b=(x-hajiX)/36,k=4.5;
    var right=x>x0+2?floorY:floorY+a*a*17,left=hillY+b*b*13,flat=H-meadow+Math.sin(x*.05)*1.4;
    var y=-k*Math.log(Math.exp(-(right-H)/k)+Math.exp(-(left-H)/k)+Math.exp(-(flat-H)/k))+H;
    return Math.round(y+1+noise(Math.floor(x/3)+70)*1.3);
  }
  function drawStill(){
    still=document.createElement('canvas');still.width=W;still.height=H;
    var g=still.getContext('2d'),dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],x,y;
    function dot(x,y,c){
      var fade=(H-y)/(high<38?8:10);
      if(x<0||x>=W||y>=H||(fade<1&&dither[(y%4)*4+x%4]/16>=fade))return;
      g.fillStyle=c;g.fillRect(x,y,1,1);
    }
    function box(x,y,w,h,c){for(var i=0;i<w;i++)for(var j=0;j<h;j++)dot(x+i,y+j,c)}
    for(x=0;x<W;x++){
      var b=soil(x);if(b>=H)continue;
      for(y=b;y<H;y++){var d=y-b,q=noise(x*3.1+y*17.7);dot(x,y,d<2?G1:q>.95?G2:d<7?G2:d<15?G3:G4)}
      if(noise(x*5.3)>.55)dot(x,b-1,G1);
    }
    for(var q=0;q<W/9;q++){                                                        /* daisies */
      x=Math.round(noise(q*7.3+1)*W);y=soil(x)+4+Math.round(noise(q*3.1+4)*5);
      if(x<x0-2&&y<H-7){dot(x-1,y,'#fff');dot(x+1,y,'#fff');dot(x,y-1,'#fff');dot(x,y+1,'#fff');dot(x,y,GOLD)}
    }
    /* everything above the grass: he is only drawn there while he is behind the hill */
    above=new Path2D();above.moveTo(0,0);for(x=0;x<W;x++){above.lineTo(x,Math.min(H,soil(x)));above.lineTo(x+1,Math.min(H,soil(x)))}above.lineTo(W,0);above.closePath();
    /* table: the top is seen a little from above, the cloth hangs down to the grass */
    var x1=W,lip=topY+9;
    for(y=topY;y<lip;y++)for(x=x0+(lip-y)/3|0;x<x1;x++)dot(x,y,y===topY?RED4:(x+y*2)%22<1?RED4:RED);
    for(x=x0;x<x1;x++){
      var fold=Math.sin((x-x0)*.33)+Math.sin((x-x0)*.12)*.6,c=fold>.75?RED:fold<-.75?RED3:RED2;
      for(y=lip;y<H;y++){
        var k=y-lip,cc=c;
        if(k===0||k===7)cc=GOLD2;else if(k===1)cc=GOLD;
        else if(k<7){var m=(x-x0)%10,mid=Math.abs(m-5)+Math.abs(k-4);cc=mid<2?TURQ:mid<3?GOLD:c}   /* a band of diamonds */
        dot(x,y,cc);
      }
    }
    /* boteh (paisley) pattern on the cloth */
    var B=['..11..','.1221.','122231','123321','.1221.','..11..','.1....'];
    for(var r=0,yy=lip+11;yy<H;yy+=11,r++)for(x=x0+5+(r%2)*8;x<x1-4;x+=16)B.forEach(function(row,j){row.split('').forEach(function(ch,i){if(ch!=='.')dot(x+i,yy+j,ch==='1'?GOLD2:ch==='2'?TURQ2:CREAM)})});

    /* ---- back row ---- */
    var a=topY+2;
    /* serkeh: vinegar bottle */
    var vx=bowlX+17;box(vx,a-13,6,13,'#7a3a2a');box(vx+1,a-13,1,12,'#a85a3e');box(vx+2,a-17,2,4,'#7a3a2a');box(vx+1,a-19,4,2,'#c9a26a');box(vx,a-8,6,4,CREAM);
    /* sabzeh: sprouts in a dish with a red ribbon (the blades are drawn live) */
    var sx=bowlX+27;box(sx,a-5,18,5,CREAM);box(sx+1,a,16,1,F3);box(sx,a-4,18,2,RED4);box(sx+8,a-6,3,5,RED4);box(sx+6,a-6,2,2,RED);box(sx+11,a-6,2,2,RED);
    /* sonbol: hyacinth in a turquoise pot */
    var hx=bowlX+50;box(hx,a-7,9,7,TURQ);box(hx,a-7,9,2,'#6fdcd6');box(hx+6,a-5,3,5,TURQ2);
    box(hx+4,a-13,1,6,G3);box(hx+1,a-14,2,7,G2);box(hx+6,a-13,2,6,G2);
    [[3,-26],[5,-25],[2,-23],[4,-23],[6,-22],[2,-20],[5,-20],[3,-18],[6,-18],[2,-16],[5,-16]].forEach(function(p,i){box(hx+p[0]-1,a+p[1],3,2,i%2?'#a884e0':'#c7a9f2');dot(hx+p[0],a+p[1],'#eadcff')});
    /* ---- front row ---- */
    var f=topY+8;
    /* painted eggs */
    [[bowlX-17,'#6fdcd6',TURQ2],[bowlX-10,'#ff9fc0','#fff']].forEach(function(e){box(e[0]+1,f-6,3,1,e[1]);box(e[0],f-5,5,4,e[1]);box(e[0]+1,f-1,3,1,e[1]);box(e[0],f-4,5,1,e[2]);dot(e[0]+1,f-2,e[2]);dot(e[0]+3,f-2,e[2])});
    /* seeb: apple */
    var ax=bowlX+20;box(ax+1,f-7,6,7,'#e0363c');box(ax,f-6,8,5,'#e0363c');box(ax+1,f-6,2,2,'#ff8a80');box(ax+5,f-3,2,2,RED2);box(ax+4,f-9,1,2,'#6b4226');box(ax+5,f-9,2,1,G2);
    /* seer: garlic */
    var gx=bowlX+31;box(gx+1,f-5,6,5,F1);box(gx,f-4,8,3,F1);box(gx+3,f-8,2,3,CREAM);box(gx+2,f-5,1,5,F2);box(gx+5,f-5,1,5,F2);
    /* somagh: sumac in a small bowl */
    var mx=bowlX+42;box(mx+1,f-6,7,2,'#8e2140');box(mx+3,f-7,3,1,'#b03357');box(mx,f-4,9,3,TURQ);box(mx+2,f-1,5,1,TURQ2);
    /* sekkeh: coins */
    var kx=bowlX+54;box(kx,f-2,6,2,GOLD);box(kx,f-1,6,1,GOLD2);box(kx+1,f-4,6,2,GOLD);box(kx+1,f-3,6,1,GOLD2);box(kx+5,f-1,5,1,GOLD);
    if(kx+16<W){var lx=kx+10;box(lx,a-3,5,3,GOLD2);box(lx+1,a-14,3,11,CREAM);box(lx+3,a-13,1,10,'#dccba6')}                     /* candle, when there is room */
  }

  function layout(){
    if(!root.classList.contains('nowruz')){var old=hero.querySelector('.hl');if(old)old.style.left=old.style.bottom=old.style.visibility='';return}
    var w=hero.clientWidth,h=hero.clientHeight;
    /* the biggest size where nobody stands on the name, the text or the button */
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function free(z,hi){
      var right=w-126*z,man=(w/z<260?20:w/z<330?30:38)*z,feet=h-(hi<38?10:16)*z;
      return [[right-9*z,h-(hi+23)*z,right+4*z,h],[right+3*z,h-(hi+53)*z,right+50*z,h],[right+46*z,h-(hi+28)*z,w,h],[man-17*z,feet-72*z,man+25*z,h]].every(function(a){
        return walls.every(function(b){return a[2]<b[0]||a[0]>b[2]||a[3]<b[1]||a[1]>b[3]});
      })&&right-man>43*z;                                                            /* and always some air between Haji Firuz and the cat */
    }
    var fits=false;high=0;
    /* first only heights where the table still looks like a table (you see its cloth); a flat one is the last way out */
    [[44,41,38],[34,30,26,24]].some(function(list){
      return [w>3200?7:w>2400?6:w>1700?4:3,w>1700?3:2,2,1.5].some(function(z){return list.some(function(hi){
        if(!free(z,hi))return false;
        S=z;high=hi;return fits=true;
      })});
    });
    if(!fits){S=1.5;high=24}
    var narrow=w<1000;
    can.style.visibility=cat.style.visibility=bowl.style.visibility=haji.style.visibility=fits?'':'hidden';   /* no room: never on top of the button */
    W=Math.ceil(w/S);H=Math.ceil(h/S);
    can.width=W;can.height=H;can.style.width=W*S+'px';can.style.height=H*S+'px';
    topY=H-high;floorY=H-(high<38?16:22);
    x0=W-126;catX=x0+25;bowlX=x0+61;
    meadow=high<38?11:13;
    hajiX=w/S<260?20:w/S<330?30:38;hillY=H-(high<38?14:20);hajiY=soil(hajiX)+4;
    var hl=hero.querySelector('.hl');if(hl){hl.style.left=(hajiX+52)*S+'px';hl.style.bottom=(meadow+15)*S+'px';hl.style.visibility=narrow?'hidden':''}   /* the two small lines move next to the hill, above the grass */
    tulips=[];
    [[-8,19,0],[-17,15,1],[-27,18,2],[-37,12,0],[-47,14,1]].forEach(function(p,i){if(x0+p[0]>hajiX+24)tulips.push({x:x0+p[0],h:p[1],c:[['#ff5a6a','#c8324a'],['#ff9fc0','#d96a92'],['#f7d154','#c8952c']][p[2]],p:i*1.3,at:.5+i*.28})});
    [[-24,11,2],[22,13,1],[31,10,0],[-31,9,0]].forEach(function(p,i){var x=hajiX+p[0];if(x>3&&x<x0-30)tulips.push({x:x,h:p[1],c:[['#ff5a6a','#c8324a'],['#ff9fc0','#d96a92'],['#f7d154','#c8952c']][p[2]],p:i*2.1,at:.7+i*.3})});
    for(var m=hajiX+44,j=0;m<x0-56;j++){                                            /* small ones along the meadow, never in a neat row */
      tulips.push({x:Math.round(m),h:6+Math.round(noise(j*4.3+2)*5),c:[['#ff9fc0','#d96a92'],['#f7d154','#c8952c'],['#ff5a6a','#c8324a'],['#c7a9f2','#a07fd6']][Math.floor(noise(j*2.7+5)*4)],p:j*1.7,at:.6+(j%6)*.22});
      m+=noise(j*3.9)>.55?7+noise(j*8.1)*4:19+noise(j*5.7)*20;
    }
    /* no flowers behind the button */
    tulips=tulips.filter(function(q){return q.x*S<cta.offsetLeft-14||q.x*S>cta.offsetLeft+cta.offsetWidth+14||(soil(q.x)-q.h-8)*S+h-H*S>cta.offsetTop+cta.offsetHeight+4});
    drawStill();
    petals=[];var many=S<=2?14:26;
    for(var i=0;i<many;i++)petals.push({x:Math.random()*W,y:Math.random()*H,v:6+Math.random()*7,p:Math.random()*6,d:1,c:['#ffc4d8','#ff9fc0','#fff0f5'][i%3]});
    var off=h-H*S;
    cat.style.left=(catX-20)*S+'px';cat.style.top=(topY-46)*S+off+'px';cat.style.width=40*S+'px';cat.style.height=54*S+'px';
    bowl.style.left=(bowlX-14)*S+'px';bowl.style.top=(topY-24)*S+off+'px';bowl.style.width=29*S+'px';bowl.style.height=30*S+'px';
    haji.style.left=(hajiX-15)*S+'px';haji.style.top=(hajiY-52)*S+off+'px';haji.style.width=33*S+'px';haji.style.height=54*S+'px';
    draw(last);
  }

  /* ---------- the cat: simple shapes that bend, turned into clean pixels ---------- */
  var GW=76,GH=78,FY=68,CX=34,gc=document.createElement('canvas');gc.width=GW;gc.height=GH;
  var g=gc.getContext('2d',{willReadFrequently:true});
  var PAL=['#6b6872','#8e8b98',F1,F2,F3,PINK,PINK2,EYE,DARK,TURQ,GOLD,'#ffffff','#c2483a'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function blob(x,y,rx,ry,c,a){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill()}
  function shape(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
  function ease(t){return t<0?0:t>1?1:t*t*(3-2*t)}

  /* every soft pixel becomes one clean colour, then a dark outline goes around */
  function clean(g,GW,GH,PAL){
    var im=g.getImageData(0,0,GW,GH),d=im.data,n=GW*GH,on=new Uint8Array(n),i,q,z,best,bd;
    for(i=0;i<n;i++){
      q=i*4;if(d[q+3]<120){d[q+3]=0;continue}
      on[i]=1;bd=1e9;
      for(z=0;z<PAL.length;z++){var e=PAL[z],dr=e[0]-d[q],dg=e[1]-d[q+1],db=e[2]-d[q+2],m=dr*dr+dg*dg+db*db;if(m<bd){bd=m;best=e}}
      d[q]=best[0];d[q+1]=best[1];d[q+2]=best[2];d[q+3]=255;
    }
    for(i=0;i<n;i++){
      if(on[i])continue;var x=i%GW;
      if((x>0&&on[i-1])||(x<GW-1&&on[i+1])||on[i-GW]||on[i+GW]){q=i*4;d[q]=34;d[q+1]=30;d[q+2]=42;d[q+3]=255}
    }
    g.putImageData(im,0,0);
  }
  function drawCat(t,fish){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);
    var hit=t-splashAt,wet=hit>.55&&hit<2.1,scared=hit>.35&&hit<.6,tap=0,reach=0,b=reduce?0:Math.sin(t*2.2)*.5;
    /* he teases first (paw up, near the glass), and only now and then he really taps it, twice; when clicked he tries to grab the fish */
    if(!reduce){
      var T=t%TAPS;
      if(T>4&&T<5.6)tap=Math.sin((T-4)/1.6*Math.PI)*(.8+Math.sin(T*14)*.12);
      else if(T>9&&T<11)tap=Math.sin((T-9)/2*Math.PI)*(.9+Math.sin(T*14)*.14);
      else if(T>TAP1-.5&&T<TAP1+.9&&hit>3){
        reach=T<TAP1?ease((T-TAP1+.5)/.45):T<TAP1+.35?1-Math.sin((T-TAP1)/.35*Math.PI)*.45:1-ease((T-TAP1-.4)/.45);tap=.01;
      }
      if(hit<.4)tap=ease(hit/.25)*1.25;
    }
    if(wet)tap=reach=0;
    var shake=wet&&hit<1.3?Math.sin(hit*46)*1.6:0,sw=reduce?0:Math.sin(t*1.7)*3,wakes=scared?-3:0;
    /* tail */
    line([20,64,9,63,5+sw*.3,56,8+sw,48],8,F2);line([9,62,5.6+sw*.3,56,8+sw,48],5,F1);blob(8+sw,47,3.6,3.6,F3);
    /* body */
    blob(24,56+b*.4,15,12,F1);blob(17,60,10,8,F2);blob(31,50+b,11,13,F1);
    shape([12,60,10,66,16,64,18,67,23,64,26,67,30,63,30,56],F2);
    blob(35,54+b,7,9,'#ffffff');
    line([18,56,14,60],1,F3);line([22,53,18,57],1,F3);
    /* standing paw, and the paw that reaches for the bowl */
    line([31,54,31,65],6,F1);blob(32,66,4,2.4,F1);line([31,66,31,67],1,F3);
    if(tap>0){var px=39+tap*8+reach*14,py=55-tap*9-reach*1.5;line([36,50,39,54,px,py],5.4,F1);blob(px+1.4,py,3.2,3,F1);blob(px+2.6,py+.6,1.2,1.2,PINK)}
    else{line([37,54,38,65],6,F1);blob(39,66,4,2.4,F1);line([39,66,39,67],1,F3)}
    /* head follows the fish */
    var eyes=[],lx=reduce?1:Math.max(-1,Math.min(1,fish.x/8)),ly=Math.max(-1,Math.min(1,(fish.y+2)/6)),tilt=(reduce?0:Math.sin(t*1.1)*.05)+lx*.05;
    g.translate(34+shake,42+b+wakes);g.rotate(tilt);g.translate(-34,-42);
    /* fluffy cheeks and ruff */
    blob(34,41,12,5,F2);
    shape([20,26,15,33,19,34,17,39,23,39,24,43,30,42,34,45,38,42,44,43,45,39,51,39,49,34,53,33,48,26],F1);
    var back=wet?3:0;                                                            /* ears go flat when he is wet */
    shape([22,23,21-back,11+back*1.6,31,17],F1);shape([24,21,23-back,14.5+back*1.4,29,18],PINK);
    shape([37,17,47+back,11+back*1.6,46,23],F1);shape([39,18,45+back,14.5+back*1.4,44,21],PINK);
    blob(34,27,14,11.5,F1);
    line([34,17,34,20],1.4,F2);line([30.5,17.6,31,20],1.2,F2);line([37.5,17.6,37,20],1.2,F2);
    /* flat Persian face, turned a little to the right */
    var blink=!reduce&&t%4.7<.14;
    if(wet||blink){line([26,28,28.5,wet?26.4:28.8,31,28],1.4,DARK);line([39,28,41.5,wet?26.4:28.8,44,28],1.4,DARK)}
    else{
      [29,41].forEach(function(ex){                                              /* placed here, drawn as exact pixels after the outline */
        var rx=ex-34,ry=26.4-42,c=Math.cos(tilt),z=Math.sin(tilt);eyes.push([Math.round(34+shake+rx*c-ry*z),Math.round(42+b+wakes+rx*z+ry*c)]);
      });
    }
    blob(35.4,33.4,5.6,3.6,'#ffffff');shape([33.6,29.8,37.2,29.8,35.4,31.8],PINK2);
    if(hit<.5||wet)blob(35.4,35,1.8,1.5,'#c2483a');else{line([35.4,32,35.4,33.4,33.4,34.6],1,F3);line([35.4,33.4,37.4,34.6],1,F3)}
    line([22,32,18,31],.9,F3);line([22,34,18,35],.9,F3);line([48,32,52,31],.9,F3);line([48,34,52,35],.9,F3);
    g.setTransform(1,0,0,1,0,0);
    /* turquoise collar with a gold bell */
    line([26,45+b,34,48+b,42,45+b],2.4,TURQ);blob(35,49.6+b,2.1,2.1,GOLD);

    clean(g,GW,GH,PAL);
    eyes.forEach(function(e){
      var q=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(e[0]+x,e[1]+y,w,h)},px=Math.round(lx*1.3),py=Math.round(ly*1.2);
      q(-2,-4,5,1,DARK);q(-3,-3,7,6,DARK);q(-2,3,5,1,DARK);q(-2,-3,5,6,EYE);q(-2,1,5,2,'#8fd2f5');
      if(scared)q(0,-1,1,2,DARK);else{q(-1+px,-2+py,3,3,DARK);q(-1+px,-2+py,1,1,'#fff')}
      q(-2,-3,1,1,DARK);q(2,-3,1,1,DARK);
    });
    ctx.drawImage(gc,catX-CX,topY+6-FY-(party>0?Math.round(Math.abs(Math.sin(party*Math.PI))*7):0));
  }

  /* ---------- Haji Firuz: comes when spring starts, dances and plays the dayereh ----------
     (a frame drum with small metal rings inside, held upright in the left hand and tapped with the right) */
  var HW=76,HH=84,HF=74,HX=34,hc=document.createElement('canvas');hc.width=HW;hc.height=HH;
  var hg=hc.getContext('2d',{willReadFrequently:true}),hajiX=0,hajiY=0,hillY=0,above=null,meadow=15,high=0,hajiIn=-1,spinAt=-9,tapAt=0,beatNo=0;
  var C1='#cc2b3b',C2='#97192b',C3='#e8525d',SK='#e0a878',SK2='#bd8054',HAIR='#231a1c',SKIN='#efe0bd',SKIN2='#d2bb8c',RIM='#7a4a28',RING='#d5dbe2',SHOE='#6a4028';
  var HPAL=[C1,C2,C3,SK,SK2,HAIR,SKIN,SKIN2,RIM,RING,SHOE,GOLD,GOLD2,'#ffffff'].map(function(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  function drawHaji(t,front){
    if(hajiIn<0)return;
    var k=reduce?9:t-hajiIn,enter=k<.8;if(k<0)return;
    if(enter&&(k<.42)===front)return;                                             /* he jumps out from behind his hill */
    if(!enter&&!front)return;
    var keep=g;g=hg;
    /* the dance, counted in beats: step-hops with a high knee, then the drum goes up in the air, then a spin */
    var B=k/.42,n=Math.floor(B),f=B-n,bar=n%16,hit=Math.pow(1-f,2),lift=Math.sin(f*Math.PI),right=n%2===0,up=bar>=8&&bar<12,spin=0;
    var s2=t-spinAt;if(!reduce&&s2<.9)spin=s2/.9;else if(!reduce&&!enter&&bar>=14)spin=(bar-14+f)/2;
    if(reduce){hit=1;lift=.7;up=false}
    var hop=enter?0:lift*3.4,sway=reduce?0:Math.sin(B*Math.PI/2)*.1,knee=enter?.8:lift;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,HW,HH);
    g.translate(HX,60);g.rotate(sway);g.translate(-HX,-60);
    /* baggy trousers with gold cuffs; one leg stands, the other lifts */
    [[-1,right],[1,!right]].forEach(function(q){
      var sd=q[0],on=q[1],x=HX+sd*4.4,a=on?knee:0,kx=x+sd*(1.2+a*6),ky=63-a*4.6,fx=kx-sd*a*5.6,fy=72-a*7.4;
      line([x,57,kx,ky],8,C1);line([kx,ky,fx,fy-3],6.4,sd>0?C2:C1);line([fx-1.8,fy-2,fx+1.8,fy-2],1.5,GOLD);
      line([fx,fy,fx+sd*3.2,fy+(on&&a>.4?-1:0)+.4],3.2,SHOE);
    });
    /* tunic: the skirt swings with the steps */
    var sw=reduce?0:Math.sin(B*Math.PI)*2;
    shape([HX-7,36,HX+7,36,HX+8.4,48,HX+13+sw,61,HX+5+sw*.6,63,HX+sw*.4,61.6,HX-5+sw*.6,63,HX-13+sw,61,HX-8.4,48],C1);
    shape([HX+4,37,HX+7,36,HX+8.4,48,HX+13+sw,61,HX+7+sw*.6,62],C2);
    line([HX-12.4+sw,59.6,HX-5+sw*.6,61.4,HX+sw*.4,60,HX+5+sw*.6,61.4,HX+12.4+sw,59.6],1.7,GOLD);
    line([HX+.4,37,HX+.4,46],1.3,GOLD);line([HX+.6,50,HX+1.6+sw*.5,59],1.2,GOLD2);
    /* gold sash with a loose end */
    line([HX-7.6,48,HX+7.8,48],3.6,GOLD);line([HX-7,49.4,HX+7.4,49.4],1,GOLD2);line([HX+6,49,HX+9-sw*.6,54,HX+10-sw*1.4,59],2.6,GOLD);line([HX+10-sw*1.4,59,HX+10-sw*1.6,60.4],2,GOLD2);
    /* where the drum is: at the shoulder, or up in the air */
    var dx=HX+(up?9:14),dy=up?13:33,rr=9.4,shake=reduce?0:hit*1.2*(right?1:-1);dx+=shake*.5;dy-=up?lift*2:0;
    var head=function(){
      var hy=22,hx=HX-1+(reduce?0:Math.sin(B*Math.PI/2)*1.2);
      blob(hx,34,3,3,SK2);
      blob(hx,hy+1,8.6,8,HAIR);blob(hx-7.6,hy+3.6,2.6,3,HAIR);blob(hx+7.6,hy+3.6,2.6,3,HAIR);                /* curly hair */
      blob(hx+.4,hy+3,7,7.6,SK);blob(hx-6.6,hy+3.6,1.4,1.8,SK2);
      shape([hx-7.4,hy-3.4,hx-6.2,hy-16,hx+6.2,hy-16,hx+7.4,hy-3.4],C1);shape([hx+2.6,hy-16,hx+6.2,hy-16,hx+7.4,hy-3.4,hx+3.4,hy-3.4],C2);line([hx-5.4,hy-15,hx+1,hy-15],1.4,C3);
      line([hx-7,hy-3.6,hx+7,hy-3.6],1.8,GOLD);
      var wink=!reduce&&bar%8===3;
      line([hx-2.8,hy+1.6,hx-2.8,hy+2.8],1.9,HAIR);if(wink)line([hx+2.6,hy+2.4,hx+4.6,hy+2.2],1.3,HAIR);else line([hx+3.6,hy+1.6,hx+3.6,hy+2.8],1.9,HAIR);
      line([hx-4.4,hy-.8,hx-1.8,hy-1.4],1.2,HAIR);line([hx+2.4,hy-1.4,hx+5,hy-.8],1.2,HAIR);
      blob(hx+.6,hy+4.4,1.4,1.2,SK2);
      shape([hx-3.2,hy+7,hx+4.4,hy+7,hx+2.8,hy+9.6,hx-1.6,hy+9.6],'#ffffff');                                 /* big smile */
      line([hx-4.4,hy+5.6,hx-2,hy+6.6,hx+.6,hy+6,hx+3.2,hy+6.6,hx+5.6,hy+5.6],1.7,HAIR);                       /* moustache */
    };
    var drum=function(){
      blob(dx+1.4,dy+.4,rr+.6,rr+1,RIM);
      for(var i=0;i<9;i++){var a=i/9*6.283+.3+shake*.12;blob(dx+1.4+Math.cos(a)*(rr+.2),dy+.4+Math.sin(a)*(rr+.6),1.05,1.05,RING)}  /* the rings */
      blob(dx,dy,rr-1,rr-.6,SKIN);blob(dx+2,dy+2.6,rr-4.4,rr-4.6,SKIN2);blob(dx+1,dy+1,rr-4,rr-4,SKIN);
    };
    /* left arm holds it; right hand taps it */
    if(up)head();
    line([HX+7,39,HX+(up?12:13),up?30:43,dx+2,dy+rr*.7],5.2,C1);line([dx+1.4,dy+rr*.72,dx+1.8,dy+rr*.8],3,GOLD);
    if(!up)head();
    drum();blob(dx+3,dy+rr*.86,2.4,2,SK);
    var out=reduce?0:(1-hit)*5.4,tx=dx-3.4-out,ty=dy+1+out*.4;
    line([HX-7,39,HX-9,up?33:44,tx-3,ty+(up?6:3)],5.2,C1);line([tx-3.4,ty+(up?6:3),tx-2.6,ty+(up?5:2.6)],3.8,GOLD);blob(tx,ty,2.5,2.2,SK);line([tx+1,ty-1,tx+2.8,ty-1.6],1.2,SK);
    g.setTransform(1,0,0,1,0,0);
    clean(g,HW,HH,HPAL);
    g=keep;
    /* on the picture: jumping in, hopping, spinning */
    var x=hajiX,y=hajiY,wide=1;
    if(enter){var u=k/.8;x=hajiX+(1-u)*6;y=hajiY-Math.sin(u*Math.PI)*16+(1-u)*(1-u)*66}
    if(spin){wide=Math.cos(spin*Math.PI*2);if(Math.abs(wide)<.18)wide=wide<0?-.18:.18}
    ctx.save();if(!front)ctx.clip(above);ctx.translate(Math.round(x),Math.round(y-hop));ctx.imageSmoothingEnabled=false;ctx.scale(wide,1);
    ctx.drawImage(hc,-HX,-HF);ctx.restore();
    if(!enter&&hop<1.4){ctx.globalAlpha=.3;rect(hajiX-9,hajiY,19,1,G5);ctx.globalAlpha=1}
    /* a note on every second beat */
    if(!reduce&&!enter&&n!==beatNo){beatNo=n;if(n%2===0&&notes.length<7)notes.push({x:hajiX+(up?18:22),y:hajiY-(up?60:44),l:1.2,c:['#f7d154','#ff9fc0','#7fd8d4'][(n/2)%3|0]})}
  }
  function hajiCome(){
    if(hajiIn>=0)return;
    hajiIn=clock;haji.hidden=false;
    setTimeout(function(){hajiSpeak('Haji Firuzam!')},900);setTimeout(function(){hajiSpeak('Sali ye ruzam!')},3300);
  }

  /* ---------- goldfish and bowl ---------- */
  var splashAt=-9,party=0,partyAt=-9,drops=[],splashed=true;
  var TAPS=19,TAP1=15,swim=0,panic=0,tapped=-1;                                  /* one real tap every 19 seconds; panic: 1 = fish in a hurry, 0 = calm */
  function fishAt(t,dt){
    if(reduce)return{x:-2,y:1,r:1};
    var round=Math.floor((t-TAP1)/TAPS);
    if(round>tapped&&t-splashAt>3){tapped=round;panic=1}
    panic=Math.max(0,panic-dt/3.6);swim+=dt*(1+7*Math.min(1,panic*1.6));
    return{x:Math.sin(swim*.9)*(6.4+panic*.8),y:Math.sin(swim*1.7)*2.6,r:Math.cos(swim*.9)>0?1:-1};
  }
  function drawFish(x,y,r,t,up){
    var f=function(a,b,w,h,c){rect(r>0?x+a:x-a-w+1,y+b,w,h,c)},w=Math.sin(t*12)>0?1:0;
    f(-2,-1,5,3,'#ff7a2e');f(-1,-2,3,5,'#ff7a2e');f(-1,1,3,1,'#ffb45a');f(-4,-2+w,2,2,'#ff9a4a');f(-5,-3+w,2,2,'#ffb45a');f(-4,1-w,2,2,'#ff9a4a');f(0,-3,2,1,'#ff9a4a');f(2,-1,1,1,DARK);
  }
  function drawBowl(t,p){
    var cx=bowlX,by=topY+5,i,w;
    var rows=[8,10,11,12,13,13,14,14,14,14,14,13,13,12,11,9];                    /* half widths from the rim down */
    /* water */
    for(i=3;i<rows.length;i++){w=rows[i]-1;ctx.globalAlpha=.5;rect(cx-w,by-17+i,w*2+1,1,i<5?'#a9e6f2':'#4fa9cf')}
    ctx.globalAlpha=1;
    if(!reduce)for(i=0;i<(panic>.1?8:3);i++){var k=(t*(panic>.1?1.1:.45)+i*.33+(i>2?i*.21:0))%1;ctx.globalAlpha=.8*(1-k);rect(cx+6+Math.sin(t*3+i)*1.5-(i%4)*4+(i>3?2:0),by-4-k*9,1,1,'#fff')}      /* bubbles */
    ctx.globalAlpha=1;
    [-8,-4,1,5].forEach(function(a,j){rect(cx+a,by-2,3,1,j%2?CREAM:TURQ)});         /* pebbles */
    var leap=t-splashAt;
    if(leap>=.3&&leap<1.15){                                                       /* the fish jumps out and dives back in */
      var u=(leap-.3)/.85,fx=cx+4-u*8,fy=by-14-Math.sin(u*Math.PI)*24;drawFish(Math.round(fx),Math.round(fy),-1,t);
    }else drawFish(Math.round(cx+p.x),Math.round(by-9+p.y),p.r,t);
    /* the tap: three little lines on the glass */
    var hitT=(t-TAP1)%TAPS;if(!reduce&&t>TAP1&&tapped>=0&&panic>.75&&(hitT<.14||hitT>.35&&hitT<.49)){rect(cx-19,by-13,2,1,'#fff');rect(cx-20,by-10,3,1,'#fff');rect(cx-19,by-6,2,1,'#fff');rect(cx-17,by-15,1,2,'#fff')}
    /* glass */
    rows.forEach(function(w,i){ctx.globalAlpha=.75;rect(cx-w-1,by-17+i,1,1,'#dff4fa');rect(cx+w+1,by-17+i,1,1,'#9fc6d6');ctx.globalAlpha=1});
    rect(cx-9,by-18,19,1,'#e9fbff');ctx.globalAlpha=.6;rect(cx-9,by-1,19,1,'#bfe3ee');rect(cx-10,by-12,1,5,'#fff');rect(cx-9,by-14,1,2,'#fff');ctx.globalAlpha=1;
    if(leap>=.3&&!splashed){splashed=true;for(i=0;i<(S<=2?18:28);i++)drops.push({x:cx-4+Math.random()*6,y:by-17,vx:-12-Math.random()*52,vy:-34-Math.random()*44,l:1.3,c:i%3?'#8fd6ec':'#e9fbff'})}
  }

  /* sprouts, tulips, candle: gentle things that sway */
  function drawPlants(t){
    var a=topY+2,sx=bowlX+27,i,sway=reduce?0:Math.sin(t*1.3),grown=reduce?1:ease((t-.4)/1.8);
    for(i=0;i<18;i++){var h=Math.round((7+noise(i*3.3)*4)*grown),k=Math.round(sway*(h/11)*(i%2?1:.4));rect(sx+i,a-5-Math.ceil(h/2),1,Math.ceil(h/2),G3);rect(sx+i+k,a-5-h,1,Math.floor(h/2)+1,i%3?G2:G1)}
    if(bowlX+80<W){var lx=bowlX+66,fl=reduce?0:Math.round(Math.sin(t*9)*.6);ctx.globalAlpha=.12;ctx.fillStyle='#ffb45a';for(var j=-8;j<=8;j++){var w=Math.round(Math.sqrt(64-j*j));ctx.fillRect(lx-w,a-17+j,w*2+1,1)}ctx.globalAlpha=1;rect(lx,a-15,1,1,DARK);rect(lx-1,a-18,3,3,'#ff9a3c');rect(lx+fl,a-20,1,3,GOLD);rect(lx,a-17,1,2,'#fff6d0')}
    tulips.forEach(function(q){
      var gr=reduce?1:ease((t-q.at)/1.4),h=Math.round(q.h*gr),by=soil(q.x)+2,k=Math.round((reduce?0:Math.sin(t*1.2+q.p))*1.3*gr),x=q.x,y=by-h,open=q.open||0;
      if(h<2)return;
      rect(x,by-Math.ceil(h/2),1,Math.ceil(h/2),G3);rect(x+(k/2|0),y,1,Math.floor(h/2)+1,G2);
      if(h>7){rect(x-2,by-6,2,5,G2);rect(x-3,by-8,1,4,G1);rect(x+1,by-5,2,4,G3);rect(x+3,by-7,1,4,G2)}
      x+=k;
      var want=spring?1:0;q.open=open+(want-open)*(reduce?1:.06);
      if(q.open>.5){rect(x-3,y-4,7,4,q.c[0]);rect(x-3,y-6,2,2,q.c[0]);rect(x,y-6,1,2,q.c[0]);rect(x+2,y-6,2,2,q.c[0]);rect(x-2,y,5,1,q.c[1]);rect(x+2,y-4,2,4,q.c[1])}
      else{rect(x-1,y-5,3,5,q.c[0]);rect(x+1,y-5,1,5,q.c[1]);rect(x-1,y-1,3,1,G2)}                             /* still a bud */
    });
  }

  /* ---------- blossom petals in the air ---------- */
  function drawPetals(t,dt){
    petals=petals.filter(function(q){
      q.y+=q.v*dt;q.x+=(Math.sin(t*1.1+q.p)*9-5)*dt;
      if(q.y>H+3){if(q.once)return false;q.y=-3;q.x=Math.random()*W*1.1}
      if(q.x<-3)q.x=W+2;
      var text=Math.abs(q.x-W/2)<(S<=2?W*.38:W*.21)&&q.y>H*.15&&q.y<H*.86;
      q.d+=((text?.25:.9)-q.d)*Math.min(1,dt*3);
      ctx.globalAlpha=q.d*Math.min(1,Math.max(0,(H-q.y)/14));
      var f=Math.sin(t*3+q.p*3);ctx.fillStyle=q.c;ctx.fillRect(q.x|0,q.y|0,f>.3?3:2,f>.3?1:2);if(f<-.5)ctx.fillRect((q.x|0)+1,(q.y|0)+1,2,1);
      return true;
    });
    ctx.globalAlpha=1;
  }

  /* ---------- the bird on the S ---------- */
  var spot=document.querySelector('h1 .hat'),bi=document.createElement('canvas'),bc=bi.getContext('2d'),birdSay=document.createElement('b');
  var birdAt=-9,birdHide=0,reply=0,notes=[],noteAt=0;
  bi.width=22;bi.height=20;bi.className='bird';birdSay.className='bub birdb';
  if(spot){spot.appendChild(bi);spot.appendChild(birdSay)}
  function drawBird(t){
    if(!spot)return;
    var k=t-birdAt,fly=k<2.4&&!reduce,rest=t%5.6,sing=k<.4||rest<1.3,q=function(x,y,w,h,c){bc.fillStyle=c;bc.fillRect(x,y,w,h)};
    var hop=!reduce&&rest>3&&rest<3.8?Math.round(Math.abs(Math.sin((rest-3)/.4*Math.PI))*2):0,look=!reduce&&Math.sin(t*.8)<-.5,x=0,y=0,dir=1;
    var B1='#38b6b0',B2='#1f827f',B3='#7fd8d4',O='#ff9a4a',O2='#ffc48a';
    if(fly){                                                                       /* clicked: one round trip, back to the same spot */
      var u=k/2.4,a=u*Math.PI*2;x=-(1-Math.cos(a))*1.7;y=-(1-Math.cos(a))*.55-Math.sin(a)*.6;dir=u<.5?-1:1;   /* to the left, away from the text */
    }
    /* whole pixels only, and the mirror image is drawn, not flipped by the browser: both would make him blurry */
    var bw=spot.offsetWidth,bh=spot.offsetHeight,face=fly?dir:look?-1:1;
    bi.style.transform='translate('+(fly?Math.round(x*.62*bw):0)+'px,'+(fly?Math.round(y*.7*bh):-Math.round(hop*bh/20))+'px)';
    birdSay.style.transform='translate(-50%,0) translate3d('+Math.round(x*.62*spot.offsetWidth)+'px,'+Math.round((fly?y*.7:0)*spot.offsetHeight)+'px,0)';   /* flies with him */
    bc.setTransform(1,0,0,1,0,0);bc.clearRect(0,0,22,20);if(face<0)bc.setTransform(-1,0,0,1,22,0);
    if(!fly){q(9,17,1,2,O);q(12,17,1,2,O);q(8,19,3,1,O);q(11,19,3,1,O)}
    q(2,11+(fly?0:sing?-1:0),4,2,B2);q(4,12,3,2,B2);                               /* tail */
    q(6,10,10,6,B1);q(7,9,8,8,B1);q(10,12,6,4,O);q(10,15,4,2,O2);                  /* body and breast */
    q(11,4,7,7,B1);q(12,3,5,9,B1);q(15,8,3,3,O);q(12,4,3,1,B3);                     /* head */
    q(15,5,2,2,DARK);q(16,5,1,1,'#fff');
    if(sing&&Math.sin(t*16)>0||fly&&k<.4){q(18,6,3,1,GOLD);q(18,8,2,1,GOLD2)}else{q(18,6,3,2,GOLD);q(18,7,2,1,GOLD2)}
    if(fly){if(Math.sin(t*30)>0){q(7,3,4,8,B2);q(5,1,4,5,B3)}else{q(6,12,5,6,B2);q(5,16,4,3,B3)}}
    else{q(6,10,6,4,B2);q(5,11,2,3,B2);q(7,10,4,1,B3)}
    /* music notes while he sings */
    if(!reduce&&!fly&&rest<1.3&&t>noteAt){
      noteAt=t+.5;var b=spot.getBoundingClientRect(),c=can.getBoundingClientRect();
      notes.push({x:(b.right-c.left)/S+1,y:(b.top-c.top)/S+3,l:1.5,c:notes.length%2?'#ff9fc0':'#7fd8d4'});
    }
  }
  function drawNotes(dt,t){
    notes=notes.filter(function(n){
      n.l-=dt;n.y-=9*dt;var x=Math.round(n.x+Math.sin(n.l*5)*1.5),y=Math.round(n.y);
      ctx.globalAlpha=Math.min(1,n.l*1.6);if(S<=2){rect(x+1,y-3,1,4,n.c);rect(x,y,2,2,n.c);rect(x+2,y-3,1,1,n.c)}else{rect(x+2,y-4,1,5,n.c);rect(x,y,3,2,n.c);rect(x+3,y-4,2,1,n.c);rect(x+4,y-3,1,1,n.c)}
      return n.l>0;
    });
    drops=drops.filter(function(p){p.l-=dt;p.vy+=130*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.l*3);rect(p.x|0,p.y|0,1,2,p.c);return p.l>0&&p.y<topY+8});
    ctx.globalAlpha=1;
  }

  /* ---------- one picture ---------- */
  var last=0;
  function draw(t){
    var dt=Math.min(.1,Math.max(0,t-last)),p=fishAt(t,dt);last=t;
    party=t-partyAt<1.4?(t-partyAt)/.7:0;                                          /* two happy jumps at the moment itself */
    ctx.clearRect(0,0,W,H);
    drawBird(t);
    if(!reduce)drawPetals(t,dt);
    drawHaji(t,false);
    ctx.drawImage(still,0,0);
    drawPlants(t);
    drawBowl(t,p);
    drawCat(t,p);
    if(t-splashAt>=.3&&t-splashAt<1.15&&!reduce)drawFishOver(t);
    drawHaji(t,true);
    drawNotes(dt,t);
  }
  function drawFishOver(t){var u=(t-splashAt-.3)/.85;drawFish(Math.round(bowlX+4-u*8),Math.round(topY-9-Math.sin(u*Math.PI)*24),-1,t)}

  /* ---------- run only while it can be seen, 30 pictures a second ---------- */
  var id=0,seen=true,running=false,clock=0,prev=0;
  function frame(now){
    if(!running)return;
    if(!root.classList.contains('nowruz')){check();return}
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    clock+=Math.min(.1,(now-prev)/1000);prev=now;draw(clock);
  }
  function check(){
    var go=!reduce&&seen&&!document.hidden&&root.classList.contains('nowruz');
    if(go===running)return;
    running=go;
    if(go){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);

  /* ---------- clicks ---------- */
  var SAY=['Meow!','Fish? What fish?','I was just looking!','Purrrr...','This is my table now','Pet me again!','Seven S things, zero snacks','I can smell the garlic','Happy Nowruz!','Five more minutes...','The bird knows too much','I am a very good cat'],
      WET=['Hey! No fair!','I hate water!','He started it!','Not my fur!','Not again!','That fish is evil!','I just got dry!','OK, you win, fish'],no=0,wno=0,hide=0,later=0;
  function speak(words){
    bub.textContent=words;hbub.classList.remove('on');
    settle(bub,cat,20,13,0,[-3,4,19],[42,-5],10);
    bub.classList.add('on');clearTimeout(hide);hide=setTimeout(function(){bub.classList.remove('on')},2200);
  }
  /* puts a speech bubble in the emptiest spot: above the head, a bit further right, or beside the character.
     Spots that would cover the name, the text, the button or leave the screen lose. Returns the top it got. */
  function settle(bub,el,head,gap,hop,left,right,look){
    var box=el.getBoundingClientRect(),area=hero.getBoundingClientRect(),w=bub.offsetWidth,h=bub.offsetHeight,big=hero.querySelector('.big');
    var b=big.getBoundingClientRect(),half=parseFloat(getComputedStyle(big).fontSize)*2.4,mid=area.left+hero.clientWidth/2,g=hero.querySelector('.goal').getBoundingClientRect(),c=hero.querySelector('.cta').getBoundingClientRect();
    var walls=[[mid-half,b.top,mid+half,b.bottom+2],[g.left,g.top-42,g.right,g.bottom],[c.left-6,c.top-6,c.right+6,c.bottom+5]];
    var up=-gap*S-h-8,min=area.left+8-box.left,max=area.right-box.left-w-10,spots=[[Math.max(min,Math.min(head*S-w/2,max)),up,'']],best=null;
    if(el===haji){var o=cat.getBoundingClientRect();walls.push([o.left,o.top-6*S,o.right,o.bottom]);spots.push([Math.max(min,Math.min(head*S-w/2,max)),c.bottom+7-box.top,'',300])}   /* he leaves the cat alone; no room at all: over his own hat */
    walls.forEach(function(q){spots.push([q[2]+8-box.left,up,'']);spots.push([q[0]-8-w-box.left,up,''])});
    if(left)spots.push([left[0]*S-w-8,Math.min(left[1]*S,left[2]*S-h),'side']);          /* left[2]: it ends above his back, so it never covers him */
    if(right){spots.push([right[0]*S+8,right[1]*S-Math.max(0,h-30),'rside']);spots.push([right[0]*S+8,right[1]*S,'rside'])}
    spots.forEach(function(p,i){
      var l=box.left+p[0],t=box.top+p[1]-hop*S,r=l+w,d=box.top+p[1]+h,cost=i*.01+(p[3]||0)+(Math.max(0,min-p[0])+Math.max(0,p[0]-max))*h*20;
      if(!p[2]&&(head*S-p[0]<14||head*S-p[0]>w-14))cost+=400;                      /* the little tail must still reach the head */
      walls.forEach(function(q){cost+=Math.max(0,Math.min(r,q[2])-Math.max(l,q[0]))*Math.max(0,Math.min(d,q[3])-Math.max(t,q[1]))});
      if(!best||cost<best[3])best=[p[0],p[1],p[2],cost];
    });
    bub.classList.toggle('side',best[2]==='side');bub.classList.toggle('rside',best[2]==='rside');
    bub.style.left=Math.round(best[0])+'px';bub.style.top=Math.round(best[1])+'px';
    bub.style.setProperty('--tail',Math.round(Math.max(8,Math.min(w-18,head*S-best[0]-4)))+'px');
    bub.style.setProperty('--ty',Math.round(Math.max(9,Math.min(h-11,look*S-best[1]))-4)+'px');   /* beside him, the tail points at his face */
    return best[1];
  }
  /* Persian first: "I'm Haji Firuz!" and "I'm only here one day a year!" */
  var HSAY=['Haji Firuzam!','Sali ye ruzam!','I only work one day a year!','Best job ever!','Dance with me!','Spring is here!','This is a dayereh!','Any song requests?','See you next year!'],hno=2,hhide=0;
  function hajiSpeak(words){
    if(hajiIn<0||!root.classList.contains('nowruz'))return;
    hbub.textContent=words;bub.classList.remove('on');
    settle(hbub,haji,15,18,0,null,[40,-12],6);
    hbub.classList.add('on');clearTimeout(hhide);hhide=setTimeout(function(){hbub.classList.remove('on')},2100);
  }
  haji.addEventListener('click',function(){spinAt=clock;hajiSpeak(HSAY[hno++%HSAY.length]);if(reduce)draw(clock)});
  cat.addEventListener('click',function(){clearTimeout(later);speak(SAY[no++%SAY.length]);if(reduce)draw(clock)});
  /* click the bowl: he grabs, the fish jumps and splashes him */
  bowl.addEventListener('click',function(){
    if(clock-splashAt<2.2&&!reduce)return;
    if(!reduce){splashAt=clock;splashed=false;bub.classList.remove('on')}
    clearTimeout(later);later=setTimeout(function(){speak(WET[wno++%WET.length])},reduce?0:750);
  });
  if(spot)spot.addEventListener('click',function(e){
    e.stopPropagation();                                                          /* must not start the name typing again */
    if(clock-birdAt<2.6&&!reduce)return;
    birdAt=clock;birdSay.textContent='Tweet!';birdSay.classList.add('on');
    clearTimeout(birdHide);birdHide=setTimeout(function(){birdSay.classList.remove('on')},1500);
    clearTimeout(reply);reply=setTimeout(function(){speak('Come back, birdie!')},250);
    if(reduce)draw(clock);
  });

  /* ---------- the moment spring starts ---------- */
  function welcome(){
    spring=true;partyAt=clock;birdAt=clock;speak('Happy Nowruz!');setTimeout(hajiCome,1500);
    for(var i=0;i<(S<=2?34:70);i++)petals.push({x:Math.random()*W*1.1,y:-Math.random()*H*.9,v:16+Math.random()*16,p:Math.random()*6,d:1,once:true,c:['#ffc4d8','#ff9fc0','#fff0f5'][i%3]});
  }
  root.addEventListener('midnight',function(){layout();welcome()});
  if(!root.classList.contains('ny-go')&&!root.classList.contains('ny-wait'))setTimeout(hajiCome,reduce?0:2600);   /* the days after */
  if(root.classList.contains('ny-go'))setTimeout(welcome,2600);                     /* opened later that day: wait until the name is typed */

  var rz=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  layout();check();
  if(reduce)draw(3);
}
