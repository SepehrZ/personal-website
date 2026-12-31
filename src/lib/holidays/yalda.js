/* Yalda, the longest night of the year: Grandma, Grandpa and the cat sit around a korsi, a low warm table with a big quilt.
   Press the pomegranate, the watermelon, the book and the window. When all four are done, the morning comes.
   The candles can be blown out, the cat runs around under the quilt, and the old rug on the floor can fly. */
import {kit} from './kit';
export function start(){
  var INK='#1a1020',WHITE='#fff6ea',SK='#ecb990',SK2='#cc9069',RED='#d3364a',RED2='#96203a',RED3='#ff7f93',GOLD='#f0bd5a',GOLD2='#b57f34',NAVY='#2a3566',NAVY2='#1d2448',TEAL='#2f8f8a',CREAM='#f1dfbf',
      W1='#7d4c30',W2='#5a3424',W3='#3e241c',GREEN='#4e9a4a',GREEN2='#2c6636';
  var GM=-15,GP=29,TOP=-18,POM=-33,BOOK=-14,MEL=6,WX=20,WY=-47,LAMP=-62;                           /* all from the foot: Grandma, Grandpa, the table top, the things on it, the cat, the window, the candles */
  var STEP=9,SPOTS=[-16,6,-38],spot=0,catX=SPOTS[0];                                            /* the three places where the cat comes out */
  var K=kit({
    cls:'yalda',color:'#ff8a9c',foot:[45,60],flat:-79,head:2,strip:[11,16],
    ground:function(x,K){return Math.round(K.footY+K.drop(x))},
    drop:stairs,deep:function(x,K){return K.small?5:7},
    boxes:function(K){return[[K.footX-1,K.footY-90,K.footX+41,K.footY],[K.footX-30,K.footY-59,K.footX+42,K.footY],[K.footX-76,K.footY-40,K.footX+42,K.footY+4]]},
    keep:function(K){var f=K.footX,y=K.footY;return[[f+GM-11,y-55,f+GM+11,y-32],[f+GP-9,y-40,f+GP+10,y-18],[f+catX-9,y-13,f+catX+9,y+3]].concat(sunAt>0&&K.t-sunAt<LEN||K.speaker===win?[[f+WX-14,y-84,f+WX+14,y-50]]:[])},
    air:{many:.6,speed:-3,sway:5,draw:function(x,y,big,turn){K.px(x,y,1,1,big?'#a87a44':'#6b4a3a');if(big&&turn)K.px(x+1,y,1,1,'#6b4a3a')}},
    still:room,
    place:function(K){
      var f=K.footX,y=K.footY;
      K.area(win,f+WX-18,y-90,36,44);K.area(gma,f+GM-12,y-56,24,24);K.area(gpa,f+GP-11,y-41,24,43);
      K.area(pom,f+POM-8,y+TOP-13,15,14);K.area(book,f+BOOK-9,y+TOP-10,18,11);K.area(mel,f+MEL-10,y+TOP-14,21,15);K.area(cat,f+catX-10,y-14,21,18);
      K.area(wax,f+LAMP-13,y-37,26,38);
      var W=wallAt();lampB.hidden=!W.lamp;if(W.lamp)K.area(lampB,W.lamp[0]-9,W.lamp[1]-38,19,40);
      var m=mat(K);fly.hidden=!m;if(m){K.area(fly,m.x-18,m.y-4,36,12);fly.over=Math.round(m.up*.72);fly.bub.style.maxWidth='170px'}
    },
    draw:scene,reset:function(){},
    top:{word:'Yalda!',label:'A small pomegranate on the name. Press it',draw:small}
  });
  if(!K)return;
  var win=K.button('window','A window with the night outside. Press to see if the morning comes',{head:18,side:[-2,12],rside:[37,12],hop:0}),
      gma=K.button('grandma','Grandma with a flower scarf. Press to talk to her',{head:12,side:[-2,6],rside:[26,6],hop:2}),
      gpa=K.button('grandpa','Grandpa, asleep. Press to wake him up',{head:10,side:[-2,2],rside:[25,2],hop:2}),
      pom=K.button('pomegranate','A pomegranate. Press to open it'),mel=K.button('watermelon','A watermelon. Press to cut it'),
      book=K.button('book','A book of poems by Hafez, in the English of Gertrude Bell. Make a wish and press, and Grandma reads'),
      cat=K.button('cat','A white cat under the quilt. Press to talk to him',{head:10,side:[-2,2],rside:[22,2],hop:2}),
      wax=K.button('candles','Three candles. Press to blow one out'),
      lampB=K.button('lamp','An old oil lamp with a mirror. Press to turn the flame up or down'),
      fly=K.button('rug','A small old rug on the floor. Press to wake it up',{head:18,side:[-4,-6],rside:[40,-6],hop:0});

  /* ---------- the floor: a wooden stage with a rug, a few steps down, and one long carpet over the whole page ---------- */
  function stairs(K){
    var y=K.footY,all=Math.max(1,K.H-K.lowH-y),n=Math.max(1,Math.round(all/6)),sh=all/n,a=K.footX-79,sw=STEP,need=Math.min(all,K.under+5-y);
    if(need>0){var m=Math.ceil(need/sh);sw=K.clamp(Math.floor((a-K.ctaRight-2)/m),1,STEP)}                                    /* the steps get steeper when the button is near */
    K.flatX=a;K.stepW=sw;K.stepH=sh;K.steps=n;
    return function(x){return x>=a?0:Math.round(Math.min(n,Math.ceil((a-x)/sw))*sh)};
  }
  function rug(x,d,h){                                                                                                         /* one dot of a carpet seen from the front: x along, d down, h how high it is */
    var m=((x%26)+26)%26-13,f=Math.min(d,h-1-d),c=Math.abs(m)*.55+Math.abs(d-(h-1)/2);
    if(d===0)return'#ff9a9a';if(f===0)return NAVY2;if(f===1)return(x&3)===0?RED:GOLD;if(f===2&&h>11)return NAVY;
    if(c<1.1)return CREAM;if(c<2.4)return NAVY;if(c<3.5)return GOLD;if(c<4.6)return RED2;
    m=Math.abs(m);if(m===13)return GOLD;if(m===12&&Math.abs(d-(h-1)/2)<1.6)return CREAM;if(m===12||m===11&&Math.abs(d-(h-1)/2)<1)return GOLD2;
    return RED;
  }
  function room(q,s,K){
    var x,y,a=K.flatX,fy=K.footY,low=K.H-K.lowH,h=K.small?8:11,g,d;
    /* the wood of the stage and of the steps */
    for(x=a-K.stepW*K.steps-1;x<K.W;x++){
      g=fy+K.drop(x);if(g>=low)continue;var inside=x>=a;
      for(y=g;y<low;y++){
        d=y-g;var c;
        if(inside){
          var p=((x-a)%22+22)%22,t=fy+h+4,b=low-3;
          c=p<2?W2:y<t+1||y>=b?W1:W2;
          if(p>4&&p<20&&y>t+2&&y<b-1){var r=Math.abs(p-12),top=t+3+Math.max(0,r-3);c=y<top?W2:y===top?GOLD2:W3;if(y>top+2&&(r+y)%5===0)c='#50301f'}   /* small arches cut in the wood */
          if(p===2)c='#93603c';
        }else c=d===0?'#a86f45':d<2?W1:d<K.stepH+1?W2:W3;
        q(x,y,1,1,c);
      }
      if(!inside&&(g!==fy+K.drop(x-1)))q(x,g,1,low-g,INK);
    }
    q(a-1,fy,1,low-fy,INK);
    /* the rug on the stage: it hangs a little over the edge, with a fringe */
    for(x=a;x<K.W;x++){for(d=0;d<h;d++)q(x,fy+d,1,1,rug(x-a+5,d,h));q(x,fy+h,1,1,INK);if((x-a)%3!==2&&fy+h+3<low){q(x,fy+h,1,2,(x-a)%3?CREAM:'#cdb58f');q(x,fy+h+2,1,1,INK)}}
    /* a red runner on the steps */
    for(x=a-K.stepW*K.steps;x<a;x++){g=fy+K.drop(x);if(g<low){q(x,g,1,2,RED);q(x,g,1,1,'#ff9a9a');q(x,g+2,1,1,GOLD);q(x,g+3,1,1,RED2)}}
    /* the long carpet, from one side of the page to the other */
    for(x=0;x<K.W;x++){for(d=0;d<K.lowH;d++)q(x,low+d,1,1,rug(x-a+500*26,d,K.lowH));q(x,low-1,1,1,INK)}
    stand(q,K.footX+LAMP,fy);
  }
  /* a brass stand for three candles */
  function stand(q,x,y){
    [[7,2],[5,1],[2,1]].forEach(function(r,i){q(x-r[0]-1,y-2-i*1.4,r[0]*2+3,2,INK)});q(x-7,y-1,15,2,GOLD2);q(x-6,y-2,13,1,GOLD);q(x-3,y-3,7,1,GOLD2);
    q(x-2,y-20,5,17,INK);q(x-1,y-20,3,17,GOLD2);q(x-1,y-20,1,17,GOLD);[[-7,3],[-13,2]].forEach(function(r){q(x-r[1]-1,y+r[0]-1,r[1]*2+3,4,INK);q(x-r[1],y+r[0],r[1]*2+1,2,GOLD);q(x,y+r[0]+1,r[1],1,GOLD2)});
    /* two arms that bend up */
    [-1,1].forEach(function(d){[[2,-16],[3,-15],[4,-15],[5,-14],[6,-14],[7,-15],[8,-16],[9,-17],[9,-18]].forEach(function(p){q(x+d*p[0]-1,y+p[1]-1,3,3,INK)});[[2,-16],[3,-15],[4,-15],[5,-14],[6,-14],[7,-15],[8,-16],[9,-17],[9,-18]].forEach(function(p){q(x+d*p[0],y+p[1],1,1,d<0?GOLD:GOLD2)})});
    [[-9,-19],[0,-21],[9,-19]].forEach(function(c){q(x+c[0]-3,y+c[1]-1,7,3,INK);q(x+c[0]-2,y+c[1],5,1,GOLD);q(x+c[0]-2,y+c[1]-9,5,9,INK);q(x+c[0]-1,y+c[1]-8,3,8,WHITE);q(x+c[0]+1,y+c[1]-8,1,8,'#d9c2b8');q(x+c[0]-1,y+c[1]-5,1,2,'#ffffff')});
  }
  var OFF=[-99,-99,-99],blown=0,darkAt=-99,DARK=6.2;
  /* the candles that are out light again after a while, one after the other */
  function lit(i,t){if(OFF[i]<0)return 1;var back=darkAt>0?darkAt+DARK+i*.35:OFF[i]+14;if(t>back+.4){OFF[i]=-99;blown=OFF.filter(function(v){return v>0}).length;if(!blown)darkAt=-99;return 1}return t>back?(t-back)/.4:0}
  function gloom(t){var k=t-darkAt;return darkAt<0||k<0||k>DARK+1.2?0:K.ease(k/.35)*(1-K.ease((k-DARK)/1.1))}
  function flames(x,y,t){
    [[-9,-28],[0,-30],[9,-28]].forEach(function(c,i){
      var on=lit(i,t),X=x+c[0],Y=y+c[1],j,u;
      if(on<.5){                                                                                                                 /* out: a small red dot, and smoke */
        K.px(X,Y,1,1,INK);u=t-OFF[i];if(u<1.2)K.px(X,Y-1,1,1,'#ff6a3c');
        if(!K.reduce&&u<4)for(j=0;j<4;j++){var g=(u*.45+j/4)%1;K.ctx.globalAlpha=(1-g)*.55*(1-u/4);K.px(X+Math.round(Math.sin(u*2.4+j*1.7+g*4)*(1+g*2)),Y-2-g*13,g>.5?2:1,1,'#b9b2c8')}K.ctx.globalAlpha=1;return;
      }
      var f=K.reduce?0:Math.sin(t*9+i*2)*.5+Math.sin(t*5.3+i),k=K.reduce?1:.85+.15*Math.sin(t*6+i*3),v,w;
      [[7,.05],[5,.08],[3,.13]].forEach(function(r){K.ctx.globalAlpha=r[1]*k;for(v=-r[0];v<=r[0];v++){w=Math.round(Math.sqrt(r[0]*r[0]+.5-v*v));K.px(X-w,Y-2+v,w*2+1,1,'#ffc46a')}});K.ctx.globalAlpha=1;
      K.px(X,Y,1,1,INK);K.px(X-1,Y-3,3,3,'#ff9a3c');K.px(X,Y-4,1,4,'#ffd76a');K.px(X+Math.round(f*.7),Y-5,1,1,'#ff9a3c');K.px(X,Y-2,1,2,WHITE);
    });
  }

  /* ---------- the old rug on the floor. It lies flat on the big carpet. Awake, it flies a little, but never over the text ---------- */
  var flyAt=-99,FLY=11;
  function mat(K){
    var hl=K.hero.querySelector('.hl'),l=hl&&hl.offsetWidth?(hl.offsetLeft+hl.offsetWidth)/K.S+4:4,r=K.footX-79-K.stepW*K.steps-3;
    return r-l<50?null:{x:Math.round(Math.min(r-20,(l+r)/2)),y:Math.round(K.H-K.lowH)+3,l:l+21,r:r-20,up:Math.min(22,K.H-K.lowH-K.under-16)};
  }
  function carpet(t){
    var m=mat(K);if(!m)return;var k=t-flyAt,i,x,y,w,on=k>=0&&k<FLY&&!K.reduce;
    var up=!on?0:K.ease((k-.2)/1.3)*(1-K.ease((k-FLY+1.6)/1.4));
    /* it is always open and flat, never rolled and never folded. On the floor you see it from above a little: the front is wider */
    var A=Math.max(0,Math.min(24,m.r-m.x,m.x-m.l)),u=Math.max(0,k-3.3)*1.15,go=!on?0:K.ease((k-3.3)/.8)*(1-K.ease((k-FLY+2)/1)),cx=Math.round(m.x+Math.sin(u)*A*go),cy=m.y+4*(1-up)-up*(m.up*.72+Math.sin(u*2)*m.up*.18),tilt=Math.cos(u)*go*.12;
    var side=function(w){return Math.round(15+(w-3)*.7)},wave=function(i){return Math.round(cy+i*tilt+Math.sin(i*.2-t*4.5)*1.1*up)};
    K.ctx.globalAlpha=.28*up;K.px(cx-13,m.y+4,27,2,'#120812');K.ctx.globalAlpha=1;
    for(w=-1;w<8;w++){var h=side(w<0?0:w>6?6:w)+(w<0||w>6?0:1);for(i=-h;i<=h;i++)K.px(cx+i,wave(i)-5+w,1,1,INK)}
    for(w=0;w<7;w++){h=side(w);for(i=-h;i<=h;i++){
      var e=h-Math.abs(i),q=Math.round(i*15/h),n=((q+44)%8)-4,d=Math.abs(n)+Math.abs(w-3),col=w===0?'#8fd8d2':w===6?'#1f5f66':w===1||w===5||e===1?GOLD:e===0?'#1f5f66':e<4?'#a8323c':d<1?CREAM:d<2?'#5670c8':TEAL;
      K.px(cx+i,wave(i)-5+w,1,1,col)}}
    [-1,1].forEach(function(d){for(w=0;w<7;w+=2){h=side(w)+1;K.px(d<0?cx-h-1:cx+h,wave(d*h)-5+w,2,1,CREAM)}});
    if(up>.4&&!K.reduce)for(i=0;i<4;i++){var z=(t*.9+i/4)%1;K.ctx.globalAlpha=(1-z)*.8;K.px(cx-Math.sign(Math.cos(u))*(9+z*10)+K.noise(i*3)*5,cy+3+z*6,1,1,i%2?GOLD:WHITE)}K.ctx.globalAlpha=1;
  }

  /* ---------- the window: night, a mountain, the moon, and a sun who is always too early ---------- */
  var sunAt=-99,dawnAt=-99,LEN=5.2,DAWN=17;
  function view(t){
    var x0=K.footX+WX,y0=K.footY+WY,c=K.ctx,T=t-sunAt,D=t-dawnAt,x,y,w,i,arch=function(y){return y<14?Math.round(Math.sqrt(Math.max(0,1-Math.pow((14-y)/14,2)))*14):14},H=38,sun=0,push=0,day=0,open=0;
    if(D>=0&&D<DAWN){open=K.ease(D/1.1)*(1-K.ease((D-DAWN+1.4)/1.2));day=K.ease(D/2.4)*(1-K.ease((D-DAWN+2.2)/2.2));sun=K.ease(D/3)*(1-K.ease((D-DAWN+2.6)/2.4))}
    else if(T>=0&&T<LEN){open=K.ease(T/.6)*(1-K.ease((T-LEN+.8)/.7));sun=K.ease((T-.5)/1.2)*.52;push=K.ease((T-2.7)/.7)*(1-K.ease((T-4)/1.1));if(T>3.05)sun*=1-K.ease((T-3.05)/.5);}
    /* the old frame: dark carved wood, with a crown on the arch */
    for(y=-5;y<H+2;y++){
      w=y<14?Math.round(Math.sqrt(Math.max(0,19.4*19.4-(14-y)*(14-y)))):19;K.px(x0-w-1,y0-H+y,w*2+3,1,INK);K.px(x0-w,y0-H+y,w*2+1,1,W2);if(y>-5){K.px(x0-w,y0-H+y,1,1,'#c08a5a');K.px(x0-w+1,y0-H+y,1,1,W1);K.px(x0+w-1,y0-H+y,2,1,W3)}else K.px(x0-w,y0-H+y,w*2+1,1,'#c08a5a');
      if(y>=14&&y%6<3){K.px(x0-17,y0-H+y,1,1,'#c08a5a');K.px(x0+17,y0-H+y,1,1,W1)}                                             /* carved posts */
    }
    for(i=0;i<9;i++){var ca=Math.PI*(i+.5)/9;K.px(x0+Math.cos(ca)*17-.5,y0-H+14-Math.sin(ca)*17-.5,2,1,GOLD2);K.px(x0+Math.cos(ca)*17-.5,y0-H+14-Math.sin(ca)*17-.5,1,1,GOLD)}
    c.save();c.beginPath();for(y=0;y<H;y++){w=arch(y+1);c.rect(Math.round(x0-w),Math.round(y0-H+y),w*2+1,1)}c.clip();
    var mix=function(a,b,k){return'rgb('+[0,1,2].map(function(i){return Math.round(a[i]+(b[i]-a[i])*k)}).join()+')'},N=[[17,20,48],[24,28,64],[34,37,82],[48,46,98]],M=[[92,120,190],[170,130,180],[244,150,120],[255,196,110]];
    for(i=0;i<4;i++)K.px(x0-15,y0-H+i*8,31,i===3?16:8,mix(N[i],M[i],day));
    c.globalAlpha=1-day;[[-9,6],[-3,11],[4,4],[9,10],[-10,18],[-4,20],[0,16],[-7,24],[2,24],[11,26]].forEach(function(s,n){if(K.reduce||(t*.7+n*.37)%1>.15)K.px(x0+s[0],y0-H+s[1],1,1,n%3?'#b9c0ea':WHITE)});c.globalAlpha=1;
    /* the sun comes from behind the mountain */
    if(sun>.01){
      var sy=y0-3-sun*14.5,sx=x0-3,sq=1-.35*(T>2.95&&T<3.5?Math.sin((T-2.95)/.55*Math.PI):0);
      if(D>=0&&D<DAWN)for(i=0;i<8;i++){var a=i*.785+t*.5;K.px(sx+Math.cos(a)*8.6-.5,sy+Math.sin(a)*8.6*sq-.5,2,2,'#ffb53c')}
      for(y=-5;y<=5;y++){w=Math.round(Math.sqrt(30-y*y));K.px(sx-w,sy+y*sq,w*2+1,1,y<-2?'#ffe487':y>3?'#ffb53c':'#ffd257')}
      sx=Math.round(sx);sy=Math.round(sy);if(D>=0&&D<DAWN||T<2.7){K.px(sx-3,sy-1,1,2,INK);K.px(sx+3,sy-1,1,2,INK);K.px(sx-2,sy+2,1,1,INK);K.px(sx+2,sy+2,1,1,INK);K.px(sx-1,sy+3,3,1,INK)}else{K.px(sx-4,sy-1,2,1,INK);K.px(sx+3,sy-1,2,1,INK);K.px(sx-1,sy+2,3,2,INK)}
    }
    /* the moon. It comes down and pushes the sun back */
    if(day<.98){
      var mx=x0+6-push*9,my=y0-H+20+push*7-(D>=0&&D<DAWN?day*26:0);
      for(y=-5;y<=5;y++){w=Math.round(Math.sqrt(30-y*y));K.px(mx-w,my+y,w*2+1,1,'#fbeecb');K.px(mx+w-1,my+y,2,1,'#d8c59c')}
      mx=Math.round(mx);my=Math.round(my);if(push>.05){K.px(mx-3,my-2,2,1,INK);K.px(mx+2,my-2,2,1,INK);K.px(mx-2,my,1,1,INK);K.px(mx+2,my,1,1,INK);K.px(mx-1,my+2,3,1,INK)}else{K.px(mx-3,my,2,1,'#8b7a5a');K.px(mx+2,my,2,1,'#8b7a5a');K.px(mx-1,my+2,2,1,'#8b7a5a')}
    }
    /* low hills with some snow on them */
    for(x=-15;x<=15;x++){var m=Math.round(6.4+2.4*Math.cos((x+5)*.24)+.8*Math.cos(x*.6));K.px(x0+x,y0-m,1,m,mix([36,42,86],[150,122,170],day));K.px(x0+x,y0-m,1,x%4===0?2:1,mix([150,162,214],[255,236,226],day))}
    /* snow */
    if(!K.reduce)for(i=0;i<7;i++){var u=(t*(.09+K.noise(i)*.07)+K.noise(i*3.1))%1;K.px(x0-14+K.noise(i*7.7)*28+Math.sin(t+i)*1.4,y0-H+u*H,1,1,i%3?'#cfd6f5':WHITE)}
    c.restore();
    glass(x0,y0,H,arch,open,day);
    /* the sill, and one pot of geraniums */
    K.px(x0-20,y0+2,41,5,INK);K.px(x0-19,y0+2,39,1,'#b98258');K.px(x0-19,y0+3,39,1,W1);K.px(x0-19,y0+4,39,2,W2);
    pot(x0+14,y0+1,t);
    /* when the doors are open at night, some snow comes in */
    if(open>.3&&day<.6&&!K.reduce)for(i=0;i<9;i++){var z=(t*.42+K.noise(i*4.3))%1;c.globalAlpha=(1-z)*open*.9;K.px(x0-8-z*30-K.noise(i)*6,y0-26+K.noise(i*2.7)*20+z*22+Math.sin(z*9+i)*2,1,1,WHITE)}c.globalAlpha=1;
    dayNow=day;
  }

  /* the coloured glass: a fan on top, and two doors with three panes each. open 0 .. 1 */
  var dayNow=0,FAN=['#e8483c','#f7a13c','#ffd95c','#8fd6ee','#4f8fe0','#4fb06a','#f07a3c'],LEAF=[['#5b9be8','#e8483c','#4fb06a'],['#f7b13c','#e86a9a','#38b0a8']];
  function glass(x0,y0,H,arch,open,day){
    var c=K.ctx,x,y,s,k,w,top=y0-H,base=.74+day*.1,line='#4a2c1c';
    /* the fan */
    for(y=0;y<14;y++){w=arch(y+1);for(x=-w;x<=w;x++){
      var d=Math.sqrt(x*x+(14-y)*(14-y)),a=Math.atan2(14-y,x)/Math.PI*7,n=K.clamp(Math.floor(a),0,6),f=a-n,col=d<4.6?'#ffd95c':FAN[n],edge=d>=4.6&&d<5.6||d>5.6&&(Math.min(f,1-f)*d*.45<.42)&&a>.3&&a<6.7;
      if(edge){K.px(x0+x,top+y,1,1,line);continue}
      c.globalAlpha=Math.min(1,base+.1);K.px(x0+x,top+y,1,1,col);if(d>5.6&&d<8.4&&f>.3&&f<.7){c.globalAlpha=.3;K.px(x0+x,top+y,1,1,WHITE)}
    }}c.globalAlpha=1;
    K.px(x0-15,top+14,31,1,line);K.px(x0-15,top+13,31,1,W1);
    /* two doors. Their hinges are outside, so they get narrow when they open */
    var W=Math.max(3,Math.round(15*(1-open*.8)));
    for(s=0;s<2;s++)for(k=0;k<W;k++){
      var u=Math.floor(k/W*13.99),X=s?x0+15-k:x0-15+k;                                               /* u: 0 at the hinge, 13 in the middle */
      for(y=15;y<H;y++){
        var r=(y-15)%8,p=Math.min(2,Math.floor((y-15)/8)),wood=u<1||u>12||r===7||y===15||y===H-1||W<6&&k===W-1,col2=LEAF[s][p];
        if(wood){K.px(X,top+y,1,1,open>.2?(k%2?W1:'#93603c'):u>12?'#8a5636':W2);continue}
        var m=Math.abs(u-6.5)+Math.abs(r-3)*1.35;
        c.globalAlpha=base+open*.2;K.px(X,top+y,1,1,col2);
        if(m<2.2){c.globalAlpha=.55;K.px(X,top+y,1,1,['#fff1c4','#ffd9a0','#fff1c4'][p])}else if(Math.abs(m-4.2)<.6){c.globalAlpha=.34;K.px(X,top+y,1,1,line)}
        if(u===2&&r<3){c.globalAlpha=.4;K.px(X,top+y,1,1,WHITE)}
        c.globalAlpha=1;
      }
    }
    if(open<.3){K.px(x0,top+15,1,H-15,INK);K.px(x0-2,top+27,1,2,GOLD);K.px(x0+2,top+27,1,2,GOLD)}
  }
  /* a pot of geraniums, like on every grandma's window */
  function pot(x,y,t){
    var a=['#3fb0b8','#2a7f88','#8fe0dc'],v,w=K.reduce?0:Math.round(Math.sin(t*1.1)*.5);
    [[-4,-8],[-1,-10],[2,-9],[4,-7],[0,-7],[-2,-6],[3,-6]].forEach(function(l,i){K.px(x+l[0]-1+(l[1]<-7?w:0),y+l[1]-1,4,4,INK)});
    for(v=0;v<6;v++){var h=[4,4,3,3,3,2][v];K.px(x-h-1,y-5+v,h*2+3,1,INK);K.px(x-h,y-5+v,h*2+1,1,v<1?a[2]:a[0]);K.px(x+h-1,y-5+v,2,1,a[1])}K.px(x-2,y-3,1,2,a[2]);
    [[-4,-8],[-1,-10],[2,-9],[4,-7],[0,-7],[-2,-6],[3,-6]].forEach(function(l,i){var o=l[1]<-7?w:0;K.px(x+l[0]+o,y+l[1],2,2,i%2?GREEN2:GREEN);if(i<4){var f=['#e8323f','#ff8a8a'];K.px(x+l[0]+o,y+l[1]-1,2,2,f[0]);K.px(x+l[0]+o,y+l[1]-1,1,1,f[1])}});
  }

  /* ---------- the wall: an oil lamp with a mirror ---------- */
  var wick=1,wickTo=1,walls={};
  /* is this place free of the name, the text and the button? In dots */
  function free(x0,y0,x1,y1){
    var h=K.hero,S=K.S,big=h.querySelector('.big'),g=h.querySelector('.goal'),c=h.querySelector('.cta'),half=parseFloat(getComputedStyle(big).fontSize)*2.4,mid=h.clientWidth/2;
    return[[mid-half,big.offsetTop,mid+half,big.offsetTop+big.offsetHeight],[g.offsetLeft,g.offsetTop-42,g.offsetLeft+g.offsetWidth,g.offsetTop+g.offsetHeight],[c.offsetLeft,c.offsetTop,c.offsetLeft+c.offsetWidth,c.offsetTop+c.offsetHeight]].every(function(b){return x1*S<b[0]-6||x0*S>b[2]+6||y1*S<b[1]-4||y0*S>b[3]+4})&&y0*S>76;
  }
  function wallAt(){
    var f=K.footX,y=K.footY,key=[K.W,K.H,f,y,K.S].join();
    if(walls.key!==key){walls={key:key};[[-38,-44,0],[-38,-42,0],[-38,-36,1],[-38,-33,1]].forEach(function(q){if(!walls.lamp&&free(f+q[0]-9,y+q[1]-(q[2]?33:37),f+q[0]+9,y+q[1]+2))walls.lamp=[f+q[0],y+q[1],q[2]]})}
    return walls;
  }
  function oval(x,y,w,h,c){for(var v=-h;v<=h;v++){var k=Math.round(w*Math.sqrt(Math.max(0,1-v*v/(h+.4)/(h+.4))));K.px(x-k,y+v,k*2+1,1,c)}}
  function oilLamp(t){
    var p=wallAt().lamp;if(!p)return;var x=p[0],y=p[1],c=K.ctx,dk=gloom(t),k=wick*(1-dk*.8),fl=K.reduce?1:.94+.06*Math.sin(t*7.3)*Math.sin(t*3.1),v,w,h;     /* x: the middle, y: under the shelf */
    /* warm light on the wall */
    [[22,.03],[17,.045],[12,.06]].forEach(function(r){c.globalAlpha=r[1]*k*fl;oval(x,y-20,r[0],r[0],'#ffb45a')});c.globalAlpha=1;
    /* the mirror: smooth glass, a simple golden frame with a small crown */
    if(!p[2]){K.px(x-3,y-37,7,4,INK);K.px(x-1,y-38,3,1,INK);K.px(x-2,y-36,5,2,GOLD);K.px(x,y-37,1,1,'#ffe39a');K.px(x+2,y-36,1,2,GOLD2)}                            /* in a low room there is no crown */
    oval(x,y-23,9,12,INK);oval(x,y-23,8,11,GOLD);c.save();c.beginPath();c.rect(x+2,y-36,8,26);c.rect(x-9,y-16,18,8);c.clip();oval(x,y-23,8,11,GOLD2);c.restore();[[-6,-29],[-7,-27],[-8,-25],[-8,-23]].forEach(function(d){K.px(x+d[0],y+d[1],1,2,'#ffe39a')});oval(x,y-23,6,9,INK);oval(x,y-23,5,8,'#2f4468');
    for(v=0;v<6;v++){if(v<5)K.px(x-4+v,y-25-v,1,2,'#7d9cc4');if(v<3)K.px(x-4+v,y-22-v,1,1,'#4d6b96')}
    c.globalAlpha=.22*k*fl;oval(x+4,y-21,1,3,'#ffcf7a');c.globalAlpha=.85*k;K.px(x+4,y-22,1,3,'#ffcf7a');c.globalAlpha=1;                     /* the flame a second time, in the mirror */
    /* the little wooden shelf */
    K.px(x-8,y-3,17,3,INK);K.px(x-7,y-3,15,1,'#c08a5a');K.px(x-7,y-2,15,1,W1);if(!p[2]){K.px(x-5,y,11,2,INK);K.px(x-4,y,9,1,W2)}
    /* the lamp: a brass foot, a ruby bowl, a brass burner with its wheel */
    K.px(x-4,y-5,9,2,INK);K.px(x-3,y-4,7,1,GOLD);K.px(x-2,y-5,5,1,GOLD2);
    [3,4,4,3].forEach(function(q,n){K.px(x-q-1,y-9+n,q*2+3,1,INK)});K.px(x-3,y-10,7,1,INK);
    [3,4,4,3].forEach(function(q,n){K.px(x-q,y-9+n,q*2+1,1,RED);K.px(x+q-1,y-9+n,2,1,RED2)});K.px(x-3,y-8,2,1,'#ffb0b8');
    K.px(x-3,y-12,7,2,INK);K.px(x-2,y-12,5,1,GOLD);K.px(x-2,y-11,5,1,GOLD2);K.px(x+4,y-12,2,2,INK);K.px(x+4,y-12,1,1,GOLD);
    /* the glass chimney: round at the bottom, narrow on top */
    var G=[1,1,1,1,1,2,3,3,3,3,2];
    G.forEach(function(q,n){K.px(x-q-1,y-23+n,q*2+3,1,INK)});K.px(x-2,y-24,5,1,INK);
    G.forEach(function(q,n){K.px(x-q,y-23+n,q*2+1,1,n>4?'#6b3f22':'#8ea2bb');if(n>4){c.globalAlpha=.55*k;K.px(x-q,y-23+n,q*2+1,1,'#e8913c');c.globalAlpha=1}K.px(x-q,y-23+n,1,1,'#e8f3ff')});K.px(x-1,y-23,3,1,'#e8f3ff');
    /* the flame */
    h=Math.max(2,Math.round(6*Math.min(1.2,k)*fl));K.px(x-1,y-13-Math.round(h*.55)+1,3,Math.round(h*.55),'#ffc23c');K.px(x,y-12-h,1,h,'#ffe9a0');K.px(x,y-14,1,2,WHITE);
  }
  /* in the morning the sun shines through the coloured glass, and the colours fall into the room */
  function beams(){
    if(dayNow<.05)return;var x0=K.footX+WX,y0=K.footY+WY,c=K.ctx,y,i,k,cols=['#5b9be8','#e8483c','#4fb06a','#f7b13c','#e86a9a','#38b0a8'];
    for(y=y0+7;y<K.footY+7;y++){k=(y-y0)/(-WY);for(i=0;i<6;i++){c.globalAlpha=.3*dayNow*(1-.35*k);K.px(x0-15+i*5-k*30,y,5,1,cols[i])}}c.globalAlpha=1;
  }

  /* ---------- the korsi: a low table under a big quilt. Drawn once ---------- */
  var quilt=null;
  function korsi(){
    if(!quilt){
      quilt=document.createElement('canvas');quilt.width=80;quilt.height=26;var g=quilt.getContext('2d'),q=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)},cols=[RED,TEAL,GOLD,'#7a4a9a',CREAM,'#e0703a',NAVY],x,y;
      for(y=0;y<21;y++){
        var e=Math.round(Math.pow(y/20,1.6)*7),l=8-e,r=71+e;
        for(x=l;x<=r;x++){
          var u=(x-40)/(1+e*.018)+40,cx=Math.floor((u+2)/9),cy=Math.floor((y-3)/8),i=((cx*3+cy*2)%7+7)%7,a=((u+2)%9+9)%9,b=((y-3)%8+8)%8,c=cols[i];
          if(y<3)c=y<1?'#ffb0a8':RED;else if(a<1||b<1)c=INK;else{var m=Math.abs(a-4.5)+Math.abs(b-4);if(m<1.4)c=i===4?RED:CREAM;else if(m<2.6&&(cx+cy)%2)c=i===2?RED2:i===4?NAVY:GOLD}
          if(y>17+Math.abs(Math.sin((x+3)*.35))*2)continue;
          q(x,y,1,1,c);
        }
        q(l-1,y,1,1,INK);q(r+1,y,1,1,INK);
      }
      for(x=1;x<79;x++){y=Math.min(20,Math.ceil(17+Math.abs(Math.sin((x+3)*.35))*2+.01));if(x>1&&x<78){q(x,y,1,2,GOLD);q(x,y+2,1,1,INK)}}
      q(7,-1,66,1,INK);
    }
    K.ctx.globalAlpha=.3;K.px(K.footX-54,K.footY+2,81,2,'#120812');K.ctx.globalAlpha=1;
    K.ctx.drawImage(quilt,K.footX-53,K.footY+TOP);K.px(K.footX-46,K.footY+TOP-1,66,1,INK);
  }

  /* ---------- Grandma. o: look, open, shut, glad, hop, s, arm ---------- */
  var G=K.puppet(60,58,[SK,SK2,WHITE,'#d8cbe0','#8a4a8e','#643068','#b06ab2','#c9c3cf','#efa08c',RED3,TEAL],INK),P=K.puppet(56,56,[SK,SK2,WHITE,'#d5d0dc','#3f7a58','#2b563f','#5c9b74','#c8a878','#a58453','#efa08c',RED,RED2,GOLD,NAVY,'#5a4a78','#7a68a0'],INK),C=K.puppet(48,36,[WHITE,'#dcd2e2','#f3aebb','#f6ece6'],INK);
  function grandma(x,o){
    var t=K.t,b=K.reduce?0:Math.sin(t*1.7)*.5,B=G.blob,L=G.line,cx=30,F=54,y=F-29+b,l=o.look||0,a=o.arm||0,S;G.begin();G.stretch(cx,F,o.s||1);
    /* body: a big soft cardigan */
    B(cx,F-7+b,14.6,13,'#643068');B(cx-1,F-7.4+b,13.4,12.4,'#8a4a8e');G.shape([cx-4,F-18+b,cx+4,F-18+b,cx+2.4,F,cx-2.4,F],WHITE);L([cx-6,F-14+b,cx-7,F-4],1.6,'#b06ab2');
    /* arms: on the table, one goes up when she talks */
    L([cx-11,F-14+b,cx-15.6,F-6,cx-10,F-2.6],5.4,'#8a4a8e');B(cx-8.6,F-2.4,3,2.4,SK);
    L([cx+11,F-14+b,cx+16-a,F-7-a*7,cx+10+a*8,F-2.6-a*17],5.4,'#643068');B(cx+8.8+a*10,F-2.4-a*19.6,2.9,2.6,SK2);if(a>.5)L([cx+9.6+a*10,F-3-a*20,cx+11+a*10,F-6-a*20.6],1.6,SK2);
    /* the scarf: white with flowers, tied under the chin */
    B(cx,y-.6,12,12,'#d8cbe0');B(cx-.8,y-1,11.2,11.4,WHITE);L([cx-1.6,y+10.4,cx-6,y+15],3.4,WHITE);L([cx+1.6,y+10.4,cx+5.6,y+15.4],3.4,'#d8cbe0');B(cx,y+10.8,2.4,1.8,WHITE);
    /* the face */
    B(cx+l*.6,y+1.4,8.4,8.2,SK2);B(cx-.5+l*.6,y+1.2,7.8,7.8,SK);G.shape([cx-7.6,y-1.6,cx-6,y-6,cx,y-7.4,cx+6,y-6,cx+7.6,y-1.6,cx+3,y-4,cx,y-4.6,cx-3,y-4],'#c9c3cf');
    S=[[-9,-9,2,2,RED3],[-8,-10,1,1,RED3],[6,-9,2,2,RED3],[-1,-12,2,2,RED3],[-11,-2,2,2,TEAL],[9,-1,2,2,TEAL],[-5,-11,1,1,TEAL],[4,-11,1,1,TEAL],[-9,6,2,2,RED3],[8,6,2,2,RED3]];
    var e=Math.round(l*1.2);
    [-7,1].forEach(function(g){S.push([g+e,-2,6,1,INK],[g+e,3,6,1,INK],[g-1+e,-1,1,4,INK],[g+6+e,-1,1,4,INK]);if(o.glad)S.push([g+1+e,1,1,1,INK],[g+2+e,0,2,1,INK],[g+4+e,1,1,1,INK]);else if(o.shut)S.push([g+1+e,1,4,1,INK]);else S.push([g+e,-1,6,4,'#fffdf8'],[g+2+e+(l>.4?1:l<-.4?-1:0),o.read?1:0,2,o.read?2:3,INK],[g+2+e+(l>.4?1:l<-.4?-1:0),o.read?1:0,1,1,'#fffdf8'])});
    S.push([0+e-1,-1,1,1,INK],[-1+e,4,2,1,SK2],[-7+e,5,2,1,'#efa08c'],[5+e,5,2,1,'#efa08c']);
    if(o.open||o.glad)S.push([-3+e,6,6,1,INK],[-2+e,7,4,2,'#9c2f3f'],[-2+e,6,4,1,WHITE]);else S.push([-3+e,6,1,1,INK],[-2+e,7,4,1,INK],[2+e,6,1,1,INK]);
    G.stamp(cx,Math.round(y),S);G.show(x-cx,K.footY+TOP+4-F-(o.hop||0));
  }

  /* ---------- Grandpa. He leans on a round cushion, his legs are under the quilt. o: up (he is awake), open, hop ---------- */
  function grandpa(x,o){
    var t=K.t,br=K.reduce?0:Math.sin(t*1.5)*.7,B=P.blob,L=P.line,cx=26,F=50,u=o.up||0,y=F-27-u*1+br*.5,hx=cx+2-u*2.4,S,d;P.begin();P.stretch(cx,F,o.s||1);
    /* the cushion behind him */
    P.shape([cx+1,F-27,cx+16.4,F-28,cx+17.4,F,cx+1,F],RED2);P.shape([cx+1,F-26,cx+15.2,F-27,cx+16,F-1,cx+1,F-1],RED);L([cx+2,F-24.4,cx+14,F-25,cx+14.6,F-2.6],1.2,GOLD);P.stamp(cx+12,F-13,[[0,-6,2,1,GOLD],[-1,-5,2,1,GOLD],[-1,-4,3,1,GOLD],[-2,-3,4,4,GOLD],[-1,1,2,1,GOLD],[-1,-2,2,2,NAVY]]);
    /* legs, then the body in a green vest */
    L([cx-1,F-4,cx-12,F-5],8,'#5a4a78');B(cx,F-9,10.4,9.6+br*.3,'#2b563f');B(cx-1,F-9.6,9.4,9.2+br*.3,'#3f7a58');P.shape([cx-5,F-18,cx+3,F-18,cx-2,F-11],WHITE);L([cx-1.6,F-10,cx-2,F-3],1,'#5c9b74');[-8,-5].forEach(function(v){B(cx-1.6,F+v,.8,.8,GOLD)});
    /* hands folded on his belly */
    L([cx+7,F-15,cx+8,F-8,cx+1,F-6.4],4.6,'#d5d0dc');L([cx-8,F-14,cx-8.6,F-8,cx-3,F-6.6],4.6,WHITE);B(cx-2,F-6.6,2.8,2.2,SK);B(cx+.6,F-6,2.4,2,SK2);
    L([cx-1,F-19,hx,y+5],6,SK2);
    /* the head falls a bit to the side when he sleeps */
    P.save();P.turn(hx,y+7,(1-u)*.2+br*.01);
    B(hx,y,8.6,8.4,SK2);B(hx-.8,y-.3,7.8,7.8,SK);[-8.4,8].forEach(function(e){B(hx+e,y+1.6,2,2.4,e<0?SK:SK2)});B(hx-7.4,y-1.4,1.8,2.6,WHITE);B(hx+7,y-1.4,1.8,2.6,'#d5d0dc');
    P.shape([hx-8.4,y-3.4,hx-7,y-9.4,hx,y-11.6,hx+7,y-9.4,hx+8.4,y-3.4],'#c8a878');P.shape([hx+2.6,y-3.4,hx+3,y-11,hx+7,y-9.4,hx+8.4,y-3.4],'#a58453');L([hx-7.8,y-4,hx+7.8,y-4],2,'#a58453');
    /* the moustache is the best thing about him */
    L([hx-1,y+3.6,hx-4.6,y+4.8,hx-7,y+3.4],2.8,WHITE);L([hx+.6,y+3.6,hx+4,y+4.8,hx+6.6,y+3.4],2.8,'#d5d0dc');B(hx-.6,y+1.8,2,1.8,'#efa08c');
    S=u>.6&&!o.shut?[[-5,-1,3,3,WHITE],[2,-1,3,3,WHITE],[-4,-1,2,3,INK],[2,-1,2,3,INK],[-6,-3,4,1,WHITE],[2,-3,4,1,WHITE]]:[[-6,1,4,1,INK],[2,1,4,1,INK],[-6,-1,4,1,WHITE],[2,-1,4,1,WHITE]];
    if(o.open)S.push([-2,6,4,2,INK],[-1,7,2,1,'#9c2f3f']);
    P.stamp(hx-.4,Math.round(y),S);P.restore();P.show(x-cx,K.footY+3-F-(o.hop||0));
  }
  /* the letters of his sleep */
  function zzz(x,y,t){
    if(K.reduce){K.text('Z',x,y,'#b9c0ea');return}
    for(var i=0;i<2;i++){var k=(t*.26+i/2)%1;K.ctx.globalAlpha=k<.15?k/.15:1-Math.max(0,(k-.6)/.4);K.text('Z',x+k*3+Math.sin(k*6)*1.2,y-k*18,k<.4?'#8f97c8':'#c3caf0')}K.ctx.globalAlpha=1;
  }

  /* ---------- the cat. Only the head comes out of the quilt. o: in (0 out .. 1 hidden), look, shut, open ---------- */
  function kitty(x,o){
    var t=K.t,B=C.blob,L=C.line,cx=24,F=30,y=F-9+(K.reduce?0:Math.sin(t*2.1)*.35),l=o.look||0,S,k=o.in||0;
    if(k<.98){
      C.begin();
      B(cx-5,F-1.4,3.6,2.2,'#dcd2e2');B(cx+5,F-1.4,3.6,2.2,'#dcd2e2');B(cx-5.4,F-1.8,3.2,1.9,WHITE);B(cx+4.6,F-1.8,3.2,1.9,WHITE);
      [-1,1].forEach(function(s){C.shape([cx+s*2,y-4,cx+s*7.6,y-9.6,cx+s*9.4,y-1],s<0?WHITE:'#dcd2e2');C.shape([cx+s*4.4,y-4.6,cx+s*7,y-7.6,cx+s*7.6,y-3],'#f3aebb')});
      B(cx,y,10.6,7.8,'#dcd2e2');B(cx-.6,y-.4,9.8,7.2,WHITE);[-10,10].forEach(function(s){B(cx+s*.94,y+2.6,2.4,2.8,s<0?WHITE:'#dcd2e2')});B(cx,y+3.6,4.4,2.8,'#f6ece6');
      var e=Math.round(l);
      if(o.shut)S=[[-7,0,5,1,INK],[2,0,5,1,INK]];else S=[[-7,-2,5,4,INK],[2,-2,5,4,INK],[-6,-2,3,4,'#58b4f0'],[3,-2,3,4,'#f2b53c'],[-5+e,-2,1,4,INK],[4+e,-2,1,4,INK],[-6,-2,1,1,WHITE],[3,-2,1,1,WHITE]];
      S.push([-1,2,2,1,'#e8798c'],[-2,4,1,1,INK],[-1,3,2,1,INK],[1,4,1,1,INK],[-13,2,4,1,'#b8aec2'],[-13,4,4,1,'#b8aec2'],[9,2,4,1,'#b8aec2'],[9,4,4,1,'#b8aec2']);if(o.open)S.push([-1,4,2,2,'#9c2f3f']);
      C.stamp(cx,Math.round(y),S);C.end();
    }
    var X=Math.round(x),Y=K.footY+3,i,w,h,n=Math.round(13-7*k),W=12.4-3.4*k;
    /* a bump in the quilt where he is */
    if(k>0)for(i=-13;i<=13;i++){
      h=Math.round(Math.cos(i/13*1.57)*5*k+(o.run?Math.sin(t*22+i*.4)*.6:0));if(h<1)continue;var sx=X+i-(K.footX-53);if(sx<1||sx>78)continue;
      K.ctx.drawImage(quilt,sx,7,1,14,X+i,K.footY+TOP+7-h,1,14+h);
      K.ctx.globalAlpha=.55;K.px(X+i,K.footY+TOP+6-h,1,1,INK);K.ctx.globalAlpha=i<-3?.16:i>5?.0:.08;K.px(X+i,K.footY+TOP+7-h,1,h+5,WHITE);K.ctx.globalAlpha=i>5?.22:0;K.px(X+i,K.footY+TOP+7-h,1,14+h,INK);K.ctx.globalAlpha=1;
    }
    if(o.run)return;
    /* the hole in the quilt. It closes when he goes in, and only what is in front of it can be seen */
    for(i=0;i<n;i++){w=Math.round(W*Math.sqrt(Math.max(0,1-Math.pow((n-1-i)/n,2.4))));K.px(X-w-1,Y-n+i,w*2+3,1,GOLD);K.px(X-w,Y-n+i,w*2+1,1,INK)}K.px(X-6+Math.round(k*2),Y-n-1,13-Math.round(k*4),1,GOLD);
    if(k<.98){K.ctx.save();K.ctx.beginPath();if(k<.05)K.ctx.rect(X-24,Y-30,48,30);else K.ctx.rect(X-Math.round(W),Y-n-Math.round(9*(1-k)),Math.round(W)*2+1,n+Math.round(9*(1-k)));K.ctx.clip();K.ctx.drawImage(C.can,X-cx,Math.round(Y-F+k*20));K.ctx.restore()}
    if(k>.7&&!K.reduce||k>.98){if(!o.shut){K.px(X-5,Y-4,3,3,'#58b4f0');K.px(X+3,Y-4,3,3,'#f2b53c');K.px(X-4,Y-4,1,3,INK);K.px(X+4,Y-4,1,3,INK)}}
  }

  /* where the cat is now, and how much the things on the table jump when he runs under them */
  var ranAt=-99,ranFrom=0,ranTo=0,RUN=1.15;
  function catNow(t){var k=(t-ranAt-.3)/RUN;return k>=1||k<0&&t-ranAt>99?catX:k<0?ranFrom:ranFrom+(ranTo-ranFrom)*K.ease(k)}
  function running(t){var k=t-ranAt;return k>=.3&&k<.3+RUN}
  function bump(x){if(K.reduce||!running(K.t))return 0;var d=Math.abs(catNow(K.t)-x);return d<9?Math.round((1-d/9)*3):0}

  /* ---------- the food and the book ---------- */
  var pomN=0,pomAt=-99,melN=0,melAt=-99,readAt=-99,readTo=-99,nomAt=-99;
  function drop(at){return K.reduce?0:Math.abs(Math.cos(K.clamp((K.t-at)/.55,0,1)*4.71))*(1-K.clamp((K.t-at)/.55,0,1))*13}         /* a new one falls on the plate with two small jumps */
  /* ---------- the pomegranate. One round fruit, cut in a zigzag like at home: the top comes off, the skin below looks like the petals of a flower, and the seeds lie inside like jewels.
     Each picture is made once: 'whole', 'lid', or a number: how many layers of seeds are still there ---------- */
  var FRUIT={},SKIN=['#ff9aa4','#ee5566',RED,'#b32743','#84182f'],
