/* New Year layer: a countdown (Dec 29-31), then fireworks and a greeting (Jan 1).
   flag.js decides which one to show and puts a class on <html>:
     xmas = Christmas look, ny-wait = countdown, ny-go = fireworks + greeting.
   Everything is drawn on a canvas or with textContent, so the page's security rules are kept. */
export function start(){
  var root=document.documentElement;
  var season=window.season;
  if(!season)return;
  var on=function(name){return root.classList.contains(name)};
  if(!on('xmas') && !on('ny-go') && !season.moon)return; /* normal days: do nothing */
  var moon=season.moon||null;                            /* Lunar New Year or Nowruz: own date, words and colours */

  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOUR=3600000;

  /* ================= 1. dates ================= */
  var loaded=new Date();
  var inJanuary=loaded.getMonth()===0;
  /* the year being welcomed: this year in January, otherwise next year */
  var year=loaded.getFullYear()+(inJanuary?0:1);
  var target=new Date(year,0,1);                         /* midnight, visitor's own clock */
  /* previews opened after Jan 1 count down to the next New Year */
  if(season.preview && on('ny-wait') && target<loaded){year++;target=new Date(year,0,1)}
  if(season.demo)target=new Date(Date.now()+60000);
  $('nyy').textContent=year;
  var NAME=moon?moon.name:'New Year';
  if(moon){
    target=season.demo?new Date(Date.now()+60000):moon.at;$('nyy').textContent=moon.year||'';
    document.querySelector('.nyck').textContent=NAME+' in';
    document.querySelector('.nyh').textContent='Happy '+NAME;
  }

  /* ================= 2. countdown ================= */
  var box=$('nycount'),cells={},tickTimer,isBig=false;
  var tapped=null;                                       /* null = automatic, true/false = the visitor chose */
  var wasLastHour=false;

  /* one labelled cell each for days, hours, minutes and seconds */
  [['d','days'],['h','hrs'],['m','min'],['s','sec']].forEach(function(part){
    var cell=document.createElement('span'),num=document.createElement('b'),label=document.createElement('i');
    cell.className='unit';label.textContent=part[1];
    cell.appendChild(num);cell.appendChild(label);
    $('nyc').appendChild(cell);
    cells[part[0]]={cell:cell,num:num};
  });

  function setCell(key,value,visible){
    cells[key].num.textContent=(value<10?'0':'')+value;
    cells[key].cell.classList.toggle('off',!visible);
  }

  /* how big the timer may get: it must stay under the top bar and inside the screen */
  function fitTimer(){
    if(!on('ny-wait'))return;
    var hero=box.parentNode,bar=document.querySelector('.top').offsetHeight;
    var bottom=box.offsetTop+box.offsetHeight;
    var byHeight=(bottom-bar-10)/box.offsetHeight,byWidth=(hero.clientWidth-20)/box.offsetWidth;
    var grow=Math.max(1,Math.min(2.5,byHeight,byWidth));
    box.style.setProperty('--grow',grow.toFixed(3));
  }

  function setSize(lastHour){
    if(lastHour && !wasLastHour)tapped=null;             /* the last hour starts big, whatever was tapped before */
    wasLastHour=lastHour;
    var big=tapped===null?lastHour:tapped;
    if(big===isBig)return;
    isBig=big;
    box.classList.toggle('grown',big);                    /* not "big": that class belongs to the name heading */
    box.setAttribute('aria-pressed',big);
    fitTimer();
  }

  function tick(){
    clearTimeout(tickTimer);
    if(!on('ny-wait'))return;
    var ms=target-Date.now();
    if(ms<=0){midnight();return}

    var left=Math.ceil(ms/1000);                         /* rounded up: ...3, 2, 1, then midnight */
    var d=Math.floor(left/86400),h=Math.floor(left/3600)%24,m=Math.floor(left/60)%60,s=left%60;
    var cellsBefore=box.offsetWidth;
    setCell('d',d,d>0);setCell('h',h,d>0||h>0);setCell('m',m,true);setCell('s',s,true);
    setSize(ms<=HOUR);
    if(box.offsetWidth!==cellsBefore)fitTimer();         /* a cell was hidden, so there is more room */

    /* screen readers get the time without the seconds */
    var words=NAME+' in '+(d?d+' days ':'')+(d||h?h+' hours ':'')+m+' minutes. Large timer';
    if(box.getAttribute('aria-label')!==words)box.setAttribute('aria-label',words);

    /* last ten seconds: the number gives a small beat (no layout change) */
    box.classList.toggle('fin',left<=10);
    if(left<=10 && !reduce && cells.s.num.animate)
      cells.s.num.animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'});

    tickTimer=setTimeout(tick,(ms%1000||1000)+5);        /* wake up just after the next full second */
  }

  box.addEventListener('click',function(){tapped=!isBig;tick()});

  /* ================= 3. changing the day while the page is open ================= */
  function midnight(){
    /* a laptop that slept through Jan 1 wakes up on a later day: no show then */
    if(!season.preview && !/ny-go/.test(season.look(new Date()))){clearSeason();return}
    clearSeason();
    root.classList.add('ny-go');
    greet();
    root.dispatchEvent(new Event('midnight'));
  }
  function clearSeason(){
    root.classList.remove('xmas','ny-wait','ny-go');
    clearTimeout(tickTimer);clearTimeout(wordTimer);
    stopShow();
    if(moon){
      if(!season.preview && season.look(new Date()).split(' ')[0]!==moon.cls)root.classList.remove(moon.cls);   /* the festival is over */
      window.dispatchEvent(new Event('resize'));          /* the goat fits himself to the new layout */
    }
  }
  function checkDay(){
    if(season.preview)return;
    var want=season.look(new Date());
    if(on('ny-wait'))tick();                             /* the countdown handles its own midnight */
    else if(on('ny-go')){if(!/ny-go/.test(want))clearSeason()}
    else if(moon&&on(moon.cls)){
      if(want===moon.cls+' ny-wait'){root.classList.add('ny-wait');tick();window.dispatchEvent(new Event('resize'))}
      else if(/ny-go/.test(want))midnight();
      else if(want.split(' ')[0]!==moon.cls)clearSeason();
    }
    else if(on('xmas')){
      if(want==='xmas ny-wait'){root.classList.add('ny-wait');tick();fitTimer()}
      else if(want!=='xmas')midnight();
    }
  }
  setInterval(checkDay,30000);

  /* ================= 4. greeting words ================= */
  var WORDS=['Cheers to '+year,'New year, new builds','Wishing you a great one','Thanks for stopping by','Onwards and upwards'];
  if(moon)WORDS=moon.words;
  var wordTimer,wordNo=0;
  function nextWord(){
    var el=$('nyword');
    el.textContent=WORDS[wordNo%WORDS.length];wordNo++;
    el.classList.add('show');
    wordTimer=setTimeout(function(){
      el.classList.remove('show');
      wordTimer=setTimeout(nextWord,600);
    },3400);
  }
  function greet(){
    wordTimer=setTimeout(nextWord,700);
    startShow();
  }

  /* ================= 5. fireworks =================
     The show runs in fixed steps of 1/60 second, so it looks the same on every screen.
     Each spark remembers its last positions; the trail is a line through them.
     All sparks of one burst share a colour, so a burst needs only a few draw calls. */
  var canvas=$('fw'),ctx=canvas.getContext('2d');
  var W=1,H=1,skyH=1,small=false;                        /* size of the hero; skyH = the part on screen */
  var step=0,running=false,done=true,frameId=0,lastTime=0,debt=0,visible=true;
  var rockets=[],bursts=[],plan=[],quiet=null;
  var STEP=1000/60;
  var light=false,slow=0;                                /* light = simpler drawing for a slow device */

  var MINT=[176,242,150],GOLD=[247,209,84],ICE=[127,208,255],CORAL=[255,107,112],WHITE=[255,255,255];
  if(moon){MINT=moon.colors[0];ICE=moon.colors[1];CORAL=moon.colors[2]}
  /* the first two are listed more often so they lead */
  var COLORS=[MINT,GOLD,MINT,ICE,GOLD,CORAL];
  var colorNo=0;

  /* n = sparks (desktop), drag = speed kept per step, fall = gravity, life = steps, trail = remembered positions */
  var TYPES={
    peony: {n:100,drag:.955,fall:.022,life:115,trail:24},
    ring:  {n:54,drag:.955,fall:.018,life:105,trail:18},
    willow:{n:74,drag:.968,fall:.030,life:185,trail:48}
  };

  function rand(a,b){return a+Math.random()*(b-a)}
  function mix(a,b,k){return [0,1,2].map(function(i){return Math.round(a[i]+(b[i]-a[i])*k)})}
  function rgb(c){return 'rgb('+c[0]+','+c[1]+','+c[2]+')'}
  function isWide(){return W>=720 && W>skyH*1.3}
  function maxSparks(){return small?420:800}
  function countSparks(){return bursts.reduce(function(sum,b){return sum+b.n},0)}

  function resize(){
    var w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    var dpr=Math.min(window.devicePixelRatio||1,light?1:2),oldW=W;
    skyH=Math.min(h,window.innerHeight);
    if(canvas.width!==Math.round(w*dpr) || canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      /* keep running fireworks at the same place across the screen */
      bursts.forEach(function(b){b.shift+=b.x*(w/oldW-1);b.x*=w/oldW});
      rockets.forEach(function(r){r.x*=w/oldW});
    }
    W=w;H=h;small=w<720;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    /* the text block, from the greeting down to the button: sparks are dimmed there */
    var hero=canvas.getBoundingClientRect(),from=$('nyhappy').getBoundingClientRect();
    var to=document.querySelector('.goal').getBoundingClientRect(),half=isWide()?Math.min(330,w*.26):Math.min(w/2,small?170:330);
    quiet={x:w/2-half,y:from.top-hero.top,w:half*2,h:to.bottom-from.top};
  }

  /* a soft white dot (for the flash) and a soft box (to dim the sky behind the text) */
  function softDot(){
    var c=document.createElement('canvas'),g;c.width=c.height=64;g=c.getContext('2d');
    var fade=g.createRadialGradient(32,32,0,32,32,32);
    fade.addColorStop(0,'rgba(255,255,255,.9)');fade.addColorStop(.25,'rgba(255,255,255,.3)');fade.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=fade;g.fillRect(0,0,64,64);return c;
  }
  function softBox(){
    var c=document.createElement('canvas'),g;c.width=c.height=128;g=c.getContext('2d');
    g.shadowColor='#000';g.shadowBlur=22;g.shadowOffsetX=200;   /* only the blurred shadow lands on the canvas */
    g.fillRect(18-200,18,92,92);return c;
  }
  var dot=softDot(),veil=softBox();

  /* x and y are parts of the sky: y=0 is just under the top bar, y=1 is the bottom of the screen */
  function launch(type,x,y,color,size){
    var bar=document.querySelector('.top').offsetHeight;
    y=bar+y*(small?.72:1)*(skyH-bar);                    /* phones: higher, above the greeting */
    var rise=66,g=2*(skyH-y)/(rise*rise);                /* gravity chosen so every rocket needs 66 steps to the top */
    rockets.push({type:type,x:x*W,y:skyH,vy:-g*rise,g:g,left:rise,color:color,size:size||1,tail:[]});
  }

  function burst(r){
    var t=TYPES[r.type],n=Math.round(t.n*(small?.62:1)*(r.heart?.35:1)*(light?.6:1));
    if(countSparks()+n>maxSparks())return;               /* never more sparks than the cap */
    var reach=Math.min(W*.30,skyH*.21,175)*r.size;       /* radius in pixels */
    var b={type:r.type,n:n,color:r.color,x:r.x,y:r.y,age:0,shift:0,
      len:t.trail,drag:t.drag,fall:t.fall*reach/120,life:t.life,reach:reach,
      vx:new Float32Array(n),vy:new Float32Array(n),end:new Float32Array(n),
      px:new Float32Array(n*t.trail).fill(r.x),py:new Float32Array(n*t.trail).fill(r.y)};
    var speed=reach*(1-t.drag),tilt=rand(-.5,.5),flat=rand(.35,.6);
    for(var i=0;i<n;i++){
      var a=(i+Math.random()*.5)/n*Math.PI*2,vx,vy;
      if(r.type==='ring'){                               /* a tilted circle */
        a=i/n*Math.PI*2;
        var cx=Math.cos(a),cy=Math.sin(a)*flat;
        vx=cx*Math.cos(tilt)-cy*Math.sin(tilt);vy=cx*Math.sin(tilt)+cy*Math.cos(tilt);
      }else{                                             /* a ball seen from the front */
        var z=rand(-1,1),flatR=Math.sqrt(1-z*z)*rand(.92,1.04);
        vx=Math.cos(a)*flatR;vy=Math.sin(a)*flatR;
      }
      b.vx[i]=vx*speed;b.vy[i]=vy*speed;
      b.end[i]=t.life*rand(.72,1);                       /* sparks go out one by one */
    }
    bursts.push(b);
    /* a peony gets a small heart in a second colour */
    if(r.type==='peony' && !r.heart)
      burst({type:'peony',x:r.x,y:r.y,color:r.color===GOLD?MINT:GOLD,size:r.size*.42,heart:true});
  }

  /* the whole show, times in seconds */
  function makePlan(){
    plan=[];
    function add(sec,type,x,y,color,size){plan.push({at:Math.round(sec*60),type:type,x:x,y:y,color:color,size:size})}
    var top=function(){return rand(.15,wide?.36:.27)};
    var wide=isWide();                                   /* wide screens have free sky on both sides of the text */
    if(wide){
      /* opening: both sides at once, so nothing opens behind the words */
      add(0,'peony',.15,.24,GOLD,1.15);add(0,'peony',.85,.24,GOLD,1.15);
      add(.5,'ring',.08,.5,MINT);add(.6,'ring',.92,.5,MINT);
      add(1.1,'peony',.2,.18,ICE);add(1.2,'peony',.8,.18,CORAL);
      add(1.9,'willow',.13,.2,GOLD,1.2);add(2.1,'willow',.87,.2,GOLD,1.2);
    }else{
      /* opening: a quick fan across the sky */
      add(0,'peony',.5,.19,GOLD,1.1);
      add(.25,'ring',.27,.27,MINT);add(.35,'ring',.73,.27,MINT);
      add(.8,'peony',.13,.22,ICE);add(.9,'peony',.87,.22,CORAL);
      add(1.7,'willow',.5,.17,GOLD,1.2);
    }
    /* middle: one or two at a time, left and right in turn */
    var side=Math.random()<.5,kinds=['peony','ring','peony','willow'],k=0;
    for(var sec=3.6;sec<19;sec+=rand(1,1.5)){
      var x=wide?rand(.08,.19):rand(.10,.30);if(side)x=1-x;side=!side;
      add(sec,kinds[k%4],x,top(),COLORS[colorNo++%COLORS.length],rand(.85,1.1));
      if(k%4===2)add(sec+.2,'ring',1-x,top(),COLORS[colorNo++%COLORS.length],.8);
      k++;
    }
    /* calm ending: slow golden willows, then the last mint ones (in the middle on a phone, beside the name on a wide screen) */
    add(20.4,'willow',wide?.15:.22,.24,GOLD);add(20.8,'willow',wide?.85:.78,.24,GOLD);
    if(small)add(23,'willow',.5,.18,MINT,1.3);
    else{add(23,'willow',.16,.2,MINT,1.2);add(23.3,'willow',.84,.2,MINT,1.2)}
    plan.sort(function(a,b){return a.at-b.at});
  }

  function moveAll(){
    step++;
    while(plan.length && plan[0].at<=step){var p=plan.shift();launch(p.type,p.x,p.y,p.color,p.size)}
    rockets=rockets.filter(function(r){
      r.tail.unshift(r.y);if(r.tail.length>14)r.tail.pop();
      r.y+=r.vy;r.vy+=r.g;r.left--;
      if(r.left<=0){burst(r);return false}
      return true;
    });
    bursts=bursts.filter(function(b){
      b.age++;
      var slot=b.age%b.len;                              /* the trail is a circle of slots: write over the oldest */
      var before=(slot+b.len-1)%b.len;
      for(var i=0;i<b.n;i++){
        b.vx[i]*=b.drag;b.vy[i]=b.vy[i]*b.drag+b.fall;
        b.px[i*b.len+slot]=b.px[i*b.len+before]+b.vx[i];
        b.py[i*b.len+slot]=b.py[i*b.len+before]+b.vy[i];
      }
      return b.age<b.life;
    });
  }

  /* one path through a part of every trail: from `a` steps ago to `z` steps ago */
  function tracePart(b,a,z,skip){
    var newest=b.age%b.len;
    ctx.beginPath();
    for(var i=0;i<b.n;i++){
      if(b.age>b.end[i])continue;
      if(skip && (i*7+(b.age>>2))%3===0)continue;        /* leaving some out makes them twinkle */
      for(var k=a;k<=z;k++){
        var at=i*b.len+(newest-k+b.len*2)%b.len;
        if(k===a)ctx.moveTo(b.px[at]+b.shift,b.py[at]);else ctx.lineTo(b.px[at]+b.shift,b.py[at]);
      }
    }
  }

  function drawBurst(b){
    var t=b.age/b.life,fade=t<.45?1:Math.pow(1-(t-.45)/.55,1.4);
    /* colour: white-hot at first, then its own colour, then a darker ember */
    var color=t<.12?mix(WHITE,b.color,t/.12):mix(b.color,[150,70,40],Math.max(0,t-.6)*1.1);
    var last=b.len-1,third=Math.round(last/3),late=t>.5;
    if(b.type==='ring')fade*=Math.min(1,b.age/22);         /* a ring starts squeezed together, so it fades in */
    var open=Math.min(1,b.age/16);                        /* thin lines at first, or the start is one white blob */
    if(b.age<16){                                        /* a short flash in the middle */
      ctx.globalAlpha=(1-b.age/16)*(b.type==='ring'?.2:.4);
      var s=b.reach*1.1;ctx.drawImage(dot,b.x-s/2,b.y-s/2,s,s);
    }
    ctx.strokeStyle=rgb(color);
    ctx.lineWidth=1.2;
    if(!light){ctx.globalAlpha=fade*.2;tracePart(b,third*2,last);ctx.stroke()}  /* end of the trail */
    ctx.globalAlpha=fade*.45;tracePart(b,third,third*2);ctx.stroke();      /* middle */
    ctx.lineWidth=.6+1.1*open;
    ctx.globalAlpha=fade*.8;tracePart(b,1,third,late);ctx.stroke();        /* front */
    tracePart(b,0,1,late);
    ctx.lineWidth=1+6*open;ctx.globalAlpha=fade*.15;if(!light)ctx.stroke();                 /* soft glow around the head */
    ctx.strokeStyle=rgb(mix(color,WHITE,.55));
    ctx.lineWidth=.8+1.7*open;ctx.globalAlpha=fade;ctx.stroke();                   /* bright head */
  }

  function drawAll(){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.clearRect(0,0,W,H);                              /* fully cleared each time, so no grey ghosts stay */
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    rockets.forEach(function(r){
      ctx.strokeStyle=rgb(mix(r.color,WHITE,.3));ctx.lineWidth=1.6;
      var n=r.tail.length;
      [[0,.8],[.35,.4],[.7,.15]].forEach(function(part){
        var a=Math.floor(part[0]*(n-1)),z=Math.min(n-1,a+Math.ceil(n*.35));
        ctx.globalAlpha=part[1]*Math.min(1,r.left/12);
        ctx.beginPath();ctx.moveTo(r.x,r.tail[a]);ctx.lineTo(r.x,r.tail[z]);ctx.stroke();
      });
    });
    bursts.forEach(drawBurst);
    /* dim the sky behind the text so the name stays easy to read */
    ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.8;
    ctx.drawImage(veil,quiet.x-quiet.w*.2,quiet.y-quiet.h*.2,quiet.w*1.4,quiet.h*1.4);
  }

  function frame(time){
    if(!running)return;
    /* under about 35 pictures a second, 12 times: this device is slow, so draw less */
    if(time-lastTime>28)slow++;else slow=Math.max(0,slow-.05);
    if(!light && slow>=12){light=true;resize()}
    debt+=Math.min(100,time-lastTime);lastTime=time;     /* a long pause never causes a jump */
    while(debt>=STEP){moveAll();debt-=STEP}
    if(!plan.length && !rockets.length && !bursts.length){stopShow();return}
    drawAll();
    frameId=requestAnimationFrame(frame);
  }

  /* run only while the tab is open and the hero is on screen; the show waits, it never skips */
  function playOrPause(){
    var should=!done && !reduce && !document.hidden && visible;
    if(should===running)return;
    running=should;
    if(running){lastTime=performance.now();frameId=requestAnimationFrame(frame)}
    else cancelAnimationFrame(frameId);
  }

  function stopShow(){
    done=true;running=false;cancelAnimationFrame(frameId);
    rockets=[];bursts=[];plan=[];
    canvas.width=canvas.height=1;                        /* empty, and gives the memory back */
  }

  /* reduced motion: one still picture instead of a show */
  function stillPicture(){
    bursts=[];
    [['peony',.2,.25,GOLD],['ring',.8,.25,MINT],['willow',.5,.17,ICE]].forEach(function(p){
      burst({type:p[0],x:p[1]*W,y:p[2]*skyH,color:p[3],size:.9});
      var b=bursts[bursts.length-1];
      var steps=Math.round(b.life*.38),all=bursts;bursts=[b];
      for(var i=0;i<steps;i++)moveAll();
      bursts=all;
    });
    drawAll();
  }

  function startShow(){
    done=false;step=0;debt=0;resize();
    if(reduce){stillPicture();return}
    makePlan();playOrPause();
  }

  /* ================= 6. page events ================= */
  function layoutChanged(){
    fitTimer();
    if(done)return;
    resize();
    if(reduce)stillPicture();else drawAll();
  }
  var resizeId=0;
  window.addEventListener('resize',function(){cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(layoutChanged)});
  document.addEventListener('visibilitychange',function(){playOrPause();if(!document.hidden){if(on('ny-wait'))tick();checkDay()}});
  if(window.IntersectionObserver)new IntersectionObserver(function(list){
    visible=list[list.length-1].isIntersecting;playOrPause();
  }).observe(canvas.parentNode.parentNode);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layoutChanged);  /* the pixel font changes the sizes */

  if(on('ny-go'))greet();
  else if(on('ny-wait')){tick();fitTimer()}
}
