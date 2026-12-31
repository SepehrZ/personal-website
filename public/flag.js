/* Self-destruct: if this browser opened two different kinds of bait, everything personal is taken off the page */
(function(){
  var hit=function(){return new Set(document.cookie.match(/\bv[abcd]=1/g)).size>1};
  var wipe=function(){
    try{if(!hit())return false}catch(e){return false}
    document.title='';
    if(document.body)document.body.textContent='';
    document.documentElement.hidden=true;
    try{localStorage.clear();sessionStorage.clear()}catch(e){}
    location.replace('/gone/');
    return true;
  };
  window.wiped=wipe;
  if(wipe())return;
  window.addEventListener('focus',wipe);
  window.addEventListener('pageshow',wipe);
  document.addEventListener('visibilitychange',wipe);
  setInterval(wipe,1500);
})();
document.documentElement.classList.add('js');
/* Seasonal layers. This runs before the page is drawn, so nothing flashes.
   Dec 15-31: Christmas. Dec 29-31: Christmas + countdown. Jan 1: fireworks and greeting.
   It always uses the visitor's own clock.
   To test a look on a computer, hold Ctrl + Alt and press:
     1 Christmas        2 New Year countdown (60 seconds)     3 New Year party
     4 Lunar countdown  5 Lunar party  6 lantern night        - only the goats
     7 St. Patrick's    8 Nowruz countdown  9 Nowruz party    = only the cat and the table
     V Valentine's Day  E Easter           A April Fools      S Sizdah Bedar
     G Earth Day        M or O Mother's Day   F Father's Day     C Canada Day
     T Thanksgiving     H Halloween        Y Yalda Night
     0 back to normal   (O is there because the NVIDIA overlay takes Ctrl + Alt + M)
   The look shows once. Reload the page (or press 0) to go back to the real date. */
