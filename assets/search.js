document.addEventListener('DOMContentLoaded',async()=>{
 const f=$('.find'),out=$('.hits'),say=$('.found');say.textContent='Loading the questions.';try{await GPH.need(GPH.live().map(t=>t.n))}catch(e){say.textContent=e.message;return}
 const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return flatDigits(d.textContent).replace(/\s+/g,' ').toLowerCase()};
 const all=GPH.live().flatMap(t=>GPH.data[t.n].q.map(q=>({q,s:`${t.name.toLowerCase()} ${LV[q.l].toLowerCase()} ${plain(q.q+' '+q.p.map(p=>p.t+' '+(p.o||[]).join(' ')).join(' '))}${q.r?' practical':''}`})));let w=0;
 function go(){const k=f.value.trim().toLowerCase().split(/\s+/).filter(Boolean);history.replaceState(null,'',k.length?'#'+encodeURIComponent(f.value.trim()):location.pathname);if(!k.length){say.textContent=`Search all ${GPH.total().toLocaleString('en-GB')} questions by word or level.`;out.replaceChildren();return}
  const look=K=>all.filter(x=>K.every(z=>x.s.includes(z)));let r=look(k);if(!r.length)r=look(k.map(z=>z.length>6?z.replace(/iz(?=ing|ed|e|ation)/,'is').replace(/(ation|ing|ed|es|s|e)$/,''):z));say.textContent=r.length?`${r.length.toLocaleString('en-GB')} ${r.length===1?'question':'questions'}${r.length>60?', showing the first 60':''}`:'Nothing found. Try a shorter word.';
  out.innerHTML=r.slice(0,60).map(({q})=>`<li><a href="${GPH.link(q.i)}"><div class="w">${q.T===PRAC?`${GPH.name(q.i)}, ${LV[q.l].toLowerCase()}`:`${GPH.topics[q.T-1].name}, ${LV[q.l].toLowerCase()} ${q.n}`}</div>${q.q||q.p[0].t}</a></li>`).join('');Motion.lines($$('li',out).slice(0,8),{y:6,gap:20,t:220})}
 f.oninput=()=>{clearTimeout(w);w=setTimeout(go,140)};f.value=decodeURIComponent(location.hash.slice(1));go();f.focus();
});
