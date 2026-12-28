// Celebrations for finished sets, topics, parts of the course and big totals. One at a time, the largest one reached.
// A click, any key or a few seconds closes it.
const Cheer=(()=>{
 const NAME={1:'Paper 1',2:'Paper 2'},MILE=[50,100,250,500,750,1000,1250],num=n=>n.toLocaleString('en-GB');
 let box=null,timer=0,run=0,off=null;try{run=+sessionStorage.getItem('gph.run')||0}catch(e){}
 const keep=n=>{run=n;try{sessionStorage.setItem('gph.run',n)}catch(e){}};
 // everything that is finished in b and was not finished in a, largest first
 function gains(a,b){const T=GPH.topics,of=(n,l)=>n===PRAC?GPH.ofP(l):GPH.ids(n,l),full=(m,n,l)=>of(n,l).length>0&&of(n,l).every(i=>m[i]===1),L=[1,2,3,4],top=(m,n)=>(n===PRAC?[...Array(NPR).keys()].map(i=>i+1):L).every(l=>full(m,n,l)),part=(m,g)=>T.filter(t=>t.p===g).every(t=>top(m,t.n)),all=m=>T.every(t=>top(m,t.n)),count=m=>Object.values(m).filter(v=>v===1).length,
   ch=[...new Set(Object.keys(b).filter(i=>b[i]===1&&a[i]!==1).map(i=>[i,GPH.info(i)]).filter(x=>x[1]).map(([i,x])=>x.t+' '+(x.t===PRAC?GPH.setP(i):x.l)))].map(k=>k.split(' ').map(Number)),ns=[...new Set(ch.map(c=>c[0]))],out=[];if(!ch.length)return out;
  if(all(b)&&!all(a))out.push({k:'all'});[...new Set(ns.map(n=>T[n-1].p))].filter(g=>g<3).forEach(g=>{if(part(b,g)&&!part(a,g))out.push({k:'part',g})});ns.forEach(n=>{if(top(b,n)&&!top(a,n))out.push({k:'topic',n})});ch.forEach(([n,l])=>{if(full(b,n,l)&&!full(a,n,l))out.push({k:'set',n,l})});
  const x=count(a),y=count(b),m=MILE.filter(v=>x<v&&y>=v).pop();if(m)out.push({k:'mile',m});return out}
 // the words, the picture and where to go next
 function about(o){const T=GPH.topics,m=GPH.marks(),open=(n,l)=>GPH.ids(n,l).find(i=>m[i]!==1),t=T[o.n-1];
  if(o.k==='deck')return{h:'Flashcards done',p:o.p,s:Art.score(o.c,o.g),g:t.g,t:9e3,n:0};
  if(o.k==='set'&&o.n===PRAC){const nx=[...Array(NPR).keys()].map(i=>(o.l+i)%NPR+1).map(k=>[k,GPH.ofP(k).find(i=>m[i]!==1)]).find(x=>x[1]);return{h:`Practical ${o.l} done`,p:`All 10 questions on practical ${o.l}: ${t.r[o.l-1].toLowerCase()}.`,s:Art.score(10,10),g:t.g,go:nx&&[GPH.link(nx[1]),`Next: practical ${nx[0]}`],t:8e3,n:0}}
  if(o.k==='set'){const l=[1,2,3,4].map(i=>(o.l-1+i)%4+1).find(l=>open(o.n,l));return{h:`${LV[o.l]} set done`,p:`All ${GPH.ids(o.n,o.l).length} ${LV[o.l].toLowerCase()} questions on ${t.name.toLowerCase()}.`,s:Art.set(o.l),g:t.g,go:l&&[GPH.link(open(o.n,l)),`${LV[l]} questions next`],t:8e3,n:0}}
  if(o.k==='topic'){const x=[...T.slice(o.n),...T.slice(0,o.n-1)].find(t=>t.k&&[1,2,3,4].some(l=>open(t.n,l)));return{h:'Topic done',p:`All ${t.k.flat().length} questions on ${t.name.toLowerCase()}.`,s:Art.whole(o.n),g:t.g,go:x&&[GPH.page(x.n),`Next topic: ${x.name}`],t:12e3,n:8}}
  if(o.k==='tut'){const f=[1,2,3,4].map(l=>open(o.n,l)).find(Boolean);return{h:o.n===PRAC?'Method guides finished':'Tutorial finished',p:`All ${t.c} ${o.n===PRAC?'guides':'lessons'} on ${t.name.toLowerCase()}.`,s:Art.whole(o.n),g:t.g,go:f&&[GPH.link(f),'Start the questions'],t:12e3,n:4}}
  if(o.k==='part'){const k=T.filter(t=>t.p===o.g);return{h:`${NAME[o.g]} done`,p:`All ${num(k.reduce((s,t)=>s+t.k.flat().length,0))} questions, in ${k.length} topics.`,s:Art.finale,g:'',go:['index.html','See all topics'],t:15e3,n:14}}
  if(o.k==='all')return{h:'Every question done',p:`${num(GPH.total())} questions, ${T.filter(t=>t.p<3).length} topics and ${NPR} practicals. You finished all of it.`,s:Art.finale,g:'',go:['mixed.html','Mixed practice'],t:3e4,n:30};
  return{h:`${num(o.m)} questions done`,p:`${num(GPH.total()-o.m)} left.`,s:Art.score(40,Math.round(40*o.m/GPH.total())),g:'',t:6e3,n:3}}
 function shut(){if(!box)return;const b=box;box=null;clearTimeout(timer);off?.();if(CALM)return b.remove();b.style.pointerEvents='none';b.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease',fill:'forwards'});setTimeout(()=>b.remove(),200)}
 function show(list){if(!list.length)return;shut();const o=list[0],d=about(o),more=list.filter(x=>x.k==='set'&&x!==o&&!(o.k!=='set'&&o.k!=='mile')).length,born=performance.now(),b=box=document.createElement('div');b.className='cheer';b.setAttribute('role','dialog');b.setAttribute('aria-label',d.h);if(d.g)b.dataset.g=d.g;
  b.innerHTML=`<div class="cbox"><canvas aria-hidden="true"></canvas><h2></h2><p></p><div class="row">${d.go?'<a class="btn"></a>':''}<button class="btn alt" type="button">Carry on</button></div></div>`;$('h2',b).textContent=d.h;$('p',b).textContent=d.p+(more?` You finished ${more} more ${more===1?'set':'sets'} too.`:'');if(d.go){const a=$('a',b);a.href=d.go[0];a.textContent=d.go[1];a.onclick=()=>setTimeout(shut)}document.body.append(b);tell(`${d.h}. ${$('p',b).textContent}`);
  Art.mount($('canvas',b),d.s,{mode:'play',now:1});Motion.go(b,[{opacity:0},{opacity:1}],{duration:260,easing:'ease'});const late=o.k==='mile'?500:1650;Motion.lines([$('h2',b),$('p',b),$('.row',b)],{wait:late,gap:90,t:520,y:18});
  if(!CALM)setTimeout(()=>{if(box!==b)return;const c=$('canvas',b).getBoundingClientRect(),x=c.x+c.width/2,y=c.y+c.height/2;Motion.burst(x,y,o.k==='set'?46:70,15,Math.PI*2);if(d.n)Motion.fireworks(d.n);else Motion.party()},late+80);
  const wait=ms=>{clearTimeout(timer);timer=setTimeout(shut,ms)};wait(d.t);const row=$('.row',b);row.onpointerenter=()=>clearTimeout(timer);row.onpointerleave=()=>wait(4e3);row.addEventListener('focusin',()=>clearTimeout(timer));
  b.onclick=e=>{if(!e.target.closest('a'))shut()};const key=e=>{if(performance.now()-born<500||/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key))return;if(e.key==='Escape'||!b.contains(e.target))shut()};addEventListener('keydown',key,true);off=()=>removeEventListener('keydown',key,true)}
 // one more question is right
 function hit(a,b){keep(run+1);const g=gains(a,b);if(g.length)setTimeout(()=>show(g),CALM?0:650);else if(run%5===0){const e=toast(`${run} in a row`);e.classList.add('hot');setTimeout(()=>Motion.from(e,24+Math.min(run,40),9),180)}}
 return{hit,miss:()=>keep(0),undo:()=>keep(Math.max(0,run-1)),gains,show,shut}
})();
addEventListener('pageshow',e=>{if(e.persisted)Cheer.shut()});
