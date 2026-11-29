"""Tattoo selection on Lake Maggiore. Local preview only; no submission."""
import os
import json
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('EXPERIENCE_TEST_BASE', 'http://localhost:3033')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for width in [320, 390, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 1000}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/analytics/track', lambda route: route.fulfill(status=200, body='{}'))
        page.goto(base + '/experience', wait_until='networkidle')
        card = page.locator('#experience-tattoo-maggiore')
        expect(card).not_to_be_visible()
        page.locator('select[name=lake]').select_option('Lago Maggiore')
        expect(card).to_be_visible()
        expect(card.locator('figcaption')).to_contain_text('generata con AI')
        expect(card).to_contain_text('maggiorenni')
        checkbox = card.locator('input[name=activity]')
        checkbox.check()
        assert card.locator('img').evaluate('(i)=>i.complete && i.naturalWidth>0')
        assert 'tattoo-maggiore-' in card.locator('img').get_attribute('src')
        assert 'COR MEUM' not in card.inner_text()
        page.reload(wait_until='networkidle')
        expect(page.locator('select[name=lake]')).to_have_value('Lago Maggiore')
        expect(checkbox).to_be_checked()
        draft = json.loads(page.evaluate('sessionStorage.getItem("silkincom.experience.selection.v1")'))
        assert draft['ids'] == ['activity:tattoo-maggiore']
        card.scroll_into_view_if_needed()
        page.wait_for_function('(()=>{const i=document.querySelector("#experience-tattoo-maggiore img");return i.complete && i.naturalWidth>0})()')
        page.screenshot(path=f'/private/tmp/experience-tattoo-{width}.png')
        checkbox.uncheck()
        page.reload(wait_until='networkidle')
        expect(checkbox).not_to_be_checked()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
        print(f'{width}px: tattoo lake filter, AI disclosure, real image load, add/remove and reload passed', flush=True)
        page.close()
    # Restore a supported 30-choice draft and reject the 31st without losing it.
    root = Path(__file__).resolve().parents[2]
    ids = json.loads(subprocess.check_output(['node', '-e', "const fs=require('fs'),ts=require('typescript'),m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('src/data/experience-content.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);console.log(JSON.stringify(m.exports.EXPERIENCES.filter(x=>x.id!=='tattoo-maggiore').slice(0,30).map(x=>'activity:'+x.id)))"], cwd=root))
    page = browser.new_page(viewport={'width':390,'height':1000}, reduced_motion='reduce')
    render_errors=[]
    page.on('console', lambda msg: render_errors.append(msg.text) if msg.type=='error' and ('Cannot update a component' in msg.text or 'Too many re-renders' in msg.text) else None)
    page.goto(base+'/experience', wait_until='networkidle')
    page.evaluate('(ids)=>sessionStorage.setItem("silkincom.experience.selection.v1",JSON.stringify({version:1,ids,lake:"Lago Maggiore"}))',ids)
    page.reload(wait_until='networkidle')
    checkbox = page.locator('#experience-tattoo-maggiore input[name=activity]')
    checkbox.click()
    expect(checkbox).not_to_be_checked()
    expect(page.get_by_role('alert').filter(has_text='30 servizi')).to_be_visible()
    assert len(json.loads(page.evaluate('sessionStorage.getItem("silkincom.experience.selection.v1")'))['ids']) == 30
    page.locator('select[name=lake]').select_option('Lago di Como')
    page.locator('#experience-christmas-como input[name=activity]').uncheck()
    page.locator('select[name=lake]').select_option('Lago Maggiore')
    checkbox.check()
    expect(page.get_by_role('alert').filter(has_text='30 servizi')).to_have_count(0)
    assert not render_errors,render_errors
    print('Selection boundary: 31st choice rejected transparently; remove/add restores valid state',flush=True)
    page.close()
    page = browser.new_page(viewport={'width':390,'height':1000}, reduced_motion='reduce')
    page.goto(base+'/experience',wait_until='networkidle')
    page.evaluate('(ids)=>sessionStorage.setItem("silkincom.experience.selection.v1",JSON.stringify({version:1,ids:[...ids,"activity:tattoo-maggiore"],lake:"Lago Maggiore"}))',ids)
    page.reload(wait_until='networkidle')
    assert len(json.loads(page.evaluate('sessionStorage.getItem("silkincom.experience.selection.v1")'))['ids']) == 31
    expect(page.get_by_role('alert').filter(has_text='30 servizi')).to_be_visible()
    page.locator('#experience-tattoo-maggiore input[name=activity]').uncheck()
    expect(page.get_by_role('alert').filter(has_text='30 servizi')).to_have_count(0)
    print('Legacy draft: 31 saved choices preserved for correction; removal restores valid state',flush=True)
    page.close()
    browser.close()
