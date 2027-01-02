# Makes page/ from art/ of the app, which any web server can show. python3 page.py 118 "Granite Hall" … : these places come first, as "New designs"
import json,os,re,shutil,sys
L={}
for l in open('places.txt'):
    if '|' in l: k,v=l.rstrip('\n').split('|',1);L[k]=v
o=[]
for p in json.load(open('../places.json')):
    k=p['key'] if p['key'] in L else p['name']
    s=p['sub'] if p['kind']=='opening' else {'puzzle':'Puzzles, '+p['sub'].split(', ')[-1],'game':'A place for a game'}.get(p['kind'],'') 
    o.append([k,p['name'],p['land'],s,L[k]])
assert len(o)==374
open('page/places.js','w').write('// key, name, land, what it is, drawing (one line of parts)\nconst PLACES=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in o)+'\n];\nconst NEW='+json.dumps(sys.argv[1:])+';\n')
assert set(sys.argv[1:])<={x[0] for x in o},'no such place'
os.makedirs('page/art',exist_ok=True);R='../../../'
for f in ('three.js','art/kit3.js','art/parts3.js','art/things3.js','art/stories3.js','art/draw.js','art/look.js'): shutil.copy(R+f,'page/'+f)
for f in ('turntable.js','angles.js'): shutil.copy(f,'page/'+f)
open('page/draw.js','w').write(re.sub(r'^export .*$','',open(R+'art/draw.js').read(),flags=re.M))
