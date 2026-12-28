// Reading typed answers. Nothing here touches the page, so the tests can run every model answer through it.
const SUB='₀₁₂₃₄₅₆₇₈₉',SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const flatDigits=t=>t.replace(/[₀-₉]/g,c=>SUB.indexOf(c)).replace(/[−–—‐‑]/g,'-').replace(/[\u00a0\u202f\u2009]/g,' ');
const flatPowers=t=>t.replace(/[⁻⁺⁰¹²³⁴-⁹]+/g,x=>'^'+[...x].map(c=>c==='⁻'?'-':c==='⁺'?'':SUP.indexOf(c)).join(''));
// ---- units. Each one is a size and its powers of kg, m, s, A and °C
const Unit=(()=>{
 const B={g:[1e-3,1],m:[1,0,1],s:[1,0,0,1],A:[1,0,0,0,1],K:[1,0,0,0,0,1],'°C':[1,0,0,0,0,1],N:[1,1,1,-2],J:[1,1,2,-2],W:[1,1,2,-3],Pa:[1,1,-1,-2],C:[1,0,0,1,1],V:[1,1,2,-3,-1],'Ω':[1,1,2,-3,-2],Hz:[1,0,0,-1],T:[1,1,0,-2,-1],Bq:[1,0,0,-1],Sv:[1,0,2,-2],
  min:[60,0,0,1],h:[3600,0,0,1],day:[86400,0,0,1],year:[31536000,0,0,1],t:[1e3,1],l:[1e-3,0,3],Wh:[3600,1,2,-2],'%':[.01],count:[1],week:[604800,0,0,1],'':[1]};
 const PRE={G:1e9,M:1e6,k:1e3,c:1e-2,d:1e-1,m:1e-3,'µ':1e-6,n:1e-9},CAN={g:'kmµ',m:'kcdmµn',s:'mµn',A:'mµk',N:'kMm',J:'kMGmT',W:'kMGmT',Pa:'kM',C:'kmµn',V:'kMm','Ω':'kM',Hz:'kMGm',T:'mµ',Bq:'kMGT',Sv:'mµ',l:'m',Wh:'kMGT'};PRE.T=1e12;
 const N={};for(const b in B){N[b]=B[b];for(const p of CAN[b]||'')N[p+b]=[B[b][0]*PRE[p],...B[b].slice(1)]}
 const WORD={joule:'J',watt:'W',newton:'N',metre:'m',meter:'m',second:'s',sec:'s',gram:'g',gramme:'g',ampere:'A',amp:'A',volt:'V',ohm:'Ω',coulomb:'C',pascal:'Pa',hertz:'Hz',tesla:'T',becquerel:'Bq',sievert:'Sv',minute:'min',min:'min',hour:'h',hr:'h',day:'day',year:'year',yr:'year',tonne:'t',litre:'l',liter:'l',percent:'%',kelvin:'K',celsius:'°C',centigrade:'°C',degree:'°C',deg:'°C',count:'count',nuclei:'count',nucleus:'count',proton:'count',neutron:'count',electron:'count',decay:'count',week:'week'},PW={giga:'G',mega:'M',kilo:'k',centi:'c',deci:'d',milli:'m',micro:'µ',nano:'n',tera:'T'},low={};
 // small letters are fine where they can only mean one unit: kj, KJ, pa, hz. mw and MW stay different
 for(const u in N){const l=u.toLowerCase();low[l]=l in low&&low[l]!==u?null:u}
 function name(w){if(w in N)return w;let l=w.toLowerCase();if(l==='kwh')return'kWh';if(l==='mhz')return w[0]+'Hz';for(const x of[l,l.replace(/s$/,'')]){if(x in WORD)return WORD[x];for(const p in PW)if(x.startsWith(p)&&x.slice(p.length)in WORD&&PW[p]+WORD[x.slice(p.length)]in N)return PW[p]+WORD[x.slice(p.length)]}
  if(/^K[A-Z]?[a-z]*$/.test(w)&&'k'+w.slice(1)in N)return'k'+w.slice(1);if(/^k[a-z]+$/i.test(w)&&low[l]&&low[l][0]==='k')return low[l];if(/^[mM]/.test(w)&&w.length>1&&w[0]+w.slice(1).toUpperCase()in N)return w[0]+w.slice(1).toUpperCase();return low[l]||null}
 // one run of letters can be two units: Nm, kgm, As
 function split(w){if(w in N)return[w];const a=/^[A-Z][a-z]$/.test(w)&&w[0]in N&&w[1]in N?null:name(w);if(a)return[a];for(let i=w.length-1;i>0;i--){const x=w.slice(0,i)in N?w.slice(0,i):null,y=w.slice(i)in N?w.slice(i):null;if(x&&y)return[x,y]}const z=name(w);return z?[z]:null}
 function read(t){let s=flatPowers(flatDigits(t)).replace(/[μ]/g,'µ').replace(/Ω|Ω/g,'Ω').replace(/º|˚/g,'°').replace(/%/g,' percent ').replace(/\bu(?=(?:m|s|A|C|g|Sv|T)\b)/g,'µ').replace(/\bmicrons?\b/gi,'µm').trim();if(!s)return null;
  s=s.replace(/degrees?\s*(c(elsius|entigrade)?|C)\b/gi,'°C').replace(/°\s*c?(?![a-z])/gi,' °C ').replace(/\bcubic\s+([a-z]+)/gi,'$1^3').replace(/\bsquare\s+([a-z]+)/gi,'$1^2').replace(/\bsquared\b/gi,'^2').replace(/\bcubed\b/gi,'^3').replace(/\bcounts?\s+(?:a|each|every)\s+/gi,'count / ').replace(/\bcps\b/gi,'count / s').replace(/\bcpm\b/gi,'count / min').replace(/\bhalf[- ]?li(?:fe|ves)\b/gi,'count').replace(/\bper\b/gi,'/').replace(/[·•⋅×*.]/g,' ').replace(/[[\]{}]/g,'')
   .replace(/\bms(?=\s*\^?\s*-)/g,'m s').replace(/([A-Za-z])-(?=[A-Za-z])/g,'$1 ').replace(/([A-Za-zΩ])\s*-\s*(\d)/g,'$1^-$2').replace(/([A-Za-zΩ])(\d)/g,'$1^$2');
  const k=s.match(/°C|[A-Za-zΩµ]+|\^\s*-?\d+|[/()]|\S/g)||[];let f=1,d=[0,0,0,0,0],sg=1,had=false;
  for(let i=0;i<k.length;i++){const c=k[i];if(c==='/'){sg=-1;continue}if(c==='('||c===')')continue;const u=c==='°C'?['°C']:/^[A-Za-zΩµ]+$/.test(c)?split(c):null;if(!u)return null;let e=1;if(k[i+1]?.[0]==='^')e=+k[++i].slice(1).trim();
   u.forEach((x,j)=>{const n=(j===u.length-1?e:1)*sg,q=N[x];f*=q[0]**n;for(let m=0;m<5;m++)d[m]+=(q[m+1]||0)*n});had=true}
  return had?{f,d}:null}
 return{read,same:(a,b)=>a.d.every((x,i)=>x===b.d[i])}})();
