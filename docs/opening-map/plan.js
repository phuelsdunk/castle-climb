// The data of the app with the lands of the plan: 3d.html hands it to the app's own 3D map in place of land-data.js
import * as D from '../../land-data.js?app';
import {SIZE,AT} from './land/sea.js';
export * from '../../land-data.js?app';
export const WORLD=SIZE,LANDS=D.LANDS.map((l,i)=>({...l,at:AT[i]}));
// Caro-Kann in the colours of autumn: its blue looked like a lake from far away
export const REGIONS=D.REGIONS.map(r=>r.name==='Caro-Kann'?{...r,hue:38}:r);
