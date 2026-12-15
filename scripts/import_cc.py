"""Pinned CC BY 4.0 import. Only JSON from reviewed commits enters the web app."""
import json, re, hashlib, urllib.request, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'scripts/upstream.json').read_text())
base='https://raw.githubusercontent.com/LuchoBazz/ielts-ai-dataset/'+manifest['version']+'/'
def source(i):
    item=manifest['files'][i]
    raw=(Path(sys.argv[1])/str(i)).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(base+item['path'],timeout=45).read()
    if hashlib.sha1(b'blob %d\0'%len(raw)+raw).hexdigest()!=item['sha']:raise ValueError(item)
    return json.loads(raw) if i else raw.decode()
assert 'Creative Commons Attribution 4.0' in source(0)
types={'true-false-not-given':'tfng','yes-no-not-given':'ynng','matching-sentence-endings':'ending','matching-headings':'heading','matching-information':'para','multiple-choice':'single','summary-completion':'wordlist','table-completion':'table','short-answer':'short'}
guide={'tfng':'判断事实。逐项比对主语、时间和范围，冲突才判 False，文中缺证据选 Not Given。','ynng':'判断作者观点。检查引述是否代表作者立场，无明确态度时选 Not Given。','heading':'对照全段主题，排除只概括某一例证的标题。','para':'找题干所说的具体例子或因果关系，段落字母为答案。','ending':'注意主语和谓语的搭配，再检查因果方向。','single':'回读题干指定段落，检查选项有无偷换范围或对象。','wordlist':'根据上下文和词性选择，注意空格前后搭配。','short':'先判断疑问词要求的人、物或数字，再提取原文短语。','table':'沿时间、人物或技术定位，按表格栏目提取原文。'}
def tokens(s):
    return set(re.findall('[a-z]{4,}',s.lower()))-set('which what paragraph that have with this their from according were these they following there into when'.split())
def clean(s):
    return re.sub('[^a-z0-9]+','',s.lower())
seen=set()
def dedup(s):
    key=clean(s)
    if key in seen:raise ValueError('Duplicate source: '+s[:50])
    seen.add(key)
def convert(p,i,n):
    pid=f'ac-cc{i}-p{n}'
    dedup(p['content'])
    paras=[s.strip() for s in re.split(r'\([A-G]\)\s+',p['content']) if s.strip()]
    result=[]
    for g in p.get('groups') or p['question_groups']:
        kind=types[g['question_type']]
        for j,q in enumerate(g['questions']):
            stem,key=q['text'],q['answer']
            opts=[];accepted=[x if isinstance(x,str) else x['text'] for x in q.get('accepted_answers',[])]
            if kind=='table':
                cells=q['completion_gaps']
                if not any(c['answer'] for c in cells):
                    # Replace unanswerable header rows with new, grounded questions.
                    stem,key={2:('Divers sought shelter from a violent ___','storm'),3:('Streets | horse-drawn ___, carts and pedestrians','omnibuses'),5:('Origin | southwestern ___','Iran')}[i]
                else:
                    key=next(c['answer'] for c in cells if c['answer'])
                    stem=' | '.join((c['gap_text'].replace('{{gap}}','').strip()+(' ___' if c['answer'] else '')) for c in cells)
                    if i==8 and j==0:stem='Hydroponics | Nutrient-rich ___ | Uses sophisticated LED lighting'
                    if key=='X-ray tomography':key='X-ray computed tomography'
                stem='Table · use up to THREE words. '+stem
            if kind=='short':
                if key=='air-raid shelters':
                    stem='During the Blitz, what did Londoners seek from aerial bombardment?';key='refuge';accepted=[]
                stem='Use up to FOUR words and/or a number. '+stem
            if kind=='wordlist':
                opts=g['word_bank']
                markers=iter(range(1,len(g['questions'])+1))
                stem=re.sub(r'\{\{.*?\}\}',lambda m:'['+str(next(markers))+']',g['questions'][0]['text'])
                stem=f'Gap [{j+1}] · '+stem
            if kind in ('tfng','ynng'):opts=['True','False','Not Given'] if kind=='tfng' else ['Yes','No','Not Given']
            if kind in ('single','ending'):
                correct=[x['id'] for x in q['options'] if x['is_correct']]
                assert correct==[key]
                opts=[re.sub(r'^[A-Z]\. ','',x['text']) for x in q['options']]
            if kind=='heading':opts=g['word_bank']
            if kind=='para':opts=list('ABCDEFG'[:len(paras)])
            if kind=='heading':answer=next(k for k,o in enumerate(opts) if o.startswith(key+'.'))
            elif kind in ('single','ending','para'):answer=ord(key)-65
            elif opts:answer=[s.lower() for s in opts].index(key.lower())
            else:
                answer=key
                assert clean(key) in clean(p['content']),(pid,key)
            if opts:assert 0<=answer<len(opts)<=9
            hint=opts[answer] if opts and kind not in ('tfng','ynng','para') else ''
            candidates=paras
            if kind=='heading':candidates=[paras[ord(stem[-1])-65]]
            if kind=='para':candidates=[paras[answer]]
            words=tokens(stem+' '+hint)
            sentences=[s for part in candidates for s in re.split(r'(?<=[.?!])\s+',part)]
            def rank(s):
                hit=kind in ('table','short','wordlist') and clean(key) in clean(s)
                return 100*hit+len(tokens(s)&words)
            line=max(sentences,key=rank)
            terms=', '.join(sorted(tokens(line)&words,key=lambda t:(-len(t),t))[:4])
            result.append(dict(id=pid+'-'+str(len(result)+1),type=kind,stem=stem,answer=answer,accept=accepted,options=opts,locate=line,explanation=guide[kind]+' 上游参考键 '+key+'。自动匹配的候选句需结合上下文核查。',keywords=terms))
    return dict(id=pid,level='P'+str(n),title=p['title'],topic='CC BY · '+str(i),paragraphs=paras,questions=result,source=i)