// ---- sums: 3/4, 2.5, 4.5 × 10^-6, √(2 × 9)
function sumOf(s){if(!s||!/^[\d.+\-*/^()√π\s]+$/.test(s))return NaN;
 const k=s.match(/\d+\.?\d*|\.\d+|[+\-*/^()√π]/g)||[];if(k.join('')!==s.replace(/\s/g,''))return NaN;let i=0;
 const sum=()=>{let v=prod();while(k[i]==='+'||k[i]==='-')v=k[i++]==='+'?v+prod():v-prod();return v};
 const prod=()=>{let v=neg();for(;;){if(k[i]==='*'){i++;v*=neg()}else if(k[i]==='/'){i++;v/=neg()}else if(i<k.length&&(/[(√π]/.test(k[i][0])||/[\d.]/.test(k[i][0])&&/[)π]/.test(k[i-1])))v*=pow();else return v}};
 const neg=()=>k[i]==='-'?(i++,-neg()):k[i]==='+'?(i++,neg()):pow();
 const pow=()=>{const v=atom();if(k[i]==='^'){i++;return v**neg()}return v};
 const atom=()=>{const c=k[i++];if(c==='('){const v=sum();if(k[i++]!==')')throw 0;return v}if(c==='√')return Math.sqrt(atom());if(c==='π')return Math.PI;if(c===undefined||!/[\d.]/.test(c[0]))throw 0;return +c};
 try{const v=sum();return i===k.length&&Number.isFinite(v)?v:NaN}catch(e){return NaN}}
