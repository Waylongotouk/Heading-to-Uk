"""Browser test against an original Atlas v0.6.4 ZIP provided locally. Never upload fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, os
from collections import Counter

origin="http://127.0.0.1:8764/"
with sync_playwright() as pw:
    webkit=os.getenv("WEBKIT")
    browser=pw.webkit.launch() if webkit else pw.chromium.launch(executable_path="/usr/bin/chromium")
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    forbidden=[]
    def route(r):
        req=r.request
        if req.url.startswith((origin, 'blob:'+origin)) and req.method=="GET":
            if req.url.endswith('private-reading.js') and os.getenv("SWEEP"):
                # Test-only hooks into the local closure for a complete package rendering check.
                src=Path("js/private-reading.js").read_text()
                src=src.replace("// Browser test hook", "Object.assign(window,{atlasTest:{paper,grade,all,home,images:()=>bank.images,set:r=>{run=r;save=()=>{}}}});")
                r.fulfill(status=200,content_type='text/javascript',body=src)
            else:r.continue_()
        else:
            if 'cdn.jsdelivr.net/npm/@supabase' not in req.url:forbidden.append(req.url)
            r.abort()
    page.route('**/*',route)
    page.set_default_timeout(10000)
    page.goto(origin)
    ev=page.evaluate
    def signup(n):
        page.click('#loginBtn')
        page.fill('#authEmail',n+'@example.org')
        page.fill('#authPw','testing123')
        page.click('#doSignup')
        page.wait_for_selector('#logoutBtn')
    def enter():
        page.get_by_text('ZYZ 私人阅读',exact=True).first.click()
        page.wait_for_selector('#atlas-file',state='attached')
    def fit():
        assert not errors,errors
        assert ev('document.documentElement.scrollWidth<=innerWidth')
    signup('owner')
    enter()
    page.set_input_files('#atlas-file',dict(name='invalid.zip',mimeType='application/zip',buffer=b'fake'))
    page.wait_for_function("document.querySelector('#import-info').textContent.includes('原版')")
    page.set_input_files('#atlas-file',sys.argv[1])
    page.wait_for_function("document.querySelector('#atlas-mock')||!document.querySelector('#atlas-file')?.disabled",timeout=30000)
    assert page.locator('#atlas-mock').count(),page.inner_text('#import-info')
    assert '245' in page.inner_text('#personal')
    print("imported",flush=True)
    fit()
    page.select_option('#stage','P3')
    page.select_option('#freq','high')
    assert '36 篇' in page.inner_text('#atlas-shelf')
    page.click('[data-start]')
    page.click('[data-pane=qs]')
    fit()
    page.click('#atlas-finish')
    assert ev("document.querySelectorAll('.explain').length>=12")
    page.click('#atlas-back')
    page.click('#atlas-wrong')
    page.click('[data-redo]')
    page.click('#atlas-back')
    page.reload()
    enter()
    page.click('#atlas-resume')
    page.click('#atlas-finish')
    page.click('#atlas-back')
    page.set_viewport_size(dict(width=1200,height=900))
    page.click('#atlas-mock')
    assert '/40' in page.inner_text('#atlas-progress')
    for i in range(3):
        page.click('[data-paper="'+str(i)+'"]')
        fit()
    page.click('#atlas-finish')
    assert '0/40' in page.inner_text('#atlas-progress')
    page.click('#atlas-back')
    if os.getenv('SWEEP'):
        assert ev("""async()=>{for(const blob of atlasTest.images().values()){const img=new Image();img.src=URL.createObjectURL(blob);await img.decode();URL.revokeObjectURL(img.src);if(!img.naturalWidth)return false}return true}""")
        # Keep the sweep from writing thousands of simulated attempts to IndexedDB.
        report=ev("""() => {
         const {all,paper,grade,home,set}=atlasTest
         let count=0,blank=0,firstBad=[],missing=[],issues=[],images=0
         for(const d of all()){
           const id=d.examId
           const answers=Object.fromEntries(d.questionOrder.map(q=>[q,[d.answerKey[q]].flat()[0]]))
           for(const g of d.questionGroups)if(g.bodyHtml.includes('type="checkbox"')&&g.questionIds.length===1)answers[g.questionIds[0]]=d.answerKey[g.questionIds[0]].join(',')
           if(!Object.values(grade(d,answers)).every(Boolean))firstBad.push(id)
           const actual={}
           set({ids:[id],answers:{[id]:actual},index:0,done:false})
           paper()
           const app=document.querySelector('#app')
           if(app.querySelector('.rd-text').innerText.length<300)blank++
           if(app.querySelector('script,iframe,[onclick],[onerror],form,img:not([src^="blob:"])'))issues.push(id)
           images+=app.querySelectorAll('img').length
           for(const q of d.questionOrder){
             count++
             const fields=Array.from(app.querySelectorAll('[data-atlas-q="'+q+'"]'))
             const multi=d.questionGroups.some(g=>g.questionIds.includes(q)&&g.bodyHtml.includes('type="checkbox"'))
             if(multi)continue
             const field=fields[0]
             if(!field){missing.push([id,q]);continue}
             const eq=el=>el.value.toLowerCase()===answers[q].toLowerCase()
             if(field.type==='radio')fields.find(eq)?.click()
             else {
               field.value=field.tagName==='SELECT'?[...field.options].find(eq)?.value:answers[q]
               field.dispatchEvent(new Event('input'))
             }
           }
           const cards=app.querySelectorAll('.rd-qs > section')
           d.questionGroups.forEach((g,i)=>{
             const correct=g.questionIds.flatMap(q=>d.answerKey[q])
             for(const box of cards[i].querySelectorAll('input[type=checkbox]')){
               if(correct.includes(box.value))box.click()
             }
           })
           for(const [q,ok] of Object.entries(grade(d,actual)))if(!ok)missing.push([id,q])
           set({ids:[id],answers:{[id]:answers},index:0,done:true})
           paper()
         }
         home()
         return {count,blank,firstBad,missing,issues,images}
        }""")
        print(report,flush=True)
        assert report==dict(count=3289,blank=0,firstBad=[],missing=[],issues=[],images=4)
    assert ev("!JSON.stringify(data).includes('p1-high-') && !data.attempts.length")
    page.click('#logoutBtn')
    signup('other')
    enter()
    assert page.locator('#atlas-mock').count()==0
    assert not errors,errors
    assert not forbidden,forbidden
    print('PASS: filtering, draft, mock, review, no external transfers, separate local accounts')
    browser.close()
