# Puts the playable map together: python3 build.py makes out/index.html (one page, works offline)
import json,re,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=lambda f:open(f).read()
chess=re.sub(r'^export \{.*?\};?\s*$|^//# sourceMappingURL.*$','',R('../../chess.js'),flags=re.M)
js=R('map.js')+R('play.js')
for k,v in {'CHESS':chess,'SIC':R('data/moves.json'),'BOOK':R('data/book.json'),'WORLD':R('data/world.json'),'ME':json.dumps(R('data/me.txt')),'PIECES':R('data/pieces.json'),'DRAW':R('places.js')+R('assets.js')}.items():js=js.replace(f'/*{k}*/',v)
assert '</script' not in js
os.makedirs('out',exist_ok=True);open('out/x.js','w').write(js);open('out/index.html','w').write(R('page.html').replace('/*JS*/',js));shutil.copy('../../fredoka.woff2','out/')
