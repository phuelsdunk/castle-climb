# Gathers the drawings and three.js from their folders, then makes page/, which any web server can show
import json,shutil
for f in ('../kit.js','../parts.js','../things.js','../../../three.js'): shutil.copy(f,'.')
L={}
for l in open('places.txt'):
    if '|' in l: k,v=l.rstrip('\n').split('|',1);L[k]=v
o=[]
for p in json.load(open('../places.json')):
    k=p['key'] if p['key'] in L else p['name']
    s=p['sub'] if p['kind']=='opening' else {'puzzle':'Puzzles, '+p['sub'].split(', ')[-1],'game':'A place for a game'}.get(p['kind'],'') 
    o.append([k,p['name'],p['land'],s,L[k]])
assert len(o)==374
open('page/places.js','w').write('// key, name, land, what it is, drawing (one line of parts)\nconst PLACES=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in o)+'\n];\n')
for f in 'three.js kit3.js parts3.js things3.js look.js turntable.js kit.js parts.js things.js angles.js'.split(): shutil.copy(f,'page/'+f)
