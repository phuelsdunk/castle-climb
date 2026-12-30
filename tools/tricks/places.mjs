// What make.py needs to know from the app: the openings with their land and the name Lichess gives them, and the puzzle places
import fs from 'fs';import{TRICKS,REGIONS,THEMES,BAND}from'../../land-data.js';import{pieces}from'../../pieces.js';import{nameOf}from'../../book.js';import{LIST}from'../../pieces-data.js';
const D=JSON.parse(fs.readFileSync(new URL('../map/data/regions.json',import.meta.url))),tag=n=>n.replace(/[':,.]/g,'').replace(/ /g,'_');
console.log(JSON.stringify({openings:LIST.flatMap((_,k)=>pieces(k)).map((p,i)=>[i,D.p[i][0],tag(nameOf(p.id)||p.name),p.rest?1:0]),tricks:TRICKS,themes:THEMES.map(t=>t[2]),band:BAND,hubs:REGIONS.map(g=>g.hub)}));
