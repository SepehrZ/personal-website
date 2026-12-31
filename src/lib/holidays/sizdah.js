/* Sizdah Bedar, the 13th day of the Persian year: everybody goes outside for a picnic.
   The cat from Nowruz has tea by a stream. Visitors throw the sabzeh into the water and tie knots in the grass for wishes. */
import {kit} from './kit';
export function start(){
  var F1='#f4f1ee',F2='#d5d3da',F3='#a9a8b6',PINK='#f0a3ab',PINK2='#d97a88',EYE='#4aa8e0',INK='#1b1a22',TURQ='#38b6b0',TURQ2='#1f827f',GOLD='#f7d154',GOLD2='#c8952c',RED='#c22f3e',RED2='#8c1a2b',CREAM='#f6ead2',WHITE='#ffffff';
  var G1='#b5e676',G2='#79c654',G3='#4c9a48',G4='#2f703c',G5='#1e472c',W1='#7fd0e8',W2='#4aa3cf',W3='#2f78ae',W4='#235a8a';
  function shore(x,K){return K.footY+Math.sin(x*.07)*1.1*(x>fallX-30?1:.8)+K.drop(x)}
  function bank(x,K){return K.footY+15+Math.sin(x*.05+1)*2.2}
  /* the waterfall, seen from the front: the river runs over the edge between lipX and fallX, between round rocks, into calm water that goes along the whole page */
  var fallX=0,pondX=0,pondY=0,pondW=0,pondH=0,WIDE=8,WF=24,lipX=0;
  function cliff(K){
    WF=K.small?24:36;fallX=K.footX-(K.small?66:62);if(K.footY-10<K.under)fallX=Math.max(fallX,Math.min(K.ctaRight+WF+10,K.footX-50));fallX=Math.round(Math.max(fallX,WF+14));lipX=fallX-WF;
    pondH=K.small?9:12;pondY=K.H-pondH+3;                                             /* the calm water: its far shore is at K.H - pondH */
    var all=K.H-K.lowH-K.footY,a=Math.min(K.footX-43,fallX+34),edge=lipX-7;                       /* a gentle hill, then the steep rocks */
    return function(x){
      if(x>=a)return 0;if(x>=edge)return 12*K.ease((a-x)/Math.max(1,a-fallX));
      var k=K.clamp((edge-x)/30,0,1);return 12+(all-12)*(1-Math.pow(1-k,2))+k*(Math.sin(x*.043)+Math.sin(x*.019+2));
    };
  }
  function knotX(i){var a=fallX+8,b=K.footX-45;return Math.round(a+Math.min(15,(b-a)/2)*i+Math.max(0,b-a-30))}
  /* where the meadow starts: never under the button */
  function meadow(K){var a=K.footX-(K.small?100:104);return K.footY-8<K.under?Math.max(a,K.ctaRight+1):a}
  var K=kit({
    cls:'sizdah',color:'#8fe0d2',foot:[48,60],ground:shore,
    flat:-88,head:14,strip:[17,22],tall:[54,50,46],part:.33,low:48,drop:cliff,
    boxes:function(K){return[[K.footX-40,K.footY-58,K.footX+34,K.footY+14],[K.footX-58,K.footY-10,K.footX-40,K.footY+4],[kiteX(K)-10,kiteY(K)-13,kiteX(K)+14,kiteY(K)+22]]},
    keep:function(K){return[[K.footX-24,K.footY-57,K.footX+12,K.footY-20],[kiteX(K)-9,kiteY(K)-12,kiteX(K)+12,kiteY(K)+14]].concat(fleet.map(function(f){var p=spot(f.i);return[p[0]-9,p[1]-12,p[0]+9,p[1]+12]}))},
    still:land,
    place:function(K){
      K.area(cat,K.footX-39,K.footY-56,46,58);K.area(sabz,K.footX+2,K.footY-4,17,15);K.area(knots,knotX(0)-7,shore(knotX(1),K)-14,knotX(2)-knotX(0)+14,18);K.area(samo,K.footX+17,K.footY-27,26,36);K.area(kite,kiteX(K)-9,kiteY(K)-12,20,24);
    },
    back:water,draw:scene,
    top:{word:'Chai!',label:'Teapot on the name. Press it',draw:pot}
  });
  if(!K)return;
  function kiteX(K){return K.footX+(K.small?28:34)}
  function kiteY(K){return skyY(K,kiteX(K),K.footY-(K.small?80:86))}
  /* nothing in the sky may hang in front of the button */
  function skyY(K,x,y){return Math.max(y,x-12<K.ctaRight?K.under+12:14)}
  var knots=K.button('knots','Long grass. Press to tie a knot and make a wish'),cat=K.button('picnic','White Persian cat at a picnic. Press to hear him',{head:32,side:[4,6],rside:[48,-6],hop:7}),sabz=K.button('sabzeh','Sabzeh, a plate of green sprouts. Press it and the cat pushes it into the stream'),samo=K.button('samovar','Samovar. Press it and it pours tea'),kite=K.button('kite','A kite. Press to make it loop');
  var P=K.puppet(66,76,['#6b6872','#8e8b98',F1,F2,F3,PINK,PINK2,INK,TURQ,GOLD,WHITE,'#c2483a'],INK);

  /* ---------- what never moves: the mountain, trees, meadow, blanket ---------- */
  function land(q,s,K){
    var x,y,fx=K.footX,fy=K.footY,px=fx+27,tall=K.small?44:56,half=K.small?62:72;
    /* Mount Damavand, far away: wide, with a blunt top */
    for(x=-half;x<=half;x++){
      var a=Math.max(0,Math.abs(x+(x<0?0:-1))-3)/(half-3),top=fy-tall+Math.pow(a,.86)*tall+(K.noise(x*2.1)>.55?1:0)+(a===0?(Math.abs(x)<2?1:0):0);
      for(y=Math.round(top);y<fy+2;y++){
        var d=y-(fy-tall),snow=d<tall*.34+Math.sin(x*.55)*4+K.noise(x*4.3)*6||(d<tall*.62&&(x+40)%13<2+K.noise(x)*1.4),lit=x<Math.sin(y*.3)*3-2;
        var c=snow?(lit?'#9fb2d0':'#7689ae'):(lit?'#35466a':'#2a3856');if(!snow&&K.noise(x*1.7+y*.9)>.93)c='#3f5279';
        if(y>fy-16&&K.dither(px+x+400,y)>(fy+2-y)/18)continue;                      /* mist at its foot */
        q(px+x,y,1,1,c);
      }
    }
    /* poplars, tall and thin */
    [[-50,17],[-45,24],[43,26],[48,35],[53,29],[58,21]].forEach(function(p){
      var b=Math.round(shore(fx+p[0],K));q(fx+p[0],b-3,1,4,'#6b4e38');
      for(y=0;y<p[1]-2;y++){var k=y/(p[1]-2),w=k<.12?0:k<.3?1:k>.94?1:2,yy=b-p[1]+y;q(fx+p[0]-w,yy,w*2+1,1,'#245a3a');q(fx+p[0]-w,yy,Math.max(1,w),1,(y*3+p[0]+90)%5<2?'#58a05c':'#3a7d49')}
    });
    /* meadow */
    for(x=0;x<K.W;x++){
      top=Math.round(shore(x,K));
      for(y=top;y<K.H;y++){d=y-top;var wave=Math.sin(x*.1+y*.06)*2;c=d<2?G1:d<9+wave?G2:d<30+wave?G3:d<42?G4:G5;if(d>3&&K.noise(x*3.1+y*17.7)>.968)c=d<14?G1:G2;q(x,y,1,1,c)}
      if(K.noise(x*5.3)>.55){q(x,top-1,1,1,G1);if(K.noise(x*2.7)>.55)q(x,top-2,1,1,G2)}
    }
    /* small flowers */
    for(var i=-24;i<16;i++){x=Math.round(fx-92+i*9.7+K.noise(i)*5);y=Math.round(shore(x,K))+3+Math.round(K.noise(i*7.1)*(x<lipX?4:6));if(x>fx-46&&x<fx+46||x>lipX-20&&x<fallX+12)continue;c=['#ff8b7a','#ffd76a','#ffffff'][(i+24)%3];q(x-1,y,3,1,c);q(x,y-1,1,3,c);q(x,y,1,1,(i+24)%3===1?'#c8702c':GOLD)}
    /* the blanket, seen a little from above */
    for(y=0;y<15;y++){
      var L=Math.round(fx-37-y*.55),R=Math.round(fx+36+y*.55),yy=fy-2+y;
      for(x=L;x<=R;x++){
        var u=(x-L)/(R-L),e=Math.min(x-L,R-x,y,14-y);c=e<1?RED2:e===2?GOLD:RED;
        if(e>3){var m=Math.floor(u*30),n=Math.floor(y/2);if((m+n)%6===0||(m-n+60)%6===0)c='#e0626a';if(m%6===3&&n%3===0)c=TURQ}
        q(x,yy,1,1,c);
      }
      if(y%2)continue;q(L-1,yy,1,1,CREAM);q(R+1,yy,1,1,CREAM);
    }
    q(fx-45,fy+13,90,1,'#1f5a34');
  }

  /* ---------- the stream ---------- */
  var wet=document.createElement('canvas'),mask=null;
  /* round rocks, light from above, moss on top */
  var ROCK=['#aab2bd','#868f9c','#666f7e','#4a5262','#343b4a'];
  function boulder(x,y,w,h){                                                                   /* y = where it stands */
    for(var j=0;j<h;j++)for(var i=-w;i<=w;i++){
      var a=i/(w+.4),b=(h-j-.5)/h,m=a*a+b*b*.95;if(j<h-1&&Math.abs(a)>.98-(b*b)*.55||m>1.02&&j<h*.7)continue;
      var l=-a*.5+b,c=l>.75?0:l>.35?1:l>-.05?2:3;K.px(x+i,y-h+j,1,1,b>.62&&K.noise(i*3+x)>.3?(l>.8?G1:G3):ROCK[c]);
    }
  }
  /* one dot of the falling water. u: 0 left .. 1 right, x: which thread, d: how far it has fallen */
  function curtain(u,x,d,t){
    var g=Math.floor(x/2),n=K.noise(g*4.7+1),m=K.noise(x*2.9),P=15+Math.floor(n*9),f=((d-t*(30+n*12)+n*70)%P+P*9)%P,side=Math.min(u,1-u);
    if(side<.05)return W4;if(side<.1)return W3;
    if(f<3+n*4&&m>.18)return f<1.5||n>.62?WHITE:'#c4ecf7';
    if(f<7+n*4)return W1;
    return n<.3?W3:n<.62?W2:'#62b8dd';
  }
  function waterfall(t){
    var T=K.reduce?.6:t,x,y,i,mid=(lipX+fallX)/2,floor=pondY-2;
    /* the calm water: from the left side of the page to a round shore under the hill */
    var end=fallX+(K.small?22:34),yt=K.H-pondH,X;
    for(x=0;x<=end;x++){
      var u0=K.clamp((x-(end-26))/26,0,1),a0=Math.round(yt+Math.sin(x*.06)*.9+Math.sin(x*.023+1)*.8+(1-Math.sqrt(1-u0*u0))*(pondH+1));
      for(y=a0;y<K.H;y++){var dp=y-a0;var lo=K.H-y;if(lo<5&&K.dither(x,y)>(lo+1)/6){K.px(x,y,1,1,'#0f2536');continue}K.px(x,y,1,1,dp<1?(u0>0?G1:'#1f5a34'):dp<3?W4:dp<6?W3:'#3585b8')}
    }
    /* light on the water, slow */
    for(i=0;i<K.W/9;i++){
      x=(K.noise(i*3.7)*(end-18)+Math.sin(T*.35+i)*4);y=yt+4+Math.floor(K.noise(i*5.3)*(pondH-5));var n0=3+K.noise(i*8.1)*7+Math.sin(T*.9+i*2)*1.5;if(x+n0>end-14)continue;K.px(x,y,n0,1,i%3?W2:W1);
    }
    /* long rings that start under the fall */
    for(i=0;i<3;i++){
      var q=(T*.22+i/3)%1,R=WF/2+q*(K.small?16:26),r=2+q*(pondH-4);K.ctx.globalAlpha=(1-q)*.8;
      for(var a=0;a<100;a++){if((a+i*7)%20>13)continue;var A=a/100*3.1416;X=Math.round(mid+Math.cos(A)*R);y=pondY-1+Math.sin(A)*r;if(X<end-10&&y<K.H)K.px(X,y,1,1,'#c4ecf7')}
    }K.ctx.globalAlpha=1;
    /* dark wet rock behind and next to the water */
    for(x=lipX-6;x<=fallX+7;x++){var tp=Math.round(bank(x,K))+(x<lipX?0:WIDE)+(x<lipX-3||x>fallX+4?3:1);for(y=tp;y<=floor;y++)K.px(x,y,1,1,K.noise(Math.floor(x/3)*3.3+Math.floor(y/2)*5.7)>.55?ROCK[3]:ROCK[4])}
    /* the falling water: a wide curtain, a little wider at the bottom */
    for(x=lipX-1;x<=fallX+1;x++){
      var lip=Math.round(bank(x,K))+WIDE,u=(x-lipX+1)/(WF+2),in0=x<lipX||x>fallX?5:x===lipX||x===fallX?1:0;
      for(y=lip+in0;y<=floor;y++)K.px(x,y,1,1,curtain(u,x+7,y-lip,T));
      /* where it bends over the edge: smooth and light */
      if(!in0){K.px(x,lip-1,1,1,W2);K.px(x,lip,1,1,W1);K.px(x,lip+1,1,1,(x*3+Math.floor(T*9))%7<4?WHITE:'#c4ecf7')}
    }
    /* a rock in the water splits it */
    var rx=Math.round(lipX+WF*.28),ry=Math.round(floor-(floor-bank(mid,K)-WIDE)*.36);
    if(floor-bank(mid,K)-WIDE>12){boulder(rx,ry+4,4,5);for(i=-3;i<=3;i++)if((i*2+Math.floor(T*8)+20)%5<3)K.px(rx+i,ry-1+Math.abs(i)*.5,1,1,WHITE)}
    /* rocks on both sides */
    var bl=Math.round(bank(lipX,K)),br=Math.round(bank(fallX,K))+WIDE,hi=floor-br;
    boulder(lipX-9,bl+Math.round((floor-bl)*.55),5,7);boulder(lipX-4,bl+5,4,7);boulder(lipX-5,bl+Math.round((floor-bl)*.72),5,8);boulder(lipX-14,floor+1,6,8);boulder(lipX-5,floor+3,6,8);boulder(lipX-20,floor+3,4,4);
    boulder(fallX+5,br+4,5,6);if(hi>9)boulder(fallX+9,br+Math.round(hi*.7),5,7);boulder(fallX+5,floor+3,6,9);boulder(fallX+14,floor+3,5,6);boulder(fallX+21,floor+5,3,3);
    /* mist, then foam: soft white clouds along the whole foot */
    for(y=0;y<7;y++)for(x=lipX-1;x<=fallX+1;x++)if(K.noise(x*1.9+Math.floor(y-T*5)*3.3)>.35+y*.09){K.ctx.globalAlpha=.4-y*.045;K.px(x,floor-2-y,1,1,WHITE)}K.ctx.globalAlpha=1;
    for(i=0;i*3.4<=WF+2;i++){
      var z=2+K.noise(i*2.3)*1.1+(K.reduce?0:Math.sin(T*4.4+i*1.9)*.6),fx=lipX-1+i*3.4,fy=floor+.5+(K.noise(i*5.1)-.5)*1.5;
      for(var j=-Math.ceil(z);j<=Math.ceil(z);j++){var w=Math.sqrt(Math.max(0,z*z-j*j));if(w<.5)continue;K.px(fx-w,fy+j*.75,w*2+1,1,j>z*.3?'#b9e4f3':WHITE)}
    }
    if(!K.reduce)for(i=0;i<9;i++){q=(T*(.6+K.noise(i)*.4)+K.noise(i*3.1))%1;K.ctx.globalAlpha=(1-q)*.8;K.px(lipX+K.noise(i*7.7)*WF+(K.noise(i*2.2)-.5)*q*8,floor-3-Math.sin(q*2.4)*7,1,1,WHITE)}K.ctx.globalAlpha=1;
    /* two water lilies and some reeds, far from the fall */
    [[.34,0,1],[.41,2,0],[.12,1,1]].forEach(function(l,i){var lx=Math.round(lipX*l[0]),ly=yt+pondH-5+l[1]+(K.reduce?0:Math.round(Math.sin(T*1.2+i*2)*.5));if(lx<8||K.small&&i>0)return;K.px(lx-4,ly,9,2,G4);K.px(lx-3,ly-1,7,2,G3);K.px(lx-2,ly-1,3,1,G2);K.px(lx+2,ly-1,1,2,W3);if(l[2]){K.px(lx-2,ly-3,4,2,'#ffb1c6');K.px(lx-1,ly-4,2,1,'#ffd9e2');K.px(lx-1,ly-2,2,1,GOLD)}});
    [[.62,10],[.65,14],[.68,9]].forEach(function(l,i){var rx0=Math.round(lipX*l[0]),sw=K.reduce?0:Math.sin(T*1.1+i)*1.2,h=l[1];if(lipX<60)return;for(var j=0;j<h;j++)K.px(rx0+sw*Math.pow(j/h,2),yt+4-j,1,1,'#1d4f2f');var hx=Math.round(rx0+sw);K.px(hx-1,yt-h,3,6,INK);K.px(hx,yt-h+1,1,4,'#a8643e')});
  }
  function water(t){
    var page=K.ctx,c=wet.getContext('2d'),from=meadow(K),soft=35,key=K.W+'x'+K.H;
    if(wet.key!==key){wet.key=key;wet.width=K.W;wet.height=K.H}
    if(0){
      wet.width=K.W;wet.height=K.H;mask=document.createElement('canvas');mask.key=key;mask.width=K.W;mask.height=K.H;var m=mask.getContext('2d');
      for(var i=0;i<soft;i++)for(var j=K.footY;j<K.H;j++)if(K.dither(from+i,j)>=i/(soft-K.noise(j*1.7)*soft*.45))m.fillRect(from+i,j,1,1);
    }
    c.clearRect(0,0,K.W,K.H);K.ctx=c;
    for(var x=lipX;x<K.W;x++){
      var a=Math.round(bank(x,K)),deep=x<=fallX?WIDE:WIDE+Math.round(1.5*K.clamp((x-fallX)/14,0,1)+Math.sin(x*.04)*1.2*K.clamp((x-fallX)/12,0,1)),round=x-lipX<5?Math.round(5-Math.sqrt(25-Math.pow(5-(x-lipX),2))):0;a+=round;deep-=round;
      c.fillStyle='#2f6b34';c.fillRect(x,a-1,1,1);c.fillStyle=W3;c.fillRect(x,a,1,deep);c.fillStyle=W4;c.fillRect(x,a,1,2);c.fillStyle=G1;c.fillRect(x,a+deep,1,1);
      for(var r=0;r<3;r++){var f=(x+t*(13+r*3.7)+r*31)%(23+r*5);if(f<8-r){c.fillStyle=r%2?W2:W1;c.fillRect(x,a+2+r*2+(r>1?1:0),1,1)}}
    }
    /* stones */
    [[-30,3],[20,6],[41,2]].forEach(function(s){var sx=K.footX+s[0],y=Math.round(bank(sx,K))+s[1];K.px(sx-3,y,7,3,'#6d7480');K.px(sx-2,y-1,5,1,'#98a0ac');K.px(sx-4,y+3,9,1,W1)});
    waterfall(t);floats(t);K.ctx=page;page.drawImage(wet,0,0);
  }

  /* ---------- sabzeh: green sprouts on a plate, tied with a red ribbon ---------- */
  function sabzeh(x,y,grow,wet){
    x=Math.round(x);y=Math.round(y);
    if(!wet){K.px(x-8,y,17,1,INK);K.px(x-7,y-1,15,1,INK);K.px(x-7,y,15,1,'#e8eef2');K.px(x-8,y-2,17,1,'#cfd8df')}
    if(grow<0)return;
    var h=Math.round(9*grow);if(h<1){for(var s=-5;s<6;s+=2)K.px(x+s,y-3,1,1,'#c99a55');return}
    K.px(x-7,y-1-h,1,h-1,INK);K.px(x+7,y-1-h,1,h-1,INK);
    for(var i=-6;i<=6;i++){var v=Math.max(1,h-(K.noise(i*3.1)>.5?1:0)-(Math.abs(i)>5?2:0));K.px(x+i,y-3-v,1,1,INK);K.px(x+i,y-2-v,1,v,i%3===0?G1:i%3===1?G2:G3)}
    if(grow>.7){K.px(x-6,y-6,13,2,RED);K.px(x-6,y-5,13,1,RED2);K.px(x-2,y-8,2,2,RED);K.px(x+1,y-8,2,2,RED);K.px(x,y-7,1,2,GOLD)}
  }
  var splash=[],floating=[],grownAt=-99,away=false;
  function floats(t){
    floating=floating.filter(function(f){
      var k=t-f.at,x=K.footX+f.x-k*21,y=bank(x,K)+7+Math.sin(k*4)*.8,c=K.ctx,see=1;
      var x0=lipX+WF*.58;
      if(x<x0){                                                                   /* over the edge, down, and then it rests in the pond */
        if(f.over===undefined)f.over=t;
        var z=t-f.over,y0=bank(x0,K)+7,y1=pondY+1;x=x0;y=y0+z*10+(z>.3?80*(z-.3)*(z-.3):0);
        if(y>=y1){
          if(!f.wet){f.wet=t;splash.push(t)}
          var r=t-f.wet;x=x0-r*(K.small?7:10)-K.ease(r/1.5)*8;y=y1-Math.abs(Math.sin(Math.min(r,1)*Math.PI*2))*(1-Math.min(1,r))*3+Math.sin(r*3)*.5+K.ease(r/1.2)*(K.small?2:5);see=K.clamp((x-4)/16,0,1)*K.clamp((14-r)/1.5,0,1);
          if(r>14||x<4)return false;
        }
      }
      c.globalAlpha=see;K.px(x-9,y+1,19,1,W1);sabzeh(x,y,1,true);c.globalAlpha=1;return true;
    });
  }

  /* ---------- the samovar and a glass of tea ---------- */
  var pourAt=-99,sipAt=-99;
  function samovar(t){
    var V=K.reduce?-1:t-pourAt,pour=V>=0&&V<2.5,hit=V>=0&&V<.42?Math.round(Math.sin(V*46)*1.4*(1-V/.42)):0,x=K.footX+27+hit,y=K.footY+4,B='#e2b04a',B2='#b07c28',B3='#ffe39a';
    var rows=[[2,-29],[4,-28],[4,-27],[3,-26],[5,-25],[7,-24],[7,-23],[7,-22],[6,-21],[4,-20],[6,-19],[7,-18],[8,-17],[8,-16],[8,-15],[8,-14],[8,-13],[7,-12],[6,-11],[5,-10],[3,-9],[3,-8],[4,-7],[6,-6],[7,-5],[7,-4]];
    rows.forEach(function(r){K.px(x-r[0]-1,y+r[1],r[0]*2+3,1,INK)});K.px(x-3,y-30,7,1,INK);K.px(x-8,y-3,17,1,INK);
    rows.forEach(function(r,i){var pot=r[1]<-20;K.px(x-r[0],y+r[1],r[0]*2+1,1,pot?'#e9eef5':B);K.px(x+r[0]-1,y+r[1],2,1,pot?'#aab6c8':B2);K.px(x-r[0]+1,y+r[1],1,1,pot?WHITE:B3)});
    K.px(x-5,y-23,3,2,'#d8485a');K.px(x+1,y-23,3,2,'#4a86d8');                       /* flowers painted on the teapot */
    K.px(x-11,y-23,4,1,INK);K.px(x-12,y-25,2,3,INK);K.px(x-11,y-24,3,1,'#e9eef5');    /* spout */
    K.px(x-8,y-14,17,1,B2);[-6,-2,2,6].forEach(function(d){K.px(x+d,y-16,1,1,B3);K.px(x+d,y-12,1,1,B2)});
    K.px(x-12,y-17,3,5,INK);K.px(x-11,y-16,2,3,'#7a3a20');K.px(x+10,y-17,3,5,INK);K.px(x+10,y-16,2,3,'#7a3a20');
    K.px(x-1,y-10,3,3,INK);K.px(x,y-9,1,3,B3);
    /* the glass: it slides under the tap, gets full, and slides back */
    x-=hit;var go=pour?K.ease((V-.3)/.3)*(1-K.ease((V-2.05)/.35)):0,fill=pour?(V<.3?1-V/.3:K.clamp((V-.75)/1,0,1)):1,gx=Math.round(x+12-12*go),gy=y+4+Math.round(go*3),lv=Math.round(fill*6);
    K.px(x+8,y+5,9,1,'#e8eef2');
    if(!sipping(t)){K.px(gx-3,gy-7,7,8,INK);K.px(gx-2,gy-6,5,6,'#3a4552');K.px(gx-2,gy-6,1,5,'#8fa3b5');K.px(gx-2,gy-lv,5,lv,'#c8602a');if(lv>1)K.px(gx-2,gy-lv+1,1,lv-1,'#f0a060');K.px(gx-2,gy-7,5,1,'#f3e2cf')}
    if(pour&&V>.7&&V<1.85){var top=y-6,to=gy-Math.max(1,lv);K.px(x,top,1,to-top,'#e07a34');K.px(x+1,top,1,to-top,'#c8602a');K.px(x-1+Math.floor(t*14)%3,to-1,1,1,'#ffc48a')}
    if(pour&&V<.42){K.px(x-14,y-26,3,1,GOLD);K.px(x+12,y-27,3,1,GOLD);K.px(x-13,y-30,2,2,GOLD);K.px(x+12,y-31,2,2,GOLD)}
    if(K.reduce)return;var full=!sipping(t)&&!pour;
    for(var i=0;i<(pour?6:3);i++){var k=(t*(pour?.9:.45)+i/(pour?6:3))%1;K.ctx.globalAlpha=(1-k)*.5;K.px(x-1+Math.sin(t*2+i*2+k*4)*2,y-31-k*13,2,2,WHITE);if(full)K.px(gx+Math.sin(t*2.3+i*2+k*3)*1.4,gy-9-k*8,1,2,WHITE)}K.ctx.globalAlpha=1;
  }

  /* kahoo sekanjabin: lettuce, and a little bowl of mint syrup to dip it in */
  var KAHOO=K.sprite(['..k...kk....','.klk.kllk...','.kllkkldlk..','klldkllddk..','kldldldldk..','.kldldlddkk.','.kddlddkkssk','..kkkkkkbbbb','.........bb.'],{k:INK,l:'#c9f08a',d:'#74bd52',s:'#d98a3c',b:'#4bbdb6'});

  /* ---------- the cat ---------- */
  var armsUp=false;
  function sipping(t){var z=t-sipAt;if(!K.reduce&&!armsUp&&z>0&&z<1.8)return Math.sin(z/1.8*Math.PI);return K.reduce||armsUp||!(t%9>5.2&&t%9<7)?0:Math.sin((t%9-5.2)/1.8*Math.PI)}
  /* o: lx, ly (where he looks), hop, s, glad, arms up */
  function drawCat(t,o){
    var L=P.line,B=P.blob,Q=P.shape,b=K.reduce?0:Math.sin(t*2.2)*.5,sw=K.reduce?0:Math.sin(t*1.7)*3,sip=sipping(t);P.begin();
    P.stretch(30,68,o.s||1);
    L([20,64,9,63,5+sw*.3,56,8+sw,48],8,F2);L([9,62,5.6+sw*.3,56,8+sw,48],5,F1);B(8+sw,47,3.6,3.6,F3);
    B(24,56+b*.4,15,12,F1);B(17,60,10,8,F2);B(31,50+b,11,13,F1);Q([12,60,10,66,16,64,18,67,23,64,26,67,30,63,30,56],F2);B(35,54+b,7,9,WHITE);L([18,56,14,60],1,F3);L([22,53,18,57],1,F3);
    if(o.up){B(32,66,4,2.4,F1);B(39,66,4,2.4,F1)}
    else{
      L([31,54,31,65],6,F1);B(32,66,4,2.4,F1);L([31,66,31,67],1,F3);
      if(o.push){                                                                  /* the same leg, but it reaches out */
        var A=[37,52],w=o.push,D=Math.hypot(w[0]-A[0],w[1]-A[1])||1,m=7.7,q=Math.min(D,m*2-.1),nx=(w[0]-A[0])/D,ny=(w[1]-A[1])/D,bend=Math.sqrt(m*m-q*q/4);
        var ex=A[0]+nx*q/2-ny*bend,ey=A[1]+ny*q/2+nx*bend*.9,px=A[0]+nx*q,py=A[1]+ny*q;       /* the elbow bends to the back */
        L([A[0],A[1],ex,ey],7.4,F2);L([ex,ey,px,py],6.8,F2);L([A[0],A[1],ex,ey],6,F1);L([ex,ey,px,py],5.4,F1);B(px+.8,py+.5,3.7,2.7,F1);
        P.stamp(px+1,py+1,[[1,0,1,2,F3],[-1,0,1,2,F3]]);
      }else if(sip<=0.02){L([37,54,38,65],6,F1);B(39,66,4,2.4,F1);L([39,66,39,67],1,F3)}
      else{var py=60-sip*20,px=43-sip*2;L([36,52,42,57-sip*5,px,py],7.6,'#8e8b98');L([36,51,42,56.4-sip*5,px,py],5.6,F1);B(px+1,py,3.6,3.3,'#8e8b98');P.stamp(px,py,[[-1,-8,7,9,INK],[0,-7,5,7,'#c8602a'],[0,-8,5,1,'#f3e2cf'],[0,-7,1,6,'#f0a060'],[-3,-2,3,4,F1],[-3,2,4,1,'#8e8b98'],[0,-2,2,1,F1],[0,0,2,1,F1],[0,-1,2,1,'#8e8b98'],[5,-3,1,4,F1]])}
    }
    var hy=(o.hd||0),tilt=(K.reduce?0:Math.sin(t*1.1)*.04)+(o.lx||0)*.05-sip*.12;
    P.save();P.move(0,b+hy);P.turn(34,42,tilt);
    B(34,41,12,5,F2);Q([20,26,15,33,19,34,17,39,23,39,24,43,30,42,34,45,38,42,44,43,45,39,51,39,49,34,53,33,48,26],F1);
    Q([22,23,21,11,31,17],F1);Q([24,21,23,14.5,29,18],PINK);Q([37,17,47,11,46,23],F1);Q([39,18,45,14.5,44,21],PINK);
    B(34,27,14,11.5,F1);L([34,17,34,20],1.4,F2);L([30.5,17.6,31,20],1.2,F2);L([37.5,17.6,37,20],1.2,F2);
    B(35.4,33.4,5.6,3.6,WHITE);
    var shut=o.glad||sip>.6||(!K.reduce&&t%4.7<.14);
    [29,41].forEach(function(ex){
      if(shut){P.stamp(ex,27,[[-3,1,1,1,INK],[-2,0,1,1,INK],[-1,-1,3,1,INK],[2,0,1,1,INK],[3,1,1,1,INK]]);return}
      var px=Math.round((o.lx||0)*1.4),py=Math.round((o.ly||0)*1.4);
      P.stamp(ex,26.4,[[-2,-4,5,1,INK],[-3,-3,7,6,INK],[-2,3,5,1,INK],[-2,-3,5,6,EYE],[-2,1,5,2,'#8fd2f5'],[-1+px,-2+py,3,3,INK],[-1+px,-2+py,1,1,WHITE],[-2,-3,1,1,INK],[2,-3,1,1,INK]]);
    });
    P.stamp(35,31,[[-1,-1,3,1,PINK2],[0,0,1,1,PINK2]].concat(o.glad?[[-2,2,1,1,INK],[-1,3,3,2,'#c2483a'],[2,2,1,1,INK]]:[[0,1,1,1,F3],[-2,2,1,1,INK],[-1,3,1,1,INK],[0,2,1,1,INK],[1,3,1,1,INK],[2,2,1,1,INK]]));
    [[17,31],[17,34],[50,31],[50,34]].forEach(function(w,i){P.stamp(w[0],w[1],[[0,0,3,1,F3]])});
    /* a red tulip behind his ear */
    P.stamp(46,16,[[-1,-4,1,2,'#ff7d6e'],[1,-4,1,2,'#ff7d6e'],[3,-4,1,2,'#ff7d6e'],[-1,-3,5,4,'#e8483f'],[2,-2,2,3,'#b32c34'],[0,1,3,1,G3]]);
    P.restore();
    L([26,45+b,34,48+b,42,45+b],2.4,TURQ);B(35,49.6+b,2.1,2.1,GOLD);
    if(o.up){                                                                      /* both paws up, in front of his fur */
      var hi=o.up*30,ws=(o.wave||0)*3;
      var x0=K.footX-44,y0=K.footY-63;[[21,13,-1],[45,54,1]].forEach(function(a){
        var hx=a[1]+ws,hy=50-hi-(a[2]*ws*1.4),ex=(a[0]+hx)/2+a[2]*3,ey=(51+hy)/2+3;
        L([a[0],52,ex,ey,hx,hy],7.4,F2);L([a[0],52,ex,ey,hx,hy],5.8,F1);B(hx,hy,3.6,3.4,F1);if(a[2]>0)reach=[x0+hx,y0+hy-(o.hop||0)];P.stamp(hx,hy,[[-1,-1,2,2,PINK],[-2,-2,1,1,PINK],[1,-2,1,1,PINK]]);
      });
    }
    var x=K.footX-14;K.ctx.globalAlpha=.3;K.px(x-18,K.footY+4,36,2,RED2);K.ctx.globalAlpha=1;
    P.show(x-30,K.footY+5-68-(o.hop||0));
  }

  /* ---------- kites ---------- */
  var loopAt=-99,partyAt=-99,KITES=[['#ff9a4a','#ffc48a','#e0603a',TURQ],[TURQ,'#8fe8e0',TURQ2,GOLD],['#e85a78','#ffa9bb','#b03454','#ffe39a'],['#a78bf0','#d9ccff','#6f55c0','#ffb45a']];
  function drawKite(x,y,k,t,lean){
    x=Math.round(x);y=Math.round(y);
    /* a tail of paper rings */
    for(var i=1;i<8;i++){var tx=x+Math.sin(t*3.2-i*.7)*i*.55-lean*i*1.2,ty=y+10+i*2.6;K.px(tx-1,ty-1,3,3,INK);K.px(tx,ty,1,1,i%2?k[3]:k[1]);K.px(tx-1,ty,1,1,i%2?k[3]:k[1]);K.px(tx+1,ty,1,1,i%2?k[3]:k[1])}
    for(var d=-11;d<=11;d++){var w=Math.round((d<0?(d+11)/11:(11-d)/11)*8);K.px(x-w-1,y+d,w*2+3,1,INK);if(d>-11&&d<11){K.px(x-w,y+d,w,1,d<0?k[0]:k[3]);K.px(x,y+d,w+1,1,d<0?k[3]:k[0]);K.px(x,y+d,1,1,k[2])}}
    K.px(x-7,y,15,1,k[2]);K.px(x-3,y-4,2,2,WHITE);K.px(x+2,y-4,2,2,WHITE);K.px(x-3,y-3,1,1,INK);K.px(x+3,y-3,1,1,INK);K.px(x-2,y+3,1,1,INK);K.px(x-1,y+4,3,1,INK);K.px(x+2,y+3,1,1,INK);     /* a smile */
  }
  function string(x0,y0,x1,y1){var n=Math.round(Math.hypot(x1-x0,y1-y0));K.ctx.globalAlpha=.55;for(var i=0;i<n;i++){var k=i/n;if(i%2===0)K.px(x0+(x1-x0)*k,y0+(y1-y0)*k+Math.sin(k*Math.PI)*7,1,1,'#e8e0d0')}K.ctx.globalAlpha=1}
  var kx=0,ky=0,fleet=[],freeAt=-1;
  function spot(i){var x=K.footX+(K.small?[-38,-18,3]:[-38,-16,5])[i];var y=skyY(K,x,(K.small?K.footY-80:K.footY-92)+[9,-3,5][i]);
    if(K.small&&i<2&&y>K.footY-68){x-=20;y=skyY(K,x,K.footY-76)}                 /* short phones: beside his head, not behind it */
    return[x,y]}
  var reach=null,pawX=null;                                                     /* the strings are in his paw, also when it goes up */
  function paw(){var a=[K.small?2:3,-3];if(reach&&partyAt>0&&K.t-partyAt<5&&K.t>=partyAt)a=[reach[0]-K.footX,reach[1]-K.footY];if(!pawX||K.reduce)pawX=a;else{pawX[0]+=(a[0]-pawX[0])*.35;pawX[1]+=(a[1]-pawX[1])*.35}return[K.footX+pawX[0],K.footY+pawX[1]]}
  function kites(t){
    var bx=kiteX(K),by=kiteY(K),sway=K.reduce?0:1,l=(t-loopAt)/1.5,lean=Math.cos(t*.9)*.6*sway,p=paw();
    kx=bx+Math.sin(t*.9)*4*sway;ky=by+Math.sin(t*1.7)*2*sway;
    if(l>0&&l<1&&!K.reduce){var a=K.ease(l)*Math.PI*2;kx+=Math.sin(a)*9;ky+=(1-Math.cos(a))*8;lean=Math.cos(a)}
    /* first all strings, then all kites; when they are let go, they fly away to the right, not across the name */
    var list=fleet.map(function(f){
      var to=spot(f.i),u=K.reduce?1:K.out((t-f.at)/1.1),x=p[0]+(to[0]-p[0])*u+Math.sin(t*1.3+f.i*2)*2*sway*u,y=p[1]-12+(to[1]-p[1]+12)*u+Math.sin(t*2+f.i)*2*sway*u,v=freeAt<0||K.reduce?0:Math.max(0,t-freeAt-(2-f.i)*.35);
      return{x:x+v*v*22+v*8,y:v?Math.max(y-v*13-v*v*3,Math.min(y,x+v*v*22+v*8-12<K.ctaRight?K.under+12:-99)):y,u:u,v:v,k:KITES[f.i+1],i:f.i};
    }).filter(function(e){return e.x<K.W+14&&e.y>-30});
    string(p[0],p[1],kx,ky+10);
    list.forEach(function(e){if(!e.v)string(p[0],p[1],e.x,e.y+10);else string(e.x-10-e.v*4,e.y+34,e.x,e.y+10)});
    list.forEach(function(e){K.ctx.globalAlpha=K.clamp(e.u*3,0,1);drawKite(e.x,e.y,e.k,t+e.i,Math.cos(t+e.i)*.5+e.v);K.ctx.globalAlpha=1});
    drawKite(kx,ky,KITES[0],t,lean);
  }

  /* ---------- the grass with the knots ---------- */
  var tied=[],MANY=3,BOW=K.sprite(['o.......o','oo.....oo','.oo...oo.','..ooooo..','...ggg...','..ogggoo.','..ogggo.o','...oooo.o','...o.o.oo','...o.o...','..oo.oo..','..o...o..','.oo...oo.','.o.....o.'],{o:'#c6f486',g:GOLD});
  function grass(t){
    for(var i=0;i<MANY;i++){
      var x=knotX(i),y=Math.round(shore(x,K))+3,at=tied[i],k=at===undefined?0:K.reduce?1:(t-at)/.4,w=K.reduce?0:Math.sin(t*1.8+i)*1.1;
      [-4,4].forEach(function(d){for(var j=0;j<5;j++)K.px(x+d+(j>2?w*.5:0),y-j,1,1,G3)});
      if(k<1){                                                                      /* two long blades; when tied, they bend to each other first */
        for(var j=0;j<13;j++){var h=j/12,s=1.4+h*2.6,b=K.ease(k)*Math.sin(h*Math.PI*1.1)*4;K.px(x-s+w*h*h+b,y-j,1,1,h>.6?'#c6f486':G1);K.px(x+s+w*h*h-b,y-j,1,1,h>.6?'#c6f486':G2)}
      }else K.put(BOW,x-4,y-13-(K.reduce?0:K.jump(at+.4,3,.3)));
    }
  }

  /* ---------- goldfish that jump out of the stream ---------- */
  var FISH=['..kkkk.....','.koooook.kk','kwkoooookok','kkooooooook','koyyyoookok','.kkoook.kkk','...kkk.....'],FC={k:INK,o:'#ff9a3c',w:WHITE,y:'#ffd08a'};
  function fish(t){
    if(K.reduce)return;
    var T=t-partyAt,list=[];if(T>0&&T<5)for(var i=0;i<4;i++)list.push([(T-.3-i*.75)/.9,-46+i*25]);else list.push([(t%11-6)/.8,-4]);
    list.forEach(function(f){
      if(f[0]<=0||f[0]>=1)return;var k=f[0],x=Math.round(K.footX+f[1]-k*20),y=Math.round(bank(K.footX+f[1],K)+7-Math.sin(k*Math.PI)*16),m=(.5-k)*1.3;
      FISH.forEach(function(r,j){for(var i=0;i<11;i++)if(FC[r[i]])K.px(x+i-5,y+j-3+Math.round((i-5)*m),1,1,FC[r[i]])});
      if(k<.14||k>.86)for(var i=0;i<4;i++)K.px(x-6+i*4,bank(x,K)+3-(i%2)*3,2,1,WHITE);
    });
  }

  /* ---------- one picture ---------- */
  var throwAt=-99,tieAt=-99,gladAt=-99;
  /* where the sabzeh is while he pushes it, bit by bit, to the edge of the blanket */
  var hands=false,dancing=false;
  var TAP=[.55,1.62];
  function slide(T){var a=K.ease((T-TAP[0])/.1),b=K.clamp((T-TAP[1])/.26,0,1);return[K.footX+10+a*2+b*3.5,K.footY+8+a+b*5]}
  /* his front paw: it goes up, waits a moment in the air, taps fast, and goes back. The leg never gets longer */
  function swat(T){
    var rest=[39,65.5],up=[43.5,57.5],p=rest;
    TAP.forEach(function(q,n){
      var d=T-q;if(d<-.36||d>.5)return;
      var hit=[45.5+n,64.4],a=K.ease((d+.36)/.2),b=K.ease((d+.05)/.07),c=K.ease((d-.17)/.3);
      p=[rest[0]+(up[0]-rest[0])*a,rest[1]+(up[1]-rest[1])*a];p=[p[0]+(hit[0]-p[0])*b,p[1]+(hit[1]-p[1])*b];p=[p[0]+(rest[0]-p[0])*c,p[1]+(rest[1]-p[1])*c];
    });
    return p;
  }
  function scene(t){
    var T=K.reduce?-1:t-throwAt,J=K.leap(Math.max(cat.spoke,cat.poke),6),o={hop:J.h,s:J.s,lx:0,ly:0},Y=K.reduce?(dancing?.4:-1):t-partyAt,k=t-tieAt,l=t-loopAt;
    var r=t%8;if(r<2){o.lx=.9;o.ly=-.9}else if(r>5.5){o.lx=-.8;o.ly=.5}                 /* he watches his kite, then the stream */
    if(l>=0&&l<1.7){o.lx=.9;o.ly=-1}
    if(k>=0&&k<1.5){o.lx=-1;o.ly=.4}
    if(T>=0&&T<2.2){                                                                      /* like every cat: a tap, an innocent look, and one more tap */
      var calm=T>.82&&T<1.22;o.lx=calm?0:.8;o.ly=calm?0:1;if(!calm)o.hd=1;o.hop=0;o.s=1;o.push=swat(T);
    }else if(T>=2.2&&T<4.6){o.lx=T<3?.5:-.3;o.ly=1}                                       /* he watches it float away */
    if(Y>=0&&Y<4.4){var q=K.leap(partyAt+Math.floor(Y/.85)*.85,9,.68);o.hop=q.h;o.s=q.s;o.up=.8+q.h/45;o.wave=Math.sin(Y*7.4);o.glad=true;o.lx=o.ly=0}
    else if(!K.reduce&&t-gladAt>=0&&t-gladAt<1.8)o.glad=true;
    armsUp=!!o.up||K.busy||!!o.push;
    kites(t);grass(t);samovar(t);drawCat(t,o);
    K.put(KAHOO,K.footX-35,K.footY+4);
    if(!hands)sabzeh(K.footX+10,K.footY+8,away?-1:K.reduce?1:K.ease((t-grownAt)/1.6));else K.px(0,0,0,0,INK);
    if(hands){sabzeh(K.footX+10,K.footY+8,-1);var g=slide(T);sabzeh(g[0],g[1],1,true)}
    fish(t);
    while(splash.length){splash.pop();K.burst(lipX+WF*.58,pondY-1,22,{cols:[WHITE,W1,'#bfeaf6'],vx:46,vy:22,vr:20,g:100,life:.6})}
    K.lift(cat,Y>=0&&Y<4.4?0:o.hop);K.shift(kite,kx-kiteX(K));
  }
  /* a small teapot on the S */
  function pot(q,t,k){
    var D='#20242c',A='#4bbdb6',A2='#2b8883',A3='#a6efe6',up=k<.5?Math.round(Math.sin(k/.5*Math.PI)*3):0,rows=[8,12,14,14,14,14,12,10];
    rows.forEach(function(w,i){q(11-w/2-1,22+i,w+2,1,D)});q(6,30,10,1,D);rows.forEach(function(w,i){q(11-w/2,22+i,w,1,A);q(11+w/2-3,22+i,3,1,A2)});q(6,24,2,3,A3);q(8,26,2,2,'#ffe39a');q(12,25,2,2,'#ff8b7a');
    q(17,23,4,2,D);q(19,21,2,3,D);q(18,23,2,1,A);q(20,21,1,2,A);                       /* spout */
    q(1,23,3,1,A2);q(0,24,2,4,A2);q(1,28,3,1,A2);                                        /* handle */
    q(7,20-up,8,2,D);q(8,20-up,6,1,A);q(10,18-up,2,2,D);q(10,18-up,2,1,GOLD);q(8,21-up,6,1,A2);
    if(K&&K.reduce)return;for(var i=0;i<3;i++){var s=(t*(k<1.2?1.4:.5)+i/3)%1;if(k<1.2||i<2)q(19+Math.sin(t*3+i*2)*1.3,20-s*(k<1.2?16:9),k<1.2?2:1,2,s>.7?'#5a6470':'#b9c3cc')}
  }

  /* ---------- words and clicks ---------- */
  var chat=K.turns(["Sizdah be dar!","Day 13 is for picnics!","Would you like some chai?","Nobody stays home today!"]),bye=K.turns(["Goodbye, bad luck!","Oops! It just fell in.","Float away, sabzeh!"]),whee=K.turns(["Wheee!","Look at it go!"]),
      WISH=["Tie a knot, make a wish!","I wished for tuna. One more!"];
  K.on(cat,function(){K.say(cat,chat())});
  var tea=K.turns(["Chai is ready!","Careful, it's hot!","Another glass? Always!"]);
  K.on(samo,function(){pourAt=K.t;K.show(2600,[[cat,tea(),function(){gladAt=K.t}]],function(){sipAt=K.t+2.9})});
  K.on(kite,function(){loopAt=K.t;K.show(1400,[[cat,whee()]])});
  K.on(sabz,function(){
    if(away)return;
    throwAt=K.t;away=true;hands=!K.reduce;
    K.after(1880,function(){
      hands=false;var a=slide(3),x=K.footX+17;
      K.fly({a:a,b:[x,bank(x,K)+7],arc:4,time:.3,draw:function(x,y){sabzeh(x,y,1,true)},done:function(f){
        if(!K.reduce)floating.push({x:f.b[0]-K.footX,at:K.t});K.burst(f.b[0],f.b[1],26,{cols:[WHITE,W1,'#bfeaf6'],vx:50,vy:28,vr:22,g:90,life:.75});
      }});
    });
    K.show(2900,[[cat,bye(),function(){gladAt=K.t}]],function(){away=false;grownAt=K.t+.2});      /* new sprouts grow on the plate */
  });
  K.on(knots,function(){
    if(tied.length>=MANY){tied=[];fleet=[];freeAt=-1;K.say(cat,"New grass, new wishes!");return}
    var i=tied.length;tied.push(K.t);tieAt=K.t;var x=knotX(i);
    /* every knot is a wish, and every wish is a kite */
    K.after(380,function(){K.burst(x,shore(x,K)-6,9,{cols:[GOLD,WHITE,G1],vx:22,vy:10,vr:14,g:30,life:.8});fleet.push({i:i,at:K.t})});
    if(i<MANY-1){K.show(1500,[[cat,WISH[i]]]);return}
    K.busy=true;dancing=true;
    K.after(1500,function(){
      partyAt=K.t;K.after(1500,function(){freeAt=K.t});                            /* he lets the strings go */
      K.show(4500,[[cat,"There they go, all three wishes!"],[cat,"Sizdah be dar!",function(){gladAt=K.t}]],function(){dancing=false;fleet=[]});
    });
  });
  K.start();
}
