'use strict';
const $=id=>document.getElementById(id),app=$('app'),crumb=$('crumb'),LEARN=25,SIZES=[10,20,25,30,50];
let D=window.SC300,ses=null,armed=false,tick=null;
const KEY='sc300-oefenen';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const st=Object.assign({mode:'practice',mix:false,old:true,size:25,theme:'system',rate:2,r:{},log:[],days:{},cur:null},load());
if(st.mode==='leren')st.mode='learn';if(st.mode==='oefenen')st.mode='practice';
for(const n in st.r)if(typeof st.r[n]==='number')st.r[n]={g:st.r[n]?1:0,b:st.r[n]?0:1,l:st.r[n]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const theme=()=>{const t=st.theme;if(t==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;$('theme').value=t};
$('theme').onchange=e=>{st.theme=e.target.value;save();theme()};theme();

const el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a.startsWith('on'))e[a]=p[a];else if(a==='class')e.className=p[a]||'';else if(p[a]!==false&&p[a]!=null)e.setAttribute(a,p[a]===true?'':p[a])}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lastOrder={};
function mixOpts(q){
  if(q.o.length===2&&q.o[0][1]==='Yes')return q.o;
  let o,k;do{o=shuffle(q.o);k=o.map(x=>x[0]).join('')}while(k===lastOrder[q.n]||k===q.o.map(x=>x[0]).join(''));
  lastOrder[q.n]=k;return o}
const pool=()=>D.q.filter(q=>st.old||!q.old);
const isLearn=()=>st.mode==='learn';
const size=()=>isLearn()?LEARN:st.size;
const sets=()=>{const p=pool(),z=size(),r=[];for(let i=0;i<p.length;i+=z)r.push(p.slice(i,i+z));return r};
const last=q=>st.r[q.n]?st.r[q.n].l:null;
const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const dur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const seg=(cls,label,opts,cur,set)=>el('div',{class:'seg '+cls,role:'group','aria-label':label},opts.map(([v,t])=>el('button',{'aria-pressed':String(cur===v),onclick:()=>{set(v);save();home()}},t)));
const bar=(g,b,t)=>el('div',{class:'bar'},el('i',{style:`width:${g/t*100}%`}),el('i',{style:`width:${b/t*100}%`}));

/* ---------- start screen ---------- */
function home(){
  hush();clearInterval(tick);ses=null;crumb.textContent='';app.replaceChildren();
  const P=pool(),wrong=P.filter(q=>last(q)===0),done=P.filter(q=>last(q)!=null).length,c=st.cur;
  const chk=(k,t)=>{const i=el('input',{type:'checkbox',onchange:e=>{st[k]=e.target.checked;save();home()}});i.checked=st[k];return el('label',{},i,t)};
  if(c){const n=c.ns.filter(x=>c.a[x]&&c.a[x].done).length;
    app.append(el('div',{class:'card resume'},el('p',{},el('b',{},'Unfinished session'),el('br'),el('span',{class:'mut'},`${c.name}, ${n} of ${c.ns.length} answered`)),
      el('button',{class:'btn',onclick:()=>{st.cur=null;save();home()}},'Discard'),el('button',{class:'btn p',onclick:resume},'Resume')))}
  app.append(el('h1',{},'Choose a set'),
    el('p',{class:'mut'},isLearn()?'You see each question together with the answer and the explanation.':'You pick an answer first and then see whether it is correct.'),
    seg('main-seg','Mode',[['learn','Learn'],['practice','Practice']],st.mode,v=>st.mode=v),
    !isLearn()?el('div',{class:'field'},el('span',{},'Questions per session'),seg('','Questions per session',SIZES.map(n=>[n,String(n)]),st.size,v=>st.size=v)):'',
    el('div',{class:'opts'},chk('mix','Shuffle question order'),chk('old','Include retired topics (Permissions Management)')),
    el('p',{class:'mut'},`${done} of ${P.length} questions practiced, ${wrong.length} to review.`));
  const z=Math.min(size(),P.length),R=el('div',{class:'row big',style:'margin:0 0 20px'},
    el('button',{class:'btn p',onclick:()=>start(shuffle(P).slice(0,z),'Random')},`${z} random questions`),
    el('button',{class:'btn',disabled:!wrong.length,onclick:()=>start(shuffle(wrong).slice(0,z),'Review mistakes')},`Review mistakes (${wrong.length})`),
    el('button',{class:'btn',onclick:()=>start(P.filter(q=>q.f&&q.f.st!=='N'),'Corrected answers')},'Corrected answers'));
  const g=el('div',{class:'sets'});
  sets().forEach((s,i)=>{const ok=s.filter(q=>last(q)===1).length,no=s.filter(q=>last(q)===0).length;
    g.append(el('button',{class:'set',onclick:()=>start(s,'Set '+(i+1))},el('b',{},'Set '+(i+1)),el('small',{},s.length>1?`Questions ${s[0].n}–${s[s.length-1].n}`:`Question ${s[0].n}`),
      el('div',{title:`${ok} correct, ${no} wrong, ${s.length-ok-no} open`},bar(ok,no,s.length))))});
  app.append(R,g)}

