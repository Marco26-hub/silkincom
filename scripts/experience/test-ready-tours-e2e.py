"""Read-only catalogue E2E; never submits a lead, email or payment.
EXPERIENCE_TEST_URL=http://localhost:3033/en/experience python3 scripts/experience/test-ready-tours-e2e.py
"""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('EXPERIENCE_TEST_URL', 'http://localhost:3033/en/experience')
with sync_playwright() as p:
    for width in [int(value) for value in os.environ.get('EXPERIENCE_TEST_WIDTHS', '320,390,1440').split(',')]:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': width, 'height': 1000}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/analytics/track', lambda route: route.fulfill(status=200, body='{}', content_type='application/json'))
        page.goto(URL, wait_until='networkidle')
        reject = page.get_by_role('button', name=re.compile(r'^(Reject|Reject all|Rifiuta)$', re.I))
        if reject.is_visible():
            reject.click()
        section = page.locator('#experience-ready-tours')
        expect(section).to_be_visible()
        expect(section.locator('article')).to_have_count(6)
        initial_photos = section.locator('article > img').evaluate_all('(images) => images.map(image => image.getAttribute("src"))')
        assert len(set(initial_photos)) == 6, 'Different itineraries repeat the same opening photograph'
        assert '€' not in section.inner_text(), 'Public catalogue exposes prices'
        assert 'B&S' not in section.inner_text()
        assert 'Bellano Water Taxi' not in section.inner_text()
        for tour_id in ['central', 'villas', 'residences', 'grand', 'full-day', 'dinner']:
            card = page.locator('#experience-ready-' + tour_id)
            label = card.locator('label:has(input[type=checkbox])')
            assert label.evaluate('el => getComputedStyle(el).display') == 'flex', 'Form styles override the Experience choice'
            assert label.bounding_box()['height'] >= 44, 'Selection target is too small'
            assert label.evaluate('el => el.scrollWidth <= el.clientWidth'), 'Selection text overflows'
            assert page.locator('a.fixed[href*="wa.me"]').count() == 0, 'Floating contact covers Experience controls'
            picker = card.locator('select')
            options = picker.locator('option')
            picker.select_option(options.last.get_attribute('value'))
            trigger = card.locator('button[aria-haspopup="dialog"]')
            trigger.click()
            modal = section.get_by_role('dialog')
            expect(modal).to_be_visible()
            assert modal.locator('li').count() >= 5
            assert 'B&S' not in modal.inner_text()
            assert 'Bellano Water Taxi' not in modal.inner_text()
            page.keyboard.press('Escape')
            expect(modal).not_to_be_visible()
            expect(trigger).to_be_focused()
            trigger.click()
            modal.locator('button').last.click()
            expect(card.get_by_role('checkbox')).to_be_checked()
            expect(modal).not_to_be_visible()
        page.reload(wait_until='networkidle')
        expect(section.locator('input:checked')).to_have_count(6)
        for box in section.get_by_role('checkbox').all():
            box.uncheck()
            expect(box).not_to_be_checked()
        section.scroll_into_view_if_needed()
        page.wait_for_function('() => [...document.querySelectorAll("#experience-ready-tours article img")].every(i => i.complete && i.naturalWidth > 0)')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Horizontal overflow'
        assert not errors, errors
        page.screenshot(path=f'/private/tmp/ready-tours-{width}.png')
        print(f'{width}px: six tour modals, keyboard focus, add/remove, reload persistence, images and JS checks passed')
        page.close()
        browser.close()
