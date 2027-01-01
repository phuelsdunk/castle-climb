# Gathers what the page needs into page/. Run ../3d/page.py and node plan.mjs first
import shutil
for f in 'three.js kit3.js parts3.js things3.js look.js'.split(): shutil.copy('../3d/'+f,'page/'+f)
for f in 'ground.js themes.js worker.js world.js stage.html index.html'.split(): shutil.copy(f,'page/'+f)
# the 2D sketches from eight sides, in colour and in ink (python3 page.py sketches)
import sys,subprocess,glob,os,io,json
if 'sketches' in sys.argv:
    from PIL import Image
    os.makedirs('page/sketch',exist_ok=True);os.makedirs('out',exist_ok=True);Y='0,45,90,135,180,225,270,315'
    J=[subprocess.Popen(['node','sketch.cjs',m,Y,f'out/{m}-']) for m in('colour','sketch')]
    assert not any(j.wait() for j in J)
    # one file per land and kind, with index.json saying where each side begins and ends
    for f in glob.glob('page/sketch/*'):os.remove(f)
    at={}
    for m,end in(('colour',''),('sketch','-ink')):
        for first in sorted(glob.glob(f'out/{m}-*-0.png')):
            n=os.path.basename(first)[len(m)+1:-6];out=b'';at[n+end]=[]
            for y in Y.split(','):
                b=io.BytesIO();Image.open(f'out/{m}-{n}-{y}.png').convert('RGB').resize((1440,1120),Image.LANCZOS).save(b,'webp',quality=68,method=4)
                at[n+end].append([len(out),len(out)+b.tell()]);out+=b.getvalue()
            open(f'page/sketch/{n}{end}.bin','wb').write(out)
    assert len(at)==20,at.keys()
    json.dump(at,open('page/sketch/index.json','w'))
