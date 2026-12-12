/* Module: Biodiversity, eDNA & climate resilience */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: water to species list ---- */
function ednaHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Organisms shed DNA into water, soil and air','Filter, extract, amplify a marker, sequence','Match sequences to a reference library','What you get is a detection list, not a census'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(23);
    if(ph===0){ g+=`<rect x="70" y="150" width="660" height="150" rx="10" fill="var(--C)" opacity=".16"/>`;
      let wave='M70,150 '; for(let i=0;i<=66;i++) wave+=`L${70+i*10},${150+Math.sin(i*0.4+t/600)*6} `;
      g+=`<path d="${wave}" stroke="var(--C)" stroke-width="2.5" fill="none"/>`;
      [[180,220,22],[420,250,30],[600,200,18]].forEach(([x,y,s])=>{
        g+=`<path d="M${x},${y} q${s},-${s*0.7} ${s*2},0 q-${s},${s*0.7} -${s*2},0 Z" fill="var(--T)" opacity=".7"/>`;
        for(let k=0;k<7;k++) g+=`<circle cx="${x+s*2+rnd()*90}" cy="${y-30+rnd()*60}" r="2.4" fill="var(--A)" opacity="${0.8-k*0.08}"/>`; });
      g+=`<text x="70" y="332" font-size="12.5" fill="var(--mute)">shed cells, mucus, faeces and free DNA — present for hours to weeks depending on temperature, UV and microbes</text>`; }
    if(ph===1){ const S=['collect & filter','extract','PCR a marker','sequence'];
      S.forEach((s,i)=>{ const x=90+i*180; g+=`<rect x="${x}" y="140" width="140" height="56" rx="10" fill="var(--panel2)" stroke="var(--line)"/><text x="${x+70}" y="174" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${s}</text>`;
        if(i<3) g+=`<path d="M${x+140},168 L${x+176},168" stroke="var(--line)" stroke-width="2"/>`; });
      g+=`<text x="90" y="246" font-size="12.5" fill="var(--T)">every step adds bias: filter pore size, inhibitors, primer mismatch, amplification efficiency</text>`;
      g+=`<text x="90" y="272" font-size="12.5" fill="var(--mute)">and every step can add contamination, which is why blanks travel with the samples</text>`; }
    if(ph===2){ const rows=[['ASV_001','Salmo trutta','99.6%','var(--A)'],['ASV_002','Perca fluviatilis','100%','var(--A)'],['ASV_003','Cyprinidae sp.','94.1%','var(--G)'],['ASV_004','no match above 90%','—','var(--T)']];
      rows.forEach(([a,b,c,col],i)=>{ const y=96+i*48; g+=`<text x="110" y="${y+18}" font-family="${FM}" font-size="13" fill="var(--ink)">${a}</text><text x="250" y="${y+18}" font-size="13.5" fill="${col}">${b}</text><text x="560" y="${y+18}" font-size="12.5" fill="var(--mute)">${c}</text>`; });
      g+=`<text x="110" y="300" font-size="12.5" fill="var(--T)">the reference library is the limiting reagent: unsequenced species cannot be identified, only noticed</text>`; }
    if(ph===3){ const sp=[['detected & present',0.42,'var(--A)'],['present but missed',0.26,'var(--T)'],['detected from upstream/transport',0.12,'var(--G)'],['contamination / false positive',0.06,'var(--mute)'],['present, not in reference library',0.14,'var(--C)']];
      let y=86; sp.forEach(([n,f,c])=>{ g+=`<rect x="200" y="${y}" width="${f*900}" height="30" rx="6" fill="${c}"/><text x="${210+f*900}" y="${y+21}" font-size="12.5" fill="var(--ink)">${n}</text>`; y+=46; });
      g+=`<text x="200" y="332" font-size="12.5" fill="var(--mute)">an eDNA species list is a sample from this mixture — modelling detection probability is not optional</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- markers ---- */
function markers(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['COI (animals)','The standard barcode for metazoa, with the largest reference library (BOLD). Highly variable, which gives species-level resolution — and makes universal primers impossible, so amplification is uneven across taxa.','var(--A)'],
   ['12S / 16S rRNA (vertebrates)','Short, conserved-flanked fragments (MiFish and relatives) designed for degraded eDNA from water. Reliable amplification across fish and other vertebrates, lower taxonomic resolution than COI, and reference coverage is patchier.','var(--C)'],
   ['rbcL / matK / ITS2 (plants, fungi)','Plant barcoding needs several markers because no single locus resolves species. ITS is the fungal standard, curated in UNITE.','var(--G)'],
   ['18S rRNA (eukaryote-wide)','Broad coverage across eukaryotes for community surveys. Resolution is often only genus or family, and copy number varies enormously between taxa.','var(--T)'],
   ['Shotgun / capture','No primers, so no primer bias: sequence everything, or capture with probes. Removes amplification bias and gives whole-genome information, at much higher cost and with most reads coming from whatever dominates the sample.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(17+cur*7);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const taxa=['fish','amphibians','insects','molluscs','plants','fungi','protists'];
    const eff=[[0.9,0.7,0.95,0.8,0.2,0.3,0.25],[0.98,0.92,0.1,0.08,0.05,0.03,0.05],[0.05,0.04,0.05,0.05,0.95,0.9,0.2],[0.5,0.45,0.55,0.5,0.6,0.65,0.95],[0.75,0.75,0.75,0.75,0.75,0.75,0.75]][cur];
    taxa.forEach((tx,i)=>{ const y=76+i*30;
      g+=`<text x="210" y="${y+13}" text-anchor="end" font-size="12.5" fill="var(--ink)">${tx}</text>`;
      g+=`<rect x="222" y="${y}" width="420" height="16" rx="4" fill="var(--panel2)"/><rect x="222" y="${y}" width="${eff[i]*420}" height="16" rx="4" fill="${c}" opacity=".85"/>`;
      g+=`<text x="652" y="${y+13}" font-size="11.5" fill="var(--mute)">${Math.round(eff[i]*100)}%</text>`; });
    g+=`<text x="222" y="298" font-size="11.5" fill="var(--mute)">illustrative amplification/detection efficiency by group — the shape of this profile is the marker's bias</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: detection probability and occupancy ---- */
function occLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Sites surveyed <output></output></span><input type="range" id="os" min="10" max="200" step="5" value="60"></label>
   <label><span>True occupancy (ψ, % of sites) <output></output></span><input type="range" id="op" min="5" max="95" step="5" value="40"></label>
   <label><span>Water samples per site <output></output></span><input type="range" id="ok" min="1" max="12" value="3"></label>
   <label><span>PCR replicates per sample <output></output></span><input type="range" id="oq" min="1" max="12" value="3"></label>
   <label><span>Per-PCR detection probability <output></output></span><input type="range" id="od" min="2" max="95" step="1" value="35"></label>
   <label><span>Per-PCR false-positive rate (%) <output></output></span><input type="range" id="of" min="0" max="20" step="0.5" value="1"></label>
   <button id="ob">Resample</button>
   <p class="note">A standard hierarchical eDNA design. Naive occupancy counts any site with a positive; occupancy modelling estimates ψ while accounting for imperfect detection and false positives.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="op2"></svg></div><div class="stats" id="ost"></div><div class="verdict" id="ovv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='op'||i.id==='od'||i.id==='of'?'%':''); i.addEventListener('input',f); f();});
  let seed=8;
  const paint=()=>{ const S=+R.$('#os',el).value, psi=+R.$('#op',el).value/100, K=+R.$('#ok',el).value, Q=+R.$('#oq',el).value, p=+R.$('#od',el).value/100, fp=+R.$('#of',el).value/100;
    const rnd=R.rng(seed*47);
    const sites=[];
    for(let s=0;s<S;s++){ const occ=rnd()<psi; let pos=0; const reps=K*Q;
      for(let r=0;r<reps;r++){ const det=occ?(rnd()<p):(rnd()<fp); if(det) pos++; }
      sites.push({occ,pos,reps}); }
    const naiveDetected=sites.filter(s=>s.pos>0).length;
    const naivePsi=naiveDetected/S;
    const truePsi=sites.filter(s=>s.occ).length/S;
    /* probability a truly occupied site is detected at least once */
    const pStar=1-Math.pow(1-p,K*Q);
    /* a simple corrected estimator: naive / p* (ignoring false positives) */
    const corrected=Math.min(1,naivePsi/Math.max(pStar,1e-6));
    /* false positives among detected sites */
    const fpSites=sites.filter(s=>!s.occ&&s.pos>0).length;
    const fnSites=sites.filter(s=>s.occ&&s.pos===0).length;
    /* a false-positive-aware threshold: require >= m positives */
    let bestM=1, bestErr=1e9;
    for(let m=1;m<=K*Q;m++){ const d=sites.filter(s=>s.pos>=m).length/S;
      const err=Math.abs(d-truePsi); if(err<bestErr){bestErr=err;bestM=m;} }
    const svg=R.$('#op2',el), W=svg.parentNode.clientWidth||520, H=280;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">each column is a site · filled squares are positive replicates</text>`;
    const show=Math.min(S,60); const cw=(W-70)/show; const chh=Math.min(10,120/(K*Q));
    for(let s=0;s<show;s++){ const st=sites[s];
      for(let r=0;r<st.reps;r++){ const on=r<st.pos;
        g+=`<rect x="${(50+s*cw).toFixed(1)}" y="${(30+r*(chh+1.5)).toFixed(1)}" width="${(cw-1.4).toFixed(1)}" height="${chh.toFixed(1)}" rx="1.5" fill="${on?(st.occ?'var(--A)':'var(--T)'):'var(--panel2)'}" stroke="var(--line)" stroke-width="0.3"/>`; }
      g+=`<rect x="${(50+s*cw).toFixed(1)}" y="${(34+st.reps*(chh+1.5)).toFixed(1)}" width="${(cw-1.4).toFixed(1)}" height="6" fill="${st.occ?'var(--C)':'var(--mute)'}" opacity=".6"/>`; }
    g+=`<text x="16" y="${44+K*Q*(chh+1.5)}" font-size="11" fill="var(--mute)">truth</text>`;
    const by=Math.min(250,60+K*Q*(chh+1.5)+30);
    const bw=W-140;
    [['true ψ',truePsi,'var(--C)'],['naive (any positive)',naivePsi,'var(--T)'],[`detection-corrected`,corrected,'var(--A)']].forEach(([n,v,c],i)=>{ const y=by+i*26;
      g+=`<text x="128" y="${y+12}" text-anchor="end" font-size="11.5" fill="var(--ink)">${n}</text><rect x="136" y="${y}" width="${Math.max(1,v*bw)}" height="15" rx="4" fill="${c}"/><text x="${142+Math.max(1,v*bw)}" y="${y+12}" font-size="11" fill="var(--mute)">${(v*100).toFixed(0)}%</text>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ost',el).innerHTML=`<div class="stat"><b>${(pStar*100).toFixed(0)}%</b><span>chance of detecting an occupied site</span></div><div class="stat"><b>${(naivePsi*100).toFixed(0)}% / ${(truePsi*100).toFixed(0)}%</b><span>naive vs true occupancy</span></div><div class="stat"><b>${fnSites}</b><span>occupied sites missed</span></div><div class="stat"><b>${fpSites}</b><span>false-positive sites</span></div>`;
    let v='';
    if(pStar<0.8) v+=`<b>Only ${(pStar*100).toFixed(0)}% of truly occupied sites are detected at all</b> with ${K} sample${K>1?'s':''} × ${Q} PCR replicate${Q>1?'s':''} at p = ${(p*100).toFixed(0)}%. Naive occupancy therefore underestimates by design — and the shortfall is not random, because detection probability varies with season, flow, temperature and biomass. This is why eDNA surveys are analysed with <b>occupancy models</b> that estimate ψ and p jointly, and why replication at both sampling and PCR levels is part of the design rather than a luxury. `;
    if(fpSites>0) v+=`<b>${fpSites} site${fpSites>1?'s':''} tested positive where the species is absent.</b> At a ${(fp*100).toFixed(1)}% per-reaction false-positive rate, contamination and tag-jumping create detections that look exactly like real ones. Requiring at least ${bestM} positive replicate${bestM>1?'s':''} would track the truth best in this run — but such thresholds are study-specific and must be justified from the blanks, not chosen after seeing the answer. `;
    if(K*Q>=20) v+='Heavy replication buys detection probability close to one, at which point naive and modelled occupancy converge — usually the cheapest way to improve an eDNA survey, since sequencing is rarely the limiting cost. ';
    if(p>0.8&&fp<0.01) v+='With high per-reaction detection and clean controls, the design is comfortable; the remaining uncertainty is ecological — whether DNA at a site means the organism was at that site, or upstream of it. ';
    if(!v) v='Reasonable design. Remember the two questions an eDNA detection cannot answer on its own: when the organism was there, and whether it was alive.';
    R.$('#ovv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#ob',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#op2',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'edna', title:'Biodiversity, eDNA & climate resilience', short:'eDNA & biodiversity', track:'Genomics', color:'var(--A)', level:'Intermediate', time:'≈ 4 hours', hero:'ednaHero',
 tagline:'Detecting life from traces: eDNA sampling and markers, metabarcoding bioinformatics, contamination and detection probability, why reads are not abundance — and the genomics of adaptation, genomic offset and conservation under climate change.',
 overview:`<p>Organisms leave DNA behind. Filtering a litre of water, a soil core or an air sample and sequencing a marker gene can reveal which species were recently present, without catching, seeing or disturbing anything. For rare, cryptic and invasive species it is often more sensitive than conventional survey, and it scales in a way that field taxonomy cannot.</p>
 <p>It is also a measurement wrapped in several layers of bias — shedding, transport, degradation, filtration, inhibition, primer binding, amplification, reference-library coverage — and the common failure is treating a read table as a census. The second half of this module turns to the related question of whether populations can adapt to a changing climate, which is a population-genomics problem with its own extrapolation traps.</p>`,
 objectives:['Design an eDNA survey with the controls and replication it needs','Choose markers and understand their taxonomic bias','Process metabarcoding data into ASVs and assign taxonomy honestly','Model detection probability rather than counting positives','Explain why read counts are not abundance','Apply genotype–environment association and genomic offset with appropriate caution'],
 concepts:[
  {title:'What eDNA is, and what it is not',html:`<ul><li><b>Sources</b>: shed cells, mucus, faeces, gametes and free extracellular DNA. Persistence ranges from hours to weeks in water depending on temperature, UV, pH and microbial activity, and far longer in cold or anoxic sediment.</li>
  <li><b>Transport</b> matters: in rivers, DNA travels downstream, so a detection localises to a catchment rather than a point. In lakes and oceans, stratification and currents structure where DNA is found.</li>
  <li><b>A detection is not a living organism at that place and time.</b> It may be upstream, dead, excreted by a predator, or carried in on a boat. State this explicitly rather than hoping readers assume it.</li>
  <li><b>Sample types</b>: water (filtered, with pore size and volume both consequential), soil and sediment, air (now viable for terrestrial vertebrate and pollen surveys), bulk invertebrate samples, gut contents and faeces for diet, and sedimentary ancient DNA for palaeo-reconstruction.</li>
  <li><b>Targeted versus community</b>: species-specific qPCR or ddPCR gives the most sensitive and quantitative single-species detection; metabarcoding gives a community at the cost of amplification bias; shotgun or capture avoids primers entirely at much higher cost.</li></ul>`},
  {title:'Markers and their biases',anim:'markers',caption:'No marker is universal. The taxonomic profile of a marker is its bias, and it is not fixable downstream.',html:`<ul><li><b>COI</b> is the animal barcode with the deepest reference library, but its variability prevents truly universal primers, so amplification is uneven across taxa.</li>
  <li><b>12S/16S</b> vertebrate assays (MiFish and relatives) amplify reliably from degraded water eDNA; resolution is coarser and reference coverage patchier.</li>
  <li><b>Plants</b> need multiple loci (rbcL, matK, trnL, ITS2); <b>fungi</b> use ITS, curated in UNITE.</li>
  <li><b>18S</b> covers eukaryotes broadly with low resolution and highly variable copy number.</li>
  <li><b>Multi-marker designs</b> are standard for community work — one marker will miss whole groups.</li>
  <li><b>Primer bias is not correctable from the data.</b> Mock communities of known composition are the only way to measure it, and they should be run with every study.</li></ul>`},
  {title:'Contamination and the controls that catch it',html:`<p>eDNA assays are designed to detect vanishing quantities of DNA, which makes them superb detectors of your own laboratory.</p>
  <ul><li><b>Control types</b>, all of them necessary: field blanks (clean water carried, filtered and handled like a sample), filtration blanks, extraction blanks, PCR no-template controls, and positive controls — ideally a non-native synthetic sequence so that leakage is traceable.</li>
  <li><b>Physical separation</b> of pre- and post-PCR areas, and never bringing high-concentration positive material into the sampling or extraction space.</li>
  <li><b>Tag jumping / index hopping</b> moves reads between samples on multiplexed runs; use unique dual indexes and expect a low-level crosstalk floor.</li>
  <li><b>Statistical decontamination</b> (the <i>decontam</i> approach) uses blanks and DNA concentration to identify contaminant sequences, but it cannot rescue a study with no blanks.</li>
  <li><b>Thresholds</b>: many studies require a minimum read count, a minimum number of positive replicates, or a signal exceeding the maximum in blanks. Any such threshold must be justified from the controls and declared in advance — the lab shows how much it changes the answer.</li>
  <li><b>Inhibition</b> (humics, tannins) suppresses PCR and produces false negatives; test for it with an internal positive control and dilute or clean up accordingly.</li></ul>`},
  {title:'From reads to a species list',html:`<ul><li><b>Denoising to ASVs</b> (DADA2, UNOISE, Deblur) rather than clustering at an arbitrary identity threshold; ASVs are comparable between studies and OTUs are not. Note that for some markers intragenomic variation produces several ASVs per organism.</li>
  <li><b>Chimera removal</b> and length filtering appropriate to the amplicon.</li>
  <li><b>Taxonomic assignment</b> against a curated reference (BOLD, MIDORI, SILVA, UNITE, PR2, or a custom curated set). Report identity thresholds and assign to the lowest rank the data supports — a 94% match is a family, not a species.</li>
  <li><b>Reference gaps are the dominant limitation.</b> Species absent from the library cannot be identified; they appear as unassigned sequences, which is why local reference barcoding campaigns are often the highest-value part of a project.</li>
  <li><b>Reads are not abundance.</b> Read counts reflect shedding rate, body size, behaviour, DNA persistence, marker copy number, primer affinity and PCR efficiency. Correlations with biomass exist in controlled systems and degrade in the field. Treat read proportions as semi-quantitative at best, and prefer presence/absence or site-occupancy formulations.</li>
  <li><b>Compositionality</b> applies as in microbiome work: use CLR-based or ratio-aware methods, and rarefaction only with a clear rationale.</li></ul>`},
  {title:'Detection probability and study design',html:`<p>The statistical frame that makes eDNA defensible is <b>site-occupancy modelling</b>, which separates whether a species is present (ψ) from whether it was detected (p).</p>
  <ul><li><b>Hierarchical replication</b>: sites → water samples → PCR replicates. Each level has its own detection probability, and the model estimates them.</li>
  <li><b>Covariates</b> on both ψ and p: habitat for occupancy, and flow, turbidity, temperature and season for detection.</li>
  <li><b>False positives</b> must be modelled explicitly in contemporary eDNA occupancy models; ignoring them biases occupancy upward, exactly where it matters most for rare and invasive species.</li>
  <li><b>Power</b>: the number of replicates needed to be confident of absence follows directly from p. Declaring a species absent from a negative survey without stating detection probability is not a defensible claim.</li>
  <li><b>Tools</b>: unmarked, spOccupancy and eDNAoccupancy in R; Bayesian implementations in JAGS/Stan for custom structures.</li></ul>`},
  {title:'Climate resilience: from detection to adaptation',html:`<p>Biodiversity monitoring answers "what is here now". The adjacent question — whether populations can persist as conditions change — is population genomics.</p>
  <ul><li><b>Genotype–environment association</b> (GEA): find alleles whose frequencies track environmental gradients, using redundancy analysis (RDA), latent-factor mixed models (LFMM) or BayPass, with population structure controlled. Structure and environment are usually correlated across space, so uncorrected GEA produces long lists of false positives.</li>
  <li><b>Genomic offset</b> (also called genomic vulnerability) estimates how far a population's current adaptive genotype is from the composition predicted for its future climate, using Gradient Forest or generalised dissimilarity modelling. It is an increasingly used and increasingly scrutinised metric: it assumes the GEA associations are causal, that the relationship extrapolates beyond observed conditions, and that adaptation is the relevant response rather than plasticity or movement. Validation against measured fitness remains limited, so report it as a relative ranking with assumptions stated, not as a prediction of extinction.</li>
  <li><b>Conservation genomics basics</b>: effective population size, runs of homozygosity and inbreeding, load of deleterious variants, connectivity and gene flow. These are often more actionable than offset metrics.</li>
  <li><b>Species distribution models</b> (MaxEnt, biomod2 ensembles) project occurrence under climate scenarios. The recurring errors are spatial sampling bias in occurrence records, spatial autocorrelation making random cross-validation optimistic (use spatial block CV), and extrapolation into climates with no analogue in the training data — which should be mapped and flagged, not silently predicted.</li>
  <li><b>Combining layers</b>: eDNA for current distributions, SDMs for projected habitat, population genomics for adaptive capacity — each with its own uncertainty, and the combined uncertainty is larger than any one of them.</li>
  <li><b>Data sharing</b>: GBIF and OBIS for occurrence records, BOLD and GenBank for barcodes, and emerging eDNA-specific reporting standards; deposit raw reads so that reanalysis against better reference libraries is possible later.</li></ul>`}
 ],
 workflow:{title:'An eDNA survey',steps:[
  {phase:'pre',name:'Define the question and threshold',tools:'power analysis, occupancy simulation',in:'Objective',out:'Design',what:'Target species or community; required detection probability; number of sites, samples and PCR replicates; decision thresholds declared in advance.'},
  {phase:'wet',name:'Collect with blanks',tools:'filters, field blanks',in:'Field sites',out:'Filters + blanks',what:'Standardise volume and filter pore size; carry a field blank to every site; record environmental covariates.',qc:'One field blank per site or per day.'},
  {phase:'wet',name:'Extract and test inhibition',tools:'extraction kits, internal positive control',in:'Filters',out:'DNA extracts',what:'Extraction blanks in every batch; test for PCR inhibition and dilute if needed.'},
  {phase:'wet',name:'Amplify or capture',tools:'metabarcoding primers, qPCR/ddPCR, capture probes',in:'Extracts',out:'Libraries',what:'Multiple markers for community work; unique dual indexes; replicate PCRs per sample.',qc:'No-template controls on every plate.'},
  {phase:'raw',name:'Sequence',tools:'Illumina; ONT for long markers',in:'Libraries',out:'FASTQ',what:'Include blanks and mock communities in the run, not alongside it.'},
  {phase:'pre',name:'Denoise to ASVs',tools:'DADA2, OBITools4, QIIME 2',in:'FASTQ',out:'ASV table',what:'Primer removal, quality filtering, denoising, chimera removal, length filtering.',cmd:'Rscript -e \'library(dada2); ff <- filterAndTrim(fnF, filtF, fnR, filtR, truncLen=c(140,140), maxEE=c(2,2), rm.phix=TRUE, multithread=TRUE); err <- learnErrors(filtF, multithread=TRUE); dd <- dada(filtF, err=err, multithread=TRUE); st <- makeSequenceTable(mergePairs(dd, filtF, ddR, filtR)); st <- removeBimeraDenovo(st, method="consensus")\''},
  {phase:'qc',name:'Decontaminate',tools:'decontam, blank thresholds',in:'ASV table + blanks',out:'Clean table',what:'Identify and remove contaminant ASVs using blanks and concentration; report how many were removed.',cmd:'Rscript -e \'library(decontam); contam <- isContaminant(ps, method="combined", conc="dna_conc", neg="is_blank", threshold=0.5); ps <- prune_taxa(!contam$contaminant, ps)\''},
  {phase:'core',name:'Assign taxonomy',tools:'BOLD/MIDORI/UNITE/SILVA, BLAST, IDTAXA',in:'Clean ASVs',out:'Taxonomy',what:'Assign to the lowest supported rank with declared identity thresholds; flag unassigned sequences as a result, not a failure.'},
  {phase:'qc',name:'Check against the mock community',tools:'mock composition',in:'Taxonomy',out:'Bias estimate',what:'Which taxa are over- or under-represented? That profile is the marker bias for this study.'},
  {phase:'core',name:'Model detection',tools:'unmarked, spOccupancy, eDNAoccupancy',in:'Detection histories',out:'Occupancy estimates',what:'Estimate ψ and p jointly, with false positives modelled and covariates on both.',cmd:'Rscript -e \'library(unmarked); umf <- unmarkedFrameOccu(y=detections, siteCovs=sc, obsCovs=oc); m <- occu(~ flow + temp ~ habitat, umf); summary(m); predict(m, type="state")\''},
  {phase:'down',name:'Interpret ecologically',tools:'diversity metrics, GBIF/OBIS comparison',in:'Occupancy + community',out:'Ecological result',what:'Richness and turnover with detection accounted for; compare with conventional survey where available.'},
  {phase:'out',name:'Deposit',tools:'SRA/ENA, GBIF/OBIS, BOLD',in:'Data',out:'Public record',what:'Raw reads, primer and protocol details, blanks and mock data, and new reference barcodes.'}]},
 codeIntro:'Denoising and decontamination, honest taxonomic assignment, occupancy modelling, and the two population-genomics analyses used for climate questions.',
 code:[
  {title:'Decontaminate, then look at what is left',lang:'r',code:'library(phyloseq); library(decontam); library(ggplot2)\n\nps <- readRDS("ps_raw.rds")                      # ASV table + taxonomy + sample data\nsample_data(ps)$is_blank <- sample_data(ps)$type %in% c("field_blank", "ext_blank", "ntc")\n\n# prevalence + frequency combined is the strongest decontam method when you have both\ncontam <- isContaminant(ps, method = "combined", conc = "dna_conc",\n                        neg = "is_blank", threshold = 0.5)\n\ncat(sum(contam$contaminant), "of", ntaxa(ps), "ASVs flagged as contaminants\\n")\ncat("reads removed:",\n    round(100 * sum(otu_table(ps)[contam$contaminant, ]) / sum(otu_table(ps)), 1), "%\\n")\n\nps_clean <- prune_taxa(!contam$contaminant, ps)\nps_clean <- prune_samples(!sample_data(ps_clean)$is_blank, ps_clean)\n\n# report what the blanks contained - it is part of the result\nplot_bar(prune_samples(sample_data(ps)$is_blank, ps), fill = "Family") +\n  labs(title = "what was in the blanks")',note:'If the blanks contain your target species, the study has a contamination problem that no threshold fixes.'},
  {title:'Assign taxonomy to the rank the data supports',lang:'python',code:'import pandas as pd, subprocess\n\n# BLAST ASVs against a curated reference, then assign conservatively\nsubprocess.run("blastn -query asvs.fasta -db midori_coi -outfmt "\n               "\'6 qseqid sseqid pident length evalue bitscore staxids sscinames\' "\n               "-max_target_seqs 50 -num_threads 8 -out hits.tsv", shell=True, check=True)\n\nh = pd.read_csv("hits.tsv", sep="\\t", names=["asv", "sid", "pident", "len",\n                                              "evalue", "bits", "taxid", "name"])\nh = h[h.len >= 100]\n\ndef assign(group):\n    top = group[group.bits >= group.bits.max() * 0.99]      # all near-best hits\n    best = top.pident.max()\n    names = set(top.name)\n    if best >= 99 and len(names) == 1:\n        return pd.Series({"rank": "species", "taxon": names.pop(), "pident": best})\n    if best >= 97:\n        genera = {n.split()[0] for n in names}\n        if len(genera) == 1:\n            return pd.Series({"rank": "genus", "taxon": genera.pop(), "pident": best})\n    if best >= 90:\n        return pd.Series({"rank": "family-or-higher", "taxon": "ambiguous", "pident": best})\n    return pd.Series({"rank": "unassigned", "taxon": "no reference match", "pident": best})\n\nres = h.groupby("asv").apply(assign).reset_index()\nprint(res["rank"].value_counts())\n# a large "unassigned" fraction is a reference-library result, not a sequencing failure',note:'Conflicting near-best hits mean the marker cannot separate those species. Reporting one of them anyway is where most eDNA over-claiming happens.'},
  {title:'Occupancy with imperfect detection',lang:'r',code:'library(unmarked)\n\n# y: sites x replicates matrix of 0/1 detections\ny  <- as.matrix(read.csv("detections.csv", row.names = 1))\nsc <- read.csv("site_covs.csv")      # habitat, upstream_area\noc <- list(flow = as.matrix(read.csv("flow.csv", row.names = 1)),\n           temp = as.matrix(read.csv("temp.csv", row.names = 1)))\n\numf <- unmarkedFrameOccu(y = y, siteCovs = sc, obsCovs = oc)\nm   <- occu(~ flow + temp ~ habitat + upstream_area, umf)\nsummary(m)\n\npsi <- predict(m, type = "state")$Predicted\np   <- predict(m, type = "det")$Predicted\n\nnaive <- mean(rowSums(y, na.rm = TRUE) > 0)\ncat(sprintf("naive occupancy %.2f, modelled psi %.2f, mean detection p %.2f\\n",\n            naive, mean(psi), mean(p)))\n\n# how many replicates would be needed for 95% confidence in an absence?\ncat("replicates needed for p* = 0.95:", ceiling(log(0.05) / log(1 - mean(p))), "\\n")',note:'That last number is what makes a negative result reportable. Without it, "not detected" is not "absent".'},
  {title:'Genotype–environment association, structure controlled',lang:'r',code:'library(vegan); library(lfmm)\n\ngen <- as.matrix(read.table("genotypes_012.txt"))    # individuals x SNPs\nenv <- read.csv("env.csv")                            # bio1, bio12, elevation...\n\n# population structure is almost always correlated with environment across space,\n# so it must be in the model or the hit list is mostly structure\npc  <- prcomp(scale(gen), rank. = 3)$x\n\n# partial RDA: environment, conditioned on structure\nrda_mod <- rda(gen ~ bio1 + bio12 + elevation + Condition(pc[, 1:3]), data = env)\nprint(anova(rda_mod, permutations = 999))\nprint(RsquareAdj(rda_mod))\n\nload <- scores(rda_mod, display = "species", choices = 1:2)\nouts <- rownames(load)[abs(load[, 1]) > 3 * sd(load[, 1])]\ncat(length(outs), "candidate SNPs from RDA\\n")\n\n# a second method with different assumptions; take the intersection\nmod <- lfmm_ridge(Y = gen, X = as.matrix(env[, c("bio1", "bio12")]), K = 3)\npv  <- lfmm_test(Y = gen, X = as.matrix(env[, c("bio1", "bio12")]), lfmm = mod,\n                 calibrate = "gif")\ncat("GIF (should be near 1):", pv$gif, "\\n")'},
  {title:'Genomic offset, with its assumptions on the page',lang:'r',code:'library(gradientForest)\n\nsnp <- read.csv("candidate_snp_freqs.csv", row.names = 1)   # populations x SNPs\npresent <- read.csv("env_present.csv", row.names = 1)\nfuture  <- read.csv("env_2070_ssp370.csv", row.names = 1)\n\ngf <- gradientForest(cbind(present, snp), predictor.vars = names(present),\n                     response.vars = names(snp), ntree = 500,\n                     maxLevel = 2, trace = FALSE, corr.threshold = 0.5)\n\ncur <- predict(gf, present)\nfut <- predict(gf, future)\noffset <- sqrt(rowSums((fut - cur)^2))\n\nout <- data.frame(population = rownames(present), offset = round(offset, 4))\nprint(out[order(-out$offset), ])\n\n# state these with the result, every time:\n# 1. assumes the GEA associations are causal, not driven by shared spatial structure\n# 2. assumes the genotype-environment relationship extrapolates beyond observed climates\n# 3. ignores plasticity, dispersal and demography\n# 4. is a RELATIVE ranking among populations, not a predicted probability of extinction',note:'Genomic offset is useful for prioritisation and routinely over-interpreted as prediction. The comment block belongs in the paper, not just the script.'}],
 sim:'occLab', simTitle:'Lab: did you miss it, or is it absent?', simIntro:'Set per-PCR detection to 20% with one sample and one replicate. Most occupied sites come back negative, and naive occupancy halves. Then add replicates and watch the gap close.',
 sims:{occLab}, anims:{ednaHero,markers},
 pitfalls:[
  {t:'Reads treated as abundance',d:'Shedding, body size, copy number and PCR efficiency all intervene.'},
  {t:'No field blanks',d:'Lab contamination is indistinguishable from detection without them.'},
  {t:'Declaring absence from a negative survey',d:'State detection probability and the replicates needed for confidence.'},
  {t:'One marker for a whole community',d:'Every marker is blind to some groups; use several and a mock community.'},
  {t:'Species-level assignment from a 94% match',d:'Assign to the lowest rank the data supports.'},
  {t:'Ignoring the reference-library gap',d:'Unassigned sequences are a result about the library, not a failure of sequencing.'},
  {t:'Forgetting transport',d:'River eDNA localises to a catchment, not a point.'},
  {t:'Uncorrected genotype–environment association',d:'Population structure correlates with environment; control for it or the hits are structure.'},
  {t:'Genomic offset read as a prediction',d:'It is a relative ranking resting on strong extrapolation assumptions.'},
  {t:'Random cross-validation for species distribution models',d:'Spatial autocorrelation makes it optimistic; use spatial block CV and map extrapolation.'}],
 practice:{intro:'eDNA is a detection assay wrapped in several layers of bias. The two failures that matter are calling absence without power, and treating read counts as abundance.',dos:['<b>Carry a field blank to every site</b>, plus filtration, extraction and PCR blanks.','<b>Replicate hierarchically</b>: sites → water samples → PCR replicates, and model detection probability with an occupancy framework.','<b>State the detection probability and the replicates needed for a confident absence</b> whenever you report a negative.','<b>Use several markers</b> for community work and run a mock community to measure your bias.','<b>Denoise to ASVs</b> and assign taxonomy to the lowest rank the identity supports, with declared thresholds.','<b>Report the unassigned fraction</b> as a result about the reference library.','<b>Test for PCR inhibition</b> with an internal positive control.','<b>Deposit raw reads</b> so the data can be re-analysed against better libraries later.','<b>Control for population structure</b> in genotype–environment association, and report genomic offset as a relative ranking with its assumptions.'],donts:['<b>Don\'t treat read counts as abundance or biomass.</b>','<b>Don\'t declare a species absent from a negative survey</b> without the detection probability.','<b>Don\'t assign species from a 94% match.</b>','<b>Don\'t filter the community to SignalP-style expectations</b> — assign what the data supports.','<b>Don\'t forget transport</b>: river eDNA localises to a catchment, not a point.','<b>Don\'t use random cross-validation for species distribution models</b>; spatial autocorrelation makes it optimistic.','<b>Don\'t extrapolate an SDM into no-analogue climate without mapping it.</b>','<b>Don\'t report genomic offset as a probability of extinction.</b>'],recovery:[{s:'Target species detected in a field blank',c:'Contamination during collection or in the lab.',f:'Investigate the whole batch; a contaminated blank invalidates the detections in that batch, not just the blank.'},{s:'Detection in only one of twelve PCR replicates',c:'Either a true low-concentration detection or a false positive.',f:'Set a replicate threshold in advance from the blanks; model false positives explicitly in the occupancy framework.'},{s:'A whole taxonomic group is missing',c:'Primer bias — the marker does not amplify them.',f:'Add a second marker; confirm with the mock community which groups your assay can see.'},{s:'PCR fails or is weak for some sites',c:'Inhibitors (humics, tannins).',f:'Dilute, clean up, or use an inhibitor-tolerant polymerase; an internal positive control reveals this before you call an absence.'},{s:'GEA produces thousands of candidate SNPs',c:'Population structure correlated with environment and not controlled.',f:'Use partial RDA conditioned on structure, or LFMM with latent factors; check the genomic inflation factor.'}],rules:'<b>Report detection probability with every negative, and treat every read count as semi-quantitative at best.</b>'},
 quiz:[
  {q:'An eDNA detection establishes that:',o:['The species is alive at that exact point','DNA from that species was in the sample — origin, timing and viability are separate questions','The species is abundant','The species is breeding there'],a:1,why:'Transport, death and transfer all produce detections.'},
  {q:'Why are read counts a poor measure of abundance?',o:['Sequencers are imprecise','Shedding rate, body size, marker copy number and PCR efficiency all intervene between organism and read','Reads are compositional only','Primers are universal'],a:1,why:'Controlled systems show correlations that degrade badly in the field.'},
  {q:'What does a site-occupancy model separate?',o:['Species from genera','Whether a species is present (ψ) from whether it was detected (p)','Contamination from signal','Reads from biomass'],a:1,why:'Which makes negative results interpretable.'},
  {q:'A field blank is:',o:['A PCR without template','Clean water carried to the field, filtered and processed exactly like a sample','A mock community','An extraction control only'],a:1,why:'It captures contamination introduced anywhere in the whole process.'},
  {q:'Your ASV matches a reference at 94% identity. The appropriate assignment is:',o:['Species level','Family or higher, flagged as ambiguous','Genus level always','Unassigned'],a:1,why:'Identity thresholds must map to rank, and be declared.'},
  {q:'Primer bias in metabarcoding can be measured by:',o:['Rarefaction','Sequencing a mock community of known composition','Increasing depth','Using more replicates'],a:1,why:'It cannot be corrected from field data alone.'},
  {q:'In a genotype–environment association, failing to control for population structure:',o:['Has no effect','Produces many false positives, because structure and environment covary across space','Reduces power only','Affects only rare variants'],a:1,why:'Hence partial RDA, LFMM with latent factors, or BayPass with a covariance matrix.'},
  {q:'Genomic offset should be reported as:',o:['A probability of extinction','A relative ranking among populations, with its extrapolation and causality assumptions stated','A validated fitness prediction','A measure of genetic diversity'],a:1,why:'Validation against measured fitness remains limited.'}],
 resources:[
  {t:'DADA2',u:'https://benjjneb.github.io/dada2/',d:'amplicon denoising to exact sequence variants'},
  {t:'OBITools4',u:'https://obitools4.metabarcoding.org/',d:'metabarcoding-specific sequence processing'},
  {t:'BOLD Systems',u:'https://www.boldsystems.org/',d:'barcode reference library and taxonomy'},
  {t:'UNITE',u:'https://unite.ut.ee/',d:'curated fungal ITS reference database'},
  {t:'decontam',u:'https://benjjneb.github.io/decontam/',d:'statistical identification of contaminant sequences'},
  {t:'unmarked / spOccupancy',u:'https://cran.r-project.org/package=unmarked',d:'occupancy models with imperfect detection'},
  {t:'GBIF',u:'https://www.gbif.org/',d:'global biodiversity occurrence records'},
  {t:'OBIS',u:'https://obis.org/',d:'ocean biodiversity information system'},
  {t:'LEA / lfmm',u:'https://bioconductor.org/packages/LEA/',d:'landscape genomics and genotype–environment association'},
  {t:'gradientForest',u:'https://gradientforest.r-forge.r-project.org/',d:'turnover modelling used for genomic offset'},
  {t:'biomod2',u:'https://biomodhub.github.io/biomod2/',d:'ensemble species distribution modelling'}]
});
})();