// the number, the unit that was typed after it, and how many significant figures it shows [fewest, most]
function readAnswer(t){
 let s=flatPowers(flatDigits(t)).trim().replace(/^(about|approximately|approx\.?|roughly|~|≈|=)\s*/i,'').replace(/^(?:[A-Za-zΔδθΘλρµηΩ][A-Za-zΔθ_]{0,2}|speed|energy|power|efficiency|mass|height|time|extension|current|charge(?: flow)?|resistance|total resistance|potential difference|voltage|p\.?d\.?|frequency|density|pressure|new pressure|volume|new volume|constant|specific latent heat|specific heat capacity|latent heat|temperature(?: change)?|activity|count(?: rate)?|half[- ]life|dose|thickness|depth|width|length|area|(?:resultant |braking |average |mean |total )?force|resultant|weight|upthrust|tension|(?:resultant |total )?moment|(?:total |change in )?momentum|acceleration|deceleration|(?:final |initial |change in )?velocity|(?:average |mean |final |initial )speed|(?:stopping |braking |thinking |total )?distance|displacement|work(?: done)?|spring constant|compression|angle(?: of (?:incidence|reflection|refraction))?|direction|wavelength|wave ?speed|speed of (?:sound|light|the wave)|(?:time )?period|amplitude|magnification|(?:image|object) height|height of (?:the )?(?:image|object)|focal length|uncertainty|mean|percentage)\s*=\s*/i,'').replace(/^[×✕xX]\s*(?=[\d.])/,'').replace(/(\d)\s*[×✕xX]\s*$/,'$1').replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/(\d) (?=\d{3}(?!\d))/g,'$1');
 s=s.replace(/sqrt|root/gi,'√').replace(/\bpi\b/gi,'π').replace(/[×✕]|\*/g,'*').replace(/÷/g,'/').replace(/(\d)\s*[xX]\s*(?=\d)/g,'$1*').replace(/(\d)[eE]([+-]?\d+)/g,'$1*10^$2').replace(/(\*\s*10)\s*(-\s*\d+)/g,'$1^$2').replace(/\^\s*\((-?\d+)\)/g,'^$1').replace(/\s*\.$/,'');
 let n=(s.match(/^[\d.+\-*/^()√π\s]*/)||[''])[0],u=s.slice(n.length);const m=n.match(/[/(\s]+$/);if(m){n=n.slice(0,-m[0].length);u=m[0]+u}u=u.trim().replace(/^\((.*)\)$/,'$1');
 const v=sumOf(n),a=n.replace(/\*\s*10\s*\^.*$/,'').trim().match(/^[+-]?(\d*)(\.?)(\d*)$/);let g=null;if(a&&(a[1]||a[3])){const d=(a[1]+a[3]).replace(/^0+/,'');g=[a[2]?d.length:d.replace(/0+$/,'').length,d.length]}
 return{v,u,g}}
