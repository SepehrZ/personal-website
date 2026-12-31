/* Canada Day, the maple tree version: a lumberjack wants to cut a maple tree, a beaver says no, a mounted police officer
   sits on a moose with sunglasses, a goose flies by, and a yellow biplane pulls the flag across the sky. */
import {kit} from './kit';
export function start(){
  var INK='#12131f',WHITE='#ffffff',RED='#e5383f',RED2='#a8242f',RED3='#ff7a6b',GOLD='#ffd35c',SKIN='#f3c39c',SKIN2='#d9976f',GING='#d9742e',GING2='#ac5220',JEAN='#4d6fae',JEAN2='#38538a',BOOT='#7a4a2c',TOQ='#3f9a5c',TOQ2='#2c7044',CREAM='#f6efe0',STEEL='#d3d9e4',STEEL2='#8f98a8',WOOD='#c08a52',WOOD2='#8d5f36',
      M1='#8c6650',M2='#6d4d3d',M3='#4e362c',M4='#b08a6c',A1='#e3c594',A2='#bd9a68',B1='#a8703f',B2='#86552f',B4='#c99762',T1='#7a5a4a',T2='#5c4339',TAN='#d0a263',TAN2='#a17a45',NAVY='#26304f',N1='#4a5069',N2='#363b50',G1='#9a7a5a',G2='#6f553f',G3='#cdb592',Y1='#ffd23f',Y2='#e09f24',Y3='#fff0a0';
  var JACK=-34,BEAVER=17,MOOSE=38;                                                            /* the first two: from the tree. The moose: from the left side of the page */
  function land(x,K){return Math.round(K.footY+K.drop(x)+Math.sin(x*.09)*.7)}
  var K=kit({
    cls:'canada',color:'#ff9a94',foot:[48,58],flat:function(K){return K.small?-9999:-52},strip:[9,25],narrow:315,low:42,             /* narrow: a page with fewer dots than this gets the flat ground, the pond needs the space */
    tall:[50,44],head:5,ground:land,
    boxes:function(K){return[[K.footX-30,K.footY-88,K.footX+30,K.footY+4],[K.footX-49,K.footY-66,K.footX+46,K.footY+4],[MOOSE-30,(K.small?K.footY:K.H-25)-84,MOOSE+46,K.H]]},
    keep:function(K){return[[K.footX+JACK-8,K.footY-52,K.footX+JACK+14,K.footY-28],[K.footX+BEAVER-9,K.footY-34,K.footX+BEAVER+9,K.footY-14],[MOOSE-16,land(MOOSE,K)-84,MOOSE+8,land(MOOSE,K)-56],[MOOSE+16,land(MOOSE,K)-52,MOOSE+44,land(MOOSE,K)-28]]},
    air:{many:.7,speed:6,sway:9,wind:-3,draw:function(x,y,big,on,i){var c=['#ff8a4c','#e5383f','#ffc14d'][i%3];if(big){K.px(x-1,y,3,1,c);K.px(x,y-1,1,3,c);if(on)K.px(x+1,y+1,1,1,c)}else K.px(x,y,on?2:1,1,c)}},
    still:back,
    place:function(K){
      band=null;K.area(goose,0,0,48,20);pondAt(K);K.area(baby,pool.x+pool.swim-10,pool.y-15,20,20);var hl=K.hero.querySelector('.hl'),hx=MOOSE+52;
      if(hl){hl.style.left=hx*K.S+'px';hl.style.bottom=(K.H-land(hx+16,K)+8)*K.S+'px';
        hl.style.visibility='';var A=hl.getBoundingClientRect(),C=K.hero.querySelector('.cta').getBoundingClientRect();      /* no space next to the button: better not there than on top of it */
        if(A.right>C.left-12&&A.top<C.bottom+6)hl.style.visibility='hidden'}      /* the two small lines stand next to the moose */
      K.area(maple,K.footX-25,K.footY-86,50,78);K.area(jack,K.footX+JACK-13,K.footY-57,27,58);moose.over=K.S<2?2:11;K.area(moose,MOOSE-26,land(MOOSE,K)-66,70,67);K.area(mount,MOOSE-26,land(MOOSE,K)-82,36,48);K.area(plane0,0,0,52,30);K.area(beaver,K.footX+BEAVER-10,K.footY-36,21,37);
    },
    sky:sky,back:pond,draw:scene,
    top:{word:'Yum!',label:'Pancakes on the name. Press for one more',click:function(){stack=stack>=5?2:stack+1},draw:pancakes}
  });
  if(!K)return;
  var maple=K.button('maple','The maple tree. Press to see the lumberjack try to cut it'),jack=K.button('jack','Lumberjack in a plaid shirt. Press to talk to him',{head:13,side:[-2,30],rside:[30,2],hop:4}),
      moose=K.button('moose','Moose with sunglasses. Press to touch him, if you dare',{head:67,hop:2}),mount=K.button('mountie','Mounted police officer on the moose. Press to talk to him',{head:22,rside:[46,2],hop:4}),beaver=K.button('beaver','Beaver. Press to hear him',{head:10,rside:[24,-2],hop:6});

  var goose=K.button('goose','Canada goose of the air force. Press to see her roll',{head:24,side:[-7,1],hop:0}),
      say5=K.turns(["Royal Canadian Air Force. Honk!","Goose One to base: send bread.","This is your captain honking.","Enemy picnic spotted, eh?","No-fly zone? I AM the no-fly zone.","Radio check: honk, honk. Over.","Sorry, bud! Wrong lane.","Top speed: very angry.","South for winter? I'm on duty!"]);goose.hidden=true;goose.over=12;
  /* the pilot. In a chase he says the first line, and the goose behind him answers */
  var plane0=K.button('plane','Yellow plane with the flag of Canada. Press to hear the pilot',{head:26,rside:[56,11],hop:0}),
      say7=K.turns(["Happy Canada Day, eh?","Happy birthday, Canada!","One flag, coming through!","Please hold on to your toques.","Snack today: maple syrup.","On your left: trees. On your right: trees."]),
      chase=K.turns([["What a nice, quiet sky!","Pull over! This sky is mine!"],["Happy Canada Day, goose!","HONK! Licence and bread, please."],["Is something behind me?","Yes. The boss of this sky."],["Sorry, just passing through!","Sorry? Say it louder, bud."],["Look at my big flag!","Look at my big beak!"],["I think I'm lost, eh.","You're lost in MY sky."]]);plane0.hidden=true;plane0.over=2;
  var baby=K.button('baby','Baby beaver in the pond. Press to see it jump',{head:10,rside:[22,-6],side:[-4,5],hop:0});
  mount.over=7;moose.over=11;moose.bub.style.maxWidth='150px';beaver.bub.style.maxWidth='118px';jack.bub.style.maxWidth='140px';

  /* ---------- far away: the Rocky Mountains and a forest ---------- */
  function pine(q,x,y,h,c,l){
    for(var i=0;i<h;i++){var w=Math.max(0,Math.round(i*.24+((i%4)-1.5)*.7));q(x-w,y-h+i,w*2+1,1,c);if(i%4===3)q(x-w,y-h+i,Math.max(1,w-1),1,l)}
    q(x,y-h-1,1,2,c);
  }
  function back(q,s,K){
    var x,y,fx=K.footX,fy=K.footY,a=Math.max(K.flatX,K.goalRight-4),fade=function(x){return K.clamp((x-a)/40,0,1)};
    /* one calm mountain: wide, with a soft top and small steps on its sides, light from the left, a snow cap with a zigzag edge. The whole top is visible between the tree and the end of the page */
    function peak(px,h,w,C){
      var zig=[0,2,4,6,4,2,1,3,5,3,1,0,2,5,7,5,3,1];
      for(x=-w;x<=w;x++){
        var X=px+x,v=Math.abs(x+Math.sin(x*.33+1)*1.6),top=fy-Math.round(h*(1-Math.sqrt(v*v+14)/w)+Math.sin(x*.55)*.8);if(X<fx+3||X<a&&fy-h<K.goalUnder+2)continue;                    /* it may only pass under the text, never behind it */
        for(y=top;y<fy;y++){
          var d=y-(fy-h),lit=x<Math.round(Math.sin(d*.22)*2+d*.1),snow=d<h*.3+zig[(x+90)%18];
          if(y>fy-10&&K.dither(X,y)>(fy+2-y)/12)continue;
          q(X,y,1,1,snow?(lit?C[0]:C[1]):lit?C[2]:C[3]);
        }
      }
    }
    var mx=fx+(K.small?33:39);peak(mx+27,30,38,['#7484ab','#54648d','#293860','#202e50']);peak(mx,48,50,['#cfdaf0','#8b9cc4','#3a4c7c','#293a62']);
    for(x=-90;x<110;x+=7){var X=fx+x+Math.round(K.noise(x)*4);if(X>a+5)pine(q,X,fy+1,Math.round((12+K.noise(x*1.7)*9)*(.4+.6*fade(X))),'#16303a','#22505a')}
    /* the meadow, over the whole page */
    K.hill(q,['#7cc56e','#4c9a5a','#2f7049','#1f5039','#173d30'],function(x){return land(x,K)},true,.972);
    /* red leaves on the grass */
    for(x=0;x<K.W;x++)if(K.noise(x*9.7)>.9){var c=['#e5383f','#ff8a4c','#ffc14d'][x%3];y=land(x,K)+2+Math.floor(K.noise(x*4.1)*7);q(x-1,y,3,1,c);q(x,y-1,1,2,c)}
    /* an old stump where the hill goes down */
    var sx=Math.round(K.flatX-14);if(sx>26&&!K.small){y=land(sx,K);q(sx-7,y-7,15,9,INK);q(sx-6,y-6,13,8,'#7a5238');q(sx-6,y-6,3,8,'#94684a');q(sx+4,y-6,3,8,'#573826');q(sx-6,y-8,13,3,INK);q(sx-6,y-8,13,2,'#e6bd86');q(sx-3,y-8,7,1,'#c4925c');q(sx-8,y+1,3,2,'#7a5238');q(sx+7,y+1,3,2,'#573826')}
  }

  /* ---------- the beaver pond, where the hill ends: a dam and a house made of sticks, and a baby beaver ---------- */
  var pool={x:0,y:0,w:30,h:6,home:0,swim:0},house=null;
  function pondAt(K){
    if(K.small){var l=MOOSE+8,q=K.footX+18;pool={x:Math.round((l+q)/2),y:K.footY+27,w:Math.min(70,Math.round((q-l)/2)),h:9};pool.home=Math.max(MOOSE+52-pool.x+(K.W>230?14:0),-Math.round(pool.w*.6));pool.swim=Math.max(pool.home+34,pool.w*.45);return}
    var x=Math.round(K.flatX),low=K.H-K.lowH-3;while(x>70&&land(x,K)<low)x--;
    var left=MOOSE+50,w=Math.round(Math.min(54,(x+16-left)/2));pool={x:x+16-w,y:0,w:w,h:9};pool.y=land(pool.x-10,K)+12;pool.home=Math.round(w*.5);pool.swim=-w*.36;
  }
  /* one round stick: light above, dark below, pale cut ends */
  function stick(q,x,y,a,l,k){
    var C=[['#c99463','#9a6b45','#5e3f2a'],['#b07f55','#80573a','#4c3323'],['#dcaa78','#b07f55','#6e4a32']][k%3],n=Math.round(l),i,X,Y,ca=Math.cos(a),sa=Math.sin(a);
    for(i=-1;i<=n;i++){X=Math.round(x+ca*(i-n/2));Y=Math.round(y+sa*(i-n/2));q(X,Y-2,1,5,INK)}
    for(i=0;i<n;i++){X=Math.round(x+ca*(i-n/2));Y=Math.round(y+sa*(i-n/2));var end=i<1||i>n-2;q(X,Y-1,1,1,end?'#f0cf9f':C[0]);q(X,Y,1,1,end?'#e3b985':C[1]);q(X,Y+1,1,1,end?'#c99463':C[2])}
  }
  function build(){
    var g,q=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)},i,c;
    /* the house: a dome of sticks. 24,30 = the middle of its foot */
    house=document.createElement('canvas');house.width=48;house.height=34;g=house.getContext('2d');
    for(i=-19;i<=19;i++){var t=Math.round(15*Math.sqrt(1-i*i/380));q(24+i,29-t,1,t+2,INK);if(Math.abs(i)<19)q(24+i,30-t,1,t,i<-8?'#5e4230':i<8?'#503626':'#3d2a1f')}
    [[20,12,-1.15,8,1],[28,12,1.2,8,0],[14,17,-.62,10,0],[34,17,.62,10,1],[24,16,-.04,13,2],[10,22,-.5,10,1],[38,22,.5,10,0],[17,21,-.16,14,0],[31,21,.15,14,2],[8,27,-.14,12,2],[40,27,.14,12,1],[24,25,.03,14,1]].forEach(function(s){stick(q,s[0],s[1],s[2],s[3],s[4])});
    for(i=-5;i<=5;i++){c=Math.round(6.4*Math.sqrt(1-i*i/31));q(24+i,30-c,1,c+1,i===-5||i===5?INK:'#120d10')}
  }
  function pond(t){
    var p=pool,x,y,T=K.reduce?.7:t,W=p.w,h=p.h,hx=p.x+Math.round(p.home),hy=p.y-Math.round(h*.25);if(!house)build();
    for(x=-W-2;x<=W+2;x++){
      var e=h*Math.sqrt(Math.max(0,1-x*x/(W*W)))+Math.sin(x*.21)*.6,X=p.x+x;if(Math.abs(x)>W||e<.7)continue;
      for(y=Math.round(-e);y<=Math.round(e);y++){
        var Y=p.y+y,up=y+e,dn=e-y;if(Y>=K.H)break;
        K.px(X,Y,1,1,up<1.6?'#143252':up<3.2?'#1c4a75':dn<1.6?'#4a9bcb':dn<3.6?'#2f78ae':'#25659d');
      }
      K.px(X,p.y-Math.round(e)-1,1,1,'#1f5039');K.px(X,p.y+Math.round(e)+1,1,1,'#7cc56e');K.px(X,p.y+Math.round(e)+2,1,1,'#4c9a5a');
    }
    /* light on the water: a few long lines that move slowly */
    for(var i=0;i<4;i++){
      var ly=p.y-h+4+i*4.1%(h*1.6),half=W*Math.sqrt(Math.max(0,1-Math.pow((ly-p.y)/h,2)))-9;if(half<6)continue;
      var lx=p.x+((K.noise(i*3.3)*2-1)*half+Math.sin(T*.5+i)*3),n=4+Math.round(K.noise(i)*5+Math.sin(T*1.1+i*2)*1.5);K.px(lx-n/2,ly,n,1,i%3?'#5aa9d6':'#a9dcf2');
    }
    /* the house: first its shape in the water, then itself, then a line of light where it touches the water */
    for(y=1;y<7;y++){var w=Math.round(18-y*1.7+(K.reduce?0:Math.sin(T*2+y)));K.ctx.globalAlpha=.42;K.px(hx-w,hy+y,w*2,1,'#1f1a22')}K.ctx.globalAlpha=1;
    K.ctx.drawImage(house,hx-24,hy-30);for(x=-20;x<=20;x+=1)if((x+Math.floor(T*4)+40)%5<3)K.px(hx+x,hy+1,1,1,'#a9dcf2');
    swimmer(t);
  }
  /* the baby swims up and down. A click: a jump out of the water */
  var KP=K.puppet(34,30,[B1,B2,B4,T1,WHITE],INK),jumpAt=-99;
  function swimmer(t){
    var p=pool,span=K.small?Math.min(6,p.w*.12):p.w*.2,u=K.reduce?.3:(t*.1)%2,go=u<1,k=go?K.ease(u):1-K.ease(u-1),x=p.x+p.swim+(k*2-1)*span,y=p.y+(K.small?1:2),J=(t-jumpAt)/.85,fly=J>0&&J<1&&!K.reduce,up=fly?Math.sin(J*Math.PI)*19:0,bob=K.reduce?0:Math.sin(t*3)*.7,B=KP.blob,d=go?1:-1;
    KP.begin(!go);if(fly)KP.turn(16,18,(J-.5)*1.3);
    if(fly){B(9,20,6.4,5,B1);B(10,22,4,3,B4);KP.line([4,20,-1,17],4,T1)}else B(7,21,6.6,3.6,B1);
    B(13,8,2.6,2.6,B2);B(21,7.6,2.4,2.4,B2);B(18,14,8,6.8,B1);B(22.6,16.4,4.6,3.4,B4);
    KP.stamp(17,13,t-gladAt<2.6&&t>=gladAt||fly?[[-1,0,1,1,INK],[0,-1,1,1,INK],[1,0,1,1,INK]]:[[-1,-1,2,3,INK],[-1,-1,1,1,WHITE]]);KP.stamp(23,13,fly?[[-1,0,1,1,INK],[0,-1,1,1,INK],[1,0,1,1,INK]]:[[-1,-1,2,3,INK],[-1,-1,1,1,WHITE]]);
    KP.stamp(24,16,[[-1,-1,3,2,INK]]);KP.stamp(24,19,[[-2,-1,4,1,INK],[-1,0,2,2,WHITE]]);
    KP.show(x-17,y-21-up+bob);
    if(!fly){                                                                                  /* the water in front of it, and small waves behind */
      K.px(x-d*3-9,y,20,5,'#25659d');K.px(x-d*3-8,y,18,1,'#a9dcf2');
      for(var i=0;i<3;i++){K.ctx.globalAlpha=.8-i*.22;K.px(x-d*(13+i*5)-2,y+(i%2)*2,5,1,'#a9dcf2')}K.ctx.globalAlpha=1;
    }
    babyX=x;K.shift(baby,x-p.x-p.swim);K.lift(baby,up);
  }
  var babyX=0;

  /* ---------- the maple tree ---------- */
  var LEAFC=['#ff9a5a','#f8623f','#df3a37','#b42833','#7c1c2f'],crown=null;
  function makeCrown(){
    crown=document.createElement('canvas');crown.width=72;crown.height=58;var q=crown.getContext('2d');
    var P=function(x,y,c){q.fillStyle=c;q.fillRect(x+36,y+90,1,1)};                                        /* 0,0 = the foot of the tree */
    [[0,-49,14],[-18,-52,11],[18,-52,11],[-21,-62,10],[21,-62,10],[-11,-58,13],[12,-58,13],[0,-75,12],[-12,-71,12],[13,-71,12],[1,-62,13]].forEach(function(b,n){
      var r=b[2];
      for(var y=-r-2;y<=r+2;y++)for(var x=-r-2;x<=r+2;x++){
        var a=Math.atan2(y,x),R=r+Math.sin(a*7+n*2)*1+Math.sin(a*12+n)*.7,m=Math.hypot(x,y);if(m>R)continue;
        var g=K.noise(Math.floor((x+b[0]+60)/2)*3.7+Math.floor((y+b[1]+120)/2)*11.3+n),l=(-x*.45-y*.8)/r+(g-.5)*.75,c=l>.72?0:l>.22?1:l>-.3?2:l>-.75?3:4;
        if(m>R-1.2&&y>0)c=4;P(x+b[0],y+b[1],LEAFC[c]);
      }
    });
    /* a few clear maple leaves on top */
    [[-20,-60,0],[6,-68,0],[-6,-52,1],[17,-56,0],[-9,-76,1],[14,-73,1],[2,-58,0]].forEach(function(l){['..o..','o.o.o','ooooo','.ooo.','..o..'].forEach(function(r,j){for(var i=0;i<5;i++)if(r[i]==='o')P(l[0]+i,l[1]+j,l[2]?'#ffc14d':'#ffb07a')})});
  }
  var hitAt=-99,cut=0;
  function tree(t){
    var x=K.footX,y=K.footY,H=t-hitAt,sh=H>=0&&H<.7&&!K.reduce?Math.sin(H*42)*1.6*(1-H/.7):0,i,j;if(!crown)makeCrown();
    K.ctx.globalAlpha=.3;K.px(x-17,y+1,36,2,'#0f2a20');K.ctx.globalAlpha=1;
    [[-1,-13],[1,14]].forEach(function(b){for(i=0;i<16;i++){var X=x+b[1]*i/16,Y=y-38-i*.9;K.px(X-2,Y,5,2,INK);K.px(X-1,Y,3,2,b[0]<0?'#8a6248':'#5d3f30')}});
    for(i=0;i<50;i++){
      var w=i<7?5+Math.round((7-i)*(7-i)*.09):5,Y=y-i,L=x-w,Z=x+w,d=Math.abs(i-24)<=cut*.8+.5&&cut?Math.round((cut*.8+1-Math.abs(i-24))*1.25):0;
      K.px(L-1,Y,Z-L+3,1,INK);
      for(j=L;j<=Z;j++){var u=(j-L)/(Z-L),n=K.noise((j-x)*2.3+Math.floor((i+Math.floor(K.noise(j-x)*6))/6)*5.1),c=u<.22?'#a47a5a':u<.62?'#7e5940':'#5a3c2c';if(n>.74)c=u<.4?'#7e5940':'#432b22';else if(n<.12)c='#a47a5a';K.px(j,Y,1,1,c)}
      if(d>0){K.px(L-1,Y,d,1,K.reduce?'#14202a':'#14202a');K.px(L-1+d,Y,2,1,'#f3cf98');K.px(L+1+d,Y,1,1,'#c98f58')}
    }
    /* a bucket for maple syrup */
    K.px(x+1,y-17,4,1,STEEL2);K.px(x+1,y-14,7,8,INK);K.px(x+2,y-13,5,6,'#9aa5b5');K.px(x+2,y-13,1,6,STEEL);K.px(x+2,y-13,5,1,'#b8692c');K.px(x+4,y-16,1,2,'#d98a3a');
    K.ctx.drawImage(crown,Math.round(x-36+sh),y-90);
    /* now and then one leaf comes loose */
  }
  function leafBit(x,y,b){var c=LEAFC[b.i%3];K.px(x-1,y,3,1,c);K.px(x,y-1,1,2,c);if((b.l*6|0)%2)K.px(x+1,y+1,1,1,c)}
  function leaves(n){K.burst(K.footX,K.footY-56,n,{wide:46,tall:16,vx:26,vy:-4,vr:-12,g:16,life:2.6,draw:leafBit})}

  /* ---------- the lumberjack looks to the right, to the tree. a = turn of the axe ---------- */
  var J=K.puppet(80,74,[RED,SKIN,SKIN2,GING,GING2,JEAN,JEAN2,BOOT,TOQ,TOQ2,CREAM,'#f08f7c'],INK),X2=K.puppet(80,74,[RED,RED2,SKIN,SKIN2,STEEL,STEEL2,WHITE,WOOD,WOOD2],INK),JF=68;
  function drawJack(x,o){
    var B=J.blob,L=J.line,br=K.reduce?0:Math.sin(K.t*1.9)*.45,h=-br+(o.nod||0),lean=o.lean||0,sx=Math.round(x-34),sy=Math.round(K.footY+2-JF-(o.hop||0));
    /* arms and axe. Both hands are always on the handle. While the axe goes back, it is behind his head */
    var a=o.a===undefined?-1.38:o.a,hx=o.hx===undefined?48:o.hx,hy=o.hy===undefined?48:o.hy,ux=Math.cos(a),uy=Math.sin(a),px=-uy,py=ux,Q=X2,h1=[hx-ux*4,hy-uy*4],h2=[hx+ux*3,hy+uy*3],end=o.broken?6:17;
    function open(){Q.begin();Q.stretch(34,JF,o.s||1);Q.save();Q.turn(34,54,lean)}
    function arm(sx,sy,p,c){var dx=p[0]-sx,dy=p[1]-sy,D=Math.hypot(dx,dy)||1,m=9.5,q=Math.min(D,m*2-.1),bd=Math.sqrt(m*m-q*q/4),ex=sx+dx/D*q/2+dy/D*bd*.7,ey=sy+dy/D*q/2+bd*.7;Q.line([sx,sy,ex,ey,p[0],p[1]],6,c)}
    function axe(){
      open();Q.line([hx-ux*8,hy-uy*8,hx+ux*end,hy+uy*end],2.6,WOOD);
      if(!o.broken){
        var ax=hx+ux*15.5,ay=hy+uy*15.5;                                                       /* the steel: its sharp side goes to the tree */
        Q.shape([ax-ux*2.4-px*3.4,ay-uy*2.4-py*3.4,ax+ux*2.4-px*3.4,ay+uy*2.4-py*3.4,ax+ux*2.2+px*3,ay+uy*2.2+py*3,ax+ux*5.4+px*7.6,ay+uy*5.4+py*7.6,ax-ux*5.4+px*7.6,ay-uy*5.4+py*7.6,ax-ux*2.2+px*3,ay-uy*2.2+py*3],STEEL2);
        Q.shape([ax-ux*2.4-px*3.4,ay-uy*2.4-py*3.4,ax+ux*2.4-px*3.4,ay+uy*2.4-py*3.4,ax+ux*2.2+px*1.6,ay+uy*2.2+py*1.6,ax-ux*2.2+px*1.6,ay-uy*2.2+py*1.6],RED);
        Q.line([ax+ux*4.4+px*6.8,ay+uy*4.4+py*6.8,ax-ux*4.4+px*6.8,ay-uy*4.4+py*6.8],1.8,WHITE);
      }
      Q.restore();Q.show(sx,sy);
    }
    function arms(){
      open();arm(41.5,38.5,h2,RED2);arm(28,39,h1,RED);Q.line([h1[0],h1[1],h2[0],h2[1]],2.6,WOOD);
      Q.blob(h1[0],h1[1],3,2.9,SKIN);Q.blob(h2[0],h2[1],3,2.9,SKIN);Q.restore();Q.show(sx,sy);
    }
    if(a<-1.55)axe();
    J.begin();J.stretch(34,JF,o.s||1);
    L([30,50,28.5,JF-4],7.6,JEAN);L([39,50,41,JF-4],7.6,JEAN2);B(29.6,JF-2.6,5.4,3,BOOT);B(42.4,JF-2.6,5.4,3,BOOT);
    J.save();J.turn(34,54,lean);
    B(34,43-br*.6,11.8,11.6,RED);
    B(26.6,25+h,2.4,3,SKIN2);B(36,25+h,9.8,9,SKIN);
    B(37,32+h,10,7.4,GING);B(39,36.5+h,6.6,5,GING);B(31,30+h,4.4,4,GING2);
    J.shape([25,20+h,27.4,10+h,34,5.6+h,41,8+h,46.6,20+h],TOQ);J.box(24.4,16.4+h,23.4,5,TOQ2);B(33,4.4+h,3.8,3.4,CREAM);
    /* plaid: only on the shirt, never on the beard */
    for(var y=33;y<55;y++)for(var X=22;X<47;X++){
      if(Math.pow((X-34)/11.3,2)+Math.pow((y-43)/11,2)>=1||Math.pow((X-38)/10.6,2)+Math.pow((y-33.5-h)/8.6,2)<1.06)continue;
      var u=(X+1)%6<3,v=(y+2)%6<3;if(u&&v)J.dot(X,y,1,1,'#2b1622');else if(u||v)J.dot(X,y,1,1,'#96222e');
    }
    J.stamp(34,55,[[-9,-2,18,2,'#3a2418'],[-1,-2,4,2,GOLD]]);
    for(X=0;X<8;X++)J.stamp(25,17+h,[[X*3,0,1,4,'#4fb070']]);
    var ey=Math.round(23.5+h),lk=Math.round(o.look===undefined?1:o.look);
    [36,43].forEach(function(e){
      J.stamp(e,ey,o.glad?[[-2,0,1,1,INK],[-1,-1,2,1,INK],[1,0,1,1,INK]]:o.blink?[[-1,1,3,1,INK]]:o.wow?[[-2,-2,4,5,WHITE],[-1,-1,2,2,INK]]:[[-1+(lk>0?1:0),-1,2,3,INK],[-1+(lk>0?1:0),-1,1,1,WHITE]]);
      J.stamp(e,ey-3-(o.wow?1:0),o.sad?[[-2,e===36?1:0,2,1,GING2],[0,e===36?0:1,2,1,GING2]]:[[-2,0,4,1,GING2]]);
    });
    J.stamp(41,ey+3,[[-1,-1,4,3,'#f08f7c'],[0,-1,1,1,'#ffc0ae']]);
    J.stamp(40,ey+7,o.open||o.glad?[[-3,0,7,3,INK],[-2,2,5,1,'#ff7a80']]:[[-3,0,6,1,GING2]]);
    J.stamp(40,ey+5,[[-5,0,5,2,'#eb9148'],[2,0,5,2,'#eb9148'],[-6,1,2,1,'#eb9148'],[6,1,2,1,'#eb9148']]);
    J.restore();shade(x,15);J.show(sx,sy);
    if(a>=-1.55)axe();
    arms();
    return function(){axe();arms()};
  }
  function shade(x,w){K.ctx.globalAlpha=.3;K.px(x-w,K.footY+1,w*2,2,'#0f2a20');K.ctx.globalAlpha=1}
  /* one swing, d seconds after its start: back, wait, chop, stay a moment, return. The axe meets the tree at .52 */
  var READY=[-1.38,48,48,0],BACK=[-2.62,29,36,-.1],CHOP=[-1.02,46.6,46,.09];
  function mix(a,b,k){return a.map(function(v,i){return v+(b[i]-v)*k})}
  function swing(d,o){
    if(d<0||d>1.02||K.reduce)return;
    var p=d<.3?mix(READY,BACK,K.ease(d/.3)):d<.42?BACK:d<.52?mix(BACK,CHOP,Math.pow((d-.42)/.1,1.6)):d<.7?CHOP:mix(CHOP,READY,K.ease((d-.7)/.32));
    o.a=p[0];o.hx=p[1];o.hy=p[2];o.lean=p[3];if(d>.5&&d<.6)o.s=.96;
  }

  /* ---------- the beaver, with a hard hat. He looks to the left ---------- */
  var BP=K.puppet(56,50,[B1,B2,B4,T1,T2,GOLD,'#d99a2b','#fff0a8',WHITE],INK),BF=45;
  function drawBeaver(x,y,o){
    var B=BP.blob,L=BP.line,cx=24,br=K.reduce?0:Math.sin(K.t*2.3)*.35,h=-br;
    BP.begin();BP.stretch(cx,BF,o.s||1);
    BP.save();BP.turn(32,41,-(o.tail||0)*1.2);BP.shape([30,38,38,36,46,37,49,41,45,44.4,37,45,30,44],T1);L([38,38,42,44],1,T2);L([42,37,46,43],1,T2);L([37,44,43,38],1,T2);L([42,44,47,39],1,T2);BP.restore();
    B(cx,36-br,10,9.6,B1);B(cx+5,38,5.4,7,B2);B(cx-2,38-br,6.4,7,B4);B(19,BF-1.6,4.6,2.6,T1);B(30,BF-1.6,4.6,2.6,T1);
    var p=o.point||0,far=o.arm2||0;
    L([31,34-br,34+far*2,38-far*7,33+far*4,41-far*17],4.4,B2);
    B(cx+8.6,16+h,3,3,B2);B(cx-8.6,16+h,3,3,B2);
    B(cx,22+h,11,9.4,B1);B(cx-5,26+h,5,4,B4);B(cx+2.6,26.4+h,5,3.8,B4);
    BP.shape([cx-9.6,16+h,cx-8,8.6+h,cx-2,5.4+h,cx+3,5.4+h,cx+8.6,9+h,cx+10,16+h],GOLD);BP.box(cx-13,14.6+h,24,2.8,GOLD);L([cx-1,6+h,cx-1,14+h],2.2,'#fff0a8');BP.box(cx-13,16.8+h,24,1.2,'#d99a2b');
    var y1=Math.round(21.5+h),mad=o.mad;
    [-6,3].forEach(function(e,i){
      BP.stamp(cx+e,y1,o.glad?[[-2,0,1,2,INK],[-1,-1,2,1,INK],[1,0,1,2,INK]]:o.blink?[[-1,1,3,1,INK]]:[[-1,-1,3,4,INK],[-1,-1,1,1,WHITE]]);
      if(mad)BP.stamp(cx+e,y1-3,i?[[-2,1,2,1,INK],[0,0,2,1,INK]]:[[-2,0,2,1,INK],[0,1,2,1,INK]]);
    });
    BP.stamp(cx-2,y1+3,[[-2,0,5,2,INK],[-1,0,2,1,'#6d6470'],[-1,2,3,1,INK]]);
    BP.stamp(cx-2,y1+6,o.open||o.glad?[[-3,0,7,4,INK],[-2,4,5,1,INK],[-1,0,2,2,WHITE],[1,0,1,2,'#e7e4ef'],[-1,3,3,1,'#ff7a80']]:[[-3,0,7,1,INK],[-1,1,2,2,WHITE],[1,1,1,2,'#e7e4ef'],[-2,1,1,2,INK],[2,1,1,2,INK],[-1,3,3,1,INK]]);
    L([17,34-br,13-p*2,36-p*6,15-p*9,41-p*13],4.6,B1);B(15-p*9,41-p*13,2.5,2.3,B4);
    if(p>.6)BP.stamp(Math.round(15-p*9),Math.round(41-p*13),[[-5,-1,3,2,INK],[-5,-1,3,1,B4]]);
    if(!o.air)shade(x,11);BP.show(Math.round(x-cx),Math.round(K.footY+2-BF-y));
  }

  /* ---------- the officer in the red jacket, on a moose with sunglasses. Drawn to the left, shown to the right ---------- */
  var MP=K.puppet(100,100,[M1,M2,M3,M4,A1,A2,RED,RED2,RED3,TAN,TAN2,SKIN,SKIN2,NAVY,GOLD,'#5a3a28','#7a4a2c',WHITE],INK),MF=94;
  function drawMountie(x,o){
    var B=MP.blob,L=MP.line,br=K.reduce?0:Math.sin(K.t*1.5)*.5,cx=52,b=-br;
    MP.begin(true);MP.stretch(cx,MF,o.s||1);
    /* legs of the moose */
    [[43,.5,M3],[69,0,M3],[38,0,M2],[64,.5,M2]].forEach(function(l){var w=o.step===undefined?0:Math.sin((o.step+l[1])*6.283),up=Math.max(0,o.step===undefined?0:Math.cos((o.step+l[1])*6.283))*4;L([l[0],66,l[0]+w*2-1,78-up,l[0]+w*3,MF-3-up],5.2,l[2]);B(l[0]+w*3-1,MF-2.4-up,3.6,2.6,M3)});
    B(56,61+b,19,11.4,M2);B(43,56+b,12.4,12,M2);B(57,57+b,16,7,M1);B(43,51.6+b,9,5.4,M1);L([74,57,77,63],3,M3);
    /* neck, beard, head */
    var n=(o.nod||0)+b;L([38,55+b,28,47+n],12,M2);L([26,55+n,25,62+n],4,M3);
    B(52-1,51,1,1,M1);
    /* antlers */
    [[1,'back'],[-1,'front']].forEach(function(z){var s=z[0],c1=s>0?A2:A1;L([29,37+n,29+s*7,33+n,29+s*11,28+n],3.2,A2);B(29+s*13,26+n,6.6,4.8,c1,-s*.4);[[8,20],[13,18.4],[18,20],[20.5,25]].forEach(function(p){L([29+s*13,26+n,29+s*p[0],p[1]+n],2.6,c1)})});
    B(37,39+n,4,2.6,M3,.5);
    B(27,44+n,9,8,M1);L([24,46+n,14,51+n],11,M1);B(13,52+n,6.6,6,M4);
    /* saddle blanket and reins */
    MP.shape([47,50+b,65,50+b,66,60+b,46,60+b],NAVY);MP.box(46.4,58+b,19.4,1.8,GOLD);L([15,49+n,30,50+n,46,44+b],1.2,'#5a3a28');
    /* leg and boot of the officer */
    var rb=b*1.3+(o.up||0)*-1;L([56,46+rb,50,53+rb,50,60+rb],6.4,NAVY);L([51.8,49+rb,52.6,58+rb],1.2,GOLD);L([50,60+rb,49,67+rb],5.6,'#7a4a2c');B(46.6,68+rb,4.4,2.6,'#7a4a2c');
    /* red jacket */
    L([62,33+rb,66,39+rb,60,43+rb],5.2,RED2);B(57,37+rb,9,10.6,RED);B(61,38+rb,4.6,9,RED2);MP.box(49,43.4+rb,16,2.6,'#5a3a28');L([51,30+rb,62,43+rb],2.2,'#5a3a28');
    B(56,20+rb,8,7.6,SKIN);B(61.6,21+rb,2,2.4,SKIN2);
    MP.box(50,27+rb,12,2.6,RED2);
    /* the big hat */
    L([42,14.4+rb,70,14.4+rb],3.2,TAN);MP.shape([48,14+rb,48.6,5+rb,52,2.6+rb,56,4.4+rb,60,2.6+rb,63.4,5+rb,64,14+rb],TAN);MP.box(48.2,11+rb,15.8,2.4,'#5a3a28');L([61,5+rb,62,10+rb],1.8,TAN2);
    /* arm: on the reins, or up to the hat */
    var u=o.salute||0;L([51,33+rb,46+u*-3,38+rb-u*6,43+u*4,43+rb-u*25],5,RED);B(43+u*4,43+rb-u*25,2.8,2.6,'#7a4a2c');
    /* faces */
    var y=Math.round(20+rb);
    [51,57].forEach(function(e){MP.stamp(e,y,o.glad?[[-1,0,1,1,INK],[0,-1,1,1,INK],[1,0,1,1,INK]]:o.blink?[[-1,0,2,1,INK]]:[[-1,-1,2,3,INK],[-1,-1,1,1,WHITE]]);MP.stamp(e,y-3,[[-2,0,3,1,'#5a3a28']])});
    MP.stamp(54,y+3,[[-2,-1,2,2,SKIN2],[-4,1,4,1,'#5a3a28'],[0,1,4,1,'#5a3a28'],[-5,2,2,1,'#5a3a28'],[3,2,2,1,'#5a3a28']]);if(o.open||o.glad)MP.stamp(54,y+5,[[-2,0,4,2,INK],[-1,1,2,1,'#ff7a80']]);
    MP.stamp(54,Math.round(33+rb),[[0,0,1,1,GOLD],[0,3,1,1,GOLD],[0,6,1,1,GOLD]]);MP.stamp(57,Math.round(44+rb),[[-1,0,3,2,GOLD]]);
    /* cool sunglasses on the moose */
    var my=Math.round(43+n);
    if(o.glare){[18,27].forEach(function(e){MP.stamp(e,my-1,[[-2,-2,5,1,M3],[-2,-1,5,3,WHITE],[0,-1,2,3,INK]])});my+=4}           /* touched? He looks at you over his glasses */
    MP.stamp(23,my,[[-7,-2,15,1,INK],[-7,-1,6,5,INK],[1,-1,7,5,INK],[-6,0,2,1,'#8fd0ff'],[-6,1,1,1,'#8fd0ff'],[2,0,3,1,'#8fd0ff'],[2,1,1,1,'#8fd0ff'],[8,-2,6,1,INK]]);
    MP.stamp(10,Math.round(51+n),[[-1,0,2,2,INK]]);MP.stamp(13,Math.round(55+n),o.chew?[[-6,0,7,2,INK]]:[[-6,0,8,1,INK],[2,-1,1,1,INK]]);
    var gy=land(x,K);K.ctx.globalAlpha=.3;K.px(x-25,gy+1,50,2,'#0f2a20');K.ctx.globalAlpha=1;MP.show(Math.round(x-100+cx),Math.round(gy+2-MF-(o.hop||0)));
  }

  /* ---------- one Canada goose. It flies to the right and slowly beats its wings ---------- */
  var GP=K.puppet(60,52,[N1,N2,G1,G2,G3,WHITE,'#5a4636','#7c829c','#ff7a80','#8a5228',RED,RED2],INK),rollAt=-99;
  function gooseAt(x,y,t,honk){                                                               /* she is in the air force: a leather cap, goggles and a red scarf */
    var B=GP.blob,L=GP.line,f=t*7.5,w=K.reduce?.7:Math.sin(f),late=K.reduce?.5:Math.sin(f-.7),up=K.reduce?0:-Math.cos(f)*1.3;
    GP.begin();var tr=(t-rollAt)/.9;if(tr>0&&tr<1)GP.turn(28,25,-tr*6.2832);
    function wing(dx,a,b,c,c2){                                                                /* from the shoulder: first the arm, then the long feathers, a little later */
      var ex=24+dx-3,ey=24-a*9,tx=ex-5,ty=ey-b*11;
      GP.shape([17+dx,24,30+dx,23,ex+7,ey,ex-6,ey+1],c);GP.shape([ex+7,ey,ex-6,ey+1,tx-3,ty,tx+1,ty-1],c2);
    }
    wing(5,w*.9,late*.9,'#5a4636','#5a4636');
    B(9,25,6,2.6,N1,-.08);B(13,26,4.6,3.4,WHITE);B(23,26,12,5.6,G1);B(25,28,9.6,3.4,G3);L([12,29.6,6,30],1.6,'#7c829c');
    L([32,25,39,22,45,20.6],5,N1);L([33,27,39,24],2,G3);B(47,20,4.6,3.6,N1);
    B(46.6,17.8,4.5,2.7,'#8a5228');L([43.4,19,43.6,22],2,'#8a5228');
    var sc=K.reduce?0:Math.sin(t*12)*1.3,sd=K.reduce?.8:Math.sin(t*12-1.4)*2;L([41,21.4,36,18.6+sc,30,18+sd],2.4,RED);L([40.6,19.4,42.6,24],2.6,RED);
    if(honk){GP.shape([50,18.4,56,17,51,20.4],N2);GP.shape([50,21,55,23.6,49.6,22.6],N2);L([51,20.6,53,20.8],1.2,'#ff7a80')}else GP.shape([50,18.6,56,20.8,50,22],N2);
    wing(0,w,late,G2,G1);L([16,24.4,28,23.4],1.6,G1);
    GP.stamp(47,20,[[-3,1,3,2,WHITE],[-4,-1,4,1,INK],[0,-2,4,4,INK],[0,-1,3,2,'#8fd0ff'],[0,-1,1,1,WHITE]]);
    GP.show(x-28,y-25+up);
    if(honk&&!(tr>0&&tr<1)){var X=Math.round(x+31),Y=Math.round(y-14+up);K.text('HONK',X,Y,'#ffb0a6');K.px(X+17,Y,1,3,'#ffb0a6');K.px(X+17,Y+4,1,1,'#ffb0a6')}
  }

  /* ---------- the yellow biplane with the flag ---------- */
  var PL=K.puppet(66,40,[Y1,Y2,Y3,RED,RED2,STEEL,STEEL2,N1,WHITE,WOOD2,'#7a4a22'],INK);
  function plane(x,y,t,a){                                                                      /* x, y = middle of the plane, it flies to the right */
    var B=PL.blob,L=PL.line,S=PL.shape,wv=K.reduce?0:Math.sin(t*13)*1.2,wv2=K.reduce?.6:Math.sin(t*13+1.5)*2;PL.begin();PL.turn(32,19,a||0);
    /* wheels */
    L([35,26,38,31],1.8,WOOD2);L([42,25,38,31],1.8,WOOD2);B(38,31,3.1,3.1,N1);PL.stamp(38,31,[[-1,-1,2,2,STEEL]]);
    /* tail: a red fin with a white stripe, and the small back wing */
    S([4,17.5,2.4,8,4,5.8,7.6,5.8,10.6,10,13,15,13,18],RED);S([6.8,17,5.6,6.4,8,6.8,10,16],WHITE);
    /* the pilot is a goose, of course */
    L([17,14,12,12.4+wv,8,11.4+wv2],2.6,RED);B(19.6,9.6,4,4.2,N1);B(19,7.6,3.9,2.8,'#7a4a22');L([18,13.4,21,13.8],2.4,RED);
    /* body: long and thin at the back, round at the front, with a red stripe */
    S([5,16.4,18,14,24,13.4,43,12.6,46,13,46,25,40,26.4,26,25.4,16,22.6,5,19],Y1);S([5,18.4,20,21,46,21.4,46,25,40,26.4,26,25.4,16,22.6,5,19.2],Y2);
    L([8,16.6,24,14.8,43,14],1.3,Y3);S([8,17.6,46,16.4,46,19.6,22,19.6],RED);
    S([44.4,12.2,49,12.8,51,15.4,51,22.6,49,25.4,44.4,26],RED);S([44.4,21.6,51,21.6,49,25.4,44.4,26],RED2);L([46,14,49,14.4],1.2,'#ff7a70');
    B(51.4,19,1.7,4.4,STEEL2);L([2.6,17.8,12.6,17.8],2.2,Y2);
    /* sticks between the wings, then the wings */
    L([28,26,28.4,7],1.5,WOOD2);L([42,26,43.6,7],1.5,WOOD2);
    S([23,25,45,25,48,26.4,46.6,28.6,23,28.6,21,27],Y1);L([23,28.2,46.4,28.2],1.4,Y2);
    S([26,3.4,48,3.4,51.4,5.2,50,7.4,26,7.4,23.6,5.6],Y1);L([27,3.9,47.6,3.9],1.3,Y3);L([26,7.1,49.6,7.1],1.3,Y2);S([23.6,5.6,26,3.4,28,3.4,28,7.4,26,7.4],RED);S([47.4,3.4,48,3.4,51.4,5.2,50,7.4,47.4,7.4],RED);
    PL.stamp(20,9,[[-2,2,3,2,WHITE],[-4,0,3,1,INK],[-1,-1,5,3,INK],[0,-1,3,2,'#8fd0ff'],[0,-1,1,1,WHITE],[4,1,2,2,'#3a4260'],[4,2,3,1,INK]]);
    PL.show(x-32,y-19);
    /* the propeller: a thin shine that turns */
    var c=Math.cos(a||0),s=Math.sin(a||0),nx=x+21*c,ny=y+21*s,p=K.reduce?.8:Math.abs(Math.cos(t*23)),i,n=Math.round(4+p*7);
    K.ctx.globalAlpha=.13;for(i=-11;i<=11;i++)K.px(nx-i*s,ny+i*c,2,1,'#dfe6f4');K.ctx.globalAlpha=.9;for(i=-n;i<=n;i++)K.px(nx-i*s,ny+i*c,1,1,Math.abs(i)>n-2?Y1:WHITE);K.ctx.globalAlpha=1;K.px(nx-1,ny-1,3,3,STEEL);K.px(nx-1,ny-1,1,1,WHITE);
  }
  /* the real leaf shape with 11 points */
  var LEAF=['........#........','.......###.......','.....#######.....','.....#######.....','......#####......','..#...#####...#..','..###.#####.###..','.###############.','#################','.###############.','...###########...','....#########....','....#########....','...####.#.####...','........#........','........#........'];
  function flag(x,path,t){                                                                      /* x = its right side, tied to the plane */
    var W=44,H=22,T=K.reduce?.35:t,i,j;
    /* two ropes, from the top and the bottom of the pole to one point */
    for(i=0;i<=13;i++){var k=1-i/13,m=path(x+i)-.6;K.px(x+i,m-k*(H/2-1),1,1,'#c9ced8');K.px(x+i,m+k*(H/2-1),1,1,'#c9ced8')}
    for(i=0;i<W;i++){
      var X=x-i,far=i/W,A=.4+far*2.1,w=T*6-i*.24,y=Math.round(path(X)-H/2+Math.sin(w)*A);
      K.px(X,y-1,1,H+2,INK);
      for(j=0;j<H;j++){
        /* soft folds that lean a little: light where the cloth goes up, shadow where it goes down */
        var f=Math.cos(w-j*.07)*(.35+far*.65),red=i<11||i>=W-11,l=W-1-i-14,leaf=l>=0&&l<17&&j>=3&&j<19&&LEAF[j-3][l]==='#';
        K.px(X,y+j,1,1,red||leaf?(f>.52?'#f4555a':f<-.46?RED2:RED):f>.1?WHITE:f<-.46?'#c3cbdf':'#e6eaf4');
      }
    }
    K.px(x-W,path(x-W)-H/2+Math.round(Math.sin(T*6-W*.24)*2.5),1,H,INK);
    K.px(x+1,path(x)-H/2-2,2,H+4,INK);K.px(x+1,path(x)-H/2-1,1,H+2,STEEL2);
  }
  /* where the sky is free: a band over the name. If there is no room, they come down past the right side of the name */
  var band=null,flights=[],nextAt=.4,turnOf=0,wagAt=-99,SHOW=[0,2,1,2],BEHIND=134;            /* the plane, the plane with the goose behind it, the goose */
  function free(){
    var h=K.hero.clientHeight,big=K.hero.querySelector('.big'),hey=big.previousElementSibling,r=K.hero.getBoundingClientRect(),off=h-K.H*K.S,bar=document.querySelector('header'),y0=((bar?bar.offsetHeight:52)-off)/K.S,y1=((hey?hey.getBoundingClientRect().top-r.top:big.offsetTop-30)-off)/K.S-(K.small?1:0);
    band={top:y0+1,room:y1-y0-1,name:(K.hero.clientWidth/2+parseFloat(getComputedStyle(big).fontSize)*2.4)/K.S};
  }
  /* her words need a place: over her if the sky is high, else behind her on a wide page */
  function tallSky(){return K.small&&(band.room/2-22)*K.S>52}
  function canTalk(){return band&&band.room>=25&&(tallSky()||K.hero.clientWidth>=860)}
  function atEdge(x,who){who=who||goose;var bs=who.bub.style,bl=Math.round(x-(who===goose?20:26))*K.S+(parseFloat(bs.left)||0),br=bl+who.bub.offsetWidth-K.hero.clientWidth+8;bs.marginLeft=Math.round(br>0?-br:bl<8?8-bl:0)+'px'}
  function route(){
    if(band.room>=25){var y=band.top+Math.min(band.room/2,K.small?40:24);if(K.small)y=band.top+band.room*.5;return{f:function(){return y},a:0,from:-10}}
    var x0=band.name+4;return{f:function(x){return(x-x0)*.52-14},a:.48,from:x0-20,steep:true};
  }
  function sky(t){
    if(!band)free();
    for(var i=0;i<26;i++){var x=K.footX-60+K.noise(i*7.3)*140,y=K.noise(i*3.9+2)*(K.footY-40),tw=K.reduce?.7:.5+.5*Math.sin(t*(.6+K.noise(i))+i);if(x<band.name&&y>band.top+band.room-2)continue;K.ctx.globalAlpha=.4*(.3+.7*tw);K.px(x,y,1,1,'#cfe0ff')}
    K.ctx.globalAlpha=1;
    var r=route();
    if(K.reduce){if(!r.steep){plane(K.W*.66,r.f(0),3,0);flag(Math.round(K.W*.66)-41,r.f,3)}return}
    if(!flights.length&&t>=nextAt)flights.push({kind:r.steep?turnOf++%2:SHOW[turnOf++%4],at:t});
    var seen=false,up=false;
    flights=flights.filter(function(f){
      var T=t-f.at,v=(K.small?K.clamp(K.W/8.5,26,38):40)*(f.kind===2?1.12:1),x=r.from+T*v,g=function(X){return r.f(X)+Math.sin(t*1.7+X*.02)*1.2},free=!K.speaker&&!K.busy&&canTalk();
      if(f.kind!==1){
        var wg=t-wagAt,wag=wg>=0&&wg<1.2?Math.sin(wg*15)*.2*(1-wg/1.2):0,py=g(x);
        plane0.hidden=x<8||x>K.W-8;K.shift(plane0,x-26,py-15);up=true;
        if(K.speaker===plane0){if(x>K.W-20||!tallSky()&&(x+34)*K.S+plane0.bub.offsetWidth>K.hero.clientWidth-6)K.quiet();else atEdge(x,plane0)}
        if(!f.hi&&free&&x*K.S>(tallSky()?95:130)&&x<K.W*.5){f.hi=true;f.pair=f.kind===2?chase():null;K.say(plane0,f.pair?f.pair[0]:say7());atEdge(x,plane0)}
        flag(Math.round(x)-41,g,t);plane(x,py,t,r.a+Math.cos(t*1.7)*.03+wag);
        if(f.kind===0){if(x<K.W+95)return true;nextAt=t+.8;return false}
        x-=BEHIND;                                                                  /* the goose follows the flag */
      }
      /* one radio message in every flight. Her bubble flies behind her */
      var gy=g(x),lt=(t-rollAt)/.9;if(f.kind===2)gy+=K.reduce?0:Math.sin(t*4.5)*1.5;if(lt>0&&lt<1)gy-=Math.sin(lt*Math.PI)*Math.min(7,band.room*.15);
      goose.hidden=x<4||x>K.W-6;K.shift(goose,x-20,gy-9);seen=true;
      if(K.speaker===goose){                                                       /* the words never leave the page: the bubble waits at the edge */
        if(x>K.W-14)K.quiet();else atEdge(x);
      }
      if(!f.said&&free&&(f.kind===1||f.pair)&&x*K.S>(tallSky()?85:f.kind===2?27*K.S+216:Math.max(27*K.S+216,K.W*K.S*.3))&&x<K.W*.6){f.said=true;K.say(goose,f.pair?f.pair[1]:say5());atEdge(x)}
      gooseAt(x,gy,t,K.speaker!==goose&&T%3.4>1.6&&T%3.4<2.7);
      if(x<K.W+60)return true;nextAt=t+.8;return false;
    });
    if(!seen&&!goose.hidden)goose.hidden=true;if(!up&&!plane0.hidden)plane0.hidden=true;
  }
  /* send the plane now, if the sky is free */
  function send(){if(K.reduce||flights.length)return;flights.push({kind:0,at:K.t});turnOf=1}

  /* ---------- one picture ---------- */
  var swings=[],broken=false,headAt=-99,leapAt=-99,madAt=-99,gladAt=-99,saluteAt=-99,sadAt=-99;
  function scene(t){
    var o={},b={},m={},P=t-leapAt,jh=K.leap(Math.max(jack.spoke,jack.poke),3,.45),bh=K.leap(Math.max(beaver.spoke,beaver.poke),6,.5),mh=K.leap(mount.poke,3,.5),glad=t>=gladAt&&t-gladAt<2.6,x,y;
    /* the officer */
    m.blink=!K.reduce&&t%4.4<.14;m.open=t-mount.spoke<1.6;m.nod=K.reduce?0:Math.sin(t*.9)*.8;m.chew=!K.reduce&&t%5>3.2&&Math.floor(t*4)%2===0;m.hop=mh.h;m.s=mh.s;m.glad=glad;
    var N=t-moose.poke;m.glare=N>=0&&N<2.4;if(N>=0&&N<.6&&!K.reduce)m.nod+=Math.sin(N*32)*2.2*(1-N/.6);
    var S=t-saluteAt;m.salute=S>=0&&S<2.2?(K.reduce?1:K.ease(S/.25)*(1-K.ease((S-1.9)/.3))):0;
    if(glad&&!K.reduce){m.step=t*1.6;m.hop=Math.abs(Math.sin(t*5))*1.5}
    drawMountie(MOOSE,m);
    tree(t);
    /* the head of the axe on the grass */
    if(broken&&t-headAt>.55||broken&&K.reduce)axeHead(K.footX-17,K.footY,0);
    /* the lumberjack */
    o.blink=!K.reduce&&(t+.9)%3.9<.13;o.open=t-jack.spoke<1.6;o.hop=jh.h;o.s=jh.s;o.look=t%6>4.4?0:1;o.glad=glad;o.broken=broken;
    if(!K.reduce){var idle=Math.sin(t*1.9)*.04;o.a=READY[0]+idle}
    swings.forEach(function(s){swing(t-s,o)});
    if(leapAt>0&&P>=-.25&&P<1.05&&!K.reduce){                                                 /* the swing that the beaver stops with his teeth */
      var S0=P+.25;if(S0<.52)swing(S0,o);
      else{var q=S0<.98?CHOP:mix(CHOP,READY,K.ease((S0-.98)/.3)),tr=S0<.98?Math.sin(S0*70):0;o.a=q[0]+tr*.05;o.hx=q[1]+tr*.7;o.hy=q[2];o.lean=q[3]-(S0<.98?.05:0)}
    }
    if(P>=.3&&P<2.6)o.wow=true;if(t>=sadAt&&t-sadAt<2.4){o.sad=true;o.nod=1}
    var again=drawJack(K.footX+JACK,o);
    /* the beaver. He points at the lumberjack when he is angry */
    b.blink=!K.reduce&&(t+1.4)%3.5<.13;b.open=t-beaver.spoke<1.6;b.hop=bh.h;b.s=bh.s;var A=t-madAt;b.mad=A>=0&&A<4.2||swings.some(function(s){return t-s>=0&&t-s<1.6});b.glad=glad;
    b.point=b.mad?(K.reduce?1:K.clamp(K.ease(A/.18)*(A<4.2?1:0),0,1)*(.86+Math.sin(t*9)*.1)):0;if(b.mad&&A>4.2)b.point=.5;b.arm2=b.glad?1:b.mad?.35:0;
    if(b.mad&&!K.reduce)b.tail=Math.max(0,Math.sin(t*11))*.5;if(glad&&!K.reduce)b.hop=Math.abs(Math.sin(t*7))*5;
    x=K.footX+BEAVER;y=b.hop||0;
    if(P>=0&&P<2.2&&!K.reduce&&leapAt>0){                                                       /* a jump in front of the tree, teeth on the axe, down, and back home */
      var J0=K.footX+BEAVER,J1=K.footX-1,k;b.mad=true;b.air=P<.92;
      if(P<.27){k=P/.27;x=J0+(J1-J0)*k;y=17*k+Math.sin(k*Math.PI)*9;b.open=true;b.point=.9;b.arm2=1}
      else if(P<.72){x=J1+Math.sin((P-.27)*70)*.9;y=17;b.open=false;b.point=.25;b.arm2=1;b.tail=.5+.5*Math.sin(P*30)}
      else if(P<.92){k=(P-.72)/.2;x=J1;y=17*(1-k*k);b.point=.3}
      else if(P<1.45){x=J1;y=0;b.point=0;b.s=P<1.15?1-Math.sin((P-.92)/.23*Math.PI)*.15:1}
      else{k=K.ease((P-1.45)/.6);x=J1+(J0-J1)*k;y=Math.abs(Math.sin(k*Math.PI*2))*6;b.point=0}
    }
    drawBeaver(x,y,b);
    if(P>=.27&&P<.72&&!K.reduce&&leapAt>0){                                                      /* the axe in front of him, and his two teeth in front of the axe */
      again();var tx=Math.round(x)-6,ty=Math.round(K.footY-y-15);K.px(tx-3,ty-1,8,5,INK);K.px(tx-2,ty-1,3,4,WHITE);K.px(tx+1,ty-1,3,4,'#e7e4ef');
    }
    K.shift(beaver,x-K.footX-BEAVER);
    K.lift(jack,o.hop||0);K.lift(beaver,b.air?0:b.hop||0);K.lift(mount,m.hop||0);K.lift(moose,m.hop||0);
  }
  function axeHead(x,y,r){x=Math.round(x);y=Math.round(y);K.px(x-5,y-6,10,7,INK);K.px(x-4,y-4,5,3,RED);K.px(x+1,y-5,3,5,STEEL);K.px(x+3,y-5,1,5,WHITE);K.px(x-2,y-7,3,3,INK);K.px(x-1,y-6,1,3,WOOD)}
  /* pancakes on the S */
  var stack=3;
  function pancakes(q,t,k){
    var y=31,i,n=stack,drop=k>=0&&k<.3&&!K.reduce;
    q(1,y-2,19,2,INK);q(2,y-2,17,1,'#d9dbe6');
    for(i=0;i<n;i++){var top=i===n-1,Y=y-5-i*3-(top&&drop?Math.round((1-k/.3)*9):0),dx=i%2;q(2+dx,Y,16,4,INK);q(3+dx,Y,14,3,'#e0a255');q(3+dx,Y,14,1,'#f5cd8a');q(3+dx,Y+2,14,1,'#b9763a');if(top){q(5+dx,Y-1,9,1,'#b8692c');q(5+dx,Y,2,4,'#b8692c');q(12+dx,Y,2,6,'#b8692c');q(8+dx,Y-3,4,3,INK);q(8+dx,Y-3,4,2,'#ffe58a')}}
  }

  /* ---------- words and clicks ---------- */
  var say1=K.turns(["Beauty of a day, eh?","Minus twenty? T-shirt weather!","I say sorry to every tree.","Give'er, bud!"]),say2=K.turns(["Hands off my tree!","I was here first, eh!","Go cut some cheese!"]),say3=K.turns(["Easy there, eh?","Got a licence for that axe?","Stop, or I'll say sorry!","The sunglasses? His idea.","Two minutes for chopping, bud!","My horse is on vacation.","Any maple syrup to declare?","You're under arrest. Sorry.","He only stops for poutine.","No speeding. This is a moose lane.","Sorry for the ticket, eh?"]),n=0;
  function chip(){hitAt=K.t;cut=Math.min(3,cut+1);K.burst(K.footX-6,K.footY-24,14,{cols:['#f3cf98','#e6bd86','#c98f58'],wind:-22,vx:40,vy:10,vr:22,g:110,life:.7});leaves(9)}
  K.on(jack,function(){K.say(jack,say1())});
  var say4=K.turns(["It's OUR tree!","Nice pond, eh?","No axes near my house!"]);
  K.on(plane0,function(){wagAt=K.t;var px=plane0.getBoundingClientRect().left-K.hero.getBoundingClientRect().left;if(canTalk()&&(tallSky()?px<K.hero.clientWidth*.75:px+60*K.S+215<K.hero.clientWidth)){K.say(plane0,say7());atEdge(px/K.S+26,plane0)}});
  K.on(goose,function(){rollAt=K.t;var gx=goose.getBoundingClientRect().left-K.hero.getBoundingClientRect().left;if(canTalk()&&gx<K.hero.clientWidth*.6&&(tallSky()||gx>7*K.S+212)){K.say(goose,say5());atEdge(gx/K.S+20)}});
  K.on(baby,function(){jumpAt=K.t;var sp=function(){K.burst(babyX,pool.y+1,18,{cols:['#a9dcf2',WHITE],wide:16,vx:40,vy:10,vr:18,g:100,life:.5})};sp();K.after(830,sp);K.show(850,[[baby,say4()]])});
  K.on(beaver,function(){madAt=K.t;K.say(beaver,say2())});
  var say6=K.turns(["Don't touch me, bud.","Hey! Watch the antlers.","Do I look like a pony?","I don't do selfies, eh?","He's heavy. Just so you know.","Hands off. I'm on duty.","Got leaves? No? Then bye.","Touch my nose again. I dare you.","I'm too cool for this hill.","Sorry. No. Not sorry."]);
  K.on(moose,function(){K.say(moose,say6())});
  K.on(mount,function(){saluteAt=K.t;K.show(300,[[mount,say3()]])});
  K.on(maple,function(){
    if(broken){broken=false;cut=0;n=0;K.talk([[jack,"I brought a new axe!"],[beaver,"Oh, come on!",function(){madAt=K.t}]],0);return}
    var i=n++;
    if(i<2){
      swings=i?[K.t,K.t+1.05]:[K.t];K.after(520,chip);if(i)K.after(1570,chip);
      K.show(i?2250:1150,i?[[beaver,"I said hands off!",function(){madAt=K.t}],[mount,"Easy there, eh? It's his tree!",function(){saluteAt=K.t}],[jack,"It's a big tree, bud!"]]:[[beaver,"Hands off my tree!",function(){madAt=K.t}],[jack,"Just one little chop, eh?"]]);return;
    }
    /* the third time, the beaver has had enough */
    swings=[];leapAt=K.t+.25;
    K.after(530,function(){hitAt=K.t;K.burst(K.footX-15,K.footY-33,8,{cols:[WHITE,GOLD],vx:46,vy:6,vr:20,g:60,life:.4});leaves(5)});
    K.after(970,function(){                                                                    /* crack! */
      broken=true;headAt=K.t+.2;K.burst(K.footX-18,K.footY-30,16,{cols:['#f3cf98',WOOD,WOOD2],vx:50,vy:10,vr:24,g:110,life:.7});
      K.fly({a:[K.footX-13,K.footY-25],b:[K.footX-17,K.footY],arc:9,time:.5,draw:function(x,y,k){axeHead(x,y,k)},done:function(f){K.burst(f.b[0],f.b[1],6,{cols:['#7cc56e',WHITE],vx:26,vy:6,vr:12,g:80,life:.4})}});
    });
    K.show(3100,[[jack,"My axe!"],[beaver,"Hands. Off. My. Tree.",function(){madAt=K.t}],[jack,"Sorry, eh.",function(){sadAt=K.t}],[beaver,"No, I'm sorry.",function(){madAt=-99}],[mount,"Happy Canada Day!",function(){gladAt=K.t;saluteAt=K.t;leaves(26);send()}]]);
  });
  K.start();
}
