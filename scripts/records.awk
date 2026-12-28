# Makes the bait records (240 small pages) when the site is built. Nothing in them is real.
# Plain awk with its own number maker, so every computer makes the same pages.
function rnd(n){S=(S*7141+54773)%259200;return int(S*n/259200)}
function pick(a,n){return a[rnd(n)+1]}
function code(k,i,o){o="";for(i=0;i<k;i++)o=o substr("abcdefghjkmnpqrstuvwxyz23456789",rnd(31)+1,1);return o}
function pad(i){return sprintf("%03d",i)}
BEGIN{
 S=48611;N=240
 a=split("Okafor|Lindqvist|Marchetti|Yildiz|Brandvold|Castellan|Dvorska|Etxeberri|Falkenrath|Gorska|Halloran|Ishimori",who,"|")
 b=split("login service|backup store|mail relay|key store|print queue|report builder|build machine|time sheet tool|door system|stock list|test database|file share",sys,"|")
 c=split("north room|south room|cold room|lower store|upper store|bay 4|bay 9|old annex",room,"|")
 d=split("open|closed|waiting|handed over|on hold",st,"|")
 e=split("The old key was still accepted after the change, so the change was done again by hand.|Two copies did not match. The newer one was kept and the older one was moved to the archive.|Access was cut for one hour while the list of names was checked.|The nightly job stopped halfway. It was started again and finished before morning.|A second person has to sign before this can be closed.|The label on the box did not match the list, and the list was right.|Nobody could say who asked for this account, so it was locked and left in place.|The restore test worked, but it took three times longer than planned.|The spare password was moved to the archive. See the linked records for the order.|The log was full, so the first two days are missing.|The same fault was seen before. The earlier record has the full story.|The change was rolled back once and then went in without trouble.",line,"|")
 for(i=1;i<=N;i++){
  f=out "/" pad(i) ".html";w=pick(who,a);s=pick(sys,b);r=pick(room,c);t=pick(st,d);w2=pick(who,a)
  day=sprintf("2026-%02d-%02d",rnd(9)+1,rnd(28)+1);n=rnd(80)+11;seal=code(16)
  x=rnd(e)+1;y=(x+rnd(e-1))%e+1
  printf "<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex, nofollow, noarchive\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Record %s</title><link rel=\"icon\" href=\"/img/icon.svg\"><link rel=\"stylesheet\" href=\"/fonts/fonts.css\"><link rel=\"stylesheet\" href=\"/vault/vault.css\"></head><body><main>\n",pad(i) > f
  printf "<h1>Record %s</h1>\n<p>%s checked the %s in the %s on %s and counted %d items. State: %s.</p>\n<p>%s %s</p>\n<p>Second reader: %s. Seal: <code>%s</code></p>\n<p>Linked records:",pad(i),w,s,r,day,n,t,line[x],line[y],w2,seal > f
  for(j=0;j<6;j++){k=rnd(N)+1;printf " <a href=\"/vault/records/%s.html\" rel=\"nofollow\">%s</a>",pad(k),pad(k) > f}
  k=i%N+1;printf " <a href=\"/vault/records/%s.html\" rel=\"nofollow\">next</a></p>\n<p class=\"note\">Private area. You do not have permission to test, scan or attack this website.</p></main></body></html>\n",pad(k) > f
  close(f)
 }
}