/* ---------- progress ---------- */
function streak(){let n=0,d=new Date();if(!st.days[today(d)])d.setDate(d.getDate()-1);while(st.days[today(d)]){n++;d.setDate(d.getDate()-1)}return n}
function progress(){
  hush();clearInterval(tick);ses=null;crumb.textContent='';window.scrollTo(0,0);
  const A=D.q,seen=A.filter(q=>last(q)!=null),ok=seen.filter(q=>last(q)===1).length;
  let g=0,b=0;for(const n in st.r){g+=st.r[n].g;b+=st.r[n].b}
  const box=(v,t)=>el('div',{},el('b',{},v),el('span',{},t)),td=st.days[today()]||0;
  const weak=A.filter(q=>st.r[q.n]&&st.r[q.n].b).sort((x,y)=>(last(x)-last(y))||(st.r[y.n].b-st.r[x.n].b)).slice(0,10);
  const line=q=>{const t=(q.q.filter(b=>b.t).pop()||{t:''}).t,m=q.q.filter(b=>b.t&&/^You need/.test(b.t))[0];const s=(m||{t}).t;return s.length>110?s.slice(0,107)+'…':s};
  app.replaceChildren(el('h1',{},'Progress'),el('p',{class:'mut'},'Saved in this browser on this device.'),
    el('div',{class:'stats'},box(`${seen.length}/${A.length}`,'questions practiced'),box(pct(g,g+b),'correct answers overall'),box(String(td),'answered today'),box(plural(streak(),'day'),'current streak')),
    bar(ok,seen.length-ok,A.length),el('p',{class:'mut',style:'margin-top:8px'},`Last attempt: ${ok} correct, ${seen.length-ok} wrong, ${A.length-seen.length} not practiced yet.`),
    el('h2',{},'Sessions'),st.log.length?el('table',{},el('tr',{},el('th',{},'Date'),el('th',{},'Session'),el('th',{class:'n'},'Score'),el('th',{class:'n hide-s'},'Skipped'),el('th',{class:'n'},'Time')),
      st.log.slice(0,20).map(l=>el('tr',{},el('td',{},new Date(l.d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})),el('td',{},l.n),el('td',{class:'n'},`${l.g}/${l.t} (${pct(l.g,l.t)})`),el('td',{class:'n hide-s'},String(l.s)),el('td',{class:'n'},dur(l.x))))):el('p',{class:'mut'},'Finish a practice session and it shows up here.'),
    el('h2',{},'Most missed questions'),weak.length?el('table',{},el('tr',{},el('th',{},'No.'),el('th',{},'Question'),el('th',{class:'n'},'Wrong'),el('th',{class:'n'},'Correct')),
      weak.map(q=>el('tr',{},el('td',{},String(q.n)),el('td',{},line(q)),el('td',{class:'n'},String(st.r[q.n].b)),el('td',{class:'n'},String(st.r[q.n].g))))):el('p',{class:'mut'},'No mistakes recorded yet.'),
    el('div',{class:'row big'},el('button',{class:'btn p',disabled:!weak.length,onclick:()=>{st.mode='practice';save();start(weak,'Most missed')}},'Practice these'),el('button',{class:'btn',onclick:home},'Back to sets'),
      el('button',{class:'btn',onclick:()=>{if(armed){st.r={};st.log=[];st.days={};st.cur=null;save();armed=false}else armed=true;progress()}},armed?'Are you sure? Click again to reset':'Reset progress')))}

