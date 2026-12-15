"""Build a link-only directory, then validate all in-app banks. Python 3.10+."""
import html,json,re,sys,subprocess,urllib.request
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter
root=Path(__file__).resolve().parents[1]
out=root/'ielts'
official='https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test'
def catalogue(page):
    links={}
    for url,label in re.findall(r'<a\b[^>]*href="(https://[^"]+)"[^>]*>(.*?)</a>',page,re.S|re.I):
        url=html.unescape(url)
        u=urlparse(url)
        if u.hostname in ('ielts.inspera.com','demo-ielts.inspera.com'):
            title=html.unescape(re.sub('<[^>]+>','',label)).strip()
        elif u.hostname=='ielts.org' and u.path.startswith('/cdn/') and u.path.endswith('.pdf'):
            title=re.sub('^ielts-|computer-delivered-|.pdf$','',u.path.split('/')[-1]).replace('-',' ')
        else: continue
        for skill in ('Listening','Reading','Writing','Speaking'):
            if skill.lower() in title.lower():
                links[url]={'skill':skill,'title':title,'url':url}
                break
    if len(links)<35 or len(set(x['skill'] for x in links.values()))<4:
        raise ValueError('Source format changed. Review manually.')
    return list(links.values())
if '--refresh' in sys.argv:
    subprocess.run([sys.executable,str(root/"scripts/import_cc.py")],check=True)
    page=urllib.request.urlopen(urllib.request.Request(official,headers={'User-Agent':'Heading-to-UK/1.0 (+https://github.com/Waylongotouk/Heading-to-Uk)'}),timeout=30).read().decode()
    candidate=catalogue(page)
elif '--html' in sys.argv:
    candidate=catalogue(Path(sys.argv[-1]).read_text())
else:
    candidate=json.loads((out/'official.json').read_text())
print('External links, not imported questions:',Counter(x['skill'] for x in candidate))
subprocess.run(['node','scripts/check.mjs'],cwd=root,check=True)
if '--refresh' in sys.argv or '--html' in sys.argv:
    (out/'official.json').write_text(json.dumps(candidate,ensure_ascii=False,indent=2)+'\n')
