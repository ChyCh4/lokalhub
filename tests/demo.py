from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1450,'height':920})
 p.set_default_timeout(4500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto('http://127.0.0.1:5182/najem')
 p.get_by_text('N/01').first.wait_for(timeout=15000)
 def button(s):p.get_by_role('button',name=s,exact=True).first.click()
 def field(k,v):p.locator('input[name="'+k+'"]').fill(v)
 def tab(i):p.get_by_role('tab').nth(i).click()
 def count(n):expect(p.locator('tbody tr')).to_have_count(n)
 count(2);tab(1);count(1);expect(p.locator('tbody')).to_contain_text('N/02')
 tab(2);count(1);button('Przedłuż');field('endDate','2020-01-01');button('Zapisz')
 expect(p.get_by_text('Wybierz datę',exact=False)).to_be_visible()
 field('endDate','2099-12-01');button('Zapisz');count(2);tab(2);count(0);tab(0)
 button('Nowa umowa');field('number','N/01')
 for i in range(2):
  p.get_by_role('combobox').nth(i).click()
  p.get_by_role('option').first.click()
 field('startDate','2026-12-20');field('endDate','2026-12-20');field('rent','2400')
 button('Zapisz');expect(p.get_by_text('Koniec umowy musi',exact=False)).to_be_visible()
 field('endDate','2028-12-20');button('Zapisz');expect(p.get_by_text('Numer umowy jest',exact=False)).to_be_visible()
 field('number','N/03');button('Zapisz');count(3)
 expect(p.get_by_role('button',name='Nowa umowa')).to_be_disabled()
 p.set_viewport_size({'width':390,'height':844})
 p.wait_for_timeout(500)
 print('width',p.evaluate('document.documentElement.scrollWidth'),errors)
 assert p.evaluate('document.documentElement.scrollWidth') <= 390
 button('Przedłuż');expect(p.get_by_role('dialog')).to_be_visible();button('Anuluj')
 assert not errors
 print('PASS')
