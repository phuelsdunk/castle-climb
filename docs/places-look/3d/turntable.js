// The flat drawings on a turntable. Every thing of a place is one drawing, like a paper cut-out: it moves over the ground plan, gets as narrow as the thing really is from there, comes back mirrored from behind, and changes to a sketch from that side (angles.js) when there is one. Plan and widths come from the model (parts of place()), the drawings don't
const OWN=Object.keys(A).map(k=>{const[n,y]=k.split('@');return[n,+y,k]});
function turntable(svg,line,model,mode){
 MODE=mode;seed(line);const NS='http://www.w3.org/2000/svg',mk=h=>{const e=document.createElementNS(NS,'g');e.innerHTML=h;return e};
 const toks=line.trim().split(/\s+/).filter(t=>t[0]!=='^'),parts=toks.map((t,i)=>{const m=t.match(/^([a-z]\w*)(?:@(-?[\d.]+)(?:,(-?[\d.]+))?)?(?:\*(-?[\d.]+))?(?:~(-?[\d.]+))?(?:#(\w)(?:\.(\w))?)?((?:\/\w+)*)$/),n=m[1],s=+(m[4]||1),o={},p=model.parts[i];for(const k of m[8].split('/'))if(k)o[k]=1;
  // only the spots that can be the outermost ones matter
  const seen=new Map;for(const[x,y,z]of p.sk){const k=Math.round(x/3)+','+Math.round(z/3);const q=seen.get(k);if(!q||y<q[2])seen.set(k,[x,z,y])}const sk=[...seen.values()],low=sk.filter(a=>a[2]<6);
  const flat=/^(lake|pond|snow)$/.test(n),turn=m[5]?`rotate(${m[5]}) `:'',views=[[0,flat?'':g(`${turn}scale(${s} ${Math.abs(s)})`,T[n](m[6],m[7],o)),0]];
  // a sketch from another side: in the colours of this place; not when the place has the thing in a special shape
  if(!flat&&!m[5]&&!ROUND.test(n)&&(n==='gate'||!m[8]))for(const[k,y,key]of OWN)if(k===n){let h=A[key](...(n==='gate'?[m[6],m[7],o]:[]));if(n!=='gate'&&mode==='colour'){const d=[...(T[n].toString().split('=>')[0].matchAll(/=\s*'(\w)'/g))].map(x=>x[1]);[m[6],m[7]].forEach((c,j)=>{if(c&&C[d[j]])h=h.replaceAll(C[d[j]],'@'+j)});[m[6],m[7]].forEach((c,j)=>{h=h.replaceAll('@'+j,C[c]||c)})}views.push([y,g(`scale(${s} ${Math.abs(s)})`,h),1])}
  return{x:p.x,y:p.y,z:p.z,sk,low:low.length?low:sk,i,flat,round:ROUND.test(n),c:col(m[6]||(n==='snow'?'w':'a')),views:views.map(v=>({a:v[0],own:v[2],el:mk(v[1])})),el:mk(''),now:null}});
 const root=mk(''),gr=mk('');root.setAttribute('filter','url(#hand)');root.append(gr);svg.querySelector('#paper').replaceChildren(root);
 const wide=(p,c,s)=>{let l=1e9,r=-1e9;for(const[x,z]of p){const u=x*c+z*s;l=Math.min(l,u);r=Math.max(r,u)}return[l,r]};
 for(const p of parts)p.w0=wide(p.sk,1,0);
 return(yaw,tilt)=>{MODE=mode;const a=-yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),S=Math.sin(tilt),H=Math.cos(tilt),turn=((yaw%360)+360)%360,zc=model.zc,G=model.ground;
  if(G){const f=(u,v)=>Math.hypot(G.w*u,G.rz*v);gr.innerHTML=mode==='sketch'?'':`<ellipse cy="2" rx="${f(c,s)+4}" ry="${f(s,c)*S+3}" fill="${G.c}" opacity=".85"/>`}
  const order=[];for(const p of parts){const X=p.x*c+(p.z-zc)*s,D=-p.x*s+(p.z-zc)*c;
   if(p.flat){const[l,r]=wide(p.sk,c,s),[n,f]=wide(p.sk,-s,c);p.el.innerHTML=E(0,0,(r-l)/2,(f-n)/2*S,p.c);p.el.setAttribute('transform',`translate(${X+(l+r)/2} ${(D+(n+f)/2)*S-p.y*H})`);order.push([-1e5,p]);continue}
   const near=p.views.reduce((b,v)=>{const d=Math.abs((v.a-turn+540)%360-180),e=Math.abs((b.a-turn+540)%360-180);return d<(v.own?24:1e3)&&(v.own&&!b.own||d<e)?v:b},p.views[0]);if(p.now!==near){p.now=near;p.el.replaceChildren(near.el)}
   const foot=wide(p.low,-s,c)[1],[l,r]=wide(p.sk,c,s),[l0,r0]=p.w0;let t;
   if(near.own||p.round)t=`translate(${X} ${(D+foot)*S-p.y*H}) scale(1 ${H})`;else{const k=Math.max(.04,(r-l)/Math.max(1,r0-l0))*(c<0?-1:1);t=`translate(${X+(l+r)/2} ${(D+foot)*S-p.y*H}) scale(${k} ${H}) translate(${-(l0+r0)/2} 0)`}
   p.el.setAttribute('transform',t);order.push([c>.9?p.i:D+(p.y?1+p.y/50:0),p])}
  order.sort((a,b)=>a[0]-b[0]);const want=[gr,...order.map(o=>o[1].el)];if(want.some((e,i)=>root.children[i]!==e)||root.children.length!==want.length)root.replaceChildren(...want)}}
