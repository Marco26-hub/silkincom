"""Seasonal selections and duplicate transfer controls; no real submissions."""
import os
from playwright.sync_api import sync_playwright, expect
base = os.environ.get('EXPERIENCE_TEST_BASE', 'http://localhost:3033')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for width in [320, 390, 1440]:
        page = browser.new_page(viewport={'width':width,'height':1000}, reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.route('**/api/analytics/track',lambda route: route.fulfill(status=200,body='{}'))
        page.goto(base+'/experience',wait_until='networkidle')
        como=page.locator('#experience-christmas-como')
        villa=page.locator('#experience-christmas-cipressi')
        expect(como).to_be_visible()
        expect(villa).to_be_visible()
        expect(como.locator('figcaption')).to_contain_text('Foto reale')
        expect(como.locator('figcaption')).to_contain_text('Archivio Comune di Como')
        assert 'christmas-como-market-' in como.locator('img').get_attribute('src')
        assert como.locator('img').evaluate('(i)=>getComputedStyle(i).objectFit')=='contain'
        journey=page.locator('[data-journey=first] img')
        assert 'journey-first-lario-' in journey.get_attribute('src')
        assert journey.get_attribute('alt')=='Il primo incontro con il Lario'
        for card in [como,villa]:
            card.locator('input[name="activity"]').check()
            assert card.locator('img').evaluate('(i)=>i.complete && i.naturalWidth>0')
        for index in [0,1]:
            box=villa.locator('fieldset input').nth(index)
            box.check()
            expect(page.locator('#travel-details').get_by_role('checkbox').nth(index)).to_be_checked()
        page.reload(wait_until='networkidle')
        expect(villa.locator('fieldset input:checked')).to_have_count(2)
        villa.locator('fieldset input').first.uncheck()
        expect(page.locator('#travel-details').get_by_role('checkbox').first).not_to_be_checked()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        como.scroll_into_view_if_needed()
        page.screenshot(path=f'/private/tmp/christmas-experience-{width}.png')
        print(f'{width}px: seasonal cards, real Como photo, NCC/boat synchronization and persistence passed',flush=True)
        page.close()
    browser.close()