// p.v the answers, p.e how far out is fine, p.U the unit, p.nu 1 when the unit must be typed, p.g significant figures asked for
// ok, near (rounding), sf, sign, ten (a power of ten out), unit, nou (no unit typed), no, bad
function judgeNumbers(p,texts){const ang=p.U==='°',goal=p.U&&!ang?Unit.read(p.U):{f:1,d:[0,0,0,0,0]};
 const each=texts.map((t,i)=>{const r=readAnswer(t),b=p.v[i];let v=r.v;if(Number.isNaN(v))return'bad';const fit=x=>Math.abs(x-b)<=p.e*1.0001+1e-9*Math.abs(b);
  // a plain number can be followed by what was counted: 1500 layers, 6 alpha particles, 2.5 times, 8 fissions each second
  // an angle: 40, 40°, 40 degrees, 40° to the vertical
  if(ang&&r.u){if(!/^(?:°|º|˚|degrees?\b|deg\b)(?!\s*[cC](?:\b|elsius))/i.test(r.u.trim()))return'badu';r.u=''}
  if(r.u&&!p.U){const w=r.u.trim().replace(/\s*(?:per|each|every|a|\/)\s*(?:second|sec|s)$/i,'');if(!w||/^[a-z][a-z\- ]{3,}$/i.test(w)&&!Unit.read(w))r.u=''}
  if(r.u){let u=Unit.read(r.u);if(u&&goal.d[4]&&!Unit.same(u,goal)){const c=Unit.read(r.u.replace(/C(?![a-z])/,'°C'));if(c&&Unit.same(c,goal))u=c}if(!u)return'badu';if(!Unit.same(u,goal))return'unit';const raw=v;v=v*u.f/goal.f;if(!fit(v)&&fit(raw)&&Math.abs(u.f/goal.f-1)>1e-9)return'unit'}else if(p.nu&&fit(v))return'nou';
  if(p.z)v=Math.abs(v);const c=p.z?Math.abs(b):b;if(Math.abs(v-c)<=p.e*1.0001+1e-9*Math.abs(c)||p.r&&p.r.some(x=>Math.abs(v-x)<=1e-9*Math.abs(x))){if(p.g&&!(r.g&&r.g[0]<=p.g&&r.g[1]>=p.g&&Math.abs(v-c)<=1e-6*Math.abs(c)))return'sf';return'ok'}
  if(b&&Math.abs(v+b)<=1e-9*Math.abs(b))return'sign';const x=v/b;if(x>0){const l=Math.log10(x),q=Math.round(l);if(q&&Math.abs(l-q)<.0045&&Math.abs(q)<13)return'ten'}
  return Math.abs(v-b)<=.02*Math.abs(b)||[1,2,3].some(k=>v!==b&&(v%1||Math.abs(b)>=1000)&&+v.toPrecision(k)===+(+b).toPrecision(k)&&Math.abs(v-b)<.06*Math.abs(b))?'near':'no'});
 const o=['bad','badu','no','ten','unit','nou','sign','sf','near'];return{r:o.find(x=>each.includes(x))||'ok',each}}
