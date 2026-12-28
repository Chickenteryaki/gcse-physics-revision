document.addEventListener('DOMContentLoaded',()=>{
 const f=$('.pick'),run=$('.round'),done=$('.done'),val=k=>$$(`input[name=${k}]:checked`,f).map(i=>+i.value),nb=$$('.howmany button',f),cb=$$('.calc button',f);let n=10,calc='any',S=null;
 const s0=GPH.json('mix',null);if(s0&&Array.isArray(s0.t)&&Array.isArray(s0.l)){$$('input[name=t]',f).forEach(i=>i.checked=s0.t.includes(+i.value));$$('input[name=l]',f).forEach(i=>i.checked=s0.l.includes(+i.value));const a=nb.find(b=>+b.dataset.n===s0.n),c=cb.find(b=>b.dataset.c===s0.c);if(a){n=s0.n;press(a,nb)}if(c){calc=s0.c;press(c,cb)}}
 let only=location.hash==='#redo';
 const pool=()=>{const l=val('l'),m=GPH.marks();return (only?Object.keys(m).filter(i=>m[i]===2):val('t').flatMap(t=>l.flatMap(k=>GPH.ids(t,k)))).filter(i=>{const x=GPH.info(i);return x&&(calc==='any'||x.r)})};
 // questions to do again first, then new ones, then finished ones; topics take turns
 function choose(){const m=GPH.marks(),rank=i=>m[i]===2?0:m[i]===1?2:1,by={};shuffle(pool()).forEach(i=>(by[GPH.topicOf(i)]??=[]).push(i));const a=shuffle(Object.values(by));a.forEach(x=>x.sort((p,q)=>rank(p)-rank(q)));const out=[];for(let r=0;r<3;r++)for(let go=true;go&&out.length<n;){go=false;for(const x of a)if(x.length&&rank(x[0])===r&&out.length<n){out.push(x.shift());go=true}}return out}
 function tell(){const k=pool().length;$('.pool').textContent=k?`${k.toLocaleString('en-GB')} questions fit`:'Choose at least one topic and one level';$('.go .btn').disabled=!k;if(!only)GPH.set('mix',JSON.stringify({t:val('t'),l:val('l'),n,c:calc}))}
 const keep=()=>{try{S?sessionStorage.setItem('gph.round',JSON.stringify(S)):sessionStorage.removeItem('gph.round')}catch(e){}};
 const show=x=>{f.hidden=x!==f;run.hidden=x!==run;done.hidden=x!==done;$('.head').hidden=x!==f};
 async function play(){try{await GPH.need(S.ids.map(i=>GPH.info(i).t))}catch(e){toast(e.message);return}show(run);const r=runner(run,S.ids,{link:1,res:S.res,changed:keep,moved:(i,k)=>{S.at=k;keep()},end});r.show(S.at||0,1);scrollTo(0,0)}
 function begin(){const ids=choose();if(!ids.length)return;S={ids,at:0,res:{}};keep();play()}
 function end(){const g=S.ids.filter(i=>S.res[i]===1),r=S.ids.filter(i=>S.res[i]===2),k=S.ids.length-g.length-r.length;const N=S.ids.length;$('.big',done).textContent='';$('.lead',done).textContent=[r.length?`${r.length} to do again. They come first in your next round.`:'',k?`${k} not marked.`:''].filter(Boolean).join(' ')||'Every question in this round is right.';
  $('.sqs').innerHTML=S.ids.map((i,j)=>`<a class="c l${GPH.info(i).l}${S.res[i]?' m'+S.res[i]:''}" href="${GPH.link(i)}" title="${GPH.topics[GPH.info(i).t-1].name}, ${LV[GPH.info(i).l].toLowerCase()}">${j+1}</a>`).join('');S=null;keep();show(done);Motion.count($('.big',done),0,()=>'',0);Motion.count($('.big',done),g.length,k=>`${k} of ${N}`,700);Motion.lines($$('.sqs .c'),{gap:35});Art.mount($('.ring canvas',done),Art.score(N,g.length),{mode:'play',now:1});if(g.length===N)setTimeout(()=>{if(done.hidden)return;Motion.party();Motion.fireworks(N>9?6:3)},CALM?0:1700);scrollTo(0,0)}
 nb.forEach(b=>b.onclick=()=>{n=+b.dataset.n;press(b,nb);tell()});cb.forEach(b=>b.onclick=()=>{calc=b.dataset.c;press(b,cb);tell()});f.onchange=tell;f.onsubmit=e=>{e.preventDefault();begin()};
 $$('.all').forEach(b=>b.onclick=()=>{const x=$$(`input[name=${b.dataset.k}]`,f),on=!x.every(i=>i.checked);x.forEach(i=>i.checked=on);tell()});
 $('.more').onclick=begin;$('.change').onclick=()=>{only=false;history.replaceState(null,'',location.pathname);$$('.notredo').forEach(e=>e.hidden=false);show(f);tell()};
 if(only)$$('.notredo').forEach(e=>e.hidden=true);tell();
 try{const s=JSON.parse(sessionStorage.getItem('gph.round'));if(!only&&s&&Array.isArray(s.ids)&&s.ids.length&&s.ids.every(i=>GPH.info(i))){S={at:0,res:{},...s};play()}}catch(e){}
 addEventListener('storage',tell);
});