/* ---------- read aloud (Learn) ---------- */
const synth=window.speechSynthesis,RATES=[1,1.25,1.5,1.75,2];
let rd={on:false,k:0,id:0,err:''},wake=null;
const awake=async on=>{try{if(on&&!wake){wake=await navigator.wakeLock.request('screen');wake.onrelease=()=>wake=null;if(!rd.on)wake.release()}else if(!on&&wake)wake.release()}catch(e){}};
// Short pieces: some browsers cut off long speech, and pausing resumes at the current piece.
const pieces=t=>t.replace(/https?:\/\/\S+/g,'link').replace(/^\s*(?:[•✔◦-]|o(?=\s|[A-Z]))\s*/,'').split(/(?<=[.!?:;])\s+/).flatMap(s=>s.match(/\S[\s\S]{0,199}(?=\s|$)|\S{1,200}/g)||[]);
function script(q){
  const f=q.f,text=b=>(b||[]).filter(x=>x.t).map(x=>x.t),pics=b=>(b||[]).some(x=>x.i),out=['Question '+(ses.i+1)+'.',...text(q.q)];
  if(pics(q.q))out.push('There is an exhibit on the screen.');
  out.push('Answer.');
  if(q.o)out.push(...q.o.filter(o=>q.a.includes(o[0])).map(o=>o[1]));
  else if(q.yn)out.push(...[...q.yn].map((v,j)=>'Statement '+(j+1)+': '+(v==='Y'?'Yes':'No')+'.'));
  else if(f&&f.now)out.push(f.now);
  else{out.push(...text(q.s));if(pics(q.s))out.push('The answer is in the image on the screen.')}
  if(f&&f.now&&(q.o||q.yn))out.push(f.now);
  // The explanations are in Dutch, the rest is in English.
  const nl=f&&f.why?[f.why]:[],tag=(a,l)=>a.flatMap(pieces).map(t=>({t,l}));
  if(text(q.e).length)nl.push('Uitleg.',...text(q.e));
  return [...tag(out,'en'),...tag(nl,'nl')]}
const LANG={en:'en-US',nl:'nl-NL'};
const voice=l=>{const v=synth.getVoices().filter(x=>x.localService&&x.lang.toLowerCase().startsWith(l));return v.find(x=>x.lang.replace('_','-')===LANG[l])||v[0]||null};
function hush(){rd.on=false;rd.k=0;rd.id++;rd.err='';if(synth)synth.cancel();awake(false)}
function say(){
  const id=++rd.id,P=script(ses.list[ses.i]);synth.cancel();
  const step=()=>{
    if(id!==rd.id)return;
    if(rd.k>=P.length){rd.k=0;if(ses.i<ses.list.length-1)return go(ses.i+1);hush();return drawReader()}
    const u=rd.u=new SpeechSynthesisUtterance(P[rd.k].t),l=P[rd.k].l,v=voice(l);u.lang=v?v.lang:LANG[l];if(v)u.voice=v;u.rate=st.rate;
    u.onend=()=>{if(id===rd.id){rd.k++;step()}};
    u.onerror=()=>{if(id===rd.id){hush();rd.err='This browser could not read the text aloud.';drawReader()}};
    synth.speak(u)};
  step()}
