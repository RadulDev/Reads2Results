/* Module: LC-MS metabolomics */
(function(){
const R=window.R2R, esc=R.esc;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const EL={C:12,H:1.00782503207,N:14.0030740048,O:15.99491461956,P:30.97376163,S:31.97207100,Na:22.9897692809,K:38.96370668,Cl:34.96885268};
const E=0.00054857990946;
const parse=f=>{ const o={}; f.replace(/([A-Z][a-z]?)(\d*)/g,(m,e,n)=>{ if(e) o[e]=(o[e]||0)+(n?+n:1); }); return o; };
const mono=f=>Object.entries(parse(f)).reduce((s,[e,n])=>s+EL[e]*n,0);
const DB=[['Glucose','C6H12O6'],['Fructose','C6H12O6'],['Citric acid','C6H8O7'],['Glutamic acid','C5H9NO4'],['Glutamine','C5H10N2O3'],['Lactic acid','C3H6O3'],['Pyruvic acid','C3H4O3'],['Succinic acid','C4H6O4'],['Fumaric acid','C4H4O4'],['Malic acid','C4H6O5'],['Alanine','C3H7NO2'],['Serine','C3H7NO3'],['Leucine','C6H13NO2'],['Isoleucine','C6H13NO2'],['Phenylalanine','C9H11NO2'],['Tryptophan','C11H12N2O2'],['Tyrosine','C9H11NO3'],['Arginine','C6H14N4O2'],['Creatinine','C4H7N3O'],['Caffeine','C8H10N4O2'],['Uric acid','C5H4N4O3'],['Adenosine','C10H13N5O4'],['AMP','C10H14N5O7P'],['Glutathione (GSH)','C10H17N3O6S'],['Carnitine','C7H15NO3'],['Choline','C5H14NO'],['Kynurenine','C10H12N2O3'],['Taurine','C2H7NO3S'],['Hypoxanthine','C5H4N4O'],['Cholesterol','C27H46O']].map(([n,f])=>({n,f,m:mono(f)}));
const ADD=[{n:'[M+H]+',z:1,f:m=>m+EL.H-E,pol:'+'},{n:'[M+Na]+',z:1,f:m=>m+EL.Na-E,pol:'+'},{n:'[M+NH4]+',z:1,f:m=>m+EL.N+4*EL.H-E,pol:'+'},{n:'[M+K]+',z:1,f:m=>m+EL.K-E,pol:'+'},{n:'[M+H-H2O]+',z:1,f:m=>m+EL.H-E-(2*EL.H+EL.O),pol:'+'},{n:'[2M+H]+',z:1,f:m=>2*m+EL.H-E,pol:'+'},{n:'[M+2H]2+',z:2,f:m=>(m+2*(EL.H-E))/2,pol:'+'},{n:'[M-H]-',z:1,f:m=>m-EL.H+E,pol:'-'},{n:'[M+Cl]-',z:1,f:m=>m+EL.Cl+E,pol:'-'},{n:'[M+FA-H]-',z:1,f:m=>m+(EL.C+2*EL.H+2*EL.O)-EL.H+E,pol:'-'}];
R.metabMass={mono,EL,E};

/* ---- hero: LC-MS feature map ---- */
function featureHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(23); let t=0;
  const feats=Array.from({length:70},()=>({rt:0.05+rnd()*0.9,mz:0.05+rnd()*0.9,i:Math.pow(rnd(),2),iso:rnd()<0.4,add:rnd()<0.25}));
  const draw=()=>{ const k=(t%9000)/9000; const X=v=>60+v*440, Y=v=>320-v*260; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">An LC-MS run is a landscape of features: retention time × m/z × intensity</text>`;
    g+=`<rect x="60" y="60" width="440" height="260" fill="var(--panel2)" rx="6"/><text x="280" y="346" text-anchor="middle" font-size="12.5" fill="var(--mute)">retention time →</text><text x="40" y="190" transform="rotate(-90 40 190)" text-anchor="middle" font-size="12.5" fill="var(--mute)">m/z →</text>`;
    feats.forEach(f=>{ g+=`<ellipse cx="${X(f.rt)}" cy="${Y(f.mz)}" rx="6" ry="${2+f.i*3}" fill="var(--C)" opacity="${0.25+f.i*0.75}"/>`; if(f.iso&&k>0.35) g+=`<ellipse cx="${X(f.rt)}" cy="${Y(f.mz)-5}" rx="6" ry="2" fill="var(--A)" opacity="${0.3+f.i*0.5}"/>`; if(f.add&&k>0.6) g+=`<ellipse cx="${X(f.rt)}" cy="${Y(Math.min(0.98,f.mz+0.12))}" rx="6" ry="2.5" fill="var(--G)" opacity=".8"/><line x1="${X(f.rt)}" x2="${X(f.rt)}" y1="${Y(f.mz)}" y2="${Y(Math.min(0.98,f.mz+0.12))}" stroke="var(--G)" stroke-dasharray="2 2"/>`; });
    const scan=X(k); g+=`<line x1="${scan}" x2="${scan}" y1="60" y2="320" stroke="var(--T)" stroke-width="2" opacity=".7"/>`;
    g+=`<text x="530" y="90" font-size="13" fill="var(--ink)" font-weight="700">One metabolite → many features</text><text x="530" y="116" font-size="12.5" fill="var(--A)">■ ¹³C isotopes (+1.00336 Da)</text><text x="530" y="138" font-size="12.5" fill="var(--G)">■ adducts: [M+Na]⁺, [M+NH₄]⁺ …</text><text x="530" y="160" font-size="12.5" fill="var(--mute)">plus in-source fragments, dimers</text><text x="530" y="196" font-size="12.5" fill="var(--mute)">Thousands of features per sample;</text><text x="530" y="216" font-size="12.5" fill="var(--mute)">only a minority can be confidently</text><text x="530" y="236" font-size="12.5" fill="var(--mute)">identified — the central challenge</text><text x="530" y="256" font-size="12.5" fill="var(--mute)">of untargeted metabolomics.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- identification levels ---- */
function annot(el){
  const svg=stage(el,'0 0 800 300',260);
  const L=[['Level 1','Identified: matches an authentic standard (RT + MS2) run in the same lab','var(--A)'],['Level 2','Putatively annotated: MS2 matches a library (e.g. MoNA, GNPS, MassBank)','var(--C)'],['Level 3','Putative class: spectral or chemical-class evidence (e.g. CANOPUS)','var(--G)'],['Level 4','Unknown: a reproducible feature with m/z and RT only','var(--T)']];
  let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">Metabolomics Standards Initiative identification levels</text>`;
  L.forEach(([l,d,c],i)=>{ const w=320+i*110, x=(800-w)/2, y=48+i*52; g+=`<rect x="${x}" y="${y}" width="${w}" height="44" rx="8" fill="${c}" opacity=".22" stroke="${c}"/><text x="${x+14}" y="${y+27}" font-size="14" font-weight="700" fill="var(--ink)">${l}</text><text x="${x+90}" y="${y+27}" font-size="12.5" fill="var(--ink)">${d}</text>`; });
  g+=`<text x="400" y="272" text-anchor="middle" font-size="12.5" fill="var(--mute)">An exact mass alone (even at 1 ppm) matches many isomers, e.g. glucose, fructose, galactose and inositol all share C6H12O6.</text>`;
  svg.innerHTML=g;
}

/* ---- lab: adducts and mass search ---- */
function adductLab(el){
  el.innerHTML=`<div class="filters" id="at"><button class="on" data-t="calc">1 · Adduct calculator</button><button data-t="search">2 · Search an observed m/z</button></div><div id="ab"></div>`;
  let tab='calc';
  const calc=()=>{ const box=R.$('#ab',el); box.innerHTML=`<div class="simgrid"><div class="knobs"><label>Metabolite<select id="am">${DB.map((d,i)=>`<option value="${i}">${esc(d.n)} (${d.f})</option>`).join('')}<option value="custom">Custom formula…</option></select></label>
      <label id="acw" hidden>Formula<input type="text" id="acf" value="C6H12O6" spellcheck="false" style="font-family:var(--fm)"></label>
      <p class="note">Monoisotopic masses from element masses; adduct ions add or remove protons, sodium, ammonium, chloride or formate, accounting for the electron mass. The M+1 isotope peak relative height is ≈ 1.1% per carbon.</p><div class="stats" id="ast"></div></div>
      <div><div class="tbl" id="atab"></div></div></div>`;
    const paint=()=>{ const v=R.$('#am',box).value; R.$('#acw',box).hidden=v!=='custom'; const f=v==='custom'?R.$('#acf',box).value.replace(/[^A-Za-z0-9]/g,''):DB[+v].f; const p=parse(f);
      if(!Object.keys(p).length||Object.keys(p).some(e=>!(e in EL))){ R.$('#atab',box).innerHTML='<p class="note">Use elements C, H, N, O, P, S, Na, K, Cl, e.g. C9H11NO2.</p>'; return; }
      const m=mono(f); const nC=p.C||0;
      R.$('#ast',box).innerHTML=`<div class="stat"><b>${m.toFixed(5)}</b><span>monoisotopic neutral mass (Da)</span></div><div class="stat"><b>${(nC*1.07).toFixed(1)}%</b><span>expected M+1 / M (¹³C only)</span></div>`;
      R.$('#atab',box).innerHTML=`<table class="ref"><thead><tr><th>Ion</th><th>Mode</th><th style="text-align:right">m/z</th><th style="text-align:right">±5 ppm window</th></tr></thead><tbody>${ADD.map(a=>{ const mz=a.f(m); const w=mz*5e-6; return `<tr><td>${a.n}</td><td>${a.pol==='+'?'positive':'negative'}</td><td style="text-align:right;font-family:var(--fm)">${mz.toFixed(5)}</td><td style="text-align:right;font-family:var(--fm)">${(mz-w).toFixed(4)}–${(mz+w).toFixed(4)}</td></tr>`; }).join('')}</tbody></table>`; };
    R.$('#am',box).onchange=paint; R.$('#acf',box).oninput=paint; paint(); };
  const search=()=>{ const box=R.$('#ab',el); box.innerHTML=`<div class="simgrid"><div class="knobs"><label>Observed m/z<input type="text" id="sq" value="181.0707" style="font-family:var(--fm)"></label>
      <label>Ion mode<select id="sp"><option value="+">Positive</option><option value="-">Negative</option></select></label>
      <label><span>Mass tolerance <output></output></span><input type="range" id="st" min="1" max="30" value="5"></label>
      <p class="note">Searches the ${DB.length} example metabolites in this app against all adducts of the chosen polarity — a miniature of HMDB/METLIN mass search. Try 181.0707 (positive), 166.0863 (positive) or 191.0197 (negative).</p></div>
      <div><div class="tbl" id="sres"></div><div class="verdict" id="sv"></div></div></div>`;
    const st=R.$('#st',box); const paint=()=>{ st.parentNode.querySelector('output').textContent=st.value+' ppm'; const q=parseFloat(R.$('#sq',box).value); const pol=R.$('#sp',box).value; const tol=+st.value;
      if(!(q>0)){ R.$('#sres',box).innerHTML='<p class="note">Enter a number, e.g. 180.0863.</p>'; R.$('#sv',box).textContent=''; return; }
      const hits=[]; DB.forEach(d=>ADD.filter(a=>a.pol===pol).forEach(a=>{ const mz=a.f(d.m); const ppm=(q-mz)/mz*1e6; if(Math.abs(ppm)<=tol) hits.push({d,a,mz,ppm}); })); hits.sort((x,y)=>Math.abs(x.ppm)-Math.abs(y.ppm));
      R.$('#sres',box).innerHTML=hits.length?`<table class="ref"><thead><tr><th>Candidate</th><th>Formula</th><th>Ion</th><th style="text-align:right">Theoretical m/z</th><th style="text-align:right">Error (ppm)</th></tr></thead><tbody>${hits.map(h=>`<tr><td>${esc(h.d.n)}</td><td style="font-family:var(--fm)">${h.d.f}</td><td>${h.a.n}</td><td style="text-align:right;font-family:var(--fm)">${h.mz.toFixed(5)}</td><td style="text-align:right;font-family:var(--fm)">${h.ppm>=0?'+':''}${h.ppm.toFixed(2)}</td></tr>`).join('')}</tbody></table>`:'<p class="note">No candidates in this small list within tolerance.</p>';
      const forms=new Set(hits.map(h=>h.d.f)); R.$('#sv',box).innerHTML=hits.length>1&&forms.size<hits.length?'<b>Isomers share the same mass</b> (same formula). Mass alone cannot tell them apart — retention time against a standard and MS2 spectra are needed (MSI level 1–2).':hits.length>1?'Several formulas fit within the tolerance. Tighter mass accuracy, isotope patterns and MS2 narrow it down.':hits.length?'One candidate in this tiny list — real databases (HMDB, >200,000 entries) usually return many. Treat it as MSI level 4/3 until confirmed.':''; };
    R.$$('input,select',box).forEach(i=>i.addEventListener('input',paint)); paint(); };
  const paint=()=>tab==='calc'?calc():search();
  R.$('#at',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; tab=b.dataset.t; R.$$('#at button',el).forEach(x=>x.classList.toggle('on',x===b)); paint();}; paint();
}

R.register({
 id:'lcmsmet', title:'LC-MS metabolomics', short:'LC-MS metabolomics', track:'Proteomics & metabolomics', color:'var(--T)', level:'Intermediate', time:'≈ 5 hours', hero:'featureHero',
 tagline:'Measure small molecules: sample preparation and QC design, chromatography and ionisation, feature detection with XCMS/MZmine, drift correction, annotation by mass, isotopes, MS2 and in-silico tools, and pathway analysis.',
 overview:`<p>Metabolites — sugars, amino acids, lipids, nucleotides, drugs and their products — are the closest molecular read-out of phenotype. Liquid chromatography–mass spectrometry (LC-MS) measures thousands of them in a run, either <b>targeted</b> (known compounds, often with triple quadrupoles and standards) or <b>untargeted</b> (everything detectable, on high-resolution Orbitrap/Q-TOF instruments).</p>
 <p>Unlike proteomics there is no genome to predict the molecules, so <b>identification</b> is the hardest step: one compound yields many features (adducts, isotopes, fragments) and many compounds share a mass. Careful study design with pooled QC samples, blanks and internal standards determines whether the data can be trusted at all.</p>`,
 objectives:['Design a run with pooled QCs, blanks, internal standards and randomisation','Choose chromatography (RP, HILIC) and ionisation modes','Detect, align and group features with XCMS or MZmine 3','Filter features and correct signal drift using QC samples','Annotate with adducts, isotopes, MS2 libraries and in-silico tools; report MSI levels','Run statistics and pathway analysis (MetaboAnalyst, mummichog)'],
 concepts:[
  {title:'Study design and quality control',html:`<ul><li><b>Quench metabolism</b> immediately (cold methanol, liquid nitrogen); extraction solvent determines which classes you see (polar vs lipids).</li>
  <li><b>Internal standards</b> (isotope-labelled) spiked before extraction monitor recovery and instrument response.</li>
  <li><b>Pooled QC</b>: mix equal aliquots of all samples; inject repeatedly at the start (conditioning) and every 5–10 samples. QCs measure drift and precision.</li>
  <li><b>Blanks</b> (extraction and solvent) flag background and carry-over; <b>dilution series of the pooled QC</b> identify features that respond linearly to concentration.</li>
  <li><b>Randomise</b> injection order; record batch, plate position and date.</li></ul>`},
  {title:'Chromatography, ionisation and features',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Choice</th><th>Good for</th></tr></thead><tbody>
  <tr><td>Reversed-phase C18</td><td>Lipids and mid-to-non-polar metabolites</td></tr>
  <tr><td>HILIC</td><td>Polar metabolites: amino acids, sugars, nucleotides, organic acids</td></tr>
  <tr><td>Positive ESI</td><td>Amines, amino acids, lipids (forms [M+H]⁺, [M+Na]⁺, [M+NH₄]⁺)</td></tr>
  <tr><td>Negative ESI</td><td>Acids, phosphates, sugars ([M−H]⁻, [M+Cl]⁻, [M+FA−H]⁻)</td></tr></tbody></table></div>
  <p>Most labs run two or four combinations to cover the metabolome. MS2 is acquired by DDA (top-N, iterative exclusion) or DIA (SWATH, AIF) to support identification. Ion mobility adds collision cross-section (CCS) as an extra identifier.</p>`},
  {title:'Feature detection and alignment',html:`<ol><li>Convert vendor files to <b>mzML</b> (ProteoWizard msConvert, ThermoRawFileParser).</li><li><b>Peak picking</b>: centWave (XCMS) or ADAP (MZmine) finds chromatographic peaks in ROIs of stable m/z.</li><li><b>Retention-time alignment</b> across samples (Obiwarp, loess on anchor peaks).</li><li><b>Correspondence</b>: group peaks into features across samples.</li><li><b>Gap filling</b>: integrate signal where a feature was not detected.</li><li><b>Grouping</b> (CAMERA, MZmine ion identity networking): cluster isotopes, adducts and in-source fragments of the same compound by RT and peak-shape correlation.</li></ol>
  <p>Tune parameters (ppm, peak width, S/N) on QC samples; IPO or Autotuner help. MS-DIAL is a widely used all-in-one alternative.</p>`},
  {title:'Filtering, drift correction and normalisation',html:`<ul><li>Remove features with high RSD in pooled QCs (&gt; 20–30%), present in blanks at &gt; 10–30% of sample intensity, or not linear in the dilution series.</li>
  <li><b>Drift correction</b>: fit intensity vs injection order in QCs per feature (QC-RLSC loess, SERRF random forest) and correct samples; correct between batches.</li>
  <li><b>Sample normalisation</b> for biological dilution (urine: creatinine, osmolality or probabilistic quotient normalisation; cells: cell count or protein).</li>
  <li><b>Transform and scale</b> (log, Pareto/auto-scaling) before multivariate statistics; handle missing values (often below LOD: half-minimum or QRILC imputation).</li></ul>`},
  {title:'Annotation and identification',anim:'annot',caption:'Report how confident each annotation is; exact mass alone is level 4/3 evidence.',html:`<ul><li><b>Exact mass</b> (± 2–5 ppm) plus adduct rules → candidate formulas and database hits (HMDB, METLIN, KEGG, LIPID MAPS). Try the lab.</li>
  <li><b>Isotope pattern</b> narrows formulas (number of carbons from M+1, Cl/Br/S from M+2).</li>
  <li><b>MS2 spectral matching</b> against MoNA, MassBank, GNPS and NIST libraries (cosine/entropy similarity).</li>
  <li><b>In-silico</b>: SIRIUS (fragmentation trees + CSI:FingerID structure search, CANOPUS classes), MS-FINDER.</li>
  <li><b>Molecular networking</b> (GNPS/FBMN): spectra cluster by similarity, so a known compound annotates its unknown relatives.</li>
  <li><b>Level 1</b> requires an authentic standard measured under the same conditions (RT + MS2).</li></ul>`},
  {title:'Statistics and pathways',html:`<p>Univariate tests (t-test/limma with FDR) and multivariate models (PCA for QC and structure; PLS-DA/OPLS-DA with permutation tests and cross-validation, since they overfit easily). <b>MetaboAnalyst</b> covers most workflows. For pathways, map identified metabolites to KEGG/Reactome/SMPDB, or use <b>mummichog</b>, which tests pathway enrichment directly from m/z features without full identification, exploiting the collective behaviour of candidate matches. Integration with transcriptomics or proteomics: see the multi-omics module, and genome-scale metabolic models for flux interpretation.</p>`}
 ],
 workflow:{title:'Untargeted LC-MS metabolomics',steps:[
  {phase:'wet',name:'Quench & extract',tools:'cold MeOH/ACN/H2O, internal standards',in:'Cells / plasma / tissue',out:'Extracts',what:'Stop metabolism, extract with labelled internal standards; prepare pooled QC and blanks.'},
  {phase:'wet',name:'Run sequence',tools:'randomised worklist',in:'Extracts',out:'Injection order',what:'Blanks, QC conditioning, randomised samples with QCs every 5–10 injections, dilution series.',qc:'Balanced groups across the run.'},
  {phase:'raw',name:'LC-MS/MS acquisition',tools:'Orbitrap / Q-TOF, RP + HILIC',in:'Injection order',out:'Raw files',what:'Full-scan MS1 plus DDA/DIA MS2, in positive and negative mode.'},
  {phase:'pre',name:'Convert',tools:'msConvert, ThermoRawFileParser',in:'Raw files',out:'mzML',what:'Open, centroided files.'},
  {phase:'core',name:'Feature detection',tools:'XCMS, MZmine 3, MS-DIAL',in:'mzML',out:'Feature table',what:'Peak picking, RT alignment, correspondence, gap filling.'},
  {phase:'qc',name:'QC filtering & drift',tools:'QC-RLSC, SERRF',in:'Feature table',out:'Clean features',what:'Blank and RSD filters, drift and batch correction, dilution-linearity filter.',qc:'QC samples cluster tightly in PCA; median QC RSD < 15–20%.'},
  {phase:'pre',name:'Normalise & transform',tools:'PQN, log, Pareto',in:'Clean features',out:'Analysis matrix',what:'Correct biological dilution; transform and scale; impute below-LOD values.'},
  {phase:'core',name:'Annotate',tools:'CAMERA, GNPS, SIRIUS',in:'Analysis matrix',out:'Annotated features',what:'Adducts and isotopes, MS2 library matches, in-silico structures; assign MSI levels.'},
  {phase:'down',name:'Statistics',tools:'limma, MetaboAnalyst, OPLS-DA',in:'Annotated features',out:'Significant features',what:'FDR-controlled tests; validated multivariate models.'},
  {phase:'down',name:'Pathway analysis',tools:'mummichog, KEGG, SMPDB',in:'Significant features',out:'Pathways',what:'Enrichment from identified metabolites or directly from features.'},
  {phase:'out',name:'Confirm & deposit',tools:'standards, MetaboLights',in:'Pathways',out:'Results',what:'Confirm key metabolites with standards (level 1); deposit data and methods.'}]},
 codeIntro:'R with XCMS 4 (and MetaboAnnotation). <a href="https://nf-co.re/metaboigniter" target="_blank" rel="noopener">nf-core/metaboigniter</a> runs a full workflow with OpenMS.',
 code:[
  {title:'Feature detection with XCMS',lang:'r',code:'library(xcms); library(MsExperiment)\nfiles <- list.files("mzML", pattern = "mzML$", full.names = TRUE)\npd <- read.csv("sample_info.csv")                       # file, group, type (QC/sample/blank), order\nmse <- readMsExperiment(files, sampleData = pd)\nmse <- findChromPeaks(mse, param = CentWaveParam(ppm = 5, peakwidth = c(3, 30), snthresh = 5))\nmse <- refineChromPeaks(mse, MergeNeighboringPeaksParam(expandRt = 2))\nmse <- adjustRtime(mse, param = ObiwarpParam(binSize = 0.6))\nmse <- groupChromPeaks(mse, param = PeakDensityParam(sampleGroups = pd$group, bw = 3, minFraction = 0.4))\nmse <- fillChromPeaks(mse, param = ChromPeakAreaParam())\nfeat <- featureValues(mse, value = "into")\ndim(feat)'},
  {title:'QC-based filtering and drift correction',lang:'r',code:'qc <- pd$type == "QC"; blank <- pd$type == "blank"; smp <- pd$type == "sample"\nrsd <- apply(feat[, qc], 1, function(x) sd(x, na.rm = TRUE) / mean(x, na.rm = TRUE))\nblank_ratio <- rowMeans(feat[, blank], na.rm = TRUE) / rowMeans(feat[, smp], na.rm = TRUE)\nkeep <- rsd < 0.3 & (is.na(blank_ratio) | blank_ratio < 0.2)\nfeat <- feat[keep, ]\n\n# loess drift correction per feature fitted on QCs vs injection order\ncorrect <- function(y, order, isqc) {\n  fit <- loess(log2(y[isqc]) ~ order[isqc], span = 0.75)\n  trend <- predict(fit, newdata = order)\n  2^(log2(y) - trend + median(log2(y[isqc]), na.rm = TRUE))\n}\nfeat_c <- t(apply(feat, 1, correct, order = pd$order, isqc = qc))'},
  {title:'Exact-mass annotation and PCA',lang:'r',code:'library(MetaboAnnotation)\nfdef <- featureDefinitions(mse)\ntarget <- read.csv("hmdb_subset.csv")                 # name, formula, exactmass\npar <- Mass2MzParam(adducts = c("[M+H]+", "[M+Na]+", "[M+NH4]+"), ppm = 5)\nm <- matchValues(as.data.frame(fdef), target, param = par, mzColname = "mzmed")\nhead(matchedData(m)[whichQuery(m), c("mzmed", "target_name", "adduct", "ppm_error")])\n\npc <- prcomp(t(log2(feat_c[, smp | qc])), scale. = TRUE)\nplot(pc$x[, 1:2], col = factor(pd$type[smp | qc]), pch = 16)   # QCs should cluster tightly'},
  {title:'Monoisotopic masses in Python',lang:'python',code:'import re\nEL = {"C": 12.0, "H": 1.00782503207, "N": 14.0030740048, "O": 15.99491461956,\n      "P": 30.97376163, "S": 31.97207100, "Na": 22.9897692809, "Cl": 34.96885268}\nE = 0.00054857990946\ndef mono(f):\n    return sum(EL[e] * (int(n) if n else 1) for e, n in re.findall(r"([A-Z][a-z]?)(\\d*)", f))\nm = mono("C6H12O6")\nprint(f"M = {m:.5f}  [M+H]+ = {m + EL[\'H\'] - E:.5f}  [M-H]- = {m - EL[\'H\'] + E:.5f}  [M+Na]+ = {m + EL[\'Na\'] - E:.5f}")',out:'M = 180.06339  [M+H]+ = 181.07066  [M-H]- = 179.05611  [M+Na]+ = 203.05261'}],
 sim:'adductLab', simTitle:'Lab: from formula to m/z and back', simIntro:'Tab 1 computes accurate m/z values for common adducts of a metabolite or any formula you type. Tab 2 searches an observed m/z against a small built-in list, showing why exact mass alone rarely identifies a compound.',
 sims:{adductLab}, anims:{featureHero,annot},
 pitfalls:[
  {t:'No pooled QCs',d:'Without QCs you cannot measure drift or precision, or filter unreliable features.'},
  {t:'Calling features "metabolites"',d:'Most features are adducts, isotopes, fragments or background. Group them and report MSI levels.'},
  {t:'Overfitted PLS-DA',d:'PLS-DA separates random groups with thousands of features. Use permutation tests and cross-validation.'},
  {t:'Ignoring sample dilution',d:'Urine and tissue extracts vary in concentration; normalise (PQN, creatinine) before comparing.'},
  {t:'Batch confounded with groups',d:'Long runs drift. Randomise and correct with QCs.'},
  {t:'Mass-only pathway claims',d:'Pathways built on putative annotations inherit their uncertainty; mummichog accounts for it, plain ORA does not.'}],
 practice:{intro:'Untargeted metabolomics produces thousands of features, of which a minority are real, a smaller minority are identifiable, and a smaller minority still are what the software named them.',dos:['<b>Quench and extract consistently and quickly</b>; metabolite turnover is seconds.','<b>Randomise injection order and interleave pooled QC samples</b> every 5–10 injections.','<b>Run blanks at every level</b> (solvent, extraction, process) and filter features by blank ratio.','<b>Filter on QC coefficient of variation</b> (commonly <20–30%) and detection rate, and report how many features each filter removed.','<b>Correct signal drift</b> with QC-based methods (LOESS, SERRF) and show before/after PCA.','<b>Report annotation confidence levels</b> (Schymanski/MSI) for every named compound.','<b>Use authentic standards</b> for anything the conclusions rest on.','<b>Deposit raw data</b> in MetaboLights or Metabolomics Workbench.'],donts:['<b>Don\'t name a compound from accurate mass alone.</b>','<b>Don\'t ignore adducts, isotopes and in-source fragments</b> — one metabolite produces many features.','<b>Don\'t compare intensities across batches without drift correction.</b>','<b>Don\'t run pathway enrichment on a list of putative annotations</b> and present it as metabolic insight.','<b>Don\'t use the whole feature table as the multiple-testing universe after cherry-picking.</b>','<b>Don\'t interpret a fold change without checking the feature is above the blank.</b>'],recovery:[{s:'PCA shows a trajectory following injection order',c:'Instrument drift.',f:'Apply QC-based drift correction and re-plot; if QC samples themselves drift apart, the run needs repeating.'},{s:'Hundreds of features correlate perfectly with one another',c:'Adducts, isotopologues and fragments of the same metabolite.',f:'Group features with CAMERA/MS-DIAL annotation before statistics; report compounds, not features.'},{s:'A \'significant\' metabolite is also high in the blanks',c:'Contamination (plasticisers, PEGs, solvent impurities).',f:'Apply a blank-ratio filter before testing.'},{s:'Annotation differs between tools',c:'Different libraries and scoring.',f:'Report the level of confidence rather than a single name; confirm with a standard.'},{s:'Large batch effect between two acquisition blocks',c:'Column change, mobile-phase batch, or recalibration.',f:'Include batch in the model and confirm the biological effect survives; QC samples spanning both blocks are essential.'}],rules:'<b>Features are not compounds, and names are not identifications.</b> Report annotation level, QC CV and blank filtering with every result.'},
 quiz:[
  {q:'What are pooled QC samples used for?',o:['Increasing sample size','Measuring and correcting instrument drift and filtering imprecise features','Identifying unknowns','Calibrating m/z only'],a:1,why:'Identical repeated injections reveal drift and per-feature variability.'},
  {q:'Glucose and fructose produce the same [M+H]+ m/z. How can they be distinguished?',o:['Higher mass accuracy','Retention time against standards and MS2 spectra','Isotope pattern','Negative mode only'],a:1,why:'Isomers have identical formulas; only separation and fragmentation distinguish them.'},
  {q:'A feature is detected at similar intensity in extraction blanks. You should…',o:['Keep it as a biomarker','Remove it as background/contamination','Impute it','Log-transform it'],a:1,why:'Blank-ratio filters remove non-biological signal.'},
  {q:'Which annotation level requires an authentic chemical standard?',o:['Level 1','Level 2','Level 3','Level 4'],a:0,why:'Level 1 = confirmed identity with standard under identical conditions.'},
  {q:'The M+1 peak is ~20% of the monoisotopic peak. Approximately how many carbons?',o:['~6','~18','~40','~100'],a:1,why:'About 1.1% per carbon: 20 / 1.1 ≈ 18.'},
  {q:'What does mummichog do?',o:['Peak picking','Pathway enrichment directly from m/z features with ambiguous annotations','Drift correction','Deconvolution'],a:1,why:'It leverages collective pathway activity to resolve uncertain matches.'}],
 resources:[
  {t:'XCMS',u:'https://bioconductor.org/packages/xcms/',d:'LC-MS preprocessing in R'},
  {t:'MZmine 3',u:'https://mzmine.github.io/',d:'feature detection and ion identity networking'},
  {t:'GNPS',u:'https://gnps.ucsd.edu/',d:'molecular networking and spectral libraries'},
  {t:'SIRIUS',u:'https://bio.informatik.uni-jena.de/software/sirius/',d:'formula and structure annotation'},
  {t:'MetaboAnalyst',u:'https://www.metaboanalyst.ca/',d:'statistics and pathways'},
  {t:'HMDB',u:'https://hmdb.ca/',d:'human metabolome database'},
  {t:'nf-core/metaboigniter',u:'https://nf-co.re/metaboigniter',d:'Nextflow metabolomics pipeline'},
  {t:'Galaxy metabolomics training',u:'https://training.galaxyproject.org/training-material/topics/metabolomics/',d:'W4M workflows'}]
});
})();
