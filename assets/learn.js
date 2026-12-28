// The tutorial of a topic. Each lesson has the idea, sometimes a moving drawing, a worked question that opens one step at a time, the usual mistake, then one to try.
function tutorial(box,n){
 const L=GPH.les[n]||[];if(!L.length)return null;
 const id=k=>`l${n}.${String(k+1).padStart(2,'0')}`,T=GPH.topics[n-1],wd=n===PRAC?'guide':'lesson',Wd=n===PRAC?'Guide':'Lesson';let at=-1;
 box.innerHTML=`<nav class="toc" aria-label="${Wd}s"><a class="toct" href="${GPH.page(n)}">${T.name}</a><p class="tocn"></p><ol>${L.map((e,k)=>`<li><a href="#learn-${k+1}"><i>${k+1}</i><span>${e.t}</span></a></li>`).join('')}</ol></nav><div class="les"></div>`;
 const les=$('.les',box),links=$$('.toc li a',box);
 function bars(){const m=GPH.learnt(),k=L.filter((e,i)=>m[id(i)]).length;links.forEach((a,i)=>{const on=!!m[id(i)];if(on&&!a.matches('.ok')&&at>=0)Motion.go($('i',a),[{transform:'scale(.6)'},{transform:'scale(1.35)',offset:.5},{transform:'none'}],{duration:480});a.classList.toggle('ok',on);a.setAttribute('aria-label',`${Wd} ${i+1}: ${$('span',a).textContent}${on?', done':''}`);i===at?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current')});$('.tocn',box).textContent=k===L.length?`All ${k} ${wd}s done`:k?`${k} of ${L.length} ${wd}s done`:`${L.length} ${wd}s`}
 function show(k){k=Math.max(0,Math.min(L.length-1,k));const was=at;at=k;const e=L[k],m=GPH.marks(),done=GPH.learnt()[id(k)],
   go=[...e.p.filter(i=>m[i]!==1),...e.p.filter(i=>m[i]===1)].slice(0,10).sort((a,b)=>e.p.indexOf(a)-e.p.indexOf(b));
  les.innerHTML=`<p class="lno">${Wd} ${k+1} of ${L.length}</p><h1>${e.t}</h1><div class="idea">${e.i}</div>${e.a?`<figure class="anim"><canvas data-a="${e.a[0]}" role="img" aria-label="${e.a[1]}"></canvas><div class="scrub"><button type="button" class="ln">Pause</button><input type="range" min="0" max="1" step="0.002" value="0" aria-label="Move through the drawing"></div><figcaption>${e.a[1]}</figcaption></figure>`:''}${e.f?`<figure class="fgw big">${e.f}</figure>`:''}`+
   e.w.map((w,j)=>`<section class="ex pt0"><h2>${e.w.length>1?`Worked question ${j+1}`:'Worked question'}</h2><div class="wq"><div class="qb">${w.q}</div>${w.f?`<figure class="fgw">${w.f}</figure>`:''}</div><ol class="steps" aria-live="polite">${w.s.map((s,i)=>`<li class="step pt0"><b class="sn" aria-hidden="true">${i+1}</b><div><p class="do">${s[0]}</p>${s[1]?`<p class="why">${s[1]}</p>`:''}${s[2]?`<div class="mt">${s[2]}</div>`:''}${s[3]?`<figure class="fgw">${s[3]}</figure>`:''}</div></li>`).join('')}</ol></section>`).join('')+
   `<div class="act nxt"><button class="btn" type="button"></button><button class="ln" type="button">Show every step</button></div>
   <div class="tail pt0"><div class="notes"><section class="wo"><h2>Watch out</h2>${e.x}</section>${e.k?`<section><h2>Exam tip</h2>${e.k}</section>`:''}</div><section class="turn"><h2>Your turn</h2><p class="sub">Cover the steps above, then try ${e.y.length>1?'these':'this'}.</p></section>
   <section class="prac"${go.length?'':' hidden'}><h2>Practice questions on this</h2><div class="chips">${go.map(i=>`<a class="chip l${GPH.info(i).l}${m[i]===1?' m1':''}" href="#${i}">${n===PRAC?'Question '+GPH.info(i).no:GPH.name(i)}</a>`).join('')}</div></section>
   <div class="act"><a class="btn" href="${k+1<L.length?`#learn-${k+2}`:GPH.page(n)}">${k+1<L.length?`Next ${wd}`:'Go to the questions'}</a>${k?`<a class="btn alt" href="#learn-${k}">${Wd} before</a>`:''}</div></div>`;
  // the questions to try. The lesson is done when all of them are right
  const right=new Set(),turn=$('.turn',les);e.y.forEach((q,j)=>{const c=card(q,{id:false,turn:1,marked:()=>{right.add(j);if(right.size===e.y.length)finish(k)}});if(e.y.length>1){const h=document.createElement('p');h.className='tq';h.textContent=`Question ${j+1}`;turn.append(h)}turn.append(c)});
  $$('.anim canvas',les).forEach(c=>{const s=Art.S[c.dataset.a],a=Art.mount(c,c.dataset.a,{mode:'play',q:1.5}),F=c.parentElement,b=$('button',F),r=$('input',F),put=()=>{const k=a.at();r.value=k;r.style.setProperty('--k',k*100+'%')};b.hidden=CALM;a.tick=put;put();b.onclick=()=>{const on=a.mode==='play';on?a.stop():a.play();b.textContent=on?'Play':'Pause'};r.oninput=()=>{a.seek(+r.value);r.style.setProperty('--k',r.value*100+'%');b.textContent='Play'}});
  const P=$$('.pt0',les),b=$('.nxt .btn',les),nxt=$('.nxt',les);let up=0;
  const label=()=>{const p=P[up];nxt.hidden=!p;if(p)b.textContent=p.matches('.tail')?'Now try one':p.matches('.ex')?'Next worked question':$('.sn',p).textContent==='1'?'Show step 1':'Next step'};
  const open=(p,wait=0)=>{p.hidden=false;if(p.matches('.step'))Motion.lines([$('.sn',p),...$('.sn+div',p).children],{wait,gap:90,t:420});else if(p.matches('.tail'))Motion.lines([...p.children],{gap:80});else Motion.lines([p]);Motion.draw(p,120)};
  P.forEach((p,i)=>{p.hidden=!done&&i>0});up=done?P.length:1;label();
  b.onclick=()=>{const p=P[up++];open(p);label();const to=nxt.hidden?p:nxt;to.scrollIntoView({block:nxt.hidden?'start':'nearest',behavior:CALM?'auto':'smooth'});if(nxt.hidden)$('input',p)?.focus({preventScroll:true})};
  $('.nxt .ln',les).onclick=()=>{P.slice(up).forEach(p=>{p.hidden=false});up=P.length;label()};
  bars();if(was!==k){if(was>=0)Motion.slide(les,k>was?26:-26);if($('.wq',les))Motion.draw($('.wq',les),80)}}
 function finish(k){if(!GPH.learn(id(k)))return;bars();const m=GPH.learnt();if(L.every((e,i)=>m[id(i)]))setTimeout(()=>Cheer.show([{k:'tut',n}]),CALM?0:700);else toast(`${Wd} ${k+1} done`)}
 // the first lesson that is not finished
 const first=()=>{const m=GPH.learnt(),i=L.findIndex((e,k)=>!m[id(k)]);return i<0?0:i};
 return{show,bars,first,size:L.length,get at(){return at}}}