function toggleRead(){rd.err='';rd.on=!rd.on;awake(rd.on);if(rd.on)say();else{rd.id++;synth.cancel()}drawReader()}
function drawReader(){const h=$('reader');if(!h)return;
  if(!synth)return h.replaceChildren(el('span',{class:'mut'},'This browser cannot read text aloud.'));
  const focus=document.activeElement&&document.activeElement.id==='read';
  const s=el('select',{onchange:e=>{st.rate=+e.target.value;save();if(rd.on)say()}},RATES.map(r=>el('option',{value:r},r+'x')));s.value=String(st.rate);
  h.replaceChildren(el('button',{class:'btn p',id:'read',onclick:toggleRead},rd.on?'Pause':rd.k?'Continue reading':'Read aloud'),el('label',{},'Speed ',s),
    el('span',{class:'mut',role:'status'},rd.err||(rd.on?'Continues with the next question by itself.':'')));
  if(focus)$('read').focus()}

/* ---------- a session ---------- */
const keep=()=>{if(ses&&!isLearn()){st.cur={name:ses.name,ns:ses.list.map(q=>q.n),i:ses.i,x:ses.x,a:ses.a};save()}};
function clock(){clearInterval(tick);if(!isLearn())tick=setInterval(()=>{if(document.hidden)return;ses.x++;const t=$('time');if(t)t.textContent=dur(ses.x);if(ses.x%15===0)keep()},1000)}
function start(list,name){armed=false;if(!list.length)return;hush();
  ses={name,list:st.mix?shuffle(list):list,i:0,a:{},x:0};window.scrollTo(0,0);clock();show()}
function resume(){const c=st.cur,by=new Map(D.q.map(q=>[q.n,q]));st.mode='practice';
  ses={name:c.name,list:c.ns.map(n=>by.get(n)).filter(Boolean),i:c.i,a:c.a,x:c.x||0};clock();show()}
function state(q){return ses.a[q.n]||(ses.a[q.n]={pick:[],yn:[],done:false,ok:null,open:false,order:q.o?mixOpts(q):null})}

function body(items){return el('div',{class:'body'},items.map(b=>{
  if(b.i){const s=D.img[b.i];return el('img',{src:s,alt:'Exhibit from the question. Click to enlarge.',style:`width:${Math.round(b.w*1.45)}px`,onclick:()=>zoom(s)})}
  const l2=/^(o (?=\S)|o(?=[A-Z])|- )/.test(b.t),li=/^[•✔]/.test(b.t);
  return el('p',{class:l2?'l2':li?'li':null},l2?b.t.replace(/^o ?/,'◦ '):b.t.replace(/^•\s*/,'• '))}))}
function zoom(s){const d=el('dialog',{onclick:()=>d.close(),onclose:()=>d.remove()},el('img',{src:s,alt:''}));document.body.append(d);d.showModal()}

