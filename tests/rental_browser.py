"""Run against the isolated test host started by LH28.csproj."""
import os
import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('TEST_CHROMIUM'))
    page = browser.new_page(viewport={"width": 1366, "height": 900})
    page.set_default_timeout(7000)
    page.route(sys.argv[1] + '/api/**', lambda route: route.continue_(
        headers={**route.request.headers, 'Authorization': 'Bearer ' + os.environ['LH_TEST_TOKEN']}))
    page.goto(sys.argv[1] + '/najem')

    def click(name):
        page.get_by_role('button', name=name, exact=True).first.click()

    def fill(name, value):
        page.locator('input[name="' + name + '"]').fill(value)

    click('Nowa umowa')
    fill('number', 'E2E-01')
    for i in range(2):
        page.get_by_role('combobox').nth(i).click()
        page.get_by_role('option').first.click()
    fill('startDate', '2026-01-01')
    fill('endDate', '2090-01-01')
    fill('rent', '2222')
    with page.expect_response(lambda r: r.request.method=='POST') as post:
        click('Zapisz')
    assert post.value.status == 201
    row = page.locator('tbody tr').filter(has_text='E2E-01')
    expect(row).to_have_count(1)
    row.get_by_role('button', name='Przedłuż').click()
    fill('endDate', '2091-02-01')
    fill('rent', '3333')
    with page.expect_response(lambda r: r.request.method=='POST') as extend:
        click('Zapisz')
    assert extend.value.status == 200
    expect(row).to_contain_text('01.02.2091')
    page.reload()
    expect(row).to_contain_text('01.02.2091')
    row.get_by_role('button', name='Zakończ', exact=True).click()
    click('Potwierdź zakończenie')
    expect(page.get_by_text('Wymagany jest zatwierdzony protokół zwrotu lokalu.')).to_be_visible()
    click('Anuluj')
    row.get_by_role('button', name='Test Najem').click()
    expect(page.get_by_role('dialog')).to_contain_text('2025-01')
    expect(page.get_by_role('dialog')).to_contain_text('E2E-01')
    print('PASS Chromium -> React -> ASP.NET Core -> MySQL')
