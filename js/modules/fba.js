/* Module: Flux balance analysis & constraint-based modelling */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---------- a small two-phase simplex, enough for a toy model ---------- */
function simplexCore(T,basis,cost,nAllowed,iter){
  const m=T.length, N=T[0].length-1;
  for(let it=0;it<iter;it++){
    let enter=-1;
    for(let j=0;j<nAllowed;j++){ if(basis.indexOf(j)>=0) continue;
      let z=0; for(let i=0;i<m;i++) z+=cost[basis[i]]*T[i][j];
      if(cost[j]-z<-1e-9){ enter=j; break; } }
    if(enter<0) return true;
    let leave=-1,best=Infinity;
    for(let i=0;i<m;i++){ if(T[i][enter]>1e-9){ const r=T[i][N]/T[i][enter];
      if(r<best-1e-12||(Math.abs(r-best)<1e-12&&(leave<0||basis[i]<basis[leave]))){ best=r; leave=i; } } }
    if(leave<0) return true;
    const piv=T[leave][enter];
    for(let j=0;j<=N;j++) T[leave][j]/=piv;
    for(let i=0;i<m;i++){ if(i===leave) continue; const f=T[i][enter]; if(Math.abs(f)>1e-12)
      for(let j=0;j<=N;j++) T[i][j]-=f*T[leave][j]; }
    basis[leave]=enter; }
  return false; }
function lpMin(A,b,c){
  const m=A.length,n=A[0].length; const AA=A.map(r=>r.slice()),bb=b.slice();
  for(let i=0;i<m;i++) if(bb[i]<0){ bb[i]=-bb[i]; for(let j=0;j<n;j++) AA[i][j]=-AA[i][j]; }
  const T=[]; for(let i=0;i<m;i++){ const row=new Array(n+m+1).fill(0);
    for(let j=0;j<n;j++) row[j]=AA[i][j]; row[n+i]=1; row[n+m]=bb[i]; T.push(row); }
  const basis=Array.from({length:m},(_,i)=>n+i);
  const c1=new Array(n+m).fill(0); for(let i=0;i<m;i++) c1[n+i]=1;
  simplexCore(T,basis,c1,n+m,4000);
  let p1=0; for(let i=0;i<m;i++) if(basis[i]>=n) p1+=T[i][n+m];
  if(p1>1e-6) return {status:'infeasible'};
  for(let i=0;i<m;i++){ if(basis[i]<n) continue; let piv=-1;
    for(let j=0;j<n;j++) if(Math.abs(T[i][j])>1e-9&&basis.indexOf(j)<0){ piv=j; break; }
    if(piv<0) continue; const p=T[i][piv];
    for(let j=0;j<=n+m;j++) T[i][j]/=p;
    for(let k=0;k<m;k++){ if(k===i) continue; const f=T[k][piv]; if(Math.abs(f)>1e-12) for(let j=0;j<=n+m;j++) T[k][j]-=f*T[i][j]; }
    basis[i]=piv; }
  const c2=new Array(n+m).fill(0); for(let j=0;j<n;j++) c2[j]=c[j];
  const ok=simplexCore(T,basis,c2,n,4000);
  const x=new Array(n).fill(0); for(let i=0;i<m;i++) if(basis[i]<n) x[basis[i]]=T[i][n+m];
  return {status:ok?'optimal':'unbounded',x}; }
function fba(S,lb,ub,obj,sense){
  const nm=S.length,nr=S[0].length; const u=ub.map((v,j)=>v-lb[j]);
  if(u.some(v=>v<-1e-9)) return {status:'infeasible'};
  const rows=[],rhs=[];
  for(let i=0;i<nm;i++){ const r=new Array(2*nr).fill(0); let s=0;
    for(let j=0;j<nr;j++){ r[j]=S[i][j]; s-=S[i][j]*lb[j]; } rows.push(r); rhs.push(s); }
  for(let j=0;j<nr;j++){ const r=new Array(2*nr).fill(0); r[j]=1; r[nr+j]=1; rows.push(r); rhs.push(Math.max(0,u[j])); }
  const c=new Array(2*nr).fill(0); for(let j=0;j<nr;j++) c[j]=(sense==='max'?-1:1)*obj[j];
  const res=lpMin(rows,rhs,c);
  if(res.status!=='optimal') return res;
  const v=res.x.slice(0,nr).map((x,j)=>x+lb[j]);
  let z=0; for(let j=0;j<nr;j++) z+=obj[j]*v[j];
  return {status:'optimal',v,obj:z}; }

/* ---------- the toy model ---------- */
const RX=[{id:'v1',n:'Glucose uptake',g:'GLUT'},{id:'v2',n:'Glycolysis',g:'HK/PFK/PK'},{id:'v3',n:'Pyruvate dehydrogenase',g:'PDH'},
 {id:'v4',n:'TCA cycle',g:'CS/IDH/…'},{id:'v5',n:'Oxidative phosphorylation',g:'ETC/ATP synthase'},{id:'v6',n:'O₂ uptake',g:'—'},
 {id:'v7',n:'Fermentation to lactate',g:'LDH'},{id:'v8',n:'Lactate export',g:'MCT'},{id:'v9',n:'CO₂ export',g:'—'},{id:'v10',n:'ATP demand (objective)',g:'—'}];