const count=()=>{let g=0,b=0;for(const q of ses.list){const a=ses.a[q.n];if(a&&a.done)a.ok?g++:b++}return[g,b]};
function show(){
  const {list,i}=ses,q=list[i],a=state(q),learn=isLearn(),rev=learn||a.done,y=window.scrollY;keep();
  crumb.textContent=ses.name+(learn?' · Learn':' · Practice');app.replaceChildren();
  if(!learn){const[g,b]=count();app.append(el('div',{class:'trk'},bar(g,b,list.length),el('p',{},el('span',{},`${g+b} of ${list.length} answered`),el('span',{class:'g'},`${g} correct`),el('span',{class:'r'},`${b} wrong`),el('span',{},`Score ${pct(g,g+b)}`),el('span',{id:'time'},dur(ses.x)))))}
  const nav=el('div',{class:'nav'},list.map((x,j)=>{const s=ses.a[x.n];return el('button',{class:(j===i?'cur ':'')+(!learn&&s&&s.done?(s.ok?'ok':'no'):''),'aria-label':'Go to question '+(j+1),'aria-current':j===i&&'step',onclick:()=>go(j)},String(j+1))}));
  app.append(nav);const cu=nav.children[i];nav.scrollLeft=cu.offsetLeft-nav.offsetLeft-nav.clientWidth/2+20;
  if(learn){app.append(el('div',{class:'reader',id:'reader'}));drawReader()}
  const c=el('div',{class:'card'});app.append(c);
  c.append(el('div',{class:'top'},`Question ${i+1} of ${list.length}`,el('span',{class:'sp'}),`No. ${q.n} in the PDF`));
  if(q.old)c.append(el('div',{class:'note',style:'margin:0 0 14px'},el('b',{},'Retired topic'),el('p',{},'Permissions Management no longer exists and is not in the current study guide.')));
  if(q.case)c.append(el('details',{style:'margin:0 0 14px;border:0;padding:0'},el('summary',{},'Read the case study'),body(q.case)));
  c.append(body(q.q));
  if(q.o){const multi=q.a.length>1;
    if(multi&&!rev)c.append(el('p',{class:'mut'},`Choose ${q.a.length} answers.`));
    a.order.forEach(([k,t])=>{const good=q.a.includes(k),pk=a.pick.includes(k);
      c.append(el('button',{class:'opt'+(multi?' multi':'')+(rev?(good?' ok':pk?' no':''):''),'aria-pressed':String(pk),disabled:rev,onclick:()=>{
        a.pick=multi?(pk?a.pick.filter(x=>x!==k):[...a.pick,k].slice(-q.a.length)):[k];show()}},el('span',{},t),rev&&el('em',{},(good?'Correct · ':'')+'PDF: '+k)))});
  }else if(q.yn){[...q.yn].forEach((g,j)=>c.append(el('div',{class:'yn'},el('span',{},'Statement '+(j+1)),['Y','N'].map(v=>
      el('button',{class:'btn'+(rev?(g===v?' ok':a.yn[j]===v?' no':''):''),'aria-pressed':String(a.yn[j]===v),disabled:rev,onclick:()=>{a.yn[j]=v;show()}},v==='Y'?'Yes':'No')))));
  }else if(!rev&&!a.open)c.append(el('p',{class:'mut'},'Work out the answer yourself first. Then show the solution and mark whether you had it right.'));
  if(rev||a.open)answer(c,q,a,rev&&!learn);
  const r=el('div',{class:'row act'}),end=i===list.length-1;c.append(r);
  r.append(el('button',{class:'btn',disabled:i===0,onclick:()=>go(i-1)},'Previous'),el('span',{class:'sp'}));
  if(!rev){
    if(!a.open)r.append(el('button',{class:'btn',onclick:next},end?'Finish':'Skip'));
    if(q.o)r.append(el('button',{class:'btn p',id:'check',disabled:a.pick.length!==q.a.length,onclick:()=>finish(q,a,[...a.pick].sort().join('')===[...q.a].sort().join(''))},'Check'));
    else if(q.yn)r.append(el('button',{class:'btn p',id:'check',disabled:[...q.yn].some((_,j)=>!a.yn[j]),onclick:()=>finish(q,a,a.yn.join('')===q.yn)},'Check'));
    else if(!a.open)r.append(el('button',{class:'btn p',id:'check',onclick:()=>{a.open=true;show()}},'Show solution'));
    else r.append(el('button',{class:'btn',onclick:()=>finish(q,a,false)},'I was wrong'),el('button',{class:'btn p',onclick:()=>finish(q,a,true)},'I was right'));
  }else r.append(el('button',{class:'btn p',id:'check',onclick:next},end?(learn?'Back to sets':'Finish'):'Next'));
  window.scrollTo(0,y);
}
const STL={L:'Corrected with Microsoft Learn',R:'Corrected from the question and the documentation',T:'Doubtful: check this one yourself',N:'Note'};
function answer(c,q,a,graded){
  if(graded)c.append(el('div',{class:'res '+(a.ok?'ok':'no'),role:'status'},a.ok?'Correct':'Wrong'));
  const f=q.f,img=q.s&&q.s.length;
  if(f){const n=el('div',{class:'note'},el('b',{},STL[f.st]));
    if(f.now)n.append(el('p',{class:'now'},f.now));
    if(f.was){const w=q.yn?[...f.was].map(x=>x==='Y'?'Yes':'No').join(', '):[...f.was].map(k=>q.o.find(o=>o[0]===k)[1]).join(' + ');n.append(el('p',{},'Answer in the PDF: '+w))}
    n.append(el('p',{lang:'nl'},f.why));if(f.src)n.append(el('p',{},el('a',{href:f.src,target:'_blank',rel:'noopener'},'Source on Microsoft Learn')));c.append(n)}
  if(img&&!q.yn){const wrong=f&&f.now;
    c.append(wrong?el('details',{},el('summary',{},'Original answer in the PDF (incorrect)'),body(q.s)):el('div',{class:'body',style:'margin-top:16px'},el('b',{},'Answer'),body(q.s)))}
  if(q.e&&q.e.length){const only=!q.o&&!q.yn&&!img&&!(f&&f.now);
    c.append(el('details',{open:only},el('summary',{lang:'nl'},'Uitleg'),el('div',{lang:'nl'},body(q.e))))}
}
function finish(q,a,ok){a.done=true;a.ok=ok;const r=st.r[q.n]||(st.r[q.n]={g:0,b:0,l:0});ok?r.g++:r.b++;r.l=ok?1:0;st.days[today()]=(st.days[today()]||0)+1;save();show();const e=app.querySelector('.res');if(e)e.scrollIntoView({block:'center'})}
function go(j){ses.i=j;rd.k=0;window.scrollTo(0,0);show();if(rd.on)say()}
function next(){if(ses.i<ses.list.length-1)go(ses.i+1);else if(isLearn())home();else score()}
function score(){clearInterval(tick);const L=ses.list,n=ses.name,[g,b]=count(),x=ses.x,no=L.filter(q=>ses.a[q.n]&&ses.a[q.n].done&&!ses.a[q.n].ok),open=L.length-g-b;
  if(g+b){st.log.unshift({d:Date.now(),n,t:L.length,g,b,s:open,x});st.log=st.log.slice(0,200)}st.cur=null;save();ses=null;
  crumb.textContent=n+' · Result';app.replaceChildren(el('div',{class:'card'},el('h1',{},`${g} of ${L.length} correct (${pct(g,L.length)})`),bar(g,b,L.length),el('p',{class:'mut',style:'margin-top:10px'},`${b} wrong, ${open} skipped, ${dur(x)}.`),
    el('div',{class:'row big'},el('button',{class:'btn p',disabled:!no.length,onclick:()=>start(no,n.replace(/, mistakes$/,'')+', mistakes')},'Practice your mistakes'),el('button',{class:'btn',onclick:()=>start(L,n)},'Repeat this session'),el('button',{class:'btn',onclick:progress},'View progress'),el('button',{class:'btn',onclick:home},'Back to sets'))));window.scrollTo(0,0)}
