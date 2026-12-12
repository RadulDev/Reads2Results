/* Module: AI-driven drug discovery & CADD */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: funnel ---- */
function ddHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['A screening funnel, with computation at every stage','Virtual screening: rank a library you will never physically test','Generative design: propose molecules that do not yet exist','Nothing counts until something is synthesised and measured'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(53);
    if(ph===0){ const S=[['library',1e9,'var(--C)'],['virtual hits',1e4,'var(--C)'],['assayed',1e3,'var(--A)'],['confirmed hits',40,'var(--A)'],['leads',5,'var(--T)'],['candidate',1,'var(--T)']];
      S.forEach(([n,v,c],i)=>{ const y=78+i*40; const w=(Math.log10(v)+1)/10*560;
        g+=`<rect x="${400-w/2}" y="${y}" width="${w}" height="30" rx="6" fill="${c}" opacity=".8"/><text x="400" y="${y+20}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text>`;
        g+=`<text x="${400+w/2+12}" y="${y+20}" font-size="11.5" fill="var(--mute)">${v>=1e4?v.toExponential(0):v}</text>`; }); }
    if(ph===1){ g+=`<rect x="90" y="120" width="180" height="140" rx="12" fill="var(--C)" opacity=".2" stroke="var(--C)"/><text x="180" y="196" text-anchor="middle" font-size="13" fill="var(--ink)">10⁹ molecules</text>`;
      for(let i=0;i<9;i++) g+=`<path d="M278,${130+i*15} L${420},${150+i*10}" stroke="var(--line)" stroke-dasharray="3 3"/>`;
      g+=`<rect x="430" y="140" width="150" height="90" rx="12" fill="var(--panel2)" stroke="var(--line)"/><text x="505" y="178" text-anchor="middle" font-size="12.5" fill="var(--ink)">docking /</text><text x="505" y="200" text-anchor="middle" font-size="12.5" fill="var(--ink)">ML scoring</text>`;
      g+=`<path d="M590,186 L640,186" stroke="var(--A)" stroke-width="3"/><polygon points="640,186 628,180 628,192" fill="var(--A)"/>`;
      g+=`<text x="700" y="190" text-anchor="middle" font-size="13" fill="var(--A)">ranked list</text>`;
      g+=`<text x="90" y="300" font-size="12.5" fill="var(--T)">the ranking is only useful if the decoys you validated on resembled the library you are screening</text>`; }
    if(ph===2){ for(let i=0;i<5;i++){ const x=140+i*120, y=150+Math.sin(i)*30;
        const ring=(cx,cy,r)=>{ let p=''; for(let k=0;k<6;k++){ const a=k/6*6.283; p+=(k?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+','+(cy+Math.sin(a)*r).toFixed(1); } return p+'Z'; };
        g+=`<path d="${ring(x,y,22)}" stroke="${i<3?'var(--A)':'var(--mute)'}" stroke-width="2.5" fill="none" opacity="${i<3?1:0.4}"/>`;
        g+=`<line x1="${x+22}" y1="${y}" x2="${x+40}" y2="${y-14}" stroke="${i<3?'var(--A)':'var(--mute)'}" stroke-width="2.5" opacity="${i<3?1:0.4}"/>`; }
      g+=`<text x="140" y="250" font-size="12.5" fill="var(--mute)">generated molecules — the easy part</text>`;
      g+=`<text x="140" y="280" font-size="12.5" fill="var(--T)">synthesisability, selectivity, ADMET and a route to make them — the hard part</text>`; }
    if(ph===3){ const bars=[['predicted active',1.0,'var(--C)'],['synthesised',0.3,'var(--C)'],['measurably binds',0.08,'var(--A)'],['selective & cell-active',0.02,'var(--T)']];
      bars.forEach(([n,f,c],i)=>{ const y=100+i*56; g+=`<text x="300" y="${y+21}" text-anchor="end" font-size="13" fill="var(--ink)">${n}</text><rect x="312" y="${y}" width="${Math.max(6,f*360)}" height="32" rx="6" fill="${c}"/><text x="${322+Math.max(6,f*360)}" y="${y+22}" font-size="12.5" fill="var(--mute)">${(f*100).toFixed(0)}%</text>`; });
      g+=`<text x="300" y="330" text-anchor="end" font-size="12.5" fill="var(--mute)">illustrative attrition — prospective hit rates are the only honest measure of a screening method</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- methods ---- */
function ddmethods(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Ligand-based','No structure needed: similarity searching, pharmacophore models and QSAR trained on known actives. Works when you have actives and fails outside their chemical neighbourhood — which is where novelty lives.','var(--C)'],
   ['Structure-based docking','Place a molecule in a binding site and score the pose. Pose prediction is decent for well-behaved targets; <b>affinity</b> prediction from docking scores is poor, which is why docking is a ranking filter and not a measurement.','var(--A)'],
   ['Free energy methods','Alchemical free-energy perturbation and thermodynamic integration estimate relative binding free energies with physics and sampling. Accurate enough to guide lead optimisation within a congeneric series, expensive, and sensitive to protonation, water placement and force field.','var(--G)'],
   ['ML scoring & affinity models','Learn from structure–activity data. Powerful and famously easy to fool: models trained on biased benchmarks learn to recognise ligand size and physicochemical properties rather than complementarity to the site.','var(--T)'],
   ['Generative design','Propose new molecules conditioned on a target, a pocket or a property profile — SMILES or graph models, 3D diffusion models, and structure-based protein binder design. Generation is cheap; synthesisability, selectivity and ADMET are the real constraints.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['ligand','docking','free energy','ML scoring','generative'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(19+cur*3);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const ax=[['needs a structure',[0,1,1,0.6,0.7]],['scales to 10⁹ molecules',[1,0.6,0,0.9,0.4]],['pose accuracy',[0,0.7,0.85,0.5,0.6]],['affinity accuracy',[0.35,0.2,0.75,0.45,0.3]],['finds novel chemotypes',[0.2,0.75,0.3,0.5,0.85]]];
    ax.forEach(([n,v],i)=>{ const y=74+i*42;
      g+=`<text x="300" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text><rect x="312" y="${y}" width="340" height="18" rx="5" fill="var(--panel2)"/><rect x="312" y="${y}" width="${v[cur]*340}" height="18" rx="5" fill="${c}" opacity=".85"/>`; });
    g+=`<text x="312" y="292" font-size="11.5" fill="var(--mute)">orientation only — actual performance is target-dependent and must be measured prospectively</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: decoy bias in virtual screening ---- */
function screenLab2(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Actives in the benchmark <output></output></span><input type="range" id="da" min="10" max="500" step="10" value="100"></label>
   <label><span>Decoys per active <output></output></span><input type="range" id="dr" min="10" max="200" step="10" value="50"></label>
   <label><span>Property difference between actives and decoys <output></output></span><input type="range" id="dp" min="0" max="100" value="60"></label>
   <label><span>How much the score uses molecular properties <output></output></span><input type="range" id="dw" min="0" max="100" value="55"></label>
   <label><span>Genuine binding signal in the score <output></output></span><input type="range" id="db" min="0" max="100" value="30"></label>
   <button id="dz">Resample</button>
   <p class="note">A virtual screen scored two ways: against property-mismatched decoys (the classic benchmark trap) and against property-matched decoys. AUC and enrichment at 1% are computed exactly.</p></div>
   <div><div class="fig" style="min-height:290px"><svg id="dpl"></svg></div><div class="stats" id="dst"></div><div class="verdict" id="dvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='dp'||i.id==='dw'||i.id==='db'?'%':''); i.addEventListener('input',f); f();});
  let seed=7;
  const auc=(scores,labels)=>{ const idx=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>b[0]-a[0]);
    let pos=labels.filter(l=>l).length, neg=labels.length-pos, tp=0, fp=0, a=0, prevFp=0, prevTp=0;
    idx.forEach(([,l])=>{ if(l) tp++; else { a+=(tp+prevTp)/2*(fp+1-prevFp-0)*0; fp++; } });
    /* straightforward rank-based AUC */
    const ranks=idx.map(([,l])=>l);
    let sum=0, seenNeg=0;
    for(let i=ranks.length-1;i>=0;i--){ if(ranks[i]) sum+=seenNeg; else seenNeg++; }
    return pos&&neg?sum/(pos*neg):0.5; };
  const ef=(scores,labels,frac)=>{ const idx=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>b[0]-a[0]);
    const n=Math.max(1,Math.round(idx.length*frac)); const hits=idx.slice(0,n).filter(x=>x[1]).length;
    const rate=labels.filter(l=>l).length/labels.length; return rate?(hits/n)/rate:0; };
  const paint=()=>{ const A=+R.$('#da',el).value, DR=+R.$('#dr',el).value, pdiff=+R.$('#dp',el).value/100,
      wProp=+R.$('#dw',el).value/100, wBind=+R.$('#db',el).value/100;
    const rnd=R.rng(seed*31);
    const mols=[];
    /* actives: shifted property distribution (bigger, greasier - as real actives tend to be) */
    for(let i=0;i<A;i++) mols.push({act:1,prop:R.gauss(rnd)+pdiff*2.2,bind:R.gauss(rnd)+1.4});
    /* mismatched decoys: drawn from the generic library distribution */
    const mis=[]; for(let i=0;i<A*DR;i++) mis.push({act:0,prop:R.gauss(rnd),bind:R.gauss(rnd)});
    /* matched decoys: property-matched to the actives, still non-binders */
    const mat=[]; for(let i=0;i<A*DR;i++) mat.push({act:0,prop:R.gauss(rnd)+pdiff*2.2,bind:R.gauss(rnd)});
    const score=m=>wProp*m.prop+wBind*m.bind+R.gauss(rnd)*0.5;
    const setMis=[...mols,...mis], setMat=[...mols,...mat];
    const sMis=setMis.map(score), lMis=setMis.map(m=>m.act);
    const sMat=setMat.map(score), lMat=setMat.map(m=>m.act);
    const aMis=auc(sMis,lMis), aMat=auc(sMat,lMat);
    const eMis=ef(sMis,lMis,0.01), eMat=ef(sMat,lMat,0.01);
    const svg=R.$('#dpl',el), W=svg.parentNode.clientWidth||520, H=290;
    /* ROC curves */
    const roc=(scores,labels)=>{ const idx=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>b[0]-a[0]);
      const P=labels.filter(l=>l).length, N=labels.length-P; let tp=0,fp=0; const pts=[[0,0]];
      idx.forEach(([,l])=>{ if(l) tp++; else fp++; pts.push([fp/N,tp/P]); }); return pts; };
    const X=v=>60+v*(W*0.45), Y=v=>215-v*170;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">ROC against two decoy sets</text>`;
    [[roc(sMis,lMis),'var(--T)','mismatched decoys'],[roc(sMat,lMat),'var(--A)','property-matched decoys']].forEach(([pts,c,n],i)=>{
      let d=''; pts.forEach(([x,y],k)=>{ if(k%Math.max(1,Math.floor(pts.length/300))===0) d+=(d?'L':'M')+X(x).toFixed(1)+','+Y(y).toFixed(1); });
      g+=`<path d="${d}" stroke="${c}" stroke-width="2.4" fill="none"/>`;
      g+=`<text x="${X(0.55)}" y="${Y(0.18)-i*20}" font-size="11.5" fill="${c}">${n}</text>`; });
    g+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--line)" stroke-dasharray="4 3"/>`;
    g+=`<line x1="54" y1="215" x2="${X(1)+8}" y2="215" stroke="var(--line)"/><line x1="60" y1="36" x2="60" y2="219" stroke="var(--line)"/>`;
    g+=`<text x="${X(0.5)}" y="236" text-anchor="middle" font-size="11.5" fill="var(--mute)">false positive rate</text>`;
    /* property histograms */
    const hx=W*0.45+110, hw=W-hx-30;
    g+=`<text x="${hx}" y="34" font-size="12" fill="var(--mute)">molecular property distribution</text>`;
    const binify=(arr,lo,hi,nb)=>{ const b=new Array(nb).fill(0); arr.forEach(v=>{ const k=Math.floor((v-lo)/(hi-lo)*nb); if(k>=0&&k<nb) b[k]++; }); return b; };
    const allp=[...mols.map(m=>m.prop),...mis.map(m=>m.prop)]; const lo=Math.min(...allp), hi=Math.max(...allp);
    const bA=binify(mols.map(m=>m.prop),lo,hi,26), bM=binify(mis.slice(0,A*5).map(m=>m.prop),lo,hi,26);
    const mxb=Math.max(...bA,...bM)||1;
    bA.forEach((v,i)=>{ const x=hx+i*(hw/26); g+=`<rect x="${x}" y="${150-v/mxb*60}" width="${hw/26-1.5}" height="${v/mxb*60}" fill="var(--C)" opacity=".8"/>`; });
    bM.forEach((v,i)=>{ const x=hx+i*(hw/26); g+=`<rect x="${x}" y="${222-v/mxb*60}" width="${hw/26-1.5}" height="${v/mxb*60}" fill="var(--mute)" opacity=".6"/>`; });
    g+=`<text x="${hx}" y="92" font-size="11.5" fill="var(--C)">actives</text><text x="${hx}" y="172" font-size="11.5" fill="var(--mute)">generic decoys</text>`;
    g+=`<text x="${hx}" y="248" font-size="11" fill="var(--mute)">if these differ, a model can separate them without any binding signal</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#dst',el).innerHTML=`<div class="stat"><b>${aMis.toFixed(3)}</b><span>AUC, mismatched decoys</span></div><div class="stat"><b>${aMat.toFixed(3)}</b><span>AUC, matched decoys</span></div><div class="stat"><b>${eMis.toFixed(1)}×</b><span>EF₁%, mismatched</span></div><div class="stat"><b>${eMat.toFixed(1)}×</b><span>EF₁%, matched</span></div>`;
    let v='';
    if(aMis-aMat>0.08) v+=`<b>AUC falls from ${aMis.toFixed(3)} to ${aMat.toFixed(3)} when the decoys are property-matched.</b> The gap is not binding prediction — it is the model recognising that actives are larger, greasier or more charged than a generic library. Benchmarks whose decoys are not matched on molecular weight, logP, charge and rotatable bonds reward exactly this, and models tuned on them fail prospectively. `;
    if(wBind<0.2) v+=`<b>With almost no genuine binding signal in the score</b>, enrichment against mismatched decoys is still ${eMis.toFixed(1)}×. That number alone would look like a successful screening method. `;
    if(wProp<0.15&&aMat>0.7) v+=`With the score relying mainly on real complementarity, performance survives property matching — which is the result worth reporting. `;
    v+='<b>What to do instead:</b> property-matched decoys, analogue-based decoys from the same series, scaffold or time splits rather than random ones, and — decisively — prospective testing. The only convincing evidence that a virtual screen works is the hit rate of compounds you bought and assayed, compared against a random selection from the same library.';
    R.$('#dvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,130);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#dz',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#dpl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'drugdiscovery', title:'AI-driven drug discovery & CADD', short:'AI drug discovery', track:'AI & modelling', color:'var(--C)', level:'Advanced', time:'≈ 4 hours', hero:'ddHero',
 tagline:'Computational drug design end to end: virtual screening and its benchmark traps, docking versus free-energy methods, generative design and synthesisability, ADMET and applicability domain, and evaluation that predicts prospective success.',
 overview:`<p>Computer-aided drug design is the oldest applied machine-learning problem in biology and the one with the longest record of benchmark results that did not survive contact with a laboratory. The methods are genuinely useful — ultra-large virtual screens have produced real chemical matter, free-energy calculations guide lead optimisation, and generative models now design binders that fold and bind. The discipline is in knowing which claims rest on retrospective benchmarks and which on prospective hit rates.</p>
 <p>This module covers the computational pipeline, the specific ways each stage can fool you, and the evaluation practices — property-matched decoys, scaffold and time splits, applicability domains, prospective validation — that separate a method from a leaderboard.</p>`,
 objectives:['Choose between ligand-based, structure-based and free-energy methods','Run a virtual screen and interpret enrichment honestly','Recognise decoy and dataset bias in screening benchmarks','Use generative models with synthesisability and property constraints','Build ADMET models with scaffold splits and an applicability domain','Design prospective validation that would change your mind'],
 concepts:[
  {title:'The computational pipeline',anim:'ddmethods',caption:'Five method families. Each is good at something specific, and none predicts affinity reliably except at substantial cost.',html:`<ol><li><b>Target assessment</b>: structure availability, pocket druggability, selectivity risk from close homologues, and genetic evidence (see the target identification module).</li>
  <li><b>Hit finding</b>: ligand-based similarity and pharmacophore searching when actives are known; structure-based docking of large libraries when a structure is available; fragment-based approaches; and DNA-encoded library data as a learning signal.</li>
  <li><b>Hit triage</b>: remove pan-assay interference compounds and aggregators, check synthetic accessibility and availability, and cluster by scaffold so the follow-up is diverse rather than fifty analogues of one hit.</li>
  <li><b>Lead optimisation</b>: potency and selectivity guided by free-energy calculations and matched molecular pairs; simultaneous optimisation of ADMET properties.</li>
  <li><b>Candidate selection</b>: multi-parameter optimisation across potency, selectivity, exposure, safety and developability.</li></ol>
  <p><b>Library scale</b> has changed the economics: make-on-demand libraries now contain billions of synthetically accessible molecules, and screening them requires either very fast docking, iterative machine-learning-guided docking, or synthon-based approaches that search combinatorially rather than enumerating.</p>`},
  {title:'Why screening benchmarks mislead',html:`<p>Retrospective virtual-screening benchmarks pit known actives against decoys. If the decoys differ systematically from the actives in simple molecular properties, a model can separate them without any knowledge of binding — and will score superbly.</p>
  <ul><li><b>Property bias</b>: actives in a benchmark are often larger, more lipophilic and more rotatable than randomly chosen decoys. Matching decoys on molecular weight, logP, charge, hydrogen-bond counts and rotatable bonds removes this shortcut. The lab quantifies exactly how much performance it was providing.</li>
  <li><b>Analogue bias</b>: actives drawn from a few congeneric series make the task "recognise this scaffold" rather than "recognise binding". Cluster actives and evaluate across clusters.</li>
  <li><b>Hidden information in the decoys</b>: in some widely used benchmark sets, decoys were selected by a procedure that itself encodes information about the actives, so models learn the selection rule.</li>
  <li><b>Random splits</b> in activity prediction leak analogues between train and test. Use <b>scaffold splits</b> (Bemis–Murcko) or, better, <b>time splits</b> that mimic prospective use.</li>
  <li><b>Metrics</b>: AUC rewards performance across the whole ranking, but a screen only tests the top fraction. Report <b>enrichment factor</b> at 0.1–1% and <b>BEDROC</b>, which weight early recognition, alongside AUC.</li>
  <li><b>The decisive test</b> is prospective: buy or synthesise the top predictions, assay them, and compare the hit rate against a random sample from the same library. Published prospective ultra-large screens report hit rates that are high relative to random but far from the retrospective numbers.</li></ul>`},
  {title:'Docking, scoring and free energy',html:`<ul><li><b>Docking</b> is two problems: generating poses and scoring them. Pose prediction is reasonable for rigid, well-formed pockets and degrades with flexibility, waters and induced fit. <b>Scoring is the weak link</b> — correlation between docking score and measured affinity is low, which is why docking is a filter and not a measurement.</li>
  <li><b>Preparation dominates results</b>: protonation states at assay pH, tautomers, metal coordination, and which structural waters to keep. Two careful people preparing the same structure can produce materially different rankings.</li>
  <li><b>ML scoring functions</b> (Gnina, RF-Score and successors) improve retrospective numbers and are prone to learning dataset artefacts; evaluate them on independent targets, not on held-out complexes from the same families.</li>
  <li><b>Pose prediction by deep learning</b> (DiffDock and relatives) is fast and competitive on benchmarks, but reported performance is sensitive to whether the test proteins resemble training proteins, and physics-based redocking remains a useful check.</li>
  <li><b>Free-energy methods</b> (FEP, thermodynamic integration) compute relative binding free energies within a congeneric series with accuracy useful for optimisation — roughly a kilocalorie per mole under favourable conditions. They are expensive, need good sampling and force fields, and fail where a transformation changes binding mode or protonation.</li>
  <li><b>MM-GBSA and similar end-point methods</b> sit between docking and FEP in both cost and reliability; treat their absolute numbers with suspicion and their relative ranking within a series with mild optimism.</li></ul>`},
  {title:'Generative design and synthesisability',html:`<ul><li><b>Representations</b>: SMILES and SELFIES strings, molecular graphs, and 3D coordinates. SELFIES guarantees syntactic validity; validity is the least of the problems.</li>
  <li><b>Model families</b>: autoregressive sequence models, graph generative models, flow and diffusion models in 3D, and reinforcement-learning fine-tuning against scoring functions. For proteins, structure-based design (RFdiffusion for backbones, ProteinMPNN for sequences) has produced experimentally validated binders, which is a stronger track record than small-molecule generation currently has.</li>
  <li><b>Structure-based generation</b> conditions on the pocket, producing molecules shaped to fit. Evaluate with care: generated molecules often score well against the very function used to guide them, which is circular.</li>
  <li><b>Synthesisability is the binding constraint.</b> A beautiful molecule nobody can make is worthless. Use retrosynthesis planning (AiZynthFinder and similar), restrict generation to known reactions and available building blocks, or generate directly in a make-on-demand chemical space.</li>
  <li><b>Multi-parameter optimisation</b>: potency alone is easy to optimise and useless. Score against potency, selectivity, solubility, permeability, metabolic stability and safety liabilities together, and expect the frontier rather than a single answer.</li>
  <li><b>Goodhart's law applies forcefully</b>: any scoring function used as an optimisation target will be exploited. Hold out an independent scorer, and cap how far the optimiser may move from known chemistry.</li></ul>`},
  {title:'ADMET, safety and the applicability domain',html:`<ul><li><b>Endpoints</b>: solubility, permeability (Caco-2, MDCK), metabolic stability, CYP inhibition, plasma protein binding, hERG liability, and various toxicity read-outs. Public data (ChEMBL, Therapeutics Data Commons) is heterogeneous in assay protocol — aggregating it naively mixes incomparable measurements.</li>
  <li><b>Applicability domain</b> is the central concept and the most often omitted. A model trained on one region of chemical space does not apply outside it. Define the domain by similarity to training data or by ensemble disagreement, and <b>refuse to predict</b> outside it rather than returning a confident number.</li>
  <li><b>Activity cliffs</b>: near-identical molecules with very different activity are common and are exactly what matters in optimisation. Average metrics hide complete failure on cliffs; evaluate on matched molecular pairs explicitly.</li>
  <li><b>Uncertainty estimates</b> (ensembles, conformal prediction) turn a prediction into a decision aid. Conformal methods give coverage guarantees under exchangeability, which is a meaningful property when the assumption holds.</li>
  <li><b>Safety assessment</b> extends beyond the molecule: off-target profiling, target-related toxicity from genetics (see the target identification module), and reactive-metabolite risk.</li></ul>`},
  {title:'Evaluation that predicts prospective success',html:`<ul><li><b>Split by scaffold or by time</b>, never at random.</li>
  <li><b>Report early-recognition metrics</b> (EF at 0.1–1%, BEDROC) because screens only test the top.</li>
  <li><b>Compare against a baseline</b>: similarity to known actives (ECFP4 Tanimoto nearest neighbour) is a strong, nearly free baseline that many published models do not beat on scaffold splits.</li>
  <li><b>Measure the applicability domain</b> and report performance inside and outside it separately.</li>
  <li><b>Prospective validation</b>: pre-register predictions, synthesise or purchase, assay blind, and report the hit rate against a random control from the same library. This is the only evidence that transfers.</li>
  <li><b>Resources</b>: Therapeutics Data Commons for standardised tasks and splits, Polaris for benchmark governance, ChEMBL and BindingDB for activity data, PDBbind and the refined CASF sets for scoring-function assessment, and the critical literature on dataset bias — reading the critiques is as useful as reading the methods.</li></ul>
  <div class="key">A model's retrospective AUC on a public benchmark tells you how it behaves on that benchmark. The number that matters is the hit rate when someone orders compounds on its advice.</div>`}
 ],
 workflow:{title:'A virtual screening and design campaign',steps:[
  {phase:'pre',name:'Assess the target',tools:'PDB, pocket detection, homologue analysis',in:'Target',out:'Feasibility',what:'Structure quality, pocket druggability, selectivity risk, availability of known actives.',qc:'Resolution and completeness of the binding-site density.'},
  {phase:'pre',name:'Prepare the structure',tools:'Protoss, PDB2PQR, Schrödinger prep, OpenMM',in:'Structure',out:'Prepared receptor',what:'Protonation at assay pH, tautomers, metals, retained waters — record every choice.',qc:'Redock a known ligand and check the RMSD before screening anything.'},
  {phase:'pre',name:'Prepare the library',tools:'RDKit, Enamine REAL, filters',in:'Compound library',out:'Screening library',what:'Standardise, enumerate tautomers and stereoisomers, filter PAINS and reactive groups, generate 3D conformers.',cmd:'python -c "\nfrom rdkit import Chem\nfrom rdkit.Chem import AllChem\nfrom rdkit.Chem.MolStandardize import rdMolStandardize\nmol = Chem.MolFromSmiles(\'CC(=O)Oc1ccccc1C(=O)O\')\nmol = rdMolStandardize.Cleanup(mol)\nmol = rdMolStandardize.Uncharger().uncharge(mol)\nmh = Chem.AddHs(mol); AllChem.EmbedMultipleConfs(mh, numConfs=10, randomSeed=0)\nprint(mh.GetNumConformers())\n"'},
  {phase:'core',name:'Dock',tools:'AutoDock Vina/GPU, smina, Gnina, Glide',in:'Library + receptor',out:'Ranked poses',what:'Fast scoring for the bulk, rescoring the top fraction with a more expensive function.',cmd:'vina --receptor rec.pdbqt --ligand lig.pdbqt --config box.txt \\\n  --exhaustiveness 16 --num_modes 9 --seed 0 --out out.pdbqt'},
  {phase:'qc',name:'Validate the protocol retrospectively',tools:'property-matched decoys, EF/BEDROC',in:'Known actives + matched decoys',out:'Enrichment estimate',what:'Match decoys on properties; report EF at 1% and BEDROC, not AUC alone.',qc:'Compare against a similarity-search baseline.'},
  {phase:'core',name:'Triage the hit list',tools:'clustering, PAINS filters, visual inspection',in:'Ranked list',out:'Purchase list',what:'Diverse scaffolds, synthetically available, no obvious liabilities; look at the poses.'},
  {phase:'down',name:'Assay prospectively',tools:'biochemical and biophysical assays',in:'Compounds',out:'Measured activity',what:'Include a random selection from the same library as the control hit rate.',qc:'Orthogonal assay for confirmed hits; check for aggregation.'},
  {phase:'core',name:'Optimise',tools:'FEP+, matched molecular pairs, generative models',in:'Confirmed hits',out:'Optimised series',what:'Free-energy calculations within a series; multi-parameter optimisation including ADMET.',cmd:'# OpenFE / perses style relative free energy\nopenfe quickrun transformation.json -o result.json\n# report the cycle-closure error, not only the point estimates'},
  {phase:'qc',name:'Model ADMET with domains',tools:'TDC, conformal prediction',in:'Series',out:'Predicted properties + uncertainty',what:'Scaffold splits, uncertainty estimates, explicit applicability domain.'},
  {phase:'out',name:'Report',tools:'—',in:'Everything',out:'Report',what:'Preparation choices, splits, baselines, prospective hit rates, and the compounds that failed.'}]},
 codeIntro:'Property-matched decoys, early-recognition metrics, scaffold splits with an applicability domain, and a generative loop constrained by synthesisability.',
 code:[
  {title:'Build property-matched decoys',lang:'python',code:'from rdkit import Chem\nfrom rdkit.Chem import Descriptors, Crippen, rdMolDescriptors as rdmd\nimport pandas as pd, numpy as np\n\ndef props(smiles):\n    m = Chem.MolFromSmiles(smiles)\n    if m is None: return None\n    return dict(mw=Descriptors.MolWt(m), logp=Crippen.MolLogP(m),\n                hbd=rdmd.CalcNumHBD(m), hba=rdmd.CalcNumHBA(m),\n                rotb=rdmd.CalcNumRotatableBonds(m),\n                charge=Chem.GetFormalCharge(m), tpsa=Descriptors.TPSA(m))\n\nact = pd.DataFrame([props(s) for s in open("actives.smi").read().split()]).dropna()\nlib = pd.DataFrame([props(s) for s in open("library.smi").read().split()]).dropna()\n\ncols = ["mw", "logp", "hbd", "hba", "rotb", "charge", "tpsa"]\nmu, sd = lib[cols].mean(), lib[cols].std()\nA = ((act[cols] - mu) / sd).values\nL = ((lib[cols] - mu) / sd).values\n\n# for each active, take the 50 nearest library molecules in property space\nfrom scipy.spatial import cKDTree\ntree = cKDTree(L)\n_, idx = tree.query(A, k=50)\ndecoys = lib.iloc[np.unique(idx.ravel())]\n\nprint("property separation before matching:")\nprint((act[cols].mean() - lib[cols].mean()) / lib[cols].std())\nprint("after matching:")\nprint((act[cols].mean() - decoys[cols].mean()) / lib[cols].std())\n# those numbers should be close to zero. if they are not, your benchmark is measuring properties.',note:'Also ensure decoys are topologically dissimilar to the actives (ECFP4 Tanimoto below ~0.35), or you will label real actives as decoys.'},
  {title:'Early-recognition metrics',lang:'python',code:'import numpy as np\n\ndef enrichment_factor(scores, labels, frac=0.01):\n    order = np.argsort(-np.asarray(scores))\n    n = max(1, int(len(order) * frac))\n    hit_rate_top = labels[order][:n].mean()\n    return hit_rate_top / labels.mean()\n\ndef bedroc(scores, labels, alpha=20.0):\n    """early-recognition weighted; alpha=20 weights roughly the top 8%"""\n    order = np.argsort(-np.asarray(scores))\n    y = np.asarray(labels)[order]\n    N, n = len(y), int(y.sum())\n    ranks = np.where(y == 1)[0] + 1\n    ra = n / N\n    s = np.sum(np.exp(-alpha * ranks / N))\n    rie = s / (n / N * (1 - np.exp(-alpha)) / (np.exp(alpha / N) - 1))\n    return (rie * ra * np.sinh(alpha / 2) /\n            (np.cosh(alpha / 2) - np.cosh(alpha / 2 - alpha * ra)) +\n            1 / (1 - np.exp(alpha * (1 - ra))))\n\nfrom sklearn.metrics import roc_auc_score\nfor name, (s, y) in results.items():\n    print(f"{name:20s} AUC {roc_auc_score(y, s):.3f}  "\n          f"EF1% {enrichment_factor(s, y, 0.01):6.1f}  BEDROC {bedroc(s, y):.3f}")\n# a screen tests the top 1%. report the metric that describes it.'},
  {title:'Scaffold split and applicability domain',lang:'python',code:'from rdkit import Chem, DataStructs\nfrom rdkit.Chem.Scaffolds import MurckoScaffold\nfrom rdkit.Chem import AllChem\nimport numpy as np, pandas as pd\nfrom collections import defaultdict\nfrom sklearn.ensemble import RandomForestRegressor\n\nd = pd.read_csv("activity.csv")        # smiles, pIC50\n\n# scaffold split: analogues stay on one side\nscaf = defaultdict(list)\nfor i, s in enumerate(d.smiles):\n    scaf[MurckoScaffold.MurckoScaffoldSmiles(smiles=s, includeChirality=False)].append(i)\ngroups = sorted(scaf.values(), key=len, reverse=True)\ntrain, test = [], []\nfor gidx in groups:\n    (test if len(test) < 0.2 * len(d) else train).extend(gidx)\n\nfp = lambda s: AllChem.GetMorganFingerprintAsBitVect(Chem.MolFromSmiles(s), 2, 2048)\nfps = [fp(s) for s in d.smiles]\nX = np.array([np.array(f) for f in fps]); y = d.pIC50.values\n\nm = RandomForestRegressor(n_estimators=500, n_jobs=-1, random_state=0).fit(X[train], y[train])\npred = m.predict(X[test])\n\n# applicability domain: similarity to the nearest training molecule\nsim = np.array([max(DataStructs.BulkTanimotoSimilarity(fps[i], [fps[j] for j in train]))\n                for i in test])\nfrom scipy.stats import pearsonr\nfor lo, hi in [(0.0, 0.3), (0.3, 0.5), (0.5, 1.0)]:\n    k = (sim >= lo) & (sim < hi)\n    if k.sum() > 5:\n        print(f"nearest-train similarity {lo}-{hi}: n={k.sum():4d}  "\n              f"r={pearsonr(pred[k], y[test][k])[0]:.2f}  "\n              f"MAE={np.abs(pred[k]-y[test][k]).mean():.2f}")\n# performance falls off a cliff below ~0.3. that is the applicability domain,\n# and predictions outside it should be refused, not reported.',note:'Report the similarity-stratified table rather than one headline number; it is what tells a chemist whether to trust a given prediction.'},
  {title:'Generation constrained by synthesisability',lang:'python',code:'from rdkit import Chem\nfrom rdkit.Chem import Descriptors, QED, Crippen, rdMolDescriptors as rdmd\nimport sys\nsys.path.append("/opt/RDKit/Contrib/SA_Score")\nimport sascorer\n\ndef acceptable(smiles, max_sa=4.0):\n    m = Chem.MolFromSmiles(smiles)\n    if m is None: return False, "invalid"\n    sa = sascorer.calculateScore(m)\n    if sa > max_sa:            return False, f"hard to make (SA {sa:.1f})"\n    if Descriptors.MolWt(m) > 500:   return False, "too heavy"\n    if Crippen.MolLogP(m) > 5:       return False, "too lipophilic"\n    if rdmd.CalcNumRotatableBonds(m) > 10: return False, "too flexible"\n    if QED.qed(m) < 0.4:             return False, "poor drug-likeness"\n    return True, f"SA {sa:.1f}, QED {QED.qed(m):.2f}"\n\nkept = []\nfor s in open("generated.smi").read().split():\n    ok, why = acceptable(s)\n    if ok: kept.append(s)\nprint(f"{len(kept)} of generated molecules pass basic feasibility filters")\n\n# then test whether a route exists at all - the filter above is necessary, not sufficient\n# aizynthcli --config config.yml --smiles kept.smi --output routes.json',note:'Scoring functions used as optimisation targets get exploited. Hold out an independent scorer and check that generated molecules are not simply gaming the one you optimised.'},
  {title:'Relative free energy within a series',lang:'bash',code:'# alchemical relative binding free energy for a congeneric series\nopenfe plan-rbfe-network -M ligands.sdf -p protein.pdb -o network/\nopenfe quickrun network/transformations/*.json -o results/\n\nopenfe gather results/ --report dg -o ddg.tsv\n\n# the numbers that decide whether to believe it:\n#  - cycle closure error across the network (should be small)\n#  - overlap between neighbouring lambda windows\n#  - agreement with any measured compounds included as anchors\nawk \x27NR>1 {print $1, $2, $3, $4}\x27 ddg.tsv | head\n# FEP is useful within a series and unreliable across binding modes or protonation changes'}],
 sim:'screenLab2', simTitle:'Lab: the decoys decide the result', simIntro:'Set the genuine binding signal to near zero and leave the decoys property-mismatched. The screen still shows strong enrichment — entirely from molecular properties. Then match the decoys.',
 sims:{screenLab2}, anims:{ddHero,ddmethods},
 pitfalls:[
  {t:'Property-mismatched decoys',d:'Models learn molecular weight and logP rather than binding.'},
  {t:'Random splits in activity prediction',d:'Analogues leak across the split; use scaffold or time splits.'},
  {t:'AUC alone for a screen',d:'Only the top fraction is tested; report EF at 0.1–1% and BEDROC.'},
  {t:'Docking scores as affinities',d:'Pose ranking is useful; absolute affinity prediction is not reliable.'},
  {t:'Undocumented structure preparation',d:'Protonation, tautomers and waters change rankings materially.'},
  {t:'Predicting outside the applicability domain',d:'Define the domain and refuse rather than returning a confident number.'},
  {t:'Optimising a scoring function',d:'Any target used for optimisation will be exploited; hold out an independent scorer.'},
  {t:'Generating unmakeable molecules',d:'Check synthetic accessibility and an actual retrosynthetic route.'},
  {t:'Ignoring PAINS and aggregators',d:'Frequent hitters and colloidal aggregation produce assay-positive non-binders.'},
  {t:'No prospective validation',d:'Retrospective enrichment has repeatedly failed to transfer; measure the hit rate.'}],
 practice:{intro:'Computational drug discovery produces many plausible molecules; the discipline is in the filters, the baselines and the honesty about what a score means.',dos:['<b>Prepare structures carefully</b> — protonation, tautomers, metals, waters, and the right conformational state.','<b>Validate docking by re-docking the known ligand</b> and report the RMSD before trusting any score.','<b>Use property and reactivity filters</b> (PAINS, aggregators, reactive groups) and check for frequent hitters.','<b>Use rescoring or free-energy methods</b> for prioritising within a series, not docking scores.','<b>Report enrichment against a decoy set</b> for virtual screening, with decoys matched on properties.','<b>Check synthesisability and novelty</b> for generated molecules, and search the patent literature.','<b>Hold out by scaffold</b> when training QSAR or activity models.','<b>Confirm hits with an orthogonal assay</b> and a dose–response curve, and check for assay interference.'],donts:['<b>Don\'t report a docking score as a predicted affinity.</b>','<b>Don\'t rank across different targets or different protein preparations using docking scores.</b>','<b>Don\'t random-split for QSAR</b> — scaffold leakage inflates performance.','<b>Don\'t trust a generative model\'s novel molecules without synthesisability and stability checks.</b>','<b>Don\'t use a single conformation of a flexible pocket</b> and conclude a molecule cannot bind.','<b>Don\'t report hit rates without the counter-screen.</b>','<b>Don\'t ignore ADMET and selectivity until late</b> — most attrition is there.'],recovery:[{s:'Re-docking the crystal ligand gives high RMSD',c:'Preparation problem or an inadequate scoring function for this site.',f:'Fix protonation/waters/metals first; if it still fails, docking is not reliable for this target.'},{s:'Top-scoring compounds are all large and greasy',c:'Docking scores correlate with size.',f:'Normalise by heavy-atom count or use ligand efficiency; apply property filters.'},{s:'Hits do not reproduce in a second assay',c:'Assay interference, aggregation or redox activity.',f:'Run detergent and counter-screens; filter aggregators computationally beforehand.'},{s:'QSAR model excellent in cross-validation, useless prospectively',c:'Scaffold leakage.',f:'Re-split by scaffold or by time; expect a large drop, and that drop is the honest estimate.'},{s:'FEP predictions disagree with experiment by several kcal/mol',c:'Wrong binding mode, sampling problem, or protonation-state change on binding.',f:'Check convergence and overlap, test alternative binding modes, and consider constant-pH or explicit state enumeration.'}],rules:'<b>Re-dock before you dock, filter before you buy, split by scaffold before you believe.</b>'},
 quiz:[
  {q:'A virtual screening model achieves AUC 0.95 against decoys chosen at random from a library. The most likely explanation is:',o:['Excellent binding prediction','It is partly separating actives from decoys by molecular properties rather than binding','The target is easy','The library is small'],a:1,why:'Property-matched decoys are the control that distinguishes the two.'},
  {q:'Why report enrichment factor at 1% rather than only AUC?',o:['It is easier to compute','A screen only tests the top fraction, so early recognition is what matters','AUC is biased','EF handles imbalance'],a:1,why:'BEDROC serves the same purpose with smoother weighting.'},
  {q:'Docking is best described as:',o:['An affinity measurement','A ranking filter whose pose prediction is more reliable than its scoring','A free-energy method','A generative model'],a:1,why:'Score–affinity correlation is weak, which is why FEP exists.'},
  {q:'Scaffold splitting is used because:',o:['It is faster','Random splits put analogues of test molecules in training, inflating performance','It balances classes','It removes duplicates'],a:1,why:'Time splits are better still when dates are available.'},
  {q:'An applicability domain is:',o:['The target class a model was built for','The region of chemical space where the model’s predictions are supported by training data','The assay protocol','The license terms'],a:1,why:'Outside it, a model should decline to predict.'},
  {q:'Relative free-energy perturbation is most reliable for:',o:['Comparing unrelated chemotypes','Ranking modifications within a congeneric series that shares a binding mode','Predicting absolute affinity','Screening billions of molecules'],a:1,why:'It fails where binding mode or protonation changes.'},
  {q:'A generative model produces molecules that score extremely well on the scoring function it was optimised against. You should:',o:['Report the scores','Evaluate with an independent scorer and check synthesisability — optimisers exploit their objective','Increase the optimisation pressure','Generate more molecules'],a:1,why:'Goodhart’s law applies directly here.'},
  {q:'The most convincing evidence that a virtual screening protocol works is:',o:['A high benchmark AUC','The prospective hit rate of compounds assayed on its advice, versus a random selection from the same library','Agreement with a second docking program','A published scoring function'],a:1,why:'Only prospective results transfer.'}],
 resources:[
  {t:'RDKit',u:'https://www.rdkit.org/',d:'cheminformatics toolkit for standardisation, descriptors and fingerprints'},
  {t:'Therapeutics Data Commons',u:'https://tdcommons.ai/',d:'standardised datasets, tasks and splits for drug discovery ML'},
  {t:'ChEMBL',u:'https://www.ebi.ac.uk/chembl/',d:'bioactivity data from the literature'},
  {t:'AutoDock Vina / smina / Gnina',u:'https://github.com/gnina/gnina',d:'docking with classical and learned scoring'},
  {t:'OpenFE',u:'https://openfree.energy/',d:'open free-energy calculation workflows'},
  {t:'OpenMM',u:'https://openmm.org/',d:'molecular dynamics engine'},
  {t:'AiZynthFinder',u:'https://github.com/MolecularAI/aizynthfinder',d:'retrosynthesis planning for synthesisability'},
  {t:'Polaris',u:'https://polarishub.io/',d:'benchmark governance for drug-discovery ML'},
  {t:'PDBbind / CASF',u:'http://www.pdbbind.org.cn/',d:'protein–ligand affinity data for scoring-function assessment'},
  {t:'RFdiffusion / ProteinMPNN',u:'https://github.com/RosettaCommons/RFdiffusion',d:'structure-based protein binder design'}]
});
})();
