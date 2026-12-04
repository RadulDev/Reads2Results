/* Reads to Results — app shell: sidebar, router, home, resources, account, search */
(function(){
const R=window.R2R, esc=R.esc, view=document.getElementById('view');
const allItems=()=>R.tracks.flatMap(t=>t.items.map(i=>({...i,track:t})));

/* ---------- sidebar ---------- */
function side(){ const cur=location.hash.slice(1)||'home';
  document.getElementById('side').innerHTML = `<a href="#home" class="${cur==='home'?'cur':''}">Course map</a>`+
  R.tracks.map(t=>`<h5>${esc(t.title)}</h5>`+t.items.map(i=>{ const m=R.modules[i.id];
    return m?`<a href="#${i.id}" class="${cur===i.id?'cur':''}">${R.ring(R.modPct(m),20,t.color)}<span>${esc(i.short||i.title)}</span></a>`:`<a class="soon" href="#home" data-soon="${i.id}" title="Coming in phase 3">${R.ring(0,20)}<span>${esc(i.short||i.title)}</span></a>`;}).join('')).join('')+
  `<h5>You</h5><a href="#resources" class="${cur==='resources'?'cur':''}">Resource directory</a><a href="#account" class="${cur==='account'?'cur':''}">Progress & sync</a>`; }

/* ---------- home ---------- */
function home(){
  const P=R.progress(); const last=P.last&&R.modules[P.last];
  const ready=R.order.length, total=allItems().length;
  const doneSecs=Object.keys(P.done).length;
  view.innerHTML=`
  <section class="band hero"><div class="wrap hero-grid">
    <div><h1>From raw reads to biological results</h1>
      <p class="lede">A hands-on course in sequencing and mass-spec technologies and their bioinformatics. Each module runs end to end: how the instrument works, what the data looks like, the full analysis pipeline, the code you'd actually run, and a lab you can play with.</p>
      <div class="cta">${last?`<a class="btn pri" href="#${last.id}">Continue: ${esc(last.title)} →</a>`:`<a class="btn pri" href="#foundations">Start with NGS foundations →</a>`}<a class="btn" href="#resources">Browse resources</a></div>
      <div class="stats" style="max-width:520px"><div class="stat"><b>${ready}</b><span>modules ready</span></div><div class="stat"><b>${total}</b><span>modules on the map</span></div><div class="stat"><b>${doneSecs}</b><span>sections you've finished</span></div></div>
    </div>
    <div class="hero-pic" id="heroPic" role="img" aria-label="Animated Illumina flow cell: clusters flash a colour for each base every cycle while three reads are spelled out"></div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>How every module is built</h2>
    <div class="steps4"><div><b>Mechanism</b>Animated chemistry and instruments: why the signal looks the way it does.</div><div><b>Workflow</b>Press play and watch files move from the instrument to the final figure, step by step.</div><div><b>Code</b>Annotated commands for bash, R, Python and Nextflow, with expected outputs.</div><div><b>Lab + quiz</b>A simulator you can break on purpose, then a short quiz that saves your progress.</div></div>
    ${R.tracks.map(t=>`<div class="track"><h3><svg width="14" height="14"><rect width="14" height="14" rx="4" fill="${t.color}"/></svg>${esc(t.title)}</h3><p>${esc(t.desc)}</p><div class="cards">${t.items.map(i=>card(i,t)).join('')}</div></div>`).join('')}
    <div class="track"><h3>Suggested learning paths</h3><div class="cards">${R.paths.map(p=>`<div class="card"><h4>${esc(p.t)}</h4><p>${esc(p.d)}</p><div class="foot">${p.ids.map(id=>R.modules[id]?`<a href="#${id}">${esc(R.modules[id].short||R.modules[id].title)}</a>`:`<span>${esc(allItems().find(x=>x.id===id)?.short||id)}</span>`).join(' → ')}</div></div>`).join('')}</div></div>
  </div></section>`;
  flowcell(document.getElementById('heroPic'));
}
function card(i,t){ const m=R.modules[i.id];
  if(m){ const p=R.modPct(m); return `<a class="card" href="#${i.id}" style="--mc:${t.color}"><h4>${esc(m.title)}</h4><p>${esc(i.blurb)}</p><div class="foot"><span class="bar"><i style="width:${p*100}%"></i></span>${Math.round(p*100)}%</div></a>`; }
  return `<div class="card soon"><h4>${esc(i.title)}</h4><p>${esc(i.blurb)}</p><div class="foot">Coming in phase 3</div></div>`; }

/* hero picture: a flow cell imaging cycle */
function flowcell(el){
  const W=640,H=420; const svg=R.svg('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'xMidYMid meet'},el);
  R.svg('rect',{width:W,height:H,fill:'#0d1114'},svg);
  for(let l=0;l<4;l++){ R.svg('rect',{x:20,y:24+l*74,width:W-40,height:58,rx:29,fill:'#141b20',stroke:'#223038'},svg); }
  const rnd=R.rng(7), cols={A:'#3ccf7c',C:'#5b9bff',G:'#f2b632',T:'#ff6b6b'}, B='ACGT';
  const cl=[]; for(let i=0;i<150;i++){ const lane=i%4; const x=44+rnd()*(W-88), y=24+lane*74+10+rnd()*38; const c=R.svg('circle',{cx:x,cy:y,r:3+rnd()*3.5,fill:'#2a353c'},svg); cl.push({c,seq:'',q:rnd()}); }
  const watch=[cl[3],cl[40],cl[77]]; watch.forEach((w,k)=>{ R.svg('circle',{cx:w.c.getAttribute('cx'),cy:w.c.getAttribute('cy'),r:11,fill:'none',stroke:'#fff','stroke-width':1.5,opacity:.8},svg); });
  const txt=watch.map((w,k)=>R.svg('text',{x:22,y:340+k*24,fill:'#cfd8dc','font-family':'JetBrains Mono, monospace','font-size':16},svg));
  const cyc=R.svg('text',{x:W-22,y:340,fill:'#9aa8ad','text-anchor':'end','font-family':'Inter, sans-serif','font-size':14},svg);
  let cycle=0, acc=0; const tick=()=>{ cycle++; if(cycle>34){cycle=1;cl.forEach(c=>c.seq='');}
    cl.forEach(c=>{const b=B[Math.floor(rnd()*4)]; c.seq+=b; c.c.setAttribute('fill',cols[b]); c.c.setAttribute('opacity',.55+.45*c.q);});
    watch.forEach((w,k)=>{ txt[k].innerHTML=''; [...w.seq.slice(-30)].forEach(b=>{const t=R.svg('tspan',{fill:cols[b]},txt[k]); t.textContent=b;}); });
    cyc.textContent='Cycle '+cycle+' · image 4 colours → call bases'; };
  tick(); if(!R.reduced) R.loop(el,(dt)=>{acc+=dt; if(acc>650){acc=0;tick(); setTimeout(()=>cl.forEach(c=>c.c.setAttribute('opacity',.25)),380);} });
}

/* ---------- resources ---------- */
function resources(){
  const topics=[...new Set(R.resources.map(r=>r.topic))];
  view.innerHTML=`<section class="band"><div class="wrap"><h1>Resource directory</h1><p class="lede">Curated from the reference material for this course: the Satam et al. 2023 NGS review, the awesome-bioinformatics-education list, Monash Bioinformatics Platform's learning links, the Wellcome Connecting Science NGS course, Harvard Chan Bioinformatics Core training, and the QuaDBio lab's tutorials and tools.</p>
  <input id="rq" type="search" placeholder="Filter by name or description" style="width:min(520px,100%)"><div class="filters" id="rf"><button class="on" data-t="">All</button>${topics.map(t=>`<button data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="note" id="rc"></p><div class="rlist" id="rl"></div></div></section>`;
  let topic='', q='';
  const paint=()=>{ const ql=q.toLowerCase(); const list=R.resources.filter(r=>(!topic||r.topic===topic)&&(!ql||(r.t+' '+r.d+' '+r.src).toLowerCase().includes(ql)));
    document.getElementById('rc').textContent=list.length+' resources';
    document.getElementById('rl').innerHTML=list.map(r=>`<div class="ritem"><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a><p>${esc(r.d)}</p><span class="chip">${esc(r.topic)}</span> <span class="tag">via ${esc(r.src)}</span></div>`).join('')||'<p>No matches. Try a broader word.</p>'; };
  document.getElementById('rf').onclick=e=>{const b=e.target.closest('button'); if(!b)return; topic=b.dataset.t; R.$$('#rf button').forEach(x=>x.classList.toggle('on',x===b)); paint();};
  document.getElementById('rq').oninput=e=>{q=e.target.value;paint();}; paint();
}

/* ---------- account / progress / sync ---------- */
async function account(){
  const P=R.progress(), s=R.sync, g=R.gh.cfg;
  const rows=R.order.map(id=>{const m=R.modules[id]; const q=P.quiz[id]; return `<tr><td><a href="#${id}">${esc(m.title)}</a></td><td data-l="Sections">${Math.round(R.modPct(m)*100)}%</td><td data-l="Quiz">${q?q.best+'/'+q.total:'—'}</td></tr>`;}).join('');
  view.innerHTML=`<section class="band"><div class="wrap"><h1>Progress & sync</h1>
  <p class="lede">Your progress saves as you mark sections and pass quizzes. Where you're signed in it follows you across devices; you can also keep a copy in your own GitHub repository.</p>
  <div class="acct">
    <div class="panel"><h3>Sign-in</h3><div id="signin"></div></div>
    <div class="panel"><h3>Your progress</h3><table class="stack"><thead><tr><th>Module</th><th>Sections</th><th>Quiz</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="row" style="margin-top:14px"><button id="exp" class="pri">Download progress.json</button><button id="cpj">Copy JSON</button><label class="btn" for="imp">Import JSON</label><input id="imp" type="file" accept=".json,application/json" hidden><button id="rst">Reset</button></div><p class="note" id="rstq" hidden>Reset clears every section and quiz score. <button id="rsty">Yes, reset</button></p></div>
    <div class="panel"><h3>Commit progress to GitHub</h3>
      <p class="note">Writes <code>progress.json</code> to a repo you own through the GitHub API. Use a fine-grained token limited to that one repository with <b>Contents: read and write</b>. The token stays in this browser.</p>
      <form class="form" id="ghf"><div class="row"><label style="flex:1">Owner<input name="owner" value="${esc(g.owner||'')}" placeholder="your-username" required></label><label style="flex:1">Repository<input name="repo" value="${esc(g.repo||'')}" placeholder="ngs-learning" required></label></div>
      <div class="row"><label style="flex:1">Branch<input name="branch" value="${esc(g.branch||'main')}"></label><label style="flex:1">File path<input name="path" value="${esc(g.path||'progress/progress.json')}"></label></div>
      <label>Token<input name="token" type="password" value="${esc(g.token||'')}" autocomplete="off" placeholder="github_pat_…"></label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="remember" ${g.remember?'checked':''} style="min-height:0;width:18px;height:18px"> Remember the token on this device</label>
      <div class="row"><button class="pri" type="submit">Commit progress</button><button type="button" id="ghpull">Pull from GitHub</button></div></form>
      <p class="verdict" id="ghmsg" hidden></p></div>
  </div></div></section>`;
  const paintSign=()=>{ const el=document.getElementById('signin'); if(!el)return;
    el.innerHTML = s.state==='cloud' ? `<p>Signed in${s.name?' as <b>'+esc(s.name)+'</b>':''}. Progress is saved to your private space in this app and follows you to any device where you open it while signed in to Claude.</p>`
      : s.state==='readonly' ? `<p>You can view this app but not save to it, so progress stays in this browser. Ask the owner for Contributor access to save across devices.</p>`
      : `<p>Progress is saved in this browser only. Open the app on claude.ai while signed in to keep it across devices, or commit it to GitHub.</p>`; };
  paintSign(); document.addEventListener('r2r-sync',paintSign); R.onCleanup(()=>document.removeEventListener('r2r-sync',paintSign));
  const json=()=>JSON.stringify(R.progress(),null,2);
  document.getElementById('exp').onclick=async()=>{ try{ const d=await window.claude?.use?.('downloads'); if(d){ await d.save({filename:'progress.json',data:json()}); R.toast('Saved progress.json'); return; } }catch(e){ if(e&&e.code==='declined') return; }
    try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json()],{type:'application/json'})); a.download='progress.json'; a.click(); }catch(e){ R.copy(json()); } };
  document.getElementById('cpj').onclick=()=>R.copy(json());
  document.getElementById('imp').onchange=async e=>{ const f=e.target.files[0]; if(!f)return; try{ R.importJSON(JSON.parse(await f.text())); R.toast('Imported and merged'); account(); }catch(err){ R.toast('That file is not valid progress JSON'); } };
  document.getElementById('rst').onclick=()=>{document.getElementById('rstq').hidden=false;};
  document.getElementById('rsty').onclick=()=>{R.resetAll();R.toast('Progress reset');account();};
  const msg=(t,ok)=>{const m=document.getElementById('ghmsg'); m.hidden=false; m.textContent=t; m.style.borderLeft='4px solid '+(ok?'var(--A)':'var(--T)');};
  const read=()=>{const f=new FormData(document.getElementById('ghf')); const c={owner:f.get('owner').trim(),repo:f.get('repo').trim(),branch:f.get('branch').trim()||'main',path:f.get('path').trim()||'progress/progress.json',token:f.get('token').trim(),remember:!!f.get('remember')}; R.gh.save(c); return c;};
  const inClaude=(window.self!==window.top)||/claude/.test(location.hostname);
  const blocked=!inClaude?'Could not reach api.github.com. Check your internet connection or any firewall, then try again.':'This page is running inside claude.ai, where the browser only lets the app talk to claude.ai, so GitHub can\'t be reached from here. Use "Download progress.json" and commit it, or run the app from GitHub Pages or a local folder (the source is in the download Claude sent you), where this button commits directly.';
  document.getElementById('ghf').onsubmit=async e=>{ e.preventDefault(); const c=read(); if(!c.token){msg('Add a token first.');return;} msg('Committing…',true);
    try{ const r=await R.gh.commit(); msg('Committed '+(r.commit?.sha||'').slice(0,7)+' to '+c.owner+'/'+c.repo+' ('+c.branch+').',true); }catch(err){ msg(err.blocked?blocked:('GitHub refused the commit: '+err.message)); } };
  document.getElementById('ghpull').onclick=async()=>{ const c=read(); if(!c.token){msg('Add a token first.');return;} msg('Pulling…',true);
    try{ const r=await R.gh.pull(); if(!r){msg('No progress file at that path yet — commit first.');return;} R.importJSON(r.data); msg('Pulled and merged progress from GitHub.',true); }catch(err){ msg(err.blocked?blocked:('GitHub refused: '+err.message)); } };
}

/* ---------- search ---------- */
function buildIndex(){ const ix=[];
  R.order.forEach(id=>{const m=R.modules[id]; ix.push({t:m.title,s:m.tagline.replace(/<[^>]+>/g,''),h:'#'+id});
    (m.concepts||[]).forEach((c,i)=>ix.push({t:c.title,s:m.title+' · concept',h:'#'+id,sec:'c'+i}));
    (m.workflow?.steps||[]).forEach(st=>ix.push({t:st.name,s:m.title+' · '+(st.tools||''),h:'#'+id,sec:'workflow'})); });
  allItems().filter(i=>!R.modules[i.id]).forEach(i=>ix.push({t:i.title,s:'Coming soon · '+i.blurb,h:'#home'}));
  R.resources.forEach(r=>ix.push({t:r.t,s:'Resource · '+r.topic,h:'#resources',q:r.t})); return ix; }
let IX=null; const qi=document.getElementById('q'), pop=document.getElementById('searchPop');
qi.addEventListener('input',()=>{ IX=IX||buildIndex(); const q=qi.value.trim().toLowerCase(); if(q.length<2){pop.hidden=true;return;}
  const hits=IX.filter(x=>(x.t+' '+x.s).toLowerCase().includes(q)).slice(0,12);
  pop.innerHTML=hits.map((x,i)=>`<a href="${x.h}" data-sec="${x.sec||''}" class="${i?'':'sel'}">${esc(x.t)}<small>${esc(x.s)}</small></a>`).join('')||'<p class="note" style="padding:10px">Nothing matches yet.</p>'; pop.hidden=false; });
qi.addEventListener('keydown',e=>{ if(e.key==='Enter'){const a=pop.querySelector('a.sel'); if(a){a.click();}} if(e.key==='Escape'){pop.hidden=true;} });
pop.addEventListener('click',e=>{ const a=e.target.closest('a'); if(!a)return; pop.hidden=true; qi.value=''; const sec=a.dataset.sec; if(sec) R.pendingSec=sec; });
document.addEventListener('click',e=>{ if(!e.target.closest('#searchPop,.search')) pop.hidden=true; });

/* ---------- router ---------- */
function route(){ R.cleanup(); const id=location.hash.slice(1)||'home'; side();
  if(R.modules[id]) R.renderModule(view,R.modules[id]);
  else if(id==='resources') resources();
  else if(id==='account') account();
  else home();
  if(R.pendingSec){ const t=document.getElementById('s-'+R.pendingSec); R.pendingSec=null; if(t) setTimeout(()=>t.scrollIntoView(),60); } else window.scrollTo(0,0);
  document.title=(R.modules[id]?R.modules[id].short+' · ':'')+'Reads to Results'; }
addEventListener('hashchange',route);
R.onProgress(()=>side());
route();
R.sync.init();
})();