$('home').onclick=()=>D?home():pick();$('prog').onclick=()=>{armed=false;D?progress():pick()};
addEventListener('pagehide',()=>{keep();hush()});
addEventListener('visibilitychange',()=>{if(!document.hidden&&rd.on)awake(true)});
addEventListener('keydown',e=>{if(!ses||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,input')||document.querySelector('dialog[open]'))return;
  if(e.key==='ArrowRight'){if(ses.i<ses.list.length-1)go(ses.i+1)}else if(e.key==='ArrowLeft'&&ses.i)go(ses.i-1);
  else if(/^[1-8]$/.test(e.key)){const b=app.querySelectorAll('.opt')[e.key-1];if(b&&!b.disabled)b.click()}
  else if(e.key==='Enter'&&e.target===document.body){const b=$('check');if(b&&!b.disabled)b.click()}});

/* ---------- load the questions ---------- */
const idb=()=>new Promise((r,j)=>{const o=indexedDB.open('sc300',1);o.onupgradeneeded=()=>o.result.createObjectStore('d');o.onsuccess=()=>r(o.result);o.onerror=()=>j(o.error)});
const dbDo=async(m,f)=>{const d=await idb();return new Promise((r,j)=>{const q=f(d.transaction('d',m).objectStore('d'));q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})};
const dbGet=async k=>{try{return await dbDo('readonly',s=>s.get(k))}catch(e){}};
const dbPut=async(k,v)=>{try{await dbDo('readwrite',s=>s.put(v,k))}catch(e){}};
const KK='sc300-key',ENC='questions.enc';
let mem=null;
const getKey=()=>{try{return localStorage.getItem(KK)||mem}catch(e){return mem}};
const setKey=k=>{mem=k;try{k?localStorage.setItem(KK,k):localStorage.removeItem(KK)}catch(e){}};
const cleanKey=t=>{const m=/(?:key=)?([A-Za-z0-9_-]{43})\s*$/.exec(t||'');return m&&m[1]};
const fromHash=()=>{const k=/^#key=/.test(location.hash)&&cleanKey(location.hash);if(k){setKey(k);history.replaceState(null,'',location.pathname+location.search)}return k};
const tagOf=r=>r.headers.get('etag')||r.headers.get('last-modified')||'';
async function decrypt(buf,k){
  const raw=Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
  return JSON.parse(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
async function fetchQuestions(k){
  let res;try{res=await fetch(ENC,{cache:'no-cache'})}catch(e){}
  if(!res||!res.ok)throw new Error('The questions could not be downloaded. Check your connection and reload the page.');
  const tag=tagOf(res),buf=await res.arrayBuffer();let x;
  try{x=await decrypt(buf,k)}catch(e){setKey(null);throw new Error('This key does not fit the questions. Use your latest private link.')}
  await dbPut('v',x);await dbPut('tag',tag);return x}
function message(t){crumb.textContent='';app.replaceChildren(el('p',{class:'mut',role:'status'},t))}
function pick(msg){crumb.textContent='';
  const k=el('input',{type:'password',id:'keyin',autocomplete:'off',class:'inp'});
  const f=el('input',{type:'file',accept:'.js,.json','aria-label':'Question file',onchange:async()=>{
    try{const t=await f.files[0].text(),x=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));if(!x.q||!x.img)throw 0;D=x;await dbPut('v',x);home()}
    catch(e){pick('This file could not be read. Choose questions.js from the data folder.')}}});
  app.replaceChildren(el('div',{class:'card'},el('h1',{},'Unlock the questions'),el('p',{},msg||'Open your private link once on this device, or paste the link or key here. After that the questions load by themselves.'),
    el('form',{class:'row',style:'margin-top:0',onsubmit:e=>{e.preventDefault();const c=cleanKey(k.value.trim());if(c){setKey(c);init()}else pick('That is not a valid link or key. Copy the whole link and try again.')}},
      el('label',{class:'vh',for:'keyin'},'Private link or key'),k,el('button',{class:'btn p',type:'submit'},'Unlock')),
    el('details',{},el('summary',{},'Use a question file instead'),el('p',{style:'margin-top:10px'},'Choose questions.js from your own device. It stays in this browser.'),f)))}
async function init(){
  fromHash();if(window.SC300)return home();
  const k=getKey();D=await dbGet('v');
  if(D){home();
    if(k)try{const r=await fetch(ENC,{method:'HEAD',cache:'no-cache'});if(r.ok&&tagOf(r)!==await dbGet('tag')){const x=await fetchQuestions(k);D=x;if(!ses)home()}}catch(e){}
    return}
  if(!k)return pick();
  message('Loading the questions…');
  try{D=await fetchQuestions(k);home()}catch(e){pick(e.message)}}
addEventListener('hashchange',()=>{if(/^#key=/.test(location.hash))init()});
init();
