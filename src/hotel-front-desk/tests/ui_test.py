"""Clicks through every form in a real browser. Run: python3 -m http.server 8123, then python3 tests/ui_test.py"""
from playwright.sync_api import sync_playwright
import sys
URL='http://localhost:8123/hotel-front-desk/'; ok=bad=0
def t(name,cond,info=''):
    global ok,bad
    if cond: ok+=1
    else: bad+=1; print('FAIL',name,info)
def run(b,w,h,touch):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=touch); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)))
    go=lambda v:(g.click(f'nav a[href="#{v}"]'),g.wait_for_timeout(40))
    T=lambda s:g.inner_text(s)
    def save(): g.click('#f button[type=submit]'); g.wait_for_timeout(30)
    opened=lambda:g.evaluate("document.getElementById('dlg').open")
    def fill(**k):
        for a,v in k.items():
            if g.evaluate(f"document.getElementById('{a}').tagName")=='SELECT': g.select_option('#'+a,str(v))
            else: g.fill('#'+a,str(v))
    def rejects(name,frag,**k):
        fill(**k); save(); e=T('#err') if opened() else ''
        t(name,opened() and frag in e,repr(e))
    def delete(): g.click('#del'); g.click('#del'); g.wait_for_timeout(30)
    def close():
        if opened(): g.click('#cancel')
    g.goto(URL); g.wait_for_selector('#load',state='detached')
    # guests
    go('guests'); g.click('[data-new=guest]'); save(); t('empty guest',opened() and 'required' in T('#err'))
    rejects('spaces only','First name is required',FirstName='   ',LastName='B',Email='a@b.co')
    rejects('bad email','Email must',FirstName='Zoë',Email='nope')
    rejects('duplicate email any case','already uses',Email='MARIA.lopez@example.com')
    rejects('bad phone','10 digits',Email='zoe@b.co',Phone='123')
    fill(FirstName='<img src=x onerror=alert(1)>'[:25],LastName="O'Brien\"&",Phone='(604) 555 0199'); save()
    t('guest added',not opened() and "O'Brien\"&" in T('main') and '604-555-0199' in T('main')); t('no html injected',g.locator('main img').count()==0)
    g.fill('#gfind',"o'brien"); g.wait_for_timeout(260); t('guest search',g.locator('tbody tr').count()==1); t('search keeps focus',g.evaluate("document.activeElement.id")=='gfind')
    g.fill('#gfind','%'); g.wait_for_timeout(260); t('wildcard is plain text','No guests' in T('main'))
    g.fill('#gfind',''); g.wait_for_timeout(260); t('search cleared',g.locator('tbody tr').count()==7)
    g.click('text=James Chen'); t('guest stays listed',g.locator('.pays tbody tr').count()==2)
    delete(); t('guest delete blocked by FK',opened() and 'foreign key' in T('#err'))
    seen=[]
    for _ in range(7): g.click('[data-step="1"]'); seen.append(g.input_value('#Email'))
    t('next guest visits all and loops',len(set(seen))==7 and seen[-1]=='james.chen@example.com',seen)
    g.click('[data-step="-1"]'); g.click('[data-step="1"]'); t('previous then next',g.input_value('#Email')=='james.chen@example.com')
    fill(FirstName='Jim'); save(); t('guest edited','Jim Chen' in T('main'))
    g.click("text=O'Brien"); g.click('#del'); t('delete asks first',opened()); g.click('#del'); g.wait_for_timeout(30); t('guest deleted',"O'Brien" not in T('main'))
    # rooms and types
    go('rooms'); g.click('[data-new=room]'); save(); t('empty room','required' in T('#err'))
    rejects('duplicate room','already exists',RoomNumber='101',Floor='1')
    rejects('letters in room','whole number',RoomNumber='10a'); rejects('zero floor','whole number',RoomNumber='401',Floor='0'); rejects('decimal floor','whole number',Floor='1.')
    fill(Floor='4'); save(); t('room added',g.locator('[data-edit=room][data-id="401"]').count()==1)
    g.click('[data-edit=room][data-id="401"]'); delete(); t('room deleted',g.locator('[data-edit=room][data-id="401"]').count()==0)
    g.click('[data-edit=room][data-id="101"]'); delete(); t('room delete blocked','foreign key' in T('#err'))
    fill(RoomNumber='110'); save(); go('reservations'); t('renumber cascades','110 Standard' in T('main') and '101 ' not in T('main'))
    go('rooms'); g.click('[data-edit=room][data-id="110"]'); fill(RoomNumber='101'); save()
    g.click('[data-new=type]'); rejects('type needs price','required',TypeName='Loft'); rejects('negative price','positive',PricePerNight='-5'); rejects('3 decimals','2 decimals',PricePerNight='1.234'); rejects('zero price','more than 0',PricePerNight='0'); rejects('duplicate type','already exists',TypeName='suite',PricePerNight='10')
    fill(TypeName='Loft',PricePerNight='99.99'); save(); t('type added','$99.99' in T('main'))
    g.click('text=Loft'); delete(); t('type deleted','Loft' not in T('main')); g.click('[data-edit=type][data-id="3"]'); delete(); t('type delete blocked','foreign key' in T('#err')); close()
    # reservations
    go('reservations'); g.click('[data-new=reservation]'); save(); t('guest needed','Guest is required' in T('#err'))
    fill(GuestID='4',CheckIn='2026-12-24',CheckOut='2026-12-26'); fill(RoomNumber='302'); t('taken shown','taken' in T('#hint') and '(taken)' in T('#RoomNumber')); save(); t('double booking blocked','already booked' in T('#err'))
    fill(RoomNumber='301'); t('price and total',T('#price')=='$300.00' and T('#total')=='$600.00'); fill(CheckOut='2026-12-24'); save(); t('same-day blocked','after check-in' in T('#err'))
    fill(CheckIn='2026-12-28'); t('check-out follows check-in',g.input_value('#CheckOut')=='2026-12-29')
    g.click('#clear'); t('clear form',g.input_value('#GuestID')=='' and g.input_value('#CheckIn')=='2026-12-20')
    fill(GuestID='4',CheckIn='2026-12-27',CheckOut='2026-12-29',RoomNumber='302'); save(); t('back-to-back allowed',not opened() and '#9' in T('main'),T('#err') if opened() else '')
    g.click('[data-edit=reservation][data-id="9"]'); rejects('edit into clash','already booked',CheckIn='2026-12-26')
    fill(CheckIn='2026-12-27',CheckOut='2026-12-30'); save(); t('extend own stay',not opened() and '$900.00' in T('main'))
    g.click('[data-edit=reservation][data-id="9"]'); fill(Amount='1000'); g.click('#pf button'); t('overpay blocked','more than' in T('#perr'))
    fill(Amount='abc'); g.click('#pf button'); t('letters in amount','positive' in T('#perr'))
    fill(Amount='300.50'); g.click('#pf button'); t('part payment','$599.50 owing' in T('#pays')); g.click('#pf button'); t('paid off exactly',g.locator('#pf').count()==0 and 'Paid' in T('#pays'))
    delete(); t('delete with payments blocked','foreign key' in T('#err')); rejects('shorten below paid','already paid',CheckOut='2026-12-28')
    for _ in range(2): g.locator('[data-pay]').first.click(); g.locator('[data-pay]').first.click()
    t('payments removed',g.locator('[data-pay]').count()==0); delete(); t('reservation deleted',not opened() and '#9' not in T('main'))
    n=lambda:g.locator('tbody tr').count()
    g.fill('#guest','lopez'); g.wait_for_timeout(260); t('find by guest',n()==2); g.click('[data-clear]'); g.fill('#room','201'); g.wait_for_timeout(260); t('find by room',n()==2); g.click('[data-clear]'); g.fill('#id','5'); g.wait_for_timeout(260); t('find by id',n()==1); g.fill('#id','x'); g.wait_for_timeout(260); t('find nothing','No reservations' in T('main')); g.click('[data-clear]')
    g.fill('#from','2026-12-20'); g.dispatch_event('#from','change'); t('find from date',n()==2,n()); g.click('[data-clear]'); t('clear search',n()==8)
    # desk
    go('desk'); t('desk bars',g.locator('.bar').count()==3)
    def fits():  # every stay must cover exactly its own nights, box edge to box edge, with its name readable
        return g.evaluate('''()=>{const h=[...document.querySelectorAll('.days span')].map(e=>e.getBoundingClientRect()),out=[];
          for(const b of document.querySelectorAll('.bar')){const m=b.title.match(/, (\\S+ \\S+ \\S+) to (.+)$/),n=Math.round((Date.parse(m[2]+' UTC')-Date.parse(m[1]+' UTC'))/864e5),r=b.getBoundingClientRect(),
            L=h.findIndex(x=>Math.abs(x.left-r.left)<4),R=h.findIndex(x=>Math.abs(x.right-r.right)<4),cut=/ c[lr]/.test(b.className);
            if(L<0||R<0||(!cut&&R-L+1!==n))out.push([b.title,L,R,n])}return out}''')
    t('stays fill their boxes, 2 weeks',fits()==[],fits())
    t('check-out day is free',g.locator('button.cell[data-room="201"][data-date="2026-12-22"]').count()==1 and g.locator('button.cell[data-room="201"][data-date="2026-12-21"]').count()==0)
    g.click('[data-view=month]'); t('stays fill their boxes, month',fits()==[],fits()); g.click('[data-view=week]')
    g.click('[data-move="-7"]'); g.click('[data-move="-7"]'); t('earlier weeks',g.locator('.bar').count()>=5); g.click('[data-move="0"]')
    g.locator('.cell[data-room="103"][data-date="2026-12-22"]').click(); t('tap a day',g.input_value('#RoomNumber')=='103' and g.input_value('#CheckIn')=='2026-12-22'); fill(GuestID='6'); save(); t('booked from board',g.locator('.bar').count()==4)
    g.fill('#today','2026-12-01'); g.dispatch_event('#today','change'); t('desk date','December 1' in T('main')); 
    # month view against Python's own calendar
    import calendar
    g.fill('#today','2026-12-20'); g.dispatch_event('#today','change'); g.click('[data-view=month]')
    wrong=[]; y,m=2026,12
    for _ in range(40):
        first,dn=calendar.monthrange(y,m); hd=g.locator('.days span'); 
        if hd.count()!=dn or f'{calendar.month_name[m]} {y}' not in T('.pager h2') or f'{dn} days' not in T('.pager h2') or hd.first.inner_text()[0]!='MTWTFSS'[first]: wrong.append((y,m))
        g.click('[data-move="7"]'); y,m=(y+1,1) if m==12 else (y,m+1)
    t('40 months match a real calendar',not wrong,wrong)
    g.click('[data-move="0"]'); t('back to today',"December 2026" in T('.pager h2')); t('month shows all bookings',g.locator('.bar').count()==9,g.locator('.bar').count())
    r=g.evaluate("[...document.querySelectorAll('.br')].map(b=>[b.querySelector('.cell').dataset.room,[...b.querySelectorAll('.bar')].map(x=>[(x.offsetLeft-2)/b.querySelector('.track').offsetWidth*31,(x.offsetWidth+4)/b.querySelector('.track').offsetWidth*31])])")
    t('one-night stay shows initials in month view',g.locator('.bar.one').count()>=1 and all(len(x)==2 for x in g.locator('.bar.one').all_inner_texts()))
    t('bars sit on the right days',any(room=='301' and abs(x[0][0]-14)<.1 and abs(x[0][1]-5)<.1 for room,x in r if x),r)
    g.click('[data-view=week]'); t('two weeks',g.locator('.days span').count()==14)
    # reports
    go('reports'); txt=T('main'); t('revenue report','$1,500.00' in txt and '$1,260.00' in txt and '$840.00' in txt)
    g.fill('#ra','2026-12-20'); g.dispatch_event('#ra','change'); t('reversed dates','after the second' in T('main'))
    g.select_option('#last','Khan'); t('stay history','Aisha Khan' in T('main'))
    # save, SQL log, reset
    g.reload(); g.wait_for_selector('#load',state='detached'); go('reservations'); t('survives reload','#10' in T('main')); g.click('#log summary'); t('sql log','FROM RESERVATION' in T('#logs')); g.click('#log summary')
    go('database'); t('er diagram loads',g.evaluate("document.querySelector('.er img').naturalWidth")>1000); g.click('#reset'); g.click('#reset'); go('reservations'); t('reset',n()==8 and 'James' in T('main'))
    g.evaluate("localStorage.setItem('hotelFrontDesk1','{\"GUEST\":5')"); g.reload(); g.wait_for_selector('#load',state='detached'); t('damaged save recovers',n()==8)
    for v in ['desk','reservations','guests','rooms','reports','database']:
        go(v); t(f'no sideways scroll {v} {w}',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    small=g.evaluate("[...document.querySelectorAll('nav a,.btn')].filter(e=>e.offsetHeight<44).length"); t('tap targets',small==0,small)
    t('no script errors',not errs,errs); c.close()
with sync_playwright() as p:
    b=p.chromium.launch(); run(b,1280,900,False); run(b,360,740,True)
print(f'{ok} passed, {bad} failed'); sys.exit(bad>0)
