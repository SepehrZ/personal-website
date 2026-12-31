/* Father's Day: a bear dad at the grill and his cub in a chef hat that is much too big.
   Visitors flip burgers, hear dad jokes, and send the cub up on Dad's shoulders. */
import {kit} from './kit';
export function start(){
  var N1='#d19a60',N2='#b27c46',N4='#ecc08a',INK='#17131a',WHITE='#ffffff',F1='#a9713f',F2='#8a5730',F3='#694022',F4='#c58f5a',M1='#f0d3a4',M2='#d9b27c',PINK='#e8919a',AP='#4f8fe0',AP2='#386cb8',AP3='#7db2f2',GOLD='#ffce54',RED='#e4504a',RED2='#a8333a',HAT='#fbf8f1',HAT2='#cfccd8',FLAME=['#fff1a8','#ffd257','#ff9a3c','#f0603a'];
  var DAD=8,CUB=36,GRILL=-33;
  var K=kit({
    cls:'fathers',color:'#ffc27a',foot:[54,60],
    flat:-60,head:4,ground:function(x,K){return Math.round(K.footY+K.drop(x))},
    boxes:function(K){return[[K.footX-(K.small?30:5),K.footY-(K.small?88:114),K.footX+22,K.footY],[K.footX-5,K.footY-114,K.footX+22,K.footY],[K.footX-50,K.footY-46,K.footX+46,K.footY+4]]},
    keep:function(K){return[[K.footX-10,K.footY-66,K.footX+26,K.footY-30],[K.footX+CUB-13,K.footY-46,K.footX+CUB+13,K.footY-12]].concat(ride?[[K.footX-6,K.footY-98,K.footX+22,K.footY-60]]:[])},
    still:garden,
    place:function(K){K.area(grill,K.footX+GRILL-14,K.footY-31,28,33);K.area(dad,K.footX+DAD-17,K.footY-74,34,74);K.area(cub,K.footX+CUB-11,K.footY-45,23,46)},
    draw:scene,
    top:{word:'Gone fishing!',label:'Fishing hat on the name. Press it',draw:cap}
  });
  if(!K)return;
  var ride=false;
  var grill=K.button('grill','Grill with burgers. Press to flip one'),dad=K.button('dad','Bear dad. Press for a dad joke',{head:17,side:[-4,8],rside:[38,2],hop:5}),cub=K.button('cub','Bear cub in a big chef hat. Press for a ride on his dad',{head:11,side:[-2,15],rside:[24,2],hop:6});
  var PAL=[F1,F2,F3,F4,M1,M2,PINK,AP,AP2,AP3,HAT,HAT2,WHITE,'#c9ced8','#8b93a3','#7a4a28'],D=K.puppet(112,92,PAL,INK),C=K.puppet(56,72,[N1,N2,N4,M1,PINK,HAT,HAT2,WHITE],INK);

  /* ---------- the garden ---------- */
  var LIGHTS=[];
  function garden(q,s,K){
    var x,y,fy=K.footY,from=K.footX-(K.small?56:58),paint=q;
    /* bushes and fence start to the right of the text */
    if(fy-34<K.goalUnder)from=Math.max(from,K.goalRight+3);if(fy-34<K.under)from=Math.max(from,K.ctaRight);
    q=function(x,y,w,h,c){if(x>=from)paint(x,y,w,h,c)};
    /* bushes behind the fence */
    for(x=0;x<K.W;x++){var h=Math.round(26+Math.abs(Math.sin((x-K.footX)*.11+.6))*7+Math.sin((x-K.footX)*.31)*1.5);h=Math.round(h*Math.sqrt(K.clamp((x-from+3)/14,0,1)));for(y=0;y<h;y++){var n=K.noise(x*1.7+y*5.3);q(x,fy-h+y,1,1,y<2?'#2f6a4e':n>.86?'#2f6a4e':n>.4?'#1d4638':'#173a30')}}
    /* fence */
    for(x=0;x<K.W;x++){
      var u=((x-K.footX)%9+900)%9;if(u===8)continue;var t=fy-21+(u===0||u===7?1:0);
      for(y=t;y<fy;y++){var c=u===0?'#7d8bb5':u===7?'#3c4668':'#5a678f';if(y===t)c='#95a4cf';if(K.noise(x*.9+Math.floor(y/5)*3.7)>.9)c='#4d5980';q(x,y,1,1,c)}
    }
    [fy-16,fy-7].forEach(function(v){for(x=0;x<K.W;x++){q(x,v,1,1,'#7d8bb5');q(x,v+1,1,1,'#465179');q(x,v+2,1,1,'#353f60')}});
    /* a string of lights along the fence */
    LIGHTS=[];for(x=from+8;x<K.W+20;x+=1){var v=(x-from-8)%26,d=Math.round(5*(1-Math.pow((v-13)/13,2)));q(x,fy-24+d,1,1,'#20263c');if(v===0)q(x,fy-25,1,4,'#20263c');if(v%7===3)LIGHTS.push([x,fy-23+d])}
    q=paint;
    /* the last post of the fence, and a round bush in front of it */
    for(y=-25;y<K.drop(from);y++){q(from-2,fy+y,1,1,'#95a4cf');q(from-1,fy+y,2,1,'#7d8bb5');q(from+1,fy+y,1,1,'#3c4668')}q(from-2,fy-26,4,1,'#c3cdea');
    for(y=-13;y<3+K.drop(from-6);y++){var bw=Math.round(9*Math.sqrt(K.clamp((y+14)/9,0,1)));for(x=-bw;x<=bw;x++){var bn=K.noise(x*1.7+y*5.3);q(from-4+x,fy+y,1,1,y<-10||bn>.86?'#4d9c5a':x>bw-3||bn>.6?'#1d5038':'#2f7a4c')}}
    /* lawn, mowed in stripes, of course */
    for(x=0;x<K.W;x++)for(y=K.ground(x);y<K.H;y++){
      var e=y-K.ground(x),w=Math.floor((x-K.footX)/(10+e*.55)+100)%2,g=e<1?'#8ed66b':e<3?'#66b552':w?(e<14?'#4d9c48':'#3b7f42'):(e<14?'#3f8740':'#2f6b39');
      if(e>2&&K.noise(x*3.1+y*17.7)>.965)g='#8ed66b';q(x,y,1,1,g);
    }
    for(x=0;x<K.W;x++)if(K.noise(x*5.3)>.6)q(x,K.ground(x)-1-(K.noise(x*2.7)>.7?1:0),1,2,'#66b552');
    [[-60,9,0],[-47,15,1],[-92,6,2],[-120,5,1],[-150,6,0],[-181,5,2],[-215,6,1],[24,16,2],[50,10,0],[-10,19,2]].forEach(function(f){var c=['#ffd9e0','#fff0a8','#cfd8ff'][f[2]];x=K.footX+f[0];y=K.ground(x)+f[1];if(y>K.H-4||x<2)return;q(x-1,y,3,1,c);q(x,y-1,1,3,c);q(x,y,1,1,GOLD)});
  }
  function bulbs(t){
    LIGHTS.forEach(function(l,i){
      var c=[GOLD,'#ff8f7a','#8fe0d2','#c9b2ff'][i%4],on=K.reduce||(party?Math.floor(t*8+i)%3>0:(t*.7+K.noise(i)*5)%5>.25);
      if(on){K.ctx.globalAlpha=.16;K.px(l[0]-2,l[1],5,4,c);K.px(l[0]-1,l[1]-1,3,6,c);K.ctx.globalAlpha=1}
      K.px(l[0],l[1],1,1,INK);K.px(l[0],l[1]+1,1,2,on?c:'#55506a');if(on)K.px(l[0],l[1]+1,1,1,'#fff6dc');
    });
  }

  /* ---------- the grill ---------- */
  function patty(x,y,a,raw){                                                                   /* a = turn, 0..1 is one full flip */
    x=Math.round(x);y=Math.round(y);var h=Math.abs(Math.cos(a*Math.PI*2)),k=h<.35?5:h<.75?4:3,top=Math.cos(a*Math.PI*2)>0;
    K.px(x-5,y-Math.ceil(k/2)-1,11,k+2,INK);K.px(x-6,y-Math.ceil(k/2),13,k,INK);K.px(x-5,y-Math.ceil(k/2),11,k,top?'#8a4a2c':'#a85c38');K.px(x-4,y-Math.ceil(k/2),8,1,top?'#b8703f':'#d08050');if(k>3)[-3,0,3].forEach(function(d){K.px(x+d,y-Math.ceil(k/2),1,k,'#5a2c1c')});
  }
  var fireAt=-99,onGrill=2;
  function bbq(t){
    var x=K.footX+GRILL,y=K.footY,hot=K.reduce?0:Math.max(0,1-(t-fireAt)/.9),i,j;
    [[-7,-1],[6,1]].forEach(function(l){for(i=0;i<13;i++)K.px(x+l[0]+l[1]*i*.35,y-12+i,2,1,i%4?'#8b93a3':'#c9ced8')});K.px(x-10,y-4,21,1,'#8b93a3');
    K.px(x+9,y-2,5,5,INK);K.px(x+10,y-1,3,3,'#8b93a3');K.px(x+11,y,1,1,INK);
    var w=[13,13,13,12,12,11,9,7,4];w.forEach(function(v,i){K.px(x-v-1,y-21+i,v*2+3,1,INK)});K.px(x-4,y-12,9,1,INK);
    w.forEach(function(v,i){K.px(x-v,y-21+i,v*2+1,1,i<1?'#ff8a7d':RED);K.px(x+v-3,y-21+i,3,1,RED2);if(i>0&&i<5)K.px(x-v+2,y-21+i,2,1,'#ff8a7d')});
    K.px(x-13,y-23,27,2,INK);K.px(x-12,y-23,25,1,'#8b93a3');
    /* glow and flames between the bars */
    for(i=-11;i<=11;i+=1){var f=K.reduce?1:.5+.5*Math.sin(t*9+i*1.7)+K.noise(i+Math.floor(t*9))*.8+hot*6*(1-Math.abs(i)/13);for(j=0;j<f;j++)if((i+j)%2===0||hot>.2)K.px(x+i,y-24-j,1,1,FLAME[Math.min(3,Math.floor(j*(hot>.2?.6:2)))])}
    if(onGrill>0)patty(x-6,y-26,0);if(onGrill>1)patty(x+7,y-26,0);
  }
  /* ---------- what lies on a very tall burger, from the plate up ---------- */
  var LAYER=[['bun2',4],['patty',3],['cheese',2],['lettuce',2],['tomato',2],['patty',3],['cheese',2],['lettuce',2],['bun',7]];
  function layer(kind,x,y){                                                                    /* y is its lowest line */
    x=Math.round(x);y=Math.round(y);
    if(kind==='bun'){[[5,6],[7,5],[9,4],[10,3],[10,2],[10,1],[10,0]].forEach(function(r){K.px(x-r[0]-1,y-r[1],r[0]*2+3,1,INK)});K.px(x-4,y-7,9,1,INK);[[4,6],[6,5],[8,4],[9,3],[9,2],[9,1],[9,0]].forEach(function(r,i){K.px(x-r[0],y-r[1],r[0]*2+1,1,i<3?'#f0b060':'#dd9440')});[[-4,4],[0,5],[4,4],[-1,3],[6,2],[-6,2]].forEach(function(s){K.px(x+s[0],y-s[1],1,1,'#fff0c8')})}
    if(kind==='bun2'){K.px(x-10,y-3,21,4,INK);K.px(x-9,y-3,19,3,'#dd9440');K.px(x-9,y-3,19,1,'#f0b060')}
    if(kind==='patty'){K.px(x-11,y-2,23,3,INK);K.px(x-10,y-2,21,3,'#7a3f26');K.px(x-9,y-2,16,1,'#a05a34')}
    if(kind==='cheese'){K.px(x-10,y-1,21,2,'#ffc93c');K.px(x-7,y+1,4,1,'#ffc93c');K.px(x+4,y+1,3,1,'#ffc93c');K.px(x-10,y-1,21,1,'#ffe08a')}
    if(kind==='lettuce'){for(var i=-11;i<=11;i++)K.px(x+i,y-1+(i%3===0?1:0),1,2,i%2?'#7fce5a':'#a8e87c')}
    if(kind==='tomato'){K.px(x-9,y-1,19,2,'#e4504a');K.px(x-8,y-1,5,1,'#ff8a7d');K.px(x+2,y-1,5,1,'#ff8a7d')}
  }

  /* ---------- the bears ---------- */
  /* o: look, blink, glad, open, armL, armR (0 down .. 1 straight up), s, hop, tilt, both (holds the plate over his head) */
  function bigBear(x,o){
    var L=D.line,B=D.blob,F=84,br=K.reduce?0:Math.sin(K.t*1.9)*.5,cx=48,hy=-br+(o.nod||0);
    D.begin();D.move(14,0);D.stretch(cx,F,o.s||1);
    B(33,F-3,6.4,3.8,F2);B(63,F-3,6.4,3.8,F2);L([39,70,38,F-6],10,F2);L([57,70,58,F-6],10,F3);
    B(cx,59-br,19,19.5,F1);B(62,60-br,5,14,F2);
    /* apron with a pocket and a heart */
    D.shape([39,43-br,57,43-br,61,55,62,73,34,73,35,55],AP);D.box(34,71,28,2,AP2);D.box(36,55,24,1.6,AP2);L([39,44-br,42,38],2,AP3);L([57,44-br,54,38],2,AP3);D.box(41,60,14,8,AP3);D.box(41,60,14,1.6,WHITE);
    D.stamp(48,48,[[-3,-2,2,1,WHITE],[1,-2,2,1,WHITE],[-4,-1,8,2,WHITE],[-3,1,6,1,WHITE],[-2,2,4,1,WHITE],[-1,3,2,1,WHITE]]);
    var arm=function(s,v,held){                                                                  /* s = side, v = how high */
      var sx=cx+s*17,sy=48-br,hx,h;if(o.both){hx=cx+s*11;h=8;L([sx,sy,cx+s*23,30,hx,h],8.6,s<0?F1:F2);B(hx,h,4.8,4.4,F4);return[hx,h]}
      var a=s<0?(1-v)*.75+.45:(1-v)*1.9-.35;hx=sx+s*Math.sin(a)*(s<0?17:15)*(v>.1?1:.55);h=sy+Math.cos(a)*-16*(v>.55?1.1:.8)+(v>.1?0:1);if(v<=.1){hx=cx+s*21;h=62}
      if(held){                                                                    /* the elbow is bent and the paw closes around the handle */
        L([sx,sy,(sx+hx)/2-2,(sy+h)/2+2+7*(1-v),hx,h+2],8.6,F1);
        D.save();D.turn(hx,h,o.sp||0);
        L([hx,h+7.4,hx,h-6],3,'#7a4a28');L([hx,h-6,hx,h-13],1.7,'#8b93a3');
        D.shape([hx-3.4,h-12.4,hx+3.4,h-12.4,hx+4.8,h-15,hx+4.8,h-22.6,hx-4.8,h-22.6,hx-4.8,h-15],'#c9ced8');[-2.4,0,2.4].forEach(function(d){L([hx+d,h-20.4,hx+d,h-16],1,'#8b93a3')});
        D.restore();
        B(hx+.6,h+.4,5,4.8,F4);D.stamp(hx,h,[[-5,-3,4,1,F2],[-5,0,4,1,F2],[-5,3,4,1,F2],[-1,-3,1,2,F2],[-1,0,1,2,F2]]);return[hx,h];
      }
      L([sx,sy,(sx+hx)/2+s*3,(sy+h)/2+2,hx,h],8.6,s<0?F1:F2);B(hx,h,4.8,4.4,F4);return[hx,h];
    };
    arm(-1,o.armL||0,(o.armL||0)>.1);arm(1,o.armR||0);
    /* head */
    D.save();D.turn(cx,38,(o.tilt||0));
    B(33.5,14+hy,5.6,5.4,F1);B(62.5,14+hy,5.6,5.4,F1);B(33.5,14.6+hy,3,3,PINK);B(62.5,14.6+hy,3,3,PINK);
    B(cx,26+hy,18,14.6,F1);B(cx,18+hy,11,5,F4);B(cx,32+hy,9,6.6,M1);
    var y=Math.round(24+hy),lk=Math.round((o.look||0)*1.6),bl=o.blink;
    /* glasses, eyes, nose, moustache */
    [-7,7].forEach(function(e){
      D.stamp(cx+e,y,[[-4,-4,8,1,INK],[-4,3,8,1,INK],[-5,-3,1,6,INK],[4,-3,1,6,INK],[-4,-3,8,6,'#dfeaf6']]);
      D.stamp(cx+e,y,o.glad?[[-2,0,1,1,INK],[-1,-1,2,1,INK],[1,0,1,1,INK]]:bl?[[-2,0,4,1,INK]]:o.wow?[[-1,-2,3,4,INK],[-1,-2,1,1,WHITE]]:[[-1+lk,-2,3,4,INK],[-1+lk,-2,1,1,WHITE]]);
    });
    D.stamp(cx,y,[[-2,-2,4,1,INK]]);
    [-7,7].forEach(function(e){D.stamp(cx+e,y-8-(o.wow?1:0),[[-3,0,6,1,F3],[-2,-1,4,1,F3]])});
    var ny=Math.round(29+hy);D.stamp(cx,ny,[[-3,-1,6,3,INK],[-2,2,4,1,INK],[-2,-1,2,1,'#6a6472']]);
    D.stamp(cx,ny+3,[[-8,1,16,2,F3],[-7,0,6,1,F3],[1,0,6,1,F3],[-9,2,2,2,F3],[7,2,2,2,F3],[-6,3,4,1,F3],[2,3,4,1,F3],[-9,1,1,1,F3],[8,1,1,1,F3]]);
    D.stamp(cx,ny+6,[[-3,0,1,1,INK],[-2,1,4,1,INK],[2,0,1,1,INK]]);
    if(o.open||o.glad)D.stamp(cx,ny+6,[[-3,0,6,3,INK],[-2,3,4,1,INK],[-1,2,3,1,'#ff7a80']]);
    D.restore();
    shade(x,21);var X=Math.round(x-cx-14),Y=Math.round(K.footY+2-F-(o.hop||0));
    D.show(X,Y);
    return{top:Math.round(K.footY+2-(o.hop||0)-(F-10)*(o.s||1))};                                /* the top of his head */
  }
  function shade(x,w){K.ctx.globalAlpha=.32;K.px(x-w,K.footY+1,w*2,2,'#12301f');K.ctx.globalAlpha=1}
  /* the cub: the hat falls over his eyes whenever he jumps */
  function smallBear(x,Y,o){
    var L=C.line,B=C.blob,F=66,cx=28,br=K.reduce?0:Math.sin(K.t*2.6)*.35;
    C.begin();C.stretch(cx,F,o.s||1);
    if(o.sit){L([23,57,17,63],6,N1);L([33,57,39,63],6,N1);B(16,64,3.4,3,N4);B(40,64,3.4,3,N4)}
    else{L([24,58,23,F-3],6,N1);L([32,58,33,F-3],6,N2);B(22.5,F-2,4,2.4,N4);B(33.5,F-2,4,2.4,N4)}
    B(cx,54-br,9,9.5,N1);B(cx,55.5-br,5.6,6.4,M1);
    [[-1,o.armL||0],[1,o.armR||0]].forEach(function(a){var s=a[0],v=a[1];L([cx+s*8,50-br,cx+s*(12+v*1),52-v*8,cx+s*(11+v*3),58-v*20],5,s<0?N1:N2);B(cx+s*(11+v*3),58-v*20,2.9,2.7,N4)});
    var hy=-br;
    B(18.5,30+hy,4,4,N1);B(37.5,30+hy,4,4,N1);B(18.5,30.6+hy,2,2,PINK);B(37.5,30.6+hy,2,2,PINK);
    B(cx,37+hy,12.4,10,N1);B(cx,41+hy,5.8,4.4,M1);
    var y=Math.round(37+hy);
    [-6,5].forEach(function(e){C.stamp(cx+e,y,o.glad?[[-2,0,1,2,INK],[-1,-1,2,1,INK],[1,0,1,2,INK]]:o.blink?[[-1,1,3,1,INK]]:o.roll?[[-1,-2,3,4,WHITE],[0,-2,2,2,INK]]:[[-1,-2,3,4,INK],[-1,-2,1,1,WHITE]])});
    C.stamp(cx,y+2,[[-2,0,4,2,INK],[-1,2,2,1,INK]]);C.stamp(cx,y+5,o.open||o.glad?[[-2,1,4,2,INK],[-1,2,2,1,'#ff7a80']]:o.roll?[[-2,1,4,1,INK]]:[[-2,0,1,1,INK],[-1,1,2,1,INK],[1,0,1,1,INK]]);
    C.stamp(cx,y+3,[[-10,0,2,1,PINK],[8,0,2,1,PINK]]);
    if(o.full){var m=K.reduce?0:Math.round(Math.sin(K.t*12));B(cx-7,42+hy+m*.4,5,4.2,M1);B(cx+7,42+hy-m*.4,5,4.2,M1)}
    /* the hat */
    var h=hy+(o.drop||0)-(o.up||0);
    C.save();C.turn(cx,28+h,(o.lean||0));
    B(20,17+h,6.6,6,HAT);B(28,14.5+h,7.4,7,HAT);B(36,17+h,6.6,6,HAT);C.box(19,19+h,18,9,HAT);C.box(18.5,25+h,19,4.4,HAT);L([24,20+h,24,24+h],1.2,HAT2);L([28,19+h,28,24+h],1.2,HAT2);L([32,20+h,32,24+h],1.2,HAT2);C.box(18.5,28.4+h,19,1.6,HAT2);B(39,19+h,2,4,HAT2);
    C.restore();
    if(!o.sit)shade(x,10);
    C.show(x-cx,K.footY+2-F-Y);
  }

  /* ---------- one picture ---------- */
  var flipAt=-99,kind=-1,towerAt=-99,party=false,eatAt=-99,rideAt=-99,downAt=-99,jokeAt=-99,groanAt=-99,gladAt=-99;
  var topWas=0;
  function scene(t){
    var x=K.footX+DAD,T=t-flipAt,o={},c={},Q=t-rideAt,W=t-towerAt,G=t-groanAt;
    bulbs(t);
    /* smoke */
    if(!K.reduce)for(var i=0;i<5;i++){var s=(t*.28+i*.2)%1;K.ctx.globalAlpha=.3*(1-s)*Math.min(1,s*5);var z=1+Math.round(s*3);K.px(K.footX+GRILL+Math.sin(t*.9+i*2)*3*s*2,Math.max(K.footY-28-s*24,K.small?K.under+3:0),z,z,'#b9bccb')}
    K.ctx.globalAlpha=1;
    var J=K.leap(Math.max(dad.spoke,dad.poke),3,.45),j=K.leap(Math.max(cub.spoke,cub.poke),7,.5);
    o.look=t%6<1.7?-1:t%6>4.6?1:0;o.blink=!K.reduce&&t%4.1<.14;o.armL=.34+(K.reduce?0:Math.sin(t*2)*.02);o.sp=-.32+(K.reduce?0:Math.sin(t*1.6)*.05);o.armR=0;o.hop=J.h;o.s=J.s;o.open=t-dad.spoke<1.6;
    c.blink=!K.reduce&&(t+1.3)%3.6<.14;c.hop=j.h;c.s=j.s;c.open=t-cub.spoke<1.5;c.up=j.h*.5;
    if(j.h===0&&t-Math.max(cub.spoke,cub.poke)>.5&&t-Math.max(cub.spoke,cub.poke)<1.3&&!K.reduce)c.drop=6*Math.min(1,(1.3-(t-Math.max(cub.spoke,cub.poke)))*3);   /* over his eyes */
    if(t>=gladAt&&t-gladAt<1.8)o.glad=c.glad=true;
    /* a joke: he laughs loudly, the cub rolls his eyes */
    if(t>=jokeAt&&t-jokeAt<2.4){o.glad=true;o.armR=.5;if(!K.reduce){o.hop=Math.abs(Math.sin((t-jokeAt)*9))*2;o.tilt=Math.sin((t-jokeAt)*9)*.05}}
    if(G>=0&&G<2.6){c.roll=true;c.armL=c.armR=0}
    /* a flip: arm down, up, wait, catch */
    if(T>=0&&T<2.6&&!K.reduce){
      o.armL=T<.18?.2:T<.34?.2+(T-.18)/.16*.75:T<1.35?.95-K.ease((T-.8)/.5)*.6:.34;o.look=-1;o.sp=T<.16?-.32-2.05*K.ease(T/.16):T<.36?-2.37+2.42*K.ease((T-.16)/.2):T<.8?.05:.05-.37*K.clamp((T-.8)/.5,0,1);if(T>.3&&T<1.2)o.wow=true;
      if(kind===1&&T>1.3){o.wow=T<2;o.look=0}
      c.armL=T>.3&&T<1.5?.8:0;c.armR=c.armL;if(T>.3&&T<1.3)c.hop=Math.abs(Math.sin(T*8))*3;
    }
    if(party){o.both=true;o.look=0;o.glad=W>2.6;o.wow=W<2.6;c.glad=true;c.armL=c.armR=.9;if(!K.reduce){c.hop=Math.abs(Math.sin(t*7))*5;var E=t-eatAt;if(eatAt>0&&E>=0&&E<2.7){var ph=E/.9%1;c.hop=Math.sin(ph*Math.PI)*46;c.dx=-15*Math.sin(ph*Math.PI);c.open=true;c.armL=c.armR=1}if(eatAt>0&&E>=2.7){c.hop=0;c.full=true;c.armL=c.armR=0}var land=LAYER.map(function(l,i){return W-.35-i*.26-.38}).filter(function(v){return v>0&&v<.12}).length;o.s=land?.95:1;o.tilt=Math.sin(t*3)*.03}}
    /* the ride */
    var up=0;if(ride){up=K.reduce?1:K.ease(Q/.55);if(up>=1){c.glad=true;c.armL=c.armR=.6+(K.reduce?0:Math.sin(t*7)*.3);o.glad=true;o.armR=0;o.armL=.34;if(!K.reduce){o.hop=Math.abs(Math.sin(t*5))*2.4;o.tilt=0}}}
    else if(t-downAt>=0&&t-downAt<.55&&!K.reduce)up=1-K.ease((t-downAt)/.55);
    bbq(t);
    if(up>0)cubAt(x,c,up,o);
    if(party&&W<.22)tower(x,topWas,W);
    var at=bigBear(x,o);topWas=at.top;
    if(up<=0)smallAt(K.footX+CUB+(c.dx||0),c.hop||0,c);
    /* the patty in the air */
    if(kind>=0&&T>.26&&!K.reduce&&kind<2){
      var gx=K.footX+GRILL+7,gy=K.footY-26,k=(T-.26)/1.05,high=Math.min(46,gy-(K.small?K.under+6:12)),tx=kind===1?x:gx,ty=kind===1?at.top:gy;
      if(k<1)patty(gx+(tx-gx)*k,gy+(ty-gy)*k-Math.sin(k*Math.PI)*high,k*2);
      else if(kind===1&&T<4.2)patty(x,at.top+(T-.26-1.05<.12?1:0),0);
    }
    if(K.reduce&&hatOn&&!party){if(kind===1)patty(x,at.top,0);else patty(K.footX+GRILL+7,K.footY-46,.1)}
    if(party&&W>=.22)tower(x,at.top,W);
    dad.over=party?34:ride?0:kind===1&&T<4.2&&T>0?8:0;K.lift(dad,o.hop||0);if(up<=0)K.lift(cub,c.hop||0);
  }
  var hatOn=false,eaten=0,back=null;
  /* a big stack on a plate, over Dad's head. Everybody takes a bite, and it gets smaller */
  function tower(x,top,W){
    var y=top-5,sway=K.reduce?0:Math.sin(K.t*3),E=K.t-eatAt,bites=eatAt>0&&E>=0?Math.min(3,Math.floor((K.reduce?0:E+.45)/.9)):0,left=LAYER.length-bites*3;
    if(bites>eaten&&!K.reduce)K.burst(x+9,y-left*2.7-4,14,{cols:['#f0b060','#7fce5a','#ffc93c','#e4504a','#7a3f26'],vx:46,vy:10,vr:18,g:110,life:.7});eaten=bites;if(W<.22&&!K.reduce)y+=Math.round((1-W/.22)*14);
    K.px(x-15,y,31,2,INK);K.px(x-14,y,29,1,WHITE);K.px(x-11,y+1,23,1,'#c9ced8');y-=1;
    LAYER.forEach(function(l,i){
      if(i>=left)return;var k=K.reduce?1:K.clamp((W-.35-i*.26)/.38,0,1);if(k<=0)return;
      var from=K.small?Math.max(K.under+4,y-60):y-60;layer(l[0],x+sway*(i/LAYER.length)*2.6*(k<1?0:1),k<1?from+(y-from)*k*k:y);y-=l[1];
    });
  }
  function smallAt(x,hop,o){draw2(x,hop,o)}
  function cubAt(x,c,up,o){                                                                    /* from the lawn, in an arc, up behind Dad's head */
    var ax=K.footX+CUB,bx=x,ay=0,by=54+(o.hop||0);c.sit=up>.6;draw2(ax+(bx-ax)*up,ay+(by-ay)*up+Math.sin(up*Math.PI)*16,c);
    K.shift(cub,(bx-ax)*up,-50*up);if(up>=1)K.lift(cub,o.hop||0);
  }
  function draw2(x,y,o){lifted=y;smallBear(x,y,o)}
  var lifted=0;

  /* a cap on the S */
  /* Dad's fishing hat: soft, green, with a small fish on it and a red and white float on its edge */
  function cap(q,t,k){
    var go=k>=0&&k<.55&&!K.reduce,b=go?Math.round(Math.sin(k/.55*Math.PI)*8):0,y=32-b,sw=K.reduce?0:go?Math.round(Math.sin(k*30)*1.4):Math.round(Math.sin(t*1.7)*.7),A='#a9b26a',A1='#ccd48f',A2='#7c8548',D='#1d2114';
    /* the top part */
    [[4,-15],[6,-14],[7,-13],[7,-12],[7,-11],[7,-10],[8,-9],[8,-8],[8,-7],[8,-6]].forEach(function(r){q(10-r[0],y+r[1],r[0]*2+1,1,D)});
    [[3,-14],[5,-13],[6,-12],[6,-11],[6,-10],[6,-9],[7,-8],[7,-7],[7,-6]].forEach(function(r,n){q(10-r[0],y+r[1],r[0]*2+1,1,A);q(10-r[0],y+r[1],3,1,n<2?A1:A1);q(10+r[0]-2,y+r[1],3,1,A2)});q(8,y-14,4,1,A1);
    /* the band */
    q(3,y-7,15,2,'#6b4a2c');q(3,y-7,6,1,'#936b42');
    /* the wide edge, a bit wavy */
    q(1,y-5,19,1,D);q(0,y-4,21,2,D);q(0,y-2,22,1,D);q(1,y-1,20,1,D);q(2,y-5,17,1,A);q(1,y-4,19,1,A);q(1,y-3,20,1,A);q(1,y-2,20,1,A2);q(2,y-5,6,1,A1);q(1,y-4,5,1,A1);q(4,y-1,5,1,A2);q(13,y-1,5,1,A2);
    /* the fish */
    q(7,y-12,5,3,'#ff9a4a');q(8,y-13,3,1,'#ff9a4a');q(12,y-11,1,1,'#ff9a4a');q(13,y-12,1,3,'#ff9a4a');q(8,y-10,3,1,'#ffd0a0');q(8,y-12,1,1,D);
    /* the float, on a short line */
    q(18+(sw>0?1:0),y-4,1,2,'#dfe6f0');q(17+sw,y-2,3,1,RED);q(17+sw,y-1,3,1,WHITE);
  }

  /* ---------- words and clicks ---------- */
  /* the question, the answer, what the cub says, and 1 if the cub laughs. "c:" = the cub starts */
  var JOKES=[
    ["What do you call a bear with no teeth?","A gummy bear!","Daaad!"],
    ["I'm reading a book about glue.","I can't put it down!","Oh no, not again!"],
    ["I used to hate moustaches.","But then it grew on me!","Okay, that was funny.",1],
    ["What do you call a bear in the rain?","A drizzly bear!","Dad. Please."],
    ["c:Dad, I'm hungry!","Hi Hungry, I'm Dad!","Every. Single. Time."],
    ["My grill jokes are rare.","But they are well done!","Hahaha! Okay, okay.",1],
    ["What do you call fake spaghetti?","An impasta!","I'm telling Mom."],
    ["How do bears stay cool in summer?","Bear conditioning!","I want a new dad."],
    ["Why do programmers hate nature?","It has too many bugs!","I get it! I get it!",1],
    ["Why don't eggs tell jokes?","They would crack up!","Dad, people can hear you."],
    ["I'm scared of elevators.","So I'm taking steps to avoid them!","Nooo!"],
    ["Whose cheese is this? Not yours?","Then it's nacho cheese!","Hahaha! One more!",1],
    ["I only know 25 letters.","I don't know Y!","Why, Dad? Why?"],
    ["Why did the scarecrow win a prize?","He was outstanding in his field!","I'm moving out."],
    ["Want to hear a pizza joke?","Never mind, it's too cheesy!","That's my favourite one!",1]
  ],nj=0,n=0;
  K.on(dad,function(){
    if(ride)getDown();var j=JOKES[nj++%JOKES.length],kid=j[0].indexOf('c:')===0;
    K.talk([[kid?cub:dad,j[0].replace('c:','')],[dad,j[1],function(){jokeAt=K.t+.5}],[cub,j[2],function(){if(j[3])gladAt=K.t;else groanAt=K.t}]],0);
  });
  function getDown(){ride=false;downAt=K.t;K.shift(cub,0)}
  K.on(cub,function(){
    if(ride){getDown();K.say(cub,"Again! Again!");return}
    ride=true;rideAt=K.t;K.busy=true;K.quiet();
    K.after(900,function(){K.busy=false;K.talk([[cub,"I'm taller than you now!"],[dad,"I can't see the burgers!"]],0,function(){if(ride)getDown()})});
  });
  K.on(grill,function(){
    if(ride)getDown();
    kind=n%3;n++;flipAt=K.t;hatOn=true;fireAt=K.t+.15;onGrill=1;
    if(kind<2){
      K.cancel(back);back=K.after(kind?4200:K.reduce?2500:1320,function(){onGrill=2;hatOn=false;if(!kind)K.burst(K.footX+GRILL+7,K.footY-27,10,{cols:FLAME,vx:30,vy:12,vr:18,g:70,life:.5})});
      K.show(1700,[[dad,kind?"I meant to do that.":"Nice flip!"]]);return;
    }
    K.cancel(back);hatOn=false;K.busy=true;
    K.after(500,function(){
      party=true;towerAt=K.t;onGrill=0;
      K.show(3300,[[cub,"Happy Father's Day!"],[dad,"Hi Happy, I'm Dad!",function(){jokeAt=K.t;eatAt=K.t+1.9}]],function(){
        K.busy=true;K.after(K.reduce?6500:8600,function(){party=false;K.busy=false;eatAt=-99;onGrill=2;gladAt=K.t});
      });
      if(!K.reduce)for(var i=0;i<6;i++)K.after(2700+i*420,function(){var X=K.footX-30+Math.random()*66;K.burst(X,K.footY-72-Math.random()*14,18,{cols:[GOLD,'#ff8f7a','#8fe0d2','#c9b2ff'],vx:60,vy:4,vr:30,g:45,life:1})});
    });
  });
  K.start();
}
