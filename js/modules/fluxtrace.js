/* Module: Isotope tracing & metabolic flux analysis */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: label travels ---- */
function traceHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const k=(t%9000)/9000;
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Feed labelled nutrient, watch where the atoms go</text>`;
    const N=[[90,120,'¹³C-glucose','var(--A)'],[250,120,'G6P',''],[250,220,'pyruvate',''],[420,220,'lactate',''],[250,300,'acetyl-CoA',''],[430,300,'citrate',''],[600,250,'glutamate',''],[600,150,'serine','']];
    const E=[[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[1,7]];
    E.forEach(([a,b])=>{ g+=`<line x1="${N[a][0]+34}" y1="${N[a][1]}" x2="${N[b][0]-34}" y2="${N[b][1]}" stroke="var(--line)" stroke-width="2"/>`; });
    N.forEach(([x,y,n,c],i)=>{ const delay=i*0.11; const lit=k>delay;
      const prog=Math.max(0,Math.min(1,(k-delay)*7));
      g+=`<rect x="${x-40}" y="${y-15}" width="80" height="30" rx="8" fill="${lit?'var(--A)':'var(--panel2)'}" opacity="${lit?0.25+prog*0.5:1}" stroke="${lit?'var(--A)':'var(--line)'}"/>`;
      g+=`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="11.5" fill="var(--ink)">${n}</text>`; });
    g+=`<text x="60" y="345" font-size="12.5" fill="var(--mute)">concentrations can be identical between two conditions while the fluxes through them differ several-fold</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- tracer choice ---- */
