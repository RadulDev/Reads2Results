/* Module: CRISPR screen analysis */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: pooled screen ---- */
function screenHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%14000)/2800); const L=['Library: one sgRNA per cell','Transduce and select','Apply the selective pressure','Sequence the sgRNA cassette, day 0 vs end','Genes whose guides are lost are required'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(5); const cells=[]; for(let i=0;i<64;i++) cells.push({x:70+(i%16)*44,y:90+Math.floor(i/16)*52,k:i%4});
    const COL=['var(--C)','var(--A)','var(--T)','var(--G)'];
    if(ph===0){ cells.forEach(c=>{ g+=`<circle cx="${c.x}" cy="${c.y}" r="15" fill="${COL[c.k]}" opacity=".25" stroke="${COL[c.k]}"/><rect x="${c.x-9}" y="${c.y-3}" width="18" height="6" rx="3" fill="${COL[c.k]}"/>`; });
      g+=`<text x="70" y="320" font-size="12.5" fill="var(--mute)">low MOI keeps one integration per cell, so phenotype maps to one gene</text>`; }
    if(ph===1){ cells.forEach(c=>{ g+=`<circle cx="${c.x}" cy="${c.y}" r="15" fill="${COL[c.k]}" opacity=".5"/>`; }); g+=`<text x="70" y="320" font-size="12.5" fill="var(--mute)">puromycin selection; maintain ≥ 300–1000 cells per sgRNA at every passage</text>`; }
    if(ph===2){ cells.forEach(c=>{ const dead=c.k===2&&rnd()<0.75; g+=`<circle cx="${c.x}" cy="${c.y}" r="${dead?7:15}" fill="${COL[c.k]}" opacity="${dead?0.2:0.65}"/>`; }); g+=`<text x="70" y="320" font-size="12.5" fill="var(--T)">cells needing the red gene drop out</text>`; }
    if(ph===3){ g+=`<text x="70" y="86" font-size="13" fill="var(--mute)">PCR the integrated cassette, sequence, count reads per sgRNA</text>`;
      ['day 0','endpoint'].forEach((lab,r)=>{ const y=120+r*90; g+=`<text x="60" y="${y+20}" text-anchor="end" font-size="12.5" fill="var(--ink)">${lab}</text>`;
        for(let i=0;i<24;i++){ const base=10+rnd()*30; const h=r===0?base:(i%7===3?base*0.2:base*(0.8+rnd()*0.4)); g+=`<rect x="${70+i*28}" y="${y+40-h}" width="22" height="${h}" rx="3" fill="${i%7===3?'var(--T)':'var(--C)'}" opacity=".85"/>`; } }); }
    if(ph===4){ g+=`<line x1="90" y1="270" x2="740" y2="270" stroke="var(--line)"/><line x1="415" y1="80" x2="415" y2="275" stroke="var(--line)" stroke-dasharray="4 4"/>`;
      for(let i=0;i<220;i++){ const x=415+R.gauss(rnd)*55; const y=270-Math.abs(R.gauss(rnd))*18-6; g+=`<circle cx="${x}" cy="${y}" r="2.6" fill="var(--mute)" opacity=".55"/>`; }
      for(let i=0;i<16;i++){ const x=415-120-rnd()*130; const y=270-70-rnd()*110; g+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--T)"/>`; }
      for(let i=0;i<7;i++){ const x=415+110+rnd()*120; const y=270-60-rnd()*90; g+=`<circle cx="${x}" cy="${y}" r="4" fill="var(--A)"/>`; }
      g+=`<text x="200" y="300" font-size="12.5" fill="var(--T)">depleted — required genes</text><text x="620" y="300" font-size="12.5" fill="var(--A)">enriched — resistance</text><text x="70" y="180" font-size="12" fill="var(--mute)" transform="rotate(-90 70 180)">significance</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- controls ---- */
function ctrltypes(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Non-targeting controls','Guides with no genomic target. They set the null distribution for log fold change — but they do not cut, so they miss the fitness cost of double-strand breaks themselves.'],
   ['Safe-harbour / intergenic controls','Guides that cut at sites with no known function. These include the cutting cost, so they are the better null for CRISPR-Cas9 knockout screens.'],
   ['Essential gene positive controls','Ribosomal and proteasome genes must drop out. If they do not, the screen failed — this is the first thing to check, before any hit list.'],
   ['Non-expressed gene controls','Genes not expressed in this cell line should show no phenotype. Useful for estimating the false-positive rate in the actual screen context.']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const rnd=R.rng(13+cur*9); const mu=[0,-0.25,-2.6,-0.05][cur], sd=[0.35,0.4,0.5,0.35][cur];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${K[cur][0]}</text>`;
    const X=v=>400+v*110;
    g+=`<line x1="60" y1="200" x2="760" y2="200" stroke="var(--line)"/>`;
    [-4,-3,-2,-1,0,1,2].forEach(v=>g+=`<line x1="${X(v)}" y1="196" x2="${X(v)}" y2="204" stroke="var(--line)"/><text x="${X(v)}" y="222" text-anchor="middle" font-size="11" fill="var(--mute)">${v}</text>`);
    g+=`<text x="410" y="248" text-anchor="middle" font-size="12.5" fill="var(--mute)">log₂ fold change (endpoint / day 0)</text>`;
    for(let i=0;i<150;i++){ const v=mu+R.gauss(rnd)*sd; g+=`<circle cx="${X(v)}" cy="${190-Math.abs(R.gauss(rnd))*45}" r="3" fill="${cur===2?'var(--T)':cur===0?'var(--mute)':'var(--C)'}" opacity=".6"/>`; }
    g+=`<line x1="${X(0)}" y1="70" x2="${X(0)}" y2="200" stroke="var(--ink)" stroke-dasharray="4 4"/>`;
    g+=`<text x="${X(mu)}" y="64" text-anchor="middle" font-size="12.5" fill="var(--A)">median ${mu.toFixed(2)}</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${K[cur][0]}.</b> ${K[cur][1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: screen power ---- */
function screenLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>sgRNAs per gene <output></output></span><input type="range" id="sg" min="2" max="12" value="4"></label>
   <label><span>Cells per sgRNA (library coverage) <output></output></span><input type="range" id="sc" min="25" max="2000" step="25" value="500"></label>
   <label><span>True effect size (log₂ FC of hits) <output></output></span><input type="range" id="se" min="-4" max="-0.2" step="0.1" value="-0.8"></label>
   <label><span>Guide efficiency spread <output></output></span><input type="range" id="sv" min="0" max="1" step="0.05" value="0.5"></label>
   <label><span>Sequencing depth (reads per sgRNA) <output></output></span><input type="range" id="sd" min="50" max="2000" step="50" value="400"></label>
   <label><span>Replicates <output></output></span><input type="range" id="sr" min="1" max="4" value="2"></label>
   <button id="sb">Resample</button>
   <p class="note">2,000 genes, 100 of them true hits, plus 500 control guides. Gene scores are the mean of guide log fold changes, standardised against the controls, then BH-corrected.</p></div>
   <div><div class="fig" style="min-height:270px"><svg id="sp"></svg></div><div class="stats" id="sst"></div><div class="verdict" id="svv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const NG=2000, NHIT=100, NCTL=500;
  const normQ=p=>{ /* inverse normal CDF, Acklam */ const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00],
      b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01],
      c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00],
      d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
    const pl=0.02425; let q,r;
    if(p<pl){ q=Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    if(p<=1-pl){ q=p-0.5; r=q*q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
    q=Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); };
  const pnorm=z=>{ const t=1/(1+0.2316419*Math.abs(z)); const d=0.3989423*Math.exp(-z*z/2);
    let p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return z>0?1-p:p; };
  let seed=17;
  const paint=()=>{ const ng=+R.$('#sg',el).value, cov=+R.$('#sc',el).value, eff=+R.$('#se',el).value, spread=+R.$('#sv',el).value, depth=+R.$('#sd',el).value, nrep=+R.$('#sr',el).value;
    const rnd=R.rng(seed*41);
    /* noise sources: cell-level sampling (bottleneck), sequencing sampling, guide efficiency */
    /* log2-ratio sampling variance ~ 2.08/n; cells drift over several passages (k), plus a
       floor for guide-specific and PCR variation that no amount of depth removes */
    const varCell=2.08*4/cov, varSeq=2.08/depth, varFloor=0.18*0.18;
    const sdGuide=Math.sqrt(varCell+varSeq+varFloor);            // per-guide, per-replicate on log2 scale
    const geneScore=(isHit)=>{ let sum=0;
      for(let r=0;r<nrep;r++){ let s=0;
        for(let g=0;g<ng;g++){ const effi=isHit?eff*Math.max(0,1-Math.abs(R.gauss(rnd))*spread):0; s+=effi+R.gauss(rnd)*sdGuide; }
        sum+=s/ng; }
      return sum/nrep; };
    const ctlScores=[]; const nCtlGenes=Math.max(20,Math.floor(NCTL/ng));
    for(let i=0;i<nCtlGenes;i++) ctlScores.push(geneScore(false));
    const m=ctlScores.reduce((a,b)=>a+b,0)/ctlScores.length;
    const sdc=Math.sqrt(ctlScores.reduce((a,b)=>a+(b-m)*(b-m),0)/Math.max(1,ctlScores.length-1))||1e-6;
    const genes=[];
    for(let i=0;i<NG;i++){ const isHit=i<NHIT; const sc=geneScore(isHit); const z=(sc-m)/sdc; genes.push({sc,z,p:pnorm(z),isHit}); }
    const ps=genes.map(g=>g.p); const q=R.bh(ps);
    genes.forEach((g,i)=>g.q=q[i]);
    const called=genes.filter(g=>g.q<0.1&&g.sc<0);
    const tp=called.filter(g=>g.isHit).length, fp=called.length-tp;
    const sens=tp/NHIT, prec=called.length?tp/called.length:0;
    const svg=R.$('#sp',el), W=svg.parentNode.clientWidth||520, H=270;
    const xs=genes.map(g=>g.sc); let lo=Math.min(-0.1,...xs), hi=Math.max(0.1,...xs);
    const pad=(hi-lo)*0.07; lo-=pad; hi+=pad;
    const X=v=>60+(v-lo)/(hi-lo)*(W-80);
    const CAP=20; const rawMax=Math.max(...genes.map(g=>-Math.log10(Math.max(g.p,1e-300))),2);
    const maxL=Math.min(CAP,Math.max(rawMax,2)); const clipped=rawMax>CAP;
    const Y=v=>220-Math.min(v,maxL)/maxL*180;
    let g2=`<text x="16" y="14" font-size="12" fill="var(--mute)">−log₁₀ p vs gene log₂ FC · red = true hits · grey = non-hits</text>`;
    genes.forEach(g=>{ g2+=`<circle cx="${X(g.sc).toFixed(1)}" cy="${Y(-Math.log10(Math.max(g.p,1e-30))).toFixed(1)}" r="${g.isHit?2.8:2}" fill="${g.isHit?'var(--T)':'var(--mute)'}" opacity="${g.isHit?0.85:0.4}"/>`; });
    const thr=called.length?Math.max(...called.map(g=>g.p)):null;
    if(thr) g2+=`<line x1="60" y1="${Y(-Math.log10(thr))}" x2="${W-20}" y2="${Y(-Math.log10(thr))}" stroke="var(--A)" stroke-dasharray="5 4"/><text x="${W-24}" y="${Y(-Math.log10(thr))-6}" text-anchor="end" font-size="11.5" fill="var(--A)">FDR 10%</text>`;
    g2+=`<line x1="60" y1="220" x2="${W-20}" y2="220" stroke="var(--line)"/><line x1="${X(0)}" y1="30" x2="${X(0)}" y2="224" stroke="var(--line)" stroke-dasharray="3 3"/>`;
    g2+=`<text x="${X(0)}" y="240" text-anchor="middle" font-size="11" fill="var(--mute)">0</text><text x="60" y="240" font-size="11" fill="var(--mute)">${lo.toFixed(1)}</text><text x="${W-20}" y="240" text-anchor="end" font-size="11" fill="var(--mute)">${hi.toFixed(1)}</text>`;
    g2+=`<text x="${W/2}" y="262" text-anchor="middle" font-size="12" fill="var(--mute)">gene-level log₂ fold change</text>`;
    if(clipped) g2+=`<line x1="60" y1="40" x2="${W-20}" y2="40" stroke="var(--line)" stroke-dasharray="2 4"/><text x="64" y="34" font-size="11" fill="var(--mute)">p below the display limit (−log₁₀ p &gt; ${CAP}) plotted on this line</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g2;
    const sdGene=sdGuide/Math.sqrt(ng*nrep);
    const mde=3.09*sdGene;   /* ~80% power at the p threshold BH gives with ~5% true hits */
    R.$('#sst',el).innerHTML=`<div class="stat"><b>${called.length}</b><span>genes called at FDR 10%</span></div><div class="stat"><b>${(sens*100).toFixed(0)}%</b><span>sensitivity (of 100 true)</span></div><div class="stat"><b>${(prec*100).toFixed(0)}%</b><span>precision</span></div><div class="stat"><b>−${mde.toFixed(2)}</b><span>smallest reliably detectable log₂ FC</span></div>`;
    let v='';
    if(cov<150) v+=`<b>The bottleneck dominates.</b> At ${cov} cells per sgRNA, random loss of cells during passaging mimics a phenotype: per-guide noise is ${sdGuide.toFixed(2)} log₂ units, so the null widens and only effects stronger than about ${mde.toFixed(2)} survive. Strong dependencies still come through — it is the moderate effects, which are most of the interesting biology, that disappear. Coverage, not sequencing depth, is the binding constraint in nearly every failed screen; aim for 300–1000 cells per guide at every step. `;
    if(depth<150) v+='<b>Shallow sequencing</b> adds counting noise on top; a few hundred reads per guide is cheap insurance. ';
    if(ng<4) v+='<b>Few guides per gene.</b> With 2–3 guides a single inefficient or off-target guide can sink or fake a gene; modern libraries use 4–10, and newer designs achieve good power with fewer but better-chosen guides. ';
    if(spread>0.7) v+='<b>Highly variable guide efficiency</b> means many guides carry little of the true effect, diluting the gene-level score — this is why guide-level models (MAGeCK RRA/MLE, CRISPhieRmix) outperform simple averaging. ';
    if(nrep===1) v+='<b>One replicate</b> gives no estimate of screen reproducibility; two or three let you check guide-level correlation, which is the main QC metric. ';
    if(Math.abs(eff)<mde) v+=`<b>The true effect (${eff.toFixed(1)}) is below this design's detection floor (−${mde.toFixed(2)}).</b> No analysis method recovers what the experiment did not resolve; `;
    if(Math.abs(eff)<0.6) v+='<b>Small true effects</b> are the hardest case; consider a longer screen, a stronger selection, or a reporter-based FACS screen rather than a growth read-out. ';
    if(!v) v=`Well-powered: ${(sens*100).toFixed(0)}% of true hits recovered at ${(prec*100).toFixed(0)}% precision. Remember this simulation has no copy-number confounding, no off-target effects and no guide-sequence bias — all of which are real and all of which need explicit correction (CRISPRcleanR, chromosome-arm adjustment).`;
    R.$('#svv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,140);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#sb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#sp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'crispr', title:'CRISPR screen analysis', short:'CRISPR screens', track:'Translational & screens', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'screenHero',
 tagline:'From sgRNA counts to gene-level hits: library design and coverage, MAGeCK and friends, essential-gene QC, copy-number and off-target confounding, and the single-cell, base-editor and CRISPRi/a variants.',
 overview:`<p>A pooled CRISPR screen turns a genetic question into a counting problem. Cells receive one guide each, a selective pressure is applied, and the sgRNA cassette is amplified and sequenced before and after. Guides targeting genes required for survival become rarer; guides targeting genes whose loss confers resistance become commoner. The analysis is then a differential-abundance problem over guides, aggregated to genes.</p>
 <p>What makes screens fail is almost never the statistics. It is coverage — too few cells per guide, so random loss during passaging looks like biology — followed by copy-number confounding, guide efficiency variation and inadequate controls. This module spends most of its effort there.</p>`,
 objectives:['Design a screen with adequate library coverage and controls','Process raw FASTQ to a guide count matrix','Run MAGeCK RRA/MLE and interpret gene-level statistics','Use essential-gene controls to decide whether a screen worked','Correct copy-number and guide-efficiency confounding','Choose between knockout, CRISPRi/a, base-editor and single-cell designs'],
 concepts:[
  {title:'Design: coverage is everything',html:`<ul><li><b>Library coverage</b>: cells per sgRNA, maintained at <i>every</i> step — transduction, selection and each passage. 300–1000× is standard for genome-wide screens; dropping below ~100× makes the bottleneck noise comparable to real effects. The lab makes this concrete.</li>
  <li><b>MOI</b> around 0.3 so most transduced cells carry one integration.</li>
  <li><b>Guides per gene</b>: 4–10 in classic libraries (GeCKOv2, Brunello, TKOv3, Bassik); newer optimised designs reach similar power with fewer, better guides.</li>
  <li><b>Duration</b>: long enough for depletion to accumulate (typically 10–21 days, or defined doublings). Report doublings, not just days.</li>
  <li><b>Replicates</b>: biological replicates from separate transductions, not just separate PCRs. Technical PCR replicates measure the wrong thing.</li>
  <li><b>Sequencing depth</b>: a few hundred reads per guide is enough; depth is cheap and rarely the limiting factor.</li></ul>`},
  {title:'Controls and screen QC',anim:'ctrltypes',caption:'Four control classes, four different jobs. Positive controls decide whether a screen worked at all.',html:`<p>Before looking at any hit list, check:</p>
  <ul><li><b>Essential genes dropped out.</b> Ribosomal, proteasome and spliceosome genes should be strongly depleted. Summarise with an AUC or <b>NNMD</b> (null-normalised mean difference) between known essentials and non-essentials. If essentials do not drop, nothing else in the data is interpretable.</li>
  <li><b>Guide-level replicate correlation</b> (Pearson on log counts), and <b>Gini coefficient</b>/distribution evenness of counts — a skewed day-0 library means a bottleneck or a bad PCR.</li>
  <li><b>Fraction of guides detected</b> at day 0; missing guides cannot report anything.</li>
  <li><b>Controls</b>: non-targeting guides set a null without cutting; <b>safe-harbour/intergenic cutting controls</b> are the better null for Cas9 because they include the fitness cost of a double-strand break; non-expressed genes estimate the in-context false-positive rate.</li></ul>
  <div class="key">Report screen QC metrics alongside hits. A hit list from a screen with poor essential-gene separation is noise with gene names attached.</div>`},
  {title:'Counting guides',html:`<p>Reads contain adapter and vector sequence around a 19–20 nt guide. Counting is simple but unforgiving of trimming errors:</p>
  <ul><li>Trim to the guide region by a constant anchor sequence, then match exactly or with at most one mismatch against the library file.</li>
  <li>Report unmapped fraction — a sudden rise usually means a primer or trimming problem, not biology.</li>
  <li>Normalise by total counts or by median ratio; normalising to the non-targeting controls is an option when a large fraction of the library is expected to change (e.g. strong selections).</li>
  <li>Watch for <b>recombination</b> in dual-guide libraries and for <b>PCR jackpotting</b> when input DNA is low: genomic DNA input should represent the required cell coverage, not the minimum the PCR will tolerate.</li></ul>`},
  {title:'Gene-level statistics',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Model</th><th>When to use</th></tr></thead><tbody>
  <tr><td>MAGeCK RRA</td><td>Negative binomial per guide, robust rank aggregation to genes</td><td>Default two-condition comparison; robust to a minority of bad guides</td></tr>
  <tr><td>MAGeCK MLE</td><td>Design-matrix model giving gene "beta" scores</td><td>Multiple conditions, timepoints, interactions</td></tr>
  <tr><td>BAGEL / BAGEL2</td><td>Bayes factor of essentiality against reference gene sets</td><td>Essentiality screens; well-calibrated with good references</td></tr>
  <tr><td>CRISPhieRmix, JACKS, ScreenPro</td><td>Mixture or guide-efficacy models</td><td>Explicitly model variable guide efficiency</td></tr>
  <tr><td>drugZ / Chronos / CERES</td><td>Chemogenomic interaction; copy-number-aware essentiality</td><td>Drug-modifier screens; large panels like DepMap</td></tr>
  <tr><td>limma/DESeq2 on guides</td><td>Generic differential abundance + camera/roast at gene level</td><td>Custom designs; convenient when a lab already uses these</td></tr></tbody></table></div>
  <p>Whatever the tool: report effect size (gene log fold change) alongside FDR, inspect guide-level consistency for every hit you intend to believe, and never present a gene with one strongly depleted guide and three flat ones as a hit.</p>`},
  {title:'Confounders that matter',html:`<ul><li><b>Copy number</b>: Cas9 cutting at an amplified locus is more toxic simply because there are more cuts, so amplified regions look falsely essential. Correct with <b>CRISPRcleanR</b> (segment-level unsupervised correction), Chronos/CERES-style models, or by including copy number as a covariate. This is the single most important systematic effect in cancer-cell-line screens.</li>
  <li><b>Off-target activity</b> and multi-target guides: filter guides with perfect matches elsewhere; be sceptical of hits driven by one guide.</li>
  <li><b>Guide sequence effects</b>: GC content, position within the gene, and nucleotide preferences all shift efficiency. Position-aware libraries and efficacy models help.</li>
  <li><b>In-frame repair</b>: not every edit is a knockout; indels that preserve frame leave functional protein, which dampens effects and varies by guide.</li>
  <li><b>Cas9 toxicity and immunogenicity</b> in some cell types; p53 status affects editing outcomes and clonal selection.</li>
  <li><b>Clonal drift</b> in long screens, particularly at low coverage — a dropout can be one clone's bad luck.</li></ul>`},
  {title:'Beyond pooled knockout',html:`<ul><li><b>CRISPRi / CRISPRa</b> (dCas9-KRAB / activators): knockdown or overexpression rather than cutting, no copy-number cutting artefact, able to interrogate essential genes partially and non-coding elements. Guides target the TSS window, so library design differs.</li>
  <li><b>Base-editor and prime-editor screens</b>: install specific variants at scale, enabling saturation variant-function mapping. Analysis must model editing efficiency and bystander edits, and the read-out is variant-level rather than gene-level.</li>
  <li><b>Tiling screens</b> across enhancers or protein domains; analysis uses sliding windows along coordinates rather than gene aggregation.</li>
  <li><b>FACS / reporter screens</b>: sort on a marker instead of growth; the comparison is sorted bins, and the statistics are the same but the biology is far broader than fitness.</li>
  <li><b>Single-cell CRISPR screens</b> (Perturb-seq, CROP-seq, ECCITE-seq): read out the whole transcriptome per perturbed cell. Analysis needs guide assignment per cell (with multiplet and ambient-guide handling), then differential expression per perturbation and grouping of perturbations by their expression signature — see the single-cell module for the underlying methods.</li>
  <li><b>In vivo and combinatorial screens</b>: dual-guide libraries for genetic interactions (GEMINI, Horlbeck-style analysis) and in vivo screens where the bottleneck is severe and coverage per animal must be computed explicitly.</li></ul>`}
 ],
 workflow:{title:'Pooled screen, counts to hits',steps:[
  {phase:'wet',name:'Design library & coverage',tools:'Brunello, TKOv3, custom',in:'Question',out:'Plan',what:'Guides per gene, control classes, cells per guide at every passage, duration in doublings.',qc:'Compute required cell numbers before starting.'},
  {phase:'wet',name:'Transduce, select, culture',tools:'lentivirus at MOI ~0.3',in:'Cells + library',out:'Screen samples',what:'Take a day-0 reference after selection; maintain coverage at each passage.',qc:'Fraction transduced; cell counts per passage.'},
  {phase:'wet',name:'Amplify the cassette',tools:'two-step PCR with staggered primers',in:'gDNA',out:'Libraries',what:'Input gDNA must represent the cell coverage; avoid over-cycling.'},
  {phase:'pre',name:'Count guides',tools:'MAGeCK count, pycashier, custom',in:'FASTQ',out:'Count matrix',what:'Trim to the guide, match the library, report unmapped fraction.',cmd:'mageck count -l library.csv -n screen --sample-label "d0_1,d0_2,end_1,end_2" \\\n  --fastq d0_1.fq.gz d0_2.fq.gz end_1.fq.gz end_2.fq.gz --trim-5 AUTO --norm-method median'},
  {phase:'qc',name:'Screen QC',tools:'essential AUC/NNMD, Gini, correlation',in:'Count matrix',out:'QC verdict',what:'Do known essentials drop out? Are replicates correlated? Is the day-0 distribution even?',qc:'Stop here if essentials do not separate.'},
  {phase:'core',name:'Correct copy number',tools:'CRISPRcleanR',in:'Count matrix',out:'Corrected counts/LFC',what:'Remove segment-level bias from amplified and deleted regions.',cmd:'Rscript -e \'library(CRISPRcleanR); data(KY_Library_v1.0); ccr <- ccr.NormfoldChanges("counts.tsv", libraryAnnotation=KY_Library_v1.0, min_reads=30, outdir="ccr"); gw <- ccr.GWclean(ccr$corrected_logFCs, label="screen")\''},
  {phase:'core',name:'Gene-level test',tools:'MAGeCK RRA/MLE, BAGEL2, drugZ',in:'Corrected counts',out:'Gene scores',what:'Choose by design: two-condition, multi-condition, essentiality or drug-modifier.',cmd:'mageck test -k screen.count.txt -t end_1,end_2 -c d0_1,d0_2 -n screen_rra --norm-method control --control-sgrna nontargeting.txt\n\nmageck mle -k screen.count.txt -d design_matrix.txt -n screen_mle --threads 8'},
  {phase:'qc',name:'Inspect hits',tools:'guide-level plots',in:'Gene scores',out:'Curated hits',what:'Require consistent direction across guides and replicates; drop single-guide-driven calls.'},
  {phase:'down',name:'Interpret',tools:'enrichment, DepMap, STRING',in:'Curated hits',out:'Biology',what:'Pathway enrichment, comparison with DepMap dependencies, complex membership.'},
  {phase:'down',name:'Validate',tools:'individual guides, rescue, orthogonal modality',in:'Curated hits',out:'Validated hits',what:'At least two independent guides, ideally cDNA rescue or an inhibitor, in an arrayed format.'},
  {phase:'out',name:'Report & deposit',tools:'counts + metadata',in:'Validated hits',out:'Paper/report',what:'Deposit raw counts, library file and QC metrics; screens are only reusable if counts are shared.'}]},
 codeIntro:'MAGeCK end to end, copy-number correction, QC that decides whether the screen worked, and guide assignment for a single-cell screen.',
 code:[
  {title:'Count, QC, test',lang:'bash',code:'set -euo pipefail\n\nmageck count -l brunello.csv -n screen \\\n  --sample-label "d0_r1,d0_r2,end_r1,end_r2" \\\n  --fastq d0_r1.fq.gz d0_r2.fq.gz end_r1.fq.gz end_r2.fq.gz \\\n  --trim-5 AUTO --norm-method median --pdf-report\n\n# the QC numbers that matter are in screen.countsummary.txt:\n# Zerocounts (guides never seen), GiniIndex (evenness), Percentage (mapped)\ncolumn -t screen.countsummary.txt\n\nmageck test -k screen.count.txt -t end_r1,end_r2 -c d0_r1,d0_r2 \\\n  -n screen_rra --norm-method control --control-sgrna nontargeting_guides.txt\n\nhead -5 screen_rra.gene_summary.txt'},
  {title:'Did the screen work? Essential-gene separation',lang:'r',code:'library(dplyr); library(readr)\n\nlfc <- read_tsv("screen_rra.sgrna_summary.txt") |>\n  group_by(Gene) |> summarise(lfc = mean(LFC), n = n())\n\ness <- read_lines("hart_essentials.txt")       # reference essential genes\nnon <- read_lines("hart_nonessentials.txt")\n\ne <- lfc$lfc[lfc$Gene %in% ess]; o <- lfc$lfc[lfc$Gene %in% non]\n\n# NNMD: separation in units of the non-essential spread (more negative is better)\nnnmd <- (mean(e) - mean(o)) / sd(o)\nauc  <- mean(outer(e, o, "<"))                 # P(essential ranks lower)\n\ncat(sprintf("NNMD %.2f  AUC %.3f  (aim for NNMD < -1.5, AUC > 0.9)\\n", nnmd, auc))\nif (nnmd > -1) stop("essential genes did not deplete - do not interpret hits")',note:'Run this before you read the hit list, not after. It is the difference between a result and a list of genes.'},
  {title:'Copy-number correction',lang:'r',code:'library(CRISPRcleanR)\ndata(KY_Library_v1.0)\n\nnorm <- ccr.NormfoldChanges("screen.count.txt", libraryAnnotation = KY_Library_v1.0,\n                            min_reads = 30, EXPname = "screen", outdir = "ccr")\n\ngw  <- ccr.GWclean(norm$corrected_logFCs, display = FALSE, label = "screen")\ncorr <- ccr.correctCounts("screen", norm$norm_counts, gw,\n                          KY_Library_v1.0, minTargetedGenes = 3, OutDir = "ccr")\n# then re-run MAGeCK on the corrected counts',note:'Without this, amplified regions in cancer lines appear essential and will dominate your hit list.'},
  {title:'Single-cell screen: assign guides to cells',lang:'python',code:'import scanpy as sc, numpy as np, pandas as pd\n\nadata = sc.read_10x_h5("filtered_feature_bc_matrix.h5", gex_only=False)\nadata.var_names_make_unique()\ngrna = adata[:, adata.var.feature_types == "CRISPR Guide Capture"].copy()\n\ncounts = pd.DataFrame(np.asarray(grna.X.todense()), index=grna.obs_names, columns=grna.var_names)\n\n# a cell is assigned when one guide dominates: enough UMIs and a clear margin\ntop2 = np.sort(counts.values, axis=1)[:, -2:]\nassign = pd.DataFrame({\n    "guide": counts.columns[counts.values.argmax(1)],\n    "umi":   top2[:, 1],\n    "ratio": top2[:, 1] / np.maximum(top2[:, 0], 1),\n}, index=counts.index)\n\nsingle = assign.query("umi >= 5 and ratio >= 5")\nprint(f"{len(single)}/{len(assign)} cells confidently assigned ({len(single)/len(assign):.0%})")\nprint(single.guide.value_counts().describe())   # check representation per guide'},
  {title:'Differential expression per perturbation',lang:'python',code:'import scanpy as sc\n\ngex = adata[:, adata.var.feature_types == "Gene Expression"].copy()\ngex = gex[single.index].copy()\ngex.obs["guide"] = single.guide.values\ngex.obs["target"] = gex.obs.guide.str.replace(r"-\\d+$", "", regex=True)\n\nsc.pp.normalize_total(gex, target_sum=1e4); sc.pp.log1p(gex)\n\n# compare each target against the non-targeting cells, not against all other cells\nnt = "non-targeting"\nres = {}\nfor t in gex.obs.target.unique():\n    if t == nt or (gex.obs.target == t).sum() < 30:\n        continue\n    sub = gex[gex.obs.target.isin([t, nt])].copy()\n    sc.tl.rank_genes_groups(sub, "target", groups=[t], reference=nt, method="wilcoxon")\n    res[t] = sc.get.rank_genes_groups_df(sub, group=t)\n\n# sanity check: did knocking down the target reduce its own transcript?\nfor t, df in list(res.items())[:5]:\n    row = df[df.names == t]\n    print(t, "self-knockdown logFC:", None if row.empty else round(float(row.logfoldchanges.iloc[0]), 2))',note:'On-target knockdown of the targeted transcript is the per-perturbation equivalent of essential-gene QC (and applies to CRISPRi; a Cas9 knockout may not reduce mRNA at all).'}],
 sim:'screenLab', simTitle:'Lab: screen power', simIntro:'Run a 2,000-gene screen with 100 true hits. Start by lowering cells per sgRNA to 50 while leaving sequencing depth high — the hits vanish into bottleneck noise, and no amount of extra sequencing brings them back.',
 sims:{screenLab}, anims:{screenHero,ctrltypes},
 pitfalls:[
  {t:'Insufficient coverage',d:'Below ~100 cells per guide, clonal drift mimics phenotype. This is the most common cause of a failed screen.'},
  {t:'Interpreting hits before QC',d:'If reference essentials do not deplete, the hit list means nothing.'},
  {t:'Ignoring copy number',d:'Amplified loci look essential because there are more cut sites.'},
  {t:'Single-guide hits',d:'Require consistent direction across guides and replicates.'},
  {t:'Technical replicates posing as biological',d:'Separate PCRs do not capture transduction and culture variability.'},
  {t:'Non-targeting as the only control',d:'They do not cut; include cutting controls at safe-harbour or intergenic sites.'},
  {t:'Low gDNA input to PCR',d:'Input must represent the cell coverage, or the bottleneck moves into the library prep.'},
  {t:'Assuming every edit is a knockout',d:'In-frame repair leaves functional protein and dilutes effects.'}],
 practice:{intro:'A screen measures guide abundance. Everything else — gene effect, hit, pathway — is inference built on coverage, library quality and the right statistical model.',dos:['<b>Maintain coverage</b> — at least ~300–500 cells per guide at every step, including after selection; this, not sequencing depth, sets your sensitivity.','<b>Sequence the library to check its distribution</b> (skew ratio, undetected guides) before screening.','<b>Use multiple guides per gene</b> (4–10) and aggregate at gene level with a proper model (MAGeCK MLE/RRA, BAGEL, CRISPhieRmix).','<b>Include non-targeting and safe-harbour controls</b>, and gene-level positive controls (essential genes) to confirm the screen worked.','<b>Keep the plasmid/early timepoint</b> as the reference, and report the day-0 comparison.','<b>Run replicate infections</b>, not just replicate sequencing.','<b>Account for copy-number</b> in cancer-line CRISPR screens (CRISPRcleanR, CERES/Chronos).','<b>Validate hits individually</b> with independent guides and a rescue where possible.'],donts:['<b>Don\'t under-infect and then interpret dropout</b> — stochastic loss looks exactly like a hit.','<b>Don\'t use a single guide\'s effect as a gene effect.</b>','<b>Don\'t ignore multiplicity of infection</b>; high MOI creates multi-perturbation cells.','<b>Don\'t compare treated to plasmid</b> when you mean treated versus untreated at the same timepoint.','<b>Don\'t skip the essential-gene check</b> and then be surprised that nothing is significant.','<b>Don\'t attribute CRISPRi results to the gene</b> without checking for neighbouring-gene effects, nor CRISPRa results without checking isoform specificity.','<b>Don\'t interpret a dropout screen in a slowly dividing model</b> without enough doublings.'],recovery:[{s:'Essential genes not depleted',c:'The screen did not work — insufficient doublings, poor Cas9 activity, or coverage loss.',f:'Check Cas9 editing efficiency directly; extend the time course; verify coverage at harvest.'},{s:'Very high guide-level variance between replicates',c:'Bottlenecking.',f:'Compute cells per guide at the tightest point; raise coverage. No statistical method recovers lost diversity.'},{s:'Hits enriched in amplified genomic regions',c:'Copy-number effect on cutting burden.',f:'Apply copy-number correction before calling hits.'},{s:'Library skew ratio high and many guides undetected',c:'Poor library amplification.',f:'Re-amplify or re-obtain the library; a skewed library limits the whole screen.'},{s:'Non-targeting controls behave differently from safe-harbour controls',c:'Cutting burden itself has an effect.',f:'Use safe-harbour (cutting) controls as the primary reference for Cas9 nuclease screens.'}],rules:'<b>Cells per guide at the narrowest point decides your sensitivity.</b> Check it, report it, and read the essential-gene control before anything else.'},
 quiz:[
  {q:'A genome-wide screen shows poor depletion of ribosomal genes. What should you do?',o:['Report the hits with a caveat','Treat the screen as failed and investigate coverage, editing and timing','Lower the FDR threshold','Use more guides in the analysis'],a:1,why:'Positive-control separation is the gate for interpretability.'},
  {q:'Why do amplified genomic regions appear falsely essential in Cas9 screens?',o:['More mRNA','More cut sites per cell increase DNA-damage toxicity','Better guide efficiency','Sequencing bias'],a:1,why:'Hence CRISPRcleanR or copy-number-aware models.'},
  {q:'What is library coverage in a pooled screen?',o:['Reads per guide','Cells per sgRNA maintained at every step','Guides per gene','Genome coverage'],a:1,why:'And it must be maintained at transduction and each passage, not just at the start.'},
  {q:'Which control best accounts for the fitness cost of Cas9 cutting itself?',o:['Non-targeting guides','Guides cutting at safe-harbour or intergenic sites','Non-expressed gene guides','Essential gene guides'],a:1,why:'Non-targeting guides never cut, so they underestimate the baseline.'},
  {q:'A gene has one guide at log₂FC −3 and three guides near zero. Reasonable conclusion?',o:['Strong hit','Likely an off-target or outlier guide; not supported','Gene is essential','Copy-number artefact proven'],a:1,why:'Guide-level consistency is required.'},
  {q:'In a Perturb-seq analysis, each perturbation should be compared against:',o:['All other cells','The non-targeting control cells','The highest-expressing cells','The day-0 sample'],a:1,why:'Comparing to all other cells mixes in every other perturbation\'s effect.'},
  {q:'Why are CRISPRi screens useful for non-coding elements?',o:['They cut more precisely','They repress transcription from a targeted window without relying on a coding sequence to disrupt','They are cheaper','They need no controls'],a:1,why:'Knockout logic needs a coding sequence; repression works on regulatory regions.'}],
 resources:[
  {t:'MAGeCK / MAGeCK-VISPR',u:'https://sourceforge.net/p/mageck/wiki/Home/',d:'counting, RRA and MLE analysis'},
  {t:'CRISPRcleanR',u:'https://github.com/francescojm/CRISPRcleanR',d:'copy-number bias correction'},
  {t:'BAGEL2',u:'https://github.com/hart-lab/bagel',d:'Bayesian essentiality analysis'},
  {t:'DepMap',u:'https://depmap.org/portal/',d:'genome-wide dependency data across cell lines'},
  {t:'Addgene pooled libraries',u:'https://www.addgene.org/collections/crispr-libraries/',d:'library plasmids and reference files'},
  {t:'nf-core/crisprseq',u:'https://nf-co.re/crisprseq',d:'pipeline for screen and targeted editing analysis'},
  {t:'Perturb-seq / scPerturb',u:'http://projects.sanderlab.org/scperturb/',d:'single-cell perturbation datasets and analysis'}]
});
})();
