/* April Fools' Day: a bear in a jester hat, on a ball in front of a circus tent, and a red button that says DON'T PRESS. Every press is another prank. */
import {kit} from './kit';
export function start(){
  var FUR='#b0713f',FUR2='#8a5330',FUR3='#e2b27e',PAW='#5f3821',WHITE='#f4f1ec',INK='#14141f',NOSE='#23222e',RED='#e5484d',RED2='#a92f3a',TEAL='#3fc1b0',TEAL2='#257f78',GOLD='#f7cf5e',BOX='#6b4fc0',BOX2='#4b3590',BOX3='#8f76e0';
  var BH=13,RIDE=0;                                                                 /* how high the ball is, and how far it has rolled from its place */
  var bigName=document.querySelector('.hero .big');
  var K=kit({
    cls:'fools',color:'#c9a2ff',foot:[44,60],
    flat:-54,head:4,strip:[12,16],ground:function(x,K){return Math.round(K.footY+K.drop(x))},
    boxes:function(K){return[[K.footX-34,K.footY-57,K.footX+31,K.footY+3],[K.footX-46,K.footY-76,K.footX+46,K.footY]]},
    keep:function(K){return[[K.footX-28,K.footY-BH-45,K.footX-3,K.footY-BH]]},
    air:{many:1.1,speed:7,sway:7,draw:function(x,y,big,turn,i){var c=[RED,TEAL,GOLD,'#c9a2ff'][i%4];if(big){if(turn)K.px(x-1,y-1,3,2,c);else K.px(x,y-1,1,3,c)}else K.px(x,y,turn?2:1,1,c)}},
    still:circus,
    place:function(K){tent=null;K.area(coon,K.footX-32,K.footY-BH-44,30,46+BH);K.area(btn,K.footX+4,K.footY-29,26,31)},
    draw:scene,front:dark,reset:calm,
    top:{word:'Quack!',label:'Rubber duck on the name. Press it',draw:duck}
  });
  if(!K)return;
  var coon=K.button('coon','Bear in a jester hat on a ball. Press to hear him',{head:15,side:[-1,6],rside:[31,-4],hop:7}),btn=K.button('redbtn',"Big red button. The sign says: don't press");
  var P=K.puppet(76,72,[FUR,FUR2,FUR3,PAW,WHITE,'#fff6e6','#cfc6dc',RED,RED2,TEAL,TEAL2,GOLD],INK),CX=40,FY=64;

  /* ---------- the place: a grass hill, a circus ring with sand, and a striped tent in the back ---------- */
  var tent=null;
  function tentAt(K){                                                               /* it never goes behind the text: lower if there is no room */
    var free=K.goalRight<K.footX-46,top=Math.max(free?8:K.goalUnder+3,K.ctaRight<K.footX-46?0:K.under+3,K.footY-86);
    return{x:K.footX+1,top:top,eave:K.footY-Math.round((K.footY-top)*.44),half:45};
  }
  function circus(q,s,K){
    var t=tent=tentAt(K),x,y,h,u,n,tall=t.eave-t.top;
    for(y=t.top;y<K.footY+2;y++){
      var roof=y<t.eave;h=roof?1+(t.half-1)*Math.pow((y-t.top)/tall,1.45):t.half-4;
      for(x=-Math.ceil(h);x<=h;x++){
        u=x/h;n=Math.floor((u+1)*5.5);var c=n%2?(roof?'#8e3046':'#6a2639'):(roof?'#b8a5ac':'#85758c'),side=Math.abs(u);
        if(u>.45)c=n%2?(roof?'#6a2439':'#4c1c30'):(roof?'#8c7c92':'#61556d');else if(roof&&u<-.6)c=n%2?'#a53c50':'#cdbcbf';
        if(Math.abs(x)>h-1)c=INK;q(t.x+x,y,1,1,c);
      }
    }
    /* the edge of the roof: half circles */
    for(x=-t.half-1;x<=t.half+1;x++){var k=(x+t.half+500)%9,d=Math.round(Math.sqrt(Math.max(0,20-(k-4)*(k-4)))),z=Math.floor((x+t.half+500)/9)%2;q(t.x+x,t.eave-1,1,d+2,INK);q(t.x+x,t.eave,1,d,z?'#f2d06a':'#c23b4e');q(t.x+x,t.eave-2,1,2,'#f2d06a');q(t.x+x,t.eave-3,1,1,INK)}
    /* the way in: dark, with warm light on the floor */
    for(y=t.eave+7;y<K.footY+1;y++){k=(y-t.eave-7)/(K.footY-t.eave-7);h=3+k*k*9;for(x=-Math.round(h);x<=h;x++)q(t.x+x,y,1,1,Math.abs(x)>h-1.5?'#d9a94a':k>.8&&K.dither(x+500,y)<(k-.7)*2?'#6a4426':'#1b1322')}
    K.hill(q,['#93d36c','#57a554','#377a42','#255a39','#193d2b'],function(x){return Math.round(K.footY+K.drop(x))},true,.972);
    /* the ring: sand, and a round red and white wall in front */
    var RX=42,RY=8,cy=K.footY+4;
    for(x=-RX;x<=RX;x++){
      var e=RY*Math.sqrt(1-x*x/(RX*RX)),low=Math.round(cy+e),X=t.x-1+x;
      for(y=Math.max(K.footY,Math.round(cy-e));y<low;y++)q(X,y,1,1,y<K.footY+1?'#f6dc9c':K.noise(X*3.3+y*7.1)>.88?'#c99a54':K.noise(X*1.7+y*3.9)>.9?'#f6dc9c':'#e3bb73');
      var a=Math.floor((Math.asin(K.clamp(x/RX,-1,1))/3.1416+.5)*15),red=a%2;
      q(X,low-1,1,1,INK);q(X,low,1,1,red?'#ff8a86':'#fffaf0');q(X,low+1,1,3,red?RED:'#e6dcd2');q(X,low+4,1,1,red?RED2:'#a99fae');q(X,low+5,1,1,INK);
    }
    /* paper bits on the grass */
    for(x=2;x<K.W;x+=5){if(K.noise(x*2.3)<.5)continue;var X2=x+Math.round(K.noise(x*5.1)*3),Y2=Math.round(K.footY+K.drop(X2))+3+Math.floor(K.noise(x*7.7)*6);if(Math.abs(X2-t.x)<RX+4)continue;q(X2,Y2,2,1,[RED,'#6fdccd',GOLD,'#c9a2ff'][x%4])}
  }
  /* little lamps along the roof, and the flag on top */
  function lights(t){
    if(!tent)return;var i,T=K.reduce?0:t,x;
    for(i=-5;i<=5;i++){x=tent.x+i*9;var on=(i+5+Math.floor(T*2.2))%3;K.px(x-1,tent.eave-3,2,2,on?'#ffe9a0':'#b98a3a');if(!on)continue;K.ctx.globalAlpha=.25;K.px(x-2,tent.eave-4,4,4,'#ffd76a');K.ctx.globalAlpha=1}
    K.px(tent.x,tent.top-7,1,9,'#d3d9e4');for(i=0;i<8;i++){var h=6-Math.floor(i*.75);K.px(tent.x+1+i,tent.top-7+Math.floor(i*.37)+Math.round(Math.sin(T*5-i*.7)*.6),1,h,i%4<2?TEAL:'#6fdccd')}
  }
  /* the ball rolls a little to both sides, and he keeps his balance */
  function ball(x){
    var cy=K.footY-BH+8,R=8,a=RIDE/R,X,Y;K.ctx.globalAlpha=.35;K.px(x-8,K.footY+2,17,2,'#6b4a26');K.ctx.globalAlpha=1;
    for(Y=-R-1;Y<=R+1;Y++)for(X=-R-1;X<=R+1;X++){
      var d=Math.hypot(X,Y);if(d>R+1.2)continue;if(d>R+.2){K.px(x+X,cy+Y,1,1,INK);continue}
      var w=Math.floor(((Math.atan2(Y,X)-a)/6.2832+2)*8)%8,dk=X+Y>5,c=d<2.3?GOLD:w%2?(dk?'#cbbfd6':'#fff6e6'):w%4?(dk?TEAL2:TEAL):(dk?RED2:RED);
      K.px(x+X,cy+Y,1,1,c);
    }
    K.px(x-5,cy-4,2,1,'#fff');K.px(x-5,cy-3,1,1,'#fff');
  }

  /* o: laugh, look (-1..1), arms, hop, tilt, wow */
  function bear(x,o){
    var t=K.t,shake=o.laugh&&!K.reduce?Math.sin(t*26)*.7:0,fat=o.fat||0,by=K.footY-BH;P.begin();
    P.stretch(CX,FY,o.s||1);P.turn(CX,FY,(o.tilt||0));if(o.bow)P.turn(CX,FY-8,o.bow*.42);
    /* feet: they walk on the ball */
    var st=K.reduce?0:Math.sin(t*(o.run?20:4))*(o.run?2:.8);
    P.blob(CX-5,FY-1.4-Math.max(0,st),4.4,2.6,FUR2);P.blob(CX+5.4,FY-1.4-Math.max(0,-st),4.4,2.6,FUR2);P.blob(CX+11+fat*5,FY-7,2.6,2.6,FUR2);P.move(0,shake);
    P.blob(CX,FY-11,10.4+fat*6,10.2+fat*2,FUR2);P.blob(CX-1,FY-11.4,9.4+fat*6,9.8+fat*2,FUR);P.blob(CX+.6,FY-9.4,6.4+fat*5,7+fat*2,FUR3);
    var A=.4+(o.arms||0)*2.1;
    [-1,1].forEach(function(s){var sx=CX+s*(8.4+fat*5),ex=sx+s*Math.sin(A)*8,ey=FY-16+Math.cos(A)*8;P.line([sx,FY-16,ex,ey],5,s<0?FUR:FUR2);P.blob(ex,ey,2.9,2.8,s<0?FUR:FUR2)});
    var y=FY-28,l=(o.look||0),q;
    /* a white frill around the neck */
    for(q=-4;q<=4;q++)P.blob(CX+q*2.7,FY-19.6+(q%2?1:0)-Math.abs(q)*.25,2.3,2.2,q%2?'#cfc6dc':'#fff6e6');
    /* head: round ears, soft cheeks, a light nose part */
    [-1,1].forEach(function(s){P.blob(CX+s*10.4,y-4.4,4,4,s<0?FUR:FUR2);P.blob(CX+s*10.4,y-4,2.1,2.2,FUR3)});
    P.blob(CX+.6,y,12.4+fat,9.8,FUR2);P.blob(CX-.4,y-.2,11.9+fat,9.5,FUR);P.blob(CX+.4+l,y+4,5.8,4.4,FUR3);
    /* jester hat with two bells */
    var w=K.reduce?0:Math.sin(t*3)*1.2;
    P.shape([CX-10,y-6.4,CX-8,y-12,CX-2,y-15,CX+.6,y-9,CX+.6,y-6.4],RED);P.line([CX-5,y-12,CX-11,y-15+w,CX-15,y-11+w],5,RED);
    P.shape([CX+10.6,y-6.4,CX+8.6,y-12,CX+2.6,y-15,CX+.4,y-9,CX+.4,y-6.4],TEAL);P.line([CX+5.6,y-12,CX+11.6,y-15-w,CX+15.6,y-11-w],5,TEAL);
    P.blob(CX-16,y-8+w,2.4,2.4,GOLD);P.blob(CX+16.6,y-8-w,2.4,2.4,GOLD);
    P.line([CX-10,y-6.6,CX,y-8,CX+10.6,y-6.6],2.6,GOLD);
    /* face, sharp. The parts move as one group */
    var ex=Math.round(l*1.4),shut=o.laugh||(!K.reduce&&t%3.9<.13),F=[];
    if(o.pie){                                                                     /* cream all over his face. He licks it away */
      var c=o.pie;P.blob(CX,y+1.4,10.4*Math.sqrt(c),8*Math.sqrt(c),'#fff6e6');P.blob(CX-6*c,y+7,2,3.4*c,'#fff6e6');P.blob(CX+5*c,y+7.6,2.2,4*c,'#fff6e6');P.blob(CX+3,y+4,4*c,3*c,'#cfc6dc');P.blob(CX+2,y+3,4*c,3*c,'#fff6e6');
    }
    if(!o.pie||o.pie<.9){
      if(shut)[-7,4].forEach(function(e){F.push([e,1,1,1,INK],[e+1,0,2,1,INK],[e+3,1,1,1,INK])});
      else{var h=o.wow?4:3;[-6,4].forEach(function(e){F.push([e+ex,-1,3,h,INK],[e+ex,-1,1,1,WHITE])});if(o.wow)[-7,4].forEach(function(e){F.push([e+ex,-4,4,1,PAW])})}
      F.push([-9,3,2,2,'#e58a6a'],[8,3,2,2,'#e58a6a']);
    }else [-6,4].forEach(function(e){F.push([e,-1,3,3,INK],[e,-1,1,1,WHITE])});
    F.push([-2+ex,2,5,2,NOSE],[-1+ex,4,3,1,NOSE]);if(!o.pie)F.push([-1+ex,2,1,1,'#8a8797']);
    if(o.lick)F.push([-1+Math.round(Math.sin(t*9)*3),6,3,3,'#e8647c']);
    else if(o.chew)F.push([-1+ex,6+(K.t*7%2<1?1:0),3,1,INK]);
    else if(o.laugh||o.wow)F.push([-2+ex,6,5,2,'#7a2338'],[-1+ex,8,3,1,'#e8647c']);
    else F.push([-2+ex,6,1,1,INK],[-1+ex,7,3,1,INK],[2+ex,6,1,1,INK]);
    P.stamp(CX,y,F);
    var h2=o.hop||0;
    P.show(x-CX,by+2-FY-h2);
    if(wears&&K.topCan)K.ctx.drawImage(K.topCan,0,12,22,20,x-10,by-58-h2+Math.round((1-(o.s||1))*46),22,20);          /* the duck moved to his hat */
  }

  /* ---------- the box with the button ---------- */
  /*            snake bananas name dark box  the end  cake  balloon */
  var press=-9,prank=-1,since=-99,LONG=[3,9,3.2,3.4,4.4,4.6,4.6,5.2],WAIT=[1900,2300,2100,2700,4100,2700,900,700],STILL=[1.2,2,1,1.4,1.7,1.2,1.2,1.6],ORDER=[0,6,1,2,3,7,4,5],still=false;                         /* 6: the cake, 7: he turns into a balloon */
  function on(n){if(prank!==n)return -1;if(K.reduce)return still?STILL[n]:-1;var T=K.t-since;return T>=0&&T<LONG[n]?T:-1}
  function boxAt(){                                                                 /* prank 5: the box grows legs and runs away */
    var T=on(4);if(T<0)return 0;var far=K.W-K.footX+24,peek=far-24;             /* off it goes, peeks back in, hides again, and comes home */
    return T<.45?0:T<1.25?K.ease((T-.45)/.8)*far:T<1.9?far:T<2.15?far-(far-peek)*K.ease((T-1.9)/.25):T<2.75?peek:T<2.9?peek+(far-peek)*K.ease((T-2.75)/.15):T<3.2?far:T<4.1?(1-K.ease((T-3.2)/.9))*far:0;
  }
  function box(t){
    var dx=boxAt(),x=Math.round(K.footX+17+dx),y=K.footY+1,T=on(4),run=T>.45&&T<4.1&&!(T>2.15&&T<2.75),up=T>=0&&T<LONG[4]-.1?Math.round(3*K.clamp(T*8,0,1)*K.clamp((4.3-T)*6,0,1)):0,snake=on(0);
    if(up){var st=run?Math.sin(t*26):0;K.px(x-6+Math.round(st*3),y-up,2,up+1,'#e9b98f');K.px(x+5-Math.round(st*3),y-up,2,up+1,'#e9b98f');K.px(x-7+Math.round(st*3),y+1,4,1,INK);K.px(x+5-Math.round(st*3),y+1,4,1,INK)}
    else{K.ctx.globalAlpha=.4;K.px(x-12,y,25,1,'#1d1638');K.ctx.globalAlpha=1}
    y-=up;
    /* prank 1: a spring snake that shoots out, wobbles, and slides back */
    if(snake>=0){
      var ht=snake<.16?K.out(snake/.16)*46:snake<2.35?36+Math.cos((snake-.16)*15)*10*Math.exp(-(snake-.16)*2.6):Math.max(0,(2.85-snake)/.5*36),i,k,cx,amp=K.clamp(snake*4,0,1)*(3.4+Math.sin(snake*3));
      var wave=function(k){return x+Math.round(Math.sin(k*4.6-snake*5.5)*amp*K.clamp(k*1.6,0,1))};
      for(i=0;i<ht;i++){cx=wave(i/36);K.px(cx-5,y-20-i,11,1,INK)}
      for(i=0;i<ht;i++){k=i/36;cx=wave(k);var z=Math.floor(i/3)%2;K.px(cx-4,y-20-i,9,1,z?'#7fd86a':'#4fa545');K.px(cx+2,y-20-i,3,1,z?'#5fb84e':'#3a8534');K.px(cx-3,y-20-i,1,1,z?'#b6f29a':'#7fd86a')}
      if(ht>5){
        var hx=wave(ht/36),hy=Math.round(y-23-ht);
        if(snake%.8<.42){K.px(hx-13,hy+1,6,1,RED);K.px(hx-14,hy,1,1,RED);K.px(hx-14,hy+2,1,1,RED)}
        K.px(hx-7,hy-5,15,9,INK);K.px(hx-6,hy-7,13,12,INK);K.px(hx-6,hy-4,13,7,'#7fd86a');K.px(hx-5,hy-6,11,10,'#7fd86a');K.px(hx+4,hy-4,3,7,'#5fb84e');K.px(hx-4,hy-6,5,1,'#b6f29a');
        K.px(hx-5,hy-4,4,4,WHITE);K.px(hx+1,hy-4,4,4,WHITE);K.px(hx-5,hy-3,2,2,INK);K.px(hx+1,hy-3,2,2,INK);K.px(hx-5,hy+2,9,1,'#2c6b2c');
      }
    }
    K.px(x-12,y-19,25,20,INK);K.px(x-11,y-18,23,18,BOX);K.px(x+7,y-18,5,18,BOX2);K.px(x-11,y-18,23,1,BOX3);
    K.px(x-10,y-15,21,13,'#f7f0d8');K.px(x-10,y-2,21,1,'#cbbf98');if(prank===5&&on(5)>=0||ORDER[n]===5){K.text('OKAY',x-7,y-14,'#256b3a');K.text('PRESS',x-9,y-8,'#256b3a')}else{K.text("DON'T",x-9,y-14,'#7a2030');K.text('PRESS',x-9,y-8,'#7a2030')}
    /* the button; with the snake outside, the lid hangs open on its hinge */
    if(snake>=0&&snake<2.85){for(i=0;i<9;i++){K.px(x+11+Math.floor(i*.45),y-19-i,4,1,INK);K.px(x+12+Math.floor(i*.45),y-19-i,2,1,'#c9cbd6')}K.px(x+16,y-28,6,8,INK);K.px(x+17,y-27,4,6,RED);K.px(x+20,y-27,1,6,RED2);K.px(x+17,y-27,1,3,'#ff8a86')}
    else{var dn=t-Math.max(press,btn.poke)<.2?2:0;K.px(x-8,y-21,17,3,INK);K.px(x-7,y-20,15,2,'#c9cbd6');K.px(x-6,y-26+dn,13,6-dn,INK);K.px(x-5,y-27+dn,11,1,INK);K.px(x-5,y-25+dn,11,5-dn,RED);K.px(x-4,y-26+dn,9,1,'#ff8a86');K.px(x+3,y-25+dn,3,5-dn,RED2);K.px(x-3,y-25+dn,2,1,'#ffd0cc')}
    if(T>=0&&up){K.px(x-5,y-23,2,2,WHITE);K.px(x+3,y-23,2,2,WHITE);K.px(x-4,y-22,1,1,INK);K.px(x+4,y-22,1,1,INK)}
  }

  /* prank 2: bananas */
  var BAN=K.sprite(['......kk','.....kbk','....kyk.','...kyyk.','kkkyyyk.','kyyyyk..','.kyyk...','..kk....'],{k:'#3a2c12',y:'#f7d64a',b:'#8a6a2a'}),pile=[],heap={},fedAt=-99;
  function rest(x){var b=Math.round(x/7);heap[b]=(heap[b]||0)+1;return[x,K.footY+3+(heap[b]*5%9)-Math.floor(heap[b]/3)*3]}
  function bananas(){
    pile=[];heap={};var from=K.small?K.under-6:-10,left=K.footX-38,wide=K.W-left-4,n=K.small?26:40;                 /* never across the name or the text */
    for(var i=0;i<n;i++)(function(i){
      var x=left+K.noise(i*3.7)*wide;if(Math.abs(x-(K.footX+17))<13||Math.abs(x-(K.footX-17))<9)x+=i%2?17:-15;x=K.clamp(x,left-4,K.W-6);
      var to=rest(x);if(K.reduce){pile.push([to[0],to[1],i%2]);return}
      K.fly({a:[x,from],b:to,arc:0,time:.5,delay:K.noise(i*9.1)*1.1,draw:function(a,b,k){K.ctx.globalAlpha=K.clamp(k*6,0,1);K.put(BAN,a-4,b-8,i%2);K.ctx.globalAlpha=1},done:function(){K.fly({a:to,b:[to[0]+(i%5-2),to[1]],arc:5,time:.22,draw:function(a,b){K.put(BAN,a-4,b-8,i%2)},done:function(){pile.push([to[0]+(i%5-2),to[1],i%2]);pile.sort(function(a,b){return a[1]-b[1]})}})}});
    })(i);
  }
  /* one lands on his hat, slides into his paw, and gets eaten */
  function snack(T,x,hop){
    if(T<.75||T>3.6)return;var top=K.footY-BH-44;
    if(T<1)K.put(BAN,x-4,top-26+26*Math.min(1,(T-.75)/.2));
    else if(T<1.5)K.put(BAN,x-4,top-hop);
    else{var k=K.ease((T-1.5)/.3),bite=T>2.1?Math.min(3,Math.floor((T-2.1)/.45)+1):0;K.ctx.save();K.ctx.beginPath();var bx=Math.round(x-4+10*k),by=Math.round(top+19*k);K.ctx.rect(bx,by+bite*2.4,9,9);K.ctx.clip();K.put(BAN,bx,by);K.ctx.restore()}
  }
  function drawPile(front){
    var T=on(1);if(T<0){if(!K.reduce)pile=[];return}
    pile.forEach(function(p,i){if((p[1]>K.footY+5)!==front)return;var gone=K.reduce?0:K.clamp((T-7.4-i*.03)*3,0,1);if(gone>=1)return;K.ctx.globalAlpha=1-gone;K.put(BAN,p[0]-4,p[1]-8,p[2])});K.ctx.globalAlpha=1;
  }
  /* prank 3: the name turns over, and back */
  var turned=null,face=0;
  function flip(){
    var s=bigName.style;K.hat.style.opacity=0;                                    /* the duck waits until it is over */
    if(!K.reduce)s.transition='transform .5s cubic-bezier(.5,0,.3,1.25)';s.transform='rotate(180deg)';
    turned=K.after(2000,function(){
      if(K.reduce){upright();return}
      s.transform='rotate(360deg)';turned=K.after(560,upright);
    });
  }
  function upright(){K.cancel(turned);turned=null;bigName.style.transition='none';bigName.style.transform='';K.hat.style.opacity=''}
  /* everything back to normal, at once (the window got too small, or the day is over) */
  function calm(){upright();lamp(1);wears=false}
  /* prank 4: lights out, only eyes */
  var words=[bigName].concat([].slice.call(document.querySelectorAll('.hero .prompt,.hero .role,.hero .goal,.hero .hl'))),wears=false;
  function lamp(v){words.forEach(function(e){e.style.transition=v===1||K.reduce?'':'opacity .08s';e.style.opacity=v===1?'':v})}
  function off(){var T=on(3);return T<0?0:T<.1?1:T<.2?0:T<2.35?1:T<2.42?0:T<2.5?1:0}
  var was=0;
  function dark(t){
    var v=off();if(v!==was){was=v;lamp(v?.1:1);if(!v&&on(3)>2)wears=true}
    drawPile(true);if(on(1)>=0)snack(on(1),K.footX-17+RIDE,hopNow);
    if(!v)return;
    var c=K.ctx;c.globalAlpha=.97;c.fillStyle='#0b0b0c';c.fillRect(0,0,K.W,K.H);c.globalAlpha=1;
    var T=on(3),x=K.footX-17+RIDE,y=K.footY-BH-26;
    /* his eyes first, then more and more eyes in the dark. Who are they? */
    if(T>.55){var bl=T%1.3>1.2,lk=T>1.2&&T<1.6?-1:T>1.6?1:0;[-7,4].forEach(function(q){if(bl)K.px(x+q,y+1,5,1,WHITE);else{K.px(x+q,y-1,5,4,WHITE);K.px(x+q+2+lk,y,2,2,INK)}})}
    [[-52,-7,GOLD,4],[13,-9,'#ff9b9b',3],[32,-34,'#9df0e6',3],[-44,-48,'#d8b6ff',3],[24,-62,GOLD,2],[-42,-68,'#ff9b9b',2]].forEach(function(e,i){
      var at=.95+i*.19;if(T<at||(T-at)%1.1>1)return;var ex=K.footX+e[0],ey=K.footY+e[1],s=e[3];
      if(K.small&&(ey<K.under+4||ex<4))return;K.px(ex,ey,s,s,e[2]);K.px(ex+s+2,ey,s,s,e[2]);if(s>2){K.px(ex+1,ey+1,1,s-2,INK);K.px(ex+s+3,ey+1,1,s-2,INK)}
    });
  }

  /* ---------- one picture ---------- */
  var laughAt=-9,laughFor=0,hopNow=0;
  function scene(t){
    var a=on(0),b=on(1),c=on(2),d=on(3),e=on(4),f=on(5),L=t-laughAt>=0&&t-laughAt<laughFor,o={look:0},x,cake=on(6),air=on(7);
    if(!K.reduce)RIDE=Math.round(Math.sin(t*.8)*3);x=K.footX-17+RIDE;o.tilt=K.reduce?0:-Math.cos(t*.8)*.05;
    o.look=t%6<1.6?.9:t%6>4.4?-.9:0;
    if(t-press<.35)o.look=1;
    if(a>=0&&a<.7){o.wow=true;o.arms=.9;o.hop=K.jump(since,9,.6);o.look=1}
    if(b>=0){o.look=0;if(b<.75)o.wow=true;if(b>.95&&b<1.2)o.s=.9;if(b>1.5&&b<3.5){o.arms=.62;if(b>2.1)o.chew=true}}
    if(c>=0&&c<1.2){o.look=-1;o.wow=true}
    if(d>2.5||(K.reduce&&d>=0))o.wow=d<3;
    if(f>=0){                                                                      /* the end: he takes a bow, twice */
      var q=f<1.5?f:f-1.5;if(f<3&&q>.25&&q<1.25){var bw=Math.sin((q-.25)*Math.PI);o.bow=K.ease(bw*1.4);o.arms=.55*bw}else o.arms=.9;o.laugh=true
    }
    if(e>=.5&&e<3.2){o.look=1;o.wow=true;o.arms=.7+Math.sin(t*16)*.2;o.hop=Math.abs(Math.sin(t*9))*3}
    if(e>=2.15&&e<2.75){o.arms=0;o.hop=0;o.wow=false}
    if(L){o.laugh=true;o.arms=.35;o.look=0;o.wow=false}
    if(e>=.5&&e<3.2)o.run=true;
    /* the cake flies out of the box, right into his face */
    if(cake>=0){if(cake<.55){o.wow=true;o.look=1}else{o.look=0;o.pie=cake<2?1:K.clamp(1-(cake-2)/1.5,0,1);o.lick=cake>1.9&&cake<3.6;if(cake<.75)o.tilt=-.12;if(o.pie<.03)o.pie=0}}
    /* he gets round, goes up like a balloon, and all the air comes out */
    var puff=0;
    if(air>=0){var room=Math.max(5,Math.min(20,K.footY-BH-50-(K.ctaRight<K.footX-36?6:K.under+2)));
      puff=air<.7?K.ease(air/.7):air<3.1?1:Math.max(0,1-(air-3.1)/.8);o.fat=puff;o.wow=air<3.9;o.arms=puff*.45;o.look=0;
      o.hop=air<.6?0:air<3.1?room*K.ease((air-.6)/1.1)+Math.sin(air*3)*1.2*K.clamp(air-.6,0,1):room*(1-K.ease((air-3.1)/.9));o.hop=Math.max(0,o.hop);
      if(air>3.1&&air<3.95){x+=Math.round(Math.sin(air*24)*5*puff);o.tilt=Math.sin(air*24)*.22;if(Math.random()<.5)K.burst(x+12,K.footY-BH-8-o.hop,2,{cols:[WHITE,'#cfe6ff'],vx:20,vy:-14,vr:6,g:0,life:.5})}
    }
    var J=K.leap(Math.max(coon.spoke,coon.poke),6);if(!o.hop){o.hop=J.h;o.s=J.s}
    lights(t);drawPile(false);ball(K.footX-17+RIDE);box(t);bear(x,o);hopNow=o.hop||0;
    if(cake>=.12&&cake<.55){var ck=(cake-.12)/.43;pie(K.footX+17+(x+1-K.footX-17)*ck,K.footY-24+(-BH-2+4)*ck-Math.sin(ck*3.14)*16,ck)}
    K.shift(coon,RIDE);K.lift(coon,o.hop||0);
  }
  /* a small cream cake with a cherry */
  function pie(x,y,k){x=Math.round(x);y=Math.round(y);K.px(x-6,y-3,13,8,INK);K.px(x-5,y+1,11,3,'#d99a4e');K.px(x-5,y+3,11,1,'#a86c30');K.px(x-6,y-2,13,3,'#fff6e6');K.px(x-4,y-4,9,2,'#fff6e6');K.px(x-5,y,11,1,'#cfc6dc');K.px(x-1,y-6,3,3,RED);K.px(x-1,y-6,1,1,'#ffb0a6')}
  function duck(q,t,k){
    if(K)K.hat.style.opacity=wears||turned?0:'';
    var body,sq=k<.35?Math.round(Math.sin(k/.35*Math.PI)*3):0,bob=!K.reduce&&t%4<.5?1:0,y=31,Y='#ffd84d',Y2='#e0a92f',D='#2a2210';
    body=[6,11,13,15,15,15,14,12];
    q(1,y-10+sq,4,3,D);body.forEach(function(v,i){if(i>=sq)q(10-Math.floor(v/2)-1,y-7+i,v+2,1,D)});q(5,y+1-1,10,1,D);
    q(2,y-9+sq,2,3,Y);body.forEach(function(v,i){if(i>=sq&&i<7)q(10-Math.floor(v/2),y-7+i,v,1,i>4?Y2:Y)});q(7,y-5+sq,6,2,Y2);q(8,y-3+sq,4,1,Y2);
    var h=y-17+sq*2-bob,hd=[5,7,9,9,9,9,8,7,7,7];
    hd.forEach(function(v,i){q(12-Math.floor(v/2)-1,h+i,v+2,1,D)});q(10,h-1,5,1,D);
    hd.forEach(function(v,i){q(12-Math.floor(v/2),h+i,v,1,Y)});q(10,h+1,2,1,'#fff0a8');q(9,h+2,1,2,'#fff0a8');
    q(14,h+3,2,2,D);q(14,h+3,1,1,'#fff');q(16,h+5,5,k<.6?4:3,D);q(16,h+5,4,1,'#f59a3c');q(16,h+6+(k<.6?1:0),3,1,'#d4702a');
  }

  /* ---------- words and clicks ---------- */
  var chat=K.turns(["Don't press it!","I'm totally serious!","It does nothing. Trust me!","Happy April Fools' Day!"]),n=0,
      LINES=[["Surprise!"],["Free bananas!"],["Oops! The name fell over!"],["Who turned off the light?","And why is there a duck on me?"],["Come back, box!","I think it's scared of you."],["Thank you! Thank you!","Happy April Fools' Day!"],["Mmm. Vanilla."],["I feel a bit round."]];
  K.on(coon,function(){K.say(coon,chat())});
  K.on(btn,function(){
    if(prank===5||wears){wears=false;K.hat.style.opacity=''}
    K.busy=true;K.quiet();press=K.t;
    K.after(150,function(){
      prank=ORDER[n];n=(n+1)%8;since=K.t;still=true;var end=prank,at=since;
      if(prank===0)K.burst(K.footX+17,K.footY-24,26,{cols:[RED,TEAL,GOLD,'#c9a2ff'],vx:60,vy:30,life:1.2});
      if(prank===6&&!K.reduce)K.after(550,function(){if(on(6)>=0)K.burst(K.footX-17+RIDE,K.footY-BH-26,22,{cols:['#fff6e6','#cfc6dc'],wide:14,vx:60,vy:6,vr:22,g:90,life:.6})});
      if(prank===1)bananas();
      if(prank===2)flip();
      if(prank===5)[-46,34].forEach(function(dx,i){for(var j=0;j<4;j++)K.after(100+j*420+i*200,function(){K.burst(K.footX+dx,K.footY,22,{cols:[RED,TEAL,GOLD,'#c9a2ff',WHITE],vx:46,vy:44,vr:34,wind:i?-14:14,life:1.5,draw:function(x,y,b){K.px(x,y,b.i%2+1,(b.l*9|0)%2+1,b.c)}})})});
      K.show(prank===6?3700:prank===7?1500:WAIT[prank],LINES[prank].map(function(w,i,all){return[coon,w,i===all.length-1&&end<5?function(){laughAt=K.t;laughFor=1.5}:0]}),function(){
        if(K.reduce)K.after(2500,function(){if(prank===end)still=false;if(end===1)pile=[]});
      });
    });
  });
  K.start();
}
