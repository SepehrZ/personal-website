/* Thanksgiving: a turkey in a bad disguise, a fox who cooks and cannot find him, a squirrel who steals pie, and three silver lids to guess under.
   In the end the turkey is not the dinner. He is the guest. */
import {kit} from './kit';
export function start(){
  var INK='#1d1420',WHITE='#fff8ec',T1='#8a5636',T2='#6b3f2a',T3='#b5794c',T4='#4d2c22',CR='#f3dcb0',OR='#e8873a',OR2='#c4622a',YE='#f7c04f',RED='#d8433f',RED2='#a02c34',
      F1='#e8813a',F2='#c0602a',F3='#f6a65c',S1='#dfe5ee',S2='#aab4c6',S3='#7c879d',CL='#a8323c',CL2='#7c2230',CL3='#c9525a',W1='#8a5a38',W2='#5f3b28';
  var TK=-55,FX=14,SLOT=[-19,3,25],TOP=-19;                                                    /* all from the foot: turkey, fox, the three plates, the table top */
  var K=kit({
    cls:'thanksgiving',color:'#ffb867',foot:[42,58],flat:-80,head:4,strip:[12,16],
    ground:function(x,K){return Math.round(K.footY+K.drop(x))},
    boxes:function(K){return[[K.footX-4,K.footY-77,K.footX+34,K.footY],[K.footX-78,K.footY-46,K.footX+40,K.footY+4]]},
    keep:function(K){return[[K.footX+TK-12,K.footY-42,K.footX+TK+8,K.footY-22],[K.footX+FX-13,K.footY-56,K.footX+FX+13,K.footY-34]]},
    air:{many:.8,speed:8,sway:9,draw:function(x,y,big,turn,i){var c=[OR,RED,YE,OR2][i%4];if(big){K.px(x-1,y,3,1,c);K.px(x,y-1,1,2,c);if(turn)K.px(x+1,y+1,1,1,c)}else K.px(x,y,turn?2:1,1,c)}},
    still:field,
    place:function(K){
      tur.bub.style.maxWidth=K.hero.clientWidth<350?'122px':'';
      K.area(sq,0,0,24,20);K.area(tur,K.footX+TK-15,K.footY-44,30,46);K.area(fox,K.footX+FX-13,K.footY-76,27,42);
      lids.forEach(function(b,i){K.area(b,K.footX+SLOT[i]-10,K.footY+TOP-14,20,16)});
    },
    sky:function(){                                                                 /* the harvest moon, low and orange, behind the fox. Never behind the text */
      var R=K.small?22:27,mx=K.footX+FX+4,my=K.footY-46;if(my-R-6<K.goalUnder&&mx-R-8<K.goalRight)return;K.disc(mx,my,R,['#e9a456','#e09a4e','#d48d47','#c67f42'],'#5a3a2c',[[-9,-8,4,'#d08a45'],[8,6,5,'#c98242'],[-3,11,3,'#cc8644'],[11,-11,2,'#d08a45']]);
    },
    draw:scene,reset:function(){},
    top:{word:'Pie!',label:'A piece of pumpkin pie on the name. Press it',draw:pie}
  });
  if(!K)return;
  var tur=K.button('turkey','A turkey in a disguise. Press to talk to him',{head:15,side:[-8,8],rside:[38,6],hop:6}),fox=K.button('fox','Fox in a chef hat. Press to talk to her',{head:14,side:[-2,14],rside:[29,14],hop:3}),
      lids=[0,1,2].map(function(i){return K.button('lid'+i,'Silver lid number '+(i+1)+'. Press to play: where is the turkey?')});
  tur.over=2;
  var P=K.puppet(76,66,[T1,T2,T3,T4,CR,OR,OR2,YE,RED,RED2,WHITE,'#f2b84c','#5d8a3f','#d9b25c','#b78a3a','#6f93b8','#93b7d8','#bcd6ea','#ffae60'],INK),CX=38,FY=60,
      Q=K.puppet(56,60,[F1,F2,F3,WHITE,'#d9d3df','#f4e7cf',CL,S1,S2,'#5a2e22'],INK);

  /* ---------- the field in the evening: hay, pumpkins, corn ---------- */
  function field(q,s,K){
    var x,y,i,fx=K.footX,fy=K.footY,c;
    /* corn plants, a dark row to the right side of the page */
    for(x=fx-78;x<K.W+4;x+=4){
      var g=Math.round(K.ground(x)),h=15+Math.round(K.noise(x*1.3)*7),c=x%8?'#3c3a2c':'#4c4630';if(x<2)continue;
      for(y=0;y<h;y++)q(x+Math.round(Math.sin(y*.2+x)*.6),g-y,1,1,c);
      [.4,.62,.82].forEach(function(k,n){var u=Math.round(h*k),d=(n+x)%2?1:-1;for(var j=1;j<5;j++)q(x+d*j,g-u+(j>2?j-3:-j+1),1,1,c)});
      if(x%3===0){q(x-1,g-Math.round(h*.55)-2,2,5,'#8a6a2c');q(x-1,g-Math.round(h*.55)-2,1,3,'#b28a3a')}
    }
    trees(q,K);
    K.hill(q,['#d9a94a','#b3803a','#8a5b30','#643f2a','#472c24'],function(x){return Math.round(K.footY+K.drop(x))},true,.965);
    /* a big horn full of food in front of the table */
    horn(q,fx-3,fy+10);
    /* fallen leaves */
    for(x=0;x<K.W;x++)if(K.noise(x*9.7)>.86){c=[RED,OR,YE,RED2][x%4];y=Math.round(fy+K.drop(x))+2+Math.floor(K.noise(x*4.1)*8);q(x-1,y,3,1,c);q(x,y-1,1,2,c)}
    /* round hay, far to the left, and pumpkins */
    [[-146,9]].forEach(function(b){x=fx+b[0];var g=Math.round(fy+K.drop(x))+2;if(x*K.S<250||x+12>K.ctaRight-60&&x-12<K.ctaRight&&g-22<K.under)return;bale(q,x,Math.round(fy+K.drop(x))+2,b[1])});
    [[-84,5,0],[-93,4,1],[K.W-fx-7,5,0]].forEach(function(p){x=fx+p[0];if(x<6)return;pumpkin(q,x,Math.round(fy+K.drop(x))+3,p[1])});
  }
  /* two maple trees in autumn colours, behind everybody. Never behind the text */
  function trees(q,K){
    var fx=K.footX,fy=K.footY,list=K.small?[[-30,50,17,0],[44,52,16,1]]:[[-34,62,22,0],[52,66,22,1]];
    list.forEach(function(t){
      var x=fx+t[0],H=t[1],R=t[2],cols=t[3]?['#f7c868','#eda63f','#cf7f2c','#99581f','#643a1c']:['#f08a4a','#d95f36','#b23f33','#7f2b30','#521f2a'],top=fy-H-R,y,i,j;
      if(top<K.goalUnder+2&&x-R-6<K.goalRight||top<K.under&&x-R-6<K.ctaRight)return;
      for(y=0;y<H;y++){var w=Math.round(2.4+Math.pow(y/H,3)*3);q(x-w-1,fy-H+y,w*2+3,1,INK);q(x-w,fy-H+y,w*2+1,1,'#5a3a2c');q(x-w,fy-H+y,Math.max(1,w-1),1,'#7a5238')}
      var B=[[0,0,1],[-.72,.3,.66],[.74,.26,.68],[-.36,-.5,.66],[.4,-.46,.68],[.02,.5,.72]];
      for(j=-R*1.5|0;j<=R*1.4;j++)for(i=-R*1.7|0;i<=R*1.7;i++){
        var best=9,low=0;B.forEach(function(b){var r=R*b[2],m=Math.hypot(i-b[0]*R,(j-b[1]*R)*1.08)/r+(K.noise(Math.floor((i+90)/2)*3.1+Math.floor((j+90)/2)*7.7+t[0])-.5)*.16;if(m<best){best=m;low=((i-b[0]*R)*.55+(j-b[1]*R))/r}});
        if(best>1.06)continue;low+=(K.noise(Math.floor((i+90)/3)*5.3+Math.floor((j+90)/2)*2.9)-.5)*.7;var c=best>.96?-1:low<-.62?0:low<-.12?1:low<.42?2:low<.8?3:4;q(x+i,fy-H+j,1,1,c<0?INK:cols[c]);
      }
      for(i=0;i<14;i++){var X=x+(K.noise(i*3.3+t[0])-.5)*R*2.1,Y=fy-H+(K.noise(i*5.1+t[0])-.5)*R*1.3;q(X-1,Y,3,1,cols[0]);q(X,Y-1,1,2,cols[0])}
    });
  }
  /* the horn: a twisted basket with a pumpkin, corn, apples and grapes that roll out to the left */
  function horn(q,x,g){
    if(g+3>K.H)g=K.H-3;
    for(var i=0;i<24;i++){var k=i/23,r=6.4*(1-k*.8),cy=g-6.6-Math.pow(k,2.2)*7;for(var j=-r-1;j<=r+1;j++)q(x+4+i,cy+j,1,1,Math.abs(j)>r?INK:(i+Math.round(j*.6)+40)%4===0?'#7a4e26':j<-r*.3?'#d9a55c':'#b67f3e')}
    q(x+27,g-17,3,4,INK);q(x+27,g-16,2,2,'#b67f3e');
    for(j=-7;j<=7;j++){var w=Math.round(2.6*Math.sqrt(1-j*j/50));q(x+4-w-1,g-7+j,w*2+3,1,INK);q(x+4-w,g-7+j,w*2+1,1,Math.abs(j)>5?'#d9a55c':'#5a3517')}
    var ball=function(X,Y,R,a,b,c){for(var v=-R-1;v<=R+1;v++)for(var u=-R-1;u<=R+1;u++){var d=Math.hypot(u,v);if(d<=R+1)q(X+u,Y+v,1,1,d>R+.2?INK:u+v<-R*.6?a:u+v>R*.6?c:b)}};
    ball(x+2,g-7,3,'#ff9a86',RED,RED2);ball(x-3,g-3,3,'#c6e27a','#8fbf4a','#5d8a3f');pumpkin(q,x-10,g+1,4);ball(x+4,g-2,2,'#b48ae0','#7f56b4','#553680');ball(x+7,g-1,1,'#b48ae0','#7f56b4','#553680');ball(x+1,g,1,'#b48ae0','#7f56b4','#553680');
    q(x+1,g-12,1,2,'#5d8a3f');
  }
  function bale(q,x,g,r){
    for(var j=-r;j<=r;j++)for(var i=-r;i<=r;i++){var d=Math.hypot(i,j);if(d>r+.3)continue;var a=Math.atan2(j,i),k=Math.floor(d*1.1+a*.9+20)%3;q(x+i,g-r+j,1,1,d>r-.8?INK:k===0?'#b98a38':i+j<-r*.4?'#f0cd76':'#dcb055')}
  }
  function pumpkin(q,x,g,r){
    var h=Math.round(r*1.5);
    for(var j=0;j<h;j++){var v=(j-h/2+.5)/(h/2),w=Math.round((r+1)*Math.sqrt(Math.max(0,1-v*v*.86)));q(x-w-1,g-h+j,w*2+3,1,INK)}
    q(x-r+1,g-h-1,r*2-1,1,INK);
    for(j=0;j<h;j++){v=(j-h/2+.5)/(h/2);w=Math.round((r+1)*Math.sqrt(Math.max(0,1-v*v*.86)));for(var i=-w;i<=w;i++)q(x+i,g-h+j,1,1,(i+30)%3===0?OR2:i<-w*.3&&v<.1?'#ffae60':OR)}
    q(x,g-h-3,2,3,'#5d8a3f');q(x+2,g-h-3,1,1,'#5d8a3f');
  }

  /* ---------- the turkey. o: look, wow, open, glad, hop, s, dis (what he wears), shut ---------- */
  function turkey(x,o){
    var t=K.t,b=K.reduce?0:Math.sin(t*2)*.4,i,a,B=P.blob,L=P.line,fan=(o.fan||0)*.16;P.begin();P.stretch(CX,FY,o.s||1);
    /* legs */
    [-5,5].forEach(function(d){L([CX+d,FY-8,CX+d,FY-1],2,'#f2b84c');L([CX+d-3,FY-.6,CX+d+3,FY-.6],1.8,'#f2b84c')});
    /* the tail: three rows of feathers. It is much too big for any disguise */
    for(i=-5;i<=5;i++){a=i*(.27+fan*.12)+Math.sin(t*1.6+i)*.012*(K.reduce?0:1);var sx=Math.sin(a),cy=-Math.cos(a);L([CX+sx*8,FY-20+cy*8,CX+sx*24,FY-20+cy*24],6,i%2?T2:T4);B(CX+sx*24.6,FY-20+cy*24.6,3.4,3.4,CR);B(CX+sx*22.6,FY-20+cy*22.6,3.2,3.2,i%2?OR:RED2)}
    for(i=-4;i<=4;i++){a=i*(.3+fan*.12);L([CX+Math.sin(a)*6,FY-19-Math.cos(a)*6,CX+Math.sin(a)*16,FY-19-Math.cos(a)*16],6,i%2?T1:T3)}
    /* body, wings */
    B(CX,FY-15+b,14.6,13,T2);B(CX-1,FY-15.4+b,13.4,12.2,T1);
    if(o.dis==='pumpkin'){
      B(CX,FY-14.4+b,17,12.4,OR2);[-12,-6.4,0,6.4,12].forEach(function(d,n){B(CX+d,FY-14.4+b,n===2?4.6:n%2?3.8:3,11.6-Math.abs(d)*.24,OR)});[[-10,-12.4],[-3.6,-4.4],[3.6,4.4],[10,12.4]].forEach(function(d){L([CX+d[0],FY-24+b,CX+d[1],FY-14+b,CX+d[0]*.9,FY-4+b],1.3,OR2)});B(CX-7,FY-19+b,1.6,3.2,'#ffae60',.2);B(CX-1,FY-20+b,1.6,3,'#ffae60');
    }else{
      B(CX-1,FY-11.6+b,8.6,8,T3);[[-5,-14],[0,-12.6],[5,-14],[-2.6,-9.6],[2.8,-9.6]].forEach(function(d){L([CX+d[0]-2,FY+d[1]+b,CX+d[0],FY+d[1]+1.6+b,CX+d[0]+2,FY+d[1]+b],1.1,CR)});
    }
    var W=o.wing||0;[-1,1].forEach(function(s){L([CX+s*12,FY-19+b,CX+s*(15+W*4),FY-14+b-W*7],6.4,s<0?T1:T2);B(CX+s*(15.6+W*5),FY-12.6+b-W*10,3.4,4,T4)});
    if(o.dis==='pumpkin'){L([CX-7,FY-25.6+b,CX,FY-27+b,CX+7,FY-25.6+b],2.4,'#5d8a3f')}
    /* neck and head */
    var l=o.look||0,y=FY-35+b,hx=CX+l*1.2;
    L([CX,FY-23+b,hx,y+3],7,'#6f93b8');B(hx,y,7.6,7.2,'#6f93b8');B(hx-.8,y-.6,6.6,6.2,'#93b7d8');B(hx-2.4,y-3,3.6,2.4,'#bcd6ea');
    B(hx,y+9,2.6,3.6,RED);B(hx+1.4,y+9.4,1.2,2.6,RED2);
    /* what he wears on his head */
    if(o.dis==='hat'){L([hx-11,y-5.4,hx+11,y-5.4],3.2,'#d9b25c');P.shape([hx-6.4,y-5,hx-4.8,y-13,hx+4.8,y-13,hx+6.4,y-5],'#d9b25c');P.box(hx-6,y-8.4,12,2.2,RED);L([hx+1,y-12,hx+4,y-9.4],1.4,'#b78a3a')}
    else if(o.dis==='pumpkin'){B(hx,y-7,6.4,2.8,OR);L([hx,y-9,hx+1,y-12.6],2.6,'#5d8a3f');L([hx+1,y-12,hx+5,y-12.6],1.8,'#5d8a3f')}
    else if(o.dis==='party'){P.shape([hx-5,y-5.6,hx+.6,y-17,hx+5.4,y-5.6],RED);L([hx-3.4,y-9,hx+3,y-7.6],1.8,YE);L([hx-1.4,y-13,hx+1.8,y-12],1.6,YE);B(hx+.6,y-17,2,2,WHITE)}
    else L([hx-1,y-6.4,hx-2.6,y-9.4],1.8,T4),L([hx+1.4,y-6.4,hx+1.4,y-10],1.8,T4);
    /* face, sharp */
    var ex=Math.round(l*1.3),F=[];
    if(o.glad)[-5,2].forEach(function(e){F.push([e+ex,0,1,1,INK],[e+1+ex,-1,2,1,INK],[e+3+ex,0,1,1,INK])});
    else if(o.shut)[-5,2].forEach(function(e){F.push([e+ex,0,4,1,INK])});
    else [-5,1].forEach(function(e){F.push([e+ex,-3,5,o.wow?6:5,INK],[e+ex+1,-2,3,o.wow?4:3,WHITE],[e+ex+1+(l<-.3?0:l>.3?2:1),-1,1,2,INK])});
    F.push([-2+ex,3,5,2,'#f2b84c'],[-1+ex,5,3,1,o.open||o.wow?'#7a2338':'#b78a3a']);if(o.open||o.wow)F.push([-1+ex,6,3,1,'#f2b84c']);
    if(o.dis==='glasses'){                                                          /* big round glasses and a moustache from the joke shop */
      F=[];[-8,1].forEach(function(e){F.push([e,-4,7,1,INK],[e,2,7,1,INK],[e-1,-3,1,5,INK],[e+7,-3,1,5,INK],[e,-3,7,5,'#eaf2fb']);if(o.glad||o.shut)F.push([e+2,0,4,1,INK]);else F.push([e+2+Math.round(l*1.6),-2,3,3,INK],[e+2+Math.round(l*1.6),-2,1,1,WHITE])});
      F.push([-1,-2,1,1,INK],[-2,3,5,2,'#f2b84c'],[-7,5,7,2,'#2b1a16'],[1,5,7,2,'#2b1a16'],[-8,4,2,2,'#2b1a16'],[7,4,2,2,'#2b1a16'],[-5,7,3,1,'#2b1a16'],[3,7,3,1,'#2b1a16'],[-1,7,3,1,o.open||o.wow?'#7a2338':'#b78a3a']);
    }
    P.stamp(hx,y,F);
    K.ctx.globalAlpha=.3;K.px(x-15,K.footY+2,31,2,'#2a1610');K.ctx.globalAlpha=1;
    P.show(x-CX,K.footY+3-FY-(o.hop||0));
  }

  /* ---------- the fox behind the table ---------- */
  function chef(x,o){
    var t=K.t,b=K.reduce?0:Math.sin(t*1.8+1)*.4,B=Q.blob,L=Q.line,cx=28,y=30+b,l=o.look||0,s;Q.begin();
    B(cx,52+b,12,10,F2);B(cx-1,52+b,11,10,F1);Q.shape([cx-7,43+b,cx+7,43+b,cx+9,58,cx-9,58],WHITE);L([cx-6,43+b,cx,46.6+b,cx+6,43+b],2.6,CL);
    /* arms: one paw on the table, one with a big spoon */
    var u=o.spoon||0;
    L([cx+11,46+b,cx+15.6,51+b],5,F2);B(cx+15.6,51.6+b,3,2.6,'#5a2e22');
    /* the head: wide cheeks, a small nose, big ears */
    [-1,1].forEach(function(s){Q.shape([cx+s*4,y-7,cx+s*12.4,y-15.6,cx+s*13,y-1],s<0?F1:F2);Q.shape([cx+s*7,y-7,cx+s*11.2,y-12,cx+s*11.4,y-3],'#5a2e22')});
    B(cx,y,13.4,10,F2);B(cx-.8,y-.4,12.6,9.6,F1);Q.shape([cx-13.6,y+1,cx-17,y+5,cx-9,y+8.6],WHITE);Q.shape([cx+13.4,y+1,cx+16.6,y+5,cx+9,y+8.6],WHITE);
    B(cx-6+l,y+4.6,6.4,4.8,WHITE);B(cx+6+l,y+4.6,6.4,4.8,WHITE);B(cx+l,y+6,4.6,4,WHITE);B(cx-3,y-6,4,2,F3);
    /* chef hat */
    Q.box(cx-8,y-14,16,6,WHITE);B(cx-6,y-17,5.4,4.8,WHITE);B(cx+6,y-17,5.4,4.8,WHITE);B(cx,y-19,6.4,5.4,WHITE);Q.box(cx-8,y-9.4,16,1.6,'#d9d3df');L([cx-3,y-13,cx-3,y-16],1,'#d9d3df');L([cx+3,y-13,cx+3,y-16],1,'#d9d3df');
    /* the arm with the spoon goes over everything */
    var hx=cx-15-u*2,hy=52+b-u*14;
    L([cx-10,47+b,cx-16,52+b-u*4,hx,hy],5,F1);Q.save();Q.turn(hx,hy,-.35+u*.5+(K.reduce?0:Math.sin(t*(o.stir?9:1.6))*(o.stir?.25:.05)));L([hx,hy+4,hx,hy-9],2,'#8a5a38');B(hx,hy-12,3.6,4.2,'#a8703f');B(hx-.6,hy-12.6,1.8,2.4,'#c99058');Q.restore();B(hx,hy,3.2,3,'#5a2e22');
    var ex=Math.round(l*1.6),F=[];
    if(o.glad)[-7,4].forEach(function(e){F.push([e+ex,1,1,1,INK],[e+1+ex,0,2,1,INK],[e+3+ex,1,1,1,INK])});
    else if(o.shut)[-7,4].forEach(function(e){F.push([e+ex,1,4,1,INK])});
    else [-6,4].forEach(function(e){F.push([e+ex,-1,3,4,INK],[e+ex,-1,1,1,WHITE])});
    if(o.mad)F.push([-8+ex,-4,3,1,INK],[-5+ex,-3,2,1,INK],[6+ex,-4,3,1,INK],[4+ex,-3,2,1,INK]);
    F.push([-1+ex,3,3,2,INK],[0+ex,5,1,1,INK]);
    if(o.open||o.glad)F.push([-2+ex,6,5,2,'#7a2338'],[-1+ex,8,3,1,'#e8647c']);else F.push([-2+ex,6,2,1,INK],[1+ex,6,2,1,INK]);
    Q.stamp(cx,Math.round(y),F);
    Q.show(x-cx,K.footY-72-(o.hop||0));
  }

  /* ---------- the squirrel. He runs in, takes a piece of pie, and runs home over the whole page ---------- */
  var SQ=K.puppet(44,34,['#c9713a','#9a4f2a','#e9a26c','#f6e3c6','#7a3d22',WHITE,OR,'#e0a860'],INK),run=null,firstRun=6;
  function squirrel(x,y,o){
    var B=SQ.blob,L=SQ.line,cx=20,F=28,t=K.t,g=o.run?t*17:0,wg=Math.sin(t*(o.run?17:3))*1;SQ.begin(o.left);
    /* a big tail, legs, body, head. Drawn to the right */
    L([cx-6,F-6,cx-12,F-9,cx-13+wg*.4,F-16,cx-9+wg,F-21],7.4,'#9a4f2a');L([cx-6,F-6,cx-11,F-9.4,cx-12+wg*.4,F-15.6,cx-8.6+wg,F-20],5.4,'#c9713a');L([cx-11.4,F-13,cx-9+wg,F-19],2.2,'#e9a26c');
    if(o.run){L([cx-4,F-5,cx-4+Math.sin(g)*5,F-1],2.8,'#9a4f2a');L([cx+4,F-5,cx+4-Math.sin(g)*5,F-1],2.8,'#9a4f2a')}else{B(cx-2,F-1.4,4,1.8,'#9a4f2a');B(cx+3,F-1.4,3,1.6,'#9a4f2a')}
    B(cx,F-6.6,7,5.2,'#c9713a');B(cx+1.6,F-5.2,4.6,3.4,'#f6e3c6');
    B(cx+7,F-12.4,5.6,4.8,'#c9713a');SQ.shape([cx+3,F-15.4,cx+4,F-20,cx+7,F-16.6],'#c9713a');SQ.shape([cx+7,F-16.6,cx+9.4,F-20,cx+10.4,F-15.4],'#9a4f2a');B(cx+9.4,F-10.8,3,2.4,'#f6e3c6');
    SQ.stamp(cx+8,F-13,[[-1,-1,2,3,INK],[-1,-1,1,1,WHITE],[4,1,1,1,INK]]);
    if(o.pie)SQ.stamp(cx+12,F-9,[[-1,-3,8,6,INK],[0,-2,6,2,OR],[0,0,5,1,'#c98a48'],[0,1,3,1,'#c98a48'],[1,-4,4,2,WHITE]]);else L([cx+5,F-7,cx+9,F-6.4],2.2,'#9a4f2a');
    K.ctx.globalAlpha=.28;K.px(x-9,y,18,2,'#2a1610');K.ctx.globalAlpha=1;SQ.show(x-(o.left?43-cx:cx),y+1-F-(o.hop||0));
  }
  function thief(t){                                                                            /* in from the left, a stop, and home again */
    if(!run)return;
    var far=K.footX-22,stop=far-0,v=K.small?46:62,from=Math.max(-14,stop-K.W),a=(stop-from)/v,T=t-run.at,x,left=false,o={},hold=1.5;
    if(run.hit&&!run.back){run.back=t;run.from=run.x===undefined?from:run.x}                  /* somebody pressed him: he turns round right where he is and runs home */
    if(run.back){x=run.from-Math.max(0,t-run.back-.25)*v*1.2;left=true;o.run=t-run.back>.25;if(!o.run)o.hop=Math.sin((t-run.back)/.25*Math.PI)*5}
    else if(T<a)x=from+T*v,o.run=true;
    else if(T<a+hold){x=stop;if(!run.got&&T>a+.55){run.got=true;K.burst(stop+4,K.footY+TOP+2,8,{cols:[OR,WHITE,'#c98a48'],vx:26,vy:10,vr:12,g:70,life:.5});stolenAt=t;if(!K.busy&&!K.speaker)K.say(fox,STOP());madAt=t}o.hop=T>a+.3&&T<a+.75?Math.sin((T-a-.3)/.45*Math.PI)*15:0}
    else{x=stop-(T-a-hold)*v*1.15;left=true;o.run=true}
    run.x=x;o.pie=run.got;o.left=left;if(o.run&&!K.reduce)o.hop=Math.abs(Math.sin(t*12))*2.4;
    if(left&&x<-16){run=null;sq.hidden=true;nextRun=t+16+Math.random()*8;return}
    var g=K.ground(K.clamp(x,0,K.W-1));squirrel(x,g+7,o);
    sq.hidden=x<8;K.shift(sq,x-12,g-14);
    if(K.speaker===sq){                                                          /* his words stop before they cover the button or leave the page */
      var u=sq.bub.getBoundingClientRect(),c=K.hero.querySelector('.cta').getBoundingClientRect(),v2=K.hero.querySelector('.goal').getBoundingClientRect();
      if(u.left<6||[c,v2].some(function(q){return u.left<q.right+10&&u.right>q.left-10&&u.top<q.bottom+6&&u.bottom>q.top-6}))K.quiet();
    }
  }
  var nextRun=5,stolenAt=-99,sq=K.button('squirrel','A squirrel with a piece of pie. Press to talk to him',{head:12,side:[-2,4],rside:[26,4],hop:3}),
      STOP=K.turns(["HEY! That's my pie!","Stop that squirrel!","Not again! Come back!","That was for the guests!"]),HA=K.turns(["Finders keepers!","It's for my family. I have none.","You didn't see me.","Winter is coming, bud.","Five-second rule!"]);sq.hidden=true;

  /* ---------- the table ---------- */
  function table(){
    var x0=K.footX-33,x1=K.footX+40,y=K.footY+TOP,x;
    K.ctx.globalAlpha=.3;K.px(x0-1,K.footY+2,x1-x0+3,2,'#2a1610');K.ctx.globalAlpha=1;
    [x0+3,x1-6].forEach(function(l){K.px(l-1,y+8,6,K.footY+3-y-8,INK);K.px(l,y+8,4,K.footY+2-y-8,W1);K.px(l+3,y+8,1,K.footY+2-y-8,W2)});
    for(x=x0;x<=x1;x++){
      var k=x-x0,wave=Math.abs(Math.sin(k*Math.PI/9.25))*3,h=Math.round(9+wave),fold=(k+3)%12;
      K.px(x,y-1,1,1,INK);K.px(x,y,1,3,k%8<4?CL3:'#d9727a');K.px(x,y+3,1,h,fold<2?CL2:fold===6?CL3:CL);K.px(x,y+2+h,1,2,YE);K.px(x,y+4+h,1,1,INK);
    }
    K.px(x0-1,y,1,13,INK);K.px(x1+1,y,1,13,INK);
  }
  /* a silver lid. up = how high, tip = it leans */
  function lid(x,y,up,shake){
    var w=[2,5,7,8,9,9,10,10],i;x=Math.round(x+shake);
    K.px(x-10,y-1,21,1,INK);K.px(x-9,y-2,19,1,S2);                                             /* the plate stays */
    y=Math.round(y-2-up);
    K.px(x-1,y-11,3,3,INK);K.px(x,y-11,1,2,YE);
    w.forEach(function(v,i){K.px(x-v-1,y-8+i,v*2+3,1,INK)});K.px(x-2,y-9,5,1,INK);
    w.forEach(function(v,i){K.px(x-v,y-8+i,v*2+1,1,S1);K.px(x+Math.round(v*.35),y-8+i,v-Math.round(v*.35)+1,1,i>5?S3:S2);if(i>1&&i<6)K.px(x-v+2,y-8+i,2,1,'#ffffff')});
    K.px(x-10,y,21,1,INK);
  }
  /* the dinner, when the turkey is a guest: pie, mac and cheese, corn. The one you press gets smaller, and is full again after a moment */
  var bites=[0,0,0],biteAt=[-99,-99,-99];
  function meal(t){
    var y=K.footY+TOP-1,x,i,T=K.reduce?1:t;
    x=K.footX+SLOT[0];K.px(x-10,y-1,21,2,INK);K.px(x-9,y-1,19,1,S1);var w=18-bites[0]*5;if(w>2){K.px(x-9,y-6,w+1,6,INK);K.px(x-8,y-5,w-1,2,OR);K.px(x-8,y-3,w-1,2,'#c98a48');K.px(x-8,y-6,w-1,1,'#e0a860');for(i=0;i<w-3;i+=5){K.px(x-7+i,y-9,4,3,INK);K.px(x-6+i,y-8,3,2,WHITE);K.px(x-5+i,y-9,1,1,WHITE)}}
    x=K.footX+SLOT[1];for(i=0;i<8;i++){w=9-Math.floor(i*i/14);K.px(x-w-1,y-8+i,w*2+3,1,INK);K.px(x-w,y-8+i,w*2+1,1,i<1?'#8fc3ea':'#4f86b8');K.px(x+w-2,y-8+i,3,1,'#38668f')}
    var hi=6-bites[1]*2;for(i=0;i<hi;i++){w=8-Math.floor(i*i/5);if(w<1)break;K.px(x-w-1,y-9-i,w*2+3,1,INK);K.px(x-w,y-9-i,w*2+1,1,i%2?'#ffd257':'#f7b93a');for(var j=-w+1+i%2;j<w;j+=3)K.px(x+j,y-9-i,1,1,'#fff0b0')}
    if(!K.reduce)for(i=0;i<3;i++){var k=(T*.5+i/3)%1;K.ctx.globalAlpha=(1-k)*.5;K.px(x-4+i*4+Math.sin(T*3+i*2+k*5)*1.6,y-16-k*11,1,3,WHITE)}K.ctx.globalAlpha=1;
    x=K.footX+SLOT[2];K.px(x-10,y-1,21,2,INK);K.px(x-9,y-1,19,1,S1);for(i=0;i<3-bites[2];i++){var X=x-7+(i===2?3:i*7),Y=y-4-(i===2?4:0);K.px(X-1,Y-1,11,5,INK);K.px(X,Y,7,3,YE);K.px(X,Y,7,1,'#ffe08a');K.px(X+1,Y+1,1,1,'#d99a2b');K.px(X+3,Y+1,1,1,'#d99a2b');K.px(X+5,Y+1,1,1,'#d99a2b');K.px(X+7,Y,3,3,'#5d8a3f');K.px(X+7,Y,2,1,'#86b85c')}
    for(i=0;i<3;i++)if(bites[i]>=3&&t-biteAt[i]>2.4)bites[i]=0;
  }
  function eat(i){
    if(bites[i]>=3)return;bites[i]++;biteAt[i]=K.t;nomAt=K.t;
    K.burst(K.footX+SLOT[i],K.footY+TOP-7,8,{cols:[[OR,WHITE,'#c98a48'],['#ffd257','#f7b93a',WHITE],[YE,'#5d8a3f','#ffe08a']][i],wide:12,vx:34,vy:12,vr:12,g:80,life:.6});
    if(bites[i]===3)K.say(tur,CLEAN());else K.say(bites[i]===1?tur:fox,bites[i]===1?NOM():"Slow down! There's more.");
  }
  /* what is under a lid */
  var MINI=K.sprite(['....c.c.c....','..c.o.r.o.c..','..oc.chc.co..','.c.o.hhh.o.c.','..o.hwhwh.o..','....hkhkh....','....hyyyh....','...bbbrbbb...','..bbbbrbbbb..'],{c:CR,o:OR,r:RED,b:T1,w:WHITE,k:INK,y:'#f2b84c',h:'#93b7d8'}),
      FOOD=[K.sprite(['...www...','.wwwwww..','kooooook.','kpppppppk','.kkkkkkk.'],{w:WHITE,o:OR,p:'#d99a4e',k:INK}),K.sprite(['.g.....g.','ggyyyyygg','gyyYyYyyg','ggyyyyygg','.g.....g.'],{g:'#5d8a3f',y:YE,Y:'#d99a2b'}),K.sprite(['.......','..yy...','.yyky..','.yyyoo.','yyyy...','yyyyyy.','.yyyy..'],{y:'#ffd84d',k:INK,o:'#f59a3c'})];

  /* ---------- the game ---------- */
  var game='',spot=1,at=[0,1,2],swap=null,shutAt=-99,openAt=[-99,-99,-99],under=[null,null,null],goneAt=-99,backAt=-99,wins=0,guest=false,nomAt=-99,food=0,gladAt=-99,wowAt=-99,madAt=-99;
  function puff(x,y,n){K.burst(x,y,n||16,{cols:[CR,T3,OR,WHITE],wide:16,tall:14,vx:46,vy:14,vr:22,g:34,life:1,draw:function(x,y,b){K.px(x,y,b.i%2+1,1,b.c);if(b.i%3===0)K.px(x,y+1,1,1,b.c)}})}
  function slotX(i){                                                                            /* where lid i is now: the shuffle moves it on a bow */
    var x=SLOT[at[i]],y=0;
    if(swap&&(swap.a===i||swap.b===i)){var k=K.ease((K.t-swap.at)/swap.len),o=swap.a===i?swap.b:swap.a;x=SLOT[at[i]]+(SLOT[at[o]]-SLOT[at[i]])*k;y=swap.a===i?Math.sin(k*Math.PI)*7:0}
    return[K.footX+x,y];
  }
  function mix(n,done){
    if(!n){done();return}
    var a=Math.floor(Math.random()*3),b=(a+1+Math.floor(Math.random()*2))%3,len=.44;if(n===5&&a!==spot&&b!==spot)a=spot;
    if(a===b)b=(a+1)%3;
    swap={a:a,b:b,at:K.t,len:len};
    K.after(len*1000+20,function(){var q=at[a];at[a]=at[b];at[b]=q;swap=null;K.after(60,function(){mix(n-1,done)})});
  }
  function play(){
    game='hide';K.busy=true;K.quiet();spot=1;at=[0,1,2];under=[null,null,null];openAt=[-99,-99,-99];wowAt=K.t;
    var go=function(){
      goneAt=K.t;if(!K.reduce)puff(K.footX+TK,K.footY-24,22);
      K.after(350,function(){under[1]='turkey';openAt[1]=K.t;
        K.after(1000,function(){openAt[1]=-99;shutAt=K.t;
          K.after(400,function(){mix(K.reduce?0:4+Math.min(3,wins),function(){if(K.reduce){at=Math.random()<.5?[1,0,2]:[0,2,1]}game='guess';K.busy=false;K.say(fox,"Which lid is he under?",2600)})})})});
    };
    K.show(0,[[tur,"Quick! Hide me!"]],go);
  }
  function guess(i){
    if(openAt[i]>0&&K.t-openAt[i]<90)return;
    openAt[i]=K.t;K.quiet();
    if(i===spot){
      game='found';K.busy=true;wins++;under[i]='turkey';
      K.after(500,function(){K.burst(K.footX+SLOT[at[i]],K.footY+TOP-6,26,{cols:[RED,OR,YE,WHITE],vx:60,vy:34,vr:24,g:60,life:1.2})});
      K.after(1300,function(){under[i]=null;puff(K.footX+SLOT[at[i]],K.footY+TOP-6,14);backAt=K.t;goneAt=-99;puff(K.footX+TK,K.footY-24,16);
        K.after(400,wins===1&&!guest?finale:function(){K.show(0,[[tur,FOUND()]],end)});
      });
    }else{under[i]=FOOD[food++%3];madAt=K.t;K.say(fox,WRONG(),1900)}
  }
  function end(){openAt=[-99,-99,-99];under=[null,null,null];game='';K.busy=false}
  function finale(){
    madAt=K.t;
    K.show(0,[[fox,"There you are!"],[tur,"Please don't eat me!",function(){wowAt=K.t}],[fox,"Eat you? You're our guest!"],[tur,"...I am?"],[fox,"We're having mac and cheese.",function(){gladAt=K.t}],[tur,"Happy Thanksgiving!",function(){guest=true;gladAt=K.t;K.burst(K.footX+TK,K.footY-44,24,{cols:[RED,OR,YE,WHITE],vx:50,vy:30,vr:20,g:50,life:1.3})}]],end);
  }
  var FOUND=K.turns(["You're too good at this!","I should pay for that lid.","One more! I was sleepy."]),WRONG=K.turns(["Not here. Try again!","That's lunch, not a turkey!","A duck? Who put that there?"]);

  /* ---------- one picture ---------- */
  function scene(t){
    var o={dis:guest?'party':dis,look:t%7<2?-.9:t%7>4.6?.9:0},c={look:t%5.4<2?-1:t%5.4>3.8?1:0,stir:false},J=K.leap(Math.max(tur.spoke,tur.poke),5),H=K.leap(Math.max(fox.spoke,fox.poke),3,.45),i;
    o.shut=!K.reduce&&t%4.3<.13;c.shut=!K.reduce&&t%3.7<.13;o.hop=J.h;o.s=J.s;c.hop=H.h;o.open=t-tur.spoke<1.4;c.open=t-fox.spoke<1.4;
    if(t-wowAt>=0&&t-wowAt<1.7){o.wow=true;o.wing=.8;o.fan=1}
    if(t-madAt>=0&&t-madAt<1.8){c.mad=true;c.spoon=1}
    if(t-nomAt>=0&&t-nomAt<1){o.open=K.reduce||t*8%2<1;o.glad=true;o.wing=.4}
    if(t-gladAt>=0&&t-gladAt<3){o.glad=c.glad=true;o.wing=.7;c.spoon=1;o.fan=1;if(!K.reduce)o.hop=Math.abs(Math.sin(t*7))*4}
    if(game==='hide'){c.shut=true;c.look=0}                                       /* she does not look while he hides */
    if(game==='guess'){c.look=K.reduce?0:Math.round(Math.sin(t*1.4))}
    var away=goneAt>0,feast=guest&&!game;
    chef(K.footX+FX,c);table();
    /* lids that lie further back first */
    if(feast)meal(t);else [0,1,2].sort(function(a,b){return slotX(a)[1]-slotX(b)[1]}).reverse().forEach(function(i){
      var p=slotX(i),k=t-openAt[i],up=openAt[i]>0?K.out(k/.22)*13:Math.max(0,1-(t-shutAt)/.14)*(shutAt>0&&t-shutAt<.14&&i===1?13:0),y=K.footY+TOP-Math.round(p[1]),sh=0;
      if(game==='guess'&&i===spot&&!K.reduce&&t%3.1<.3&&openAt[i]<0)sh=Math.round(Math.sin(t*50));                  /* a small hint */
      if(up>4&&under[i]){if(under[i]==='turkey')K.put(MINI,p[0]-6,y-10-(K.reduce?0:Math.abs(Math.sin(k*9))*1.5));else K.put(under[i],p[0]-Math.floor(under[i].width/2),y-1-under[i].height)}
      lid(p[0],y,up,sh);
    });
    if(!away)turkey(K.footX+TK,o);else{K.px(K.footX+TK-6,K.footY+2,3,1,CR);K.px(K.footX+TK+3,K.footY+4,4,1,T3)}
    if(!run&&t>nextRun&&!K.reduce&&!game&&!K.busy)run={at:t};
    thief(t);
    tur.hidden=away;
    K.lift(tur,o.hop||0);K.lift(fox,c.hop||0);
    lids.forEach(function(b,i){var p=slotX(i);K.shift(b,p[0]-K.footX-SLOT[i],-p[1])});
  }

  /* ---------- words and clicks ---------- */
  var dis='glasses',n=0,m=0,
      BAD=[["glasses","Turkey? What turkey?"],["pumpkin","Just a normal pumpkin here."],["hat","I'm a scarecrow. Boo!"],["glasses","My name is Steve. I'm a duck."],["pumpkin","I'm full of seeds. Not tasty!"],["hat","Have you tried the salad?"],["glasses","I hear pizza is great today."],["pumpkin","Pumpkins have feathers. Look it up."]],
      GUEST=K.turns(["Best dinner ever!","Can you pass the gravy?","I'm thankful for mac and cheese.","I ate too much. No regrets!"]),
      FOX=[[["fox","Have you seen a turkey?"],["tur","Nope. Never. What's a turkey?"]],[["fox","That pumpkin has feathers..."],["tur","It's a new kind!"]],[["fox","Who ate my pie?"],["tur","...Burp."]],[["fox","He was here a minute ago!"]],[["fox","Dinner is at six. If I find it."]],[["fox","You look familiar, sir."],["tur","I have a common face."]]],
      THANK=K.turns(["More potatoes for my friend!","He eats more than all of us.","Next year HE cooks."]);
  K.on(tur,function(){
    if(guest){K.say(tur,GUEST());return}
    var q=BAD[n++%BAD.length];if(n>1&&dis!==q[0]&&!K.reduce)puff(K.footX+TK,K.footY-30,12);dis=q[0];K.say(tur,q[1]);
  });
  K.on(sq,function(){K.say(sq,HA());if(run)run.hit=true});
  K.on(fox,function(){
    if(guest){K.say(fox,THANK());return}
    var q=FOX[m++%FOX.length];if(m===2)dis='pumpkin';
    K.talk(q.map(function(l){return[l[0]==='fox'?fox:tur,l[1]]}),0);
  });
  lids.forEach(function(b,i){K.on(b,function(){if(game==='guess')guess(i);else if(!game&&guest)eat(i);else if(!game)play()})});
  var NOM=K.turns(["Nom nom nom.","Mmm! What is in this?","Don't tell my mom."]),CLEAN=K.turns(["All gone! ...Is there more?","I may never walk again.","Who took the last one? Me."]);

  /* the thing on the S: a whole pumpkin pie in a tin, seen a little from above, with cream in the middle */
  function pie(q,t,k){
    var b=k>=0&&k<.5&&!K.reduce?Math.round(Math.sin(k/.5*Math.PI)*6):0,y=31-b,i,x,CR1='#f0c078',CR2='#d2934a',CR3='#a86a30';
    /* the tin */
    [[9,-5],[8,-4],[8,-3],[7,-2],[7,-1]].forEach(function(r,n){q(10-r[0]-1,y+r[1],r[0]*2+4,1,INK);q(10-r[0],y+r[1],r[0]*2+2,1,n<1?S1:S2);q(10+r[0]-2,y+r[1],3,1,S3);if(n>0)for(x=-r[0]+2;x<r[0];x+=3)q(10+x,y+r[1],1,1,S3)});q(3,y,16,1,INK);
    /* the crust: an oval with a wavy edge */
    [[5,-13],[8,-12],[10,-11],[10,-10],[10,-9],[10,-8],[10,-7],[9,-6]].forEach(function(r){q(10-r[0],y+r[1],r[0]*2+2,1,INK)});
    [[5,-12],[8,-11],[9,-10],[9,-9],[9,-8],[9,-7],[8,-6]].forEach(function(r,n){for(x=-r[0];x<=r[0]+1;x++)q(10+x,y+r[1],1,1,n<2?((x+20)%3?CR1:CR2):n>4?((x+20)%3===0?CR3:n>5?CR2:CR1):CR1)});
    /* the filling */
    [[4,-11],[7,-10],[7,-9],[6,-8]].forEach(function(r,n){q(10-r[0],y+r[1],r[0]*2+2,1,n<1?OR2:OR);if(n===1)q(10-r[0]+1,y+r[1],4,1,'#ffae60')});
    /* cream */
    q(7,y-12,8,3,INK);q(8,y-14,6,3,INK);q(10,y-16,3,3,INK);q(8,y-12,6,3,WHITE);q(9,y-13,4,1,WHITE);q(10,y-15,2,2,WHITE);q(12,y-11,2,2,'#d9d3df');
    /* steam */
    if(!K.reduce)for(i=0;i<2;i++){var u=(t*.45+i*.5)%1;if(b||u>.85)continue;q(4+i*13+Math.round(Math.sin(t*2.4+i*2+u*4)),y-15-u*7,1,2,u>.5?'#5a5468':'#8d879c')}
  }
  K.start();
}
