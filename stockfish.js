// The worker of Stockfish. Its program is packed in data/ (pack.js): when the loader asks for it, it gets it unpacked
const get=self.fetch;self.fetch=(f,o)=>!/\.wasm$/.test(f)?get(f,o):import('./pack.js').then(async p=>new Response(p.lzma(await p.bytes('stockfish')),{headers:{'content-type':'application/wasm'}}));
importScripts('stockfish-19-lite-single.js');
