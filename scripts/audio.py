"""Regenerate only after editing listening.txt. Requires ffmpeg with Flite."""
import json, subprocess, tempfile, re
from pathlib import Path
root = Path(__file__).resolve().parents[1] / 'ielts'
sections = []
with tempfile.TemporaryDirectory() as folder:
    text = Path(folder) / 'voice.txt'
    for line in (root/'listening.txt').read_text().splitlines():
        if line.startswith('#'):
            number,title,kind = line[1:].split('|')
            items = []
            sections.append(dict(title=title,kind=kind,items=items))
            raw = bytearray()
            continue
        script,stem,key,why = line.split('|')
        cues = []
        def time():
            return round(len(raw)/32000,3)
        for i,turn in enumerate(script.split(' / ')):
            voice = ('slt','rms')[i%2] if number in ('1','3') else ('awb' if number=='4' else 'slt')
            for sentence in re.split(r'(?<=[?.!]) ',turn):
                text.write_text(sentence)
                cues.append([time(),sentence])
                raw.extend(subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f'flite=textfile={text}:voice={voice}','-ar','16000','-f','s16le','-']))
                raw.extend(bytes(8000))
        raw.extend(bytes(64000))
        items.append(dict(id=f'ac-l{number}-{len(items)+1}',stem=stem,accept=key.split(';'),why=why,cues=cues,end=time()))
        if len(items)==10:
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','16000','-ac','1','-i','-','-b:a','32k',str(root/f's{number}.mp3')],input=raw,check=True)
            print(number,time())
(root/'listening.json').write_text(json.dumps(sections,ensure_ascii=False,indent=2)+'\n')
