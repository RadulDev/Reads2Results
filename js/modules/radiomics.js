/* Module: Radiomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: pipeline ---- */
function radHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12500)/2500);
    const L=['A clinical image already contains quantitative data','Segment the region of interest','Resample and discretise — these choices change the numbers','Extract shape, intensity and texture features','Select, model, and validate externally — or do not believe it'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(19);
    const cx=250, cy=190;
    if(ph<=3){ g+=`<rect x="110" y="80" width="280" height="220" rx="8" fill="#111827" opacity=".92"/>`;
      for(let i=0;i<900;i++){ const x=112+rnd()*276, y=82+rnd()*216;
        const d=Math.hypot(x-cx,y-cy); const v=d<62?0.35+rnd()*0.6:0.08+rnd()*0.22;
        g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="4" height="4" fill="rgba(255,255,255,${v.toFixed(2)})"/>`; } }
    if(ph>=1&&ph<=3) g+=`<ellipse cx="${cx}" cy="${cy}" rx="64" ry="58" fill="none" stroke="var(--A)" stroke-width="3"/>`;
    if(ph===2){ for(let i=-4;i<=4;i++){ g+=`<line x1="${cx-70}" y1="${cy+i*15}" x2="${cx+70}" y2="${cy+i*15}" stroke="var(--A)" stroke-width="0.8" opacity=".55"/><line x1="${cx+i*15}" y1="${cy-70}" x2="${cx+i*15}" y2="${cy+70}" stroke="var(--A)" stroke-width="0.8" opacity=".55"/>`; }
      g+=`<text x="430" y="170" font-size="13" fill="var(--ink)">resample to isotropic voxels</text><text x="430" y="196" font-size="13" fill="var(--ink)">discretise intensities into bins</text><text x="430" y="226" font-size="12.5" fill="var(--T)">bin width changes every texture feature</text>`; }
    if(ph>=3){ const F=[['shape','volume, sphericity, surface-to-volume'],['first order','mean, entropy, skewness, kurtosis'],['GLCM','contrast, correlation, homogeneity'],['GLRLM / GLSZM','run and zone size distributions'],['filtered','wavelet, Laplacian-of-Gaussian versions of all of the above']];
      F.forEach(([n,d],i)=>{ const y=84+i*46; const x=ph===3?430:160;
        g+=`<rect x="${x}" y="${y}" width="140" height="32" rx="7" fill="var(--panel2)" stroke="var(--line)"/><text x="${x+70}" y="${y+21}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${n}</text><text x="${x+152}" y="${y+21}" font-size="12" fill="var(--mute)">${d}</text>`; }); }
    if(ph===4) g+=`<text x="160" y="320" font-size="13" fill="var(--T)">1,000+ features from 80 patients: the modelling problem is overfitting, not feature extraction</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- what shifts features ---- */
function shifts(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Scanner and protocol','Different vendors, reconstruction kernels, tube current and slice thickness shift texture features substantially — often more than the biology being studied. ComBat-style harmonisation or restricting to a single protocol are the usual answers.','var(--T)'],
   ['Voxel size','Texture features depend on the physical size of a voxel. Resample to isotropic spacing before extraction, and report the target spacing.','var(--A)'],
   ['Discretisation bin width','Grey-level matrices need binned intensities. Fixed bin width versus fixed bin count give different values and different stability; this single parameter can change a feature\u2019s rank order between patients.','var(--C)'],
   ['Segmentation variability','Two radiologists rarely draw the same contour. Shape features are relatively robust; many texture features are not. Test with repeat or perturbed segmentations.','var(--G)'],
   ['Contrast timing and motion','Enhancement phase, breathing and cardiac motion alter intensity statistics. Record phase; exclude motion-degraded studies rather than modelling them.','var(--mute)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(23+cur*11);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    g+=`<text x="100" y="66" font-size="12.5" fill="var(--mute)">the same tumour, measured twice under different conditions</text>`;
    const feats=['sphericity','entropy','GLCM contrast','GLCM correlation','GLSZM zone entropy','wavelet HHL energy'];
    const inst=[[0.02,0.05,0.42,0.38,0.55,0.61],[0.01,0.03,0.30,0.26,0.34,0.44],[0.01,0.22,0.48,0.41,0.52,0.58],[0.06,0.12,0.36,0.33,0.47,0.56],[0.02,0.18,0.28,0.24,0.31,0.37]][cur];
    feats.forEach((f,i)=>{ const y=94+i*34; const d=inst[i];
      g+=`<text x="250" y="${y+12}" text-anchor="end" font-size="12.5" fill="var(--ink)">${f}</text>`;
      g+=`<line x1="262" y1="${y+6}" x2="700" y2="${y+6}" stroke="var(--line)"/>`;
      const x1=330+rnd()*40, x2=x1+d*330;
      g+=`<circle cx="${x1}" cy="${y+6}" r="5.5" fill="var(--mute)"/><circle cx="${x2}" cy="${y+6}" r="5.5" fill="${c}"/>`;
      g+=`<line x1="${x1}" y1="${y+6}" x2="${x2}" y2="${y+6}" stroke="${c}" stroke-width="2.5"/>`;
      g+=`<text x="710" y="${y+10}" font-size="11" fill="${d>0.3?'var(--T)':'var(--mute)'}">${d>0.3?'unstable':'stable'}</text>`; });
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: feature stability and what it does to a model ---- */
function stabLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Features extracted <output></output></span><input type="range" id="rf" min="50" max="2000" step="50" value="1200"></label>
   <label><span>Patients <output></output></span><input type="range" id="rn" min="20" max="500" step="10" value="90"></label>
   <label><span>Segmentation / scanner variability <output></output></span><input type="range" id="rv" min="0" max="100" value="45"></label>
   <label><span>Truly informative features <output></output></span><input type="range" id="ri" min="0" max="40" value="6"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="rs" style="min-height:0;width:18px;height:18px"> Filter to stable features first (ICC ≥ 0.80)</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="rh" style="min-height:0;width:18px;height:18px"> Harmonise across scanners (ComBat)</label>
   <button id="rb">Resample</button>
   <p class="note">Univariate screening then a small model, evaluated on held-out patients. Apparent performance is measured on the data used for selection; validation performance is not.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="rp"></svg></div><div class="stats" id="rst"></div><div class="verdict" id="rvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='rv'?'%':''); i.addEventListener('input',f); f();});
  let seed=3;
  const paint=()=>{ const P=+R.$('#rf',el).value, N=+R.$('#rn',el).value, varb=+R.$('#rv',el).value/100,
      nInf=+R.$('#ri',el).value, filt=R.$('#rs',el).checked, harm=R.$('#rh',el).checked;
    const rnd=R.rng(seed*37);
    /* each feature has an ICC drawn from a distribution shaped by variability */
    const icc=[]; for(let j=0;j<P;j++){ const base=1-varb*(0.25+rnd()*1.3); icc.push(Math.max(0.02,Math.min(0.99,base))); }
    /* informative features carry signal, but only the retained (stable) part transfers */
    const eff=[]; for(let j=0;j<P;j++) eff.push(j<nInf?0.55+rnd()*0.5:0);
    const harmGain=harm?0.12:0;
    const effIcc=icc.map(v=>Math.min(0.99,v+harmGain));
    const pool=[]; for(let j=0;j<P;j++) if(!filt||effIcc[j]>=0.80) pool.push(j);
    /* univariate screen on the training data: noise features can win by chance */
    const nTrain=Math.round(N*0.7), nTest=N-nTrain;
    const score=pool.map(j=>{ const signal=eff[j]*effIcc[j];                      // only reliable variance carries signal
      const noise=Math.abs(R.gauss(rnd))/Math.sqrt(Math.max(nTrain,2))*2.4;
      return {j,stat:signal+noise,signal}; });
    score.sort((a,b)=>b.stat-a.stat);
    const K=Math.min(10,score.length);
    const chosen=score.slice(0,K);
    const trueSignal=chosen.reduce((a,c)=>a+c.signal,0);
    const chance=chosen.reduce((a,c)=>a+(c.stat-c.signal),0);
    /* apparent AUC uses selection noise; validation AUC only true signal, attenuated by instability */
    const logistic=x=>1/(1+Math.exp(-x));
    const appAuc=Math.min(0.99,0.5+0.5*logistic((trueSignal+chance)*1.1-1.2));
    const valAuc=Math.max(0.42,Math.min(0.97,0.5+0.5*logistic(trueSignal*1.1-1.2)-0.02));
    const nStable=effIcc.filter(v=>v>=0.80).length;
    const svg=R.$('#rp',el), W=svg.parentNode.clientWidth||520, H=280;
    /* ICC histogram */
    const bins=new Array(20).fill(0); effIcc.forEach(v=>bins[Math.min(19,Math.floor(v*20))]++);
    const mx=Math.max(...bins);
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">distribution of feature reliability (ICC between repeat measurements)</text>`;
    const bw=(W-80)/20;
    bins.forEach((v,i)=>{ const x=56+i*bw; const stable=(i+0.5)/20>=0.8;
      g+=`<rect x="${x}" y="${120-v/mx*96}" width="${bw-2}" height="${v/mx*96}" rx="2" fill="${stable?'var(--A)':'var(--mute)'}" opacity="${stable?0.9:0.45}"/>`; });
    g+=`<line x1="50" y1="120" x2="${W-20}" y2="120" stroke="var(--line)"/>`;
    g+=`<line x1="${56+16*bw}" y1="20" x2="${56+16*bw}" y2="124" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${56+16*bw-5}" y="32" text-anchor="end" font-size="11" fill="var(--ink)">ICC 0.80</text>`;
    [0,0.5,1].forEach(v=>g+=`<text x="${56+v*20*bw}" y="138" text-anchor="middle" font-size="10.5" fill="var(--mute)">${v}</text>`);
    /* AUC comparison */
    const AX=v=>70+(v-0.4)/0.6*(W-130);
    g+=`<text x="16" y="176" font-size="12" fill="var(--mute)">model performance</text>`;
    g+=`<line x1="70" y1="232" x2="${W-60}" y2="232" stroke="var(--line)"/>`;
    [0.5,0.6,0.7,0.8,0.9,1.0].forEach(v=>g+=`<line x1="${AX(v)}" y1="228" x2="${AX(v)}" y2="236" stroke="var(--line)"/><text x="${AX(v)}" y="252" text-anchor="middle" font-size="10.5" fill="var(--mute)">${v.toFixed(1)}</text>`);
    g+=`<circle cx="${AX(appAuc)}" cy="206" r="8" fill="var(--T)"/><text x="${AX(appAuc)}" y="198" text-anchor="middle" font-size="11.5" fill="var(--T)">apparent ${appAuc.toFixed(2)}</text>`;
    g+=`<circle cx="${AX(valAuc)}" cy="206" r="8" fill="var(--A)"/><text x="${AX(valAuc)}" y="${valAuc<appAuc-0.06?'198':'226'}" text-anchor="middle" font-size="11.5" fill="var(--A)">validation ${valAuc.toFixed(2)}</text>`;
    g+=`<line x1="${AX(0.5)}" y1="186" x2="${AX(0.5)}" y2="226" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${AX(0.5)}" y="268" text-anchor="middle" font-size="10.5" fill="var(--mute)">chance</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#rst',el).innerHTML=`<div class="stat"><b>${nStable}/${P}</b><span>features with ICC ≥ 0.80</span></div><div class="stat"><b>${(P/Math.max(nTrain,1)).toFixed(1)}</b><span>features per training patient</span></div><div class="stat"><b>${appAuc.toFixed(2)}</b><span>apparent AUC</span></div><div class="stat"><b>${valAuc.toFixed(2)}</b><span>held-out AUC</span></div>`;
    let v='';
    if(P/nTrain>5) v+=`<b>${(P/nTrain).toFixed(0)} features per training patient.</b> With this ratio, univariate screening will always find features that look predictive by chance alone, which is why apparent performance (${appAuc.toFixed(2)}) exceeds held-out performance (${valAuc.toFixed(2)}). Feature selection must sit <i>inside</i> the cross-validation loop — see the machine-learning module for what happens when it does not. `;
    if(!filt&&varb>0.3) v+=`<b>${P-nStable} of ${P} features are unreliable</b> (ICC below 0.80) yet they are all eligible for selection. An unstable feature cannot carry signal to a new scanner, so a model built on them validates poorly even when the biology is real. Filter on reliability before selection, using repeat scans or perturbed segmentations. `;
    if(filt&&nStable<30) v+='Filtering has left very few features. That is uncomfortable but honest: it reflects how much of the extracted data is measurement artefact under these conditions. ';
    if(harm) v+='<b>Harmonisation</b> (ComBat and variants) removes scanner-related differences and raises reliability — but it needs the scanner recorded for every scan, must not be fitted using the outcome, and cannot fix a protocol that destroyed the signal. ';
    if(nInf===0) v+='<b>With no informative features at all</b>, apparent performance is still above chance. That number is entirely selection noise. ';
    if(!v) v=`Validation AUC ${valAuc.toFixed(2)}. For a radiomics model to be credible it needs external validation on an independent cohort with different scanners, a reported Radiomics Quality Score, and TRIPOD- or CLAIM-compliant reporting — internal cross-validation is necessary and nowhere near sufficient.`;
    R.$('#rvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  R.$('#rb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#rp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'radiomics', title:'Radiomics & radiogenomics', short:'Radiomics', track:'Phenotypes & imaging', color:'var(--A)', level:'Advanced', time:'≈ 3 hours', hero:'radHero',
 tagline:'Quantitative features from clinical images: segmentation, resampling and discretisation, IBSI-compliant extraction, feature reliability, harmonisation across scanners, honest modelling, and linking image phenotype to molecular subtype.',
 overview:`<p>Radiomics treats a clinical image as data rather than a picture: hundreds to thousands of shape, intensity and texture features extracted from a region of interest, then modelled against an outcome or a molecular phenotype. The appeal is obvious — the images already exist, cover the whole tumour rather than one biopsy, and can be repeated over time.</p>
 <p>The field's problem is equally obvious and worth stating plainly: enormous feature counts, small cohorts, features that shift with scanner and protocol, and a literature with a poor replication record. The technical craft is therefore mostly about <b>reliability and validation</b>, not about extracting more features.</p>`,
 objectives:['Build an IBSI-compliant extraction pipeline','Explain how resampling and discretisation change feature values','Measure feature reliability and filter on it','Harmonise across scanners without leaking the outcome','Model with selection inside cross-validation and validate externally','Report to TRIPOD/CLAIM standards and assess quality with RQS'],
 concepts:[
  {title:'The pipeline, and where it leaks',html:`<ol><li><b>Acquisition</b> — the dominant source of variability, and usually fixed by the time you see the data. Record vendor, kernel, kVp/mAs, slice thickness, field strength, sequence, contrast phase.</li>
  <li><b>Segmentation</b> — manual, semi-automatic or deep learning (nnU-Net and similar). Variability here propagates into every feature.</li>
  <li><b>Preprocessing</b> — resample to isotropic voxels, optionally apply filters (wavelet, Laplacian-of-Gaussian), normalise intensities (essential for MRI, which has no absolute scale; CT Hounsfield units are already quantitative).</li>
  <li><b>Discretisation</b> — bin intensities for the grey-level matrices. <b>Fixed bin width</b> or <b>fixed bin count</b> changes values and stability; fixed bin width is generally preferred for quantitative modalities, fixed bin count for arbitrary-scale ones.</li>
  <li><b>Extraction</b> — shape, first-order statistics, GLCM, GLRLM, GLSZM, NGTDM, GLDM, plus every one of them recomputed on filtered images, which is how feature counts reach the thousands.</li>
  <li><b>Modelling</b> — selection, training, validation.</li></ol>
  <div class="key"><b>IBSI</b> (Image Biomarker Standardisation Initiative) defines feature nomenclature and reference values so that two implementations agree. Use IBSI-compliant software (PyRadiomics, LIFEx, MIRP, CERR) and report compliance — without it, your "GLCM contrast" and someone else's may be different quantities.</div>`},
  {title:'What shifts features',anim:'shifts',caption:'Five sources of variation that are not biology. Shape features survive most of them; texture features often do not.',html:`<ul><li><b>Scanner and reconstruction</b>: vendor, kernel and dose change texture features, sometimes by more than the disease effect being studied.</li>
  <li><b>Voxel size</b>: texture is defined on a voxel grid, so physical spacing matters. Resample to a declared isotropic spacing.</li>
  <li><b>Discretisation</b>: one parameter that changes every grey-level feature.</li>
  <li><b>Segmentation</b>: inter-observer variability is substantial; shape features are comparatively robust, many texture features are not.</li>
  <li><b>Contrast and motion</b>: enhancement phase and breathing alter intensity statistics; record phase and exclude degraded studies.</li>
  <li><b>MRI specifically</b> has no absolute intensity scale, so normalisation (z-score within the region, histogram matching, or a reference tissue) is mandatory and is itself a choice that affects results.</li></ul>`},
  {title:'Reliability: measure it before modelling',html:`<p>A feature that does not reproduce cannot generalise, however predictive it looks in one cohort.</p>
  <ul><li><b>Test–retest</b>: the gold standard where repeat scans exist (the RIDER lung CT collection is a widely used public resource).</li>
  <li><b>Inter-observer</b>: several segmentations of the same lesion.</li>
  <li><b>Perturbation</b>: synthetically rotate, translate, add noise, or erode/dilate contours and recompute. Cheap, requires no extra data, and correlates well with true repeatability.</li>
  <li><b>Metric</b>: intraclass correlation coefficient; ICC ≥ 0.75 is a common floor and ≥ 0.90 a strict one. Report the ICC form used — they are not interchangeable.</li>
  <li><b>Filter before selection.</b> Keeping unstable features in the pool guarantees that some of them win the selection lottery, and those are exactly the ones that fail externally — as the lab demonstrates.</li></ul>`},
  {title:'Harmonisation',html:`<ul><li><b>Prospective standardisation</b> is best: one protocol, one reconstruction, phantom calibration. Rarely available retrospectively.</li>
  <li><b>ComBat</b> (borrowed from microarray batch correction) is the standard retrospective tool, with variants: parametric/non-parametric, with covariate protection (M-ComBat, nested ComBat for multiple batch variables).</li>
  <li><b>Critical caution</b>: never fit harmonisation using the outcome, and never fit it on training and test data together in a way that leaks test information. If scanner and outcome are confounded — one hospital scans the sicker patients — harmonisation removes the signal along with the batch effect, and no method can separate them.</li>
  <li><b>Alternatives</b>: restrict to one protocol, include scanner as a covariate, use features demonstrated to be robust to acquisition, or use image-level harmonisation (style transfer, generative models) with appropriate scepticism.</li>
  <li><b>Phantoms</b> (credence cartridge, 3D-printed textured phantoms) quantify scanner effects directly and are the most interpretable approach where feasible.</li></ul>`},
  {title:'Modelling without fooling yourself',html:`<p>Radiomics is a high-dimension, low-sample-size problem, and the generic machine-learning module covers the mechanics. The radiomics-specific points:</p>
  <ul><li><b>Features per patient</b> is the number to quote. A thousand features and ninety patients is not a modelling problem, it is a selection-noise problem.</li>
  <li><b>Everything inside the loop</b>: reliability filtering can use repeat scans (outcome-free, so it may precede), but correlation pruning, univariate screening, scaling and harmonisation that uses the data must sit inside cross-validation.</li>
  <li><b>Clinical baseline</b>: compare against stage, size, age and the existing clinical model. A radiomics signature that does not beat tumour volume is not a finding.</li>
  <li><b>External validation</b> on a cohort from different scanners and institutions is the only convincing evidence. Report calibration, not just discrimination, and decision-curve analysis if the claim is clinical utility.</li>
  <li><b>Deep learning radiomics</b> learns features end to end, needs more data, and inherits every one of these problems plus reduced interpretability. Saliency maps are not explanations.</li>
  <li><b>Reporting</b>: the <b>Radiomics Quality Score</b>, TRIPOD (prediction models), CLAIM (AI in medical imaging), and the IBSI checklist. Deposit code and feature definitions.</li></ul>`},
  {title:'Radiogenomics',html:`<p>Linking image phenotype to molecular phenotype — correlating features with mutation status, expression subtype or immune infiltration.</p>
  <ul><li><b>The appeal</b>: imaging covers the whole lesion, including regions a biopsy misses, and is repeatable non-invasively. Intratumoural heterogeneity (habitat imaging) is a genuinely image-specific contribution.</li>
  <li><b>Public resources</b>: TCIA hosts imaging matched to TCGA molecular data, with established collections for glioma, lung and other sites.</li>
  <li><b>The statistical trap</b>: many features against many molecular variables is a vast multiple-testing surface. Pre-specify, correct properly, and validate in an independent cohort.</li>
  <li><b>Biological plausibility helps but does not substitute for validation</b>: necrosis, enhancement and perfusion have real correlates, and a feature that behaves as physiology predicts is more believable than one that does not.</li>
  <li><b>Delta-radiomics</b> — change in features between timepoints — is often more informative and more robust than single-timepoint values, because each patient serves as their own control.</li></ul>`}
 ],
 workflow:{title:'Radiomics study',steps:[
  {phase:'pre',name:'Define the question and cohort',tools:'—',in:'Clinical question',out:'Protocol',what:'Pre-specify the outcome, the clinical baseline model, and the validation cohort before looking at features.',qc:'Sample size relative to intended feature count.'},
  {phase:'pre',name:'Curate images and metadata',tools:'DICOM tools, TCIA',in:'PACS/archive',out:'Curated images',what:'Record vendor, kernel, slice thickness, sequence, contrast phase for every study; these become covariates.'},
  {phase:'pre',name:'Segment',tools:'manual, nnU-Net, 3D Slicer, ITK-SNAP',in:'Images',out:'Masks',what:'Document who segmented and how; keep repeat or perturbed segmentations for reliability testing.',qc:'Inter-observer agreement on a subset.'},
  {phase:'pre',name:'Preprocess',tools:'SimpleITK, PyRadiomics settings',in:'Images + masks',out:'Standardised volumes',what:'Resample to isotropic spacing; normalise MRI intensities; choose and declare discretisation.',cmd:'# pyradiomics params.yaml\nsetting:\n  resampledPixelSpacing: [1, 1, 1]\n  interpolator: sitkBSpline\n  binWidth: 25\n  normalize: false          # true, with normalizeScale, for MRI\n  geometryTolerance: 1e-5\nimageType:\n  Original: {}\n  Wavelet: {}\n  LoG: {sigma: [1.0, 3.0, 5.0]}'},
  {phase:'core',name:'Extract features',tools:'PyRadiomics, MIRP, LIFEx, CERR',in:'Standardised volumes',out:'Feature matrix',what:'IBSI-compliant extraction; record software version and full parameter file.',cmd:'pyradiomics images_masks.csv -p params.yaml -o features.csv -f csv --jobs 8'},
  {phase:'qc',name:'Assess reliability',tools:'repeat scans, perturbation, ICC',in:'Feature matrix',out:'Stable feature set',what:'Compute ICC from test-retest or perturbed segmentations; keep features above a declared threshold.',cmd:'Rscript -e \'library(irr); icc_vals <- apply(array(c(f1, f2), dim=c(nrow(f1), ncol(f1), 2)), 2, function(m) icc(m, model="twoway", type="agreement", unit="single")$value); sum(icc_vals >= 0.8)\''},
  {phase:'qc',name:'Harmonise',tools:'ComBat (neuroCombat, ez.combat)',in:'Stable features',out:'Harmonised features',what:'Scanner as batch, biological covariates protected; never use the outcome to fit it.',cmd:'Rscript -e \'library(neuroCombat); out <- neuroCombat(dat=t(feat), batch=meta$scanner, mod=model.matrix(~ age + sex, meta)); harm <- t(out$dat.combat)\''},
  {phase:'core',name:'Model',tools:'glmnet, caret/tidymodels, scikit-learn',in:'Harmonised features',out:'Model',what:'Selection and scaling inside cross-validation; compare against the clinical baseline.'},
  {phase:'qc',name:'Internal validation',tools:'repeated nested CV, bootstrap optimism',in:'Model',out:'Honest internal estimate',what:'Report discrimination and calibration, with confidence intervals.'},
  {phase:'down',name:'External validation',tools:'independent cohort',in:'Model',out:'Generalisation estimate',what:'Different institution and scanners; recalibration may be needed and should be reported.'},
  {phase:'out',name:'Report',tools:'RQS, TRIPOD, CLAIM, IBSI checklist',in:'Results',out:'Publication',what:'Full parameter files, code, feature definitions, and the acquisition metadata that makes replication possible.'}]},
 codeIntro:'IBSI-compliant extraction, reliability testing by perturbation, and a modelling loop that does not leak.',
 code:[
  {title:'Extract features reproducibly',lang:'python',code:'from radiomics import featureextractor\nimport SimpleITK as sitk, pandas as pd, radiomics, logging\n\nradiomics.logger.setLevel(logging.ERROR)\n\nparams = {\n    "setting": {"resampledPixelSpacing": [1, 1, 1], "interpolator": "sitkBSpline",\n                "binWidth": 25, "label": 1, "geometryTolerance": 1e-5},\n    "imageType": {"Original": {}, "Wavelet": {}, "LoG": {"sigma": [1.0, 3.0, 5.0]}},\n    "featureClass": {"shape": [], "firstorder": [], "glcm": [], "glrlm": [],\n                     "glszm": [], "ngtdm": [], "gldm": []},\n}\next = featureextractor.RadiomicsFeatureExtractor(params)\n\nrows = []\nfor _, c in pd.read_csv("cases.csv").iterrows():\n    img, msk = sitk.ReadImage(c.image), sitk.ReadImage(c.mask)\n    r = ext.execute(img, msk)\n    rows.append({"id": c.id, **{k: v for k, v in r.items() if not k.startswith("diagnostics_")}})\n\nfeat = pd.DataFrame(rows).set_index("id")\nprint(feat.shape, "features per case")\nprint("pyradiomics", radiomics.__version__)   # version belongs in the methods section',note:'Save params.yaml alongside the results. "PyRadiomics default settings" is not a reproducible description.'},
  {title:'Reliability by perturbation — no repeat scans needed',lang:'python',code:'import numpy as np, SimpleITK as sitk, pandas as pd\n\ndef perturb(img, mask, seed):\n    rng = np.random.default_rng(seed)\n    tx = sitk.Euler3DTransform()\n    tx.SetCenter(img.TransformContinuousIndexToPhysicalPoint(\n        [(s - 1) / 2 for s in img.GetSize()]))\n    tx.SetRotation(*rng.normal(0, np.deg2rad(3), 3))\n    tx.SetTranslation(rng.normal(0, 1.0, 3))\n    rs = lambda im, interp: sitk.Resample(im, img, tx, interp, 0, im.GetPixelID())\n    m = rs(mask, sitk.sitkNearestNeighbor)\n    if rng.random() < 0.5:\n        m = sitk.BinaryErode(m, [1]*3)\n    else:\n        m = sitk.BinaryDilate(m, [1]*3)\n    return rs(img, sitk.sitkBSpline), m\n\nreps = []\nfor s in range(5):\n    rows = []\n    for _, c in pd.read_csv("cases.csv").iterrows():\n        i2, m2 = perturb(sitk.ReadImage(c.image), sitk.ReadImage(c.mask), s)\n        r = ext.execute(i2, m2)\n        rows.append({"id": c.id, **{k: float(v) for k, v in r.items()\n                                    if not k.startswith("diagnostics_")}})\n    reps.append(pd.DataFrame(rows).set_index("id"))\n\nA = np.stack([r.values for r in reps])            # reps x cases x features\nms_between = A.mean(0).var(0, ddof=1) * A.shape[0]\nms_within  = A.var(0, ddof=1).mean(0)\nicc = (ms_between - ms_within) / (ms_between + (A.shape[0] - 1) * ms_within)\n\nstable = reps[0].columns[icc >= 0.80]\nprint(f"{len(stable)}/{A.shape[2]} features with ICC >= 0.80")\npd.Series(icc, index=reps[0].columns).sort_values().head(10)',note:'Perturbation reliability costs nothing but compute and catches most of what test-retest would.'},
  {title:'Model with everything inside the loop',lang:'python',code:'import numpy as np, pandas as pd\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.feature_selection import SelectKBest, f_classif\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import RepeatedStratifiedKFold, cross_val_score\n\nX = feat[stable]          # reliability filter is outcome-free, so it may precede\ny = pd.read_csv("outcome.csv").set_index("id").loc[X.index, "label"].values\n\npipe = Pipeline([("scale", StandardScaler()),\n                 ("select", SelectKBest(f_classif, k=10)),\n                 ("clf", LogisticRegression(penalty="l2", C=0.5, max_iter=2000))])\n\ncv = RepeatedStratifiedKFold(n_splits=5, n_repeats=20, random_state=0)\nauc = cross_val_score(pipe, X, y, cv=cv, scoring="roc_auc")\nprint(f"radiomics AUC {auc.mean():.3f} (sd {auc.std():.3f})")\n\n# the comparison that decides whether this is a finding at all\nclin = pd.read_csv("clinical.csv").set_index("id").loc[X.index, ["volume", "age", "stage"]]\nbase = Pipeline([("scale", StandardScaler()), ("clf", LogisticRegression(max_iter=2000))])\nauc_c = cross_val_score(base, clin, y, cv=cv, scoring="roc_auc")\nprint(f"clinical baseline AUC {auc_c.mean():.3f}")\n\ncomb = pd.concat([X, clin], axis=1)\nauc_b = cross_val_score(pipe, comb, y, cv=cv, scoring="roc_auc")\nprint(f"combined AUC {auc_b.mean():.3f} - the question is whether this beats clinical alone")',note:'SelectKBest lives inside the Pipeline, so it is refitted on each training fold. Moving it outside is the error that produces most published radiomics AUCs.'},
  {title:'Harmonise across scanners without leaking',lang:'r',code:'library(neuroCombat)\n\nfeat <- as.matrix(read.csv("features_stable.csv", row.names = 1))\nmeta <- read.csv("metadata.csv", row.names = 1)[rownames(feat), ]\n\n# protect real biological variation; NEVER include the outcome in mod\nmod <- model.matrix(~ age + sex + tumour_volume, data = meta)\n\nfit <- neuroCombat(dat = t(feat), batch = meta$scanner, mod = mod,\n                   eb = TRUE, parametric = TRUE)\nharm <- t(fit$dat.combat)\n\n# check it worked: scanner should no longer separate samples\npc_before <- prcomp(scale(feat))$x[, 1:2]\npc_after  <- prcomp(scale(harm))$x[, 1:2]\ncat("scanner R2 in PC1 before:",\n    round(summary(lm(pc_before[, 1] ~ meta$scanner))$r.squared, 3),\n    " after:", round(summary(lm(pc_after[, 1] ~ meta$scanner))$r.squared, 3), "\\n")\n\n# and check the confound: if scanner predicts outcome, harmonisation removes signal too\ncat("scanner vs outcome association p =",\n    signif(chisq.test(table(meta$scanner, meta$outcome))$p.value, 3), "\\n")',note:'That last line is the one to run first. If scanner and outcome are associated, no harmonisation method can separate them.'}],
 sim:'stabLab', simTitle:'Lab: stable features, honest models', simIntro:'Set informative features to zero. The apparent AUC stays comfortably above chance — that is pure selection noise. Then raise variability and compare apparent with held-out performance, with and without the reliability filter.',
 sims:{stabLab}, anims:{radHero,shifts},
 pitfalls:[
  {t:'Reporting "default settings"',d:'Resampling, bin width and filters change every value; publish the parameter file.'},
  {t:'Skipping reliability assessment',d:'Unstable features win selection and fail externally.'},
  {t:'Feature selection outside cross-validation',d:'The single most common cause of inflated radiomics performance.'},
  {t:'No clinical baseline',d:'A signature that does not beat volume and stage is not a finding.'},
  {t:'Harmonising with the outcome in the model',d:'Leaks the label into the features.'},
  {t:'Scanner confounded with outcome',d:'Harmonisation then removes the signal; no method fixes a confounded design.'},
  {t:'MRI without intensity normalisation',d:'MRI has no absolute scale; raw intensities are not comparable.'},
  {t:'Internal cross-validation presented as validation',d:'External, multi-scanner validation is the standard.'},
  {t:'Discrimination without calibration',d:'An AUC says nothing about whether predicted probabilities are usable.'},
  {t:'Saliency maps as explanation',d:'They show where, not why, and are themselves unstable.'}],
 practice:{intro:'Radiomic features are highly sensitive to acquisition and segmentation, and the field\'s reproducibility problem comes almost entirely from these two.',dos:['<b>Harmonise acquisition where possible</b>, and apply ComBat or a similar correction where it is not — reporting which.','<b>Resample to isotropic voxels and discretise intensities deliberately</b>, reporting bin width or count.','<b>Use IBSI-compliant feature definitions and software</b>, and state the version.','<b>Assess feature stability</b> with repeat segmentations and test–retest scans; keep features with ICC above a stated threshold (commonly 0.75–0.9).','<b>Report the number of features and the number of events</b>; aim for a sensible events-per-variable ratio.','<b>Validate externally</b>, on scanners and sites not used in training.','<b>Compare against clinical and semantic-imaging variables alone.</b>','<b>Report with CLEAR / radiomics quality score</b> and share feature extraction settings.'],donts:['<b>Don\'t extract thousands of features from 80 patients</b> and report the cross-validated AUC as performance.','<b>Don\'t skip the stability analysis</b> — many texture features are unstable to a one-voxel contour change.','<b>Don\'t harmonise using the outcome label.</b>','<b>Don\'t mix segmentation sources</b> (manual, auto, different readers) between training and test.','<b>Don\'t compare feature values across bin widths or resampling choices.</b>','<b>Don\'t report a deep-learning model trained on one scanner as generalisable.</b>'],recovery:[{s:'Model performance collapses at an external site',c:'Scanner/protocol effect learned as signal.',f:'Apply harmonisation, restrict to stable features, and use leave-one-site-out as the primary estimate.'},{s:'Features change substantially with a redrawn contour',c:'Segmentation sensitivity.',f:'Quantify with repeated segmentations; discard features with low ICC before modelling.'},{s:'Hundreds of features correlate above 0.95',c:'Redundancy is normal in radiomics.',f:'Cluster and select representatives, or use a method with built-in regularisation; report the reduction.'},{s:'Texture features differ between two scanners on a phantom',c:'Protocol dependence, independent of biology.',f:'Phantom data is the right way to demonstrate this; use it to choose robust features.'},{s:'AUC 0.9 in one cohort, 0.55 in another',c:'Overfitting plus site effects.',f:'Report both; the external value is the estimate of clinical value.'}],rules:'<b>Stability first, harmonisation second, external validation always.</b> Feature count without event count is not a result.'},
 quiz:[
  {q:'Why does IBSI compliance matter?',o:['It is a legal requirement','It standardises feature definitions so two implementations compute the same quantity','It improves accuracy','It speeds up extraction'],a:1,why:'Without it, identically named features can differ between software.'},
  {q:'Changing the discretisation bin width:',o:['Has no effect','Changes every grey-level texture feature and their stability','Only affects shape features','Only matters for MRI'],a:1,why:'Which is why it must be declared and held constant.'},
  {q:'A feature has ICC 0.35 between repeat scans but is strongly associated with outcome in your cohort. You should:',o:['Use it — the association is strong','Exclude it: an unreliable feature cannot transfer to new data','Harmonise it','Average it with a stable feature'],a:1,why:'Unstable features are exactly the ones that fail externally.'},
  {q:'Feature selection performed once on the whole dataset, then cross-validated:',o:['Is standard practice','Leaks information and inflates performance; selection must be inside each training fold','Is fine with enough features','Is required by TRIPOD'],a:1,why:'The folds are no longer independent of the selection.'},
  {q:'Scanner type is strongly associated with outcome in your cohort. ComBat harmonisation will:',o:['Fix the problem','Remove biological signal along with the batch effect, because they are confounded','Improve the AUC','Have no effect'],a:1,why:'No statistical method separates perfectly confounded factors.'},
  {q:'Why does MRI need intensity normalisation while CT often does not?',o:['MRI is noisier','CT Hounsfield units are a calibrated absolute scale; MRI intensities are arbitrary','MRI has larger voxels','CT uses contrast'],a:1,why:'Arbitrary scaling makes raw MRI intensity features incomparable.'},
  {q:'Delta-radiomics is often more robust because:',o:['It uses fewer features','Each patient serves as their own control, cancelling some acquisition and anatomy effects','It avoids segmentation','It needs no validation'],a:1,why:'Within-patient change removes some systematic offsets.'},
  {q:'The strongest evidence for a radiomics model is:',o:['High internal cross-validated AUC','External validation on an independent cohort with different scanners, with calibration reported','A high RQS','A large feature set'],a:1,why:'Internal estimates are necessary but routinely optimistic.'}],
 resources:[
  {t:'PyRadiomics',u:'https://pyradiomics.readthedocs.io/',d:'open-source IBSI-aligned feature extraction'},
  {t:'IBSI',u:'https://theibsi.github.io/',d:'feature standardisation and reference values'},
  {t:'The Cancer Imaging Archive',u:'https://www.cancerimagingarchive.net/',d:'public imaging collections, many matched to molecular data'},
  {t:'Radiomics Quality Score',u:'https://www.radiomics.world/rqs',d:'checklist for assessing radiomics studies'},
  {t:'TRIPOD',u:'https://www.tripod-statement.org/',d:'reporting standard for prediction models'},
  {t:'CLAIM checklist',u:'https://pubs.rsna.org/doi/10.1148/ryai.2020200029',d:'reporting for AI in medical imaging'},
  {t:'3D Slicer',u:'https://www.slicer.org/',d:'segmentation and radiomics extensions'},
  {t:'nnU-Net',u:'https://github.com/MIC-DKFZ/nnUNet',d:'self-configuring medical image segmentation'},
  {t:'neuroCombat',u:'https://github.com/Jfortin1/neuroCombat',d:'ComBat harmonisation for imaging features'}]
});
})();