papers=[]
for i in (2,3,4,5,8):
    paper=[convert(p,i,n) for n,p in enumerate(source(i)['passages'],1)]
    assert [len(p['questions']) for p in paper]==[13,14,13]
    notes=json.loads((root/'scripts/p3.json').read_text())[str(i)]
    for q,(letter,synonyms,why) in zip(paper[2]['questions'],notes):
        para=paper[2]['paragraphs'][ord(letter)-65]
        if i==5 and q is paper[2]['questions'][1]:
            q['stem']='The production of entangled electrons in cryptochrome is triggered by sound rather than light.'
        if i==8 and q is paper[2]['questions'][3]:
            q['stem']='The writer guarantees that lattice-based methods are immune to every future technological development.'
        q.update(synonyms=synonyms,explanation=why,locate=para)
    papers.extend(paper)
audio=[]
for i in (1,7):
    for n,s in enumerate(source(i)['sections'],1):
        dedup(s['transcript'])
        src=base+manifest['files'][i]['path'].replace('manifest.json',f'section-{n}.mp3') if i==1 or n==1 else f'ielts/open{n+4}.mp3'
        items=[]
        for group in s['question_groups']:
            for q in group['questions']:
                opts=q.get('options',[])
                if opts:assert q['answer'] in 'ABCDEFG'[:len(opts)]
                key=q['answer']
                if opts and len(opts)==7:
                    opts=['Left rectangle beyond check-in','Upper left circle','Straight ahead at entrance','Outside terminal','Before entrance','L-shaped shop on right','Far end of east corridor'] if i==1 else ['Left at entrance','Opposite gym','Upper left corner','First right doors','Round room beyond pool','Outside','Main entrance']
                stem=q['text']
                if opts:stem+='\n'+'  /  '.join(chr(65+j)+'. '+re.sub('^[A-G]\\. ','',v) for j,v in enumerate(opts))
                why='对照下方完整原文，复查限定词与更正信息。'
                if opts:why+=' 对应选项：'+opts[ord(key)-65]
                items.append(dict(id=f'ac-l{len(audio)+5}-{len(items)+1}',stem=stem,accept=list(dict.fromkeys([key]+q.get('accepted_answers',[]))),why=why))
        assert len(items)==10
        audio.append(dict(src=src,title=s['title'],kind='CC BY 4.0',transcript=s['transcript'],items=items))
tasks=[t['prompt'] for i in (6,9) for t in source(i)['tasks']]
out=root/'ielts/open.json'
out.write_text(json.dumps(dict(papers=papers,audio=audio,tasks=tasks),ensure_ascii=False,separators=(',',':'))+'\n')
print(len(papers),'passages',len(audio),'sections',len(tasks),'tasks')
