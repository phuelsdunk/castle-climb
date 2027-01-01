// the film after a puzzle: if it was missed, first what was wrong with the try, then the solution (film.mjs)
import {Chess} from '../../chess.js';import {play} from './ex.mjs';import {mistake} from './mistake.mjs';import {film} from './film.mjs';
export async function missed(E,Q,o){const s=await film(Q,o);if(!o.try)return s;const g=new Chess(o.fen);play(g,o.mv[0]);const t=await mistake(E,{fen:g.fen(),u:o.try,past:[]},true);s[0].back=1;return[...t,...s]}
