// node app.mjs : writes art/places.json of the app from the lines of 3d/places.txt: for every place how big it stands on the land, half its width and half its depth there, and its line
import fs from 'fs';import {place} from '../../art/things3.js';import {LANDS} from '../../land-data.js';
const at=f=>new URL(f,import.meta.url),J=f=>JSON.parse(fs.readFileSync(at(f))),places=J('places.json'),out={};
export const LINES=Object.fromEntries(fs.readFileSync(at('3d/places.txt'),'utf8').split('\n').filter(l=>l&&l[0]!=='#').map(l=>[l.slice(0,l.indexOf('|')),l.slice(l.indexOf('|')+1)])),line=p=>LINES[p.key]??LINES[p.name];
LANDS.forEach((l,n)=>{const w=J(`../../land/${n}.json`),all=Object.entries(w.at);for(const p of places){const a=w.at[p.key];if(!a)continue;const g=place(p.key,line(p)).ground||{rz:60,w:110},near=Math.min(...all.filter(q=>q[0]!==p.key).map(q=>Math.hypot(q[1][0]-a[0],q[1][1]-a[1]))),s=+Math.min(.68,near*.5/Math.max(g.w,g.rz*.9)).toFixed(3);out[p.key]=[s,Math.round(g.w*s),Math.round(g.rz*s),line(p)]}});
if(Object.keys(out).length!==places.length)throw Error('a place is missing');
fs.writeFileSync(at('../../art/places.json'),'{\n'+Object.entries(out).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
