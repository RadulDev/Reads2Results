/* Module: Exposomics & xenobiotic tracking */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: the exposome ---- */
function expoHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['The genome is fixed; exposure accumulates over a lifetime','Three layers: general external, specific external, internal','Chemicals enter, are metabolised, and leave traces','Most detected features are never identified'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ g+=`<line x1="90" y1="250" x2="730" y2="250" stroke="var(--line)" stroke-width="2"/>`;
      ['conception','childhood','adolescence','adulthood','later life'].forEach((s,i)=>{ const x=120+i*150;
        g+=`<circle cx="${x}" cy="250" r="7" fill="var(--C)"/><text x="${x}" y="276" text-anchor="middle" font-size="11.5" fill="var(--mute)">${s}</text>`; });
      let d='M90,230 '; for(let i=0;i<=64;i++) d+=`L${90+i*10},${230-Math.pow(i/64,1.4)*150} `;
      g+=`<path d="${d}" stroke="var(--A)" stroke-width="3.5" fill="none"/><text x="560" y="96" font-size="12.5" fill="var(--A)">cumulative exposure burden</text>`;
      g+=`<line x1="90" y1="228" x2="730" y2="228" stroke="var(--T)" stroke-width="3" stroke-dasharray="6 4"/><text x="560" y="220" font-size="12.5" fill="var(--T)">genome</text>`; }
    if(ph===1){ const R3=[[150,'general external','air quality, climate, urbanicity, socioeconomic context','var(--C)'],[105,'specific external','diet, smoking, occupation, medication, consumer products','var(--A)'],[58,'internal','metabolites, adducts, inflammation, microbiome, oxidative stress','var(--T)']];
      R3.forEach(([r,n,d,c])=>{ g+=`<circle cx="260" cy="190" r="${r}" fill="${c}" opacity=".16" stroke="${c}"/>`; });
      R3.forEach(([r,n,d,c],i)=>{ const y=108+i*58; g+=`<text x="440" y="${y}" font-size="13.5" font-weight="700" fill="${c}">${n}</text><text x="440" y="${y+20}" font-size="12" fill="var(--mute)">${d}</text>`; }); }
    if(ph===2){ const S=['parent compound','phase I (CYP450): oxidation','phase II: glucuronide / sulfate / GSH conjugate','excreted in urine','protein or DNA adduct (long-lived record)'];
      S.forEach((s,i)=>{ const y=78+i*48; g+=`<rect x="130" y="${y}" width="${i===4?400:340}" height="34" rx="8" fill="${i===4?'var(--T)':'var(--panel2)'}" opacity="${i===4?0.25:1}" stroke="${i===4?'var(--T)':'var(--line)'}"/><text x="146" y="${y+22}" font-size="12.5" fill="var(--ink)">${s}</text>`;
        if(i<3) g+=`<path d="M300,${y+34} L300,${y+48}" stroke="var(--line)" stroke-width="2" marker-end=""/>`; });
      g+=`<text x="130" y="330" font-size="12.5" fill="var(--mute)">what you can detect depends on the metabolite and the matrix, not on the parent chemical alone</text>`; }
    if(ph===3){ const bars=[['features detected',1.0,'var(--C)'],['reproducible after QC',0.55,'var(--C)'],['annotated to a formula',0.22,'var(--A)'],['annotated to a structure',0.09,'var(--A)'],['confirmed with a standard',0.02,'var(--T)']];
      bars.forEach(([n,f,c],i)=>{ const y=84+i*48; g+=`<text x="300" y="${y+20}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text><rect x="312" y="${y}" width="${f*400}" height="28" rx="6" fill="${c}" opacity=".85"/><text x="${322+f*400}" y="${y+19}" font-size="12" fill="var(--mute)">${Math.round(f*100)}%</text>`; });
      g+=`<text x="300" y="334" text-anchor="end" font-size="12.5" fill="var(--T)">the annotation gap is the field's central problem</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- confidence levels ---- */
function levels(el){
  const svg=stage(el,'0 0 800 300',260); let cur=4;
  const K=[['Level 1 — confirmed structure','Matched to an authentic reference standard: accurate mass, MS/MS and retention time all agree. The only level that justifies an unqualified name.','var(--A)'],
   ['Level 2 — probable structure','2a: library MS/MS spectrum matches. 2b: diagnostic evidence with no other plausible structure. Strong, but no standard was run.','var(--G)'],
   ['Level 3 — tentative candidate','A class, a substructure, or several candidate structures that the data cannot separate.','var(--C)'],
   ['Level 4 — unequivocal formula','Mass, isotope pattern and adducts give one molecular formula, but the structure is unknown.','var(--T)'],
   ['Level 5 — exact mass only','A reproducible feature with an accurate mass. Most features in any untargeted run never leave this level.','var(--mute)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i===4?'on':''}">Level ${i+1}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; const c=k[2];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const ev=[['accurate mass',cur<=4],['isotope pattern / adducts',cur<=3],['MS/MS fragments',cur<=2],['library or in-silico match',cur<=1],['authentic standard: RT + MS/MS',cur===0]];
    ev.forEach(([n,has],i)=>{ const y=76+i*42;
      g+=`<circle cx="160" cy="${y+10}" r="11" fill="${has?c:'none'}" stroke="${has?c:'var(--line)'}" stroke-width="2"/>`;
      if(has) g+=`<path d="M154,${y+10} l4,5 l8,-9" stroke="#fff" stroke-width="2.5" fill="none"/>`;
      g+=`<text x="186" y="${y+15}" font-size="13" fill="${has?'var(--ink)':'var(--mute)'}">${n}</text>`; });
    const nCand=[1,3,25,1,4000][cur];
    g+=`<text x="520" y="150" font-size="13" fill="var(--mute)">candidate structures remaining</text><text x="520" y="196" font-size="34" font-weight="700" font-family="${FH}" fill="${c}">${cur===4?'thousands':cur===3?'many':nCand}</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: formula enumeration ---- */
function formulaLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Neutral monoisotopic mass (Da)</span><input type="number" id="fm" min="80" max="900" step="0.0001" value="295.1158"></label>
   <label><span>Mass accuracy (ppm) <output></output></span><input type="range" id="fp" min="1" max="30" value="5"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fs" checked style="min-height:0;width:18px;height:18px"> Allow S</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fcl" checked style="min-height:0;width:18px;height:18px"> Allow Cl (common in xenobiotics)</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fph" style="min-height:0;width:18px;height:18px"> Allow P</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fh" checked style="min-height:0;width:18px;height:18px"> Apply chemical plausibility rules (RDBE, H/C, heteroatom ratios)</label>
   <button id="fex">Try another real compound</button>
   <p class="note">Exhaustive enumeration over C, H, N, O, S, P, Cl using exact monoisotopic masses. This is the first step of every untargeted annotation — and it is where most of the ambiguity already lives.</p></div>
   <div><div class="fig" style="min-height:280px;overflow:auto" id="ffig"></div><div class="stats" id="fst"></div><div class="verdict" id="fvv"></div></div></div>`;
  const M={C:12.0,H:1.00782503,N:14.0030740,O:15.9949146,S:31.9720707,P:30.9737615,Cl:34.96885268};
  const EX=[[295.1158,'a plausible drug metabolite'],[180.0634,'glucose (C6H12O6)'],[194.0804,'caffeine (C8H10N4O2)'],[228.1150,'bisphenol A (C15H16O2)'],[390.0825,'a chlorinated contaminant'],[498.9302,'PFOS (C8HF17O3S — note: no F in this enumerator)']];
  let ei=0;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); if(!o)return; const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const paint=()=>{ const target=+R.$('#fm',el).value, ppm=+R.$('#fp',el).value,
      useS=R.$('#fs',el).checked, useCl=R.$('#fcl',el).checked, useP=R.$('#fph',el).checked, filt=R.$('#fh',el).checked;
    const tol=target*ppm/1e6;
    const maxC=Math.min(60,Math.floor(target/M.C));
    const hits=[];
    const maxS=useS?4:0, maxCl=useCl?6:0, maxP=useP?3:0;
    for(let c=0;c<=maxC;c++){ const mc=c*M.C; if(mc>target+tol) break;
      for(let n=0;n<=12;n++){ const mn=mc+n*M.N; if(mn>target+tol) break;
        for(let o=0;o<=20;o++){ const mo=mn+o*M.O; if(mo>target+tol) break;
          for(let s=0;s<=maxS;s++){ const ms=mo+s*M.S; if(ms>target+tol) break;
            for(let p=0;p<=maxP;p++){ const mp=ms+p*M.P; if(mp>target+tol) break;
              for(let cl=0;cl<=maxCl;cl++){ const mcl=mp+cl*M.Cl; if(mcl>target+tol) break;
                const rem=target-mcl; const h=Math.round(rem/M.H);
                if(h<0) continue; const m=mcl+h*M.H; const err=(m-target)/target*1e6;
                if(Math.abs(m-target)>tol) continue;
                if(c===0&&h===0) continue;
                const rdbe=c-(h+cl)/2+n/2+1;
                if(filt){
                  if(rdbe<0||rdbe>Math.max(2,c*0.9)) continue;
                  if(Math.abs(rdbe%0.5)>1e-9) continue;
                  if(c>0&&(h/c<0.1||h/c>3.1)) continue;
                  if(c>0&&(n/c>1.3||o/c>1.2||s/c>0.8||p/c>0.3||cl/c>0.8)) continue;
                  if(c===0) continue; }
                hits.push({c,h,n,o,s,p,cl,m,err,rdbe}); } } } } } }
    hits.sort((a,b)=>Math.abs(a.err)-Math.abs(b.err));
    const fmt=f=>{ let s=''; const add=(el2,k)=>{ if(k>0) s+=el2+(k>1?`<sub>${k}</sub>`:''); };
      add('C',f.c); add('H',f.h); add('Cl',f.cl); add('N',f.n); add('O',f.o); add('P',f.p); add('S',f.s); return s; };
    let html=`<table class="cov" style="font-size:12.5px"><thead><tr><th style="text-align:left">formula</th><th>mass</th><th>ppm</th><th>RDBE</th></tr></thead><tbody>`;
    hits.slice(0,14).forEach(f=>{ html+=`<tr><th class="pep" style="font-weight:500">${fmt(f)}</th><td style="text-align:right;font-family:${FM};padding-right:8px">${f.m.toFixed(4)}</td><td style="text-align:right;font-family:${FM};padding-right:8px;color:var(--mute)">${f.err.toFixed(2)}</td><td style="text-align:right;font-family:${FM};padding-right:8px;color:var(--mute)">${f.rdbe}</td></tr>`; });
    html+='</tbody></table>';
    if(!hits.length) html='<p class="cap" style="padding:14px">No formula within tolerance from these elements. Many real contaminants contain fluorine, bromine or metals, which this enumerator does not include — a reminder that an empty candidate list usually means the element set is wrong, not that the feature is spurious.</p>';
    R.$('#ffig',el).innerHTML=html;
    R.$('#fst',el).innerHTML=`<div class="stat"><b>${hits.length}</b><span>candidate formulas</span></div><div class="stat"><b>${(tol*1000).toFixed(2)} mDa</b><span>mass window</span></div><div class="stat"><b>${hits.length?Math.abs(hits[0].err).toFixed(2):'—'}</b><span>best error (ppm)</span></div><div class="stat"><b>10²–10⁵</b><span>structures per formula in PubChem</span></div>`;
    let v='';
    if(hits.length>1) v+=`<b>${hits.length} formulas fit this mass</b> at ${ppm} ppm. And each formula corresponds to hundreds or thousands of registered structures — so accurate mass alone leaves you at Schymanski level 5, not level 4. Narrowing requires the isotope pattern (chlorine and sulfur are unmistakable), MS/MS fragments, in-silico fragmentation scoring (SIRIUS/CSI:FingerID, MetFrag) and retention-time plausibility. `;
    if(!filt) v+='<b>Without chemical plausibility rules</b> the list fills with formulas no real molecule matches — negative or impossible ring-and-double-bond equivalents, absurd heteroatom ratios. The rules are heuristics, so they occasionally exclude real compounds, but without them the problem is hopeless. ';
    if(ppm>10) v+='A wide mass window multiplies candidates roughly linearly — this is why exposomics insists on well-calibrated high-resolution instruments. ';
    if(useCl) v+='<b>Chlorine is a gift:</b> the ³⁷Cl isotope is 24% as abundant as ³⁵Cl, so the M+2 pattern counts chlorine atoms directly. Bromine (M+2 at 97%) is even clearer. Use isotope patterns before anything else. ';
    v+='<b>And the hard truth:</b> in a typical untargeted exposomics run, the large majority of reproducible features are never identified at all. Report the annotation level for every compound you name.';
    R.$('#fvv',el).innerHTML=v; };
  R.$('#fex',el).onclick=()=>{ const e2=EX[ei%EX.length]; ei++; R.$('#fm',el).value=e2[0].toFixed(4); R.$('#fex',el).textContent='Next example ('+e2[1]+')'; paint(); };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,140);};
  R.$$('input',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  paint(); R.onCleanup(()=>clearTimeout(dbt));
}

R.register({
 id:'exposomics', title:'Exposomics & xenobiotic tracking', short:'Exposomics', track:'Metabolomics & small molecules', color:'var(--G)', level:'Advanced', time:'≈ 3 hours', hero:'expoHero',
 tagline:'Measuring the chemical environment inside people: untargeted and suspect screening by high-resolution MS, annotation confidence levels, contamination control, adductomics, and exposome-wide association studies that survive scrutiny.',
 overview:`<p>The exposome is everything a person is exposed to across a lifetime — pollutants, diet, drugs, occupational chemicals, consumer products — and the biological traces those exposures leave. It is the complement to the genome in explaining disease, and it is far harder to measure: thousands of chemicals, enormous concentration ranges, transformation into metabolites, and exposure windows that may have closed decades ago.</p>
 <p>Analytically it is metabolomics pointed at xenobiotics, with three problems amplified: identification (most detected features are never named), contamination (the laboratory itself contains the chemicals you are looking for), and inference (exposures are correlated with each other and with everything else about a person).</p>`,
 objectives:['Distinguish targeted, suspect and untargeted screening and pick between them','Enumerate formulas and understand why mass alone is not enough','Report annotation confidence using the Schymanski levels','Design contamination controls for trace chemical analysis','Choose matrices and interpret exposure windows','Run an exposome-wide association analysis without fooling yourself'],
 concepts:[
  {title:'Three screening strategies',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Strategy</th><th>What you look for</th><th>Trade-off</th></tr></thead><tbody>
  <tr><td>Targeted</td><td>A defined panel, with standards and calibration curves</td><td>Quantitative, sensitive, low ambiguity — but only finds what you chose in advance</td></tr>
  <tr><td>Suspect screening</td><td>A list of expected chemicals and metabolites, matched by mass and predicted properties, without standards for all</td><td>Broad and practical; confidence is level 2–3 unless confirmed</td></tr>
  <tr><td>Non-targeted (NTA)</td><td>Everything detectable, annotated afterwards</td><td>Discovery of unexpected chemicals; most features remain unidentified, quantification is semi-quantitative</td></tr></tbody></table></div>
  <p>Serious studies combine them: untargeted acquisition, suspect screening against curated lists (<b>NORMAN SusDat</b>, EPA <b>CompTox</b>), and targeted confirmation of the compounds the conclusions rest on. Archiving raw data also allows <b>retrospective suspect screening</b> — asking a new question of old samples when a new chemical of concern emerges, which is one of the field's most valuable properties.</p>`},
  {title:'Annotation and confidence',anim:'levels',caption:'The Schymanski scale. Naming a compound without saying which level you reached is the field’s most common reporting failure.',html:`<p>From accurate mass to a named chemical is a long way:</p>
  <ul><li><b>Isotope patterns</b> are the cheapest structural information available. Chlorine (³⁷Cl at ~24% of ³⁵Cl) and bromine (~97%) are countable directly from the M+2 peak; sulfur gives a distinctive M+2 at ~4.4%.</li>
  <li><b>Formula assignment</b> (level 4) needs mass, isotope pattern, adduct consistency and chemical plausibility rules. The lab shows how many formulas survive — and the answer is rarely one.</li>
  <li><b>In-silico fragmentation</b>: SIRIUS with CSI:FingerID and CANOPUS (compound classes), MetFrag, MS-FINDER. These rank database candidates against the observed MS/MS and have transformed level-3/2 annotation.</li>
  <li><b>Spectral libraries</b>: MassBank/MassBank EU, mzCloud, GNPS, MoNA. Library coverage of industrial chemicals and their metabolites is far thinner than for endogenous metabolites.</li>
  <li><b>Retention time prediction</b> and ion mobility CCS add orthogonal evidence and are increasingly used to rule candidates out.</li>
  <li><b>Molecular networking</b> (GNPS) groups spectrally related features, so an identified compound can propagate class-level annotation to its transformation products.</li>
  <li>Always report the level, and never present a level-3 annotation as if it were a measurement of a named chemical.</li></ul>`},
  {title:'Contamination is the central experimental problem',html:`<p>You are looking for trace industrial chemicals using equipment made of industrial chemicals.</p>
  <ul><li><b>Usual suspects</b>: phthalates and plasticisers from tubing and plastics, PFAS from solvent lines, Teflon and some LC components, bisphenols, surfactants (PEGs) from everywhere, siloxanes from septa, and residual solvent impurities.</li>
  <li><b>Controls</b>: solvent blanks, field blanks (a tube that travels with the sample), extraction blanks, and ideally a blank processed at every step. A feature is only real if it is substantially above the blanks — a common rule is a 5–10× sample-to-blank ratio.</li>
  <li><b>PFAS specifically</b> need PFAS-free consumables and often a delay column to separate instrument background from the sample signal.</li>
  <li><b>Pooled QC samples</b> interleaved through the run measure drift and define reproducibility; features with high QC coefficient of variation are dropped before analysis.</li>
  <li><b>Batch effects</b> are severe in long epidemiological studies; randomise sample order with respect to case/control status, and correct drift with QC-based methods.</li>
  <li><b>Internal standards</b>, ideally isotope-labelled, for every compound class you intend to quantify.</li></ul>`},
  {title:'Matrices, metabolism and exposure windows',html:`<ul><li><b>Blood/plasma/serum</b>: systemic exposure, intermediate window; lipophilic persistent compounds accumulate here.</li>
  <li><b>Urine</b>: short window (hours to days) and concentrated metabolites — the standard for non-persistent chemicals, but requires dilution correction (creatinine or specific gravity), which has its own biases.</li>
  <li><b>Hair and nails</b>: months of integrated exposure, with segmental analysis giving a crude timeline; external contamination is a confounder.</li>
  <li><b>Teeth</b> record prenatal and early-life exposure with growth rings, read by laser-ablation ICP-MS.</li>
  <li><b>Breath</b>: volatile organics, non-invasive, difficult to standardise.</li>
  <li><b>Silicone wristbands</b> passively sample the personal external chemical environment and correlate with internal dose for many compounds.</li>
  <li><b>Metabolism matters</b>: the parent compound may be undetectable while its phase II conjugate is abundant. Suspect lists should include predicted metabolites (glucuronides, sulfates, GSH conjugates, oxidation products), and enzymatic deconjugation is often used to measure the total.</li>
  <li><b>Adductomics</b> measures covalent adducts on haemoglobin (120-day lifetime) or serum albumin (~20 days), or DNA adducts — a longer-lived record of reactive exposure than any free metabolite.</li></ul>`},
  {title:'From features to associations',html:`<p><b>Exposome-wide association studies (ExWAS)</b> test many exposures against an outcome, analogously to GWAS — and inherit analogous problems, plus some worse ones.</p>
  <ul><li><b>Multiple testing</b>: correct across all features, and note that features are correlated, so Bonferroni is conservative and permutation or effective-number-of-tests approaches are better.</li>
  <li><b>Correlated exposures</b>: chemicals co-occur because they share sources. Attributing an effect to one member of a correlated cluster is usually unjustified; mixture methods (weighted quantile sum, Bayesian kernel machine regression, quantile g-computation) model the group instead.</li>
  <li><b>Reverse causation</b>: disease changes metabolism, diet and behaviour, so an exposure measured at diagnosis may be a consequence. Prospective samples and Mendelian randomisation where instruments exist are the defences.</li>
  <li><b>Confounding by lifestyle and socioeconomic position</b> is pervasive and rarely fully adjustable.</li>
  <li><b>Exposure measurement error</b> attenuates associations and, when differential, can create them.</li>
  <li><b>Replication in an independent cohort</b> is the only convincing evidence, and it requires the compound to be identified well enough to be measured elsewhere.</li>
  <li><b>Meet-in-the-middle</b> designs look for intermediate biomarkers associated with both exposure and outcome, which strengthens causal interpretation.</li></ul>`},
  {title:'External exposome and integration',html:`<ul><li><b>Geospatial data</b>: air-quality models and monitoring networks, remote sensing (NO₂, aerosol optical depth), greenness indices (NDVI), noise and traffic models, land use, residential history. These form the general external exposome and are joined to participants by address history.</li>
  <li><b>Personal sensors</b>: wearable air monitors, GPS-linked exposure, silicone bands.</li>
  <li><b>Integration</b> with the internal measures and with transcriptomics, methylation (exposure leaves methylation signatures, notably for smoking), proteomics and the microbiome — the multi-omics module covers the methods.</li>
  <li><b>Resources</b>: the EXPOsOMICS and HELIX projects, the NIH Human Health Exposure Analysis Resource, the Exposome-Explorer database of biomarkers, and the EPA CompTox Chemicals Dashboard for chemical properties and toxicity data.</li></ul>`}
 ],
 workflow:{title:'Non-targeted exposure analysis',steps:[
  {phase:'pre',name:'Design and matrix choice',tools:'—',in:'Question',out:'Protocol',what:'Match matrix to exposure window; prospective sampling where causality matters; randomise batches against outcome.',qc:'Power for the expected effect and measurement error.'},
  {phase:'wet',name:'Collect with blanks',tools:'field blanks, inert consumables',in:'Participants',out:'Samples + blanks',what:'Field blanks travel with samples; avoid plastics known to leach the analytes of interest.',qc:'One blank per batch at minimum.'},
  {phase:'wet',name:'Extract with labelled standards',tools:'SPE, liquid-liquid, protein precipitation',in:'Samples',out:'Extracts',what:'Isotope-labelled internal standards per class; consider enzymatic deconjugation for total analyte.'},
  {phase:'raw',name:'Acquire by HRMS',tools:'LC-HRMS (both polarities), GC-HRMS for volatiles, DIA',in:'Extracts',out:'Raw files',what:'Randomised order, pooled QCs every 8–10 injections, mass calibration checked.',qc:'QC injection drift and mass accuracy logged.'},
  {phase:'pre',name:'Feature detection',tools:'XCMS, MZmine, MS-DIAL',in:'Raw files',out:'Feature table',what:'Peak picking, alignment, gap filling — see the LC-MS metabolomics module.',cmd:'Rscript -e \'library(xcms); raw <- readMSData(files, mode="onDisk"); xd <- findChromPeaks(raw, CentWaveParam(ppm=5, peakwidth=c(5,30))); xd <- adjustRtime(xd, ObiwarpParam()); xd <- groupChromPeaks(xd, PeakDensityParam(sampleGroups=grp)); fm <- featureValues(xd, value="into")\''},
  {phase:'qc',name:'Blank and QC filtering',tools:'blank ratio, QC CV',in:'Feature table',out:'Filtered features',what:'Drop features below ~5× blank and with QC CV above ~30%; correct drift.',qc:'Report how many features each filter removed.'},
  {phase:'core',name:'Annotate',tools:'SIRIUS/CSI:FingerID, MetFrag, MassBank, GNPS',in:'Filtered features',out:'Annotations with levels',what:'Formula, then structure candidates, then class assignment; record the Schymanski level for each.',cmd:'sirius -i features.mgf -o sirius_out formula --ppm-max 5 --profile orbitrap \\\n  structure --database bio,pubchem canopus'},
  {phase:'core',name:'Suspect screening',tools:'NORMAN SusDat, CompTox',in:'Filtered features',out:'Matched suspects',what:'Match against curated chemical lists, including predicted metabolites.'},
  {phase:'qc',name:'Confirm what matters',tools:'authentic standards',in:'Key annotations',out:'Level 1 identifications',what:'Buy and run standards for the compounds the conclusions depend on.'},
  {phase:'down',name:'ExWAS and mixtures',tools:'regression, WQS, BKMR, permutation',in:'Quantified features',out:'Associations',what:'Adjust for confounders and dilution, correct for multiple testing, model correlated exposures as mixtures.',cmd:'Rscript -e \'library(gWQS); fit <- gwqs(outcome ~ wqs + age + sex + bmi, mix_name=chem_names, data=d, q=4, validation=0.6, b=200, b1_pos=TRUE, family="binomial"); summary(fit)\''},
  {phase:'down',name:'Replicate and integrate',tools:'second cohort, omics layers',in:'Associations',out:'Supported findings',what:'Independent replication; meet-in-the-middle with intermediate biomarkers.'},
  {phase:'out',name:'Report and deposit',tools:'MetaboLights, Metabolomics Workbench',in:'Results',out:'Report',what:'Annotation levels for every named compound, blanks and QC statistics, raw data deposited for retrospective screening.'}]},
 codeIntro:'Formula enumeration, blank filtering that most pipelines do too loosely, and an ExWAS with correlation-aware multiple testing.',
 code:[
  {title:'Enumerate candidate formulas',lang:'python',code:'MASS = dict(C=12.0, H=1.00782503, N=14.0030740, O=15.9949146,\n            S=31.9720707, P=30.9737615, Cl=34.96885268)\n\ndef formulas(target, ppm=5, max_s=3, max_cl=6, max_p=2, plausible=True):\n    tol, out = target * ppm / 1e6, []\n    for c in range(int(target // 12) + 1):\n        if c * MASS["C"] > target + tol: break\n        for n in range(13):\n            for o in range(21):\n                for s in range(max_s + 1):\n                    for p in range(max_p + 1):\n                        for cl in range(max_cl + 1):\n                            base = (c*MASS["C"] + n*MASS["N"] + o*MASS["O"] +\n                                    s*MASS["S"] + p*MASS["P"] + cl*MASS["Cl"])\n                            if base > target + tol: continue\n                            h = round((target - base) / MASS["H"])\n                            if h < 0: continue\n                            m = base + h * MASS["H"]\n                            if abs(m - target) > tol: continue\n                            rdbe = c - (h + cl)/2 + n/2 + 1\n                            if plausible:\n                                if rdbe < 0 or rdbe % 0.5: continue\n                                if c == 0 or not 0.1 <= h/c <= 3.1: continue\n                                if n/c > 1.3 or o/c > 1.2: continue\n                            out.append((f"C{c}H{h}" + (f"Cl{cl}" if cl else "") +\n                                        (f"N{n}" if n else "") + (f"O{o}" if o else "") +\n                                        (f"P{p}" if p else "") + (f"S{s}" if s else ""),\n                                        round(m, 4), round((m-target)/target*1e6, 2), rdbe))\n    return sorted(out, key=lambda r: abs(r[2]))\n\nfor f in formulas(295.1158)[:10]:\n    print(f)\nprint(len(formulas(295.1158)), "plausible;",\n      len(formulas(295.1158, plausible=False)), "without chemical rules")',note:'Then remember each formula maps to hundreds or thousands of PubChem structures — formula assignment is level 4, not an identification.'},
  {title:'Blank and QC filtering, done properly',lang:'r',code:'library(dplyr)\n\nft  <- read.csv("feature_table.csv", row.names = 1)   # features x samples\nmeta<- read.csv("sample_meta.csv")                     # Sample, Type (sample/blank/QC), Batch, Order\n\nblank <- rowMeans(ft[, meta$Type == "blank", drop = FALSE], na.rm = TRUE)\nsamp  <- rowMeans(ft[, meta$Type == "sample"], na.rm = TRUE)\nqc    <- ft[, meta$Type == "QC"]\n\nratio <- (samp + 1) / (blank + 1)\ncv    <- apply(qc, 1, function(x) sd(x, na.rm = TRUE) / mean(x, na.rm = TRUE))\ndet   <- rowMeans(!is.na(ft[, meta$Type == "sample"]) & ft[, meta$Type == "sample"] > 0)\n\nkeep <- ratio >= 5 & cv <= 0.30 & det >= 0.50\n\ncat(sprintf("%d features in\\n  %d fail blank ratio\\n  %d fail QC CV\\n  %d fail detection rate\\n  %d retained\\n",\n            nrow(ft), sum(ratio < 5), sum(cv > 0.30, na.rm = TRUE),\n            sum(det < 0.5), sum(keep, na.rm = TRUE)))\n\nft_clean <- ft[which(keep), meta$Type == "sample"]',note:'Report these four numbers. A paper that says "features were filtered" without them cannot be assessed.'},
  {title:'ExWAS with correlation-aware correction',lang:'r',code:'library(dplyr)\n\nX <- scale(log2(t(ft_clean) + 1))        # samples x features\npheno <- read.csv("phenotype.csv")       # outcome, age, sex, bmi, smoking, creatinine\n\nres <- lapply(colnames(X), function(f) {\n  m <- glm(outcome ~ X[, f] + age + sex + bmi + smoking + log(creatinine),\n           data = pheno, family = binomial)\n  s <- summary(m)$coefficients[2, ]\n  data.frame(feature = f, beta = s[1], se = s[2], p = s[4])\n}) |> bind_rows()\n\n# features are correlated, so Bonferroni over all of them is too conservative.\n# estimate the effective number of independent tests from the eigenvalues\nev   <- eigen(cor(X, use = "pairwise"), only.values = TRUE)$values\nMeff <- sum(ev)^2 / sum(ev^2)            # Li & Ji style effective number\nthr  <- 0.05 / Meff\n\nres <- res |> mutate(fdr = p.adjust(p, "BH"), sig_meff = p < thr) |> arrange(p)\ncat(sprintf("%d features, Meff = %.0f, threshold = %.2e\\n", ncol(X), Meff, thr))\nhead(res, 12)'},
  {title:'Model a correlated mixture rather than one chemical',lang:'r',code:'library(gWQS)\n\nchem <- grep("^chem_", names(d), value = TRUE)\n\n# weighted quantile sum: one index built from the whole correlated set,\n# with weights showing which chemicals drive it\nfit <- gwqs(outcome ~ wqs + age + sex + bmi,\n            mix_name = chem, data = d, q = 4,\n            validation = 0.6, b = 200, b1_pos = TRUE,\n            family = "binomial", seed = 1)\n\nsummary(fit)\ngwqs_barplot(fit)        # weights: which chemicals carry the association\n\n# BKMR is the flexible alternative when non-linearity or interaction is expected\n# library(bkmr); kmbayes(y = y, Z = Zmat, X = Xmat, iter = 10000, varsel = TRUE)',note:'Reporting one chemical from a tightly correlated cluster as "the" exposure is rarely defensible; the mixture index is the honest unit of analysis.'}],
 sim:'formulaLab', simTitle:'Lab: how many formulas fit that mass?', simIntro:'Press the example button, then widen the tolerance and switch off the plausibility rules. One accurate mass turns into a list of formulas — and each formula stands for thousands of possible structures.',
 sims:{formulaLab}, anims:{expoHero,levels},
 pitfalls:[
  {t:'Naming compounds without an annotation level',d:'A level-3 tentative candidate reported as a measured chemical is the field’s commonest error.'},
  {t:'No blanks',d:'Phthalates, PFAS, PEGs and siloxanes are in the laboratory, not only in the participants.'},
  {t:'Ignoring metabolism',d:'The parent compound may be absent while its conjugate is abundant.'},
  {t:'Urine without dilution correction',d:'Creatinine or specific gravity adjustment is required — and both have biases.'},
  {t:'Attributing an effect to one chemical in a correlated cluster',d:'Use mixture methods and report the group.'},
  {t:'Cross-sectional sampling and causal language',d:'Disease changes exposure; prospective samples are the defence.'},
  {t:'Bonferroni across correlated features',d:'Over-conservative; use permutation or an effective-number-of-tests approach.'},
  {t:'Batch confounded with case status',d:'Randomise sample order; otherwise batch effects become findings.'},
  {t:'No replication',d:'Single-cohort ExWAS hits replicate poorly.'},
  {t:'Discarding raw data',d:'Archived data permits retrospective screening for chemicals of future concern.'}],
 practice:{intro:'You are looking for trace industrial chemicals using equipment made of industrial chemicals, in people whose exposures are all correlated with each other.',dos:['<b>Run field, filtration, extraction and no-template blanks</b>, and report the four filtering numbers.','<b>Report Schymanski annotation level for every named compound.</b>','<b>Include predicted metabolites in suspect lists</b>, and consider enzymatic deconjugation.','<b>Correct urinary dilution</b> (creatinine or specific gravity) and state the method.','<b>Randomise batch against case status</b> and include batch in the model.','<b>Use mixture methods</b> (WQS, BKMR, quantile g-computation) for correlated exposures.','<b>Prefer prospective samples</b> when causality is the claim.','<b>Archive raw data</b> for retrospective screening against future suspect lists.','<b>Replicate in an independent cohort.</b>'],donts:['<b>Don\'t report a tentative annotation as a measured chemical.</b>','<b>Don\'t attribute an effect to one chemical from a tightly correlated cluster.</b>','<b>Don\'t use Bonferroni across thousands of correlated features</b> — it is over-conservative; use permutation or an effective-number-of-tests approach.','<b>Don\'t use cross-sectional data and causal language.</b>','<b>Don\'t skip the inhibition check</b> and then interpret a non-detect.','<b>Don\'t compare a matrix to the wrong exposure window</b> (urine for a persistent compound, or hair for a short-lived one).'],recovery:[{s:'A feature of interest is also high in blanks',c:'Laboratory contamination — phthalates, PFAS, PEGs, siloxanes.',f:'Apply a sample-to-blank ratio filter (commonly ≥5×) and investigate the source; PFAS work needs PFAS-free consumables and a delay column.'},{s:'Formula assignment returns dozens of candidates',c:'Wide mass tolerance or no plausibility rules.',f:'Tighten calibration, apply RDBE and heteroatom-ratio rules, and use isotope patterns — chlorine and bromine are countable from M+2.'},{s:'No formula fits at all',c:'The element set is wrong — fluorine, bromine or a metal.',f:'Expand the element set; an empty candidate list usually means a missing element, not a spurious feature.'},{s:'Associations do not replicate',c:'Multiple testing with correlated exposures, or confounding.',f:'Use the effective number of tests, adjust for socioeconomic and lifestyle confounders, and treat single-cohort findings as provisional.'}],rules:'<b>Blanks, annotation level, and mixtures.</b> A named chemical without a level and a blank comparison is not a measurement.'},
 quiz:[
  {q:'What does Schymanski level 4 mean?',o:['Confirmed with a standard','An unequivocal molecular formula, structure unknown','Exact mass only','A tentative candidate'],a:1,why:'Level 1 needs a standard; level 5 is mass alone.'},
  {q:'Why is chlorine easy to detect from the MS1 spectrum?',o:['It ionises well','³⁷Cl is about 24% as abundant as ³⁵Cl, so the M+2 peak counts chlorine atoms','It has a unique retention time','It fragments distinctively'],a:1,why:'Bromine is even more obvious at ~97%.'},
  {q:'Field blanks are used to:',o:['Calibrate mass accuracy','Capture contamination introduced during collection, transport and storage, not just in the lab','Measure recovery','Normalise dilution'],a:1,why:'They travel with the samples through the whole process.'},
  {q:'A non-persistent chemical with a half-life of hours is best measured in:',o:['Hair','Urine, with dilution correction','Adipose tissue','Teeth'],a:1,why:'Match matrix to exposure window.'},
  {q:'Haemoglobin adductomics is valuable because:',o:['It is cheap','Adducts persist for the ~120-day lifetime of the erythrocyte, recording reactive exposure long after the chemical has cleared','It needs no MS','It avoids contamination'],a:1,why:'A longer-lived record than any free metabolite.'},
  {q:'Two chemicals correlate at r = 0.9 and both associate with disease. The right conclusion is:',o:['Both are causal','Neither can be separated from the other; model the mixture','The stronger one is causal','Use a larger sample'],a:1,why:'Shared sources make individual attribution unjustified.'},
  {q:'In an untargeted exposomics study, roughly what share of reproducible features typically reach a confirmed identification?',o:['Most of them','A small minority','About half','All, with good software'],a:1,why:'The annotation gap is the field’s central limitation and must be reported.'},
  {q:'Why archive raw untargeted data?',o:['Regulatory requirement only','It enables retrospective suspect screening when a new chemical of concern emerges','To reduce storage costs','To improve mass accuracy'],a:1,why:'One of the strongest arguments for non-targeted acquisition.'}],
 resources:[
  {t:'NORMAN Network / SusDat',u:'https://www.norman-network.com/',d:'suspect lists and non-target screening resources'},
  {t:'EPA CompTox Chemicals Dashboard',u:'https://comptox.epa.gov/dashboard/',d:'chemical properties, toxicity and identifiers'},
  {t:'SIRIUS / CSI:FingerID',u:'https://bio.informatik.uni-jena.de/software/sirius/',d:'formula and structure annotation from MS/MS'},
  {t:'MetFrag',u:'https://msbi.ipb-halle.de/MetFrag/',d:'in-silico fragmentation against compound databases'},
  {t:'MassBank Europe',u:'https://massbank.eu/',d:'open spectral library'},
  {t:'GNPS',u:'https://gnps.ucsd.edu/',d:'molecular networking and spectral libraries'},
  {t:'Exposome-Explorer',u:'http://exposome-explorer.iarc.fr/',d:'database of dietary and pollutant biomarkers'},
  {t:'HHEAR',u:'https://hhearprogram.org/',d:'human health exposure analysis resource'},
  {t:'MetaboLights',u:'https://www.ebi.ac.uk/metabolights/',d:'data deposition for metabolomics and exposomics'}]
});
})();
