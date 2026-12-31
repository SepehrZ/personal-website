/* Halloween: a crooked house with a door to knock on. Every knock, another monster opens, and none of them is good at being scary.
   A grumpy pumpkin sits outside, with a cat on his head. After six monsters there is a party.
   Press a gravestone and a small hand comes up, or a skeleton who has to fight his way out. Hit him when he is out, and he falls to pieces. Press the moon and it turns red, and the bats fly out. */
import {kit} from './kit';
export function start(){
  var INK='#120e1c',WHITE='#f6f2ff',H1='#5a4b7e',H2='#483b68',H3='#372c53',H4='#281f3f',R1='#3a2d5c',R2='#2a2046',R3='#7657b0',LIT='#ffb43d',LIT2='#ffd98a',DOOR='#8c3f4c',DOOR2='#662c3a',
      OR='#f0852c',OR2='#c25f1e',OR3='#ffad55',FLAME='#ffe07a',C1='#3f3659',C2='#2c2541',C3='#5a4f7c',EYE='#c8f060',GREEN='#7bc25a',GREEN2='#4e8c42',BONE='#efe9da',BONE2='#c3b9a4',CANDY=['#ff6f91','#7fd7f5','#ffd257','#a6e36a','#c79bff'];
  var HX=10,PX=-40;                                                                             /* from the foot: the house, the pumpkin */
  /* the top of the hill is wide, but the hill never covers the two small lines on the left */
  function wide(K){
    var hl=K.hero.querySelector('.hl'),hr=hl&&hl.offsetWidth?(hl.offsetLeft+hl.offsetWidth)/K.S+6:0,w=Math.max(44,(K.H-K.lowH-K.footY)*1.45);
    var top=Math.min(-70,Math.max(-134,hr?hr+w*.6-K.footX:-134)),low=hr+48+w*.92-K.footX;
    return hr&&low>top&&low<=-64?low:top;                                                       /* leave flat grass next to the two small lines, for a gravestone */
  }
  var K=kit({
    cls:'halloween',color:'#ff9f4a',foot:[42,56],flat:wide,steep:1.45,head:4,strip:[12,17],
    ground:function(x,K){return Math.round(K.footY+K.drop(x))},
    boxes:function(K){return[[K.footX-22,K.footY-86,K.footX+40,K.footY],[K.footX-58,K.footY-54,K.footX+42,K.footY+4]]},
    keep:function(K){
      var hl=K.hero.querySelector('.hl'),t=hl&&hl.offsetWidth?[hl.offsetLeft/K.S-1,hl.offsetTop/K.S-1,(hl.offsetLeft+hl.offsetWidth)/K.S+1,(hl.offsetTop+hl.offsetHeight)/K.S+1]:[0,0,0,0];      /* the two small lines count four times */
      return[t,t,t,t].concat(GRAVES.map(function(g,i){var p=g.up>0&&grave(i,K),x=p&&spotOf(i,g);return p?[x-(g.who?14:9),p[1]-(g.who?(K.t-g.up>.6+OUT&&!(g.boom>0&&K.t-g.boom<WHOLE)?40:24):18),x+(g.who?14:9),p[1]]:[0,0,0,0]})).concat([[K.footX+PX-16,K.footY-70,K.footX+PX+16,K.footY]].concat(who>=0||party?[[K.footX+HX-13,K.footY-36,K.footX+HX+13,K.footY-14]]:[]))},
    air:{many:.7,speed:-4,sway:6,draw:function(x,y,big,turn){K.px(x,y,1,1,big?'#8a74c8':'#54467c');if(big&&turn)K.px(x,y-1,1,1,'#54467c')}},
    still:yard,
    place:function(K){
      var m=moonAt(K);moon.hidden=!m;if(m)K.area(moon,m[0]-m[2],m[1]-m[2],m[2]*2,m[2]*2);
      GRAVES.forEach(function(g,i){var p=grave(i,K);g.b.hidden=!p;if(p){K.area(g.b,p[0]-11,p[1]-16,22,19);g.b.bub.style.maxWidth='150px'}});
      if(sk){sk.hidden=true;skAt='-'}
      K.area(pum,K.footX+PX-15,K.footY-24,30,26);K.area(cat,K.footX+PX-10,K.footY-52,20,29);K.area(door,K.footX+HX-13,K.footY-34,26,36);
    },
    sky:night,draw:scene,front:front,reset:function(){lamp(0)},
    top:{word:'Eek!',label:'A small bat on the name. Press it',draw:bat}
  });
  if(!K)return;
  var moon=K.button('moon','The full moon. Press it, if you dare'),
      GRAVES=[{b:K.button('grave0','A gravestone that says BRB. Press to see who comes up',{head:11,side:[-6,6],rside:[28,6],hop:4}),hit:-99,up:-99},{b:K.button('grave1','A gravestone that says RIP. Press to see who comes up',{head:11,side:[-6,6],rside:[28,6],hop:4}),hit:-99,up:-99}];
  var sk=K.button('skeleton','A skeleton who just got out. Press to hit him');sk.hidden=true;
  var pum=K.button('pumpkin','Grumpy pumpkin with a cat on his head. Press to talk to him',{head:15,side:[-2,2],rside:[31,2],hop:3}),cat=K.button('blackcat','Black cat with a witch hat. Press to talk to her',{head:10,side:[-2,10],rside:[21,10],hop:3}),
      door=K.button('door','The door of the crooked house. Press to knock',{head:13,side:[-2,4],rside:[27,4],hop:3});
  pum.over=30;pum.bub.style.maxWidth=cat.bub.style.maxWidth='160px';
  var P=K.puppet(48,40,[OR,OR2,OR3,'#5d8a3f','#3f6630',FLAME,'#fff3b8','#8a3d12'],INK),C=K.puppet(48,48,[C1,C2,C3,'#6a4fa0','#4b3678','#ff9f4a','#f0a3c0'],INK),
      M=K.puppet(56,56,[WHITE,'#cdc4e6',BONE,BONE2,GREEN,GREEN2,'#2c2541','#8c3f4c','#b84a58','#6a4fa0','#4b3678','#8a5a3c','#5f3b28','#c08a5c','#f2d6c8','#d9b0a4','#4a6fa8','#3a3050'],INK),MF=50,MC=28;

/* the stones stand where they fit: never under the text, the button or the two small lines, and never on the slope */
  var spots=null;
  function grave(i,K){
    var key=[K.W,K.H,K.footX,K.footY,K.ctaRight,K.under].join();
    if(!spots||spots.key!==key){
      var hl=K.hero.querySelector('.hl'),hr=hl&&hl.offsetWidth?Math.ceil((hl.offsetLeft+hl.offsetWidth)/K.S)+3:0,list=[],x=K.footX-90,tall=40;
      for(;x>=17&&list.length<2;x--){
        var g=Math.round(K.footY+K.drop(x))+2,top=g-tall,L=x-12;
        if(L-(list.length?22:0)<hr)break;                                                        /* the second one needs room for the skeleton on its left */
        var a=x-(list.length?36:12),b=x+(list.length?12:36),foot=K.flatX-Math.max(44,(K.H-K.lowH-K.footY)*1.45)*.9;
        if(!(b<=foot||a>=K.flatX-4))continue;                                                   /* the slope is between foot and flatX: nobody stands there */
        if(x+30>K.W-K.goalRight&&x-30<K.goalRight&&top-16<K.goalUnder)continue;
        if(x+30>K.W-K.ctaRight&&x-30<K.ctaRight&&top-14<K.under)continue;
        list.push([x,g]);x-=30;
      }
      spots={key:key,list:list};
    }
    return spots.list[i]||null;
  }
  /* two old stones in the grass. A knock makes them wobble */
  function stones(t){
    GRAVES.forEach(function(g,n){
      var p=grave(n,K);if(!p)return;var x=p[0],b=p[1],w=8,H=13-n,k=t-g.hit,sh=k>=0&&k<.7&&!K.reduce?Math.sin(k*32)*(1-k/.7)*2.4:0,y,h,m,c;
      for(y=0;y<H;y++){h=y<4?[4,6,7,8][y]:w;m=x+Math.round(sh*(1-y/H));K.px(m-h-1,b-H+y,h*2+3,1,INK);K.px(m-h,b-H+y,h*2+1,1,'#837c9c');K.px(m-h,b-H+y,2,1,'#a9a2c2');K.px(m+h-1,b-H+y,2,1,'#5d5776')}
      m=x+Math.round(sh);K.px(m-3,b-H-1,7,1,INK);K.text(n?'RIP':'BRB',x+Math.round(sh*.5)-5,b-H+4,'#38324c');
      for(h=-9;h<=9;h++)if(K.noise(h*3.1+n)>.35)K.px(x+h,b+1,1,2,'#4a3b34');
    });
  }
  /* the moon stands next to the house, and never behind the text */
  function moonAt(K){
    var R=K.small?20:26,x=K.footX-(K.small?26:34),y=K.footY-(K.small?68:74);
    if(y-R-6<K.goalUnder&&x-R-8<K.goalRight){x=K.footX+HX+(K.small?14:26);y=K.footY-(K.small?74:80);R=K.small?16:20}
    return y-R-6<K.goalUnder&&x-R-8<K.goalRight?null:[x,y,R];
  }
  /* ---------- the yard and the house ---------- */
  function lean(h){return Math.round(Math.sin(h*.045)*2.6)}                                    /* the house is not straight */
  function yard(q,s,K){
    var x,y,h,k,fx=K.footX,fy=K.footY,hx=fx+HX,c;
    K.hill(q,['#7d8a5c','#54684f','#3a4c45','#28353a','#1c242e'],function(x){return Math.round(fy+K.drop(x))},true,.976);
    /* stones on the way to the door */
    [[-3,5,5],[-7,10,6],[-13,16,7]].forEach(function(p){if(fy+p[1]<K.H-3){q(hx+p[0]-p[2],fy+p[1],p[2]*2,2,'#8d86a6');q(hx+p[0]-p[2]+1,fy+p[1]+2,p[2]*2-2,1,'#4c4766')}});
    /* the walls */
    for(h=0;h<50;h++){y=fy-h;var o=lean(h);for(x=-24;x<=24;x++){c=h%4===0?H4:x<-21?'#75629f':x>18?H3:K.noise(Math.floor(h/4)*3.7+Math.floor((x+90)/11)*1.9)>.7?H3:x<-4?H1:H2;q(hx+x+o,y,1,1,Math.abs(x)===24?INK:c)}}
    /* the roof: steep, with a tip that bends over */
    for(h=0;h<38;h++){
      y=fy-47-h;k=h/38;var w2=Math.round(31*Math.pow(1-k,1.35)+1),t=lean(47+h)+Math.round(k*k*k*9);
      for(x=-w2;x<=w2;x++){c=x<=-w2+1?R3:h%5===0?INK:(x+Math.floor(h/5)*3+90)%7===0?R2:x>w2*.45?R2:R1;q(hx+x+t,y,1,1,Math.abs(x)===w2?INK:c)}
    }
    q(hx+lean(84)+7,fy-87,3,4,INK);q(hx+lean(84)+8,fy-86,1,2,LIT);
    q(hx-33+lean(46),fy-47,67,3,INK);q(hx-32+lean(46),fy-46,65,1,R3);
    /* porch: a small roof on two sticks, and the steps */
    q(hx-15,fy-34,31,4,INK);q(hx-14,fy-33,29,2,R1);q(hx-14,fy-33,29,1,R3);[-14,13].forEach(function(d){q(hx+d-1,fy-30,4,29,INK);q(hx+d,fy-30,2,28,'#7a66a6')});
    q(hx-17,fy-3,35,3,INK);q(hx-16,fy-3,33,2,'#6d5d94');q(hx-19,fy,39,3,INK);q(hx-18,fy,37,2,'#57497a');
  }
  function win(x,y,w,h,on,c){K.px(x-1,y-1,w+2,h+2,INK);K.px(x-2,y+h+1,w+4,1,'#8f7bc0');K.px(x,y,w,h,on?LIT:'#1c1530');if(on){K.px(x,y,w,2,LIT2);K.px(x+1,y+h-1,w-1,1,'#d98a2a')}if(c)c()}
  function bars(x,y,w,h){K.px(x+Math.floor(w/2),y,1,h,INK);K.px(x,y+Math.floor(h/2),w,1,INK)}
  /* what moves on the house: light in the windows, and somebody behind them */
  function house(t){
    var hx=K.footX+HX,fy=K.footY,T=K.reduce?1:t,o=lean(42),n=Math.floor(T/3.4)%5,a=T%3.4,peek=K.clamp(Math.min(a*3,(2.6-a)*3),0,1)*5;
    /* left window: two eyes look out. Right window: a shadow walks by */
    win(hx-21+o,fy-44,9,10,true,function(){if(n%2===0){K.px(hx-20+o,fy-35-peek,7,peek+1,'#2a1d38');if(peek>3){K.px(hx-19+o,fy-33-peek,2,2,WHITE);K.px(hx-16+o,fy-33-peek,2,2,WHITE);K.px(hx-18+o,fy-32-peek,1,1,INK);K.px(hx-15+o,fy-32-peek,1,1,INK)}}});bars(hx-21+o,fy-44,9,10);
    win(hx+12+o,fy-44,9,10,true,function(){var w=((T*2.2)%16)-4;for(var j=0;j<4;j++){var X=hx+12+o+Math.round(w)+j;if(X>=hx+12+o&&X<hx+21+o)K.px(X,fy-41+(j===0||j===3?1:0),1,7,'#a5621c')}});bars(hx+12+o,fy-44,9,10);
    /* the round window in the roof */
    var u=hx+lean(64)+1,v=fy-64;for(var j=-6;j<=6;j++){var w=Math.round(Math.sqrt(38-j*j));K.px(u-w,v+j,w*2+1,1,INK)}for(j=-5;j<=5;j++){w=Math.round(Math.sqrt(26-j*j));K.px(u-w,v+j,w*2+1,1,party&&!K.reduce?CANDY[Math.floor(t*3)%5]:j<-2?LIT2:LIT)}K.px(u,v-5,1,11,INK);K.px(u-5,v,11,1,INK);
  }
  function doorway(t,op){                                                                       /* op: 0 shut .. 1 open */
    var x=K.footX+HX-8,y=K.footY-28,w=17,h=25,j;
    K.px(x-2,y-2,w+4,h+2,INK);K.px(x-1,y-1,w+2,h+1,'#8f7bc0');K.px(x,y,w,h,'#1a1228');
    if(op>0)for(j=0;j<h;j++)K.px(x,y+j,w,1,j>h-8?'#c9762a':j>h-15?'#9a5226':'#6b3422');
    var d=Math.round(w*(1-op*.82));K.px(x,y,d,h,DOOR);K.px(x,y,1,h,'#b85a66');if(d>6){K.px(x+3,y+2,d-6,8,DOOR2);K.px(x+3,y+13,d-6,9,DOOR2);if(op<.3){K.px(x+w-4,y+12,2,2,LIT);K.px(x+7,y+4,3,3,'#d9d2ea');K.px(x+7,y+5,1,1,INK);K.px(x+9,y+5,1,1,INK);K.px(x+8,y+7,1,2,LIT)}}K.px(x+d,y,1,h,INK);
  }

  /* ---------- the sky: a big moon, and bats ---------- */
  function night(t){
    var m=moonAt(K),T=K.reduce?2:t,red=blood(t);if(!m)return;var mx=m[0],my=m[1],R=m[2],n=Math.round(red*8)/8;
    K.disc(mx,my,R,[['#f3e9c8','#ffa184'],['#eadfba','#ff7454'],['#dfd2a8','#fb5240'],['#cfc096','#dc3a3c']].map(function(c){return blend(c[0],c[1],n)}),blend('#4a3f5c','#a02a34',n),[[-8,-7,4,'#d6c99e','#f04a3e'],[7,5,5,'#d1c398','#e2423a'],[-4,10,3,'#cbbd92','#d83c38'],[10,-9,2,'#d6c99e','#f04a3e']].map(function(c){return[c[0]*R/26,c[1]*R/26,c[2],blend(c[3],c[4],n)]}));
    if(red>.05){var z=R+9,c0=K.clamp(Math.round(mx-z),0,K.W),r0=K.clamp(Math.round(my-z),0,K.H),c1=K.clamp(Math.round(mx+z),0,K.W),r1=K.clamp(Math.round(my+z),0,K.H);shot=c1>c0&&r1>r0?{x:c0,y:r0,d:K.ctx.getImageData(c0,r0,c1-c0,r1-r0)}:null;return}
    shot=null;
    for(var i=0;i<3;i++){var a=T*(.5+i*.13)+i*2.1,x=mx+Math.cos(a)*(R+8+i*4),y=my+Math.sin(a*1.3)*(R*.5)+i*3-4,f=K.reduce?1:Math.floor(T*9+i*2)%2,c='#2a2046';K.px(x-1,y,3,2,c);K.px(x-1,y-1,1,1,c);K.px(x+1,y-1,1,1,c);if(f){K.px(x-4,y-1,3,1,c);K.px(x+2,y-1,3,1,c);K.px(x-5,y,1,1,c);K.px(x+5,y,1,1,c)}else{K.px(x-4,y+1,3,1,c);K.px(x+2,y+1,3,1,c);K.px(x-5,y+2,1,1,c);K.px(x+5,y+2,1,1,c)}}
  }
  function blend(a,b,k){var o='#';for(var i=1;i<7;i+=2){var u=parseInt(a.substr(i,2),16),v=parseInt(b.substr(i,2),16);o+=('0'+Math.round(u+(v-u)*k).toString(16)).slice(-2)}return o}

  /* ---------- the blood moon: the page goes dark, the moon goes red, and the bats fly out of it ---------- */
  var eyesAt=null,bloodAt=-99,LONG=9.4,shot=null,cut=document.createElement('canvas'),swarm=[],lampAt=-1,words=[].slice.call(document.querySelectorAll('header,.hero .ring,.hero .prompt,.hero .big,.hero .role,.hero .goal,.hero .hl,.hero .cta,.hero .cross'));
  function blood(t){var T=t-bloodAt;if(K.reduce)return bloodAt>0?1:0;return T<0||T>LONG?0:K.ease(T/1.3)*(1-K.ease((T-LONG+1.4)/1.3))}
  function lamp(v){v=Math.round(v*20)/20;if(v===lampAt)return;lampAt=v;words.forEach(function(e){e.style.opacity=v?String(Math.max(.04,1-v*.96)):''})}
  /* almost black, so in the dark you see only the eyes. In front of the moon you see the whole bat */
  function smallBat(x,y,f,big){
    x=Math.round(x);y=Math.round(y);var c='#1d1230',d='#2b1b42',w=big?7:5,i;
    K.px(x-1,y-1,3,4,c);K.px(x-1,y-2,1,1,c);K.px(x+1,y-2,1,1,c);
    for(i=0;i<w;i++){var v=f?-Math.round(i*.8)+(i>w-2?1:0):Math.round(i*.6);[-1,1].forEach(function(s){K.px(x+s*(2+i),y+v-(i<2?1:0),1,i===w-1?1:i%2?2:3,i%2?d:c)})}
    K.ctx.globalAlpha=.28;K.px(x-3,y-1,3,3,'#ff2a1a');K.px(x+1,y-1,3,3,'#ff2a1a');K.ctx.globalAlpha=1;K.px(x-2,y,1,1,'#ff5a3a');K.px(x-1,y,1,1,'#ff2a1a');K.px(x+1,y,1,1,'#ff5a3a');K.px(x+2,y,1,1,'#ff2a1a');
  }
  /* saves some dots of the picture before the light goes out, and puts them back on the black */
  function keepLit(x,y,w,h,ok){
    x=K.clamp(Math.round(x),0,K.W-1);y=K.clamp(Math.round(y),0,K.H-1);w=Math.min(w,K.W-x);h=Math.min(h,K.H-y);if(w<1||h<1)return null;
    var im=K.ctx.getImageData(x,y,w,h),d=im.data;for(var i=0;i<d.length;i+=4)if(!ok(d,i))d[i+3]=0;return{x:x,y:y,im:im};
  }
  function putLit(k){if(!k)return;cut.width=k.im.width;cut.height=k.im.height;cut.getContext('2d').putImageData(k.im,0,0);K.ctx.drawImage(cut,k.x,k.y)}
  /* a soft green light around the ghost, on the floor too, and then the ghost */
  function glow(g,k){
    var c=K.ctx,p=K.reduce?1:.8+.2*Math.sin(K.t*4),d=g.im.data,w=g.im.width,h=g.im.height,n=0,sx=0,sy=0,x,y;
    for(y=0;y<h;y+=2)for(x=0;x<w;x+=2)if(d[(y*w+x)*4+3]){n++;sx+=x;sy+=y}
    if(!n)return;var X=Math.round(g.x+sx/n),Y=Math.round(g.y+sy/n),s=Math.min(1,n/120);
    [[27,.05],[22,.07],[17,.1],[13,.12]].forEach(function(q){c.globalAlpha=q[1]*k*p*s;for(var j=-q[0];j<=q[0];j++){var a=Math.round(Math.sqrt(q[0]*q[0]+.5-j*j)*.86);if(Y+j<K.footY+3)K.px(X-a,Y+j,a*2+1,1,'#5cff6a')}});
    c.globalAlpha=Math.min(1,k*1.2);putLit(g);c.globalAlpha=1;
  }
  /* two big green eyes in the dark, with a soft light around them */
  function catEyes(k){
    var e=eyesAt,c=K.ctx,p=K.reduce?1:.8+.2*Math.sin(K.t*5);if(!e||e[2])return;
    [-4,4].forEach(function(s){var x=e[0]+s,y=e[1];
      [[6,.07],[5,.1],[4,.16]].forEach(function(q){c.globalAlpha=q[1]*k*p;for(var j=-q[0];j<=q[0];j++){var w=Math.round(Math.sqrt(q[0]*q[0]+.5-j*j));K.px(x-w,y+j,w*2+1,1,'#a8ff3c')}});
      c.globalAlpha=k;K.px(x-1,y-2,3,5,'#d6ff5c');K.px(x-2,y-1,5,3,'#d6ff5c');K.px(x-1,y-1,1,1,'#fbffe0');K.px(x+(e[3]>.3?1:e[3]<-.3?-1:0),y-2,1,5,'#0a0d05');
    });
    c.globalAlpha=1;
  }
  function bloodMoon(){
    var m=moonAt(K);if(!m)return;bloodAt=K.t;swarm=[];
    for(var i=0;i<46;i++){var a=K.noise(i*3.7+1)*6.283,v=34+K.noise(i*5.9)*60;swarm.push({a:a,v:v,at:1+K.noise(i*7.3)*1.9,w:K.noise(i*2.1)*6,big:i%3===0,x:m[0]+Math.cos(a)*m[2]*.4,y:m[1]+Math.sin(a)*m[2]*.4,turn:(K.noise(i*9.1)-.5)*1.1})}
  }
  function front(t){
    mist(t);risers(t);
    var red=blood(t),T=t-bloodAt;lamp(red);if(!red&&!swarm.length)return;
    /* what still shines: the moon (where nobody stands in front of it), the candle in the pumpkin, and the eyes of the cat */
    var A=shot&&shot.d.data,sky0=shot&&keepLit(shot.x,shot.y,shot.d.width,shot.d.height,function(d,i){return d[i]===A[i]&&d[i+1]===A[i+1]&&d[i+2]===A[i+2]&&d[i+3]>0}),
        face=keepLit(K.footX+PX-16,K.footY-52,33,54,function(d,i){return d[i]>240&&d[i+1]>215&&d[i+2]>100&&d[i+2]<190||d[i]===200&&d[i+1]===240&&d[i+2]===96});
    var bonesEyes=GRAVES.map(function(g,i){var p=g.up>0&&g.who&&grave(i,K);return p?keepLit(spotOf(i,g)-14,p[1]-48,29,52,function(d,j){return d[j]===200&&d[j+1]===240&&d[j+2]===96}):null});
    /* the ghost at the door glows green in the dark */
    var gh=who===0&&openAt>0?keepLit(K.footX+HX-19,K.footY-48,42,48,function(d,i){
      if(d[i]===246&&d[i+1]===242&&d[i+2]===255){d[i]=150;d[i+1]=255;d[i+2]=120;return true}
      if(d[i]===205&&d[i+1]===196&&d[i+2]===230){d[i]=74;d[i+1]=214;d[i+2]=92;return true}return false}):null;
    K.ctx.globalAlpha=.985*Math.min(1,red*1.15);K.px(0,0,K.W,K.H,'#060507');K.ctx.globalAlpha=1;
    putLit(sky0);putLit(face);bonesEyes.forEach(putLit);if(gh)glow(gh,red);
    swarm=swarm.filter(function(b,i){
      var k=T-b.at;if(k<0)return true;var out=K.out(k/3.4),a=b.a+b.turn*k*.5,X=b.x+Math.cos(a)*b.v*k*(.55+.45*out)+Math.sin(k*3+b.w)*4,Y=b.y+Math.sin(a)*b.v*k*.62+Math.cos(k*4+b.w)*4-k*3;
      if(k>6||X<-10||X>K.W+10||Y<-10||Y>K.H+4)return false;smallBat(X,Y,Math.floor(k*11+b.w)%2,b.big);return true;
    });
    catEyes(red);if(T>LONG&&!K.reduce)swarm=[];
  }

  /* ---------- who comes up: a small hand made of bones that holds things, and a skeleton who wants to get out ---------- */
  var BO=K.puppet(48,50,['#2c2541',BONE,BONE2,'#fffaf0','#8f8674',INK,'#d9503f','#a8352a','#8a5a3c','#b07a4e','#6b3f28','#7fd7f5','#4a9cc0','#c8f060'],INK),BF=46;
  function hand(x,y,o){
    var t=K.t,c=24,F=BF,w=o.wave||0,a=o.act,px=c+w*3.4,py=F-17,i,Q=.64,sc=function(p){return p.map(function(v,n){return n%2?F+(v-F)*Q:c+(v-c)*Q})},
        B=function(x,y,a,b,col){BO.blob(c+(x-c)*Q,F+(y-F)*Q,a*Q,b*Q,col)},L=function(p,w,col){BO.line(sc(p),Math.max(1.35,w*.7),col)};BO.begin();
    L([c-2.3,F+2,c-2.1+w*1.2,F-12],2.4,BONE);L([c+2.5,F+2,c+2.3+w*1.2,F-12],2.2,BONE2);B(c+w*1.4,F-12.4,3.6,2,BONE);
    if(a===1){L([px+.5,F-31,px+.5,F-9],2.2,'#8a5a3c')}                                          /* the stick of the sign, behind the fingers */
    B(px,py,5.2,4.6,BONE2);B(px-.7,py-.3,4.5,4.2,BONE);
    if(a===0){                                                                                 /* open hand */
      [[-4.4,-8,-6.6,-12.6],[-1.6,-10,-2.4,-16],[1.6,-10,2.4,-15.6],[4.4,-8,6.4,-12]].forEach(function(f,n){var k=w*(1.2+n*.1);L([px+f[0]*.8,py-3,px+f[0]+k,py+f[1]],2.3,n>2?BONE2:BONE);L([px+f[0]+k,py+f[1]-1,px+f[2]+k*2,py+f[3]],2.1,n>2?BONE2:BONE);B(px+f[0]+k,py+f[1],1.6,1.4,'#fffaf0')});
      L([px-4,py+1,px-8.4,py-2.4,px-10.4+w,py-6],2.2,BONE);
    }else if(a===3){                                                                           /* thumb up */
      L([px-3,py-2,px-3.4,py-8,px-2.8,py-12.6-(o.up||0)],2.9,BONE);B(px-3.3,py-7.6,1.9,1.6,'#fffaf0');for(i=0;i<4;i++){L([px-1,py-3+i*2.3,px+5.6-(i>2?1:0),py-3+i*2.3],1.9,i%2?BONE2:BONE)}
    }else{                                                                                     /* holds something */
      if(a===2){BO.shape(sc([px-6,py-9,px+6,py-9,px+5,py+3,px-5,py+3]),'#d9503f');BO.shape(sc([px+2.6,py-9,px+6,py-9,px+5,py+3,px+2,py+3]),'#a8352a');L([px+6,py-6.6,px+9.4,py-5.4,px+9,py-1.4,px+5.6,py-.4],1.9,'#a8352a');B(px,py-9,5.6,1.5,'#6b3f28')}
      for(i=0;i<3;i++)L([px-5.4,py-3.6+i*2.7,px+(a===2?.6:3.4),py-3.6+i*2.7],2,i%2?BONE2:BONE);
    }
    BO.show(x-c,y-F);
    if(a===2&&!K.reduce)for(i=0;i<3;i++){var k=(t*.6+i/3)%1;K.ctx.globalAlpha=(1-k)*.7*(o.k||0);K.px(x-2+i*2+Math.round(Math.sin(t*3+i*2)*.7),y-19-k*7,1,1,'#d8d2e6')}
    if(a===1){var bw=o.word.length*4+5,bx=Math.round(x+w*2)-Math.floor(bw/2),by=Math.round(y)-27;K.px(bx-1,by-1,bw+2,11,INK);K.px(bx,by,bw,9,'#b07a4e');K.px(bx,by+8,bw,1,'#8a5a3c');K.text(o.word,bx+3,by+2,'#2b1a10')}
    K.ctx.globalAlpha=1;
  }
  /* up = how far he is out of the ground, in dots */
  function stuck(x,y,o){
    var t=K.t,B=BO.blob,L=BO.line,up=o.up,hp=o.hop||0,sh=(o.push||o.arms==='cold')&&!K.reduce?Math.round(Math.sin(t*46)*.7):0,c=24+sh,F=BF,h=F-up+6,sy=h+8.4,i,S,e=o.push;BO.begin();if(o.tilt)BO.turn(24,F-7,o.tilt);
    if(!o.head){
    /* the back, the hips and the legs. You see them only when he is out */
    if(up>22){var lg=o.kick?Math.sin(t*10)*2.4:0;L([c-2.4,sy+13,c-3-Math.max(0,lg),sy+16,c-3,sy+19-Math.max(0,lg)],1.9,BONE);L([c+2.4,sy+13,c+3+Math.max(0,-lg),sy+16,c+3,sy+19-Math.max(0,-lg)],1.9,BONE2);B(c-3.8,sy+19.6-Math.max(0,lg),2.5,1.3,BONE);B(c+3.8,sy+19.6-Math.max(0,-lg),2.5,1.3,BONE2);B(c,sy+12,4.6,2,BONE)}
    L([c,h+4,c,sy+12],2,BONE2);
    for(i=0;i<3;i++){L([c-5.6+i*.7,sy+2.4+i*3,c,sy+3.4+i*3,c+5.6-i*.7,sy+2.4+i*3],1.5,i%2?BONE2:BONE)}
    L([c-6.4,sy,c+6.4,sy],2,BONE);
    /* the arms push on the grass, one can reach for the sky */
    [-1,1].forEach(function(d){
      if(d>0&&o.reach){L([c+6.4,sy,c+10,h+1-o.reach*3,c+9+Math.sin(t*9)*1.6,h-6-o.reach*4],1.9,BONE2);B(c+9+Math.sin(t*9)*1.6,h-7-o.reach*4,1.9,1.8,BONE);return}
      if(o.arms==='up'){var wv=Math.sin(t*10)*1.6*d;L([c+d*6.4,sy,c+d*10.4,h+3,c+d*9.6+wv,h-5],1.9,d>0?BONE2:BONE);B(c+d*9.6+wv,h-6.4,1.9,1.8,d>0?BONE2:BONE);return}
      if(o.arms==='cold'){L([c+d*6.4,sy,c+d*8.6,sy+5,c-d*1.6,sy+4+d],1.9,d>0?BONE2:BONE);B(c-d*2.4,sy+4+d,1.8,1.5,BONE);return}
      var ey=Math.min(F-4,sy-1.5);L([c+d*6.4,Math.min(sy,F+2),c+d*11,ey,24+d*11.4,F-1.4],1.9,d>0?BONE2:BONE);B(24+d*12,F-1.3,2.6,1.5,d>0?BONE2:BONE);
    });
    }
    /* the head */
    B(c,h,6.6,5.8,BONE2);B(c-.6,h-.4,6,5.2,BONE);B(c,h+4.6,3.9,2.5,BONE);B(c+1.4,h+5,2.4,1.8,BONE2);B(c-2.6,h-3,1.8,1.1,'#fffaf0');
    if(e)S=[[-5,-2,1,1,INK],[-4,-1,2,1,INK],[-5,0,1,1,INK],[4,-2,1,1,INK],[2,-1,2,1,INK],[4,0,1,1,INK],[-3,3,7,3,INK],[-2,4,1,1,BONE],[0,4,1,1,BONE],[2,4,1,1,BONE]];
    else{S=[[-5,-2,4,4,INK],[2,-2,4,4,INK]];if(o.shut)S.push([-5,-1,4,1,BONE2],[2,-1,4,1,BONE2]);else S.push([-4+(o.look||0),-1,2,2,'#c8f060'],[3+(o.look||0),-1,2,2,'#c8f060']);S.push(o.open?[-2,4,5,3,INK]:[-3,4,7,1,INK]);if(!o.open)S.push([-2,5,1,1,'#8f8674'],[0,5,1,1,'#8f8674'],[2,5,1,1,'#8f8674'])}
    S.push([0,2,1,1,INK]);BO.stamp(c,Math.round(h),S);BO.show(x-24,y-F-hp);
    if(e&&!K.reduce)for(i=0;i<3;i++){var k=(t*1.7+i/3)%1,d=i%2?1:-1;K.ctx.globalAlpha=1-k;K.px(x+d*(8+k*6),y-up+2-Math.sin(k*3.1)*5,1,2,'#7fd7f5')}
    K.ctx.globalAlpha=1;
  }
  /* ---------- hit him when he is out: he falls to pieces, the skull stays awake, and later the bones fly back ---------- */
  var BACK=5.7,WHOLE=6.4;
  function bone(x,y,a,n,c){var i,X,Y,dx=Math.cos(a),dy=Math.sin(a);[1,0].forEach(function(o){for(i=-n;i<=n;i++){X=Math.round(x+dx*i*.5);Y=Math.round(y+dy*i*.5);var k=Math.abs(i)>n-2?1:0;if(o)K.px(X-1,Y-1,3+k,3+k,INK);else K.px(X,Y,1+k,1+k,k?'#fffaf0':c)}})}
  function cage(x,y){x=Math.round(x);y=Math.round(y);K.px(x-6,y-7,13,9,INK);for(var i=0;i<3;i++){K.px(x-5+i,y-6+i*3,11-i*2,1,i%2?BONE2:BONE);K.px(x-5+i,y-5+i*3,1,1,BONE2);K.px(x+5-i,y-5+i*3,1,1,BONE2)}K.px(x,y-6,1,7,BONE2)}
  function hips(x,y){x=Math.round(x);y=Math.round(y);K.px(x-5,y-3,11,5,INK);K.px(x-4,y-2,9,2,BONE);K.px(x-3,y,7,1,BONE2);K.px(x-2,y-1,1,1,INK);K.px(x+2,y-1,1,1,INK)}
  /* from the feet: where each piece belongs, and where it flies to */
  function bits(m){                                                                          /* m = the side without the stone: 1 right, -1 left */
    var to=[[-15,3],[24,0],[-25,3],[31,3],[-7,4],[10,4],[17,3],[24,4],[17,0],[-12,0]];           /* where each one lands: x, and how far in front */
    return[[-9,24,5],[9,24,5],[-10,30,5],[10,30,5],[-3,7,5],[3,7,5],[-3,3,4],[3,3,4],[0,17,'cage'],[0,9,'hips']].map(function(q,i){
      return{hx:q[0],hy:q[1],n:q[2],x:q[0],y:q[1],tx:to[i][0]*m,d:to[i][1],vy:24+Math.random()*50,a:1.57,va:(Math.random()-.5)*22,rest:(Math.random()-.5)*.5,c:i%2?BONE2:BONE};
    });
  }
  function pieces(g,X,y,t){
    var b=t-g.boom,dt=Math.min(.05,Math.max(0,t-(g.last||t))),k=K.clamp((b-BACK)/(WHOLE-BACK),0,1),e=k*k*(3-2*k),h,x=0,tilt=0;g.last=t;
    g.bits.forEach(function(q){
      if(b<BACK){
        q.vy-=170*dt;q.y+=q.vy*dt;q.a+=q.va*dt;q.x=q.hx+(q.tx-q.hx)*K.out(b/1.15);var low=y-2-(K.ground(K.clamp(X+q.x,0,K.W-1))+1)-q.d;
        if(q.y<low){q.y=low;if(q.vy<-24){q.vy*=-.38;q.va*=.5}else{q.vy=0;q.va=0;q.a+=(Math.round(q.a/3.1416)*3.1416+q.rest-q.a)*Math.min(1,dt*12)}}
        q.x0=q.x;q.y0=q.y;q.a0=q.a;
      }else{q.x=q.x0+(q.hx-q.x0)*e;q.y=q.y0+(q.hy-q.y0)*e+Math.sin(k*3.14)*7;q.a=q.a0+(1.57+6.28-q.a0)*e}
      var px=X+q.x,py=y-1-q.y;if(q.n==='cage')cage(px,py);else if(q.n==='hips')hips(px,py);else bone(px,py,q.a,q.n,q.c);
    });
    /* the skull: up, down, one small jump, and then it looks around */
    if(b<.86){h=21+40*b-75*b*b;tilt=b/.86*6.283}else if(b<1.2){var j=(b-.86)/.34;h=Math.sin(j*3.14)*5}else h=0;
    if(b>1.2&&b<BACK)tilt=Math.sin(b*1.7)*.16;if(b>=BACK)h=21*e+Math.sin(k*3.14)*5;
    var sec=t-g.b.spoke<1.7;stuck(X,y,{up:13,head:true,hop:Math.max(0,h),tilt:K.reduce?0:tilt,open:b<1?true:sec&&t*5%2<1.2,look:b<1.2?0:[-1,-1,1,1,0][Math.floor(b*1.6)%5],shut:b>1.4&&t%2.3<.12});
  }
  /* two tries go wrong, the third one works: he jumps out, he is happy, and then he is cold and goes home. u = seconds */
  var skAt='',OUT=6.1,COLD=10.3;
  function struggle(u){
    var a=[[.3,1.5,17],[2.3,3.6,21]],i,k;
    for(i=0;i<2;i++){
      if(u>=a[i][0]&&u<a[i][1]){k=(u-a[i][0])/(a[i][1]-a[i][0]);return{up:12+(a[i][2]-12)*K.out(k),push:true}}
      if(u>=a[i][1]&&u<a[i][1]+.3){k=(u-a[i][1])/.3;return{up:a[i][2]+(10-a[i][2])*k*k,open:true}}         /* plop */
    }
    if(u>=4.4&&u<OUT)return{up:12+14*K.ease((u-4.4)/(OUT-4.4)),push:true};
    if(u>=OUT){k=(u-OUT)/.6;if(k<1)return{up:26+8*Math.min(1,k*2.5),hop:Math.sin(k*Math.PI)*11,arms:'up',open:true};
      return u<COLD?{up:34,arms:'up',kick:true,open:u%1.4<.7,hop:Math.abs(Math.sin(u*7))*2}:{up:34,arms:'cold',look:Math.sin(u*2.6)>0?1:-1}}
    return{up:u<4?10+2*K.ease((u-3.9)/.1):12,open:u%1.2<.6,look:u>4?1:0};
  }
  var STAY=5.2,LONGER=13.4,SIGNS=K.turns(['5 MIN','NOPE','ZZZ']);
  function risers(t){
    GRAVES.forEach(function(g,i){
      var p=grave(i,K);if(!p||g.up<0)return;var T=t-g.up,end=T-(party?99:g.stay||STAY);if(end>.6&&!party){g.up=-99;if(g.who){skAt='';sk.hidden=true}return}
      var k=K.reduce?1:end>0?1-K.ease(end/.5):K.out(T/.55),deep=(1-k)*44,X=spotOf(i,g),o={},q;
      K.ctx.save();K.ctx.beginPath();K.ctx.rect(X-42,0,84,p[1]+(g.boom>0?8:2));K.ctx.clip();
      if(!g.who){o.act=party?0:g.act;o.word=g.word;o.k=k;o.wave=K.reduce?0:o.act===0?Math.sin(t*8):Math.sin(t*2.2)*.25;o.up=o.act===3?Math.max(0,Math.sin(t*6))*1.4:0;hand(X,p[1]+6+deep,o)}
      else{
        o=K.reduce?{up:34,arms:'up'}:g.boom>0&&!party?(t-g.boom<WHOLE+1.7?{up:34,arms:'up',open:t-g.boom<WHOLE+1,hop:K.leap(g.boom+WHOLE,4,.4).h}:{up:34,arms:'cold',look:Math.sin(t*2.6)>0?1:-1}):party?{up:34,arms:'up',kick:true,open:true,hop:Math.abs(Math.sin(t*6))*3}:struggle(T-.6);
        o.shut=!K.reduce&&t%2.9<.12;if(t-g.b.spoke<1.2&&!o.push)o.open=true;
        if(g.boom>0&&!party&&t-g.boom<WHOLE)pieces(g,X,p[1]+2,t);else stuck(X,p[1]+2+deep*(T<2&&!party?.5:1),o);
        /* while he is out, he can be clicked himself */
        var can=!party&&!K.reduce&&T>.6+OUT+.5&&end<0,low=g.boom>0&&t-g.boom<WHOLE,key=can?i+(low?'l':'h'):'';
        if(key!==skAt){skAt=key;sk.hidden=!can;if(can)K.area(sk,X-10,p[1]-(low?14:34),20,low?16:36);sk.g=g}
      }
      K.ctx.restore();
      if(deep>1||T<1)for(var j=-9;j<=9;j++){var e=1+Math.round(K.noise(j*2.7+i)*2);K.px(X+j,p[1]+2-e,1,e+1,j%3?'#5a4438':'#3d2f2b')}
    });
  }
  /* low mist that moves slowly over the grass */
  function mist(t){
    var T=K.reduce?0:t,x,i,c=K.ctx;
    for(i=0;i<3;i++){c.globalAlpha=.1+.03*i;for(x=0;x<K.W;x+=1){var g=K.ground(x),h=2+Math.round((Math.sin(x*.05+T*(.25+i*.1)+i*2)+Math.sin(x*.021-T*.17+i))*1.6);if(h>0)K.px(x,g+4+i*4-h,1,h,'#c9bff0')}}
    c.globalAlpha=1;
  }

  /* ---------- the pumpkin ---------- */
  function pumpkin(x,o){
    var t=K.t,B=P.blob,L=P.line,cx=24,F=35,fl=K.reduce?1:.75+.25*Math.sin(t*9)*Math.sin(t*5.3);P.begin();P.stretch(cx,F,o.s||1);
    B(cx,F-10.6,15,10.6,OR2);[-10.4,10.4].forEach(function(d){B(cx+d,F-10.4,5,9,OR2);B(cx+d*.95,F-10.6,4.2,8.4,OR)});[-5.4,5.4].forEach(function(d){B(cx+d,F-10.6,5,10.2,OR2);B(cx+d,F-10.7,4.3,9.7,OR)});B(cx,F-10.6,4.2,10.4,OR);
    B(cx-9.4,F-14,1.6,3.4,OR3,.3);B(cx-4.6,F-16.4,1.8,2.4,OR3);
    L([cx+9,F-19,cx+13,F-22,cx+12,F-25],2.4,'#5d8a3f');
    /* carved face, with the candle inside */
    var y=F-12,g=fl>.8?'#fff3b8':FLAME,mad=!o.glad,E=[],lx=Math.round((o.look||0)*1);
    [-1,1].forEach(function(s){var e=s*6+(s<0?-1:0);
      if(o.shut)E.push([e-2,1,5,1,'#8a3d12']);
      else if(mad){E.push([e-3,-3,7,5,'#8a3d12']);E.push(s<0?[e-2,-2,2,1,'#8a3d12']:[e+1,-2,2,1,'#8a3d12']);for(var i=0;i<4;i++){var a=s<0?-2+Math.max(0,i<1?0:0):-2;E.push([e-2+(s<0?0:Math.max(0,3-i*2)),-2+i,s<0?Math.min(5,2+i*2):5-Math.max(0,3-i*2),1,g])}}
      else E.push([e-3,-2,7,4,'#8a3d12'],[e-2,-1,5,1,g],[e-3,0,2,2,g],[e+2,0,2,2,g]);
    });
    E.push([-1,1,3,2,'#8a3d12'],[0,1,1,1,g]);
    if(o.open)E.push([-8,4,17,6,'#8a3d12'],[-7,5,15,4,g],[-5,5,2,1,'#8a3d12'],[3,5,2,1,'#8a3d12'],[-1,8,2,1,'#8a3d12']);
    else if(o.glad)E.push([-9,3,2,3,'#8a3d12'],[8,3,2,3,'#8a3d12'],[-8,5,17,4,'#8a3d12'],[-8,4,1,2,g],[8,4,1,2,g],[-7,6,15,2,g],[-4,6,2,1,'#8a3d12'],[3,6,2,1,'#8a3d12']);
    else E.push([-8,5,17,4,'#8a3d12'],[-7,6,15,2,g],[-5,6,2,1,'#8a3d12'],[0,7,2,1,'#8a3d12'],[4,6,2,1,'#8a3d12']);
    P.stamp(cx+lx,Math.round(y),E);
    /* warm light on the grass */
    if(!K.reduce){K.ctx.globalAlpha=.1+.05*fl;K.px(x-20,K.footY+3,40,3,'#ffb43d');K.px(x-14,K.footY+6,28,2,'#ffb43d')}K.ctx.globalAlpha=.35;K.px(x-14,K.footY+2,29,2,'#10131a');K.ctx.globalAlpha=1;
    P.show(x-cx,K.footY+3-F-(o.hop||0));
  }
  /* ---------- the cat. She sits on his head ---------- */
  function kitty(x,y,o){
    var t=K.t,B=C.blob,L=C.line,cx=24,F=44,b=K.reduce?0:Math.sin(t*2)*.35,sw=K.reduce?0:Math.sin(t*1.5)*3,l=o.look||0,h=F-19-b;C.begin();C.stretch(cx,F,o.s||1);
    L([cx+5,F-3,cx+11,F-1,cx+13+sw*.4,F-7,cx+12+sw,F-12],3.4,C1);
    B(cx,F-6.4,7.4,7,C2);B(cx-.6,F-6.8,6.6,6.6,C1);L([cx-3,F-5,cx-3,F-1.4],3.4,C1);L([cx+3,F-5,cx+3,F-1.4],3.4,C1);B(cx-3,F-1.2,2.4,1.6,C3);B(cx+3,F-1.2,2.4,1.6,C3);
    if(o.paw){L([cx+4,F-9,cx+9,F-13-o.paw*3],3.6,C1);B(cx+9,F-13.6-o.paw*3,2.2,2.2,C3)}
    [-1,1].forEach(function(s){C.shape([cx+s*2,h-5,cx+s*8.4,h-11.6,cx+s*8.8,h-1],C1);C.shape([cx+s*4.4,h-5.6,cx+s*7.6,h-9,cx+s*7.6,h-3],'#f0a3c0')});
    B(cx,h,9.4,7.4,C2);B(cx-.5,h-.3,8.8,6.9,C1);B(cx+l,h+3,4,2.6,C3);
    /* witch hat */
    L([cx-9.6,h-5.4,cx+9.6,h-6],2.6,'#4b3678');C.shape([cx-6,h-6,cx-2.6,h-13,cx+4.6,h-18.4,cx+3.4,h-13,cx+6,h-6.4],'#6a4fa0');L([cx-5,h-7.6,cx+5,h-8],2.2,'#ff9f4a');
    var y0=Math.round(h),ex=Math.round(l*1.2),E=[];
    if(o.glad||o.shut)[-6,2].forEach(function(e){E.push(o.glad?[e+ex,0,1,1,EYE]:[e+ex,0,4,1,EYE]);if(o.glad)E.push([e+1+ex,-1,2,1,EYE],[e+3+ex,0,1,1,EYE])});
    else [-6,2].forEach(function(e){E.push([e+ex,-2,4,4,EYE],[e+ex+1+(l>.3?1:0),-2,1,4,INK],[e+ex,-2,1,1,'#efffc0']);if(o.bored)E.push([e+ex,-2,4,2,C2])});
    E.push([-1+ex,2,2,1,'#f0a3c0'],[-10,2,3,1,C3],[8,2,3,1,C3],[-10,4,3,1,C3],[8,4,3,1,C3]);if(o.open)E.push([-1+ex,4,2,2,'#f0a3c0']);else E.push([-2+ex,4,1,1,INK],[-1+ex,3,1,1,INK],[ex,3,1,1,INK],[1+ex,4,1,1,INK]);
    eyesAt=[Math.round(x-cx)+cx+ex,Math.round(y-F-(o.hop||0))+y0,o.shut,l];C.stamp(cx,y0,E);C.show(x-cx,y-F-(o.hop||0));
  }

  /* ---------- the monsters. All of them are small and polite ---------- */
  function eyes(l,y,gap,c,p){var E=[];[-1,1].forEach(function(s){E.push([s*gap-1+l,y-1,3,4,c],[s*gap+l,y,2,2,p||INK])});return E}
  function monster(n,x,y,o){
    var t=K.t,B=M.blob,L=M.line,cx=MC,F=MF,b=K.reduce?0:Math.sin(t*2.4+n)*.5,l=Math.round((o.look||0)*1.2),S=[],a=o.arms||0,j,Y;M.begin();M.stretch(cx,F,o.s||1);if(o.tilt)M.turn(cx,F,o.tilt);
    if(n===0){                                                                                 /* a ghost: a bed sheet with eyes */
      b*=2;Y=F-22+b;B(cx,Y,10,10,'#cdc4e6');B(cx-.8,Y-.3,9.2,9.7,WHITE);M.shape([cx-10,Y,cx+10,Y,cx+11,F-5+b,cx+7,F-8+b,cx+4,F-4+b,cx,F-8+b,cx-4,F-4+b,cx-7,F-8+b,cx-11,F-5+b],WHITE);M.shape([cx+6,Y,cx+10,Y,cx+11,F-5+b,cx+7,F-8+b],'#cdc4e6');
      [-1,1].forEach(function(s){L([cx+s*8,Y+5,cx+s*13,Y+5-a*9],4.6,s<0?WHITE:'#cdc4e6')});
      S=[[-5+l,-3,3,5,INK],[3+l,-3,3,5,INK],[-5+l,-3,1,2,WHITE],[3+l,-3,1,2,WHITE],[-7+l,2,2,1,'#f3b8cf'],[6+l,2,2,1,'#f3b8cf'],[-1+l,3,3,o.open?4:2,INK]];M.stamp(cx,Math.round(Y),S);
    }else if(n===1){                                                                           /* a mummy: he still holds the paper roll */
      Y=F-22+b;L([cx-4,F-9,cx-4,F-2],5,BONE);L([cx+4,F-9,cx+4,F-2],5,BONE2);B(cx,F-11,7.6,7.4,BONE);B(cx+4,F-10,3.4,6.4,BONE2);B(cx,Y,9.6,8.6,BONE2);B(cx-.8,Y-.3,8.8,8.2,BONE);
      L([cx-7,F-13,cx-12,F-12-a*10],4.2,BONE);L([cx+7,F-13,cx+12,F-11-a*6],4.2,BONE2);
      for(j=0;j<5;j++)L([cx-9+(j%2),Y-6+j*3.4,cx+9,Y-7.4+j*3.4+(j%2)*2],.9,BONE2);for(j=0;j<4;j++)L([cx-7,F-15+j*3.6,cx+7,F-16+j*3.6],.9,BONE2);
      L([cx+8,Y+4,cx+13,Y+8,cx+12+(K.reduce?0:Math.sin(t*3)*1.6),F-3],1.8,BONE);
      S=[[-7,-2,15,5,'#2c2541'],[-5+l,-2,4,4,WHITE],[-4+l,-1,2,2,INK],[3+l,-1,3,3,WHITE],[4+l,0,1,2,INK]];if(o.open)S.push([-2,5,5,2,INK]);M.stamp(cx,Math.round(Y),S);
      M.stamp(cx+13,Math.round(F-12-a*6),[[-2,-3,6,7,INK],[-1,-2,4,5,WHITE],[0,0,2,1,'#8a5a3c'],[-1,2,4,1,'#cdc4e6']]);
    }else if(n===2){                                                                           /* a vampire with a juice box */
      Y=F-22+b;M.shape([cx-5,F-16,cx+5,F-16,cx+12,F-3,cx-12,F-3],'#8c3f4c');M.shape([cx-7,F-16,cx-13,F-20,cx-12,F-4,cx-6,F-6],'#3a3050');M.shape([cx+7,F-16,cx+13,F-20,cx+12,F-4,cx+6,F-6],'#2c2541');B(cx,F-10,6.4,7,'#3a3050');M.shape([cx-3,F-16,cx+3,F-16,cx,F-9],WHITE);L([cx-3,F-5,cx-3,F-1.6],4,'#2c2541');L([cx+3,F-5,cx+3,F-1.6],4,'#2c2541');
      B(cx,Y,9.2,8.4,'#d9b0a4');B(cx-.6,Y-.2,8.6,8,'#f2d6c8');[-1,1].forEach(function(s){M.shape([cx+s*8,Y-2,cx+s*12.4,Y-4.6,cx+s*8.4,Y+3],'#f2d6c8')});
      B(cx,Y-6.4,9,3.8,'#2c2541');M.shape([cx-9,Y-5,cx+9,Y-5,cx+4,Y-3.4,cx,Y,cx-4,Y-3.4],'#2c2541');
      L([cx+7,F-12,cx+10,F-13-a*3],4,'#3a3050');S=eyes(l,0,4,WHITE).concat([[-3+l,5,7,1,INK],[-2+l,6,1,2,WHITE],[2+l,6,1,2,WHITE]]);if(o.open)S.push([-1+l,6,3,2,'#8c3f4c']);M.stamp(cx,Math.round(Y),S);
      M.stamp(cx+11,Math.round(F-15-a*3),[[-3,-3,7,9,INK],[-2,-2,5,7,'#e4505a'],[-2,0,5,3,WHITE],[0,-6,1,4,WHITE],[0,1,1,1,'#e4505a']]);
    }else if(n===3){                                                                           /* a skeleton with a bow tie */
      Y=F-23+b;L([cx,F-15,cx,F-7],2.2,BONE);[-14,-11.4,-8.8].forEach(function(r,i){L([cx-5+i*.6,F+r,cx+5-i*.6,F+r],1.7,i%2?BONE2:BONE)});L([cx-3.6,F-6.6,cx+3.6,F-6.6],2.6,BONE2);L([cx-3,F-6,cx-4,F-1.6],2,BONE);L([cx+3,F-6,cx+4,F-1.6],2,BONE);L([cx-5.4,F-1.2,cx-3,F-1.2],2,BONE);L([cx+3.4,F-1.2,cx+6,F-1.2],2,BONE);
      L([cx-5,F-14.4,cx-10,F-12-a*3,cx-11,F-8-a*12],1.9,BONE);L([cx+5,F-14.4,cx+10,F-12-a*3,cx+11,F-8-a*12],1.9,BONE2);
      B(cx,Y,9,8,BONE2);B(cx-.6,Y-.3,8.4,7.6,BONE);M.box(cx-4.6,Y+5,9.4,4.4,BONE);
      S=[[-6+l,-2,4,5,INK],[2+l,-2,4,5,INK],[-5+l,-1,1,1,WHITE],[3+l,-1,1,1,WHITE],[-1+l,3,2,2,INK],[-4,6,9,1,INK],[-3,7,1,2,INK],[-1,7,1,2,INK],[1,7,1,2,INK],[3,7,1,2,INK]];if(o.open)S.push([-4,8,9,2,INK]);M.stamp(cx,Math.round(Y),S);
      M.stamp(cx,Math.round(F-13),[[-4,-2,3,4,'#e4505a'],[2,-2,3,4,'#e4505a'],[-1,-1,3,2,'#a03040']]);
    }else if(n===4){                                                                           /* the green one, with bolts */
      Y=F-22+b;L([cx-4,F-8,cx-4,F-2],5.4,'#3a3050');L([cx+4,F-8,cx+4,F-2],5.4,'#2c2541');M.box(cx-8,F-16,16,10,'#4a6fa8');M.box(cx+3,F-16,5,10,'#3a3050');L([cx-8,F-14,cx-12.6,F-12-a*9],5,'#4a6fa8');L([cx+8,F-14,cx+12.6,F-12-a*9],5,'#3a3050');B(cx-13,F-10.6-a*11,2.8,2.8,GREEN);B(cx+13,F-10.6-a*11,2.8,2.8,GREEN2);
      M.box(cx-8.6,Y-7,17,15,GREEN2);M.box(cx-8.6,Y-7,13.6,15,GREEN);M.box(cx-9,Y-9,18,4,'#2c2541');[-7,-3,1,5].forEach(function(d,i){M.box(cx+d,Y-6,3,i%2?3:2,'#2c2541')});L([cx-10.6,Y+3,cx-8,Y+3],3,BONE2);L([cx+8,Y+3,cx+10.6,Y+3],3,BONE2);
      S=eyes(l,1,4,WHITE).concat([[-6,-2,5,1,'#2f5a2c'],[2,-2,5,1,'#2f5a2c'],[-3,6,7,o.open?3:1,INK],[4,-5,1,4,'#2f5a2c'],[3,-4,3,1,'#2f5a2c']]);M.stamp(cx,Math.round(Y),S);
    }else{                                                                                     /* a werewolf. More of a were-puppy */
      Y=F-21+b;var wg=K.reduce?0:Math.sin(t*(o.wag?18:5))*3;L([cx+6,F-6,cx+12,F-10,cx+13+wg,F-16],4,'#8a5a3c');L([cx-4,F-8,cx-4,F-2],5,'#8a5a3c');L([cx+4,F-8,cx+4,F-2],5,'#5f3b28');B(cx,F-10.6,7.6,7,'#8a5a3c');M.shape([cx-7.6,F-13,cx+7.6,F-13,cx+7,F-6,cx+4,F-8,cx+1,F-5.4,cx-2,F-8,cx-5,F-5.6,cx-7,F-7],'#b84a58');
      L([cx-7,F-13,cx-11.4,F-11-a*9],4.4,'#8a5a3c');L([cx+7,F-13,cx+11.4,F-11-a*9],4.4,'#5f3b28');
      [-1,1].forEach(function(s){M.shape([cx+s*3,Y-5,cx+s*8.6,Y-13,cx+s*10,Y-1],s<0?'#8a5a3c':'#5f3b28')});B(cx,Y,9.6,8.2,'#5f3b28');B(cx-.6,Y-.2,9,7.8,'#8a5a3c');B(cx-9,Y+3,2.6,2.4,'#8a5a3c');B(cx+9,Y+3,2.6,2.4,'#5f3b28');B(cx+l,Y+3.6,5,3.8,'#c08a5c');
      S=eyes(l,-1,4,WHITE).concat([[-1+l,1,3,2,INK],[-2+l,5,5,1,INK],[-2+l,6,1,1,WHITE],[2+l,6,1,1,WHITE]]);if(o.open||o.wag)S.push([-1+l,6,3,3,'#f08a9c']);M.stamp(cx,Math.round(Y),S);
    }
    K.ctx.globalAlpha=.3;K.px(x-9,K.footY+1,19,1,INK);K.ctx.globalAlpha=1;
    M.show(x-cx,y-F-(o.hop||0));
  }

  /* ---------- the bucket for the candy ---------- */
  function sweet(x,y,c){K.px(x-1,y-1,3,2,c);K.px(x-2,y-1,1,2,WHITE);K.px(x+2,y-1,1,2,WHITE)}
  function bucket(){
    var x=K.footX-20,y=K.footY+2,i,n=Math.min(6,got);
    for(i=0;i<n;i++)sweet(x-3+i%3*3,y-9-Math.floor(i/3)*2,CANDY[i%5]);
    K.px(x-6,y-9,13,1,INK);for(i=0;i<8;i++){var w=5-Math.floor(i/4);K.px(x-w-1,y-8+i,w*2+3,1,INK);K.px(x-w,y-8+i,w*2+1,1,i<1?'#a786e0':'#7a5cb8');K.px(x+w-1,y-8+i,2,1,'#59408c')}
    K.px(x-3,y-5,2,2,FLAME);K.px(x+2,y-5,2,2,FLAME);K.px(x-2,y-2,5,1,FLAME);K.px(x-7,y-11,1,3,'#c3b9a4');K.px(x+7,y-11,1,3,'#c3b9a4');
  }

  /* ---------- one picture ---------- */
  var who=-1,openAt=-99,shutAt=-99,knockAt=-99,got=0,next=0,party=false,partyAt=-99,openers={},lastSpoke={},wag=false,scareAt=-99;
  function scene(t){
    var x=K.footX,hx=x+HX,p={look:t%7<2?.9:t%7>5?-.6:0},c={look:t%6<2.2?.9:t%6>4.8?-.9:0},J=K.leap(Math.max(pum.spoke,pum.poke),3,.45),H=K.leap(Math.max(cat.spoke,cat.poke),4,.5),i;
    p.shut=!K.reduce&&t%4.7<.13;c.shut=!K.reduce&&t%3.9<.13;p.open=t-pum.spoke<1.4;c.open=t-cat.spoke<1.4;p.hop=J.h;p.s=J.s;c.hop=H.h;c.s=H.s;
    if(who>=0){p.look=c.look=.9}
    if(t-knockAt>=0&&t-knockAt<.9)p.look=c.look=.9;
    if(blood(t)>.3){p.wow=true;p.open=t-pum.spoke<1.4||t*2%2<1;c.glad=false;c.look=t%3.2<1.6?.9:-.9;if(!K.reduce)p.hop=Math.abs(Math.sin(t*22))*.9}
    if(party){p.glad=c.glad=true;if(!K.reduce){p.hop=Math.abs(Math.sin(t*6))*2;c.hop=Math.abs(Math.sin(t*6+1))*4;c.paw=.5+.5*Math.sin(t*6)}}
    stones(t);house(t);
    var kn=t-knockAt,op=openAt>0?K.clamp((t-openAt)/.3,0,1):0;if(shutAt>openAt)op=1-K.clamp((t-shutAt)/.25,0,1);
    var sh=kn>=0&&kn<.75&&!K.reduce&&kn%.25<.09?1:0;K.ctx.save();if(sh)K.ctx.translate(1,0);doorway(t,party?1:op);K.ctx.restore();
    if(sh)[[-13,-30],[12,-32],[-14,-22]].forEach(function(l){K.px(hx+l[0],K.footY+l[1],2,1,LIT2)});
    /* the one who opens: first behind the door, then out on the porch */
    if(who>=0&&op>0){
      var T=t-openAt,out=shutAt>openAt?1-K.ease((t-shutAt)/.2):K.ease((T-.12)/.35),o={open:t-door.spoke<1.4,arms:who===0&&T<1.6?1:who===4&&T<1.6?1:who===5&&T<1.5?1:.15,look:T>2?-1:0,wag:wag};
      var D=K.leap(Math.max(door.spoke,door.poke),4,.5);o.hop=D.h;o.s=D.s;
      K.ctx.save();if(out<1){K.ctx.beginPath();K.ctx.rect(hx-8,K.footY-40,17,38);K.ctx.clip()}monster(who,hx+Math.round((1-out)*18),K.footY-1,o);K.ctx.restore();
    }
    bucket();pumpkin(x+PX,p);kitty(x+PX,K.footY-19-(p.hop||0)+Math.round((1-(p.s||1))*18),c);
    if(party){
      var A=t-partyAt,line=K.small?[[3,-8],[5,14],[4,34]]:[[3,-10],[5,15],[4,40]];
      line.forEach(function(m,n){var ph=t*6+n*2,k=K.ease((A-n*.25)/.5);if(k<=0)return;monster(m[0],x+HX+(m[1]-HX)*k,K.footY+4,{arms:K.reduce?.8:.5+.5*Math.sin(ph),hop:K.reduce?0:Math.abs(Math.sin(ph/2))*5,tilt:K.reduce?0:Math.sin(ph/2)*.12,wag:true,open:true})});
      if(!K.reduce){var g=t*.9;monster(0,x+HX-4+Math.cos(g)*24,K.footY-66+Math.sin(g*2)*5,{arms:1,tilt:Math.sin(g)*.2,open:true})}
    }
    K.lift(pum,p.hop||0);K.lift(cat,(c.hop||0)+(p.hop||0));
  }

  /* ---------- words and clicks ---------- */
  var GREENY=[[["door","Who turned off the lights?"],["cat","You're the light."]],[["door","Do I look a bit green?"],["pum","A bit?!"]],[["door","I ate a glow stick."],["cat","Finally, a useful ghost."]]],gn=0;
  var OPEN=[
        [["door","BOO! ...Did that work?"],["cat","No."],["door","Okay. Here's your candy."]],
        [["door","Sorry! I was in the bathroom."],["pum","Yes. We can see that."]],
        [["door","I want to drink your... tomato juice!"],["cat","He faints when he sees blood."]],
        [["door","I'd dance, but I have no body to dance with!"],["pum","Boooo! Get out!"]],
        [["door","GRRRR! ...Sorry, that was my stomach."],["cat","Same."]],
        [["door","GRRR! I'm a scary wolf!"],["pum","Who's a good boy?"],["door","ME! ME! I AM!"]]],
      TALK=[[["pum","Get this cat off my head."],["cat","No. It's warm up here."]],
        [["pum","Last year I was a soup."],["cat","You were delicious."]],
        [["pum","Knock on that door. I dare you."]],
        [["pum","My teeth? A five-year-old made them."],["cat","It shows."]],
        [["pum","I have a candle in me and a cat on me."],["pum","I'm not okay."]],
        [["pum","I'm scarier than all of them!"],["cat","You're a vegetable."],["pum","I'm a FRUIT!"]]],
      MEOW=K.turns(["I'm not a cat. I'm a witch.","Black cats bring luck. To cats.","I knocked over a ghost today.","He's my chair now.","Trick or tuna?","I saw nothing. I did everything."]),tn=0;
  function play(list,last){var by={door:door,cat:cat,pum:pum};K.talk(list.map(function(l){return[by[l[0]],l[1],function(){if(l[1].indexOf('ME!')===0)wag=true}]}),0,last)}
  K.on(pum,function(){if(party){K.say(pum,"Fine. This is fun.");return}play(TALK[tn++%TALK.length])});
  K.on(cat,function(){K.say(cat,party?"Best chair ever!":MEOW())});
  /* a knock on a stone: somebody comes up. If only one stone fits, the hand and the skeleton take turns */
  var HAND=[["Hi! Don't mind me. Just my hand.","Pull me up? ...No, don't pull!"],["Come back later. Like, much later."],["Coffee, please. It was a long death.","Decaf. I need my sleep."],["Nice website! I'd hire him.","Great work. I'd clap, but, one hand."]],
      STUCK=[["Almost... almost...","I'm OUT! I'm free!","It's cold. Never mind."],["Don't help me. I got this!","Told you! Easy.","Okay, back to bed."],["Who buried me this deep?!","Ha! Fresh air!","Wait. I have no lungs."],["This time I'm getting out!","Look, I still have legs!","My show is on. Bye!"]],hn=0,pn=0,used={};
  function lineOf(l,k){used[k]=(used[k]||0)+1;return l[(used[k]-1)%l.length]}
  function spotOf(i,g){return grave(i,K)[0]+(g.who&&grave(1,K)?-1:1)*(g.who?21:15)}                       /* the hand is right of its stone, the skeleton left */
  function rise(i,quiet){
    var g=GRAVES[i],p=grave(i,K);if(!p||g.up>0)return;g.hit=g.up=K.t;g.who=grave(1,K)?i:g.who===0?1:0;g.boom=-99;g.act=g.who?pn++%4:hn++%4;g.stay=g.who?LONGER:STAY;g.word=SIGNS();
    var X=spotOf(i,g);
    K.burst(X,p[1],14,{cols:['#6b5142','#4a3b34','#8a6a54'],wide:12,vx:34,vy:12,vr:22,g:90,life:.7});
    var hw=g.who?15:g.act===1?14:10;g.b.over=g.who?11:g.act===1?10:4;g.b.head=11+X-p[0];g.b.side=[Math.min(-6,X-p[0]-hw+9),g.who?-6:-2];g.b.rside=[Math.max(28,X-p[0]+hw+13),g.who?-4:-2];g.b.hop=0;
    if(!quiet)K.after(500,function(){if(!K.busy&&g.up>0)K.say(g.b,g.who?STUCK[g.act][0]:lineOf(HAND[g.act],g.act),2700)});
    if(!quiet&&g.who&&!K.reduce){
      var mine=g.up,tell=function(at,n,ms){K.after(at*1000,function(){if(g.up===mine&&!party&&!(g.boom>0)){g.b.over=26;g.b.side[1]=g.b.rside[1]=-16;if(!K.busy&&(!K.speaker||K.speaker===g.b))K.say(g.b,STUCK[g.act][n],ms)}})};
      K.after((.6+OUT)*1000,function(){if(g.up===mine&&!party)K.burst(X,p[1],18,{cols:['#6b5142','#4a3b34','#8a6a54'],wide:14,vx:46,vy:18,vr:26,g:90,life:.8})});
      tell(.6+OUT+.5,1,2600);tell(.6+COLD+.2,2,2200);
    }
  }
  GRAVES.forEach(function(g,i){K.on(g.b,function(){if(party)return;if(g.up<0)rise(i);else{g.hit=K.t;hit(g)}})});
  var HIT=K.turns([["Not again!","Nobody move. I lost a leg."],["Hey! I JUST got out!","Is my body okay?"],["Ow! ...Wait. I feel nothing.","I'm just a head now."],["I can see my feet from here!","They look better from far away."],["Can you pass me my arms?","I'd get them, but... no arms."],["That's coming out of your candy!","Stop laughing. I can hear you."]]),
      FIXED=K.turns(["Good as new!","Wait. Is this my leg?","Ta-da! Please don't clap."]),POKE=K.turns(["Hey! That's my face!","Don't poke the skull.","I'm too tired to bite."]);
  function hit(g){
    var t=K.t,T=t-g.up;if(!g.who||party||K.reduce||T<.6+OUT+.5||T>g.stay)return;
    var b=g.boom>0?t-g.boom:99;if(b<BACK){if(b>1.2&&b<BACK-1.6)say(g,POKE(),1300,5);return}if(b<WHOLE+.3)return;
    var i=GRAVES.indexOf(g),X=spotOf(i,g),y=grave(i,K)[1],w=HIT(),mine=g.boom=t;g.last=t;g.bits=bits(X>grave(i,K)[0]?1:-1);g.stay=T+WHOLE+4.4;K.quiet();
    K.burst(X,y-16,16,{cols:['#fffaf0',BONE,BONE2],wide:12,vx:60,vy:20,vr:40,g:110,life:.6});
    var then=function(at,f){K.after(at*1000,function(){if(g.boom===mine&&g.up>0&&!party)f()})};
    then(1,function(){say(g,w[0],2100,5)});then(3.3,function(){say(g,w[1],2200,5)});then(WHOLE+.1,function(){say(g,FIXED(),1700,26)});
  }
  function say(g,words,ms,over){g.b.over=over;g.b.side[1]=g.b.rside[1]=over>9?-16:-4;if(!K.busy)K.say(g.b,words,ms)}
  K.on(sk,function(){if(sk.g)hit(sk.g)});
  var RED=[[["cat","Finally. My time."],["pum","I want to go home."]],[["pum","WHO TOUCHED THE MOON?!"],["cat","Worth it."]],[["cat","The bats work for me now."],["pum","One of them bit me!"]]],rn=0;
  K.on(moon,function(){
    if(K.t-bloodAt<LONG+.5&&!K.reduce)return;
    if(K.reduce){bloodAt=bloodAt>0?-99:K.t;return}
    K.quiet();bloodMoon();K.after(3000,function(){if(!K.busy&&who<0)play(RED[rn++%3])});
  });
  function shut(){if(who>=0&&shutAt<openAt){shutAt=K.t;K.after(260,function(){if(shutAt>openAt){who=-1;wag=false}})}}
  K.on(door,function(){
    if(party)return;
    if(who>=0&&shutAt<openAt){shut();K.quiet();return}                                          /* a click while it is open: goodbye */
    K.busy=true;K.quiet();knockAt=K.t;
    K.after(800,function(){
      var dark=blood(K.t)>.3,n=dark?0:next++%6;                                                /* when the moon is red, it is always the ghost */who=n;openAt=K.t;wag=false;
      K.after(500,function(){
        K.busy=false;var mine=openAt;
        play(dark?GREENY[gn++%3]:OPEN[n],function(){
          if(openAt!==mine||shutAt>openAt)return;
          for(var i=0;i<3;i++)(function(i){K.fly({a:[K.footX+HX,K.footY-18],b:[K.footX-20,K.footY-8],arc:16+i*4,time:.7,delay:i*.12,draw:function(a,b){sweet(Math.round(a),Math.round(b),CANDY[(n+i)%5])},done:function(){if(i===0)got++}})})(i);
          if(K.reduce)got++;
          K.after(1100,function(){if(openAt!==mine)return;shut();if(n===5)K.after(700,dance)});
        });
      });
    });
  });
  function dance(){
    party=true;partyAt=K.t;K.busy=true;skAt='';sk.hidden=true;GRAVES.forEach(function(g){g.up=-99});rise(0,true);rise(1,true);
    for(var i=0;i<7;i++)K.after(300+i*750,function(){K.burst(K.footX+(Math.random()*90-50),K.footY-70,12,{cols:CANDY,wide:50,vx:40,vy:0,vr:12,g:46,life:1.7,draw:function(x,y,b){K.px(x,y,2,2,b.c);K.px(x-1,y,1,1,WHITE)}})});
    K.show(1500,[[pum,"Happy Halloween!"],[cat,"Can we do this every night?"],[pum,"...Maybe."]],function(){});
    K.after(11500,function(){GRAVES.forEach(function(g){g.stay=K.t-g.up;g.up=g.up>0?g.up:-99});party=false;got=0;openAt=shutAt=-99});
  }

  /* the thing on the S: a small bat. A click: it opens its wings and flies a bit */
  function bat(q,t,k){
    var fly=k>=0&&k<1.1&&!K.reduce,b=fly?Math.round(Math.sin(k/1.1*Math.PI)*10):0,y=31-b,f=fly?Math.floor(k*14)%2:0,B='#6a55a0',B2='#8f78cc',D='#1d1530';
    if(fly){[-1,1].forEach(function(s){for(var i=0;i<7;i++){var x=10+s*(5+i),h=6-Math.abs(i-2),v=f?-i*.6:i*.5;q(x,y-9+v-1,1,h+2,D);q(x,y-9+v,1,h,i%3===2?'#4b3a78':B)}})}
    else[-1,1].forEach(function(s){q(10+s*6-2,y-10,5,10,D);q(10+s*6-1,y-9,3,8,B);q(10+s*6-(s<0?1:-1),y-8,1,6,'#4b3a78')});
    [[2,-12],[4,-11],[5,-10],[5,-9],[5,-8],[5,-7],[5,-6],[5,-5],[4,-4],[4,-3],[3,-2],[3,-1]].forEach(function(r){q(10-r[0]-1,y+r[1],r[0]*2+3,1,D)});
    q(5,y-15,3,4,D);q(13,y-15,3,4,D);q(6,y-14,1,3,B2);q(14,y-14,1,3,B2);
    [[2,-12],[4,-11],[5,-10],[5,-9],[5,-8],[5,-7],[5,-6],[5,-5],[4,-4],[4,-3],[3,-2]].forEach(function(r){q(10-r[0],y+r[1],r[0]*2+1,1,B2)});
    var s=!K.reduce&&t%3.7<.14;q(7,y-9,3,s?1:3,s?D:WHITE);q(12,y-9,3,s?1:3,s?D:WHITE);if(!s){q(8,y-8,2,2,D);q(12,y-8,2,2,D)}q(9,y-5,4,1,D);q(9,y-4,1,1,WHITE);q(12,y-4,1,1,WHITE);
  }
  K.start();
}