const MET=['Glc','PYR','AcCoA','NADH','ATP','O₂','CO₂','Lac'];
const S=[[1,-1,0,0,0,0,0,0,0,0],[0,2,-1,0,0,0,-1,0,0,0],[0,0,1,-1,0,0,0,0,0,0],[0,2,1,3,-1,0,-1,0,0,0],
 [0,2,0,1,2,0,0,0,0,-1],[0,0,0,0,-0.5,1,0,0,0,0],[0,0,1,2,0,0,0,0,-1,0],[0,0,0,0,0,0,1,-1,0,0]];

/* ---- hero: the constraint idea ---- */
function cone(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%11000)/2750); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Every flux distribution the stoichiometry allows','Steady state: what goes in must come out (S·v = 0)','Capacity bounds: uptake rates, irreversibility, knockouts','Optimise an objective: one point on the edge of what is possible'][ph]}</text>`;
    const cx=300, cy=200;
    g+=`<polygon points="${cx-170},${cy+110} ${cx+190},${cy+110} ${cx+150},${cy-100} ${cx-110},${cy-120}" fill="var(--mute)" opacity="${ph===0?0.25:0.1}" stroke="var(--mute)"/>`;
    if(ph>=1) g+=`<polygon points="${cx-120},${cy+80} ${cx+140},${cy+80} ${cx+110},${cy-60} ${cx-70},${cy-80}" fill="var(--C)" opacity=".25" stroke="var(--C)" stroke-width="2"/>`;
    if(ph>=2) g+=`<polygon points="${cx-80},${cy+50} ${cx+90},${cy+50} ${cx+70},${cy-30} ${cx-40},${cy-45}" fill="var(--A)" opacity=".3" stroke="var(--A)" stroke-width="2"/>`;
    if(ph>=3){ const k=((t%2750)/2750); g+=`<line x1="${cx-120}" y1="${cy+120}" x2="${cx+120}" y2="${cy-120}" stroke="var(--T)" stroke-dasharray="5 4"/><circle cx="${cx+70}" cy="${cy-30}" r="9" fill="var(--T)"/><text x="${cx+86}" y="${cy-34}" font-size="13" font-weight="700" fill="var(--ink)">optimum</text>`; }
    const lab=[['all flux vectors','var(--mute)'],['S·v = 0 (steady state)','var(--C)'],['lb ≤ v ≤ ub (capacity)','var(--A)'],['max cᵀv','var(--T)']];
    lab.forEach((l,i)=>{ if(ph>=i) g+=`<rect x="560" y="${80+i*44}" width="14" height="14" rx="4" fill="${l[1]}" opacity=".6"/><text x="582" y="${92+i*44}" font-size="13.5" fill="var(--ink)">${l[0]}</text>`; });
    g+=`<text x="20" y="344" font-size="12.5" fill="var(--mute)">No kinetic parameters are needed — only stoichiometry, reversibility and a few measured exchange rates.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- objective choice ---- */
function objchoice(el){
  const svg=stage(el,'0 0 800 280',250); let cur='atp';
  const bar=R.h(`<div class="filters"><button class="on" data-k="atp">Maximise ATP</button><button data-k="lac">Maximise lactate export</button><button data-k="co2">Maximise CO₂ export</button></div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const objFor=k=>{ const o=new Array(10).fill(0); o[{atp:9,lac:7,co2:8}[k]]=1; return o; };
  const draw=()=>{ const lb=new Array(10).fill(0), ub=new Array(10).fill(1000); ub[0]=10; ub[5]=1000;
    const r=fba(S,lb,ub,objFor(cur),'max'); const v=r.v||new Array(10).fill(0);
    let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">The same model, three objectives, three very different cells</text>`;
    const mx=Math.max(...v,1);
    RX.forEach((rx,i)=>{ const y=50+i*21; const w=v[i]/mx*380;
      g+=`<text x="210" y="${y+10}" text-anchor="end" font-size="12.5" fill="var(--ink)">${rx.n}</text><rect x="220" y="${y}" width="${Math.max(0,w)}" height="13" rx="4" fill="${v[i]>1e-6?'var(--A)':'var(--line)'}"/><text x="${226+Math.max(0,w)}" y="${y+11}" font-size="11.5" fill="var(--mute)">${v[i].toFixed(1)}</text>`; });
    const txt={atp:'Maximising ATP gives full respiration: all pyruvate through PDH and the TCA cycle, no fermentation.',
      lac:'Maximising lactate export gives pure fermentation — the same network, a completely different phenotype.',
      co2:'Maximising CO₂ burns carbon through the TCA cycle without regard to energy yield.'}[cur];
    cap.innerHTML=`<b>${txt}</b> The objective is an assumption about what the cell is doing, not a property of the network. Growth (biomass) is a reasonable proxy for microbes in exponential growth; for human cells it is often wrong.`;
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=b.dataset.k; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: interactive FBA + FVA ---- */
const POS={Glc:[70,70],PYR:[70,180],AcCoA:[70,280],NADH:[300,200],ATP:[520,120],'O₂':[300,60],'CO₂':[520,290],Lac:[300,300]};
function fbaLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Glucose uptake limit <output></output></span><input type="range" id="fg" min="0" max="20" step="0.5" value="10"></label>
   <label><span>O₂ uptake limit <output></output></span><input type="range" id="fo" min="0" max="60" step="1" value="60"></label>
   <label>Objective<select id="fj"><option value="9">Maximise ATP production</option><option value="7">Maximise lactate export</option></select></label>
   <div id="fko" class="row" style="gap:6px"></div>
   <label><span>FVA at this fraction of the optimum <output></output></span><input type="range" id="fv" min="0.5" max="1" step="0.01" value="0.95"></label>
   <p class="note">A ten-reaction model of central carbon metabolism, solved by linear programming in your browser. Knock out a reaction to mimic a gene deletion.</p></div>
   <div><div class="fig" style="min-height:340px"><svg id="fp"></svg></div><div class="stats" id="fst"></div><div class="verdict" id="fvv"></div><details class="out" style="margin-top:10px;border:1px solid var(--line);border-radius:10px"><summary>Flux table with variability ranges</summary><div class="tbl" id="ftab"></div></details></div></div>`;
  const ko=new Set();
  R.$('#fko',el).innerHTML=RX.map((r,i)=>`<button data-i="${i}" style="min-height:34px;padding:0 8px;font-size:12.5px">${r.id} ✕</button>`).join('');
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='fv'?Math.round(i.value*100)+'%':i.value; i.addEventListener('input',f); f();});
  const paint=()=>{ const glc=+R.$('#fg',el).value, o2=+R.$('#fo',el).value, oj=+R.$('#fj',el).value, frac=+R.$('#fv',el).value;
    const lb=new Array(10).fill(0), ub=new Array(10).fill(1000); ub[0]=glc; ub[5]=o2; ko.forEach(i=>ub[i]=0);
    const obj=new Array(10).fill(0); obj[oj]=1;
    const res=fba(S,lb,ub,obj,'max'); const ok=res.status==='optimal'; const v=ok?res.v:new Array(10).fill(0);
    let ranges=null;
    if(ok&&res.obj>1e-9){ const lb2=lb.slice(); lb2[oj]=res.obj*frac; ranges=RX.map((_,j)=>{ const o=new Array(10).fill(0); o[j]=1;
      const mn=fba(S,lb2,ub,o,'min'), mx=fba(S,lb2,ub,o,'max');
      return [mn.status==='optimal'?mn.obj:0, mx.status==='optimal'?mx.obj:0]; }); }
    const svg=R.$('#fp',el), W=svg.parentNode.clientWidth||560, sc=W/600, H=340*sc;
    const P=k=>[POS[k][0]*sc,POS[k][1]*sc];
    const mxv=Math.max(...v,1);
    const arrow=(a,b,flux,lab)=>{ const [x1,y1]=P(a),[x2,y2]=P(b); const w=1+flux/mxv*9; const c=flux>1e-6?'var(--A)':'var(--line)';
      const mxp=(x1+x2)/2,myp=(y1+y2)/2; const ang=Math.atan2(y2-y1,x2-x1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" opacity=".85"/>`+
        `<path d="M${x2},${y2} L${x2-12*Math.cos(ang-0.4)},${y2-12*Math.sin(ang-0.4)} L${x2-12*Math.cos(ang+0.4)},${y2-12*Math.sin(ang+0.4)} Z" fill="${c}"/>`+
        `<text x="${mxp}" y="${myp-6}" text-anchor="middle" font-size="${11*Math.max(0.8,sc)}" fill="var(--ink)" paint-order="stroke" stroke="var(--bg)" stroke-width="3">${lab} ${flux.toFixed(1)}</text>`; };
    let g='';
    g+=arrow('Glc','PYR',v[1],'v2')+arrow('PYR','AcCoA',v[2],'v3')+arrow('AcCoA','NADH',v[3],'v4')+arrow('NADH','ATP',v[4],'v5')+arrow('PYR','Lac',v[6],'v7')+arrow('O₂','NADH',v[5],'v6')+arrow('AcCoA','CO₂',v[8],'v9');
    const [ax,ay]=P('ATP'); g+=`<line x1="${ax}" y1="${ay}" x2="${ax+70*sc}" y2="${ay}" stroke="${v[9]>1e-6?'var(--T)':'var(--line)'}" stroke-width="${1+v[9]/mxv*9}"/><text x="${ax+74*sc}" y="${ay+4}" font-size="${12*Math.max(0.8,sc)}" font-weight="700" fill="var(--T)">v10 ${v[9].toFixed(1)}</text>`;
    const [gx,gy]=P('Glc'); g+=`<line x1="${gx-50*sc}" y1="${gy}" x2="${gx}" y2="${gy}" stroke="${v[0]>1e-6?'var(--A)':'var(--line)'}" stroke-width="${1+v[0]/mxv*9}"/><text x="${gx-54*sc}" y="${gy+4}" text-anchor="end" font-size="${11.5*Math.max(0.8,sc)}" fill="var(--mute)">v1 ${v[0].toFixed(1)}</text>`;
    const [lx,ly]=P('Lac'); g+=`<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${ly+36*sc}" stroke="${v[7]>1e-6?'var(--A)':'var(--line)'}" stroke-width="${1+v[7]/mxv*9}"/><text x="${lx+6}" y="${ly+34*sc}" font-size="${11.5*Math.max(0.8,sc)}" fill="var(--mute)">v8 ${v[7].toFixed(1)}</text>`;
    Object.keys(POS).forEach(k=>{ const [x,y]=P(k); g+=`<circle cx="${x}" cy="${y}" r="${20*Math.max(0.7,sc)}" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${12*Math.max(0.8,sc)}" font-weight="600" fill="var(--ink)">${k}</text>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=(H+8)+'px'; svg.innerHTML=g;
    const yieldPer=v[0]>1e-6?res.obj/v[0]:0;
    R.$('#fst',el).innerHTML=`<div class="stat"><b>${ok?res.obj.toFixed(1):'—'}</b><span>objective value</span></div><div class="stat"><b>${yieldPer.toFixed(1)}</b><span>per glucose consumed</span></div><div class="stat"><b>${v[6]>1e-6?Math.round(v[6]/(v[2]+v[6]||1)*100):0}%</b><span>pyruvate to fermentation</span></div><div class="stat"><b>${ko.size}</b><span>knockouts</span></div>`;
    if(ranges) R.$('#ftab',el).innerHTML=`<table class="ref" style="font-size:13px"><thead><tr><th>Reaction</th><th>Genes</th><th style="text-align:right">Flux</th><th style="text-align:right">FVA min</th><th style="text-align:right">FVA max</th></tr></thead><tbody>${RX.map((r,j)=>`<tr${ko.has(j)?' style="opacity:.45"':''}><td>${r.id} ${r.n}</td><td style="color:var(--mute)">${r.g}</td><td style="text-align:right;font-family:var(--fm)">${v[j].toFixed(2)}</td><td style="text-align:right;font-family:var(--fm)">${ranges[j][0].toFixed(2)}</td><td style="text-align:right;font-family:var(--fm)">${ranges[j][1].toFixed(2)}</td></tr>`).join('')}</tbody></table>`;
    else R.$('#ftab',el).innerHTML='<p class="note">No feasible non-zero solution to analyse.</p>';
    let msg='';
    if(!ok||res.obj<1e-9) msg='<b>No flux is possible.</b> Either the substrate is cut off or a knockout has blocked every route to the objective — the model is telling you the reaction is essential under these conditions.';
    else if(oj===9&&v[6]>1e-6&&v[2]>1e-6) msg=`<b>Mixed respiration and fermentation.</b> Oxygen limits how much NADH can be re-oxidised by the electron transport chain, so the surplus goes to lactate. ATP yield is ${yieldPer.toFixed(1)} per glucose, between the fermentative (2) and fully respiratory (24) extremes of this toy model.`;
    else if(oj===9&&v[6]>1e-6) msg=`<b>Pure fermentation.</b> With no oxidative route the cell can only make ${yieldPer.toFixed(1)} ATP per glucose — the Pasteur effect, reproduced from stoichiometry alone.`;
    else if(oj===9) msg=`<b>Full respiration:</b> ${yieldPer.toFixed(1)} ATP per glucose in this simplified stoichiometry. Lower the oxygen limit to force fermentation.`;
    else msg='Maximising lactate export turns the same network into a fermenting cell. The objective is a modelling choice, and it determines the predicted phenotype.';
    if(ranges&&frac<0.99) msg+=` At ${Math.round(frac*100)}% of the optimum the FVA ranges open up: several different flux distributions achieve almost the same objective, which is why a single FBA solution should never be read as "the" flux state.`;
    R.$('#fvv',el).innerHTML=msg; };
  R.$('#fko',el).onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const i=+b.dataset.i;
    if(ko.has(i)){ ko.delete(i); b.classList.remove('pri'); } else { ko.add(i); b.classList.add('pri'); } paint(); };
  R.$$('input,select',el).forEach(i=>i.addEventListener('input',paint));
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,150);}); ro.observe(R.$('#fp',el).parentNode); R.onCleanup(()=>ro.disconnect());
  paint();
}

R.register({
 id:'fba', title:'Flux balance analysis & metabolic modelling', short:'Flux balance analysis', track:'Networks, modelling & interpretation', color:'var(--G)', level:'Advanced', time:'≈ 5 hours', hero:'cone',
 tagline:'Predict metabolic fluxes without kinetics: stoichiometric models, steady state and capacity constraints, objectives, FVA and alternate optima, context-specific models from omics, gene essentiality and strain design.',
 overview:`<p>Metabolism is the one part of the cell where we have an almost complete parts list: thousands of reactions with known stoichiometry. <b>Constraint-based modelling</b> exploits that. Rather than estimating hundreds of unmeasurable kinetic parameters, it asks a simpler question: given that mass must balance at steady state, and given a few measured uptake rates, which flux distributions are even <i>possible</i> — and which one does an objective pick out?</p>
 <p>The core method, <b>flux balance analysis (FBA)</b>, is a linear program: maximise an objective subject to S·v = 0 and lb ≤ v ≤ ub. It predicts growth rates, by-product secretion, gene essentiality and the effect of knockouts, and it scales from ten reactions to genome-scale models with thousands. The lab in this module solves a real (small) linear program in your browser.</p>`,
 objectives:['Write a metabolic network as a stoichiometric matrix and state the FBA problem','Explain the steady-state and capacity assumptions and when they break','Choose and defend an objective function','Run FBA, pFBA and FVA and interpret alternate optima','Build context-specific models from transcriptomic or proteomic data','Predict gene essentiality and design knockouts, and validate against data'],
 concepts:[
  {title:'The constraint-based idea',html:`<p>Let <b>S</b> be the stoichiometric matrix (metabolites × reactions) and <b>v</b> the vector of fluxes. Three assumptions define the solution space:</p>
  <ol><li><b>Steady state</b>: internal metabolite concentrations do not change, so S·v = 0. Valid for exponential growth or a stable physiological state, not for rapid dynamics.</li>
  <li><b>Capacity and directionality</b>: lb ≤ v ≤ ub encodes irreversibility, measured uptake rates, and knockouts (ub = lb = 0).</li>
  <li><b>Objective</b>: among the many feasible solutions, pick one that maximises cᵀv.</li></ol>
  <p>The feasible set is a convex polytope; the optimum lies on its boundary, and linear programming finds it in milliseconds even for genome-scale models. Nothing here requires enzyme kinetics or metabolite concentrations — which is both the method's power and its main limitation.</p>`},
  {title:'Building and validating a model',html:`<ul><li><b>Published models</b>: BiGG and MetaNetX host curated genome-scale models — <i>E. coli</i> iML1515, yeast-GEM, Human-GEM and Recon3D for human metabolism, and models for many pathogens including <i>Candida</i> species.</li>
  <li><b>Draft reconstruction</b> from a genome: CarveMe, ModelSEED, gapseq, RAVEN. Drafts always need gap-filling and manual curation.</li>
  <li><b>Gene–protein–reaction (GPR) rules</b> link genes to reactions with AND/OR logic — essential for simulating gene (not reaction) knockouts.</li>
  <li><b>Quality control with memote</b>: a standardised test suite that scores stoichiometric consistency, mass and charge balance, annotation coverage, blocked reactions and energy-generating cycles. Run it before trusting any prediction and report the score.</li>
  <li><b>Medium definition</b> is part of the model: which exchange reactions are open, and at what rates. Most contradictory results trace back to a different medium, not different biology.</li></ul>`},
  {title:'Objectives, and their limits',anim:'objchoice',caption:'One network, three objectives — three different predicted cells.',html:`<p>The objective encodes an assumption about what the cell is doing:</p>
  <ul><li><b>Biomass</b>: a pseudo-reaction consuming precursors in measured proportions. A good proxy for microbes in exponential growth; its composition matters and should come from measurements of the organism.</li>
  <li><b>ATP production or maintenance</b>: useful for energy questions and for human cells, which are rarely maximising growth.</li>
  <li><b>Product yield</b>: for metabolic engineering.</li>
  <li><b>Minimal adjustment</b>: MOMA and ROOM assume a knockout strain stays close to the wild-type flux distribution rather than re-optimising — often more accurate for immediate knockout phenotypes.</li></ul>
  <div class="key">For mammalian cells, "maximise biomass" is usually indefensible: a hepatocyte is not trying to divide. Either model a specific, measurable objective, or avoid objectives altogether and use the feasible space (FVA, sampling).</div>`},
  {title:'Alternate optima: pFBA, FVA and sampling',html:`<p>Linear programs usually have many solutions with the same objective value. Reporting one as "the" flux state is the most common misuse of FBA.</p>
  <ul><li><b>pFBA</b> (parsimonious FBA): among optimal solutions, minimise total flux — a proxy for minimal enzyme cost, and far more reproducible than an arbitrary vertex.</li>
  <li><b>FVA</b>: for each reaction, the minimum and maximum flux compatible with (a fraction of) the optimum. Narrow ranges mean a determined flux; wide ranges mean the data do not constrain it. The lab computes this live.</li>
  <li><b>Flux sampling</b> (ACHR, OptGP): sample the feasible space uniformly and look at distributions rather than single values — the honest answer when no objective is defensible.</li>
  <li><b>Loops</b>: thermodynamically infeasible internal cycles can carry arbitrary flux. Use loopless FBA (ll-FBA) or thermodynamic constraints when cycles appear.</li></ul>`},
  {title:'Context-specific models from omics',html:`<p>A genome-scale model contains every reaction the organism <i>can</i> run. A particular cell type or condition runs a subset. Integration algorithms prune the model using expression or proteomics data:</p>
  <ul><li><b>GIMME</b>: penalise flux through reactions whose genes are below a threshold while meeting a required objective.</li>
  <li><b>iMAT</b>: maximise agreement between flux activity and high/low expression categories, without requiring an objective.</li>
  <li><b>INIT / tINIT</b>: build a model keeping reactions supported by expression or proteomic evidence (Human Protein Atlas-style data).</li>
  <li><b>Troppo</b> and <b>CORDA</b>, <b>riptide</b>: frameworks implementing several of these consistently; <b>Troppo</b> is convenient for applying GIMME/iMAT/tINIT/FASTCORE to the same model and data.</li></ul>
  <p>Results are sensitive to thresholds and to the algorithm. Run more than one, compare the reactions they agree on, and validate against measured exchange fluxes.</p>`},
  {title:'What FBA can and cannot do',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Can</th><th>Cannot</th></tr></thead><tbody>
  <tr><td>Predict growth rate and by-products from a medium</td><td>Predict metabolite concentrations</td></tr>
  <tr><td>Rank gene essentiality and knockout effects</td><td>Capture transcriptional or allosteric regulation (unless added, e.g. rFBA, ME-models)</td></tr>
  <tr><td>Design strains (OptKnock, OptForce, cameo)</td><td>Predict dynamics without extensions (dFBA)</td></tr>
  <tr><td>Interpret ¹³C flux or exchange measurements in a network context</td><td>Replace measurement: predictions need validation</td></tr>
  <tr><td>Model microbial communities (SteadyCom, MICOM)</td><td>Handle enzyme capacity without extensions (GECKO, ecModels)</td></tr></tbody></table></div>
  <p>Extensions fix many of these: <b>dFBA</b> steps through time with changing medium; <b>GECKO/ecModels</b> add enzyme-abundance constraints; <b>ME-models</b> include gene expression costs; <b>thermodynamic FBA</b> adds ΔG constraints.</p>`}
 ],
 workflow:{title:'A constraint-based modelling project',steps:[
  {phase:'pre',name:'Pick or build the model',tools:'BiGG, Human-GEM, CarveMe',in:'Organism / cell type',out:'Draft GEM',what:'Start from a curated model where one exists; otherwise reconstruct from the genome and expect substantial curation.'},
  {phase:'qc',name:'Validate the model',tools:'memote',in:'Draft GEM',out:'QC report',what:'Stoichiometric consistency, mass/charge balance, annotations, blocked reactions, energy-generating cycles.',qc:'memote score reported; no ATP generation from nothing.',cmd:'memote report snapshot --filename report.html model.xml'},
  {phase:'pre',name:'Define the medium',tools:'exchange bounds',in:'QC report',out:'Constrained model',what:'Open only the exchanges present in your experiment, with measured uptake rates where available.',lang:'python',cmd:'model.medium = {"EX_glc__D_e": 10, "EX_o2_e": 20, "EX_nh4_e": 1000}'},
  {phase:'core',name:'Choose the objective',tools:'biomass, ATP, product',in:'Constrained model',out:'Objective',what:'Justify it from the biology; for mammalian cells consider avoiding optimisation entirely.'},
  {phase:'core',name:'FBA and pFBA',tools:'COBRApy, COBRA Toolbox',in:'Objective',out:'Flux distribution',what:'Solve; then use pFBA for a parsimonious, reproducible solution.',lang:'python',cmd:'sol = model.optimize()\npfba_sol = cobra.flux_analysis.pfba(model)'},
  {phase:'core',name:'Flux variability',tools:'FVA, sampling',in:'Flux distribution',out:'Flux ranges',what:'Report ranges at 90–100% of the optimum, or sample the feasible space.',lang:'python',cmd:'fva = cobra.flux_analysis.flux_variability_analysis(model, fraction_of_optimum=0.95)'},
  {phase:'core',name:'Context-specific model',tools:'Troppo, GIMME, iMAT, tINIT',in:'Expression / proteomics',out:'Tissue model',what:'Prune the model to reactions supported by your omics data; compare algorithms and thresholds.'},
  {phase:'down',name:'Essentiality & knockouts',tools:'single/double deletion, MOMA',in:'Tissue model',out:'Essential genes',what:'Simulate gene deletions through GPR rules; compare with CRISPR screens where available.',lang:'python',cmd:'ko = cobra.flux_analysis.single_gene_deletion(model)\nmoma = cobra.flux_analysis.moma(model, solution=wt_solution)'},
  {phase:'down',name:'Validate',tools:'exchange rates, ¹³C flux, growth data',in:'Essential genes',out:'Validated predictions',what:'Compare predicted uptake/secretion with measurements; a model that cannot reproduce known physiology cannot predict new.'},
  {phase:'out',name:'Visualise & share',tools:'Escher, SBML, memote',in:'Validated predictions',out:'Maps and model files',what:'Flux maps, the SBML model, the medium, solver settings and versions.'}]},
 codeIntro:'Python with COBRApy, which is the standard; the COBRA Toolbox in MATLAB and Troppo for omics integration cover the same ground.',
 code:[
  {title:'FBA, pFBA and FVA with COBRApy',lang:'python',code:'import cobra\nfrom cobra.io import load_model\n\nmodel = load_model("iML1515")                       # E. coli genome-scale model\nmodel.medium = {**model.medium, "EX_glc__D_e": 10, "EX_o2_e": 20}\n\nsol = model.optimize()\nprint(f"growth {sol.objective_value:.3f} /h")\nprint(model.summary())                              # uptake and secretion rates\n\npf = cobra.flux_analysis.pfba(model)\nfva = cobra.flux_analysis.flux_variability_analysis(model, fraction_of_optimum=0.95)\nfva["range"] = fva.maximum - fva.minimum\nprint(fva.sort_values("range", ascending=False).head(10))',note:'Reactions with a wide FVA range are not determined by the data — never report their single FBA value as a prediction.'},
  {title:'Anaerobic shift and gene essentiality',lang:'python',code:'with model:                                          # changes revert on exit\n    model.reactions.EX_o2_e.lower_bound = 0\n    anaerobic = model.optimize().objective_value\nprint(f"aerobic {sol.objective_value:.2f} vs anaerobic {anaerobic:.2f} /h")\n\nko = cobra.flux_analysis.single_gene_deletion(model)\nko["ratio"] = ko.growth / sol.objective_value\nessential = ko[ko.ratio < 0.01]\nprint(f"{len(essential)} essential genes of {len(model.genes)}")\n\n# knockouts that merely slow growth are often the interesting ones\nprint(ko[(ko.ratio > 0.01) & (ko.ratio < 0.5)].head())'},
  {title:'Validate the model with memote, then draw it with Escher',lang:'bash',code:'pip install cobra memote escher\nmemote report snapshot --filename memote_report.html model.xml\nmemote run --solver glpk model.xml        # terminal summary with the score\n\n# Escher: interactive flux maps in a notebook or the browser\npython -c "import escher; escher.Builder(map_name=\'e_coli_core.Core metabolism\').display_in_browser()"'},
  {title:'Context-specific model from expression data',lang:'python',code:'# Troppo applies GIMME / iMAT / tINIT / FASTCORE to one model consistently\nfrom troppo.methods_wrappers import ReconstructionWrapper\nfrom troppo.omics.core import OmicsContainer\nimport numpy as np\n\nrw = ReconstructionWrapper(model, ttg_ratio=9999)\nscores = {g: float(np.log2(tpm[g] + 1)) for g in tpm.index}      # gene -> expression score\noc = OmicsContainer(omicstype="transcriptomics", condition="tumour",\n                    data=scores, nomenclature="entrez_id")\n\nkeep = rw.run_from_omics(omics_data=oc, algorithm="fastcore",\n                         and_or_funcs=(min, max), integration_strategy=("threshold", 1.0))\ncontext_model = model.copy()\ncontext_model.remove_reactions([r for r in context_model.reactions if not keep.get(r.id, False)],\n                               remove_orphans=True)\nprint(len(context_model.reactions), "reactions kept of", len(model.reactions))',note:'Run at least two algorithms and two thresholds; report the reactions they agree on rather than one run.'}],
 sim:'fbaLab', simTitle:'Lab: solve a metabolic model', simIntro:'A ten-reaction model of central carbon metabolism with a real linear-programming solver. Change the glucose and oxygen limits, knock reactions out, switch the objective, and open the flux table to see variability ranges.',
 sims:{fbaLab}, anims:{cone,objchoice},
 pitfalls:[
  {t:'Reporting one flux solution',d:'Alternate optima are the rule. Use pFBA and report FVA ranges or sampled distributions.'},
  {t:'Biomass objective for human cells',d:'Most differentiated cells are not maximising growth; the prediction then reflects your assumption, not the cell.'},
  {t:'Undeclared medium',d:'Open exchanges are part of the model. Two labs "using iML1515" can get opposite answers from different media.'},
  {t:'Energy-generating cycles',d:'Unbalanced reactions can let a model make ATP from nothing. memote tests for this; fix before interpreting.'},
  {t:'Threshold-driven context models',d:'GIMME/iMAT results shift with the expression cut-off. Compare algorithms and thresholds.'},
  {t:'No validation',d:'Predicted essentiality and secretion should be checked against growth data, exchange measurements or CRISPR screens.'}],
 practice:{intro:'Constraint-based modelling gives an exact answer to a question that is easy to state wrongly. Most mistakes are in the objective, the medium definition, and the belief that one optimal solution is the solution.',dos:['<b>Define the medium explicitly</b> by setting exchange reaction bounds, and report them. The default bounds in a downloaded model are not your experiment.','<b>Validate the model first</b>: run MEMOTE, check mass and charge balance, look for energy-generating cycles that produce ATP from nothing.','<b>Check for blocked and orphan reactions</b> and gaps before interpreting any flux.','<b>Use FVA</b>, not a single FBA solution — the optimum is usually degenerate and many fluxes are unconstrained at the optimum.','<b>State and justify the objective.</b> Biomass maximisation is reasonable for a fast-growing microbe in exponential phase, and a poor assumption for a human cell or a stationary-phase culture.','<b>Constrain with measured uptake and secretion rates</b> wherever possible; this is what turns a qualitative model into a quantitative one.','<b>Use pFBA or a flux-minimisation secondary objective</b> to pick a parsimonious solution among equivalent optima.','<b>Compare predictions to measured fluxes (¹³C-MFA) or essentiality screens</b>, and report the agreement rate.','<b>Record model version, solver and tolerances</b>; results can differ near the tolerance.'],donts:['<b>Don\'t report one flux distribution as \'the\' flux distribution.</b> Report FVA ranges.','<b>Don\'t use biomass maximisation for a mammalian cell line</b> without justification, and don\'t interpret the biomass coefficient values as measured.','<b>Don\'t interpret a zero flux as \'the reaction does not occur\'</b> — it may simply not be required at the optimum.','<b>Don\'t build a context-specific model by naive expression thresholding</b> and then be surprised that the result depends on the threshold; test several.','<b>Don\'t ignore thermodynamic infeasibility</b> — loops can carry flux in FBA with no driving force.','<b>Don\'t compare growth rates across models with different biomass definitions.</b>','<b>Don\'t treat gene-essentiality predictions as gene function.</b> Essentiality in silico depends entirely on the medium.','<b>Don\'t add reactions to fix a gap without a reference</b>; gap-filling silently invents biochemistry.'],recovery:[{s:'Growth rate is zero',c:'A missing nutrient in the medium, a blocked essential pathway, or an inconsistent biomass reaction.',f:'Open all exchanges to check the model can grow at all, then close them one by one to find the missing component. Use <code>find_blocked_reactions</code>.'},{s:'Growth rate is implausibly high',c:'An energy-generating cycle, an unbalanced reaction, or an unintentionally open exchange.',f:'Run MEMOTE\'s energy-cycle test and check for exchanges with infinite bounds.'},{s:'Fluxes change completely between solver runs',c:'Degenerate optimum — many solutions give the same objective value.',f:'Use pFBA for a reproducible solution and FVA to report the range; never interpret an arbitrary vertex.'},{s:'Predicted essential genes do not match the screen',c:'Medium mismatch, isozyme and complex rules (GPR) mis-encoded, or the screen\'s threshold.',f:'Match the in-silico medium to the actual culture conditions first; this usually resolves most of the discrepancy.'},{s:'Context-specific model differs wildly with the expression threshold',c:'Thresholding is an arbitrary and influential choice.',f:'Run several thresholds and report the consensus reactions; treat threshold-sensitive conclusions as unsupported.'},{s:'Flux through a reaction with no thermodynamic driving force',c:'A futile loop.',f:'Apply loopless FBA (<code>ll-FBA</code>) or thermodynamic constraints.'}],rules:'<b>The medium and the objective are the model.</b> Change either and every flux changes; report both as prominently as the result.'},
 quiz:[
  {q:'What does the steady-state assumption S·v = 0 mean?',o:['All fluxes are zero','Internal metabolite concentrations are not changing, so production balances consumption','Reactions are reversible','The objective is maximised'],a:1,why:'It is a mass balance on internal metabolites, not on the fluxes themselves.'},
  {q:'Why does FBA need no kinetic parameters?',o:['It assumes enzymes are saturated','It only uses stoichiometry, directionality and capacity bounds','It measures concentrations','It uses machine learning'],a:1,why:'The feasible flux space is defined by mass balance and bounds alone.'},
  {q:'Two flux distributions give the same maximal growth rate. What should you do?',o:['Pick the first one the solver returns','Use pFBA and report FVA ranges or sample the space','Increase the bounds','Change the objective until it is unique'],a:1,why:'Alternate optima must be reported, not hidden.'},
  {q:'In the lab model, setting the oxygen bound to zero drops ATP yield from 24 to 2 per glucose. What is this?',o:['A solver artefact','The Pasteur effect: without respiration only substrate-level phosphorylation remains','A knockout','An energy-generating cycle'],a:1,why:'Fermentation regenerates NAD⁺ but yields far less ATP.'},
  {q:'What does memote check?',o:['Growth rate accuracy','Model quality: stoichiometric consistency, mass/charge balance, annotations, energy cycles','Expression data integration','Solver speed'],a:1,why:'It is a standardised model test suite and score.'},
  {q:'Which method assumes a knockout strain stays close to the wild-type flux distribution?',o:['pFBA','MOMA','FVA','iMAT'],a:1,why:'MOMA (and ROOM) minimise adjustment rather than re-optimising the objective.'}],
 resources:[
  {t:'COBRApy documentation',u:'https://cobrapy.readthedocs.io/',d:'FBA, FVA, deletions, sampling in Python'},
  {t:'memote',u:'https://memote.readthedocs.io/',d:'genome-scale model test suite'},
  {t:'BiGG Models',u:'http://bigg.ucsd.edu/',d:'curated genome-scale models'},
  {t:'Human-GEM',u:'https://github.com/SysBioChalmers/Human-GEM',d:'human metabolic model and tINIT workflows'},
  {t:'Troppo',u:'https://github.com/BioSystemsUM/troppo',d:'omics integration: GIMME, iMAT, tINIT, FASTCORE'},
  {t:'Escher',u:'https://escher.github.io/',d:'interactive flux maps'},
  {t:'cameo',u:'https://cameo.bio/',d:'strain design on top of COBRApy'}]
});
})();
