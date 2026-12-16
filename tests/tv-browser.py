import os
from playwright.sync_api import sync_playwright,expect
url='http://127.0.0.1:4173'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'] if os.environ.get('CHROMIUM_PATH') else [])
    web=browser.new_page(viewport={'width':1280,'height':860})
    tv=browser.new_page()
    for page in [web,tv]:
        page.on('pageerror',lambda e: print(e,flush=True))
        page.set_default_timeout(10000)
    web.goto(url)
    tv.goto(url+'/?tv')
    tv.wait_for_function("document.querySelector('strong')?.innerText.length===6")
    pin=tv.inner_text('strong')
    assert tv.locator('.qr').get_attribute('src').startswith('data:image/png')
    tv.locator(".qr").screenshot(path="artifacts/qr.png")
    web.goto(url+'/#pair='+pin)
    web.reload()
    expect(web.get_by_label('Código de la TV')).to_have_value(pin)
    web.get_by_text('Vincular',exact=True).click()
    expect(tv.locator('video')).to_be_visible()
    web.locator('select').select_option('Noa')
    expect(web.get_by_text('Todavía',exact=False)).to_be_visible()
    web.locator('select').select_option('Alex')
    for label,check in [('Reproducir','!v.paused && v.currentTime>0'),('Pausar','v.paused && v.currentTime>0'),('Detener','v.paused && v.currentTime===0')]:
        button=web.get_by_role('button',name=label,exact=True)
        expect(button).to_be_enabled(timeout=9000)
        button.click()
        tv.wait_for_function("()=>{const v=document.querySelector('video');return "+check+"}")
        print(label,flush=True)
        if label=='Reproducir':
            expect(web.get_by_text('Salón · Reproduciendo')).to_be_visible(timeout=9000)
            web.screenshot(path='artifacts/web.png')
            web.set_viewport_size({'width':375,'height':840})
            assert web.evaluate('document.documentElement.scrollWidth<=innerWidth')
    web.get_by_text('Desvincular',exact=True).click()
    expect(tv.get_by_text('Nuevo código')).to_be_visible(timeout=7000)
    print('Pair, isolate, play, pause, stop, revoke OK')
    browser.close()
