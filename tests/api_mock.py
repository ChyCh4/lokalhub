from playwright.sync_api import sync_playwright,expect
import json
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 p.set_default_timeout(5000)
 posted=[]
 def handle(route):
  req=route.request
  if req.method=='POST':
   posted.append(req.post_data_json)
   return route.fulfill(status=409,json={'detail':'Konflikt testowy'})
  if req.url.endswith('options'):
   return route.fulfill(json={'canEdit':True,'clients':[{'id':2,'label':'Test'}],'units':[]})
  rows=[dict(id=i,number='TEST-'+str(i),unitId=1,clientId=2,unit='A1',client='Test',startDate='2026-01-01',endDate='2027-01-01',rent=1200,deposit=0,paymentDay=10,status='Active' if left!=None else 'Ended',overdue=False,daysLeft=left) for i,left in enumerate([-1,0,1,30,60,61,None])]
  return route.fulfill(json=rows)
 pattern='**/api/rental-contracts**'
 p.route(pattern,handle)
 p.goto('http://127.0.0.1:5183/najem')
 expect(p.locator('tbody tr')).to_have_count(7)
 p.get_by_role('tab').nth(2).click()
 expect(p.locator('tbody tr')).to_have_count(4)
 p.get_by_role('button',name='Przedłuż').first.click()
 p.locator('input[name="endDate"]').fill('2028-01-01')
 p.get_by_role('button',name='Zapisz').click()
 expect(p.get_by_text('Konflikt testowy')).to_be_visible()
 assert posted==[{'expectedEndDate':'2027-01-01','endDate':'2028-01-01','rent':1200}]
 p.unroute(pattern)
 p.route(pattern,lambda r:r.fulfill(status=401,json={}))
 p.reload()
 expect(p.get_by_text('Błąd żądania (HTTP 401).')).to_be_visible()
 expect(p.get_by_role('button',name='Nowa umowa')).to_be_disabled()
 print('PASS 0/1/30/60, excluded -1/61/ended, 409, 401')