GEMS=[[[-1,-12],[-3,-11],[1,-11],[-1,-10]],[[-4,-9],[-2,-9],[1,-9],[3,-9]],[[-3,-7],[2,-7]]];
  function cut(i){return[-7,-6,-5][Math.min(Math.abs(i),Math.abs(Math.abs(i)-5))]}                                /* how high the zigzag is at this place */
  function fruit(kind){
    if(FRUIT[kind])return FRUIT[kind];
    var cv=document.createElement('canvas');cv.width=24;cv.height=26;var q=cv.getContext('2d'),g={},i,r,put=function(i,r,c){g[i+','+r]=c},n=typeof kind==='number'?kind:-1;
    var tone=function(i,r){var a=i/5.7,b=(r+4.9)/4.8,z=Math.sqrt(Math.max(0,1-a*a-b*b)),l=-a*.55-b*.5+z*.67;return SKIN[l>.965?0:l>.78?1:l>.3?2:l>-.05?3:4]},inside=function(i,r){return i*i/31+(r+4.9)*(r+4.9)/21<=1};
    if(n>=0){
      /* the petals at the back, and the empty inside */
      for(i=-4;i<=4;i++){var bk=-6-Math.max(0,2-Math.min(Math.abs(i-2.5),Math.abs(i+2.5)))*1.2;for(r=Math.round(bk);r<-2;r++)put(i,r,r===Math.round(bk)?'#ffe6c2':r<-5?'#f2cf9c':(i+r)%2?'#dca872':'#c98f5c')}
      /* the pile of seeds: every seed is a small jewel with a light corner */
      if(n>0){var top=[0,-7,-9,-11][n];for(r=top;r<-2;r++)for(i=-4;i<=4;i++){var h=(r+3)/(top+2);if(i*i<=20*(1-h*h*.86))put(i,r,'#6f1029')}}
      GEMS.slice(3-n).forEach(function(row){row.forEach(function(p){if(n<3&&p[1]<[0,-7,-9][n])return;put(p[0],p[1],'#ff9db0');put(p[0]+1,p[1],'#f0304f');put(p[0],p[1]+1,'#e01f40');put(p[0]+1,p[1]+1,'#b01232')})});
    }
    for(r=-9;r<=-1;r++)for(i=-5;i<=5;i++){
      if(!inside(i,r))continue;var z=cut(i),th=1;                                              /* th: how thick the cream edge is */
      if(kind==='whole'||kind==='lid'&&r<z||n>=0&&r>=z+th)put(i,r,tone(i,r));else if(n>=0&&r>=z)put(i,r,'#fff0d4');
    }
    if(n>=0)[[-5,-7],[5,-7],[-6,-8],[6,-8]].forEach(function(p){put(p[0],p[1],'#fff0d4')});                          /* the petals on the sides open a little */
    if(n<0){                                                                                                                    /* the crown */
      [[-2,-9],[-1,-9],[0,-9],[1,-9],[2,-9],[-1,-10],[0,-10],[1,-10]].forEach(function(p){put(p[0],p[1],p[0]<0?'#ee5566':p[0]<1?RED:'#b32743')});
      [[-2,-12],[-2,-11],[-1,-11],[0,-12],[0,-11],[1,-11],[2,-11],[2,-12]].forEach(function(p){put(p[0],p[1],p[0]===-1||p[0]>0?GOLD2:GOLD)});
    }
    var draw=function(i,r,c){q.fillStyle=c;q.fillRect(i+12,r+20,1,1)};
    Object.keys(g).forEach(function(k){var p=k.split(',');[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=+p[0]+d[0],b=+p[1]+d[1];if(!g[a+','+b]&&(b<0||kind==='lid'))draw(a,b,INK)})});
    Object.keys(g).forEach(function(k){var p=k.split(',');draw(+p[0],+p[1],g[k])});
    return FRUIT[kind]=cv;
  }
  function pomegranate(t){
    var x=K.footX+POM,y=K.footY+TOP-2,h=(pomN===0?drop(pomAt):0)+bump(POM),n=Math.max(0,4-pomN),k=(t-pomAt)/1.1;
    K.px(x-7,y,15,2,INK);K.px(x-6,y,13,1,'#7fc3c8');K.px(x-4,y+1,9,1,TEAL);
    y=Math.round(y-h);K.ctx.drawImage(fruit(pomN===0?'whole':n),x-12,y-20);
    if(pomN>0&&!K.reduce)[[-1,-12],[2,-7],[-3,-11],[1,-9]].forEach(function(p,m){var z=(t*.6+m*.27)%1;if(z<.2&&n>2)K.px(x+p[0],y+p[1],1,1,WHITE)});
    /* the top is lifted straight up, and then it is gone */
    if(pomN===1&&k<1&&!K.reduce){K.ctx.globalAlpha=1-K.ease((k-.6)/.4);K.ctx.drawImage(fruit('lid'),x-12-Math.round(K.ease(k)*3),y-20-Math.round(K.out(k*1.3)*10));K.ctx.globalAlpha=1}
    if(pomN>=4&&t-pomAt>1.6){pomN=0;pomAt=t}
  }
  function wedge(x,y,h){for(var v=0;v<h;v++){var w=Math.floor(v*.62);K.px(x-w-1,y-h+v,w*2+3,1,INK);K.px(x-w,y-h+v,w*2+1,1,v>h-2?GREEN:v>h-3?WHITE:'#ff4f62');if(v===3||v===5)K.px(x+(v===3?0:-1),y-h+v,1,1,INK)}K.px(x-Math.floor(h*.62)-1,y,Math.floor(h*.62)*2+3,1,INK)}
  function watermelon(t){
    var x=K.footX+MEL,y=K.footY+TOP-2,v,w,i,h=(melN===0?drop(melAt):0)+bump(MEL);
    K.px(x-10,y,21,2,INK);K.px(x-9,y,19,1,'#e9e2f0');K.px(x-7,y+1,15,1,'#b9aec8');y=Math.round(y-h);
    if(melN===0){
      for(v=-6;v<=6;v++){w=Math.round(9.6*Math.sqrt(Math.max(0,1-v*v/44)));K.px(x-w-1,y-6+v,w*2+3,1,INK)}K.px(x-4,y-13,9,1,INK);
      for(v=-5;v<=5;v++){w=Math.round(9*Math.sqrt(1-v*v/36));for(i=-w;i<=w;i++){var s=(Math.round(i+Math.sin(v*1.4)*.8+40))%5;K.px(x+i,y-6+v,1,1,s<2?GREEN2:GREEN)}}
      K.px(x-5,y-9,3,1,'#9ad67a');K.px(x-6,y-8,1,1,'#9ad67a');K.px(x+1,y-14,1,2,'#8a6a3a');K.px(x+2,y-14,1,1,'#8a6a3a');
    }else{[[-5,10],[5,10],[0,12]].slice(0,Math.max(0,4-melN)).forEach(function(q){wedge(x+q[0],y-1,q[1])});if(melN>1)[[-6,0],[4,-1]].slice(0,melN-1).forEach(function(q){K.px(x+q[0],y-1,1,1,INK)})}
    if(melN>=4&&t-melAt>1.6){melN=0;melAt=t}
  }
  function fortune(t){
    var x=K.footX+BOOK,y=K.footY+TOP-1,k=t-readAt,open=k>=0&&t<readTo?K.clamp(k/.3,0,1)*K.clamp((readTo-t)/.3,0,1):0;
    if(open<.5){                                                                                                                /* closed: a thick blue book with gold on it */
      K.px(x-9,y-5,19,6,INK);K.px(x-8,y-4,17,4,CREAM);K.px(x-8,y-2,17,1,'#cbb48c');K.px(x-9,y-6,19,2,INK);K.px(x-8,y-6,17,1,'#5670c8');K.px(x-8,y-1,17,1,NAVY);K.px(x-8,y-5,2,5,NAVY);K.px(x-6,y-8,13,2,INK);K.px(x-5,y-7,11,1,NAVY);K.px(x-1,y-7,3,1,GOLD);K.px(x+5,y,2,3,RED);return;
    }
    /* open: two white pages, and one that turns */
    [-1,1].forEach(function(s){for(var i=0;i<10;i++){var h=Math.round(Math.sin(i/9*2.6+.3)*2.4),X=s<0?x-1-i:x+i;K.px(X,y-5-h,1,6+h,INK);K.px(X,y-4-h,1,4+h,s<0?WHITE:'#f2e3cc');if(i>1&&i<8){K.px(X,y-3-h,1,1,'#b59a7c');K.px(X,y-1-h,1,1,'#b59a7c')}}});
    K.px(x-10,y,21,1,NAVY);
    if(!K.reduce&&k<3.4){var a=(k*(k<2.4?4:2))%1*Math.PI,X2=Math.cos(a)*9,Y2=Math.sin(a)*7+3;for(var j=0;j<=9;j++)K.px(x+X2*j/9,y-3-Y2*j/9-1,1,3,j>8?'#cbb48c':WHITE)}
    if(!K.reduce)for(j=0;j<7;j++){var u=(k*.6+j/7)%1;K.ctx.globalAlpha=1-u;K.px(x-8+K.noise(j*3.3)*16+Math.sin(k*3+j)*1.5,y-9-u*15,j%3?1:2,1,j%2?GOLD:WHITE)}K.ctx.globalAlpha=1;
  }

  /* ---------- one picture ---------- */
  var duckAt=-99,gladAt=-99,party=0;
  function scene(t){
    var a={look:t%8<2.4?.9:t%8>5?-.8:0,shut:!K.reduce&&t%4.1<.13,open:t-gma.spoke<1.5},p={},c={look:t%5<1.6?1:t%5>3.6?-1:0,shut:!K.reduce&&t%3.6<.16},J=K.leap(Math.max(gma.spoke,gma.poke),2,.45),H=K.leap(Math.max(gpa.spoke,gpa.poke),2,.45),q;
    a.hop=J.h;a.s=J.s;p.hop=H.h;p.s=H.s;
    var s=t-gma.spoke;if(s>=0&&s<2.2)a.arm=K.reduce?1:K.ease(s/.25)*(1-K.ease((s-1.8)/.4))*(.9+.1*Math.sin(s*9));
    q=t-gpa.spoke;p.up=q>=0&&q<3.4?K.ease(q/.3)*(1-K.ease((q-2.6)/.8)):0;p.open=q>=0&&q<1.5;p.shut=q>1.2&&q<1.32;
    if(t<readTo&&t-readAt>.4){a.look=0;a.read=true;if(t-readAt<2)a.arm=0}
    q=t-gladAt;if(q>=0&&q<7){a.glad=true;p.up=Math.max(p.up,K.ease(q/.4)*(1-K.ease((q-6.2)/.8)));if(!K.reduce){a.hop=Math.max(a.hop,Math.abs(Math.sin(t*5))*2.4*(1-K.ease((q-6)/1)));p.hop=Math.max(p.hop,Math.abs(Math.sin(t*5+1))*2*(1-K.ease((q-6)/1)))}}
    if(t-nomAt>=0&&t-nomAt<1){a.glad=true}
    q=t-duckAt;c.in=q>=0&&q<2?K.ease(q/.22)*(1-K.ease((q-1.35)/.5)):0;c.open=t-cat.spoke<1.4&&c.in<.1;
    q=t-ranAt;if(q>=0&&q<.3+RUN+.9){c.in=K.ease(q/.22)*(1-K.ease((q-.3-RUN-.4)/.45));c.run=running(t);c.shut=false}
    carpet(t);wick+=(wickTo-wick)*(K.reduce?1:.06);oilLamp(t);view(t);flames(K.footX+LAMP,K.footY,t);
    grandma(K.footX+GM,a);grandpa(K.footX+GP,p);korsi();
    pomegranate(t);watermelon(t);fortune(t);kitty(K.footX+catNow(t),c);beams();
    /* all candles out: only the window, and the eyes of the cat */
    var dk=gloom(t);if(dk>0){
      K.ctx.globalAlpha=.86*dk;K.px(0,0,K.W,K.H,'#07050d');K.ctx.globalAlpha=1;view(t);oilLamp(t);
      if(!c.run&&!(t%3.6<.16)){var ex=Math.round(K.footX+catNow(t)),ey=c.in>.5?K.footY-1:K.footY-8,sz=c.in>.5?3:4;[[-1,'#58b4f0'],[1,'#f2b53c']].forEach(function(e){var X=ex+(e[0]<0?-6:3);K.ctx.globalAlpha=.16*dk;K.px(X-2,ey-2,7,sz+4,e[1]);K.ctx.globalAlpha=dk;K.px(X,ey,3,sz,e[1]);K.px(X+1,ey,1,sz,INK)});K.ctx.globalAlpha=1}
    }
    if(p.up<.05)zzz(K.footX+GP+9-(K.small?4:0),K.footY-40,t);
    K.lift(gma,a.hop);K.lift(gpa,p.hop);
  }

  /* ---------- words and clicks ---------- */
  var done={},over=false,
      GMA=K.turns(["Eat! You're too thin.","That's all you ate?!","You study computers? Fix my phone.","Are you cold? Put on a sweater.","So... when is the wedding?","One more plate. Do it for me.","I'm so happy you came.","I made this for two days. Eat it in two minutes.","Is that a hole in your jeans? I can fix it.","Your cousin is a doctor, you know.","Take some food home. Take all of it."]),
      GPA=K.turns(["I'm not sleeping. I'm resting my eyes.","I heard everything. What did you say?","Wake me up for the watermelon.","Long night? Good. I need the sleep.","In my day, the nights were even longer.","I'm awake. My eyes are just shy.","Is it spring yet?","Shh. I was winning in my dream.","One more story? Okay. Once upon a... zzz."]),
      MEOW=K.turns(["I live under here now.","Close the blanket. It's cold.","Best night of the year. More nap.","I'm not a pillow. Hands off.","Pay rent or leave my korsi.","I smell chicken. Is there chicken?","It's 40 degrees in here. Perfect.","Somebody has cold feet. I found them."]),
      /* real verses by Hafez in the English of Gertrude Bell ("Poems from the Divan of Hafiz", 1897, free to use). The number of the poem in her book, two lines, and what Grandma thinks.
         Bell's words are exact. Do not change them */
      HAFEZ=[
        [29,"Oh, weep no more! In sorrow's dwelling-place","The roses yet shall spring from the bare floor!","See? Now call your mother."],
        [25,"The days of absence and the bitter nights","Of separation, all are at an end!","Somebody is getting married!"],
        [32,"Knowest thou not that parting goes before","All meeting, and from darkness comes the light!","That's Yalda. The light always comes back."],
        [31,"The breath of Dawn's musk-strewing wind shall blow,","The ancient world shall turn to youth again.","Good. Can it do my knees too?"],
        [1,"For it seemed that love was an easy thing,","But my feet have fallen on difficult ways.","Grandpa's feet too. On the stairs."],
        [21,"Not all the sum of earthly happiness","Is worth the bowed head of a moment's pain.","So don't be sad. Eat something."],
        [31,"The long-drawn tyranny of grief shall pass,","Parting shall end in meeting.","So come and visit me more often."],
        [29,"The goal lies far, and perilous is thy road,","Yet every path leads to that same abode.","Take a jacket. And some food."]
      ],pages=[],
      EARLY=[[["win","Good morn..."],["gma","Not yet! Go back to bed."]],[["win","Is it my turn now?"],["gpa","Five more hours."]],[["win","Hello? It's me, the sun!"],["cat","Turn it off."]]],en=0,
      YUM=K.turns(["Careful! That never comes out of the carpet.","Don't drop any seeds!","Good. Now eat ten more."]),MELON=K.turns(["Watermelon in winter. That's Yalda!","Did somebody say watermelon?","Save me a big one."]);
  var FIRE=[K.turns(["Hey! Don't play with the fire.","Who's blowing? Is it windy in here?"]),K.turns(["One more, and we eat in the dark.","I can still see you."])],
      NIGHT=[[["gma","Nobody move! I know where the food is."],["gpa","Finally. Quiet."]],[["gpa","Did I go blind?"],["gma","No. Somebody is being funny."]],[["cat","I see everything."],["gma","Then find my glasses."]]],nn=0,
      RUG=[["Finally! Everybody steps on me.","Okay. Nap time."],["Where to? I know a shortcut.","Never mind. I'm afraid of heights."],["No shoes on me, please!","You're standing on my cousin."],["I can fly, you know.","Don't tell the other carpets."]],rn=0,
      SCOLD=K.turns(["Get down! You're only for guests.","Not in the house!"]),
      ZOOM=K.turns(["Surprise!","You'll never catch me.","I took the tunnel.","New spot. Same nap."]);
  var who={win:win,gma:gma,gpa:gpa,cat:cat};
  function lines(l){return l.map(function(q){return[who[q[0]],q[1]]})}
  function mark(k){done[k]=true}
  function ready(){return done.pom&&done.mel&&done.book&&done.win&&!over}
  /* when all four are done: the longest night ends */
  function after(ms){if(ready()){over=true;K.after(ms,morning)}}
  function morning(){
    if(K.busy){K.after(600,morning);return}
    dawnAt=K.t;sunAt=-99;
    K.show(2600,lines([["win","Good morning! For real now."],["gma","We made it! The night is over."],["gpa","What did I miss?"],["cat","Breakfast."]]).concat([[gma,"Happy Yalda!",function(){
      gladAt=K.t;K.burst(K.footX-14,K.footY-40,34,{cols:[RED,RED3,GOLD,TEAL,WHITE],wide:70,vx:50,vy:30,vr:26,g:44,life:1.8});
    }]]),null);
    K.after(25000,function(){done={};over=false});                                                                            /* and then the night can start again */
  }
  /* the lines of a poem are not in capital letters */
  var VERSE={};HAFEZ.forEach(function(p){VERSE[p[1]]=VERSE[p[2]]=1});
  var say=K.say;K.say=function(b,w,ms){if(b.bub)b.bub.classList.toggle('poem',VERSE[w]===1);say(b,w,ms)};
  K.on(gma,function(){K.say(gma,GMA())});
  K.on(gpa,function(){K.say(gpa,GPA())});
  /* one time he only hides, the next time he runs to another place under the quilt */
  var cn=0;
  K.on(cat,function(){
    if(K.t-ranAt<.3+RUN+.6||K.t-duckAt<2)return;
    if(cn++%2===0||K.reduce){K.say(cat,MEOW());K.after(1500,function(){if(K.t-duckAt>3&&K.t-ranAt>3)duckAt=K.t});return}
    K.quiet();ranAt=K.t;duckAt=-99;ranFrom=catX;spot=(spot+1)%3;ranTo=SPOTS[spot];
    K.after((.3+RUN)*1000,function(){catX=ranTo;K.area(cat,K.footX+catX-10,K.footY-14,21,18)});
    K.after((.3+RUN+.7)*1000,function(){if(!K.busy&&!K.speaker)K.say(cat,ZOOM(),1700)});
  });
  /* blow the candles out, one by one. After the third it is dark for a while */
  K.on(wax,function(){
    if(blown>=3||darkAt>0)return;var i=[0,2,1].filter(function(n){return OFF[n]<0})[0];OFF[i]=K.t;blown++;
    if(blown<3){K.say(gma,FIRE[blown-1]());return}
    darkAt=K.t;K.quiet();K.talk(lines(NIGHT[nn++%3]),900);
  });
  var OLD=[[["gma","That lamp was my mother's."]],[["gma","Careful, it's older than Grandpa."],["gpa","Nothing is older than me."]],[["gma","No electricity? No problem."]],[["gpa","We did our homework with that light."],["gma","You never did your homework."]]],on=0;
  K.on(lampB,function(){wickTo=wickTo>1.2?.5:wickTo<.8?1:1.45;K.talk(lines(OLD[on++%4]),350)});
  K.on(fly,function(){
    if(K.reduce){K.say(fly,RUG[rn++%4][0]);return}
    if(K.t-flyAt<FLY)return;flyAt=K.t;var l=RUG[rn%4],at=K.t;rn++;K.quiet();
    K.after(1500,function(){if(!K.busy)K.say(fly,l[0],1700)});
    if(rn%2===0)K.after(5200,function(){if(flyAt===at&&!K.busy&&!K.speaker)K.say(gma,SCOLD(),2000)});
    K.after((FLY-.2)*1000,function(){if(flyAt===at&&!K.busy&&!K.speaker)K.say(fly,l[1],2200)});
  });
  K.on(pom,function(){
    if(pomN>=4)return;pomN++;pomAt=K.t;if(pomN>1)nomAt=K.t;
    K.after(pomN===1&&!K.reduce?260:0,function(){K.burst(K.footX+POM,K.footY+TOP-9,8,{cols:['#e0203f','#ff6078',RED2],wide:10,vx:30,vy:18,vr:22,g:90,life:.9,draw:function(x,y,b){K.px(x,y,b.i%3?2:1,b.i%3?2:1,b.c);if(b.i%3)K.px(x,y,1,1,'#ff9aa8')}});});
    if(pomN===1)K.say(gma,YUM());else if(pomN===4)K.say(gma,"All gone? I have twelve more.");
    mark('pom');after(3400);
  });
  K.on(mel,function(){
    if(melN>=4)return;melN++;melAt=K.t;if(melN>1)nomAt=K.t;
    K.burst(K.footX+MEL,K.footY+TOP-8,melN===1?16:8,{cols:['#ff4f62','#ff8a96',GREEN,WHITE],wide:14,vx:36,vy:14,vr:16,g:90,life:.7});
    if(melN===1)K.say(gpa,MELON());else if(melN===4)K.say(gpa,"Who ate my slice?");
    mark('mel');after(3400);
  });
  /* a wish, a random page, and Grandma reads it. Every poem comes once before one comes again */
  K.on(book,function(){
    if(K.t<readTo-1)return;
    if(!pages.length)pages=HAFEZ.slice().sort(function(){return Math.random()-.5});
    var p=pages.pop(),keep=function(w){return function(){readTo=K.t+Math.max(2.1,1+w.length*.062)+1}},l=["Make a wish. Let me see... poem "+p[0]+".",p[1],p[2],p[3]];
    readAt=K.t;readTo=K.t+2.6;
    K.talk(l.map(function(w){return[gma,w,keep(w)]}),900);
    mark('book');after(19500);
  });
  K.on(win,function(){
    if(K.t-dawnAt<DAWN&&dawnAt>0){K.say(win,"Yes, yes. I'm up.");return}
    if(K.t-sunAt<LEN&&!K.reduce)return;
    sunAt=K.t;K.quiet();K.talk(lines(EARLY[en++%3]),900);
    mark('win');after(7200);
  });

  /* the thing on the S: a small pomegranate with its crown. A click: it jumps and two seeds fly */
  function small(q,t,k){
    var b=k>=0&&k<.55&&!K.reduce?Math.round(Math.sin(k/.55*Math.PI)*7):0,y=31-b,x=10,v,w,i;
    for(v=-8;v<=7;v++){w=Math.round(Math.sqrt(62-v*v*.95));q(x-w-1,y-8+v,w*2+3,1,INK)}q(x-5,y,11,1,INK);
    for(v=-7;v<=7;v++){w=Math.round(Math.sqrt(54-v*v));q(x-w,y-8+v,w*2+1,1,RED);q(x+Math.round(w*.45),y-8+v,w-Math.round(w*.45)+1,1,RED2)}
    q(x-5,y-13,3,2,'#ff9aa8');q(x-6,y-11,1,2,'#ff9aa8');
    q(x-4,y-20,9,5,INK);q(x-3,y-17,7,2,RED);q(x-3,y-19,1,2,GOLD);q(x,y-19,1,2,GOLD);q(x+3,y-19,1,2,GOLD);q(x-1,y-17,3,1,GOLD2);
    /* a small open place with seeds */
    q(x-1,y-9,6,6,INK);q(x,y-8,4,4,'#ffd9b0');[[0,-8],[2,-8],[1,-6],[3,-6],[0,-5]].forEach(function(s){q(x+s[0],y+s[1],1,1,'#e0203f')});
    if(k>=0&&k<.6&&!K.reduce)for(i=0;i<4;i++){var d=i%2?1:-1,u=k/.6;q(x+d*(4+u*(5+i)),y-14-Math.sin(u*3)*(5+i*2),2,2,i<2?'#ff6078':'#e0203f')}
  }
  K.start();
}