function tracers(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['[U-¹³C₆] glucose','All six carbons labelled. Shows overall glucose contribution to downstream pools; glycolysis gives M+3 pyruvate and lactate, and the TCA cycle gives characteristic M+2 steps per turn.','var(--C)'],
   ['[1,2-¹³C₂] glucose','Distinguishes glycolysis from the oxidative pentose phosphate pathway: glycolysis yields M+2 lactate, while the oxidative PPP loses C1 as CO₂ and yields M+1. The M+1/M+2 ratio is the read-out.','var(--A)'],
   ['[U-¹³C₅] glutamine','Tracks glutamine anaplerosis. Oxidative TCA metabolism gives M+4 citrate; reductive carboxylation of α-ketoglutarate gives M+5 citrate — a clean, diagnostic separation.','var(--T)'],
   ['[3-¹³C] / [2,3-²H] and ²H₂O','Position-specific and deuterium tracers report on one-carbon metabolism, NADPH sources, lipogenesis and gluconeogenesis.','var(--G)'],
   ['¹⁵N-glutamine / ¹⁵N-ammonium','Follows nitrogen rather than carbon: transamination, nucleotide and amino-acid synthesis, urea cycle.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['U-¹³C glucose','1,2-¹³C glucose','¹³C glutamine','²H tracers','¹⁵N tracers'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${k[2]}">${k[0]}</text>`;
    const MIDS=[[[.12,.05,.06,.68,.05,.03,.01],'lactate'],[[.30,.26,.38,.03,.02,.01,0],'lactate'],[[.18,.04,.09,.06,.34,.29,0],'citrate'],[[.42,.31,.17,.07,.03,0,0],'palmitate (partial)'],[[.35,.44,.16,.05,0,0,0],'glutamate (¹⁵N)']];
    const [mid,lab]=MIDS[cur];
    g+=`<text x="100" y="66" font-size="12.5" fill="var(--mute)">mass isotopologue distribution of ${lab}</text>`;
    const bw=74;
    mid.forEach((v,i)=>{ const x=110+i*bw; const h=v*170;
      g+=`<rect x="${x}" y="${250-h}" width="${bw-14}" height="${h}" rx="4" fill="${k[2]}" opacity="${0.35+v}"/>`;
      g+=`<text x="${x+(bw-14)/2}" y="268" text-anchor="middle" font-size="11.5" fill="var(--mute)">M+${i}</text>`;
      if(v>0.08) g+=`<text x="${x+(bw-14)/2}" y="${243-h}" text-anchor="middle" font-size="11" fill="var(--ink)">${(v*100).toFixed(0)}%</text>`; });
    g+=`<line x1="100" y1="250" x2="730" y2="250" stroke="var(--line)"/>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: natural abundance correction ---- */
function naLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Carbons in the metabolite <output></output></span><input type="range" id="nc" min="2" max="20" value="6"></label>
   <label><span>Fraction of carbon from the tracer <output></output></span><input type="range" id="nl" min="0" max="100" step="1" value="35"></label>
   <label><span>Extra carbons from derivatisation (GC-MS) <output></output></span><input type="range" id="nd" min="0" max="24" value="0"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="nsi" style="min-height:0;width:18px;height:18px"> Include a silicon atom (TMS derivative)</label>
   <label><span>Tracer purity (%) <output></output></span><input type="range" id="np" min="90" max="100" value="99"></label>
   <p class="note">Exact binomial arithmetic. Natural ¹³C is 1.109% of carbon, and ²⁹Si/³⁰Si are 4.68%/3.09% — so every carbon and silicon in the measured ion contributes to M+1 and M+2 before any tracer does.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="np2"></svg></div><div class="stats" id="nst"></div><div class="verdict" id="nvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='nl'||i.id==='np'?'%':''); i.addEventListener('input',f); f();});
  const C13=0.01109;
  const binom=(n,p)=>{ const out=[]; let c=1; for(let k=0;k<=n;k++){ out.push(c*Math.pow(p,k)*Math.pow(1-p,n-k)); c=c*(n-k)/(k+1); } return out; };
  const conv=(a,b)=>{ const out=new Array(a.length+b.length-1).fill(0);
    for(let i=0;i<a.length;i++) for(let j=0;j<b.length;j++) out[i+j]+=a[i]*b[j]; return out; };
  const paint=()=>{ const n=+R.$('#nc',el).value, f=+R.$('#nl',el).value/100, nd=+R.$('#nd',el).value, si=R.$('#nsi',el).checked, pur=+R.$('#np',el).value/100;
    /* true labelling: each carbon of the metabolite labelled with prob f*purity (plus natural 13C on the rest) */
    const pTrue=f*pur;
    const trueMID=binom(n,pTrue).slice(0,n+1);
    /* natural abundance on the UNLABELLED carbons of the metabolite, derivative carbons, and Si */
    const natMetab=binom(n,C13);          // full natural contribution of the n carbons (approximation used for the overlay)
    const natDeriv=binom(nd,C13);
    const siMID=si?[1-0.0468-0.0309,0.0468,0.0309]:[1];
    /* measured: true tracer labelling convolved with natural abundance of derivative + Si,
       and with natural 13C on carbons not labelled by the tracer */
    /* exact: a carbon is heavy if the tracer labelled it, or if it is naturally 13C */
    const pEff=pTrue+(1-pTrue)*C13;
    let meas=conv(binom(n,pEff),[1]);
    meas=conv(meas,natDeriv); meas=conv(meas,siMID);
    const S=meas.reduce((a,b)=>a+b,0); meas=meas.map(x=>x/S);
    const K=Math.min(meas.length,n+4);
    const show=meas.slice(0,K); const showTrue=[]; for(let i=0;i<K;i++) showTrue.push(trueMID[i]||0);
    /* summary numbers */
    const fcTrue=trueMID.reduce((a,v,i)=>a+v*i,0)/n;                     // fractional carbon labelling
    const fcMeas=show.reduce((a,v,i)=>a+v*i,0)/Math.max(1,n);
    const m0Bias=(show[0]-showTrue[0]);
    const svg=R.$('#np2',el), W=svg.parentNode.clientWidth||520, H=280;
    const bw=(W-80)/K, mx=Math.max(...show,...showTrue,0.05);
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">grey = true tracer labelling · colour = what the instrument measures</text>`;
    for(let i=0;i<K;i++){ const x=60+i*bw;
      g+=`<rect x="${x+2}" y="${215-showTrue[i]/mx*180}" width="${bw*0.42}" height="${showTrue[i]/mx*180}" rx="3" fill="var(--mute)" opacity=".5"/>`;
      g+=`<rect x="${x+2+bw*0.46}" y="${215-show[i]/mx*180}" width="${bw*0.42}" height="${show[i]/mx*180}" rx="3" fill="var(--A)"/>`;
      if(bw>24||i%2===0) g+=`<text x="${x+bw/2}" y="232" text-anchor="middle" font-size="10.5" fill="var(--mute)">M+${i}</text>`; }
    g+=`<line x1="54" y1="215" x2="${W-16}" y2="215" stroke="var(--line)"/>`;
    g+=`<text x="60" y="258" font-size="12" fill="var(--ink)">fractional labelling — true <tspan font-weight="700">${(fcTrue*100).toFixed(1)}%</tspan>, measured uncorrected <tspan font-weight="700" fill="var(--A)">${(fcMeas*100).toFixed(1)}%</tspan></text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const inflate=showTrue[1]>0?show[1]/showTrue[1]:(show[1]>0?Infinity:1);
    R.$('#nst',el).innerHTML=`<div class="stat"><b>${(showTrue[0]*100).toFixed(1)}%</b><span>true M+0 (unlabelled)</span></div><div class="stat"><b>${(show[0]*100).toFixed(1)}%</b><span>measured M+0</span></div><div class="stat"><b>${(m0Bias*100).toFixed(1)} pp</b><span>M+0 depleted by</span></div><div class="stat"><b>+${Math.abs(fcMeas*100-fcTrue*100).toFixed(1)} pp</b><span>apparent extra labelling</span></div>`;
    let v='';
    if(f===0) v+=`<b>With no tracer at all, the measured spectrum still shows M+1 at ${(show[1]*100).toFixed(1)}%.</b> That is entirely natural abundance: 1.109% of all carbon is ¹³C. Any analysis that reads M+1 as "labelled" without correction is measuring the periodic table, not the biology. `;
    if(nd>0) v+=`<b>Derivatisation adds ${nd} carbons</b> that carry natural ¹³C but no tracer, pushing measured M+1 to ${(show[1]*100).toFixed(1)}%. This is why GC-MS tracing needs correction matrices built for the <i>derivatised</i> formula, not the metabolite. `;
    if(si) v+='<b>Silicon is the extreme case:</b> ²⁹Si and ³⁰Si together are nearly 8% of natural silicon, so a single TMS group dominates M+1 and M+2 entirely. ';
    if(n>12&&nd===0) v+=`With ${n} carbons the natural-abundance envelope alone spreads across several mass units — correction is not optional for lipids and long-chain metabolites. `;
    if(pur<0.98) v+=`<b>Tracer purity of ${(pur*100).toFixed(0)}%</b> lowers true labelling proportionally; purity belongs in the correction, and in the methods section. `;
    if(!v) v=`Correction recovers the grey distribution from the coloured one. Tools: IsoCorrectoR, AccuCor (also handles high-resolution data and natural abundance of other elements), IsoCor and PyNAC. Always correct before computing fractional enrichment, and state the elemental formula used.`;
    R.$('#nvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,90);};
  R.$$('input',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  const ro=new ResizeObserver(paint); ro.observe(R.$('#np2',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'fluxtrace', title:'Isotope tracing & metabolic flux analysis', short:'Isotope tracing', track:'Metabolomics & small molecules', color:'var(--G)', level:'Advanced', time:'≈ 4 hours', hero:'traceHero',
 tagline:'Measuring rates, not pools: tracer design, mass isotopologue distributions, natural-abundance correction, steady-state and non-stationary ¹³C-MFA, flux ratios, and in-vivo infusion studies.',
 overview:`<p>Metabolite concentrations are poor evidence about metabolism. A pool can be unchanged while the flux through it doubles, and two pathways producing the same metabolite are indistinguishable from the pool size alone. Isotope tracing solves this by labelling a nutrient and following the atoms: the pattern of heavy atoms in downstream metabolites encodes which routes carried them and, with modelling, how fast.</p>
 <p>This module is the experimental counterpart to flux balance analysis. FBA predicts fluxes from stoichiometry and an assumed objective; <b>¹³C-MFA measures them</b>, and the two are most useful together — measured fluxes constrain and validate models, models suggest which fluxes are worth measuring.</p>`,
 objectives:['Choose a tracer that resolves the pathways in question','Interpret mass isotopologue distributions','Correct for natural abundance, tracer purity and derivatisation','Distinguish isotopic steady state from non-stationary labelling','Set up and evaluate a ¹³C-MFA model with confidence intervals','Read flux-ratio read-outs such as reductive carboxylation'],
 concepts:[
  {title:'What labelling patterns encode',html:`<ul><li>A metabolite with <i>n</i> carbons has isotopologues M+0 … M+<i>n</i>. The <b>mass isotopologue distribution (MID)</b> is the fraction in each.</li>
  <li>Different routes to the same metabolite leave different MIDs. From [U-¹³C₆] glucose, glycolysis gives M+3 pyruvate; one turn of the TCA cycle adds two labelled carbons at a time, giving the characteristic M+2 ladder.</li>
  <li><b>Fractional enrichment</b> (average labelled fraction) summarises a MID in one number and throws away the pattern — which is usually where the information is.</li>
  <li><b>Positional information</b> is richer still: NMR, or MS/MS fragments that split the carbon skeleton, tell you <i>which</i> carbons are labelled, not just how many.</li>
  <li>Labelling reports <b>relative</b> flux directly; absolute fluxes require measured uptake and secretion rates (glucose consumed, lactate produced, biomass made).</li></ul>`},
  {title:'Choosing the tracer',anim:'tracers',caption:'The tracer is the experimental design. A tracer that cannot distinguish two routes will not be rescued by better software.',html:`<p>Pick the tracer for the question, not by convention:</p>
  <ul><li><b>[U-¹³C₆] glucose</b> — overall glucose contribution to downstream pools.</li>
  <li><b>[1,2-¹³C₂] glucose</b> — glycolysis versus the oxidative pentose phosphate pathway, read from the M+1/M+2 ratio in lactate, because the oxidative PPP releases C1 as CO₂.</li>
  <li><b>[U-¹³C₅] glutamine</b> — anaplerosis; oxidative TCA gives M+4 citrate, reductive carboxylation gives M+5. A textbook-clean discrimination.</li>
  <li><b>Deuterium tracers and ²H₂O</b> — NADPH sources, lipogenesis, gluconeogenesis; deuterium has its own kinetic isotope effects to consider.</li>
  <li><b>¹⁵N tracers</b> — nitrogen flow into amino acids, nucleotides and urea.</li>
  <li><b>Parallel labelling experiments</b> (the same biology, several tracers) resolve far more flux parameters than any single tracer, and are standard in serious MFA.</li></ul>`},
  {title:'Natural abundance and other corrections',html:`<p>Before labelling data means anything it must be corrected. Three effects, all systematic:</p>
  <ul><li><b>Natural isotope abundance</b>: ¹³C is 1.109% of all carbon, so even an unlabelled six-carbon metabolite shows ~6.5% M+1. Nitrogen, oxygen, sulfur, hydrogen and especially <b>silicon</b> (²⁹Si 4.68%, ³⁰Si 3.09%, from TMS derivatives) contribute too.</li>
  <li><b>Derivatisation</b> in GC-MS adds carbons and silicon that carry natural abundance but no tracer — correction must use the formula of the <i>measured ion</i>, including the derivative and the fragment actually detected.</li>
  <li><b>Tracer purity</b>: 99% ¹³C means 1% of your "labelled" nutrient is not.</li>
  <li>Tools: <b>IsoCorrectoR</b>, <b>AccuCor</b>/AccuCor2 (handles high-resolution data where ¹³C and other isobars resolve), <b>IsoCor</b>, PyNAC. For high-resolution Orbitrap data, some natural-abundance contributions are resolved and should not be subtracted — the correction depends on resolving power.</li>
  <li>Correct <i>before</i> computing enrichment or fitting fluxes, and record the formula used.</li></ul>`},
  {title:'Steady state, non-stationary, and timing',html:`<ul><li><b>Isotopic steady state</b>: label long enough for MIDs to stop changing. Classical ¹³C-MFA assumes it, and it simplifies the mathematics enormously. Fast pools reach it in minutes, slow ones (lipids, glycogen, protein) may never within an experiment.</li>
  <li><b>Non-stationary ¹³C-MFA (INST-MFA)</b> fits the time course instead. Essential for autotrophs, slow-growing systems and anything where waiting for steady state is impossible; it also estimates pool sizes. Much more demanding computationally and experimentally.</li>
  <li><b>Metabolic steady state</b> is a separate assumption — concentrations constant during labelling. Check it; a changing pool breaks the model even if labelling has equilibrated.</li>
  <li><b>Quenching is the experiment.</b> Metabolite turnover times are seconds; cold methanol quenching, fast filtration and careful handling dominate data quality. Report quench method and time.</li>
  <li><b>Medium matters</b>: label dilution from unlabelled serum, medium glucose depletion over the time course, and non-physiological nutrient levels all change the answer.</li></ul>`},
  {title:'From MIDs to fluxes',html:`<p><b>¹³C-MFA</b> fits a flux map: a stoichiometric network plus atom-transition rules, simulated forward to predict MIDs, with fluxes adjusted to minimise the difference from the measured ones.</p>
  <ul><li><b>Atom mapping</b> is the extra information over FBA — which carbon of a substrate becomes which carbon of a product. Elementary Metabolite Unit (EMU) decomposition makes the simulation tractable.</li>
  <li><b>Fit assessment</b>: a χ² goodness-of-fit test against the measurement errors. A failed fit means the network, the atom transitions or the data are wrong — do not report fluxes from a model that does not fit.</li>
  <li><b>Confidence intervals</b> from parameter continuation, not from a single optimum. Poorly determined fluxes (exchange fluxes especially) can have enormous intervals, and reporting a point estimate for them is misleading.</li>
  <li><b>Local optima</b>: restart the optimisation many times.</li>
  <li><b>Tools</b>: INCA, Metran, OpenFLUX2, mfapy, FluxML/13CFLUX2, and the Python/Julia EMU implementations. Flux-ratio approaches (FiatFlux-style) estimate specific branch-point ratios without a full model, and are a reasonable lighter alternative.</li>
  <li><b>Absolute fluxes</b> need extracellular rates: measured uptake and secretion normalised to biomass over time.</li></ul>`},
  {title:'In vivo and applications',html:`<ul><li><b>In vivo infusion</b> (bolus plus continuous infusion of ¹³C-glucose or glutamine in animals or patients) measures tissue and tumour metabolism in a physiological setting; results have repeatedly differed from the same cells in culture — notably lactate serving as a circulating fuel.</li>
  <li><b>Cancer metabolism</b>: aerobic glycolysis, glutamine anaplerosis, reductive carboxylation under hypoxia, serine/one-carbon flux, and lipid synthesis are all defined by tracing rather than by concentration data.</li>
  <li><b>Immunometabolism</b>: activation-associated shifts in T-cell and macrophage metabolism.</li>
  <li><b>Microbial and plant systems</b>: strain engineering and photosynthetic carbon fixation rely on MFA; INST-MFA is standard for autotrophs.</li>
  <li><b>Pharmacology</b>: confirming that an inhibitor actually blocks the flux it targets, which a metabolite pool change does not show.</li>
  <li><b>Combining with FBA</b>: measured fluxes constrain genome-scale models and test objective assumptions, linking directly to the flux balance analysis module.</li></ul>`}
 ],
 workflow:{title:'Tracing experiment to flux map',steps:[
  {phase:'pre',name:'Define the flux question',tools:'pathway map',in:'Hypothesis',out:'Tracer choice',what:'Which two routes must be distinguished? Pick tracers (plural) that separate them.'},
  {phase:'wet',name:'Label',tools:'labelled medium or infusion',in:'Cells / animal',out:'Labelled sample',what:'Define the time course; match medium composition to the question; run parallel tracers.',qc:'Medium nutrient levels checked over the time course.'},
  {phase:'wet',name:'Quench and extract',tools:'cold methanol, fast filtration',in:'Labelled sample',out:'Extract',what:'Turnover is seconds — quench speed dominates data quality.',qc:'Report quench method and elapsed time.'},
  {phase:'raw',name:'Measure MIDs',tools:'GC-MS, LC-MS (high resolution), NMR',in:'Extract',out:'Isotopologue intensities',what:'GC-MS needs derivatisation; LC-MS avoids it; NMR gives positional detail.'},
  {phase:'pre',name:'Correct for natural abundance',tools:'IsoCorrectoR, AccuCor, IsoCor',in:'Raw MIDs',out:'Corrected MIDs',what:'Use the formula of the measured ion including derivative; account for tracer purity and resolving power.',cmd:'Rscript -e \'library(IsoCorrectoR); IsoCorrection(MeasurementFile="mid.csv", ElementFile="elements.csv", MoleculeFile="molecules.csv", CorrectTracerImpurity=TRUE, CorrectTracerElementCore=TRUE, CalculateMeanEnrichment=TRUE)\''},
  {phase:'qc',name:'Check the data',tools:'unlabelled control, time course',in:'Corrected MIDs',out:'QC verdict',what:'An unlabelled control should correct to ~100% M+0. Has labelling plateaued?',qc:'Residual M+1 in unlabelled control < ~1%.'},
  {phase:'core',name:'Measure extracellular rates',tools:'medium assays, cell counts',in:'Culture',out:'Uptake/secretion rates',what:'Required to convert relative labelling into absolute fluxes.'},
  {phase:'core',name:'Fit the flux model',tools:'INCA, Metran, mfapy, OpenFLUX2',in:'MIDs + rates + network',out:'Flux map',what:'EMU simulation, least-squares fit with measurement errors, many restarts.',cmd:'# mfapy sketch\nimport mfapy\nmodel = mfapy.mfapyio.load_metabolic_model("network.txt", format="text")\nmodel.set_configuration(iteration_max=10000, callbacklevel=0)\nstate, flux = model.generate_initial_states(50, 10, method="parallel")\nstate, rss, flux = model.fitting_flux(method="deep", flux=flux)\nprint("RSS", rss, "threshold", model.goodness_of_fit(flux[0], alpha=0.05))'},
  {phase:'qc',name:'Assess the fit',tools:'χ² test, parameter continuation',in:'Flux map',out:'Validated fluxes + CIs',what:'Reject models that fail χ²; report confidence intervals, not point estimates.'},
  {phase:'down',name:'Interpret',tools:'flux ratios, comparison with FBA',in:'Validated fluxes',out:'Biology',what:'Branch-point ratios, pathway contributions, comparison against model predictions.'},
  {phase:'out',name:'Report',tools:'—',in:'Results',out:'Report',what:'Tracer and purity, labelling time, quench, correction method and formula, model, fit statistic and CIs.'}]},
 codeIntro:'Natural-abundance correction done explicitly, a flux-ratio calculation, and reading isotopologues out of a real data table.',
 code:[
  {title:'Natural-abundance correction from first principles',lang:'python',code:'import numpy as np\nfrom math import comb\n\nC13 = 0.01109\n\ndef nat_mid(n_atoms, p=C13, kmax=None):\n    """natural-abundance isotopologue distribution of n atoms"""\n    kmax = n_atoms if kmax is None else min(kmax, n_atoms)\n    return np.array([comb(n_atoms, k) * p**k * (1-p)**(n_atoms-k) for k in range(max(kmax, 0)+1)])\n\ndef correction_matrix(n_c, n_extra=0, si=0, size=None):\n    """columns = true isotopologue, rows = observed"""\n    size = size or n_c + 1\n    bg = nat_mid(n_extra, kmax=size-1) if n_extra else np.array([1.0])\n    if si:\n        simid = np.array([1-0.0468-0.0309, 0.0468, 0.0309])\n        for _ in range(si):\n            bg = np.convolve(bg, simid)\n    M = np.zeros((size, n_c + 1))\n    for j in range(n_c + 1):                  # j = truly labelled carbons\n        unl = nat_mid(n_c - j, kmax=size-1-j) # natural 13C on the rest\n        col = np.convolve(unl, bg)[: size - j]\n        M[j:j+len(col), j] = col\n    return M\n\n# glutamate (C5) measured as its TBDMS derivative fragment: extra C and Si\nM = correction_matrix(n_c=5, n_extra=12, si=1, size=8)\nobserved = np.array([0.212, 0.198, 0.166, 0.121, 0.159, 0.121, 0.018, 0.005])\n\ntrue, _, _, _ = np.linalg.lstsq(M, observed, rcond=None)\ntrue = np.clip(true, 0, None); true /= true.sum()\n\nprint("observed:", np.round(observed, 3))\nprint("corrected:", np.round(true, 3))\nprint("fractional enrichment:",\n      round(float(sum(i*v for i, v in enumerate(true)) / 5), 3))\n\n# sanity check: an unlabelled control must correct back to ~100% M+0\nunl = M[:, 0] / M[:, 0].sum()\nchk, _, _, _ = np.linalg.lstsq(M, unl, rcond=None)\nprint("unlabelled control corrects to:", np.round(np.clip(chk, 0, None), 4))',note:'Note the matrix is built from the measured ion, derivative and silicon included — correcting with the bare metabolite formula is the classic mistake.'},
  {title:'Flux ratio: oxidative PPP vs glycolysis',lang:'python',code:'# [1,2-13C2] glucose: glycolysis -> M+2 lactate; oxidative PPP loses C1 as CO2 -> M+1 lactate\nlac = {"M0": 0.512, "M1": 0.148, "M2": 0.331, "M3": 0.009}   # natural-abundance corrected\n\nratio = lac["M1"] / lac["M2"]\nppp = (3 * ratio) / (1 + 3 * ratio)      # standard two-pathway approximation\n\nprint(f"M+1/M+2 = {ratio:.3f}")\nprint(f"approximate oxidative PPP contribution to lactate: {ppp:.1%}")\n# caveats: assumes these two routes only, complete equilibration, no label recycling\n# through the non-oxidative PPP - a full MFA model relaxes all three'},
  {title:'Reductive carboxylation from [U-13C5] glutamine',lang:'python',code:'import pandas as pd\n\ncit = pd.read_csv("citrate_mid_corrected.csv")   # condition, M0..M6 (fractions)\n\n# oxidative TCA from glutamine -> M+4 citrate; reductive carboxylation of aKG -> M+5\nsummary = cit.assign(\n    oxidative=lambda d: d["M4"],\n    reductive=lambda d: d["M5"],\n    red_frac=lambda d: d["M5"] / (d["M4"] + d["M5"]),\n)[["condition", "oxidative", "reductive", "red_frac"]]\n\nprint(summary.round(3))\n# a rise in red_frac under hypoxia or with ETC inhibition is the classic signature',note:'This is the clearest example of why tracer choice is the experiment: no concentration measurement separates these two routes.'},
  {title:'Check that labelling reached steady state',lang:'r',code:'library(ggplot2); library(dplyr)\n\nts <- read.csv("timecourse_corrected.csv")   # metabolite, time_min, enrichment\n\nplateau <- ts |> group_by(metabolite) |>\n  arrange(time_min) |>\n  summarise(last = last(enrichment),\n            prev = nth(enrichment, -2L),\n            change_pct = 100 * abs(last - prev) / pmax(last, 1e-6))\n\nprint(plateau |> arrange(desc(change_pct)))\n# anything still changing by more than a few percent between the last two timepoints\n# is NOT at isotopic steady state - use INST-MFA or extend the labelling\n\nggplot(ts, aes(time_min, enrichment, colour = metabolite)) +\n  geom_line() + geom_point() + theme_minimal() +\n  labs(x = "labelling time (min)", y = "fractional enrichment")\nggsave("labelling_timecourse.png", width = 7, height = 4, dpi = 150)'}],
 sim:'naLab', simTitle:'Lab: the label that is not a label', simIntro:'Set the tracer fraction to zero. The measured M+1 is still several per cent — that is natural abundance alone. Now add derivatisation carbons and a silicon atom and watch it take over the spectrum.',
 sims:{naLab}, anims:{traceHero,tracers},
 pitfalls:[
  {t:'Skipping natural-abundance correction',d:'An unlabelled six-carbon metabolite already shows ~6.5% M+1.'},
  {t:'Correcting with the metabolite formula instead of the measured ion',d:'Derivative carbons and silicon carry natural abundance too.'},
  {t:'Reporting only fractional enrichment',d:'The pattern across isotopologues carries the pathway information.'},
  {t:'Assuming isotopic steady state',d:'Check the time course; slow pools may never plateau.'},
  {t:'Slow quenching',d:'Turnover is seconds; sample handling dominates the result.'},
  {t:'A tracer that cannot resolve the question',d:'No modelling recovers information the design did not collect.'},
  {t:'Point-estimate fluxes',d:'Report confidence intervals from continuation; exchange fluxes are often barely determined.'},
  {t:'Reporting fluxes from a model that failed χ²',d:'A bad fit means the network or data is wrong.'},
  {t:'Relative labelling presented as absolute flux',d:'Absolute values need measured uptake and secretion rates.'},
  {t:'Assuming culture reflects in vivo',d:'Infusion studies have repeatedly disagreed with cell-culture conclusions.'}],
 practice:{intro:'Labelling data is only interpretable after correction, and only quantitative after the extracellular rates are measured.',dos:['<b>Correct for natural abundance, tracer purity and the derivative</b> using the formula of the measured ion.','<b>Choose the tracer to resolve the specific routes in question</b>, and run parallel labelling experiments.','<b>Check whether isotopic steady state was reached</b> with a time course.','<b>Quench fast</b> — cold methanol or fast filtration; turnover is seconds.','<b>Measure uptake and secretion rates</b> to convert relative labelling into absolute flux.','<b>Report the χ² goodness-of-fit and confidence intervals from parameter continuation</b>, not point estimates.','<b>Restart optimisation many times</b> to avoid local optima.','<b>Report quench method, labelling time, correction software and model</b> in the methods.'],donts:['<b>Don\'t skip natural-abundance correction</b> — an unlabelled six-carbon metabolite already shows ~6.5% M+1.','<b>Don\'t correct with the metabolite formula</b> when the measured ion is a TMS or TBDMS derivative.','<b>Don\'t report only fractional enrichment</b>; the isotopologue pattern carries the pathway information.','<b>Don\'t assume steady state</b> for slow pools — use INST-MFA.','<b>Don\'t report fluxes from a model that failed its χ² test.</b>','<b>Don\'t present relative labelling as absolute flux.</b>'],recovery:[{s:'Unlabelled control does not correct to ~100% M+0',c:'Wrong elemental formula in the correction, or incomplete derivatisation.',f:'Check the formula of the measured fragment; run the correction on a known unlabelled standard.'},{s:'MIDs still changing at the last timepoint',c:'Not at isotopic steady state.',f:'Extend labelling or switch to INST-MFA; do not fit a stationary model.'},{s:'χ² fit fails',c:'Network error, wrong atom transitions, or under-estimated measurement errors.',f:'Check atom mappings first; they are the commonest error. Do not widen the error bars to force a pass.'},{s:'Exchange fluxes have enormous confidence intervals',c:'They are poorly determined by the data.',f:'Report the intervals; consider a tracer that constrains them, or do not interpret those fluxes.'},{s:'Labelling lower than expected everywhere',c:'Label dilution from unlabelled serum or medium components.',f:'Account for the unlabelled contribution explicitly, or use dialysed/defined medium.'}],rules:'<b>Correct, then check steady state, then measure rates.</b> Skip any one and the flux map is decorative.'},
 quiz:[
  {q:'Why can concentrations be identical between conditions while metabolism differs?',o:['Measurement error','Concentration is a pool size; flux is a rate through it','Metabolites are unstable','Normalisation'],a:1,why:'A pool at steady state is unchanged whatever the throughput.'},
  {q:'An unlabelled six-carbon metabolite shows M+1 at about 6.5%. This is:',o:['Contamination','Natural ¹³C abundance (1.109% per carbon)','Instrument noise','Incomplete derivatisation'],a:1,why:'Which is exactly why correction is mandatory.'},
  {q:'Why does GC-MS tracing need a larger natural-abundance correction than LC-MS?',o:['Lower sensitivity','Derivatisation adds carbons and silicon that carry natural isotopes','Different ionisation','Shorter columns'],a:1,why:'Silicon especially: ²⁹Si and ³⁰Si together are nearly 8%.'},
  {q:'[U-¹³C₅] glutamine gives M+5 citrate. This indicates:',o:['Oxidative TCA metabolism','Reductive carboxylation of α-ketoglutarate','Glycolysis','Contamination'],a:1,why:'Oxidative metabolism gives M+4; the distinction is the point of the tracer.'},
  {q:'The M+1/M+2 ratio in lactate from [1,2-¹³C₂] glucose reports on:',o:['TCA cycle turns','Oxidative pentose phosphate pathway versus glycolysis','Fatty acid synthesis','Nitrogen flux'],a:1,why:'The oxidative PPP releases C1 as CO₂, changing the labelling by one carbon.'},
  {q:'When is INST-MFA (non-stationary) required?',o:['Always','When isotopic steady state cannot be reached within the experiment','Only for bacteria','Only with ¹⁵N'],a:1,why:'Autotrophs and slow pools are the usual cases; it also estimates pool sizes.'},
  {q:'A ¹³C-MFA fit fails its χ² test. You should:',o:['Report the fluxes anyway','Revisit the network, atom transitions, measurement errors or data before reporting anything','Lower the confidence level','Remove outlying metabolites until it passes'],a:1,why:'A failed fit means the model does not explain the data.'},
  {q:'Converting relative labelling into absolute fluxes requires:',o:['More replicates','Measured uptake and secretion rates normalised to biomass','A larger network','Higher resolution MS'],a:1,why:'Labelling fixes ratios; extracellular rates set the scale.'}],
 resources:[
  {t:'INCA',u:'https://mfa.vueinnovations.com/',d:'stationary and non-stationary ¹³C-MFA'},
  {t:'mfapy',u:'https://github.com/fumiomatsuda/mfapy',d:'open-source Python MFA with EMU'},
  {t:'OpenFLUX2',u:'https://sourceforge.net/projects/openflux/',d:'open flux estimation software'},
  {t:'IsoCorrectoR',u:'https://bioconductor.org/packages/IsoCorrectoR/',d:'natural abundance and tracer purity correction'},
  {t:'AccuCor',u:'https://github.com/lparsons/accucor',d:'natural abundance correction for high-resolution MS'},
  {t:'IsoCor',u:'https://isocor.readthedocs.io/',d:'isotope correction for MS data'},
  {t:'Escher',u:'https://escher.github.io/',d:'pathway maps for displaying flux data'},
  {t:'MetaboLights',u:'https://www.ebi.ac.uk/metabolights/',d:'metabolomics and tracing data repository'}]
});
})();
