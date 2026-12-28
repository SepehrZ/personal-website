/* A real person can undo the wipe. It costs some computing time, so tools cannot do it over and over for free. */
(function(){
  var b=document.getElementById('b'),s=document.getElementById('s'),e=new TextEncoder();
  var back=function(){['a','b','c','d'].forEach(function(k){document.cookie='v'+k+'=; path=/; max-age=0; SameSite=Lax; Secure'});location.replace('/')};
  b.addEventListener('click',function(){
    b.disabled=true;s.textContent='Working. This can take up to a minute.';
    crypto.subtle.importKey('raw',e.encode('back'),'PBKDF2',false,['deriveBits']).then(function(k){
      return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(String(Date.now())),iterations:60000000},k,256);
    }).then(back,function(){b.disabled=false;s.textContent='That did not work. Clear the cookies of this website instead.'});
  });
})();
