/* Earth Day: the Earth itself, small and round, with the real map on it.
   Visitors let the cloud rain on it so forests grow, and send the moon around to clean up the litter in space. */
import {kit} from './kit';
export function start(){
  var INK='#141a2b',WHITE='#ffffff',GOLD='#ffd75e',PINK='#ff9fb0',MOON='#e9e4d4',MOON2='#c4bda9',MOON3='#9a9484',ARM='#3d93e6',ARM2='#2b6fc4';
  /* the map: 60 rows from north to south, 120 dots each, written as hex (land shapes: Natural Earth, public domain) */
  var MAP='00000000000000000000000000000000000000000000000000000000000000000001fe0ff800000000000000000000000fe3fffc00d00000180000000000192fc7fff80000002003800000000018bec07ff800000201fff4100003c003cbf83fe0000c0037ffffff8087ffffffae3f80007fcff7ffffffff03ffffffbc1c0600effffffffffffe07fffff8300c0003dfffffffffff5c0083fff83a000022cfffffffffe0400000fffe3f0000209fffffffff80c000007fffbf80007ffffffffffff08000001ffffc00001ffffffffffff00000001ffffc00001ffd7bffffffd00000001ffff800005df877ffffff900000001fffe000007073fbfffff6000000001fffe000007097fbfffffa300000000fffc000003e00fffffff0d000000007ff8000007f98fffffff90000000001f0800000fffef7fffff80000000000f0000001fffff8fffff0000000000060400001ffff7f1fdfc0000000000072080001ffff3e0f1e8000000000001e000003ffffbc0e1f08000000000003000003fffff00607000000000000011d0001fffff8060100000000000000bf0000fffff80000040000000000003fe00043fff00008300000000000003fe00001ffe00006e00000000000007ff80001ffc00002688000000000007ffe0000ff800002007000000000007fff0000ff800000c03800000000003fff0000ff800000000000000000001ffe0000ffc80000019000000000000ffe0000ff98000007d8000000000007fe0000ff1000000ff8000000000007fc00007f3000003ffc00000000000ff000007e0000003ffe00000000000ff000007e0000003ffe00000000000fe000003c0000001ffe00000000000fc0000020000000103c00000000001f80000000000000001c02000000001e00000000000000000002000000000c00000000000000000004000000001c000000000000000000080000000018000000000000000000000000000018000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000004000000000f01fffff800000000000e000002efffefffffffc00000102f4f0001fffffffffffffff0001ffffff8001fffffffffffffffe0023fffffc01c3fffffffffffffffc0007fffffff3fffffffffffffffffe0ffdfffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
  function R(K){return K.small?28:40}
  function cx(K){return K.footX}
  function cy(K){return K.footY-(K.small?0:2)}
  var K=kit({
    cls:'earth',big:true,color:'#8fd0ff',foot:[46,70],low:34,
    boxes:function(K){var r=R(K),x=cx(K),y=cy(K);return[[x-r-6,y-r-22,x+r+4,y+r],[x-r-26,y-r-2,x-r,y+r]]},
    keep:function(K){var r=R(K),x=cx(K),y=cy(K),m=moonAt(0);return[[x-r*.75,y-r-(grown?(K.small?9:13):0),x+r*.75,y+r*.6],[m[0]-9,m[1]-9,m[0]+9,m[1]+9],[cloudX()-12,cloudY()-8,cloudX()+12,cloudY()+8]]},
    place:function(K){var r=R(K),m=moonAt(0);earth.head=r;earth.rside=[r*2,-10];K.area(earth,cx(K)-r,cy(K)-r,r*2,r*2);K.area(cloud,cloudX()-12,cloudY()-8,24,16);K.area(moon,m[0]-9,m[1]-9,18,18);globe=null},
    sky:sky,draw:scene,
    top:{word:'Grow!',label:'Little plant on the name. Press it',draw:plant}
  });
  if(!K)return;
  var earth=K.button('earth','The Earth, small and round. Press to spin it',{head:0,side:[-2,8],rside:[60,-10],hop:4}),cloud=K.button('cloud','Little rain cloud. Press to water the Earth'),moon=K.button('moon','The moon. Press to send it around the Earth',{head:9,side:[-2,2],rside:[20,-4],hop:4});
  var globe=null,spin=1.75,fast=0,Z=68,P=K.puppet(Z*2,Z*2,['#a9e27a','#6cc05a','#3f9450','#2a6a45','#8a5f3f','#ffb3d0',ARM,ARM2,'#9fb0c8','#7488a6',WHITE,'#d6dbe8','#ffb347','#e07f2e','#f7d154','#2b3245','#b98a5a','#7d5636','#7fd0a0','#4d9c74'],INK);
  var rainAt=-99,lapAt=-99,spinAt=-99,partyAt=-99,gladAt=-99,grown=0,clean=false,stars=[];
  function moonAt(a){var r=R(K),u=[r+(K.small?9:15),-r*.72];return[cx(K)+u[0]*Math.cos(a),cy(K)+u[1]*Math.cos(a)+r*.88*Math.sin(a),Math.sin(a)]}
  function cloudX(){return cx(K)-R(K)-(K.small?7:9)}
  function cloudY(){return cy(K)-R(K)*(K.small?.98:.95)}

  /* ---------- the sky ---------- */
  function sky(t){
    for(var i=0;i<46;i++){
      var x=K.noise(i*7.3)*K.W,y=K.noise(i*3.9+2)*K.H,tw=K.reduce?.7:.5+.5*Math.sin(t*(.7+K.noise(i)*1.2)+i),text=Math.abs(x-K.W/2)<K.W*.25&&y>K.H*.12&&y<K.H*.84;
      K.ctx.globalAlpha=(text?.12:.5)*(.35+.65*tw);K.px(x,y,1,1,i%5?'#cfe0ff':GOLD);if(i%9===0&&!text&&tw>.7){K.px(x-1,y,3,1,'#cfe0ff');K.px(x,y-1,1,3,'#cfe0ff')}
    }
    K.ctx.globalAlpha=1;
  }

  /* ---------- the ball: every dot knows its place on the map ---------- */
  var TILT=.3,ROLL=-.2,ca=Math.cos(TILT),sa=Math.sin(TILT),cb=Math.cos(ROLL),sb=Math.sin(ROLL);
  function make(){
    var r=R(K),n=r*2+1,c=document.createElement('canvas');c.width=c.height=n;globe={r:r,n:n,c:c,q:c.getContext('2d'),d:[]};globe.im=globe.q.createImageData(n,n);
    for(var j=0;j<n;j++)for(var i=0;i<n;i++){
      var X=(i-r)/(r+.4),Y=(r-j)/(r+.4),m=X*X+Y*Y;if(m>=1)continue;var W=Math.sqrt(1-m);
      var x=X*cb-Y*sb,q=X*sb+Y*cb,y=q*ca+W*sa,z=-q*sa+W*ca;
      globe.d.push([(j*n+i)*4,Math.min(59,Math.floor((90-Math.asin(K.clamp(y,-1,1))*57.29578)/3)),Math.atan2(x,z)*19.0986+60,X*-.5+Y*.52+W*.7,K.dither(i,j),m]);
    }
  }
  var rgb=function(h){var n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
  var SEA=['#7cc8f7','#48a5ec','#3389da','#2769b8','#1d4a8c','#142f61'].map(rgb),ICE=['#ffffff','#f2f8ff','#dcebfa','#b5cbe6','#7f98c0','#4b5f8c'].map(rgb),SAND=['#f8e2a0','#efcf82','#dfb566','#b98d4e','#846340','#4c3d38'].map(rgb),
      DULL=['#c3c78a','#a9b272','#8f9b60','#6f7c4f','#4e5a42','#2c3738'].map(rgb),LUSH=['#b2ea7c','#83d463','#5bbb55','#3c964b','#286b43','#18403a'].map(rgb),LAMP=rgb('#ffd98a');
  /* clouds: row, place, width, height, squeeze */
  var PUFF=[[13,8,7,3.4,.75],[16,46,6,3,.8],[12,84,8,3.2,.7],[42,22,8,3.4,.8],[45,62,7,3.6,.75],[41,100,9,3.4,.8]];
  function isLand(row,col){return parseInt(MAP[row*30+(col>>2)],16)>>(3-(col&3))&1}
  function ball(t,x0,y0){
    if(!globe||globe.r!==R(K))make();
    var d=globe.im.data,off=spin*19.0986;d.fill(0);
    globe.d.forEach(function(p){
      var col=((Math.floor(p[2]-off)%120)+120)%120,row=p[1],l=p[3],b=l>.93?0:l>.62?1:l>.36?2:l>.14?3:l>-.04?4:5,cuts=[.93,.62,.36,.14,-.04],c;
      if(b<5&&l-cuts[b]<.07&&p[4]>(l-cuts[b])/.07)b++;                                    /* dotted edge between two shades */
      var on=isLand(row,col);
      if(row<4||row>51&&on||(row<10&&on&&col>36&&col<54))c=ICE[b];
      else if(!on)c=SEA[b];
      else if((row>19&&row<25&&col>53&&col<80)||(row>35&&row<40&&col>98&&col<107)||(row>16&&row<20&&col>86&&col<97))c=SAND[b];
      else c=(K.noise(col*3.1+row*7.7)<grown/3?LUSH:DULL)[b];
      if(b===5&&on&&K.noise(Math.floor(col/3)*5.7+Math.floor(row/2)*2.3)>.62&&K.noise(col*3.7+row*9.1)>.35)c=LAMP;                                  /* city lights at night */
      for(var q=0;q<PUFF.length;q++){                                                     /* soft clouds, a little slower than the land */
        var u=PUFF[q],e=(((p[2]-off*.96-u[1])%120)+180)%120-60,v=(row+.5-u[0])*2;e*=u[4];
        if(e*e/(u[2]*u[2])+v*v/(u[3]*u[3])<1||(e-u[2]*.5)*(e-u[2]*.5)/(u[2]*u[2]*.4)+(v+2.4)*(v+2.4)/(u[3]*u[3]*.7)<1){c=ICE[Math.min(5,b+(v>u[3]*.45?2:1))];break}
      }
      if(p[5]>.95&&l>0)c=SEA[0];                                                          /* thin air on the lit edge */
      var k=p[0];d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255;
    });
    globe.q.putImageData(globe.im,0,0);K.ctx.drawImage(globe.c,Math.round(x0-globe.r),Math.round(y0-globe.r));
  }
  /* a soft blue glow around it */
  function glow(x0,y0){
    var r=R(K);for(var j=-r-6;j<=r+6;j++)for(var i=-r-6;i<=r+6;i++){var m=Math.hypot(i,j);if(m>r&&m<r+6&&K.dither(i+200,j+200)>.25+(m-r)/7&&i*-.5+j*-.5>-r*.55)K.px(x0+i,y0+j,1,1,m<r+2?'#4f9fe6':'#274f86')}
  }

  /* ---------- the forests: real trees standing on the ball ---------- */
  var SPOTS=[[62,-120],[55,-105],[63,-95],[52,-90],[58,-75],[50,-72],[66,-145],[52,-120],[62,15],[52,20],[58,32],[66,28],[50,38],[62,48],[55,58],[66,68],[57,78],[50,88],[63,95],[56,106],[67,118],[52,120],[60,132],[54,44],[64,150],[70,100],[47,8],[48,-100],[71,-60],[72,-40]].map(function(s,i){return{a:s[0]/57.29578,o:s[1]/57.29578,h:9+i*5%6,i:i,g:i*7%3,pine:i%3!==1}});
  function where(a,o,h){
    var y=Math.sin(a),c=Math.cos(a),x=c*Math.sin(o+spin),z=c*Math.cos(o+spin),q=y*ca-z*sa,w=y*sa+z*ca,X=x*cb+q*sb,Y=-x*sb+q*cb;
    return[X*h,-Y*h,w];
  }
  var bornAt=[-99,-99,-99],low=1,wiltAt=-99;                                       /* low: how high the trees are now (short while the animals pass) */
  function forest(t,front,bob){
    var r=R(K),sc=K.small?.78:1,list=[];
    SPOTS.forEach(function(s){
      if(s.g>=grown)return;var k=K.reduce?1:K.clamp((t-bornAt[s.g]-(s.i%10)*.07)/.55,0,1);if(!k)return;
      var a=where(s.a,s.o,r-1);if((a[2]>-.05)!==front)return;if(!front&&a[2]<-.72)return;
      k=k<1?1+Math.pow(2,-9*k)*Math.sin((k*9-.75)*2.1)*-1:1;k*=low;var b=where(s.a,s.o,r+s.h*sc*Math.max(0,k));list.push([a,b,s]);
    });
    list.sort(function(p,q){return p[0][2]-q[0][2]});
    list.forEach(function(e){
      var a=e[0],b=e[1],s=e[2],x0=Z+a[0],y0=Z+a[1],x1=Z+b[0],y1=Z+b[1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=4.1*sc*Math.min(1,low*1.3);
      P.line([x0,y0,x0+dx*.4,y0+dy*.4],1.6,'#8a5f3f');
      if(s.pine){
        [[.2,.72,1],[.48,1,.72]].forEach(function(q){var ax=x0+dx*q[0],ay=y0+dy*q[0],tx=x0+dx*q[1],ty=y0+dy*q[1];P.shape([ax+nx*w*q[2],ay+ny*w*q[2],tx,ty,ax-nx*w*q[2],ay-ny*w*q[2]],q[2]===1?'#3f9450':'#6cc05a')});
      }else{P.blob(x0+dx*.68,y0+dy*.68,3.9*sc,3.9*sc,s.i%2?'#ffb3d0':'#6cc05a');P.blob(x0+dx*.68-1.2,y0+dy*.68-1.2,1.7*sc,1.7*sc,s.i%2?WHITE:'#a9e27a')}
    });
  }

  /* ---------- the big finish: animals walk around the edge of the world ---------- */
  var PAL={g:'#9fb0c8',G:'#7488a6',w:WHITE,W:'#d6dbe8',o:'#ffb347',O:'#e07f2e',y:'#f7d154',k:'#2b3245',b:'#b98a5a',B:'#7d5636',t:'#7fd0a0',T:'#4d9c74'};
  var ZOO=[
    [['...........ggg..','..ggggggg.ggggg.','.ggggggggGgggkg.','.ggggggggGGggggg','ggggggggggGg..gg','g.ggggggggg....g','..gg.gg.ggg...gg','..gg.gg..gg.....','..GG.GG..GG.....']],
    [['.........y.y.','.........yyy.','.........ykyy','.........yyyy','.........By..','........yy...','........By...','........yy...','.yyByyyByy...','yyByyByyyy...','y.yyyyyyyy...','..yy....yy...','..yy....yy...','..BB....BB...']],
    [['...kkk..','..kkkkk.','..kwwkw.','..kwkwoo','.kkkwwk.','.kkwwwk.','.kkwwwk.','.kkwwwk.','..kwwwk.','..oo.oo.']],
    [['............ww.w','...wwwwwww.wwwww','.wwwwwwwwwwwwkww','wwwwwwwwwwwwwwwk','wwwwwwwwwwwWwww.','.wwwwwwwwww.....','.www.ww.www.....','.WWW....WWW.....']],
    [['....BBBB......','..BBbbBBBB.tt.','.BBbBBbbBBtktt','BBBBbBBBBBtttt','BbbBBBbbBBtt..','.tttttttttt...','.TT.....TT....']],
    [['...........O.O.','o..........ooo.','oo........ookoo','.oo.oooooooooww','..ooooooooooo..','..ooooooooow...','..oo.oo..oo....','..kk.kk..kk....']]
  ].map(function(e){                                                               /* kept four times bigger, so they turn smoothly */
    var a=K.sprite(e[0],PAL),c=document.createElement('canvas'),q=c.getContext('2d');c.width=a.width*4;c.height=a.height*4;q.imageSmoothingEnabled=false;q.drawImage(a,0,0,c.width,c.height);return c;
  });
  function parade(T,front){
    var r=R(K),sc=K.small?1.05:1.5,step=.62;P.g.imageSmoothingEnabled=true;
    ZOO.forEach(function(s,i){
      var a=K.reduce?(i-2.5)*step:-1.6-i*step+T*.98,up=K.reduce?1:K.clamp((a+1.75)/.3,0,1)*K.clamp((1.75-a)/.3,0,1);if(up<=0||(Math.abs(a)<1.15)!==front)return;                               /* over the top they walk in front of the trees */
      var g=P.g,hop=K.reduce?0:Math.abs(Math.sin(T*7+i*1.3))*1.6;P.save();g.translate(Z,Z);g.rotate(a);g.translate(0,-r+2-hop+(1-K.out(up))*18);g.scale(sc,sc);g.rotate(K.reduce?0:Math.sin(T*7+i*1.3)*.06);g.drawImage(s,-s.width/8,-s.height/4,s.width/4,s.height/4);P.restore();
    });
  }

  /* ---------- the face, always on the front ---------- */
  function face(x,y,t,o){
    var s=K.small,ex=s?9:13,ew=s?5:7,eh=s?7:10,lx=Math.round((o.look||0)*2),ly=Math.round((o.down||0)*2);x=Math.round(x);y=Math.round(y+(s?1:2));
    [-ex-ew+3,ex-3].forEach(function(q,i){
      var X=x+q,Y=y-(s?6:8);
      if(o.glad){var m=[[0,2],[1,1],[2,0],[3,0],[4,0],[5,1],[6,2]];if(s)m=[[0,1],[1,0],[2,0],[3,0],[4,1]];m.forEach(function(p){K.px(X+p[0],Y+eh/2-1+p[1],1,2,INK)});return}
      if(o.blink){K.px(X,Y+Math.round(eh/2),ew,2,INK);return}
      K.px(X+1,Y-1,ew-2,eh+2,WHITE);K.px(X-1,Y+1,ew+2,eh-2,WHITE);K.px(X,Y,ew,eh,WHITE);
      if(o.dizzy){var n=Math.floor(t*10)%4,c=X+(ew>>1),v=Y+(eh>>1);K.px(c-1,v-1,3,3,INK);K.px(c,v,1,1,WHITE);K.px(c+[2,0,-2,0][n],v+[0,2,0,-2][n],1,1,INK);K.px(c+[2,-2,-2,2][n],v+[2,2,-2,-2][n],1,1,INK);return}
      K.px(X+1+lx,Y+ly,ew-2,eh,INK);K.px(X+lx,Y+1+ly,ew,eh-2,INK);
      K.px(X+1+lx,Y+1+ly,s?2:3,s?2:3,WHITE);K.px(X+ew-2+lx,Y+eh-3+ly,1,s?1:2,'#8fc4f2');
    });
    K.px(x-ex-ew+(s?0:-1),y+(s?3:5),s?4:6,s?2:3,PINK);K.px(x+ex+ew-(s?4:5),y+(s?3:5),s?4:6,s?2:3,PINK);
    var my=y+(s?3:5);
    if(o.wow){K.px(x-1,my,s?3:4,s?4:5,INK);K.px(x,my+(s?2:3),s?1:2,1,'#ff6f7d')}
    else if(o.glad||o.open){K.px(x-(s?3:4),my,s?7:9,s?2:3,INK);K.px(x-(s?2:3),my+(s?2:3),s?5:7,1,INK);K.px(x-(s?1:2),my+(s?3:4),s?3:5,1,INK);K.px(x-1,my+(s?2:3),s?3:3,s?1:2,'#ff6f7d')}
    else{K.px(x-(s?3:4),my,1,1,INK);K.px(x+(s?3:4),my,1,1,INK);K.px(x-(s?2:3),my+1,s?5:7,1,INK)}
  }
  /* two little arms: v = 0 down, 1 up in the air */
  function arms(l,r2){
    var r=R(K),w=K.small?4:5.5;
    [[-1,l],[1,r2]].forEach(function(a){var s=a[0],v=a[1],x=Z+s*r*.93,y=Z+r*.28,hx=x+s*(K.small?6:8)*(1-v*.25),hy=y+(K.small?7:9)*(1-2.3*v);P.line([x,y,x+s*(K.small?4:6),y+3-v*5,hx,hy],w,s<0?ARM:ARM2);P.blob(hx,hy,w*.66,w*.66,WHITE)});
  }

  /* ---------- litter in space, the moon with a net, the cloud ---------- */
  var JUNK=[K.sprite(['.kkkkk.','kWgggwk','krrrrrk','krwwRRk','krrrrRk','krrrRRk','kWgggGk','.kkkkk.'],{k:INK,W:WHITE,w:WHITE,g:'#c3cad8',G:'#8b93a8',r:'#e5595f',R:'#b23a48'}),
            K.sprite(['..kkk..','..kok..','..kbk..','.kbbbk.','kbwbbBk','kbwbbBk','kwwwwwk','kbwbbBk','kbbbBBk','.kkkkk.'],{k:INK,o:'#ffb347',b:'#9fe3dc',B:'#62b5b8',w:WHITE}),
            K.sprite(['.kk..kk.','kwwkkwwk','kwkkkkwk','kwwwwwwk','kwwwwwWk','kwwwwWWk','kwwwwWWk','.kwwWWk.','..kkkk..'],{k:INK,w:'#f1e6c8',W:'#cdbd93'})];
  var BIG=[K.sprite(['..kkkkkk..','.kgWWgggk.','kkkkkkkkkk','krwrrrrrRk','krwrwwrrRk','krwwwwwwRk','krrwwwwrRk','krrrwwrrRk','krrrrrrrRk','krrrrrrRRk','kkkkkkkkkk','.kgWgggGk.','..kkkkkk..'],{k:INK,W:WHITE,w:'#ffe3e3',g:'#c3cad8',G:'#8b93a8',r:'#e5595f',R:'#b23a48'}),
           K.sprite(['...kkkk...','...kook...','...kkkk...','...kbbk...','..kbbbBk..','.kbwbbbBk.','.kbwbbbBk.','.kwwwwwwk.','.kwoowwwk.','.kwwwwwwk.','.kbwbbbBk.','.kbwbbbBk.','.kbbbbBBk.','..kkkkkk..'],{k:INK,o:'#ffb347',b:'#9fe3dc',B:'#62b5b8',w:WHITE}),
           K.sprite(['..kk....kk..','.kwwk..kwwk.','.kwkk..kkwk.','.kwwkkkkwwk.','kwwwwwwwwwWk','kwwwwwwwwwWk','kwwWwwwwwWWk','kwwwWwwwwWWk','kwwwwwwwwWWk','kwwwwwwwWWWk','.kwwwwWWWWk.','..kkkkkkkk..'],{k:INK,w:'#f1e6c8',W:'#cdbd93'})];
  function litterAt(i,t){var r=R(K),q=[[-1.3,.1],[-1.14,.92],[-.72-(K.small?.42:.75),.47]][i],b=K.reduce?0:Math.sin(t*.9+i*2)*1.6;return[cx(K)+q[0]*r-(K.small?2:3)+(i===2?-6:0),cy(K)+q[1]*r+b]}
  var gone=[-1,-1,-1];
  function litter(t,m){
    if(clean)return;
    JUNK.forEach(function(s,i){
      var p=litterAt(i,t);
      if(gone[i]<0&&m&&Math.hypot(m[0]-p[0],m[1]-p[1])<(K.small?17:24))gone[i]=t;
      if(gone[i]>=0){var k=(t-gone[i])/.28;if(k>=1||!m)return;p=[p[0]+(m[0]-11-p[0])*k,p[1]+(m[1]-4-p[1])*k]}
      if(!K.small&&gone[i]<0)s=BIG[i];K.put(s,p[0]-s.width/2,p[1]-s.height/2);
    });
  }
  var MF=['....kkkkk....','..kkmmmmmkk..','.kmmmmmmmMMk.','.kmmmMmmmmMk.','kmmmmmmmmmMMk','kmmmmmmmmmmMk','kmMmmmmmmmMMk','kmmmmmmmmMMMk','kmmmmmmmmmMMk','.kmmMmmmMMMk.','.kMmmmmMMMMk.','..kkMMMMMkk..','....kkkkk....'],MOONS=K.sprite(MF,{k:INK,m:MOON,M:MOON2});
  function moonie(x,y,t,T){
    x=Math.round(x);y=Math.round(y);var busy=T>0&&T<3.4,b=(t+1.3)%3.7<.13&&!K.reduce,talk=t-moon.spoke<2;
    if(busy){                                                                      /* a net on a stick, always in front of him */
      K.px(x-9,y+1,6,1,'#b98a5a');K.px(x-9,y+2,6,1,INK);
      K.px(x-17,y-7,9,1,GOLD);K.px(x-18,y-6,1,9,GOLD);K.px(x-8,y-6,1,8,GOLD);K.px(x-17,y+3,9,1,GOLD);
      for(var j=0;j<8;j++)for(var i=0;i<9;i++)if((i+j)%2)K.px(x-17+i,y-6+j,1,1,'#cfe0ff');
      if(!clean)[0,1,2].filter(function(i){return gone[i]>=0&&K.t-gone[i]>.25}).forEach(function(i){K.put(JUNK[i],x-17+i%2*2,y-6+i%2)});
    }
    K.put(MOONS,x-6,y-6);
    if(busy||t-gladAt<1.8&&t>=gladAt){K.px(x-4,y-1,2,1,INK);K.px(x-3,y-2,1,1,INK);K.px(x+1,y-1,2,1,INK);K.px(x+2,y-2,1,1,INK)}
    else if(b){K.px(x-4,y,2,1,INK);K.px(x+1,y,2,1,INK)}
    else{K.px(x-4,y-2,2,3,INK);K.px(x+1,y-2,2,3,INK);K.px(x-4,y-2,1,1,WHITE);K.px(x+1,y-2,1,1,WHITE)}
    K.px(x-5,y+1,2,1,PINK);K.px(x+3,y+1,2,1,PINK);K.px(x-1,y+2,2,talk?2:1,INK);
  }
  var CL=K.sprite(['.......kkkkkk.........','.....kkwwwwwwkk.......','....kwwwwwwwwwwkkkk...','..kkkwwwwwwwwwwwwwwk..','.kwwwwwwwwwwwwwwwwwwk.','kwwwwwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwwwWk','kwwwwwwwwwwwwwwwwwwWWk','kWwwwwwwwwwwwwwwwwWWWk','.kWWWwwWWWWwwwWWWWWWk.','..kkkkkkkkkkkkkkkkkk..'],{k:INK,w:'#f4f8ff',W:'#b9cbe6'});
  function nimbus(x,y,t,rain){
    x=Math.round(x);y=Math.round(y);K.put(CL,x-11,y-5);
    if(rain){K.px(x-5,y,3,1,INK);K.px(x+2,y,3,1,INK);K.px(x-1,y+2,3,1,INK)}
    else{K.px(x-4,y-1,2,3,INK);K.px(x+3,y-1,2,3,INK);K.px(x-4,y-1,1,1,WHITE);K.px(x+3,y-1,1,1,WHITE);K.px(x-1,y+2,1,1,INK);K.px(x+2,y+2,1,1,INK);K.px(x,y+3,2,1,INK)}
    K.px(x-7,y+1,2,1,PINK);K.px(x+6,y+1,2,1,PINK);
  }
  /* the litter comes back as stars */
  function star(x,y,t,i){var w=K.reduce?1:.6+.4*Math.sin(t*3+i*2);K.px(x-1,y-1,3,3,GOLD);K.px(x-3,y,7,1,GOLD);K.px(x,y-3,1,7,GOLD);K.px(x,y,1,1,WHITE);K.ctx.globalAlpha=w*.7;K.px(x-5,y,2,1,GOLD);K.px(x+4,y,2,1,GOLD);K.px(x,y-5,1,2,GOLD);K.px(x,y+4,1,2,GOLD);K.ctx.globalAlpha=1}
  function starAt(i){var r=R(K);return K.small?[cx(K)-r-[10,16,3][i],cy(K)+[-3,14,24][i]]:[cx(K)-r-[14,22,5][i],cy(K)+[-4,16,32][i]]}

  /* ---------- one picture ---------- */
  function scene(t,dt){
    var r=R(K),T=t-rainAt,L=t-lapAt,Y=t-partyAt,Q=t-spinAt,party=Y>=0&&(K.reduce?dancing:Y<6.9),o={},J=K.jump(Math.max(earth.spoke,earth.poke),4,.5),bob=K.reduce?0:Math.sin(t*1.1)*1.5;
    fast+=((Q>=0&&Q<1.5?11:party?.55:.16)-fast)*Math.min(1,dt*3.5);spin+=fast*dt;
    var x=cx(K),y=cy(K)+bob-J,m=moonAt(0),lap=L>=0&&L<3.4&&!K.reduce;
    if(lap)m=moonAt(K.ease(L/3.4)*Math.PI*2);else m[1]+=K.reduce?0:Math.sin(t*1.3+1)*1.5;
    var lowTo=party&&!K.reduce?.5:1;if(t-wiltAt>=0&&t-wiltAt<.6)lowTo=0;low=K.reduce?1:low+(lowTo-low)*Math.min(1,dt*(lowTo?4:9));
    /* where he looks */
    o.look=t%7<1.7?-.9:t%7>5?.9:0;o.blink=!K.reduce&&t%4.3<.13;
    if(T>=0&&T<3)o.glad=T>.7;if(lap){o.look=K.clamp((m[0]-x)/r,-1,1);o.down=K.clamp((m[1]-y)/r,-1,1);o.wow=L>.5&&L<2.6}
    if(Q>=0&&Q<2.6&&!K.reduce){o.dizzy=Q>.25;o.wow=true;o.glad=false}
    if(party||(t>=gladAt&&t-gladAt<1.8))o.glad=true;if(t-earth.spoke<1.6)o.open=true;
    var up=party?.75+Math.sin(t*8)*.25:o.glad?.7:0,wave=t<2.4&&!K.reduce?.75+Math.sin(t*9)*.25:up;
    glow(x,y);
    if(lap&&m[2]<0){litter(t,m);moonie(m[0],m[1],t,L)}
    P.begin();arms(up,wave);forest(t,false);if(party)parade(Y,false);P.show(x-Z,y-Z);
    ball(t,x,y);
    P.begin();forest(t,true);P.show(x-Z,y-Z);
    if(party){P.begin();parade(Y,true);P.show(x-Z,y-Z)}
    face(x,y,t,o);
    /* the cloud flies over his head, rains, and goes home */
    var home=[cloudX(),cloudY()+(K.reduce?0:Math.sin(t*.9)*1.5)],over=[x,cy(K)-r-(K.small?17:22)],k=K.reduce?0:T<0||T>3.6?0:T<.7?K.ease(T/.7):T>2.8?1-K.ease((T-2.8)/.8):1;
    nimbus(home[0]+(over[0]-home[0])*k,home[1]+(over[1]-home[1])*k,t,k===1);
    if(clean)stars.forEach(function(s,i){if(t>=s){var p=starAt(i);star(p[0],p[1]+(K.reduce?0:Math.sin(t+i*2)),t,i)}});
    if(!lap||m[2]>=0){litter(t,lap?m:null);moonie(m[0],m[1],t,L)}
    earth.over=party?(K.small?14:20):grown?(K.small?9:13):1;                                             /* his words stay above the trees */
    K.lift(earth,J);
  }
  /* a pot on the S: the sprout grows into a sunflower, and back */
  function plant(q,t,k){
    var y=31,g=k<0||k>5?0:k<.7?K.ease(k/.7):k>4.4?1-K.ease((k-4.4)/.6):1,h=Math.round(4+g*9),x=10,sw=K.reduce?0:Math.round(Math.sin(t*1.6)*.6*(1+g)),i;
    q(x-5,y-7,11,3,INK);q(x-4,y-5,9,6,INK);q(x-4,y-6,9,1,'#e88a55');q(x-3,y-4,7,4,'#c96a3c');q(x-3,y-4,2,4,'#e88a55');
    for(i=0;i<h;i++)q(x+(i>h*.6?sw:0),y-8-i,1,1,'#6cc05a');
    q(x-3,y-9-Math.round(h*.35),3,2,'#6cc05a');q(x+1,y-10-Math.round(h*.35),3,2,'#a9e27a');
    var X=x+sw,Y=y-8-h;
    if(g>.55){q(X-4,Y-3,9,7,GOLD);q(X-3,Y-4,7,9,GOLD);q(X-2,Y-2,5,5,'#7d5636');q(X-1,Y-1,1,1,INK);q(X+1,Y-1,1,1,INK);q(X-1,Y+1,3,1,'#ffd9a0')}
    else{q(X-3,Y-1,3,2,'#a9e27a');q(X+1,Y-1,3,2,'#6cc05a');q(X-2,Y-2,2,1,'#a9e27a');q(X+1,Y-2,2,1,'#6cc05a')}
  }

  /* ---------- words and clicks ---------- */
  var dancing=false,chat=K.turns(["Whoa, that was a fast day!","Wheee! Again!","Everything is spinning!","Happy Earth Day!"]),RAIN=["Ahh, rain! Two more, please!","One more for a big forest!"],lap2=K.turns(["Still clean!","Best view in space!","Round and round!"]);
  K.on(earth,function(){spinAt=K.t;K.show(2300,[[earth,chat(),function(){gladAt=K.t}]])});
  K.on(cloud,function(){
    if(grown>=3){wiltAt=K.t;K.busy=true;K.after(550,function(){grown=0;K.busy=false;K.say(earth,"Let's grow it all again!")});return}
    var n=grown;rainAt=K.t;K.busy=true;
    if(!K.reduce)for(var i=0;i<92;i++)(function(i){
      K.after(720+i*21,function(){var r=R(K),x=cx(K)+(K.noise(i*3.3)-.5)*20,y=cy(K)-r-(K.small?10:15);K.fly({a:[x,y],b:[x,cy(K)-Math.sqrt(Math.max(0,r*r-(x-cx(K))*(x-cx(K))))+4],arc:0,time:.34,draw:function(a,b){K.px(a,b,1,3,i%3?'#8fd8ff':'#d6f3ff')},done:function(f){if(i%2)K.burst(f.b[0],f.b[1]-3,2,{cols:['#cfefff'],vx:20,vy:8,vr:8,g:80,life:.3})}})});
    })(i);
    K.after(1300,function(){bornAt[n]=K.t;grown=n+1});
    if(n<2){K.show(3700,[[earth,RAIN[n]]]);return}
    K.show(2800,null,function(){
      K.busy=true;dancing=true;partyAt=K.t;
      for(var i=0;i<14;i++)K.after(300+i*440,function(){var a=-Math.PI*Math.random(),r=R(K)+8;K.burst(cx(K)+Math.cos(a)*r,cy(K)+Math.sin(a)*r,1,{vx:8,vy:12,vr:8,g:-4,life:1.3,draw:function(x,y,b){var c=['#ff8fa8','#ffd75e','#a9e27a'][Math.abs(x)%3];c='#ff8fa8';K.px(x-2,y-1,2,2,c);K.px(x+1,y-1,2,2,c);K.px(x-2,y,5,1,c);K.px(x-1,y+1,3,1,c);K.px(x,y+2,1,1,c)}})});
      var bye=function(){K.after(2600,function(){dancing=false})};
      if(K.reduce){K.show(300,[[earth,"Everybody lives here!"],[earth,"Happy Earth Day!"]],function(){K.after(6500,function(){dancing=false})});return}
      K.show(6700,[[earth,"Happy Earth Day!",function(){gladAt=K.t}]],bye);K.after(2300,function(){K.say(earth,"Everybody lives here!")});
    });
  });
  K.on(moon,function(){
    lapAt=K.t;if(clean){K.show(3400,[[moon,lap2(),function(){gladAt=K.t}]]);return}
    gone=[-1,-1,-1];
    K.after(K.reduce?200:3400,function(){                                                       /* he shakes the net, and stars fall out */
      clean=true;stars=K.reduce?[-9,-9,-9]:[K.t+.8,K.t+1,K.t+1.2];gladAt=K.t;var m=moonAt(0);
      if(!K.reduce)[0,1,2].forEach(function(i){K.fly({a:[m[0]-12,m[1]],b:starAt(i),arc:26,time:.8+i*.2,draw:function(x,y){K.px(x-1,y-1,3,3,GOLD);K.px(x,y,1,1,WHITE)},done:function(f){K.burst(f.b[0],f.b[1],8,{cols:[GOLD,WHITE],vx:26,vy:4,vr:16,g:20,life:.6})}})});
    });
    K.show(4900,[[moon,"No more litter in space!"],[earth,"Thank you, moon!",function(){gladAt=K.t}]]);
  });
  K.start();
}
