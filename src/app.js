(function(){
  var _yr=document.getElementById("yr");if(_yr)_yr.textContent=new Date().getFullYear();
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(id){return document.getElementById(id)};

  function put(el,s){el.textContent=s}

  /* ---------- typing engine ---------- */
  /* types `text` into `el` one letter at a time; a newer call on the same element cancels the older one */
  function typeText(el,text,done,speed,cur){
    var tk=el._tk=(el._tk||0)+1,i=0;
    if(reduce){put(el,text);if(cur)cur.hidden=true;if(done)done();return}
    put(el,'');if(cur)cur.hidden=false;
    (function step(){
      if(el._tk!==tk)return;
      if(i<text.length){put(el,text.slice(0,++i));setTimeout(step,(speed||60)+Math.random()*45)}
      else if(done)done();
    })();
  }
  function eraseText(el,done,cur){
    var tk=el._tk=(el._tk||0)+1;
    (function step(){
      if(el._tk!==tk)return;
      var t=el.textContent;
      if(t.length){el.textContent=t.slice(0,-1);setTimeout(step,22)}
      else if(done)done();
    })();
  }

  /* ---------- hero: "> hi, i'm" -> SEPEHR -> rotating role line ---------- */
  var hi=$('hi'),name=$('name'),role=$('role'),cH=$('curHi'),cN=$('curName'),cR=$('curRole');
  var FULL='Sepehr\nSheikhani';              /* change to 'Sepehr' to go back to the short name */
  var heroOff=false,phrases=['Computer Information Systems student','learning Java, Python, C++ and C#'],pi=0,heroRun=0;
  function roleLoop(my){
    if(reduce||my!==heroRun)return;
    if(heroOff||document.hidden){setTimeout(function(){roleLoop(my)},500);return}
    var p=phrases[pi%phrases.length];pi++;
    typeText(role,p,function(){
      setTimeout(function(){
        if(my!==heroRun)return;
        eraseText(role,function(){setTimeout(function(){roleLoop(my)},250)});
      },pi===1?2600:1900);
    },45,cR);
    cR.hidden=false;
  }
  function playHero(){
    var my=++heroRun;
    if(reduce){hi.textContent="hi, i'm";put(name,FULL);role.textContent=phrases[0];return}
    hi.textContent='';put(name,'');role.textContent='';cH.hidden=false;cN.hidden=true;cR.hidden=true;
    typeText(hi,"hi, i'm",function(){
      cH.hidden=true;
      typeText(name,FULL,function(){
        setTimeout(function(){cN.hidden=true;pi=0;roleLoop(my)},500);
      },115,cN);
    },70,cH);
  }
  name.addEventListener('click',playHero);
  playHero();

  /* ---------- section titles type in when first seen; click or arrive to type again ---------- */
  var titles=[].slice.call(document.querySelectorAll('.sec-title'));
  function typeTitle(h){
    var ty=h.querySelector('.ty'),cur=h.querySelector('.cur');
    var full=h._full;
    typeText(ty,full,function(){setTimeout(function(){cur.hidden=true},700)},85,cur);
  }
  titles.forEach(function(h){
    h.addEventListener('click',function(){typeTitle(h)});
    h._full=h.querySelector('.ty').textContent;
    h.setAttribute('aria-label',h._full);   /* screen readers get the whole title, not the half-typed one */
  });

  /* ---------- reveal on scroll (titles start typing as they appear) ---------- */
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting)return;
        en.target.classList.add('in');io.unobserve(en.target);
        if(en.target.classList.contains('sec-title'))typeTitle(en.target);
      });
    },{threshold:0,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){io.observe(el)});
    var hero=document.querySelector('.hero');
    new IntersectionObserver(function(en){heroOff=!en[0].isIntersecting;document.documentElement.classList.toggle('hoff',heroOff)}).observe(hero);
  }else{els.forEach(function(el){el.classList.add('in')})}

  /* ---------- phone menu ---------- */
  var btn=$('menuBtn'),menu=$('menu'),mtxt=$('menuTxt');
  function setOpen(open){
    menu.classList.toggle('open',open);btn.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
    mtxt.textContent=open?'Close':'Menu';
  }
  btn.addEventListener('click',function(e){e.stopPropagation();setOpen(!menu.classList.contains('open'))});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false)});
  document.addEventListener('click',function(e){if(!menu.contains(e.target))setOpen(false)});
  /* tabbing past the last link closes the menu */
  menu.addEventListener('focusout',function(e){if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==btn)setOpen(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setOpen(false);btn.focus()}});

  /* ---------- email picker ---------- */
  /* the address is put together only when someone opens the email menu, so simple spam bots that only read the page do not find it */
  var mail='',eb=$('emailBtn'),mp=$('mailPick'),mc=$('mailCopy'),mt=null;
  function mailOn(){
    if(mail||!mp||(window.wiped&&window.wiped()))return;
    mail=['sepehr','sheikhani2002'].join('.')+String.fromCharCode(64)+['gmail','com'].join('.');
    [].forEach.call(mp.querySelectorAll('a[data-to]'),function(a){a.href=a.getAttribute('data-to')+encodeURIComponent(mail)});
  }
  function mcReset(){clearTimeout(mt);if(mc){mc.textContent='Copy address';mc.classList.remove('raw','on');mc.style.minWidth='';mc.style.minWidth=mc.offsetWidth+'px'}}
  function mcShow(txt,raw){mc.textContent=txt;mc.classList.toggle('raw',!!raw);mc.classList.add('on');clearTimeout(mt);mt=setTimeout(mcReset,2200)}
  if(eb){
    /* it opens a list, so it acts as a button: Enter and Space both work */
    eb.setAttribute('role','button');eb.setAttribute('aria-controls','mailPick');eb.setAttribute('aria-expanded','false');
    eb.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();if(!e.repeat)eb.click()}});
  }
  if(eb)eb.addEventListener('click',function(e){e.preventDefault();mailOn();var show=mp.classList.toggle('show');eb.classList.toggle('on',show);eb.setAttribute('aria-expanded',show?'true':'false');mcReset();if(window.__m)window.__m()});
  if(mc)mc.addEventListener('click',function(){
    var ok=function(){mcShow('Copied!')},no=function(){mcShow(mail,true)};
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(mail).then(ok,no);
      else no();
    }catch(x){no()}
  });

  /* ---------- buttons: glide to the section, then its title types again on arrival ---------- */
  var pend=0,clr=null,locked=null;
  function arrive(el){
    clearTimeout(clr);
    [].forEach.call(document.querySelectorAll('.block.arrive'),function(x){x.classList.remove('arrive')});
    if(el.id==='top'){playHero();return}
    void document.body.offsetWidth;
    var h=el.querySelector('.sec-title');
    if(h){h.classList.add('in');typeTitle(h)}
    if(!reduce){el.classList.add('arrive');clr=setTimeout(function(){el.classList.remove('arrive')},1400)}
  }
  ['wheel','touchstart','keydown'].forEach(function(t){window.addEventListener(t,function(){pend++;locked=null},{passive:true})});
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.nav a,.menu a,.brand,.say,.cta');
    if(!a)return;
    var id=(a.getAttribute('href')||'').slice(1),el=id&&$(id);
    if(!el)return;
    e.preventDefault();
    var my=++pend;locked=null;
    /* saved before the page moves, so Back returns to where the visitor was */
    if(location.hash!=='#'+id)try{history.pushState(null,'','#'+id)}catch(x){}
    var hh=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hh'))||60;
    var max=document.documentElement.scrollHeight-window.innerHeight;
    var to=id==='top'?0:Math.min(max,Math.max(0,el.getBoundingClientRect().top+window.pageYOffset-hh));
    var from=window.pageYOffset,dist=Math.abs(to-from);
    var dur=reduce?0:Math.min(750,Math.max(380,dist*.35));
    var t0=performance.now(),fired=false;
    function frame(now){
      if(my!==pend)return;
      var p=dur?Math.min(1,(now-t0)/dur):1,k=1-Math.pow(1-p,3);
      window.scrollTo(0,from+(to-from)*k);
      if(!fired&&p>=.45){fired=true;arrive(el)}
      if(p<1)requestAnimationFrame(frame);else{
        locked=(id==='top')?null:id;onScroll();
        /* the Tab key goes on from the section, not from the menu */
        el.tabIndex=-1;el.focus({preventScroll:true});
        el.addEventListener('blur',function(){el.removeAttribute('tabindex')},{once:true});
      }
    }
    requestAnimationFrame(frame);
  });

  window.addEventListener('popstate',function(){pend++;locked=null});

  /* ---------- which top link is lit: section positions measured once, scrolling only reads a number ---------- */
  var spy=[].slice.call(document.querySelectorAll('.nav a,.menu a')),shown=null;
  var ids=['about','projects','skills','education','contact'],tops=[],docH=0;
  function measure(){
    var y=window.pageYOffset;
    tops=ids.map(function(id){var el=$(id);return el?el.getBoundingClientRect().top+y:1e9});
    docH=document.documentElement.scrollHeight;
  }
  function onScroll(){
    var y=window.pageYOffset,vh=window.innerHeight,cur='top',line=y+vh*.5;
    for(var k=0;k<ids.length;k++)if(tops[k]<=line)cur=ids[k];
    if(y+vh>=docH-4&&tops[4]<y+vh*.75)cur='contact';
    if(locked)cur=locked;
    if(cur===shown)return;
    shown=cur;
    spy.forEach(function(a){var on=a.getAttribute('href')==='#'+cur;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  }
  var rz=0,tick=false;
  window.addEventListener('resize',function(){cancelAnimationFrame(rz);rz=requestAnimationFrame(function(){measure();onScroll()})});
  window.addEventListener('load',function(){measure();onScroll()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();onScroll()});
  window.addEventListener('scroll',function(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){tick=false;onScroll()});
  },{passive:true});
  window.__m=function(){measure();onScroll()};
  measure();onScroll();

  /* ---------- xmas: santa hats sit on the first letter of the name and of the logo ---------- */
  (function(){
    if(!/\b(xmas|lunar|pats|nowruz)\b/.test(document.documentElement.className))return;
    var cache={};
    /* draw the letter on a canvas and scan its pixels: gives the real ink box whatever the font */
    function ink(ch,font,fs){
      var key=font+'|'+ch;if(cache[key])return cache[key];
      var w=Math.ceil(fs*1.8),h=Math.ceil(fs*1.8),c=document.createElement('canvas');c.width=w;c.height=h;
      var g=c.getContext('2d');g.font=font;g.textBaseline='alphabetic';g.fillStyle='#000';
      var bx=Math.round(fs*.4),by=Math.round(fs*1.3);g.fillText(ch,bx,by);
      var d=g.getImageData(0,0,w,h).data,x0=w,x1=-1,y0=h,y1=-1,x,y;
      for(y=0;y<h;y++)for(x=0;x<w;x++)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(x1<0)return null;
      var r={l:x0-bx,w:x1-x0+1,t:by-y0,h:y1-y0+1};
      if(document.fonts&&document.fonts.check(font))cache[key]=r;   /* only remember it once the real font is in */
      return r;
    }
    function setup(hat,host,marker){
      if(!hat||!host||!marker)return function(){};
      function place(){
        var tn=null,n;for(n=host.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.length){tn=n;break}
        if(!tn){hat.classList.remove('on');return}
        var rg=document.createRange();rg.setStart(tn,0);rg.setEnd(tn,1);
        var r=rg.getBoundingClientRect();
        if(!r.width){hat.classList.remove('on');return}
        var p=hat.parentNode.getBoundingClientRect(),cs=getComputedStyle(host),fs=parseFloat(cs.fontSize);
        var font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
        var ch=tn.data.charAt(0);if(cs.textTransform==='uppercase')ch=ch.toUpperCase();
        var k=ink(ch,font,fs)||{l:0,w:fs*.5,t:fs*.75,h:fs*.75};
        var base=marker.getBoundingClientRect().bottom,inkL=r.left+k.l,inkT=base-k.t;
        var T=window.__hatTune||{dx:12,dy:-17,s:94,r:-25};
        var hw=Math.max(k.h*.74*T.s/100,12),hh=hw*12/20;   /* sized from the letter's height (Workbench's S is tall and narrow) */
        hat.style.width=hw+'px';
        hat.style.left=(inkL-k.h*.46+k.h*T.dx/100-p.left)+'px';   /* pom sticks out to the left of the S */
        hat.style.top=(inkT-k.h*.12+k.h*T.dy/100-p.top)+'px';     /* sits above the top edge of the S */
        hat.style.transform='rotate('+T.r+'deg)';
        hat.classList.add('on');
      }
      new MutationObserver(place).observe(host,{childList:true,characterData:true,subtree:true});
      /* the heading box changes size when the green typing block appears/disappears: re-place the hat then */
      if(window.ResizeObserver)new ResizeObserver(place).observe(hat.parentNode);
      place();return place;
    }
    var h1=document.querySelector('h1.big'),br=document.querySelector('.brand');
    var p1=setup(h1&&h1.querySelector('.hat'),document.getElementById('name'),h1&&h1.querySelector('.bl'));
    var p2=setup(br&&br.querySelector('.hat'),br,br&&br.querySelector('.bl'));
    function all(){p1();p2()}
    window.__hatPlace=all;
    window.addEventListener('resize',all);
    window.addEventListener('load',all);
    if(document.fonts){document.fonts.ready.then(all);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',all)}
  })();

  /* ---------- xmas: click Santa (Ho ho ho / Happy holidays / gone, then again) and the presents ---------- */
  (function(){
    var ss=document.querySelector('.ss'),sg=document.querySelector('.sg');
    if(!ss||!sg)return;
    if(!document.documentElement.classList.contains('xmas'))return;
    var sn=0,gn=0,st=null,gt=null;
    function safe(){                                    /* Santa fully on screen, bubble centred over him with room on both sides */
      var sl=document.querySelector('.sleigh');if(!sl)return false;
      var sr=sl.getBoundingClientRect(),vw=document.documentElement.clientWidth,w=ss.offsetWidth||170,cx=sr.left+sr.width*.21;
      return cx>=w/2+8&&cx<=vw-w/2-8;
    }
    var wt=null;
    function watch(){clearInterval(wt);wt=setInterval(function(){if(!ss.classList.contains('on')||!safe()){if(ss.classList.contains('on'))ss.classList.remove('on');clearInterval(wt)}},100)}
    function keep(){                                   /* keep the bubble inside the screen (phones) */
      var sl=document.querySelector('.sleigh'),bob=ss.offsetParent;if(!sl||!bob)return;
      var sr=sl.getBoundingClientRect(),br=bob.getBoundingClientRect(),w=ss.offsetWidth,vw=document.documentElement.clientWidth;
      var cx=Math.min(Math.max(sr.left+sr.width*.21,w/2+8),vw-w/2-8);
      ss.style.left=(cx-br.left)+'px';
      var tx=sr.left+sr.width*.21-(cx-w/2);                /* where Santa is inside the bubble, so the tail points at him */
      ss.style.setProperty('--tx',Math.min(Math.max(tx,12),w-12)+'px');
    }
    var santa=['Ho ho ho!','Happy holidays!','Merry Christmas!','Jingle bells!','Have you been good?','Delivering presents!','Hello from the North Pole!','Stay warm!','Nice hat!','Check your stocking!'],gifts=['Not today!',"Don't be naughty!",'No peeking!'];
    document.addEventListener('click',function(e){
      var t=e.target;if(!t||!t.closest)return;
      if(t.closest('.sleigh')){
        clearTimeout(st);
        if(!safe()){ss.classList.remove('on');return}                 /* near the edge / just spawned: stay quiet */
        var m=santa[sn%santa.length];sn++;
        ss.textContent=m;keep();if(!safe()){ss.classList.remove('on');return}   /* a click only changes what he says; it goes away by itself */
        ss.classList.add('on');watch();st=setTimeout(function(){ss.classList.remove('on')},3800);
      }else if(t.closest('.gift')){
        clearTimeout(gt);
        sg.textContent=gifts[gn%gifts.length];gn++;sg.classList.add('on');
        gt=setTimeout(function(){sg.classList.remove('on')},2600);
      }
    });
  })();
})();