(function(){
  var root=document.documentElement;

  /* the exact moment spring starts (UTC), which is when the Persian New Year begins */
  var SPRING={2027:'20T20:24:32',2028:'20T02:16:57',2029:'20T08:01:51',2030:'20T13:51:46',2031:'20T19:40:51',
              2032:'20T01:21:32',2033:'20T07:22:27',2034:'20T13:17:09',2035:'20T19:02:23',2036:'20T01:02:38'};
  function springOf(year){return SPRING[year]?new Date(year+'-03-'+SPRING[year]+'Z'):null}

  /* Sizdah Bedar, the 13th day of the Persian year. In Iran the year starts the next day if spring comes after noon there (UTC+3:30) */
  function sizdahOf(year){
    var spring=springOf(year);if(!spring)return null;
    var iran=new Date(spring.getTime()+3.5*3600000);
    return new Date(year,2,iran.getUTCDate()+(iran.getUTCHours()>=12?1:0)+12);
  }
  /* Yalda, the longest night: the last day of autumn in the Persian calendar. It is Dec 20 or 21, always 263 days after Sizdah Bedar */
  function yaldaOf(year){
    var sizdah=sizdahOf(year);
    return sizdah?new Date(year,sizdah.getMonth(),sizdah.getDate()+263):new Date(year,11,21);
  }
  /* Easter Sunday (the usual formula for the Gregorian calendar) */
  function easterOf(year){
    var a=year%19,b=Math.floor(year/100),c=year%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,
        l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
    return new Date(year,Math.floor(n/31)-1,n%31+1);
  }

  /* which classes belong to a date */
  function look(date){
    var month=date.getMonth(),day=date.getDate();        /* months start at 0: 0 = Jan, 11 = Dec */
    /* Lunar New Year 2027, Year of the Goat: Feb 6. Only this year, because 2028 has another animal and date */
    if(date.getFullYear()===2027){
      if(month===1&&day>=3&&day<=5)return 'lunar ny-wait';                   /* goats + countdown, the last 3 days */
      if(month===1&&day===6)return 'lunar ny-go';                            /* fireworks, a few lanterns, greeting */
      if(month===1&&day>=7&&day<=13)return 'lunar';                          /* just the goats, the week after */
      if(month===1&&day===20)return 'lunar lanterns';                        /* Lantern Festival: many lanterns */
    }
    if(month===1&&day>=12&&day<=14)return 'valentine';                       /* Valentine's Day, every year (in 2027 the goats stay until Feb 13) */
    if(month===2&&day>=15&&day<=17)return 'pats';                             /* St. Patrick's Day, every year */
    var spring=month===2&&day>=18&&springOf(date.getFullYear());
    if(spring){
      if(date<spring)return 'nowruz ny-wait';                                /* from Mar 18: cat + countdown */
      if(date<new Date(date.getFullYear(),2,spring.getDate()+2))return 'nowruz ny-go';   /* the party, until the end of the next day */
      if(day<=26)return 'nowruz';                                            /* just the cat and the table */
    }
    /* April Fools' Day stops at noon if Sizdah Bedar or Easter is on the same day (for example in 2028 and 2029) */
    var today=new Date(date.getFullYear(),month,day),sizdah=sizdahOf(date.getFullYear()),easter=easterOf(date.getFullYear()),
        isSizdah=!!sizdah&&today.getTime()===sizdah.getTime(),toEaster=Math.round((easter-today)/86400000),isEaster=toEaster>=0&&toEaster<=2;
    if(month===3&&day===1&&(date.getHours()<12||!isSizdah&&!isEaster))return 'fools kit';
    if(isSizdah)return 'sizdah kit';
    if(isEaster)return 'easter';                                             /* Good Friday to Easter Sunday (in 2027 the Nowruz cat stays until Mar 26) */
    if(month===3&&day>=20&&day<=22)return 'earth kit';                       /* Earth Day, every year: Apr 20 to 22 */
    var sunday=day+(7-date.getDay())%7;                                      /* the date of the next Sunday (or today) */
    if(month===4&&sunday>=8&&sunday<=14&&sunday-day<=2)return 'mothers kit'; /* Mother's Day: the second Sunday of May, and the two days before it */
    if(month===5&&sunday>=15&&sunday<=21&&sunday-day<=2)return 'fathers kit'; /* Father's Day: the third Sunday of June, and the two days before it */
    if(month===5&&day>=29||month===6&&day===1)return 'canada kit';            /* Canada Day, every year: Jun 29 to Jul 1. "kit" is the shared style of the newer scenes */
    var monday=day+(8-date.getDay())%7;                                      /* the date of the next Monday (or today) */
    if(month===9&&monday>=8&&monday<=14&&monday-day<=2)return 'thanksgiving kit'; /* Thanksgiving in Canada: the second Monday of October, and the two days before it */
    if(month===9&&day>=29)return 'halloween kit';                            /* Halloween, every year: Oct 29 to 31 */
    if(month===11){
      var yalda=yaldaOf(date.getFullYear()).getDate(),early=date.getHours()<6;
      if(day===yalda&&!early||day===yalda+1&&early)return 'yalda kit';         /* Yalda Night takes over from Christmas, from 6 in the morning until 6 the next morning */
    }
    if(month===0&&day===1)return 'ny-go';
    if(month===11&&day>=29)return 'xmas ny-wait';
    if(month===11&&day>=15)return 'xmas';
    return '';
  }

  /* test looks: key, classes. "60" means a 60 second countdown */
  var TESTS={Digit1:'xmas',Digit2:'xmas ny-wait 60',Digit3:'ny-go',
             Digit4:'lunar ny-wait 60',Digit5:'lunar ny-go',Digit6:'lunar lanterns',Minus:'lunar',
             Digit7:'pats',
             KeyV:'valentine',KeyE:'easter',KeyA:'fools kit',KeyS:'sizdah kit',KeyG:'earth kit',KeyM:'mothers kit',KeyO:'mothers kit',KeyF:'fathers kit',KeyC:'canada kit',
             KeyT:'thanksgiving kit',KeyH:'halloween kit',KeyY:'yalda kit',
             Digit8:'nowruz ny-wait 60',Digit9:'nowruz ny-go',Equal:'nowruz',
             Digit0:''};
  var test='';
  try{test=TESTS[sessionStorage.getItem('test-look')]||'';sessionStorage.removeItem('test-look')}catch(e){}   /* shown once: the next reload is back to the real date */
  var demo=/ 60$/.test(test),preview=test.replace(' 60','');
  document.addEventListener('keydown',function(e){
    if(!e.ctrlKey||!e.altKey||e.shiftKey||e.metaKey||e.repeat||!TESTS.hasOwnProperty(e.code))return;
    e.preventDefault();
    try{if(TESTS[e.code])sessionStorage.setItem('test-look',e.code);else sessionStorage.removeItem('test-look')}catch(x){return}
    history.replaceState(null,'',location.pathname);     /* start at the top of the page */
    window.scrollTo(0,0);
    location.reload();
  });

  var now=preview||look(new Date());
  if(now)now.split(' ').forEach(function(name){root.classList.add(name)});

  /* newyear.js needs these two */
  window.season={look:look,preview:preview,demo:demo};
  if(root.classList.contains('valentine'))window.__hatTune={dx:37,dy:-50.5,s:92,r:0};   /* where the chick stands on the S */
  if(root.classList.contains('easter')||root.classList.contains('kit'))window.__hatTune={dx:37,dy:-50.5,s:92,r:0};   /* where the thing on the S stands (egg, duck, teapot, hat, pancakes, pie, bat, pomegranate) */
  if(root.classList.contains('pats'))window.__hatTune={dx:37,dy:-50.5,s:92,r:0};   /* where the green hat stands on the S */
  if(root.classList.contains('nowruz')){
    var y=new Date().getFullYear();
    if(preview&&springOf(y)<new Date()&&springOf(y+1))y++;                   /* previews show the next one */
    window.season.moon={cls:'nowruz',name:'Nowruz',year:String(y-621),at:springOf(y)||new Date(y,2,20),
      colors:[[255,130,175],[90,214,208],[255,240,245]],                     /* pink, turquoise, white */
      words:['Nowruz Mobarak','Welcome, spring','Thanks for stopping by']};
    window.__hatTune={dx:36,dy:-50.5,s:92,r:0};                              /* where the bird stands on the S */
  }
  if(root.classList.contains('lunar')){
    /* midnight at the start of Feb 6, on the visitor's own clock */
    window.season.moon={cls:'lunar',name:'Lunar New Year',at:new Date(2027,1,6),colors:[[255,78,66],[255,158,72],[255,226,150]],   /* red, orange, pale gold */
      words:['Year of the Goat','Wishing you luck and good health','Thanks for stopping by']};
    /* where the baby goat stands on the S (placeHat.ts places it, like the Santa hat) */
    window.__hatTune={dx:40.7,dy:-50.5,s:92,r:0};
  }
})();
