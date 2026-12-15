"""Local audio for sections without upstream MP3. Run after sync."""
from pathlib import Path
import json, re, tempfile, subprocess
base=Path(__file__).resolve().parents[1]/'ielts'
for i,section in enumerate(json.loads((base/'open.json').read_text())['audio'],1):
    if not section['src'].startswith('ielts/'):continue
    with tempfile.TemporaryDirectory() as d:
        raw=bytearray()
        for line in section['transcript'].splitlines():
            if not line.strip():continue
            role,_,s=line.partition(': ')
            voice={'Tutor':'awb','Liam':'rms','Professor':'awb'}.get(role,'slt')
            for part in re.split(r'(?<=[.?!]) ',s or line):
                if not part.strip():continue
                f=Path(d)/'speech'
                f.write_text(part)
                raw.extend(subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f'flite=textfile={f}:voice={voice}','-ar','16000','-f','s16le','-']))
                raw.extend(bytes(12000))
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','16000','-ac','1','-i','-','-b:a','32k',str(base/f'open{i}.mp3')],input=raw,check=True)