// ---- equations. P = E/t, E = P × t and "energy = power x time" are the same one. Tried with numbers, so any correct form is accepted
const Eq=(()=>{
 // q: {s: the subject, e: the rest, w: {words: symbol}}
 function parse(t,q){const syms=[...new Set(Object.values(q.w))].sort((a,b)=>b.length-a.length),words=Object.keys(q.w).sort((a,b)=>b.length-a.length);let s=flatPowers(flatDigits(t)).replace(/½/g,'(0.5)').replace(/×|✕/g,'*').replace(/÷/g,'/').replace(/∆/g,'Δ').replace(/[{}_[\]]/g,'').replace(/\bsquared\b/gi,'^2').replace(/\bdivided by\b|\bover\b/gi,'/').replace(/\btimes\b|\bmultiplied by\b/gi,'*').replace(/√|sqrt/g,'√'),o='',i=0;
  while(i<s.length){const r=s.slice(i),w=words.find(w=>w.length>2&&r.toLowerCase().startsWith(w)&&!/[a-z]/i.test(r[w.length]||'')),y=syms.find(y=>r.startsWith(y))||syms.find(y=>r.toLowerCase().startsWith(y.toLowerCase())&&syms.filter(z=>z.toLowerCase()===y.toLowerCase()).length===1);if(w){o+='<'+q.w[w]+'>';i+=w.length}else if(y){o+='<'+y+'>';i+=y.length}else if(/[xX]/.test(r[0])&&/^[xX]\s*[<\w(√Δρθλ]/.test(r)){o+='*';i++}else{o+=r[0];i++}}
  return o}
 const run=(s,V)=>{let bad=false;const x=s.replace(/<([^>]+)>/g,(m,k)=>{if(!(k in V))bad=true;return'('+V[k]+')'});return bad?NaN:sumOf(x.replace(/\)\s*(?=[\d.(√])/g,')*').replace(/(\d)\s*(?=\()/g,'$1*'))};
 function judge(t,q){const Y=new Set(Object.values(q.w));
  if(Y.has('Δv')){t=t.replace(/change in momentum/gi,'(m*Δv)').replace(/\(?\s*final (?:velocity|speed)\s*[-−–]\s*initial (?:velocity|speed)\s*\)?/gi,'(Δv)').replace(/\(\s*m\s*v\s*[-−–]\s*m\s*u\s*\)|\bm\s*v\s*[-−–]\s*m\s*u\b/gi,'(m*Δv)').replace(/\(?(?<![a-z])v\s*[-−–]\s*u(?![a-z])\)?/gi,'(Δv)').replace(/(?<![a-zΔ∆])delta\s*/gi,'Δ')}
  if(Y.has('Δt'))t=t.replace(/(?<![a-zΔ∆])t(?![a-z])/gi,'Δt');
  if(q.s==='p'&&Y.has('ρ')&&!/ρ|rho|density/i.test(t)&&t.includes('=')){const h=t.split('=');t=h.map(x=>/^\s*(?:p|pressure)\s*$/i.test(x)?x:/^[\s\d()*×/÷.phgx]+$/i.test(x)?x.replace(/p/gi,'ρ'):x).join('=')}
  if(q.s==='ρ')t=t.replace(/(^|[^a-uw-z])[pP](?![a-uw-z])/g,'$1ρ');if(q.s==='constant'&&/^p1v1=p2v2$/.test(flatDigits(t).toLowerCase().replace(/[\s_*×{}]|(?<=\d)x(?=v)/g,'')))return'ok';const p=parse(t,q).split('=');if(p.length!==2||p.some(x=>!x.trim()))return'bad';const S=[...new Set(Object.values(q.w))].filter(y=>y!==q.s);let ok=true;
  for(let r=0;r<4;r++){const V={};S.forEach((y,i)=>V[y]=1.3+((r+1)*(i+2)*.737)%3.1);V[q.s]=run(parse(q.e,q),V);const a=run(p[0],V),b=run(p[1],V);if(Number.isNaN(a)||Number.isNaN(b))return'bad';if(Math.abs(a-b)>1e-7*Math.abs(a))ok=false;V[q.s]*=1.37;if(ok&&Math.abs(run(p[0],V)-run(p[1],V))<1e-7)return'no'}return ok?'ok':'no'}
 return{judge}})();
// ---- words. ok, near (one or two letters out), no
const plainWord=t=>t.toLowerCase().replace(/α/g,' alpha ').replace(/β/g,' beta ').replace(/γ/g,' gamma ').replace(/[−–—-]/g,' ').replace(/[^a-z0-9() ]/g,' ').replace(/\s+/g,' ').replace(/\b(infra|ultra|micro) (?=red|violet|sound|wave)/g,'$1').replace(/\bxray/g,'x ray').trim().replace(/^(an?|the|it is|its) /,'').replace(/\bcolor/g,'colour').replace(/\bmeter/g,'metre').replace(/\buv\b/,'ultraviolet').replace(/\bir\b/,'infrared').replace(/(?<=.) (?:energy )?stores?$/,'');
function lev(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
// physics words that look alike but mean different things. One is never a spelling mistake for the other
const LEX=new Set('proton photon neutron electron positron electric electronic reflection refraction diffraction reflect refract reflected refracted conduction convection conductor convector radiation fission fusion alpha beta gamma mass weight speed velocity distance displacement current charge voltage volt volume vapour density melting freezing boiling condensing condensation sublimation evaporation increase increases increased decrease decreases decreased renewable nonrenewable non kinetic elastic gravitational magnetic chemical nuclear thermal internal potential series parallel transverse longitudinal amplitude frequency wavelength period attract attraction repel repulsion concave convex converging diverging real virtual upright inverted induced permanent solenoid step up down primary secondary live neutral earth direct alternating accurate precise random systematic independent dependent control solid liquid gas heating cooling faster slower higher lower infrared ultraviolet microwave microwaves radio isotope ion motor generator useful wasted p s ultrasound infrasound absorb absorbs absorbed absorption emit emits emitted emission transmit transmits transmitted transmission reflects refracts compression compressions rarefaction rarefactions specular diffuse transparent translucent opaque magnified enlarged diminished incidence perpendicular'.split(' '));
function judgeWord(t,acc){const a=plainWord(t);if(!a)return'bad';const L=acc.map(plainWord);if(L.includes(a))return'ok';const A=a.split(' ');return L.some(b=>{const Bw=b.split(' ');return b.length>4&&lev(a,b)<=(b.length>11?2:1)&&!A.some(w=>LEX.has(w)&&![w,w+'s',w.replace(/s$/,'')].some(x=>Bw.includes(x)))&&(A.length===Bw.length||a.replace(/ /g,'')===b.replace(/ /g,''))})?'near':'no'}
if(typeof module!=='undefined')module.exports={Unit,readAnswer,judgeNumbers,Eq,judgeWord};
