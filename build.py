from pathlib import Path
import json, zipfile, hashlib
here=Path(__file__).resolve().parent
src=here/'src'
dist=here/'concept-atlas/dist'
dist.mkdir(exist_ok=True,parents=True)
def source(name):return (src/name).read_text()
def dump(x):return json.dumps(x,ensure_ascii=False)
notice=source('vendor/NOTICE.txt')
vendor=source('vendor/dagre.min.js')
assert hashlib.sha1(('blob '+str(len(vendor.encode()))+'\0'+vendor).encode()).hexdigest()=='e174fe75eae105835098858df3d6b199ae754c88'
parser=source('concepts.js')+source('semantics.js')+source('model.js')
js='/* '+notice+' */\nconst dagre=(()=>{const module={exports:{}},exports=module.exports;\n'+vendor+'\nreturn module.exports})();\nconst STYLE='+dump(source('atlas.css'))+';\n'+parser+source('layout.js')+source('ui.js')
(dist/'main.js').write_text(js)
(dist/'backend.cjs').write_text("'use strict'\n"+parser+source('digest.js')+source('backend.cjs'))
manifest=json.loads((src/'manifest.json').read_text())
(dist/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
archive=here/'Concept-Atlas.zip'
with zipfile.ZipFile(archive,'w') as z:
 for name in ('manifest.json','main.js','backend.cjs'):
  z.writestr(zipfile.ZipInfo('concept-atlas/dist/'+name), (dist/name).read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
import base64
page=source('preview.html').replace('/*@source*/',js.replace('export function activate','function activate')).replace('/*@sample*/',source('digest.js')+source('demo.js')).replace('@package@',base64.b64encode(archive.read_bytes()).decode())
(here/'Atlas.html').write_text(page)
(here/'SHA256SUMS').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in [archive,here/'Atlas.html']))
