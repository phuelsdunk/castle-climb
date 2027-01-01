# Gathers what the page needs into page/. Run ../3d/page.py and node plan.mjs first
import shutil
for f in 'three.js kit3.js parts3.js things3.js look.js'.split(): shutil.copy('../3d/'+f,'page/'+f)
for f in 'ground.js themes.js worker.js world.js stage.html index.html'.split(): shutil.copy(f,'page/'+f)
# the 2D sketches from eight sides, in colour and in ink (python3 page.py sketches)
import sys,subprocess,glob,os
if 'sketches' in sys.argv:
    from PIL import Image
    os.makedirs('page/sketch',exist_ok=True);os.makedirs('out',exist_ok=True);Y='0,45,90,135,180,225,270,315'
    J=[subprocess.Popen(['node','sketch.cjs',m,Y,f'out/{m}-']) for m in('colour','sketch')]
    assert not any(j.wait() for j in J)
    # one sheet per land and kind: eight sides, two in a row
    for f in glob.glob('page/sketch/*'):os.remove(f)
    firsts=glob.glob('out/*-0.png');assert len(firsts)==20,firsts
    for first in firsts:
        m,n=os.path.basename(first)[:-6].split('-',1);o=Image.new('RGB',(2880,4480))
        for i,y in enumerate(Y.split(',')):o.paste(Image.open(f'out/{m}-{n}-{y}.png').convert('RGB').resize((1440,1120),Image.LANCZOS),(i%2*1440,i//2*1120))
        o.save(f"page/sketch/{n}{'-ink' if m=='sketch' else ''}.webp",quality=68,method=4)
