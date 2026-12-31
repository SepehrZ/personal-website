/* Shared base of the newer holiday scenes: size and place, speech bubbles, particles, the thing on the S, and the loop.
   Each scene draws on one small canvas that is shown bigger, so it stays pixel art. Units are canvas dots, not screen pixels.
   The base makes its own elements and takes them away again when the days are over.
   Text is set with textContent (page security rules). */
export function kit(o){
  var root=document.documentElement,hero=document.querySelector('.hero');
  if(!hero||!root.classList.contains(o.cls))return null;
  var K={reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,t:0,S:3,W:1,H:1,footX:0,footY:0,small:false,hero:hero};
  hero.style.setProperty('--hc',o.color);
  var wrap=document.createElement('div'),can=document.createElement('canvas'),ctx=can.getContext('2d'),made=[wrap];
  wrap.className='hwrap';wrap.setAttribute('aria-hidden','true');can.className='hcan';wrap.appendChild(can);hero.insertBefore(wrap,hero.firstChild);
  K.ctx=ctx;K.can=can;K.busy=false;
  /* the thin box around a button is only for people who use the Tab key. Other keys and the mouse never show it */
  document.addEventListener('keydown',function(e){if(e.key==='Tab')document.documentElement.classList.add('tabs')},true);
  document.addEventListener('pointerdown',function(){document.documentElement.classList.remove('tabs')},true);
  var live=document.createElement('p');live.className='hlive';live.setAttribute('role','status');hero.appendChild(live);made.push(live);

  /* ---------- drawing helpers ---------- */
  K.noise=function(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
  K.px=function(x,y,w,h,c){var q=K.ctx;q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),w,h)};
  K.clamp=function(v,a,b){return v<a?a:v>b?b:v};
  K.ease=function(k){k=K.clamp(k,0,1);return k*k*(3-2*k)};
  K.out=function(k){k=K.clamp(k,0,1);return 1-Math.pow(1-k,3)};
  /* timers that follow the scene clock, so a show waits while nobody looks */
  var timers=[],tid=0;
  K.after=function(ms,what){
    if(K.reduce)return{o:setTimeout(function(){what();K.redraw()},Math.min(ms,ms>1900?ms:300))};
    var q={at:K.t+ms/1000,what:what,id:++tid};timers.push(q);return q;
  };
  K.cancel=function(q){if(!q)return;if(q.o)clearTimeout(q.o);else timers=timers.filter(function(e){return e!==q})};
  function ring(t){var due=timers.filter(function(q){return q.at<=t});if(due.length){timers=timers.filter(function(q){return q.at>t});due.sort(function(a,b){return a.at-b.at}).forEach(function(q){q.what()})}}
  /* a jump with weight: h = height, s = how tall the body is (squashed before and after, long in the air) */
  K.leap=function(at,high,len){
    len=len||.55;var k=(K.t-at)/len;if(K.reduce||k<0||k>1.25)return{h:0,s:1};
    if(k<.16)return{h:0,s:1-Math.sin(k/.16*Math.PI/2)*.13};
    if(k<1){var u=(k-.16)/.84;return{h:Math.sin(u*Math.PI)*high,s:1+Math.sin(u*Math.PI)*.05-(u<.12?(1-u/.12)*.13:0)}}
    return{h:0,s:1-Math.sin((k-1)/.25*Math.PI)*.12};
  };
  /* a jump that starts at a time: height now */
  K.jump=function(at,high,len){var k=(K.t-at)/(len||.55);return !K.reduce&&k>0&&k<1?Math.sin(k*Math.PI)*high:0};
  /* small pictures written as text, one letter per dot; "." is empty */
  K.sprite=function(rows,pal){
    var c=document.createElement('canvas'),q=c.getContext('2d');c.width=Math.max.apply(0,rows.map(function(r){return r.length}));c.height=rows.length;
    rows.forEach(function(r,y){for(var x=0;x<r.length;x++)if(pal[r[x]]){q.fillStyle=pal[r[x]];q.fillRect(x,y,1,1)}});
    return c;
  };
  K.put=function(s,x,y,flip){var ctx=K.ctx;x=Math.round(x);y=Math.round(y);if(flip){ctx.save();ctx.translate(x+s.width,y);ctx.scale(-1,1);ctx.drawImage(s,0,0);ctx.restore()}else ctx.drawImage(s,x,y)};
  var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  K.dither=function(x,y){return BAYER[(y&3)*4+(x&3)]/16};
  /* a disc with a soft dotted edge (moon, sun, glow). cols from the middle to the edge */
  var discs={};
  K.disc=function(x,y,r,cols,halo,spots){
    var key=[r,cols.join(),halo].join('|'),d=discs[key];
    if(!d){
      d=discs[key]=document.createElement('canvas');d.width=d.height=r*2+17;var q=d.getContext('2d'),c=r+8;
      for(var j=0;j<d.height;j++)for(var i=0;i<d.width;i++){
        var m=Math.hypot(i-c,j-c);
        if(m<r){q.fillStyle=cols[Math.min(cols.length-1,Math.floor(m/r*cols.length*.999))];q.fillRect(i,j,1,1)}
        else if(halo&&m<r+8&&K.dither(i,j)>.35+(m-r)/11){q.fillStyle=halo;q.fillRect(i,j,1,1)}
      }
      (spots||[]).forEach(function(k){for(var v=-k[2];v<=k[2];v++){var w=Math.round(Math.sqrt(k[2]*k[2]-v*v));q.fillStyle=k[3];q.fillRect(c+k[0]-w,c+k[1]+v,w*2+1,1)}});
    }
    ctx.drawImage(d,Math.round(x-r-8),Math.round(y-r-8));
  };
  /* 3x5 letters for signs */
  var FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','0':'25552','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34652','7':'71222','8':'25252','9':'25316','!':'22202','?':'61202','.':'00002',"'":'22000','-':'00700','+':'02720',' ':'00000'};
  K.text=function(s,x,y,c,q){q=q||K.ctx;q.fillStyle=c;for(var i=0;i<s.length;i++){var f=FONT[s[i]]||FONT[' '];for(var r=0;r<5;r++)for(var b=0;b<3;b++)if(+f[r]>>(2-b)&1)q.fillRect(Math.round(x)+i*4+b,Math.round(y)+r,1,1)}};

  /* a character built from soft shapes, turned into clean pixels with a dark outline.
     Eyes, mouths and other tiny things: dot(), which is drawn after that and stays sharp */
  K.puppet=function(GW,GH,pal,edge){
    var c=document.createElement('canvas');c.width=GW;c.height=GH;
    var g=c.getContext('2d',{willReadFrequently:true}),memo={},rgb=function(h){var n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},P=pal.map(rgb),E=rgb(edge),dots=[],A={g:g,w:GW,h:GH,can:c};
    A.line=function(p,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
    A.blob=function(x,y,rx,ry,col,a){g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),a||0,0,7);g.fill()};
    A.shape=function(p,col){g.fillStyle=col;g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
    A.box=function(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)};
    /* sharp dots that follow the current turn and place */
    A.dot=function(x,y,w,h,col){var m=g.getTransform();dots.push([Math.round(m.a*x+m.c*y+m.e),Math.round(m.b*x+m.d*y+m.f),w,h,col,m.a<0])};
    /* a group of sharp dots around one point, for faces: the group moves as one, so it never falls apart */
    A.stamp=function(x,y,list){var m=g.getTransform(),X=Math.round(m.a*x+m.c*y+m.e),Y=Math.round(m.b*x+m.d*y+m.f);list.forEach(function(q){dots.push([m.a<0?X-q[0]-q[2]+1:X+q[0],Y+q[1],q[2],q[3],q[4],false])})};
    A.turn=function(x,y,a){g.translate(x,y);g.rotate(a);g.translate(-x,-y)};
    A.move=function(x,y){g.translate(x,y)};
    A.stretch=function(x,y,s){if(s!==1){g.translate(x,y);g.scale(1+(1-s)*.7,s);g.translate(-x,-y)}};
    A.save=function(){g.save()};A.restore=function(){g.restore()};
    A.begin=function(flip){dots=[];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GW,GH);if(flip){g.translate(GW,0);g.scale(-1,1)}};
    A.end=function(){
      g.setTransform(1,0,0,1,0,0);
      var im=g.getImageData(0,0,GW,GH),d=im.data,n=GW*GH,on=new Uint8Array(n),i,q,z;
      for(i=0;i<n;i++){
        q=i*4;if(d[q+3]<120){d[q+3]=0;continue}
        on[i]=1;var key=(d[q]>>2)<<12|(d[q+1]>>2)<<6|d[q+2]>>2,best=memo[key];
        if(!best){var bd=1e9;for(z=0;z<P.length;z++){var e=P[z],r=e[0]-d[q],u=e[1]-d[q+1],b=e[2]-d[q+2],m=r*r+u*u+b*b;if(m<bd){bd=m;best=e}}memo[key]=best}
        d[q]=best[0];d[q+1]=best[1];d[q+2]=best[2];d[q+3]=255;
      }
      for(i=0;i<n;i++){
        if(on[i])continue;var x=i%GW;
        if((x>0&&on[i-1])||(x<GW-1&&on[i+1])||on[i-GW]||on[i+GW]){q=i*4;d[q]=E[0];d[q+1]=E[1];d[q+2]=E[2];d[q+3]=255}
      }
      g.putImageData(im,0,0);
      dots.forEach(function(v){g.fillStyle=v[4];g.fillRect(v[5]?v[0]-v[2]:v[0],v[1],v[2],v[3])});
    };
    A.show=function(x,y){A.end();ctx.drawImage(c,Math.round(x),Math.round(y))};
    return A;
  };

  /* ---------- the ground: a round hill, unless the scene brings its own ---------- */
  K.ground=o.ground?function(x){return Math.round(o.ground(x,K))}:function(x){var d=(x-K.footX)/84;return Math.round(K.footY+d*d*11+Math.pow(Math.abs(d),3)*7)};
  /* five colours from light to dark, drawn down from the ground line */
  K.hill=function(q,c,ground,rough,spark){
    ground=ground||K.ground;
    for(var x=0;x<K.W;x++){
      var top=ground(x);
      for(var y=top;y<K.H;y++){
        var d=y-top,wave=Math.sin(x*.1+y*.055)*2.5,col=d<2?c[0]:d<8+wave?c[1]:d<21+wave*2?c[2]:d<33+wave?c[3]:c[4];
        if(spark!==0&&d>3&&K.noise(x*3.1+y*17.7)>(spark||.97))col=d<14?c[0]:c[1];
        q(x,y,1,1,col);
      }
      if(rough&&top<K.H&&K.noise(x*5.3)>.6){q(x,top-1,1,1,c[0]);if(K.noise(x*2.7)>.6)q(x,top-2,1,1,c[1])}
    }
  };

  /* ---------- buttons on top of the drawing ---------- */
  K.button=function(id,label,talks){
    var b=document.createElement('button');b.type='button';b.id=id;b.className='hbtn';b.setAttribute('aria-label',label);
    if(talks){var s=document.createElement('b');s.className='bub hsay';s.setAttribute('aria-hidden','true');b.appendChild(s);b.bub=s;b.head=talks.head;b.side=talks.side;b.rside=talks.rside;b.top=0;b.lifted=0;b.hop=talks.hop||8}
    b.poke=-9;b.spoke=-9;hero.appendChild(b);made.push(b);return b;
  };
  /* during a show, a click only makes them hop a little */
  K.on=function(b,what){b.addEventListener('click',function(){b.poke=K.t;if(K.busy||over)return;what();K.redraw()})};
  /* the clickable place (with its bubble) follows someone who walks */
  K.shift=function(b,dx,dy){var v=Math.round(dx)*K.S+'px,'+Math.round(dy||0)*K.S+'px';if(v!==b.dx){b.dx=v;b.style.transform=dx||dy?'translate('+v+')':''}};
  /* takes a button away, and gives the keyboard focus to another one */
  K.gone=function(b,next){var f=document.activeElement===b;b.hidden=true;if(f&&next)next.focus()};
  K.area=function(b,x,y,w,h){
    var least=28/K.S;if(w<least){x-=(least-w)/2;w=least}if(h<least){y-=(least-h)/2;h=least}      /* a finger needs room */
    var off=hero.clientHeight-K.H*K.S;b.style.left=x*K.S+'px';b.style.top=y*K.S+off+'px';b.style.width=w*K.S+'px';b.style.height=h*K.S+'px';
  };

  /* ---------- size and place ---------- */
  var still=null,air=[],bits=[],over=false;
  /* one canvas dot must be a whole number of real screen pixels, or the pixels get uneven */
  function sharp(list){var d=window.devicePixelRatio||1,out=[];list.forEach(function(z){z=Math.max(1,window.innerWidth<960?Math.floor(z*d+.01):Math.round(z*d))/d;if(out.indexOf(z)<0)out.push(z)});return out}
  var asleep=false;
  function layout(){
    if(over||!root.classList.contains(o.cls))return;
    asleep=getComputedStyle(wrap).display==='none';if(asleep){if(o.reset)o.reset(K);check();return}
    var was=[K.W,K.H,K.footX,K.footY];
    var w=hero.clientWidth,h=hero.clientHeight,foot=o.foot||[44,58];
    var cta=hero.querySelector('.cta'),goal=hero.querySelector('.goal'),big=hero.querySelector('.big'),nameW=parseFloat(getComputedStyle(big).fontSize)*4.75;
    var walls=[[w/2-nameW/2,big.offsetTop,w/2+nameW/2,big.offsetTop+big.offsetHeight-8],[goal.offsetLeft,goal.offsetTop-34,goal.offsetLeft+goal.offsetWidth,goal.offsetTop+goal.offsetHeight],[cta.offsetLeft-4,cta.offsetTop-4,cta.offsetLeft+cta.offsetWidth+4,cta.offsetTop+cta.offsetHeight+6]];
    function place(z,hi){K.S=z;K.small=w<960||z<2.6||o.narrow&&(w<1060||w/z<o.narrow);K.W=Math.ceil(w/z);K.H=Math.ceil(h/z);K.footX=K.W-foot[K.small?0:1];K.ctaRight=Math.ceil((cta.offsetLeft+cta.offsetWidth)/z)+4;K.goalRight=Math.ceil((goal.offsetLeft+goal.offsetWidth)/z)+3;K.goalUnder=Math.round((goal.offsetTop+goal.offsetHeight-(h-K.H*z))/z)+2;K.under=Math.round((cta.offsetTop+cta.offsetHeight-(h-K.H*z))/z)+3;K.footY=K.H-hi}
    function free(z,hi,talk){
      place(z,hi);
      return o.boxes(K).every(function(a,i){                                      /* nobody stands on the name, the text or the button */
        var l=a[0]*z,r=a[2]*z,t=h-(K.H-a[1])*z-(i?0:talk),d=h-(K.H-a[3])*z;
        return walls.every(function(b){return r<b[0]||l>b[2]||d<b[1]||t>b[3]});
      });
    }
    var low=o.low||32;
    /* the biggest size that fits; on phones and tablets the speech bubble must fit under the button too, if possible */
    var fits=(w<960?[62,0]:[0]).some(function(talk){return sharp(w<720?(talk?[2.5,2,1.5]:[1.5,2,1]):w<960?(o.big?[3,2.5,2,1.5]:[2.5,2,1.5]):[w>3200?8:w>2400?7:w>1700?5:4,3.5,3,2.5,2,1.5]).some(function(z){
      var most=Math.min(60,Math.round(Math.ceil(h/z)*(o.part||.24)));
      return (w<720?(o.tall||(z>=1.9?[40,34]:[34,28])):[most,60,54,48,42,36,low].filter(function(q){return q<=most||q===low})).some(function(hi){return free(z,hi,talk)});
    })});
    if(!fits)place(sharp([1.5])[0],28);
    slope();
    [can].concat(made.slice(1)).forEach(function(e){e.style.visibility=fits?'':'hidden'});
    can.width=K.W;can.height=K.H;can.style.width=K.W*K.S+'px';can.style.height=K.H*K.S+'px';
    /* everything that never moves is drawn once; the lowest rows fade into the page */
    still=document.createElement('canvas');still.width=K.W;still.height=K.H;
    var s=still.getContext('2d');
    if(o.still)o.still(function(x,y,ww,hh,c){s.fillStyle=c;s.fillRect(Math.round(x),Math.round(y),ww,hh)},s,K);
    var deep=K.small?13:20,side=o.fade?o.fade(K):null,D=[];for(x=0;x<K.W;x++)D[x]=o.deep?o.deep(x,K,deep):o.flat===undefined?deep:K.clamp((K.H-K.footY-K.drop(x))*.42,4,deep);
    for(var y=0;y<K.H;y++)for(var x=0,edge=side?side[1]-K.noise(y*1.7)*(side[1]-side[0])*.45:0;x<K.W;x++){
      if((K.H-y<D[x]&&K.dither(x,y)>=(K.H-y)/D[x])||(side&&(x<side[0]||(x<edge&&K.dither(x,y)>=(x-side[0])/(edge-side[0])))))s.clearRect(x,y,1,1);
    }
    /* after a change of size everything keeps its place in the scene */
    var many=o.air?(K.small?9:16)*(o.air.many||1):0;
    air.length=Math.min(air.length,Math.ceil(many));air.forEach(function(q){q.x*=K.W/was[0];q.y*=K.H/was[1]});
    bits.forEach(function(b){var dx=K.footX-was[2],dy=K.footY-was[3];if(b.a){b.a=[b.a[0]+dx,b.a[1]+dy];b.b=[b.b[0]+dx,b.b[1]+dy]}else{b.x+=dx;b.y+=dy}});
    for(var i=air.length;i<many;i++)air.push({x:Math.random()*K.W,y:Math.random()*K.H,v:(o.air.speed||5)*(.8+Math.random()*.8),p:Math.random()*6,big:Math.random()<.42,d:.4,i:i});
    if(o.place)o.place(K);
    if(K.speaker)settle(K.speaker);
    draw(K.t);check();
  }
  /* the ground runs over the whole page: flat where everybody stands, then down a gentle hill, and low along the bottom to the left side.
     o.flat = where the hill starts (from footX), o.head = how high the grass is. It always passes under the button */
  function slope(){
    K.lowH=o.strip?o.strip[K.small?0:1]:K.small?9:12;var hl=hero.querySelector('.hl');
    if(o.flat===undefined){K.drop=function(){return 0};return}
    var y=K.footY,all=Math.max(1,K.H-K.lowH-y),w=Math.max(44,all*(o.steep||1.8)),a=Math.max(K.footX+(typeof o.flat==='function'?o.flat(K):o.flat),o.flatMin||-1e9),need=Math.min(all,K.under+2+(o.head||5)-y),k=0;
    if(need>0){while(k<1&&K.ease(k)*all<need)k+=.02;a=Math.max(a,K.ctaRight+2+k*w)}
    K.flatX=a;K.drop=function(x){var k=K.ease((a-x)/w);return x>=a?0:k*(all+(Math.sin(x*.043)+Math.sin(x*.019+2))*1.1)};
    if(o.drop)K.drop=o.drop(K);
    if(hl)hl.style.bottom=(K.lowH+(o.head||5)+4)*K.S+'px';                          /* the two small lines stay above the grass */
  }
  K.drop=function(){return 0};
  K.layout=layout;

  /* ---------- things in the air, fainter behind the name and the text ---------- */
  function drawAir(t,dt){
    var a=o.air;if(!a)return;var up=a.up?-1:1;
    air.forEach(function(q){
      q.y+=q.v*dt*up;q.x+=(Math.sin(t*.8+q.p)*(a.sway||5)+(a.wind||0))*dt;
      if(up>0&&q.y>K.H+6){q.y=-6;q.x=Math.random()*K.W}if(up<0&&q.y<-6){q.y=K.H+6;q.x=Math.random()*K.W}if(q.x<-6)q.x=K.W+5;if(q.x>K.W+6)q.x=-5;
      var text=Math.abs(q.x-K.W/2)<(K.S<=2.5?K.W*.4:K.W*.23)&&q.y>K.H*.15&&q.y<K.H*.86;
      q.d+=((text?.15:q.big?.62:.42)-q.d)*Math.min(1,dt*3);
      ctx.globalAlpha=q.d*K.clamp(up>0?(K.H-q.y)/14:q.y/14,0,1);
      a.draw(Math.round(q.x),Math.round(q.y),q.big,Math.sin(t*1.5+q.p)>0,q.i,t);
    });
    ctx.globalAlpha=1;
  }

  /* ---------- particles and flying things ---------- */
  /* n small bits. s: cols, wide, vx, vy (up), g (falls), life, draw(x,y,bit) */
  K.burst=function(x,y,n,s){
    if(K.reduce)return;s=s||{};
    for(var i=0;i<n;i++)bits.push({x:x+(Math.random()-.5)*(s.wide||4),y:y+(Math.random()-.5)*(s.tall||0),vx:(Math.random()-.5)*(s.vx===undefined?34:s.vx)+(s.wind||0),vy:-(s.vy===undefined?14:s.vy)-Math.random()*(s.vr===undefined?20:s.vr),g:s.g===undefined?60:s.g,l:(s.life||.7)*(.7+Math.random()*.6),c:(s.cols||['#fff'])[i%(s.cols||[0]).length],draw:s.draw,i:i,behind:s.behind});
  };
  /* something that flies in an arc from a to b, waits "delay" seconds first, then calls done */
  K.fly=function(f){
    if(K.reduce){if(f.done)f.done(f);return}
    f.k=-(f.delay||0)/(f.time||.7);f.time=f.time||.7;bits.push(f);
  };
  function drawBits(dt,behind){
    var list=bits;bits=[];                                                       /* things that start while this runs are kept */
    list=list.filter(function(b){
      if(!!b.behind!==behind)return true;
      if(b.a){
        b.k=Math.min(1,b.k+dt/b.time);if(b.k<0){if(b.waits)b.draw(b.a[0],b.a[1],0);return true}
        var e=b.ease?K.ease(b.k):b.k;b.draw(b.a[0]+(b.b[0]-b.a[0])*e,b.a[1]+(b.b[1]-b.a[1])*e-Math.sin(b.k*Math.PI)*(b.arc===undefined?20:b.arc),b.k);
        if(b.k<1)return true;if(b.done)b.done(b);return false;
      }
      b.l-=dt;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;ctx.globalAlpha=K.clamp(b.l*3,0,1);
      if(b.draw)b.draw(b.x|0,b.y|0,b);else K.px(b.x|0,b.y|0,1,1,b.c);
      return b.l>0;
    });bits=list.concat(bits);
    ctx.globalAlpha=1;
  }

  /* ---------- the thing on the S ---------- */
  var hat=document.querySelector('h1 .hat'),top=null,tq=null,peep=null,peepHide=null;
  K.topAt=-99;
  if(hat&&o.top){
    top=document.createElement('canvas');top.width=22;top.height=32;top.className='htop';K.topCan=top;K.hat=hat;peep=document.createElement('b');peep.className='bub hpeep';hat.appendChild(top);hat.appendChild(peep);
    var tc=top.getContext('2d');tq=function(x,y,w,h,c){tc.fillStyle=c;tc.fillRect(Math.round(x),Math.round(y),w,h)};
    hat.removeAttribute('aria-hidden');hat.setAttribute('role','button');hat.setAttribute('tabindex','0');hat.setAttribute('aria-label',o.top.label||'Little friend on the name');
    hat.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();hat.click()}});
    hat.addEventListener('click',function(e){
      if(over)return;e.stopPropagation();                                                          /* must not start the name typing again */
      if(K.t-K.topAt<(o.top.pause||.6)&&!K.reduce)return;
      K.topAt=K.t;if(K.busy){K.redraw();return}                                    /* no words during a show */
      var word=o.top.click&&o.top.click(K);if(word===undefined)word=o.top.word;
      if(word)K.peep(word);
      K.redraw();
    });
  }
  K.peep=function(word,ms){K.quiet();peep.textContent=live.textContent=word;peep.classList.add('on');K.cancel(peepHide);peepHide=K.after(ms||1400,function(){peep.classList.remove('on')})};

  /* ---------- speech: one bubble at a time, in the emptiest place next to the one who speaks ---------- */
  var hide=null,later=null;K.speaker=null;
  function settle(b){
    var bub=b.bub,box=b.getBoundingClientRect(),area=hero.getBoundingClientRect(),S=K.S,w=bub.offsetWidth,h=bub.offsetHeight,big=hero.querySelector('.big'),gap=K.small?1:4;
    var r0=big.getBoundingClientRect(),half=parseFloat(getComputedStyle(big).fontSize)*2.4,mid=area.left+hero.clientWidth/2,g=hero.querySelector('.goal').getBoundingClientRect(),c=hero.querySelector('.cta').getBoundingClientRect();
    var walls=[[mid-half,r0.top,mid+half,r0.bottom+2],[g.left,g.top-42,g.right,g.bottom],[c.left-6,c.top-6,c.right+6,c.bottom+5]];
    var head=b.head,up=-(gap+(b.over||0))*S-h-8,min=area.left+8-box.left,max=area.right-box.left-w-10,spots=[[K.clamp(head*S-w/2,min,Math.max(min,max)),up,'']],best=null;
    walls.forEach(function(q){spots.push([q[2]+8-box.left,up,'']);spots.push([q[0]-8-w-box.left,up,''])});
    if(b.side)spots.push([b.side[0]*S-w-8,b.side[1]*S,'side']);
    if(b.rside){spots.push([b.rside[0]*S+8,b.rside[1]*S-Math.max(0,h-30),'rside']);spots.push([b.rside[0]*S+8,b.rside[1]*S,'rside'])}
    spots.forEach(function(p,i){
      var l=box.left+p[0],t=box.top+p[1]-b.hop*S,r=l+w,d=box.top+p[1]+h,cost=i*.01+(Math.max(0,min-p[0])+Math.max(0,p[0]-max))*h*20;
      var away=p[2]?0:Math.max(0,p[0]+14-head*S,head*S-p[0]-w+14);if(away)cost+=400+away*30;                      /* the little tail must still reach the head */
      if(t<area.top+4)cost+=(area.top+4-t)*w;
      walls.forEach(function(q){cost+=8*Math.max(0,Math.min(r,q[2])-Math.max(l,q[0]))*Math.max(0,Math.min(d,q[3])-Math.max(t,q[1]))});
      if(o.keep&&!K.noKeep)o.keep(K).forEach(function(k){                                     /* faces and other things that a bubble should not cover */
        var off=area.bottom-K.H*S,q=[area.left+k[0]*S,off+k[1]*S,area.left+k[2]*S,off+k[3]*S];cost+=.6*Math.max(0,Math.min(r,q[2])-Math.max(l,q[0]))*Math.max(0,Math.min(d,q[3])-Math.max(t,q[1]));
      });
      if(!best||cost<best[3])best=[p[0],p[1],p[2],cost];
    });
    bub.classList.toggle('side',best[2]==='side');bub.classList.toggle('rside',best[2]==='rside');
    bub.style.left=Math.round(best[0])+'px';bub.style.setProperty('--tail',Math.round(K.clamp(head*S-best[0]-4,8,w-18))+'px');
    b.top=best[1];b.lifted=1e9;K.lift(b,0);
  }
  /* the bubble jumps with the one who speaks */
  K.lift=function(b,units){var v=Math.round(units)*K.S;if(v!==b.lifted){b.lifted=v;b.bub.style.top=Math.round(b.top-v)+'px'}};
  K.quiet=function(){K.cancel(hide);K.cancel(later);if(peep)peep.classList.remove('on');made.forEach(function(b){if(b.bub)b.bub.classList.remove('on')});K.speaker=null};
  K.say=function(b,words,ms){
    K.cancel(hide);if(peep)peep.classList.remove('on');made.forEach(function(q){if(q.bub&&q!==b)q.bub.classList.remove('on')});
    b.bub.textContent=live.textContent=words;settle(b);b.bub.classList.add('on');K.speaker=b;b.spoke=K.t;
    hide=K.after(ms||Math.max(2300,1100+words.length*62),function(){b.bub.classList.remove('on');K.speaker=null});
    K.redraw();
  };
  /* lines one after the other: [button, words, what else happens]. Each bubble is gone before the next one comes */
  K.talk=function(list,first,after){
    K.quiet();var i=0;
    (function next(wait){
      later=K.after(wait,function(){
        if(i>=list.length){if(after)after();return}
        var l=list[i++],ms=Math.max(2100,1000+l[1].length*62);if(l[2])l[2]();K.say(l[0],l[1],ms);next(ms+380);
      });
    })(first||0);
  };
  /* a show: first what happens (ms long, no click can interrupt it), then the lines */
  K.show=function(ms,list,after){
    K.busy=true;K.quiet();
    later=K.after(K.reduce?300:ms,function(){K.busy=false;if(after)after();if(list&&list.length)K.talk(list,0)});       /* from here on, a new click may cut the talking short */
  };
  /* takes turns through a list of lines */
  K.turns=function(list){var n=0;return function(){return list[n++%list.length]}};

  /* ---------- one picture, and the loop: only while it can be seen, 30 pictures a second ---------- */
  function draw(t){
    var dt=K.reduce?0:K.clamp(t-K.t,0,.1);K.t=t;K.dt=dt;ring(t);
    ctx.globalAlpha=1;ctx.clearRect(0,0,K.W,K.H);
    if(tq){top.getContext('2d').clearRect(0,0,22,32);o.top.draw(tq,t,t-K.topAt,K)}
    if(o.sky)o.sky(t,dt,K);
    drawAir(t,dt);
    if(still)ctx.drawImage(still,0,0);
    if(o.back)o.back(t,dt,K);
    drawBits(dt,true);
    o.draw(t,dt,K);
    drawBits(dt,false);
    if(o.front)o.front(t,dt,K);
  }
  K.redraw=function(){if(K.reduce)draw(K.t)};
  var id=0,seen=true,running=false,prev=0;
  function frame(now){
    if(!running)return;
    id=requestAnimationFrame(frame);
    if(now-prev<30)return;
    var t=K.t+K.clamp((now-prev)/1000,0,.1);prev=now;draw(t);
  }
  function check(){
    var on=!K.reduce&&!over&&!asleep&&seen&&!document.hidden;
    if(on===running)return;
    running=on;if(on){prev=performance.now();id=requestAnimationFrame(frame)}else cancelAnimationFrame(id);
  }
  document.addEventListener('visibilitychange',check);
  if(window.IntersectionObserver)new IntersectionObserver(function(l){seen=l[l.length-1].isIntersecting;check()}).observe(hero);
  /* a page left open: take everything away when the days are over */
  setInterval(function(){
    var q=window.season;
    if(over||!q||q.preview||q.look(new Date()).split(' ').indexOf(o.cls)>=0)return;
    over=true;check();K.quiet();if(o.reset)o.reset(K);made.forEach(function(e){e.remove()});if(top){top.remove();peep.remove();hat.removeAttribute('role');hat.removeAttribute('tabindex');hat.removeAttribute('aria-label');hat.setAttribute('aria-hidden','true')}root.classList.remove(o.cls,'kit');window.dispatchEvent(new Event('resize'));
  },30000);
  var rz=0;window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});
  K.start=function(){
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
    layout();check();if(K.reduce)draw(3);
  };
  return K;
}
