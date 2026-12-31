/* Mother's Day: a mama elephant and her calf at a water hole, at sunset.
   Visitors help the calf bring flowers for her crown, get a shower, and play hide and seek. */
import {kit} from './kit';
export function start(){
  var INK='#1c1724',WHITE='#ffffff',PINK='#f29bb0',PINK2='#d9738f',GOLD='#ffd166',A1='#c3c9de',A2='#a1a9c6',A3='#7f87a8',A4='#636b8c',B1='#d6d3ec',B2='#b7b3d6',B3='#938fb8',NAIL='#efe9f2',WATER='#8fd8f0';
  var hideAt=-99;
  function shore(x,K){return K.footY+Math.sin(x*.06)*.8+K.drop(x)}
  function edge(K){var a=K.footX-(K.small?84:90);return K.footY-10<K.under?Math.max(a,K.ctaRight+1):a}
  var FLOW=[-56,-66,-76],HOME=-37,MOM=20;
  var K=kit({
    cls:'mothers',color:'#ffa9b8',foot:[60,62],ground:shore,
    flat:-90,head:12,
    boxes:function(K){return[[K.footX-51,K.footY-(K.small?66:72),K.footX+44,K.footY+14],[K.footX-(K.small?80:90),K.footY-(K.small?22:26),K.footX-50,K.footY]]},
    keep:function(K){return[[K.footX-12,K.footY-60,K.footX+18,K.footY-24],[K.footX-53,K.footY-34,K.footX-22,K.footY-6]].concat(hideAt>0?[[K.footX+8,K.footY-95,K.footX+58,K.footY-55]]:[])},
    air:{many:.8,speed:-3,sway:5,draw:function(x,y,big,on,i){if(on)K.px(x,y,1,1,i%3?'#ffd58a':'#ffb1c0')}},                /* fireflies */
    still:land,
    place:function(K){K.area(mama,K.footX-8,K.footY-56,50,58);K.area(calf,K.footX+HOME-13,K.footY-30,28,32);K.area(bunch,K.footX-80,K.footY-11,34,15)},
    sky:evening,back:pool,draw:scene,
    top:{word:'For Mom!',label:'A cup for Mom on the name. Press it',draw:cup}
  });
  if(!K)return;
  var bunch=K.button('flowers','Wild flowers. Press so the little elephant brings one to his mom'),mama=K.button('mama','Mama elephant. Press for a shower',{head:4,side:[-2,2],rside:[52,0],hop:4}),calf=K.button('calf','Little elephant. Press to play hide and seek',{head:16,side:[-2,2],rside:[30,-4],hop:6});
  var PAL=[A1,A2,A3,A4,B1,B2,B3,PINK,PINK2,NAIL,WHITE],M=K.puppet(100,92,PAL,INK),C=K.puppet(60,56,PAL,INK);

  /* ---------- the sunset ---------- */
  var SUN=['#fff0b8','#ffe08a','#ffc765','#ffa552','#ff8252','#f0605c'];
  function sunR(){return K.small?31:36}
  function sunXY(){return[K.footX-13,K.footY-(K.small?27:31)]}
  /* the sun, and on the big day it turns into a heart: k = 0 round, 1 heart */
  var kept={},endAt=-99,love=0;
  function evening(t){
    var Y=t-partyAt,k=K.reduce?(dancing?1:0):dancing?K.ease(Y/1.1):1-K.ease((t-endAt)/1),c=sunXY(),r=sunR();love=k;
    if(k>.001&&k<.999){sun(k);return}
    var id=[k>.5,r,c].join(),keep=kept[id];                                                   /* a still sun is drawn only once */
    if(!keep){kept={};keep=kept[id]=document.createElement('canvas');keep.width=K.W;keep.height=K.H;var was=K.ctx;K.ctx=keep.getContext('2d');sun(k>.5?1:0);K.ctx=was}
    K.ctx.drawImage(keep,0,0);
  }
  function sun(k){
    var c=sunXY(),r=sunR()+((K.small?23:26)-sunR())*k,pulse=1;c=[Math.round(c[0]-11*k),Math.round(c[1]-(K.small?16:15)*k)];
    for(var j=-r-9;j<=r+12;j++)for(var i=-r-14;i<=r+14;i++){
      var y=c[1]+j;if(y>K.footY+2)continue;
      var u=i/(r*pulse),v=j/(r*pulse),d=Math.hypot(u,v);
      if(k){var hx=Math.abs(u)*.92,hy=-(v-.02)*.98+.12,q=hx*hx+hy*hy-.62,h=q*q*q-hx*hx*hy*hy*hy;var hd=1+(h>0?Math.cbrt(h)*.62:Math.cbrt(h)*.8);d=d+(hd-d)*k}
      if(d<1){
        if(k>.5){K.px(c[0]+i,y,1,1,d>.86?'#e0486a':u<-.2&&v<-.15&&d<.62?'#ffb3c2':v>.35?'#f2607c':'#ff7f97');continue}
        var band=(j+r)/(2*r),n=K.clamp(Math.floor(band*6.4+(K.dither(i+300,j+300)-.5)*.8),0,5);
        if(band>.52&&(j+r)%8<(band-.5)*5)continue;                                            /* thin dark stripes low in the sun */
        K.px(c[0]+i,y,1,1,SUN[n]);
      }else if(d<1.24&&K.dither(i+300,j+300)>.42+(d-1)*2.3)K.px(c[0]+i,y,1,1,k>.5?'#8a2f50':'#8a3a48');
    }
  }
  function acacia(q,x,y,h){
    var c='#3a2234',l='#5a3040';
    for(var i=0;i<h;i++)q(x+Math.round(Math.sin(i*.25)*1.2),y-i,2,1,c);
    [[-7,.72],[6,.78]].forEach(function(b){for(var i=0;i<7;i++)q(x+b[0]*i/7,y-h*b[1]-i*.5,2,1,c)});
    [[14,0],[11,-2],[7,-4]].forEach(function(b){q(x-b[0]+1,y-h+b[1],b[0]*2,2,c);q(x-b[0]+3,y-h+b[1],b[0]*1.3,1,l)});
    [[-9,-1],[9,1]].forEach(function(b){q(x+b[0]-6,y-h+4+b[1],13,2,c);q(x+b[0]-4,y-h+3+b[1],9,1,l)});
  }
  function land(q,s,K){
    var x,y,fy=K.footY,W=K.W;
    /* far hills */
    for(x=0;x<W;x++){var h=Math.round(5+Math.sin((x-K.footX)*.045+1)*3+Math.sin((x-K.footX)*.11)*1.5),z=Math.round(shore(x,K));q(x,z-h,1,h+2,'#4a2a40');if(K.noise(x*3.3)>.7)q(x,z-h,1,1,'#7a4250')}
    acacia(q,K.footX-(K.small?66:76),Math.round(shore(K.footX-(K.small?66:76),K))-2,K.small?17:21);acacia(q,K.footX+(K.small?40:52),fy-2,K.small?30:36);
    /* dry golden grass */
    for(x=0;x<W;x++){
      var top=shore(x,K);
      for(y=Math.round(top);y<K.H;y++){
        var d=y-top,w=Math.sin(x*.09+y*.05)*2,c=d<2?'#f2b35e':d<6+w?'#d98a4a':d<12+w?'#b0623f':'#7c4038';
        if(d>2&&K.noise(x*3.1+y*17.7)>.955)c=d<8?'#f7cf83':'#c67a4a';
        q(x,y,1,1,c);
      }
      if(K.noise(x*5.3)>.45){var g=1+Math.floor(K.noise(x*2.7)*3.4);q(x,Math.round(top)-g,1,g,K.noise(x)>.5?'#f2b35e':'#c9763f')}
    }
    /* the near bank */
    for(x=Math.max(0,Math.round(left()));x<W;x++)for(y=bank1(x)-1;y<bank2(x)+2;y++)q(x,y,1,1,y>bank2(x)?'#c67a4a':'#5a3034');
  }
  /* the pond ends on the left with a round shore; it stays level */
  function left(){return Math.max(K.footX-72,K.flatX-3)}
  function bank1(x){return round(x)-(round(x)-top1(x))*open(x)|0}
  function bank2(x){return Math.round(round(x)+(top2(x)-round(x))*open(x))}
  function round(x){return(top1(x)+top2(x))/2}
  function open(x){var c=K.clamp((x-left())/26,0,1);return Math.sqrt(1-(1-c)*(1-c))}
  function top1(x){return Math.round(K.footY+8+Math.sin(x*.05+1)*1.4+Math.pow(Math.abs(x-K.footX+18)/78,4)*4)}
  function top2(x){return Math.round(K.footY+(K.small?21:33)+Math.sin(x*.045)*1.5-Math.pow(Math.abs(x-K.footX+18)/78,4)*4)}
  /* the water hole, with the sun in it */
  function pool(t){
    var from=Math.round(left());
    for(var x=Math.max(0,from);x<K.W;x++){
      var a=bank1(x),b=bank2(x);
      for(var y=a;y<b;y++){
        var d=y-a,sx=Math.abs(x-sunXY()[0]+11*love+Math.sin(y*1.3+t*1.6)*3),c=d<1?'#7a3a40':d<4?'#6a5a8c':d<9?'#544a80':'#40396c';
        if(sx<sunR()*(1-.25*love)*(1-d/(K.small?24:34))&&(y*3+x+Math.floor(t*2)*2)%7<4&&d>0)c=K.dither(x,y)<love?(d<5?'#ffa3b6':d<9?'#f2708c':'#c24a72'):d<5?'#ffb35c':d<9?'#f5845a':'#c9566a';
        else if(d>1&&(x*2+y*13+Math.floor(t*3))%37<3)c='#8f84b8';
        K.px(x,y,1,1,c);
      }
    }
    reeds(K.px);
  }

  /* ---------- an elephant that looks to the left. o: trunk (points), look, blink, glad, open, walk, ear, s ---------- */
  var TR={
    rest:[[0,0],[-7,7],[-9,18],[-3,24]],water:[[0,0],[-8,10],[-12,26],[-15,38]],up:[[0,0],[-11,1],[-17,-10],[-13,-22]],
    reach:[[0,0],[-9,5],[-17,6],[-24,2]],hug:[[0,0],[-10,-1],[-17,2],[-19,10]],pick:[[0,0],[-6,6],[-10,13],[-15,16]],hold:[[0,0],[-7,4],[-13,0],[-13,-8]]
  };
  function mixT(a,b,k){return TR[a].map(function(p,i){return[p[0]+(TR[b][i][0]-p[0])*k,p[1]+(TR[b][i][1]-p[1])*k]})}
  function along(p,k){                                                                       /* a smooth curve through the trunk */
    var a=1-k;return[a*a*a*p[0][0]+3*a*a*k*p[1][0]+3*a*k*k*p[2][0]+k*k*k*p[3][0],a*a*a*p[0][1]+3*a*a*k*p[1][1]+3*a*k*k*p[2][1]+k*k*k*p[3][1]];
  }
  function trunk(P,x,y,p,w0,w1,m,c,c2){
    for(var i=0;i<=22;i++){var k=i/22,q=along(p,k),w=w0+(w1-w0)*k;P.blob(x+q[0]*m,y+q[1]*m,w,w,c)}
    for(i=5;i<21;i+=4){k=i/22;q=along(p,k);var n=along(p,k+.03),l=Math.hypot(n[0]-q[0],n[1]-q[1])||1,w=(w0+(w1-w0)*k)*.8,nx=-(n[1]-q[1])/l,ny=(n[0]-q[0])/l;P.line([x+q[0]*m-nx*w,y+q[1]*m-ny*w,x+q[0]*m+nx*w*.1,y+q[1]*m+ny*w*.1],1.1,c2)}
  }
  function eye(P,x,y,o,big){
    var h=big?5:5;
    if(o.glad)P.stamp(x,y,[[-3,1,1,2,INK],[-2,0,1,1,INK],[-1,-1,2,1,INK],[1,0,1,1,INK],[2,1,1,2,INK]]);
    else if(o.blink)P.stamp(x,y,[[-2,1,4,1,INK]]);
    else P.stamp(x,y,[[-2,-2,4,h,INK],[-2,-2,2,2,WHITE],[1,h-3,1,1,'#8d84c0']]);
    if(big&&!o.glad)P.stamp(x,y,[[2,-3,2,1,INK],[2,-1,2,1,INK]]);                             /* lashes */
  }
  function legs(P,x,y,w,h,walk,c,c2){
    [[x[0]+w*.55,c2,.5],[x[1]+w*.5,c2,0],[x[0],c,0],[x[1],c,.5]].forEach(function(l){
      var s=walk===undefined?0:Math.sin((walk+l[2])*Math.PI*2),up=Math.max(0,walk===undefined?0:Math.cos((walk+l[2])*Math.PI*2))*w*.28,px=l[0]+s*w*.42;
      P.line([l[0],y-h,px,y-w*.5-up],w,l[1]);P.box(px-w*.5,y-w*.5-up,w,w*.5,l[1]);P.stamp(px,y-up,[[-Math.round(w*.42),-1,1,1,NAIL],[-Math.round(w*.42)+2,-1,1,1,NAIL]]);
    });
  }
  /* the big one. Her head is at the left. Feet at y 84 */
  function big(x,o){
    var B=M.blob,L=M.line,F=84,br=K.reduce?0:Math.sin(K.t*1.8)*.5,e=o.ear||0;
    M.begin();M.stretch(60,F,o.s||1);
    var tw=K.reduce?0:Math.sin(K.t*2.1)*3;L([83,48,89,56,89+tw,66],2.2,A3);B(89+tw,67,2,2.6,A4);
    legs(M,[45,72],F,11,24,undefined,A2,A4);
    B(61,48-br,25,20+br,A2);B(63,43-br,20,12,A1);B(60,64,17,5,A3);L([51,60,51,70],1,A3);L([77,60,77,70],1,A3);
    var hy=(o.head||0)-br;
    M.save();M.turn(44,40+hy,(o.nod||0)*.12);
    B(33,36+hy,15,15,A2);B(32,28+hy,11,6,A1);
    /* tusk, trunk */
    L([24,49+hy,18,51+hy],3,NAIL);
    trunk(M,23,42+hy,o.trunk||TR.rest,6.2,3.1,1,A2,A3);B(24,42+hy,6,6,A2);
    /* the ear moves like a fan */
    M.save();M.turn(38,30+hy,-.06-e*.38);B(47,37+hy,12.5,16,A3);B(46.5,36+hy,11,14.4,A2);B(48,38+hy,7.4,10.6,PINK);B(49.5,40+hy,5,7,PINK2);M.restore();
    eye(M,28,35+hy,o,true);M.stamp(28,42+hy,[[-1,0,4,2,PINK]]);
    if(o.open)M.stamp(27,50+hy,[[-1,0,5,1,INK],[0,1,4,2,'#c24d62'],[1,3,2,1,INK]]);else M.stamp(28,50+hy,[[0,0,3,1,INK],[3,-1,1,1,INK]]);
    M.restore();
    shade(x,26);M.show(x-52,K.footY+3-F);
    return[x-52,K.footY+3-F+hy];
  }
  /* the little one: a big head, big ears. Feet at y 50. flip = he looks to the right */
  function small(x,y,o,flip){
    var B=C.blob,L=C.line,F=50,br=K.reduce?0:Math.sin(K.t*2.4)*.35,e=o.ear||0;
    C.begin(flip);C.stretch(32,F,o.s||1);
    var tw=K.reduce?0:Math.sin(K.t*5)*2;L([44,34,48,37,49+tw,42],1.6,B3);
    legs(C,[27,38],F,6.4,12,o.walk,B2,B3);
    B(34,34-br,11,9,B2);B(35,31-br,8,5,B1);
    var hy=(o.head||0)-br;
    C.save();C.turn(26,30+hy,(o.nod||0)*.16);
    B(22,24+hy,11,10.5,B2);B(21,18.5+hy,7.5,4,B1);
    trunk(C,14.5,28+hy,o.trunk||TR.rest,3.9,2.1,.56,B2,B3);
    C.save();C.turn(28,20+hy,-.04-e*.5);B(33,25+hy,8.6,10,B3);B(32.6,24.4+hy,7.6,9,B2);B(33.6,26+hy,5,6.4,PINK);C.restore();
    L([21,14+hy,20,11+hy],1.2,B3);L([23,14+hy,24,11+hy],1.2,B3);
    eye(C,18,24+hy,o,false);C.stamp(18,29+hy,[[-1,0,3,2,PINK]]);
    if(o.open)C.stamp(18,32+hy,[[-1,0,4,1,INK],[0,1,2,1,'#c24d62']]);
    C.restore();
    if(!o.hid)shade(x,13);C.show(x-(flip?28:32),K.footY+3-F-y);
  }
  function shade(x,w){K.ctx.globalAlpha=.3;K.px(x-w,K.footY+2,w*2,2,'#5a2a34');K.ctx.globalAlpha=1}

  /* ---------- flowers, her crown ---------- */
  var FC=[['#ff8fa8','#ffd9e2'],['#ffe27a','#fff6cf'],['#b9a2ff','#e6dcff']];
  function bloom(x,y,i,s){
    x=Math.round(x);y=Math.round(y);var c=FC[i%3];
    if(s){K.px(x-2,y-1,5,3,INK);K.px(x-1,y-2,3,5,INK);K.px(x-1,y,3,1,c[0]);K.px(x,y-1,1,3,c[0]);K.px(x,y,1,1,GOLD);return}
    K.px(x-3,y-2,7,5,INK);K.px(x-2,y-3,5,7,INK);K.px(x-2,y-1,5,3,c[0]);K.px(x-1,y-2,3,5,c[0]);K.px(x-1,y-1,1,1,c[1]);K.px(x+1,y-1,1,1,c[1]);K.px(x,y,1,1,GOLD);K.px(x,y+1,1,1,'#e0a03c');
  }
  var took=[false,false,false],crown=[0,0,0],backAt=-99;
  function meadow(t){
    FLOW.forEach(function(dx,i){
      if(took[i])return;var k=K.reduce?1:K.ease((t-backAt-i*.2)/.8),x=K.footX+dx,y=shore(x,K),h=Math.round((8+i%2*2)*k),sw=K.reduce?0:Math.round(Math.sin(t*1.5+i*2)*.7);
      if(h<2)return;for(var j=0;j<h;j++)K.px(x+(j>h*.6?sw:0),y-j,1,1,'#5f9a4c');K.px(x+1,y-Math.round(h*.4),2,1,'#86c465');if(k>.6)bloom(x+sw,y-h-1,i);
    });
  }
  var SLOT=[[24,20],[31,17],[38,19]];

  /* ---------- where the little one is ---------- */
  var kid={x:HOME,to:HOME,right:true,walk:0,carry:-1,behind:false},tk={from:'rest',to:'rest',at:-9},mt={from:'rest',to:'rest',at:-9};
  function pose(q,to){q.from=q.to;q.to=to;q.at=K.t}
  function curve(q,len){return mixT(q.from,q.to,K.reduce?1:K.ease((K.t-q.at)/(len||.4)))}
  var turnAt=-9,lastHop=0;
  function walk(dt){
    var d=kid.to-kid.x;if(K.reduce){kid.x=kid.to;kid.go=false;kid.right=!kid.left;return}
    kid.go=Math.abs(d)>.6;if(kid.go){var v=Math.min(Math.abs(d),dt*(kid.fast?46:34));kid.x+=v*(d>0?1:-1);if(kid.right!==(d>0))turnAt=K.t;kid.right=d>0;kid.walk+=v/11}
    else if(!kid.behind&&!kid.left)kid.right=true;
  }
  var showerAt=-99,partyAt=-99,gladAt=-99,cheerAt=-99,dancing=false,tip=[0,0];
  function scene(t,dt){
    var W=K.reduce?(mt.to==='up'?2:-1):t-showerAt,Y=t-partyAt,party=dancing,o={},k={};
    walk(dt);
    /* mama */
    var fan=K.reduce?0:t%5<1.4?Math.pow(Math.sin(t%5/1.4*Math.PI*2),2):0;
    o.ear=fan;o.blink=!K.reduce&&(t+.8)%4.7<.14;o.glad=party||(t>=gladAt&&t-gladAt<2)||(W>1&&W<3);o.open=t-mama.spoke<1.6||party;o.trunk=curve(mt,.5);
    var J=K.reduce?0:Math.max(0,K.jump(mama.poke,2,.4));o.head=-J;if(W>.55&&W<1){o.s=.97}
    if(party){o.ear=.5+.5*Math.sin(t*6);o.nod=Math.sin(t*3)*.4}
    /* the little one */
    var hop=K.jump(Math.max(calf.spoke,calf.poke),5,.45);if(t-turnAt<.16&&!K.reduce)k.s=.9;
    if(kid.go)k.walk=kid.walk;k.ear=kid.go?.5+.5*Math.sin(t*14):K.reduce?0:t%3.6<.9?Math.pow(Math.sin(t%3.6/.9*Math.PI),2):0;
    k.blink=!K.reduce&&t%3.9<.13;k.trunk=curve(tk,.3);k.open=t-calf.spoke<1.5;k.glad=party||(W>1.1&&W<3.6)||(t>=cheerAt&&t-cheerAt<1.6);
    if(W>1.2&&W<3.2&&!K.reduce){hop=Math.abs(Math.sin(W*7))*4;k.ear=1}
    if(party&&!K.reduce){k.nod=Math.sin(t*3+1)*.5}
    k.hid=kid.behind;
    rainbow(W);meadow(t);
    var x=K.footX+kid.x;
    lastHop=hop;
    /* hide and seek: he runs behind her, and then his face pops up over her back */
    var H=t-hideAt,hid=kid.behind&&H>=0&&H<3.1;
    if(hid){
      var p1=K.reduce?.8:Math.max(Math.sin(K.clamp((H-.55)/.85,0,1)*Math.PI),Math.sin(K.clamp((H-1.75)/1.1,0,1)*Math.PI));
      if(p1>.02){K.ctx.save();K.ctx.beginPath();K.ctx.rect(0,0,K.W,K.footY-30);K.ctx.clip();k.glad=H>1.7;k.ear=1;k.hid=true;k.walk=undefined;small(x,Math.min(1,p1*1.25)*43,k,false);K.ctx.restore()}
      o.nod=H<.5?0:H<1.6?-1:1;o.nod*=K.ease(Math.min(1,Math.abs(H-(H<1.6?.5:1.6))*3));o.blink=false;o.ear=H<1.6?.2:1
    }else if(kid.behind)small(x,hop,k,kid.right);
    var at=big(K.footX+MOM,o);
    crown.forEach(function(c,i){if(c&&t>=c){var g=K.reduce?1:K.out((t-c)/.3);bloom(at[0]+SLOT[i][0],at[1]+SLOT[i][1]+(1-g)*-3,i)}});
    if(!kid.behind)small(x,hop-K.drop(x),k,kid.right);
    /* the tip of his trunk, where he holds the flower */
    var p=(k.trunk||TR.rest)[3],s=kid.right?1:-1;tip=[x+(kid.right?28-14.5:-32+14.5)+(-p[0]*.56)*s-(kid.right?0:0),K.footY+3-50+28+p[1]*.56-hop+K.drop(x)];
    if(kid.carry>=0)bloom(tip[0]+s,tip[1]-1,kid.carry);
    shower(W,at);
    K.shift(calf,kid.x-HOME);mama.over=n>0?8:0;K.lift(calf,hop);K.lift(mama,J);
  }
  /* water from her trunk, and a small rainbow */
  function shower(W,at){
    if(W<1||W>4||K.reduce&&W>9)return;
    var x0=at[0]+10,y0=at[1]+21;
    if(!K.reduce&&W<2.9)for(var i=0;i<4;i++){var z=Math.random();K.burst(x0,y0,1,{cols:[WATER,'#d8f5ff','#5fb4dc'],vx:10,wind:-(3+z*13),vy:24+z*6,vr:8,g:100,life:1.15})}
    if(!K.reduce&&W>1.9&&W<3.6&&Math.random()<.7)K.burst(K.footX+kid.x+6,K.footY-39-lastHop,2,{cols:[WATER,'#d8f5ff'],wide:14,vx:44,vy:12,vr:12,g:110,life:.4});
  }
  /* a big rainbow behind both of them */
  function rainbow(W){
    if(W<1.4||W>5)return;var R0=K.small?46:54,xe=K.footX-(K.small?12:14);
    var a=K.clamp((W-1.4)/.6,0,1)*K.clamp((5-W)/.8,0,1),R=['#ff8a8a','#ffc46b','#fff08a','#8fe39a','#8ac8ff','#b9a2ff'];
    for(var x=-R0;x<=R0;x++)for(var y=0;y<=R0;y++){
      var n=Math.floor((R0-Math.hypot(x,y))/1.6);if(n<0||n>5)continue;
      var g=K.clamp(y/14,0,1)*a;if(K.dither(xe+x+400,y)>=g*1.05)continue;K.px(xe+x,K.footY-4-y,1,1,R[n]);
    }
  }
  /* reeds close to us */
  function reeds(q){
    [[-54,15,0],[-50,20,1],[26,16,0],[31,24,1],[37,19,1],[43,13,0],[56,18,1]].forEach(function(e){
      var x=K.footX+e[0],y=bank2(x)+5,h=e[1];if(K.small){h=Math.round(h*.6);y-=2}
      for(var i=0;i<h;i++)q(x+Math.round(Math.sin(i*.09+e[0])*1.6),y-i,1,1,i>h*.5?'#a8643e':'#7a3f34');
      var tx=x+Math.round(Math.sin(h*.09+e[0])*1.6);if(e[2]){q(tx-1,y-h-4,3,6,'#3a1c22');q(tx,y-h-3,1,4,'#8a4a34');q(tx,y-h-6,1,2,'#7a3f34')}
      for(i=0;i<5;i++)q(x+2+i*.5,y-i-1,1,1,'#8a4a38');
    });
  }
  /* a cup on the S */
  function cup(q,t,k){
    var y=31,b=k>=0&&k<.5&&!K.reduce?Math.round(Math.sin(k/.5*Math.PI)*3):0,x=3;y-=b;
    q(x,y-12,13,13,INK);q(x+13,y-10,4,8,INK);q(x+1,y-11,11,11,'#ff9db0');q(x+13,y-8,2,4,'#0b0b0c');q(x+13,y-9,3,1,'#ff9db0');q(x+15,y-9,1,6,'#ff9db0');q(x+13,y-4,3,1,'#e2768e');
    q(x+1,y-11,11,2,'#6b3f33');q(x+10,y-9,2,9,'#e2768e');q(x+1,y-9,1,9,'#ffd0da');
    q(x+4,y-7,2,2,WHITE);q(x+7,y-7,2,2,WHITE);q(x+4,y-5,5,1,WHITE);q(x+5,y-4,3,1,WHITE);q(x+6,y-3,1,1,WHITE);
    if(K.reduce)return;
    for(var i=0;i<2;i++){var s=(t*.5+i*.5)%1,X=x+5+i*3+Math.round(Math.sin(t*2+i*3)),Y=Math.round(y-14-s*9);if(k>=0&&k<2.2){q(X-1,Y,1,1,'#ff8fa8');q(X+1,Y,1,1,'#ff8fa8');q(X-1,Y+1,3,1,'#ff8fa8');q(X,Y+2,1,1,'#ff8fa8')}else if(s<.8)q(X,Y,1,2,'#8d8794')}
  }

  /* ---------- words and clicks ---------- */
  var again=K.turns(["Again, again!","That tickles!","Best shower ever!"]),n=0;
  /* the hug is over: after a while, or when somebody presses something else */
  var ending=null;
  function calm(){if(!dancing)return;K.cancel(ending);endAt=K.t;dancing=false;pose(mt,'rest');pose(tk,'rest');kid.to=HOME}
  K.on(mama,function(){calm();
    showerAt=K.t;pose(mt,'water');K.after(560,function(){pose(mt,'up')});K.after(2950,function(){pose(mt,'rest')});
    K.show(3500,[[calf,again(),function(){cheerAt=K.t}]]);
  });
  K.on(calf,function(){
    var wait=dancing?900:0;calm();K.busy=true;K.quiet();
    K.after(wait,function(){
      kid.fast=true;kid.to=34;
      K.after(320,function(){kid.behind=true});
      K.after(1650,function(){hideAt=K.t;K.say(mama,"Where is my baby?")});
      K.after(K.reduce?3600:4800,function(){hideAt=-99;kid.to=HOME});
      K.after(K.reduce?3700:5750,function(){kid.behind=false});
      K.after(K.reduce?3800:6400,function(){kid.fast=false;kid.right=true;K.busy=false;K.say(calf,"Here I am!");cheerAt=K.t});
    });
  });
  K.on(bunch,function(){var wait=dancing?800:0;calm();
    if(n>=3){
      if(!K.reduce)crown.forEach(function(c,i){var ax=K.footX+MOM-52+SLOT[i][0],ay=K.footY+3-84+SLOT[i][1];K.fly({a:[ax,ay],b:[ax-10-i*5,K.footY],arc:7,time:.7+i*.12,draw:function(x,y){bloom(x,y,i)}})});
      n=0;took=[false,false,false];crown=[0,0,0];backAt=K.t;K.busy=true;K.after(wait,function(){K.busy=false;K.say(calf,"Let's pick new ones!")});return}
    var i=n++;K.busy=true;K.quiet();kid.fast=false;kid.to=FLOW[i]+(K.reduce?14:16);
    var go=K.reduce?300:Math.abs(kid.to-HOME)/34*1000+80;
    K.after(go,function(){kid.left=true;kid.right=false;pose(tk,'pick')});
    K.after(go+420,function(){took[i]=true;kid.carry=i;pose(tk,'hold')});
    var back=K.reduce?600:Math.abs(kid.to+21)/34*1000;
    K.after(go+800,function(){kid.left=false;kid.to=-21});
    K.after(go+900+back,function(){
      pose(tk,'up');gladAt=K.t+.6;
      K.after(380,function(){
        kid.carry=-1;var ax=K.footX+MOM-52+SLOT[i][0],ay=K.footY+3-84+SLOT[i][1];
        if(K.reduce){crown[i]=K.t;return}
        K.fly({a:tip.slice(),b:[ax,ay],arc:24,time:.6,draw:function(x,y){bloom(x,y,i)},done:function(f){crown[i]=K.t;K.burst(f.b[0],f.b[1],8,{cols:[FC[i][0],FC[i][1]],vx:26,vy:8,vr:12,g:40,life:.6})}});
      });
      K.after(900,function(){pose(tk,'rest');kid.to=i<2?HOME:-18;kid.left=false});
      if(i<2)K.show(1300,[[mama,["For me? Thank you!","It smells so good!"][i]]]);
      else K.after(1400,function(){                                                          /* the crown is done: a hug, and the sun becomes a heart */
        partyAt=K.t;dancing=true;pose(mt,'hug');pose(tk,'reach');
        if(!K.reduce)for(var j=0;j<26;j++)K.after(300+j*170,function(){K.burst(K.footX-60+Math.random()*100,K.footY-66-Math.random()*8,1,{vx:12,vy:-9,vr:0,g:7,life:3,draw:petal})});
        K.show(3200,[[calf,"I love you, Mom!"],[mama,"Happy Mother's Day!",function(){gladAt=K.t}]],function(){ending=K.after(7000,calm)});
      });
    });
  });
  function petal(x,y,b){if(K.small&&y<K.under)return;K.px(x,y,b.i%2?2:1,((b.l*4)|0)%2+1,((x+y)&1)?'#ffb7c6':'#ff8fa8')}
  K.start();
}
