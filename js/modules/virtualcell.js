/* Module: Virtual cells & perturbation modelling */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: two traditions ---- */
function vcHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['A virtual cell: predict what a cell does before you do the experiment','Mechanistic models: write down the reactions and simulate','Learned models: train on measured perturbations and generalise','The honest question is always what the baseline predicts'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(43);
    if(ph===0){ g+=`<ellipse cx="260" cy="190" rx="130" ry="100" fill="var(--C)" opacity=".16" stroke="var(--C)"/><circle cx="260" cy="180" r="42" fill="var(--C)" opacity=".3" stroke="var(--C)"/>`;
      g+=`<text x="260" y="186" text-anchor="middle" font-size="13" fill="var(--ink)">cell state</text>`;
      g+=`<path d="M400,190 L490,190" stroke="var(--A)" stroke-width="3"/><polygon points="490,190 478,184 478,196" fill="var(--A)"/>`;
      g+=`<text x="445" y="176" text-anchor="middle" font-size="12.5" fill="var(--A)">perturb</text>`;
      g+=`<ellipse cx="620" cy="190" rx="110" ry="88" fill="var(--A)" opacity=".16" stroke="var(--A)"/><circle cx="620" cy="178" r="34" fill="var(--A)" opacity=".35" stroke="var(--A)"/><text x="620" y="184" text-anchor="middle" font-size="12.5" fill="var(--ink)">new state</text>`;
      g+=`<text x="120" y="328" font-size="12.5" fill="var(--mute)">drug, knockdown, overexpression, cytokine, or a combination — predicted rather than measured</text>`; }
    if(ph===1){ const eqs=['dS/dt = −v₁(S,E)','dP/dt = v₁ − v₂','v₁ = Vmax·S /(Km + S)','Σ fluxes = 0 (steady state)'];
      eqs.forEach((e,i)=>{ const y=96+i*46; g+=`<rect x="110" y="${y}" width="300" height="34" rx="8" fill="var(--panel2)" stroke="var(--line)"/><text x="130" y="${y+23}" font-family="JetBrains Mono, monospace" font-size="14" fill="var(--ink)">${e}</text>`; });
      g+=`<text x="440" y="140" font-size="12.5" fill="var(--mute)">parameters from measurement</text><text x="440" y="164" font-size="12.5" fill="var(--mute)">or fitted; the model is</text><text x="440" y="188" font-size="12.5" fill="var(--mute)">interpretable and causal,</text><text x="440" y="212" font-size="12.5" fill="var(--T)">and does not scale to 20,000 genes</text>`; }
    if(ph===2){ for(let i=0;i<70;i++){ const x=110+rnd()*300, y=90+rnd()*180;
        g+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3" fill="${rnd()<0.3?'var(--A)':'var(--C)'}" opacity=".6"/>`; }
      g+=`<text x="260" y="296" text-anchor="middle" font-size="12.5" fill="var(--mute)">measured perturbations</text>`;
      g+=`<path d="M430,190 L500,190" stroke="var(--line)" stroke-width="2"/><rect x="500" y="150" width="150" height="80" rx="12" fill="var(--T)" opacity=".2" stroke="var(--T)"/><text x="575" y="196" text-anchor="middle" font-size="13" fill="var(--ink)">learned model</text>`;
      g+=`<text x="500" y="268" font-size="12.5" fill="var(--mute)">generalises to unseen</text><text x="500" y="290" font-size="12.5" fill="var(--mute)">perturbations — or does it?</text>`; }
    if(ph===3){ const bars=[['predict no change (control)',0.93,'var(--mute)'],['predict the mean perturbed profile',0.96,'var(--mute)'],['published model',0.97,'var(--A)']];
      bars.forEach(([n,v,c],i)=>{ const y=100+i*54; g+=`<text x="330" y="${y+20}" text-anchor="end" font-size="13" fill="var(--ink)">${n}</text><rect x="342" y="${y}" width="${(v-0.85)/0.15*320}" height="30" rx="6" fill="${c}"/><text x="${352+(v-0.85)/0.15*320}" y="${y+21}" font-size="13" font-weight="700" fill="${c}">r = ${v}</text>`; });
      g+=`<text x="330" y="296" text-anchor="end" font-size="12.5" fill="var(--T)">correlation on absolute expression hides everything that matters</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- model families ---- */
function families(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Whole-cell mechanistic','Every known molecular process represented explicitly and simulated together. Demonstrated for a minimal bacterium; a human cell at this fidelity is far out of reach. Interpretable and causal, parameter-hungry, and only as good as the curated knowledge behind it.','var(--C)'],
   ['Constraint-based','Stoichiometry plus constraints, no kinetic parameters — the flux balance analysis of the metabolism module. Scales to genome-scale metabolic networks and predicts gene essentiality and growth phenotypes well; silent about regulation and dynamics.','var(--G)'],
   ['Kinetic & rule-based','ODE or stochastic models of pathways, written in SBML or as rules (BioNetGen). Excellent for signalling dynamics in a well-characterised module; parameter identifiability is the perennial problem.','var(--A)'],
   ['Spatial & agent-based','Cells and molecules placed in space: reaction–diffusion, agent-based tissue models (PhysiCell), whole-cell spatial simulators. The right frame for tissue organisation, gradients and cell–cell interaction.','#8b5cf6'],
   ['Learned perturbation models','Trained on measured perturbation data — Perturb-seq, drug screens — to predict the response to a perturbation, ideally one never measured. Scales to the whole transcriptome; generalisation to genuinely unseen perturbations remains the open question.','var(--T)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['whole-cell','constraint','kinetic','spatial','learned'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(9+cur*5);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const ax=[['mechanistic insight',[0.95,0.7,0.85,0.7,0.15]],['scale (genes/processes)',[0.5,0.85,0.25,0.4,0.95]],['data required',[0.9,0.35,0.7,0.6,0.95]],['predicts unseen perturbations',[0.6,0.6,0.5,0.4,0.35]],['ready to use today',[0.15,0.9,0.6,0.5,0.75]]];
    ax.forEach(([n,v],i)=>{ const y=74+i*42;
      g+=`<text x="300" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text><rect x="312" y="${y}" width="340" height="18" rx="5" fill="var(--panel2)"/><rect x="312" y="${y}" width="${v[cur]*340}" height="18" rx="5" fill="${c}" opacity=".85"/>`; });
    g+=`<text x="312" y="292" font-size="11.5" fill="var(--mute)">a rough positioning, not a benchmark</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: perturbation prediction baselines ---- */
function perturbLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Genes measured <output></output></span><input type="range" id="pg" min="500" max="5000" step="100" value="2000"></label>
   <label><span>Genes actually responding per perturbation <output></output></span><input type="range" id="pk" min="5" max="400" step="5" value="60"></label>
   <label><span>Shared response component (%) <output></output></span><input type="range" id="ps" min="0" max="100" value="55"></label>
   <label><span>Model skill on the specific component (%) <output></output></span><input type="range" id="pm" min="0" max="100" value="30"></label>
   <label><span>Measurement noise <output></output></span><input type="range" id="pn" min="0" max="100" value="25"></label>
   <button id="pb">Resample</button>
   <p class="note">One held-out perturbation. Three predictors are scored the same way: predict no change, predict the average response seen in training, and a model that recovers part of the perturbation-specific response.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="pp"></svg></div><div class="stats" id="pst"></div><div class="verdict" id="pvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='ps'||i.id==='pm'||i.id==='pn'?'%':''); i.addEventListener('input',f); f();});
  let seed=11;
  const corr=(a,b)=>{ const n=a.length; const ma=a.reduce((x,y)=>x+y,0)/n, mb=b.reduce((x,y)=>x+y,0)/n;
    let s=0,sa=0,sb=0; for(let i=0;i<n;i++){ s+=(a[i]-ma)*(b[i]-mb); sa+=(a[i]-ma)**2; sb+=(b[i]-mb)**2; } return s/Math.sqrt(sa*sb||1e-12); };
  const mse=(a,b)=>{ let s=0; for(let i=0;i<a.length;i++) s+=(a[i]-b[i])**2; return s/a.length; };
  const paint=()=>{ const G=+R.$('#pg',el).value, K=+R.$('#pk',el).value, shared=+R.$('#ps',el).value/100,
      skill=+R.$('#pm',el).value/100, noise=+R.$('#pn',el).value/100;
    const rnd=R.rng(seed*19);
    /* baseline expression: wide, log-normal-ish */
    const ctrl=[]; for(let i=0;i<G;i++) ctrl.push(Math.max(0,R.gauss(rnd)*2.2+6));
    /* shared response: the common "something was perturbed" signature */
    const sharedResp=new Array(G).fill(0);
    for(let i=0;i<Math.round(K*1.5);i++) sharedResp[Math.floor(rnd()*G)]=R.gauss(rnd)*1.1;
    /* perturbation-specific response for the held-out perturbation */
    const spec=new Array(G).fill(0);
    for(let i=0;i<K;i++) spec[Math.floor(rnd()*G)]=R.gauss(rnd)*1.4;
    const trueDelta=[], obs=[];
    for(let i=0;i<G;i++){ const d=shared*sharedResp[i]+(1-shared)*spec[i];
      trueDelta.push(d); obs.push(ctrl[i]+d+R.gauss(rnd)*noise*0.6); }
    /* predictors */
    const predCtrl=ctrl.slice();
    const predMean=ctrl.map((c,i)=>c+sharedResp[i]*shared);
    const predModel=ctrl.map((c,i)=>c+shared*sharedResp[i]+(1-shared)*spec[i]*skill+R.gauss(rnd)*noise*0.3);
    /* DE genes defined from the truth */
    const order=trueDelta.map((d,i)=>[Math.abs(d),i]).sort((a,b)=>b[0]-a[0]);
    const deIdx=order.slice(0,20).map(o=>o[1]);
    const sub=(arr,idx)=>idx.map(i=>arr[i]);
    const rows=[['predict no change (control)',predCtrl,'var(--mute)'],['predict the training mean response',predMean,'var(--C)'],['the model',predModel,'var(--A)']];
    const res=rows.map(([n,p,c])=>({n,c,
      rAbs:corr(p,obs),
      rDelta:corr(p.map((v,i)=>v-ctrl[i]),obs.map((v,i)=>v-ctrl[i])),
      mseAll:mse(p,obs),
      mseDE:mse(sub(p,deIdx),sub(obs,deIdx))}));
    const svg=R.$('#pp',el), W=svg.parentNode.clientWidth||520, H=300;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">the same three predictors, scored four ways</text>`;
    const cols=[['correlation on absolute expression','rAbs',v=>v.toFixed(3),1],['correlation on Δ (perturbed − control)','rDelta',v=>v.toFixed(3),1],['MSE, all genes','mseAll',v=>v.toFixed(3),0],['MSE, top-20 responding genes','mseDE',v=>v.toFixed(2),0]];
    const colW=(W-40)/4;
    cols.forEach(([title,key,fmt,hi],ci)=>{ const x=20+ci*colW;
      g+=`<text x="${x+colW/2}" y="40" text-anchor="middle" font-size="11" fill="var(--mute)">${title.split(',')[0]}</text>`;
      if(title.includes(',')) g+=`<text x="${x+colW/2}" y="55" text-anchor="middle" font-size="11" fill="var(--mute)">${title.split(',')[1].trim()}</text>`;
      const vals=res.map(r=>r[key]); const mx=Math.max(...vals.map(Math.abs))||1;
      res.forEach((r,i)=>{ const y=76+i*58; const v=r[key];
        const wdt=Math.max(2,Math.abs(v)/mx*(colW-28));
        g+=`<rect x="${x+8}" y="${y}" width="${wdt}" height="20" rx="4" fill="${r.c}" opacity=".9"/>`;
        g+=`<text x="${x+8}" y="${y+34}" font-size="11.5" font-weight="700" fill="${r.c}">${fmt(v)}</text>`; }); });
    res.forEach((r,i)=>{ const y=76+i*58; g+=`<text x="20" y="${y-4}" font-size="11" fill="${r.c}">${r.n}</text>`; });
    g+=`<text x="20" y="268" font-size="11.5" fill="var(--mute)">${K} of ${G} genes genuinely respond · ${(shared*100).toFixed(0)}% of the response is shared across perturbations</text>`;
    g+=`<text x="20" y="288" font-size="11.5" fill="var(--T)">green = control baseline · blue = mean baseline · amber = model</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#pst',el).innerHTML=`<div class="stat"><b>${res[0].rAbs.toFixed(3)}</b><span>"predict no change" r on expression</span></div><div class="stat"><b>${res[2].rAbs.toFixed(3)}</b><span>model r on expression</span></div><div class="stat"><b>${res[0].rDelta.toFixed(2)} → ${res[2].rDelta.toFixed(2)}</b><span>r on Δ: baseline → model</span></div><div class="stat"><b>${(res[0].mseDE/Math.max(res[2].mseDE,1e-9)).toFixed(2)}×</b><span>MSE improvement on responding genes</span></div>`;
    let v='';
    if(res[0].rAbs>0.9) v+=`<b>Predicting no change at all scores r = ${res[0].rAbs.toFixed(3)} on absolute expression.</b> Gene means dominate the correlation: most genes barely move, so any predictor that reproduces the baseline profile looks excellent. Correlation on absolute expression is close to uninformative for perturbation prediction, yet it is still reported. `;
    if(res[1].rDelta>res[2].rDelta-0.05) v+=`<b>The mean-response baseline is as good as the model on Δ.</b> When most of the response is shared across perturbations, a model can learn "something was perturbed" and score well without knowing <i>which</i> perturbation. This is why evaluations must include that baseline, and why benchmarks that omit it have repeatedly overstated progress. `;
    if(res[2].mseDE<res[1].mseDE*0.8) v+=`On the genes that actually respond, the model does beat the baselines (MSE ${res[2].mseDE.toFixed(2)} vs ${res[1].mseDE.toFixed(2)}) — which is the comparison worth reporting. `;
    if(skill<0.15) v+='With almost no skill on the perturbation-specific component, every apparent success here is the shared signature. ';
    if(K<20) v+='With very few responding genes, all-gene metrics are dominated by genes that did nothing — restrict the evaluation to the responding set, defined from held-out replicates rather than from the test data itself. ';
    v+='<b>Better evaluation practice:</b> report metrics on differentially expressed genes, on the Δ rather than the absolute profile, with distribution-level measures (energy distance, maximum mean discrepancy) rather than only means, and always alongside the control and mean-response baselines.';
    R.$('#pvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#pb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#pp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'virtualcell', title:'Virtual cells & perturbation modelling', short:'Virtual cells', track:'AI & modelling', color:'var(--C)', level:'Advanced', time:'≈ 4 hours', hero:'vcHero',
 tagline:'Predicting what a cell will do: mechanistic, constraint-based and learned models; Perturb-seq as training data; the baselines that most benchmarks forget; and how to evaluate a perturbation prediction honestly.',
 overview:`<p>A "virtual cell" is a model you can perturb in silico and get a useful answer from. Two traditions meet under that name. <b>Mechanistic</b> models write down the molecules and reactions and simulate them — interpretable, causal, and limited by parameters and curation. <b>Learned</b> models train on measured perturbations and predict responses to new ones — scalable to the whole transcriptome, and limited by what generalisation they actually achieve.</p>
 <p>The field is moving quickly and its evaluation practices are catching up. The consistent finding from careful benchmarking is that trivial baselines — predicting no change, or predicting the average response across training perturbations — score remarkably well on commonly reported metrics. This module takes that seriously: the lab is built around reproducing it.</p>`,
 objectives:['Distinguish mechanistic, constraint-based and learned approaches','Describe Perturb-seq data and the prediction tasks it supports','Define the right evaluation splits for perturbation models','Compare against control and mean-response baselines','Choose metrics that are not dominated by gene means','Design an experiment–model loop rather than a one-shot prediction'],
 concepts:[
  {title:'Families of model',anim:'families',caption:'Five approaches with genuinely different strengths. Most practical work combines at least two.',html:`<ul><li><b>Whole-cell mechanistic</b>: every known process simulated together. Achieved for a minimal bacterium; a comparable human model is not close, but the effort defined the standard of completeness.</li>
  <li><b>Constraint-based</b>: genome-scale metabolic models solved by flux balance analysis (see that module). The most reliably predictive mechanistic approach available today — for metabolism.</li>
  <li><b>Kinetic and rule-based</b>: ODEs or stochastic simulation of a pathway, in SBML (COPASI, Tellurium) or as rules (BioNetGen). Strong for signalling dynamics; parameter identifiability is the chronic difficulty, and fitted parameters are frequently not identifiable from the available data.</li>
  <li><b>Spatial and agent-based</b>: reaction–diffusion and cell-level agents (PhysiCell, VCell) for tissue organisation, gradients and multicellular behaviour.</li>
  <li><b>Learned perturbation models</b>: trained on perturbation atlases to predict transcriptome-wide responses. The rest of this module concentrates here, because it is where evaluation is hardest.</li>
  <li><b>Hybrid</b> approaches — mechanistic structure with learned components, or learned models constrained by known regulatory networks — are an active and promising middle ground.</li></ul>`},
  {title:'Perturbation data',html:`<ul><li><b>Perturb-seq / CROP-seq</b>: CRISPR perturbation with single-cell transcriptomic read-out, including genome-scale screens in which essentially every expressed gene has been knocked down with a measured transcriptome. These datasets are what made learned perturbation modelling possible.</li>
  <li><b>Chemical perturbation</b>: LINCS L1000 (about a thousand measured landmark genes, the rest inferred) and smaller full-transcriptome screens; Cell Painting provides a morphological read-out for the same perturbations.</li>
  <li><b>Combinatorial screens</b>: pairs of perturbations, which is where genetic interaction and the interesting predictions live, and where data is sparsest.</li>
  <li><b>Collections</b>: scPerturb harmonises many datasets into a common format — the practical starting point.</li>
  <li><b>Data properties that shape modelling</b>: sparse counts, strong cell-cycle and batch structure, variable guide efficiency, incomplete knockdown, and a majority of perturbations with small or undetectable effects.</li></ul>`},
  {title:'The prediction tasks, in increasing difficulty',html:`<ol><li><b>Seen perturbation, held-out cells</b> — essentially denoising; easy and not very informative.</li>
  <li><b>Unseen perturbation in a seen cell type</b> — requires generalising across perturbations, typically via gene embeddings or a prior network.</li>
  <li><b>Seen perturbation, unseen cell type or context</b> — requires transferring a response across cellular states.</li>
  <li><b>Unseen combination</b> of two individually seen perturbations — the genetic-interaction task.</li>
  <li><b>Both unseen</b> — the task people mean when they say "virtual cell", and the one with the weakest current evidence.</li></ol>
  <p><b>The split defines the task.</b> A model evaluated on held-out cells from perturbations it was trained on is answering question 1 while being described as answering question 5. State the split precisely, and construct it so that nothing about the held-out perturbation (including its measured mean effect) leaks into training.</p>
  <p><b>Model families</b>: CPA and its chemical extension chemCPA (disentangled latent spaces with additive perturbation effects), GEARS (gene embeddings plus a knowledge graph, aimed at unseen perturbations and combinations), scGen and biolord (latent arithmetic), and increasingly single-cell foundation models fine-tuned for the task.</p>`},
  {title:'Why the baselines matter so much',html:`<p>Three predictors should appear in every perturbation benchmark:</p>
  <ul><li><b>Control baseline</b>: predict no change. On absolute expression this scores extremely well, because most genes do not move and gene means dominate any correlation.</li>
  <li><b>Mean-response baseline</b>: predict the average response across training perturbations. Perturbations share a great deal — stress responses, cell-cycle shifts, growth effects — so this captures much of the signal without knowing which perturbation was applied.</li>
  <li><b>Nearest-neighbour baseline</b>: copy the response of the most similar training perturbation.</li></ul>
  <p>Independent re-evaluations have found these baselines competitive with published models on standard benchmarks and metrics. That does not mean the models are worthless; it means the <b>metrics and splits in common use do not measure what the field cares about</b>. The lab reproduces the effect exactly.</p>
  <div class="key">If a paper reports only correlation on absolute expression and omits the control and mean baselines, you cannot tell from the paper whether the model learned anything perturbation-specific.</div>`},
  {title:'Metrics that discriminate',html:`<ul><li><b>Work on Δ</b> (perturbed minus control), not absolute expression. This removes the gene-mean effect that inflates every correlation.</li>
  <li><b>Restrict to responding genes</b>: evaluate on genes differentially expressed in the held-out perturbation, defined from <i>held-out replicates</i> rather than from the test data you are scoring against. All-gene metrics are dominated by genes that did nothing.</li>
  <li><b>Distribution-level metrics</b>: perturbation changes the distribution of cell states, not just the mean. Energy distance, maximum mean discrepancy and Wasserstein distances between predicted and observed cell populations capture this; mean-profile metrics do not.</li>
  <li><b>Direction and rank</b>: fraction of top responding genes with the correct sign, and rank correlation restricted to them — simple, interpretable and hard to game.</li>
  <li><b>Calibrated uncertainty</b>: a prediction without an uncertainty estimate cannot guide an experiment, which is the stated purpose.</li>
  <li><b>Benchmarks and frameworks</b>: PerturBench, scPerturb, the Open Problems perturbation tasks, and community challenges that fix the split and the baselines for you.</li></ul>`},
  {title:'From prediction to experiment',html:`<p>The useful form of a virtual cell is not a leaderboard entry but a loop:</p>
  <ul><li><b>Active learning</b>: the model proposes the most informative next perturbations, those are measured, and the model is retrained. This values uncertainty estimates and diversity rather than confident point predictions.</li>
  <li><b>Prospective validation</b> is the standard that matters: predict before measuring, register the prediction, then measure. Retrospective held-out performance is necessary and not sufficient.</li>
  <li><b>Causal structure</b>: perturbation data is interventional, which is exactly what causal discovery needs. Methods that exploit interventions (causal structure learning, invariant prediction) use the data for what it uniquely offers rather than treating it as another supervised set.</li>
  <li><b>Hybrid constraints</b>: embedding known pathway structure, stoichiometry or regulatory networks reduces the data needed for the same generalisation and makes failures interpretable.</li>
  <li><b>Scope honestly</b>: a model trained on one cell line under one set of conditions predicts that system. Claims about "the cell" need evidence across cell types, doses and timepoints.</li></ul>`}
 ],
 workflow:{title:'Building and testing a perturbation model',steps:[
  {phase:'pre',name:'Define the prediction task',tools:'—',in:'Goal',out:'Task definition',what:'Which of the five tasks? Unseen perturbation, unseen context, unseen combination — each needs a different split.'},
  {phase:'pre',name:'Assemble data',tools:'scPerturb, GEO, LINCS',in:'Public or in-house screens',out:'Harmonised dataset',what:'Consistent gene naming, cell-type labels, perturbation identity and batch metadata.',cmd:'python -c "\nimport scanpy as sc\nad = sc.read_h5ad(\'replogle_k562_essential.h5ad\')\nprint(ad)\nprint(ad.obs.perturbation.value_counts().describe())\n"'},
  {phase:'qc',name:'QC the perturbations',tools:'on-target knockdown check',in:'Dataset',out:'Effective perturbations',what:'Did each perturbation work? Check the targeted transcript; drop perturbations with no detectable effect, and report how many.',qc:'Distribution of on-target knockdown efficiency.'},
  {phase:'pre',name:'Build leakage-free splits',tools:'grouped splits',in:'Dataset',out:'Train/val/test',what:'Hold out whole perturbations, cell types or combinations; never split cells at random.'},
  {phase:'core',name:'Run the baselines first',tools:'numpy',in:'Training data',out:'Baseline predictions',what:'Control, mean-response and nearest-neighbour. These define the bar.',cmd:'python -c "\nimport numpy as np\n# mean-response baseline: average delta across training perturbations\n# delta_hat = train_perturbed.mean(0) - control.mean(0)\n"'},
  {phase:'core',name:'Train the model',tools:'CPA, GEARS, scGen, fine-tuned FM',in:'Training data',out:'Model',what:'Match the architecture to the task; gene embeddings or a prior network are what enable unseen-perturbation prediction.'},
  {phase:'qc',name:'Evaluate on Δ and on DE genes',tools:'custom metrics, PerturBench',in:'Predictions',out:'Honest metrics',what:'Δ-space correlation, MSE on responding genes, distribution-level distance, direction accuracy — all against the baselines.'},
  {phase:'qc',name:'Stress-test',tools:'ablations, shuffled controls',in:'Model',out:'Robustness report',what:'Shuffle perturbation labels; remove the prior network; test on a different cell type. A model that survives none of these has learned the shared response.'},
  {phase:'down',name:'Propose experiments',tools:'acquisition functions, uncertainty',in:'Model',out:'Ranked perturbations',what:'Use uncertainty and diversity, not just predicted effect size.'},
  {phase:'down',name:'Measure and retrain',tools:'Perturb-seq',in:'Proposed perturbations',out:'New data + updated model',what:'Prospective validation closes the loop and is the only convincing evidence.'},
  {phase:'out',name:'Report',tools:'—',in:'Everything',out:'Publication',what:'Split definition, baselines, metrics on DE genes and distributions, failure cases, and code with pinned versions.'}]},
 codeIntro:'The baselines in full, the metrics that discriminate, and a split that does not leak.',
 code:[
  {title:'The baselines, written out',lang:'python',code:'import numpy as np, scanpy as sc\n\nad = sc.read_h5ad("perturb_seq.h5ad")        # obs: perturbation ("control" for NTC)\nsc.pp.normalize_total(ad, target_sum=1e4); sc.pp.log1p(ad)\n\nctrl = np.asarray(ad[ad.obs.perturbation == "control"].X.mean(0)).ravel()\n\nperts = [p for p in ad.obs.perturbation.unique() if p != "control"]\nrng = np.random.default_rng(0); rng.shuffle(perts)\ntrain, test = perts[: int(.8 * len(perts))], perts[int(.8 * len(perts)):]\n\ndef profile(p):\n    return np.asarray(ad[ad.obs.perturbation == p].X.mean(0)).ravel()\n\n# BASELINE 1: predict no change\npred_control = lambda p: ctrl\n\n# BASELINE 2: predict the mean response seen in training\nmean_delta = np.mean([profile(p) - ctrl for p in train], axis=0)\npred_mean = lambda p: ctrl + mean_delta\n\n# BASELINE 3: copy the most similar training perturbation (by gene-embedding distance,\n# here faked with a random but fixed embedding for illustration)\nemb = {p: rng.normal(size=32) for p in perts}\ndef pred_nn(p):\n    near = min(train, key=lambda q: np.linalg.norm(emb[p] - emb[q]))\n    return profile(near)\n\nfor name, fn in [("control", pred_control), ("mean", pred_mean), ("nearest", pred_nn)]:\n    r = np.mean([np.corrcoef(fn(p), profile(p))[0, 1] for p in test])\n    print(f"{name:8s} correlation on ABSOLUTE expression: {r:.3f}")\n# all three will be very high. that is the point.',note:'Run this on your own data before reading any benchmark table. The numbers are usually startling.'},
  {title:'Metrics that actually discriminate',lang:'python',code:'import numpy as np\nfrom scipy.stats import pearsonr, spearmanr\n\ndef evaluate(pred, obs, ctrl, de_idx):\n    """pred, obs, ctrl: mean expression vectors; de_idx: responding genes from held-out replicates"""\n    dp, do = pred - ctrl, obs - ctrl\n    return {\n        "r_absolute":  pearsonr(pred, obs)[0],                 # inflated; report only for context\n        "r_delta":     pearsonr(dp, do)[0],                    # removes the gene-mean effect\n        "r_delta_de":  pearsonr(dp[de_idx], do[de_idx])[0],    # the one that matters\n        "mse_de":      float(np.mean((dp[de_idx] - do[de_idx]) ** 2)),\n        "sign_acc_de": float(np.mean(np.sign(dp[de_idx]) == np.sign(do[de_idx]))),\n        "rank_de":     spearmanr(dp[de_idx], do[de_idx])[0],\n    }\n\n# define DE genes from HELD-OUT REPLICATES of the test perturbation,\n# never from the same cells you are scoring against\ncells = ad[ad.obs.perturbation == p]\nhalf = len(cells) // 2\nobs_a = np.asarray(cells[:half].X.mean(0)).ravel()\nobs_b = np.asarray(cells[half:].X.mean(0)).ravel()\nde_idx = np.argsort(-np.abs(obs_a - ctrl))[:50]       # chosen on half A\n\nprint(evaluate(pred_mean(p), obs_b, ctrl, de_idx))     # scored on half B',note:'Selecting DE genes on the same data you score against is a subtle leak that flatters every method equally — and hides which one is better.'},
  {title:'Distribution-level comparison',lang:'python',code:'import numpy as np\nfrom scipy.spatial.distance import cdist\n\ndef energy_distance(X, Y, max_n=1000, seed=0):\n    """E-distance between two sets of cells - sensitive to spread, not just the mean"""\n    rng = np.random.default_rng(seed)\n    X = X[rng.choice(len(X), min(len(X), max_n), replace=False)]\n    Y = Y[rng.choice(len(Y), min(len(Y), max_n), replace=False)]\n    dxy = cdist(X, Y).mean(); dxx = cdist(X, X).mean(); dyy = cdist(Y, Y).mean()\n    return 2 * dxy - dxx - dyy\n\n# in a low-dimensional space, e.g. the top PCs shared across conditions\nimport scanpy as sc\nsc.pp.pca(ad, n_comps=30)\nP = ad[ad.obs.perturbation == p].obsm["X_pca"]\nC = ad[ad.obs.perturbation == "control"].obsm["X_pca"]\n\nprint("observed perturbation vs control:", round(energy_distance(P, C), 3))\n# a model that predicts only the mean shift will match the centroid\n# and still fail this comparison - which is usually the honest verdict'},
  {title:'Splits that define the task',lang:'python',code:'import numpy as np\n\ndef split_by_perturbation(perts, frac=0.2, seed=0):\n    """task: unseen perturbation"""\n    rng = np.random.default_rng(seed); p = np.array(sorted(perts)); rng.shuffle(p)\n    k = int(len(p) * frac)\n    return set(p[k:]), set(p[:k])\n\ndef split_combinations(singles, doubles, seed=0):\n    """task: unseen combination of individually seen perturbations"""\n    rng = np.random.default_rng(seed)\n    d = np.array(sorted(doubles)); rng.shuffle(d)\n    test = set(d[: len(d) // 5])\n    train = set(singles) | (set(doubles) - test)\n    # every component of a test pair must appear as a single in training\n    assert all(all(g in singles for g in c.split("+")) for c in test)\n    return train, test\n\ndef split_by_cell_type(ad, held_out, seed=0):\n    """task: unseen context"""\n    return ad[ad.obs.cell_type != held_out], ad[ad.obs.cell_type == held_out]\n\n# state in the paper WHICH of these you used. "held-out test set" is not a split description.'},
  {title:'A mechanistic check on the same system',lang:'python',code:'import cobra\n\n# where metabolism is the question, a constraint-based model still outperforms\n# learned approaches at predicting essentiality - and it is interpretable\nmodel = cobra.io.load_model("textbook")\nwt = model.optimize().objective_value\n\nko = cobra.flux_analysis.single_gene_deletion(model)\nko["essential"] = ko.growth < 0.1 * wt\nprint(ko.sort_values("growth").head(10))\n\n# compare against the measured essentiality in your screen:\n# agreement is a strong signal that the perturbation data is behaving sensibly,\n# and disagreement localises where regulation (not stoichiometry) is doing the work',note:'Mechanistic and learned models are complementary diagnostics, not competitors.'}],
 sim:'perturbLab', simTitle:'Lab: what does the baseline predict?', simIntro:'Look at the first column: predicting no change scores above 0.9 correlation on absolute expression. Then raise the shared-response slider and watch the mean-response baseline match the model on Δ.',
 sims:{perturbLab}, anims:{vcHero,families},
 pitfalls:[
  {t:'Correlation on absolute expression',d:'Gene means dominate it; every predictor looks excellent.'},
  {t:'No control or mean-response baseline',d:'Without them you cannot tell whether anything perturbation-specific was learned.'},
  {t:'Splitting cells rather than perturbations',d:'That is denoising, not perturbation prediction.'},
  {t:'Defining DE genes on the test data',d:'Use held-out replicates of the same perturbation.'},
  {t:'Mean-only metrics',d:'Perturbation changes the distribution of states; use energy distance or MMD.'},
  {t:'Ignoring perturbation efficacy',d:'Many perturbations do not work; check on-target knockdown and report exclusions.'},
  {t:'Claiming "virtual cell" from one cell line',d:'Generalisation across contexts is the hard part and must be shown.'},
  {t:'Point predictions without uncertainty',d:'A prediction meant to guide experiments needs calibrated uncertainty.'},
  {t:'Fitting kinetic parameters without identifiability analysis',d:'A good fit with unidentifiable parameters predicts nothing.'},
  {t:'Treating interventional data as observational',d:'Perturbation data is exactly what causal methods need; using it only for supervised fitting wastes it.'}],
 practice:{intro:'Perturbation-prediction models look impressive against weak baselines, and the field\'s main finding so far is how strong those baselines are.',dos:['<b>Always compare against the trivial baselines</b> — predict the control mean, predict the dataset-wide mean perturbation effect. Many published models do not beat them.','<b>Evaluate on unseen perturbations and unseen cell types separately</b>; they are very different tasks.','<b>Report metrics on the differential effect</b>, not on absolute expression — the latter is dominated by the unperturbed profile.','<b>Report per-perturbation performance distribution</b>, not just the mean.','<b>Check whether performance tracks perturbation strength</b>; easy, strong perturbations carry the average.','<b>Use consistent preprocessing</b> and state it; results shift with normalisation.','<b>Hold out whole experiments or batches</b>, not random cells.','<b>Validate a prediction prospectively</b> if it is to drive an experiment.'],donts:['<b>Don\'t report R² on absolute expression</b> as evidence the model learned perturbation biology.','<b>Don\'t random-split cells</b> from the same perturbation across train and test.','<b>Don\'t claim generalisation to unseen genes</b> without testing exactly that split.','<b>Don\'t compare to a baseline you implemented weakly.</b>','<b>Don\'t treat the model as a substitute for an experiment</b> for anything consequential.','<b>Don\'t ignore that most Perturb-seq perturbations have almost no transcriptional effect</b>; including them inflates apparent accuracy.'],recovery:[{s:'Model beats nothing once the control-mean baseline is added',c:'The model learned the average cell.',f:'Report it honestly; evaluate on the differential effect and on strong perturbations separately.'},{s:'Good performance on seen perturbations, poor on unseen',c:'Memorisation.',f:'That is the informative result; report both splits and do not headline the easier one.'},{s:'Performance varies hugely across perturbations',c:'Effect-size heterogeneity.',f:'Plot performance against perturbation strength; report the distribution.'},{s:'Predictions do not transfer to a new cell line',c:'Context dependence, which is the real problem.',f:'Evaluate the cross-context split explicitly and report the drop.'}],rules:'<b>Baselines, split design, differential metrics.</b> Without all three, a perturbation model\'s accuracy number is uninterpretable.'},
 quiz:[
  {q:'Why does "predict no change" score high correlation on absolute expression?',o:['The model is good','Most genes do not respond, so gene means dominate the correlation','The data is normalised','Perturbations are weak'],a:1,why:'Which is why Δ-space metrics on responding genes are required.'},
  {q:'The mean-response baseline predicts:',o:['The control profile','The average response across training perturbations','A random profile','The nearest neighbour'],a:1,why:'It captures the shared "something was perturbed" signature.'},
  {q:'Which split corresponds to the "virtual cell" claim people usually mean?',o:['Held-out cells from training perturbations','Held-out perturbations, and ideally held-out cell contexts too','Random cell split','Held-out genes'],a:1,why:'Generalising to perturbations never measured is the hard task.'},
  {q:'Why define differentially expressed genes from held-out replicates?',o:['To save compute','Choosing them from the data you score against leaks information and flatters every method','To increase the gene count','To reduce noise'],a:1,why:'It is a subtle but real evaluation leak.'},
  {q:'Energy distance or MMD are used because:',o:['They are faster','Perturbation changes the distribution of cell states, not only the mean','They need no control','They handle missing values'],a:1,why:'A model matching only the centroid can still fail badly.'},
  {q:'Which mechanistic approach is currently most reliable for predicting gene essentiality in metabolism?',o:['Whole-cell simulation','Constraint-based modelling / FBA','Agent-based models','Kinetic ODE models of the whole cell'],a:1,why:'It needs stoichiometry rather than kinetic parameters, so it scales.'},
  {q:'A model trained on one cell line predicts:',o:['Any cell type','That system; cross-context generalisation must be demonstrated separately','All perturbations','Only metabolism'],a:1,why:'Scope claims should match the training distribution.'},
  {q:'What makes perturbation data especially valuable for causal inference?',o:['It is large','It is interventional — exactly what distinguishes causation from correlation','It is single-cell','It is public'],a:1,why:'Methods that exploit interventions use what the data uniquely offers.'}],
 resources:[
  {t:'scPerturb',u:'http://projects.sanderlab.org/scperturb/',d:'harmonised single-cell perturbation datasets'},
  {t:'PerturBench',u:'https://github.com/altoslabs/perturbench',d:'benchmarking framework with baselines included'},
  {t:'GEARS',u:'https://github.com/snap-stanford/GEARS',d:'perturbation response prediction with gene embeddings'},
  {t:'CPA / chemCPA',u:'https://github.com/theislab/cpa',d:'compositional perturbation autoencoder'},
  {t:'Open Problems',u:'https://openproblems.bio/',d:'community benchmarks including perturbation tasks'},
  {t:'COBRApy',u:'https://cobrapy.readthedocs.io/',d:'constraint-based modelling'},
  {t:'COPASI',u:'https://copasi.org/',d:'kinetic simulation and parameter estimation'},
  {t:'BioModels',u:'https://www.ebi.ac.uk/biomodels/',d:'repository of curated mechanistic models'},
  {t:'PhysiCell',u:'http://physicell.org/',d:'agent-based multicellular simulation'},
  {t:'Virtual Cell (VCell)',u:'https://vcell.org/',d:'spatial cell modelling environment'}]
});
})();
