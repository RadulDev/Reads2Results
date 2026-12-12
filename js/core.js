/* Reads to Results — core: registry, utilities, progress store, sync, engines */
(function(){
const R = window.R2R = {modules:{},order:[],anims:{},sims:{},catalog:[],resources:[],live:[]};
R.register = m => { R.modules[m.id]=m; R.order.push(m.id); Object.assign(R.anims,m.anims||{}); Object.assign(R.sims,m.sims||{}); };

/* ---------- utilities ---------- */
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
R.esc = esc;
R.$ = (s,el=document)=>el.querySelector(s);
R.$$ = (s,el=document)=>[...el.querySelectorAll(s)];
R.h = (html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild;};
R.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
R.onCleanup = fn => R.live.push(fn);
R.cleanup = () => { R.live.splice(0).forEach(f=>{try{f()}catch(e){}}); };
R.toast = (msg)=>{const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(R._tt);R._tt=setTimeout(()=>t.classList.remove('show'),2600);};
R.copy = async (text)=>{try{await navigator.clipboard.writeText(text);R.toast('Copied to clipboard');}catch(e){R.toast('Copy was blocked — select the text and copy it manually');}};
R.rng = seed => { let s = seed>>>0 || 1; return ()=>{ s ^= s<<13; s>>>=0; s ^= s>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; };
R.gauss = rnd => { let u=0,v=0; while(!u)u=rnd(); while(!v)v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
R.svg = (tag,attrs={},parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
R.base = {A:'var(--A)',C:'var(--C)',G:'var(--G)',T:'var(--T)',N:'var(--mute)'};
R.ring = (pct,size=22,col='var(--A)')=>{const r=size/2-3,c=2*Math.PI*r;return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="3"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c*pct} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>`;};

/* a loop that stops when the view changes or the element leaves the page */
R.loop = (el, step) => { let alive=true, last=performance.now(), raf;
  const io = new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); let vis=true; io.observe(el);
  const f = t => { if(!alive) return; const dt=Math.max(0,Math.min(64,t-last)); last=t; if(vis && el.isConnected) step(dt,t); raf=requestAnimationFrame(f); };
  raf=requestAnimationFrame(f); const stop=()=>{alive=false;cancelAnimationFrame(raf);io.disconnect();}; R.onCleanup(stop); return stop; };

/* small control bar for animations */
R.controls = (el, opts) => {
  const bar = R.h(`<div class="ctl"><button class="pri" data-a="play">${R.reduced?'Play':'Pause'}</button>${opts.step?'<button data-a="step">Step</button>':''}<button data-a="reset">Reset</button>${opts.extra||''}</div>`);
  el.appendChild(bar);
  const st = {playing:!R.reduced};
  bar.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a; if(!a)return;
    if(a==='play'){st.playing=!st.playing;e.target.closest('button').textContent=st.playing?'Pause':'Play';}
    if(a==='step'){st.playing=false;R.$('[data-a=play]',bar).textContent='Play';opts.step();}
    if(a==='reset'){opts.reset();}
  });
  return st;
};

/* ---------- progress store ---------- */
const KEY='r2r-progress-v1';
const blank = ()=>({v:1,done:{},quiz:{},last:null,updated:0});
let P = blank();
try{ const raw=localStorage.getItem(KEY); if(raw) P=Object.assign(blank(),JSON.parse(raw)); }catch(e){}
R.progress = ()=>P;
const listeners=[]; R.onProgress = f=>{listeners.push(f); return ()=>{const i=listeners.indexOf(f); if(i>=0) listeners.splice(i,1);};};
const emit = ()=>listeners.forEach(f=>{try{f(P)}catch(e){}});
const persistLocal = ()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}};
R.merge = (other)=>{ if(!other||typeof other!=='object')return;
  for(const k in (other.done||{})) if(!P.done[k]||other.done[k]<P.done[k]) P.done[k]=other.done[k];
  for(const k in (other.quiz||{})){const o=other.quiz[k],m=P.quiz[k]; if(o&&typeof o.best==='number'&&(!m||o.best>m.best)) P.quiz[k]={best:o.best,total:o.total,at:o.at};}
  if(other.updated>P.updated && other.last) P.last=other.last;
  P.updated=Math.max(P.updated||0,other.updated||0); };
R.mark = (key,on=true)=>{ if(on) P.done[key]=P.done[key]||Date.now(); else delete P.done[key]; P.updated=Date.now(); persistLocal(); emit(); R.sync.queue(); };
R.isDone = key=>!!P.done[key];
R.setQuiz = (mod,score,total)=>{ const m=P.quiz[mod]; if(!m||score>m.best) P.quiz[mod]={best:score,total,at:Date.now()}; P.updated=Date.now(); persistLocal(); emit(); R.sync.queue(); };
R.setLast = id=>{ if(P.last===id)return; P.last=id; persistLocal(); };
R.sectionKeys = m => R.moduleSections(m).map(s=>m.id+':'+s.id);
R.modPct = m => { const ks=R.sectionKeys(m); return ks.length? ks.filter(k=>P.done[k]).length/ks.length : 0; };
R.resetAll = ()=>{ P=blank(); persistLocal(); emit(); R.sync.queue(true); };
R.importJSON = (obj)=>{ R.merge(obj); persistLocal(); emit(); R.sync.queue(); };

/* ---------- sign-in + cloud progress (claude.ai db) ---------- */
R.sync = { state:'local', name:'', avatar:'', id:null, db:null, ref:null, busy:false, again:false, t:null };
R.sync.queue = (force)=>{ const s=R.sync; if(!s.ref) return; clearTimeout(s.t); s.t=setTimeout(()=>s.push(force),1200); };
R.sync.push = async ()=>{ const s=R.sync; if(!s.ref) return; if(s.busy){s.again=true;return;} s.busy=true;
  try{ await s.ref.set(JSON.parse(JSON.stringify(P))); s.state='cloud'; s.err=''; }
  catch(e){ s.err=e&&e.code||'error'; if(e&&e.code==='invalid_argument'){s.state='readonly';s.ref=null;} }
  s.busy=false; R.sync.paint(); if(s.again){s.again=false;s.push();} };
R.sync.paint = ()=>{ const w=document.getElementById('who'), n=document.getElementById('whoName'); if(!w)return; const s=R.sync;
  w.classList.toggle('on',s.state==='cloud');
  const old=w.querySelector('img'); if(old) old.remove();
  if(s.avatar && s.state==='cloud'){ const im=document.createElement('img'); im.src=s.avatar; im.alt=''; w.prepend(im); w.querySelector('.dot').style.display='none'; }
  n.textContent = s.state==='cloud' ? ((s.name||'Signed in')+' · saved') : s.state==='readonly' ? 'View-only · saved on this device' : 'Progress on this device';
  document.dispatchEvent(new Event('r2r-sync')); };
R.sync.init = async ()=>{ if(!window.claude||!window.claude.use) return; const s=R.sync;
  try{ const user = await window.claude.use('user'); if(!user) return;
    const me = await user.me(); s.id = me.id; s.name = me.name||''; s.avatar = me.avatarUrl||''; if(!s.id) return;
    const db = await window.claude.use('db'); if(!db) return; s.db=db;
    s.ref = db.doc('data/users/'+s.id+'/progress');
    const snap = await s.ref.get(); if(snap.exists){ R.merge(snap.data()); persistLocal(); emit(); }
    s.state='cloud'; R.sync.paint(); s.push();
  }catch(e){ s.err=e&&e.code||'error'; R.sync.paint(); } };

/* ---------- GitHub sync (works when the app is self-hosted; blocked inside claude.ai) ---------- */
const GHK='r2r-gh';
R.gh = { cfg:(()=>{try{return JSON.parse(localStorage.getItem(GHK))||{}}catch(e){return {}}})(),
  save(c){ this.cfg=c; try{ const keep={...c}; if(!c.remember) delete keep.token; localStorage.setItem(GHK,JSON.stringify(keep)); }catch(e){} },
  async api(path,opt={}){ const c=this.cfg; const ctl=new AbortController(); const tm=setTimeout(()=>ctl.abort(),9000);
    try{ const r = await fetch('https://api.github.com'+path,{...opt,signal:ctl.signal,headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+c.token,'X-GitHub-Api-Version':'2022-11-28',...(opt.headers||{})}});
      clearTimeout(tm); return r; } catch(e){ clearTimeout(tm); const err=new Error('blocked'); err.blocked=true; throw err; } },
  b64(str){ return btoa(unescape(encodeURIComponent(str))); },
  unb64(b){ return decodeURIComponent(escape(atob(b.replace(/\n/g,'')))); },
  async pull(){ const c=this.cfg; const r=await this.api(`/repos/${c.owner}/${c.repo}/contents/${c.path}?ref=${encodeURIComponent(c.branch||'main')}`);
    if(r.status===404) return null; if(!r.ok) throw new Error('GitHub said '+r.status); const j=await r.json(); return {sha:j.sha,data:JSON.parse(this.unb64(j.content))}; },
  async commit(){ const c=this.cfg; let sha; try{ const cur=await this.pull(); if(cur){ sha=cur.sha; R.merge(cur.data); persistLocal(); emit(); } }catch(e){ if(e.blocked) throw e; }
    const n=Object.keys(P.done).length; const body={message:`Progress: ${n} sections, ${Object.keys(P.quiz).length} quizzes`,content:this.b64(JSON.stringify(P,null,2)),branch:c.branch||'main'}; if(sha) body.sha=sha;
    const r=await this.api(`/repos/${c.owner}/${c.repo}/contents/${c.path}`,{method:'PUT',body:JSON.stringify(body)});
    if(!r.ok){ const j=await r.json().catch(()=>({})); throw new Error(j.message||('GitHub said '+r.status)); } return r.json(); }
};

/* ---------- code blocks ---------- */
const KW = {
  bash:/\b(for|in|do|done|if|then|fi|else|while|function|export|echo|cd|mkdir|cat|zcat|awk|sed|grep|sort|uniq|head|tail|wc|ls|samtools|bcftools|bwa-mem2|bwa|gatk|fastqc|fastp|multiqc|STAR|salmon|kallisto|featureCounts|macs3|bowtie2|picard|bedtools|deeptools|bamCoverage|computeMatrix|plotHeatmap|cellranger|STARsolo|nextflow|docker|conda|mamba|diann|sage|wget|curl|tabix|bgzip|vep|snpEff|Genrich|idr|homer2|findMotifsGenome\.pl|annotatePeaks\.pl|prefetch|fasterq-dump|seqkit|nanoplot|minimap2|java|python|Rscript)\b/g,
  r:/\b(library|function|if|else|for|in|return|TRUE|FALSE|NULL|NA)\b/g,
  python:/\b(import|from|as|def|return|for|in|if|else|elif|True|False|None|with|lambda|class)\b/g,
  groovy:/\b(process|workflow|input|output|script|shell|exec|emit|path|val|tuple|stdout|channel|Channel|include|from|params|def|take|main|publishDir|container|conda|tag|label|cpus|memory|time|if|else|return)\b/g
};
R.hl = (code,lang)=>{ let s=esc(code); const ph=[]; const keep=(re,cls)=>{s=s.replace(re,m=>{ph.push(`<span class="${cls}">${m}</span>`);return `\u0000${ph.length-1}\u0000`;});};
  keep(/(&quot;.*?&quot;|&#39;.*?&#39;)/g,'s');
  if(lang==='groovy'||lang==='r'||lang==='python'||lang==='bash') keep(lang==='groovy'?/(\/\/.*$)/gm:/(#.*$)/gm,'c');
  const re=KW[lang]; if(re) s=s.replace(re,'<span class="k">$1</span>');
  if(lang==='bash') s=s.replace(/(\s)(--?[A-Za-z][\w-]*)/g,'$1<span class="f">$2</span>');
  s=s.replace(/\u0000(\d+)\u0000/g,(m,i)=>ph[+i]); return s; };
R.codeBlock = (c)=>`<figure class="code"><figcaption><span>${esc(c.title||'')}</span><span class="lang">${esc(c.lang||'')}</span><button class="cp" data-copy>Copy</button></figcaption><pre><code>${R.hl(c.code,c.lang)}</code></pre>${c.note?`<div class="cnote">${c.note}</div>`:''}${c.out?`<details class="out"><summary>Expected output</summary><pre>${esc(c.out)}</pre></details>`:''}</figure>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]'); if(!b)return; const pre=b.closest('figure').querySelector('pre code'); R.copy(pre.textContent);});

/* ---------- animated workflow engine ---------- */
R.phaseCol = {wet:'var(--G)',raw:'var(--mute)',pre:'var(--C)',core:'var(--A)',down:'var(--G)',qc:'var(--T)',out:'var(--C)'};
R.phaseName = {wet:'Wet lab',raw:'Raw data',pre:'Pre-processing',core:'Core analysis',down:'Downstream',qc:'Quality control',out:'Results'};
R.workflow = (el, wf)=>{
  const steps = wf.steps;
  el.innerHTML = `<div class="wf"><div class="wf-legend">${[...new Set(steps.map(s=>s.phase))].map(p=>`<span class="chip"><i style="background:${R.phaseCol[p]}"></i>${R.phaseName[p]}</span>`).join('')}</div>
    <div class="fig wf-fig"><svg role="img" aria-label="${esc(wf.title||'Workflow')} diagram"></svg></div>
    <div class="ctl"><button class="pri" data-w="play">Play the workflow</button><button data-w="prev" aria-label="Previous step">← Prev</button><button data-w="next" aria-label="Next step">Next →</button><label class="spd">Speed <input type="range" min="0.5" max="2.5" step="0.25" value="1" data-w="spd"></label></div>
    <div class="wf-detail" aria-live="polite"></div></div>`;
  const fig=R.$('.wf-fig',el), svg=R.$('svg',fig), det=R.$('.wf-detail',el), playBtn=R.$('[data-w=play]',el);
  let paths=[], boxes=[], cur=0, playing=false, anim=null, speed=1, packet;
  const layout=()=>{
    const W=fig.clientWidth||800; const cols=Math.max(2,Math.min(5,Math.floor(W/200))); const gap=Math.max(26,W*0.035); const pad=8;
    const bw=(W-pad*2-gap*(cols-1))/cols, bh=74, vg=54; const rows=Math.ceil(steps.length/cols);
    const H=pad*2+rows*bh+(rows-1)*vg+4; fig.style.minHeight=H+'px'; fig.style.height=H+'px';
    boxes=steps.map((s,i)=>{const r=Math.floor(i/cols), c0=i%cols, c=(r%2?cols-1-c0:c0); return {x:pad+c*(bw+gap),y:pad+r*(bh+vg),w:bw,h:bh,r};});
    let g=''; paths=[];
    for(let i=0;i<steps.length-1;i++){const a=boxes[i],b=boxes[i+1]; let d;
      if(a.r===b.r){ const ltr=b.x>a.x; const x1=ltr?a.x+a.w:a.x, x2=ltr?b.x:b.x+b.w, y=a.y+a.h/2; d=`M${x1},${y} L${x2},${y}`; }
      else { const x=a.x+a.w/2, y1=a.y+a.h, y2=b.y; d=`M${x},${y1} C${x},${y1+vg*.6} ${x},${y2-vg*.6} ${x},${y2}`; }
      paths.push(d); g+=`<path d="${d}" class="wf-link" id="wl${i}" marker-end="url(#arr)"/>`; }
    const wrapTxt=(t,max)=>{const w=t.split(' ');const L=[''];w.forEach(x=>{if((L[L.length-1]+' '+x).trim().length>max)L.push(x);else L[L.length-1]=(L[L.length-1]+' '+x).trim();});return L.slice(0,2);};
    const maxc=Math.max(10,Math.floor(bw/8.6));
    boxes.forEach((b,i)=>{const s=steps[i]; const lines=wrapTxt(s.name,maxc); const col=R.phaseCol[s.phase];
      g+=`<g class="wf-node" data-i="${i}" tabindex="0" role="button" aria-label="Step ${i+1}: ${esc(s.name)}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="12" class="wf-box" style="--pc:${col}"/>
      <circle cx="${b.x+18}" cy="${b.y+19}" r="11" fill="${col}"/><text x="${b.x+18}" y="${b.y+23.5}" class="wf-num">${i+1}</text>
      ${lines.map((l,k)=>`<text x="${b.x+36}" y="${b.y+24+k*17}" class="wf-t">${esc(l)}</text>`).join('')}
      <text x="${b.x+12}" y="${b.y+b.h-11}" class="wf-tool">${esc((()=>{const t=s.tools||'',n=Math.floor((bw-24)/7.4);return t.length>n?t.slice(0,n-1)+'…':t;})())}</text></g>`;});
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    svg.innerHTML=`<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--mute)"/></marker></defs>${g}<g id="pk" class="wf-pk" style="display:none"><rect x="-30" y="-12" width="60" height="24" rx="12"/><text y="4.5"></text></g>`;
    packet=R.$('#pk',svg); highlight();
  };
  const highlight=()=>{ R.$$('.wf-node',svg).forEach((n,i)=>{n.classList.toggle('on',i===cur);n.classList.toggle('past',i<cur);}); R.$$('.wf-link',svg).forEach((p,i)=>p.classList.toggle('past',i<cur)); showDetail(); };
  const showDetail=()=>{ const s=steps[cur];
    det.innerHTML=`<div class="wd-head"><span class="chip"><i style="background:${R.phaseCol[s.phase]}"></i>${R.phaseName[s.phase]}</span><h4>Step ${cur+1} of ${steps.length} · ${esc(s.name)}</h4></div>
    <div class="wd-grid"><div><p>${s.what}</p>${s.qc?`<p class="wd-qc"><b>Check:</b> ${s.qc}</p>`:''}</div>
    <dl><dt>Input</dt><dd>${esc(s.in||'—')}</dd><dt>Output</dt><dd>${esc(s.out||'—')}</dd><dt>Tools</dt><dd>${esc(s.tools||'—')}</dd></dl></div>
    ${s.cmd?R.codeBlock({title:'Typical command',lang:s.lang||'bash',code:s.cmd}):''}`; };
  const go=(i)=>{ cur=Math.max(0,Math.min(steps.length-1,i)); highlight(); };
  const travel=(i,done)=>{ if(R.reduced||!paths[i]){done();return;} const p=R.$('#wl'+i,svg); const L=p.getTotalLength(); const t0=performance.now(); const dur=1100/speed;
    packet.style.display=''; R.$('text',packet).textContent=(steps[i].out||'').split(/[ ,(]/)[0].slice(0,9);
    const f=t=>{ if(!el.isConnected){return;} const k=Math.min(1,(t-t0)/dur); const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; const pt=p.getPointAtLength(L*e); packet.setAttribute('transform',`translate(${pt.x},${pt.y})`);
      if(k<1) anim=requestAnimationFrame(f); else { packet.style.display='none'; done(); } }; anim=requestAnimationFrame(f); };
  let hold;
  const run=()=>{ if(!playing) return; if(cur>=steps.length-1){ playing=false; playBtn.textContent='Replay'; return; }
    travel(cur,()=>{ go(cur+1); hold=setTimeout(run,1700/speed); }); };
  playBtn.onclick=()=>{ if(playing){playing=false;cancelAnimationFrame(anim);clearTimeout(hold);packet&&(packet.style.display='none');playBtn.textContent='Play the workflow';return;}
    if(cur>=steps.length-1) go(0); playing=true; playBtn.textContent='Pause'; hold=setTimeout(run,500); };
  R.$('[data-w=prev]',el).onclick=()=>{playing=false;playBtn.textContent='Play the workflow';go(cur-1);};
  R.$('[data-w=next]',el).onclick=()=>{playing=false;playBtn.textContent='Play the workflow';go(cur+1);};
  R.$('[data-w=spd]',el).oninput=e=>speed=+e.target.value;
  svg.addEventListener('click',e=>{const n=e.target.closest('.wf-node'); if(n){playing=false;playBtn.textContent='Play the workflow';go(+n.dataset.i);}});
  svg.addEventListener('keydown',e=>{const n=e.target.closest('.wf-node'); if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(+n.dataset.i);}});
  const ro=new ResizeObserver(()=>layout()); ro.observe(fig); R.onCleanup(()=>{ro.disconnect();cancelAnimationFrame(anim);clearTimeout(hold);});
  layout();
};

/* ---------- quiz engine ---------- */
R.quiz = (el, mod)=>{ const qs=mod.quiz; let i=0, score=0, answered=false;
  const paint=()=>{ if(i>=qs.length){ const pct=score/qs.length; R.setQuiz(mod.id,score,qs.length); if(pct>=0.7) R.mark(mod.id+':quiz');
      el.innerHTML=`<div class="qz-end"><div class="qz-score">${score}<small>/${qs.length}</small></div><div><h4>${pct>=0.7?'Passed — section marked complete.':'Review the sections above and try again.'}</h4><p class="tag">Best score: ${R.progress().quiz[mod.id]?.best??score}/${qs.length}. You need 70% to pass.</p><button class="pri" data-q="again">Try again</button></div></div>`;
      R.$('[data-q=again]',el).onclick=()=>{i=0;score=0;paint();}; return; }
    const q=qs[i]; answered=false;
    el.innerHTML=`<div class="qz"><div class="qz-top"><span class="tag">Question ${i+1} of ${qs.length}</span><span class="qz-bar"><i style="width:${i/qs.length*100}%"></i></span></div><h4>${q.q}</h4><div class="qz-opts">${q.o.map((o,k)=>`<button data-k="${k}">${o}</button>`).join('')}</div><div class="qz-why" hidden></div><button class="pri qz-next" hidden>${i===qs.length-1?'See score':'Next question'}</button></div>`;
    R.$$('.qz-opts button',el).forEach(b=>b.onclick=()=>{ if(answered)return; answered=true; const k=+b.dataset.k; const ok=k===q.a; if(ok)score++;
      R.$$('.qz-opts button',el).forEach((x,j)=>{x.disabled=true; if(j===q.a)x.classList.add('ok'); else if(j===k)x.classList.add('bad');});
      const w=R.$('.qz-why',el); w.hidden=false; w.innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${q.why}`; const n=R.$('.qz-next',el); n.hidden=false; n.focus(); n.onclick=()=>{i++;paint();}; });
  }; paint(); };

/* ---------- module page ---------- */
R.moduleSections = m => { const s=[{id:'overview',title:'Overview'}];
  (m.concepts||[]).forEach((c,i)=>s.push({id:'c'+i,title:c.title}));
  if(m.workflow) s.push({id:'workflow',title:'Workflow'});
  if(m.code) s.push({id:'code',title:'Hands-on code'});
  if(m.sim) s.push({id:'lab',title:'Interactive lab'});
  if(m.practice) s.push({id:'practice',title:"Do's & don'ts"});
  if(m.pitfalls) s.push({id:'pitfalls',title:'Pitfalls & QC'});
  if(m.quiz) s.push({id:'quiz',title:'Quiz'});
  if(m.resources) s.push({id:'resources',title:'Go further'});
  return s; };
const doneBtn = (k)=>`<button class="done-btn${R.isDone(k)?' is':''}" data-done="${k}" aria-pressed="${R.isDone(k)}">${R.isDone(k)?'✓ Understood':'Mark as understood'}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-done]'); if(!b)return; const k=b.dataset.done; const on=!R.isDone(k); R.mark(k,on); b.classList.toggle('is',on); b.setAttribute('aria-pressed',on); b.textContent=on?'✓ Understood':'Mark as understood'; if(on) R.toast('Saved — '+Math.round(R.modPct(R.modules[k.split(':')[0]])*100)+'% of this module done');});

R.renderModule = (view, m)=>{
  const secs=R.moduleSections(m); R.setLast(m.id);
  const pct=R.modPct(m);
  view.innerHTML = `
  <section class="mhero band" style="--mc:${m.color}"><div class="wrap mh-grid">
    <div class="mh-text"><p class="crumb"><a href="#home">Course</a> · ${esc(m.track)}</p><h1>${esc(m.title)}</h1><p class="lede">${m.tagline}</p>
      <div class="mh-meta"><span class="chip">${esc(m.level)}</span><span class="chip">${esc(m.time)}</span><span class="chip mh-pct">${R.ring(pct,20)} <b>${Math.round(pct*100)}%</b> complete</span></div></div>
    <div class="mh-pic" id="mhpic"></div></div></section>
  <nav class="secnav scroll" aria-label="Sections">${secs.map(s=>`<a href="javascript:void 0" data-sec="${s.id}"><i class="${R.isDone(m.id+':'+s.id)?'d':''}"></i>${esc(s.title)}</a>`).join('')}</nav>
  <div class="wrap mbody">
    <section class="sec" id="s-overview"><h2>Overview</h2><div class="prose">${m.overview}</div>
      ${m.objectives?`<div class="obj"><h4>By the end you can</h4><ul>${m.objectives.map(o=>`<li>${o}</li>`).join('')}</ul></div>`:''}${doneBtn(m.id+':overview')}</section>
    ${(m.concepts||[]).map((c,i)=>`<section class="sec" id="s-c${i}"><h2>${esc(c.title)}</h2>${c.anim?`<div class="anim" data-anim="${c.anim}"></div>${c.caption?`<p class="cap">${c.caption}</p>`:''}`:''}<div class="prose">${c.html}</div>${doneBtn(m.id+':c'+i)}</section>`).join('')}
    ${m.workflow?`<section class="sec" id="s-workflow"><h2>${esc(m.workflow.title||'End-to-end workflow')}</h2><p class="prose">${m.workflow.intro||'Press play to watch data move through each stage, or click any step to read what happens there.'}</p><div id="wfhost"></div>${doneBtn(m.id+':workflow')}</section>`:''}
    ${m.code?`<section class="sec" id="s-code"><h2>Hands-on code</h2><p class="prose">${m.codeIntro||'Annotated commands you can adapt. Paths and sample names are examples.'}</p>${m.code.map(R.codeBlock).join('')}${doneBtn(m.id+':code')}</section>`:''}
    ${m.sim?`<section class="sec" id="s-lab"><h2>${esc(m.simTitle||'Interactive lab')}</h2>${m.simIntro?`<p class="prose">${m.simIntro}</p>`:''}<div class="sim" data-sim="${m.sim}"></div>${doneBtn(m.id+':lab')}</section>`:''}
    ${m.practice?`<section class="sec" id="s-practice"><h2>Do's, don'ts and how to recover</h2>
      ${m.practice.intro?`<p class="prose">${m.practice.intro}</p>`:''}
      <div class="dd">
        <div class="dd-col dd-do"><h3><span aria-hidden="true">✓</span> Do</h3><ul>${(m.practice.dos||[]).map(x=>`<li>${x}</li>`).join('')}</ul></div>
        <div class="dd-col dd-dont"><h3><span aria-hidden="true">✕</span> Don't</h3><ul>${(m.practice.donts||[]).map(x=>`<li>${x}</li>`).join('')}</ul></div>
      </div>
      ${(m.practice.recovery||[]).length?`<h3 class="dd-h">When it goes wrong</h3><div class="tbl"><table class="stack rec"><thead><tr><th>What you see</th><th>What it usually is</th><th>How to fix it</th></tr></thead><tbody>${m.practice.recovery.map(r=>`<tr><td data-l="Symptom"><b>${r.s}</b></td><td data-l="Cause">${r.c}</td><td data-l="Fix">${r.f}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${m.practice.rules?`<div class="key dd-key">${m.practice.rules}</div>`:''}
      ${doneBtn(m.id+':practice')}</section>`:''}
    ${m.pitfalls?`<section class="sec" id="s-pitfalls"><h2>Pitfalls & quality control</h2><div class="pit">${m.pitfalls.map(p=>`<div class="pitem"><h4>${p.t}</h4><p>${p.d}</p>${p.why?`<p class="pw"><b>Why it happens:</b> ${p.why}</p>`:''}${p.spot?`<p class="pw"><b>How to spot it:</b> ${p.spot}</p>`:''}${p.fix?`<p class="pf"><b>Fix:</b> ${p.fix}</p>`:''}</div>`).join('')}</div>${doneBtn(m.id+':pitfalls')}</section>`:''}
    ${m.quiz?`<section class="sec" id="s-quiz"><h2>Check your understanding</h2><div id="qzhost"></div></section>`:''}
    ${m.resources?`<section class="sec" id="s-resources"><h2>Go further</h2><ul class="res">${m.resources.map(r=>`<li><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.d?` <span class="tag">— ${esc(r.d)}</span>`:''}</li>`).join('')}</ul>${doneBtn(m.id+':resources')}</section>`:''}
    <div class="nextmod">${R.nextModuleLink(m)}</div>
  </div>`;
  const pic=R.$('#mhpic',view); if(m.hero&&R.anims[m.hero]) R.anims[m.hero](pic,{hero:true});
  R.$$('[data-anim]',view).forEach(a=>{const f=R.anims[a.dataset.anim]; if(f) f(a,{});});
  R.$$('[data-sim]',view).forEach(a=>{const f=R.sims[a.dataset.sim]; if(f) f(a);});
  if(m.workflow) R.workflow(R.$('#wfhost',view), m.workflow);
  if(m.quiz) R.quiz(R.$('#qzhost',view), m);
  R.$$('.secnav a',view).forEach(a=>a.onclick=()=>R.$('#s-'+a.dataset.sec,view).scrollIntoView({behavior:R.reduced?'auto':'smooth'}));
  const upd=()=>{ R.$$('.secnav a',view).forEach(a=>a.querySelector('i').className=R.isDone(m.id+':'+a.dataset.sec)?'d':''); const p=R.modPct(m); const el=R.$('.mh-pct',view); if(el) el.innerHTML=`${R.ring(p,20)} <b>${Math.round(p*100)}%</b> complete`; };
  R.onCleanup(R.onProgress(()=>{ if(view.isConnected) upd(); }));
};
R.nextModuleLink = m => { const ids=R.order; const i=ids.indexOf(m.id); const n=R.modules[ids[i+1]]; return n?`<a class="btn pri" href="#${n.id}">Next module: ${esc(n.title)} →</a>`:`<a class="btn pri" href="#home">Back to the course map</a>`; };
})();
