/* Module: Machine learning for omics data */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---------- small ML helpers ---------- */
function auc(scores,labels){ const idx=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>a[0]-b[0]);
  let rankSum=0, n1=0, n0=0, i=0;
  while(i<idx.length){ let j=i; while(j+1<idx.length&&idx[j+1][0]===idx[i][0]) j++; const r=(i+j+2)/2;
    for(let k=i;k<=j;k++){ if(idx[k][1]===1){ rankSum+=r; n1++; } else n0++; } i=j+1; }
  return n1&&n0?(rankSum-n1*(n1+1)/2)/(n1*n0):0.5; }
function tStats(X,y,rows){ const p=X[0].length, a=rows.filter(i=>y[i]===1), b=rows.filter(i=>y[i]===0); const t=new Float64Array(p);
  for(let j=0;j<p;j++){ let ma=0,mb=0; a.forEach(i=>ma+=X[i][j]); mb=0; b.forEach(i=>mb+=X[i][j]); ma/=a.length; mb/=b.length;
    let va=0,vb=0; a.forEach(i=>va+=(X[i][j]-ma)**2); b.forEach(i=>vb+=(X[i][j]-mb)**2);
    const sp=Math.sqrt((va+vb)/Math.max(1,a.length+b.length-2))+0.3;
    t[j]=(ma-mb)/(sp*Math.sqrt(1/a.length+1/b.length)); }
  return t; }
function centroidFit(X,y,rows,feats){ const a=rows.filter(i=>y[i]===1), b=rows.filter(i=>y[i]===0);
  const ca=feats.map(j=>a.reduce((s,i)=>s+X[i][j],0)/a.length), cb=feats.map(j=>b.reduce((s,i)=>s+X[i][j],0)/b.length);
  return x=>{ let da=0,db=0; feats.forEach((j,q)=>{ da+=(x[j]-ca[q])**2; db+=(x[j]-cb[q])**2; }); return db-da; }; }

/* ---- hero: the p >> n problem ---- */
function pnHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(19);
  const pts=Array.from({length:26},(_,i)=>({x:120+rnd()*520,y:90+rnd()*180,c:i%2}));
  const draw=()=>{ const ph=Math.floor((t%10000)/2500); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['26 samples, 20,000 features','Some feature always separates them perfectly — by chance','On new samples that feature means nothing','Honest evaluation keeps the test data untouched throughout'][ph]}</text>`;
    g+=`<rect x="90" y="60" width="600" height="230" rx="12" fill="var(--panel2)"/>`;
    pts.forEach(p=>g+=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="${p.c?'var(--T)':'var(--C)'}" opacity=".9"/>`);
    if(ph===1){ g+=`<line x1="380" y1="60" x2="380" y2="290" stroke="var(--A)" stroke-width="3"/><text x="390" y="78" font-size="13" fill="var(--A)">"feature 8,412 splits the classes"</text>`;
      pts.forEach(p=>{ p.ox=p.ox===undefined?p.x:p.ox; p.x = p.c? Math.max(392,p.ox) : Math.min(368,p.ox); }); }
    else pts.forEach(p=>{ if(p.ox!==undefined) p.x=p.ox; });
    if(ph===2){ const extra=Array.from({length:12},(_,i)=>({x:120+((i*83+40)%520),y:100+((i*57)%170),c:i%2}));
      extra.forEach(p=>g+=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="${p.c?'var(--T)':'var(--C)'}" stroke="var(--ink)" stroke-width="2"/>`);
      g+=`<line x1="380" y1="60" x2="380" y2="290" stroke="var(--A)" stroke-width="3" opacity=".4"/><text x="100" y="316" font-size="13" fill="var(--mute)">outlined points are new samples: the boundary no longer holds</text>`; }
    if(ph===3){ g+=`<rect x="90" y="60" width="430" height="230" rx="12" fill="var(--C)" opacity=".12"/><rect x="530" y="60" width="160" height="230" rx="12" fill="var(--T)" opacity=".12"/><text x="300" y="316" text-anchor="middle" font-size="13" fill="var(--ink)">train: select features, tune, fit</text><text x="610" y="316" text-anchor="middle" font-size="13" fill="var(--ink)">test: touch once</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- ROC and calibration ---- */
function rocCal(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Model separation (AUC target) <output id="rso"></output></span><input type="range" id="rs" min="0.5" max="0.99" step="0.01" value="0.8"></label>
   <label><span>Prevalence of the positive class <output id="rpo"></output></span><input type="range" id="rp" min="0.01" max="0.5" step="0.01" value="0.1"></label>
   <label><span>Decision threshold <output id="rto"></output></span><input type="range" id="rt" min="0.02" max="0.98" step="0.02" value="0.5"></label>
   <div class="stats" id="rst"></div><div class="verdict" id="rv"></div></div>
   <div><div class="fig" style="min-height:280px"><svg id="rpl"></svg></div></div></div>`);
  const paint=()=>{ const a=+R.$('#rs',el).value, prev=+R.$('#rp',el).value, th=+R.$('#rt',el).value;
    R.$('#rso',el).textContent=a.toFixed(2); R.$('#rpo',el).textContent=Math.round(prev*100)+'%'; R.$('#rto',el).textContent=th.toFixed(2);
    /* binormal ROC: d' from AUC */
    const dp=Math.SQRT2*(()=>{ let lo=-5,hi=5; for(let i=0;i<60;i++){ const m=(lo+hi)/2; const p=0.5*(1+erf(m/Math.SQRT2)); if(p<a) lo=m; else hi=m; } return (lo+hi)/2; })();
    const sens=x=>1-ncdf((x-dp)), spec=x=>ncdf(x);
    const z=qnorm(1-th);
    const se=sens(z), sp=spec(z);
    const tp=se*prev, fn=(1-se)*prev, tn=sp*(1-prev), fp=(1-sp)*(1-prev);
    const ppv=tp/(tp+fp||1e-9), npv=tn/(tn+fn||1e-9);
    R.$('#rst',el).innerHTML=`<div class="stat"><b>${(se*100).toFixed(0)}%</b><span>sensitivity</span></div><div class="stat"><b>${(sp*100).toFixed(0)}%</b><span>specificity</span></div><div class="stat"><b>${(ppv*100).toFixed(0)}%</b><span>positive predictive value</span></div><div class="stat"><b>${(npv*100).toFixed(1)}%</b><span>negative predictive value</span></div>`;
    R.$('#rv',el).innerHTML=ppv<0.3&&prev<0.15?`<b>AUC hides this.</b> At ${Math.round(prev*100)}% prevalence, even a good classifier sends mostly false positives to follow-up: only ${(ppv*100).toFixed(0)}% of positive calls are real. Report PPV at the operating threshold, not AUC alone.`:prev>0.3?'With a balanced-ish class, AUC and PPV tell a similar story.':'Raising the threshold trades sensitivity for precision; which matters depends on the cost of each error.';
    const svg=R.$('#rpl',el), W=svg.parentNode.clientWidth||480, H=280, m=36; const X=v=>m+v*(W-m-16), Y=v=>H-m-v*(H-m-20);
    let p=''; for(let i=0;i<=100;i++){ const x=-4+8*i/100; p+=(i?' L':'M')+X(1-spec(x))+','+Y(sens(x)); }
    let g=`<text x="${m}" y="14" font-size="12.5" fill="var(--mute)">ROC curve (AUC ${a.toFixed(2)})</text><line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--line)" stroke-dasharray="4 4"/>`;
    g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/><circle cx="${X(1-sp)}" cy="${Y(se)}" r="7" fill="var(--T)"/>`;
    g+=`<text x="${X(0.5)}" y="${H-8}" text-anchor="middle" font-size="12" fill="var(--mute)">1 − specificity</text><text x="12" y="${Y(0.5)}" transform="rotate(-90 12 ${Y(0.5)})" text-anchor="middle" font-size="12" fill="var(--mute)">sensitivity</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  function erf(x){ const s=Math.sign(x); x=Math.abs(x); const t=1/(1+0.3275911*x); return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x)); }
  function ncdf(x){ return 0.5*(1+erf(x/Math.SQRT2)); }
  function qnorm(p){ let lo=-6,hi=6; for(let i=0;i<60;i++){ const m2=(lo+hi)/2; if(ncdf(m2)<p) lo=m2; else hi=m2; } return (lo+hi)/2; }
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#rpl',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: feature-selection leakage ---- */
function leakLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Samples (half per class) <output></output></span><input type="range" id="ln" min="20" max="200" step="10" value="40"></label>
   <label><span>Features measured <output></output></span><input type="range" id="lp" min="200" max="5000" step="200" value="2000"></label>
   <label><span>Truly informative features <output></output></span><input type="range" id="lk" min="0" max="60" step="2" value="0"></label>
   <label><span>Effect size of those features <output></output></span><input type="range" id="le" min="0" max="2" step="0.1" value="0.8"></label>
   <label><span>Features selected for the model <output></output></span><input type="range" id="ls" min="2" max="50" value="20"></label>
   <button id="lr">New data</button>
   <p class="note">A nearest-centroid classifier with t-test feature selection, evaluated by 5-fold cross-validation. The only difference between the two bars is <i>where</i> the feature selection happens.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="lpl"></svg></div><div class="stats" id="lst"></div><div class="verdict" id="lv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=2;
  const paint=()=>{ const n=+R.$('#ln',el).value, p=+R.$('#lp',el).value, k=+R.$('#lk',el).value, eff=+R.$('#le',el).value, nsel=+R.$('#ls',el).value; const rnd=R.rng(seed*41);
    const y=Array.from({length:n},(_,i)=>i<n/2?1:0);
    const X=[]; for(let i=0;i<n;i++){ const row=new Float64Array(p); for(let j=0;j<p;j++) row[j]=R.gauss(rnd)+(j<k&&y[i]===1?eff:0); X.push(row); }
    const folds=Array.from({length:n},(_,i)=>i%5); for(let i=n-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [folds[i],folds[j]]=[folds[j],folds[i]]; }
    const all=Array.from({length:n},(_,i)=>i);
    /* leaky: select on all data once */
    const tAll=tStats(X,y,all); const featAll=Array.from({length:p},(_,j)=>j).sort((a,b)=>Math.abs(tAll[b])-Math.abs(tAll[a])).slice(0,nsel);
    const sLeak=new Array(n), sHonest=new Array(n);
    for(let f=0;f<5;f++){ const tr=all.filter(i=>folds[i]!==f), te=all.filter(i=>folds[i]===f);
      if(tr.filter(i=>y[i]===1).length<2||tr.filter(i=>y[i]===0).length<2) continue;
      const fit1=centroidFit(X,y,tr,featAll); te.forEach(i=>sLeak[i]=fit1(X[i]));
      const tTr=tStats(X,y,tr); const featTr=Array.from({length:p},(_,j)=>j).sort((a,b)=>Math.abs(tTr[b])-Math.abs(tTr[a])).slice(0,nsel);
      const fit2=centroidFit(X,y,tr,featTr); te.forEach(i=>sHonest[i]=fit2(X[i])); }
    const aLeak=auc(sLeak.map(v=>v||0),y), aHon=auc(sHonest.map(v=>v||0),y);
    const svg=R.$('#lpl',el), W=svg.parentNode.clientWidth||480, H=260; const base=H-46;
    const bar=(x,v,c,lab)=>{ const h=(v-0.4)/0.6*(H-90); return `<rect x="${x}" y="${base-Math.max(2,h)}" width="110" height="${Math.max(2,h)}" rx="8" fill="${c}"/><text x="${x+55}" y="${base-Math.max(2,h)-10}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${v.toFixed(2)}</text><text x="${x+55}" y="${base+20}" text-anchor="middle" font-size="12.5" fill="var(--ink)">${lab}</text>`; };
    let g=`<text x="10" y="14" font-size="12.5" fill="var(--mute)">Cross-validated AUC</text><line x1="10" x2="${W-10}" y1="${base}" y2="${base}" stroke="var(--line)"/>`;
    const y05=base-(0.5-0.4)/0.6*(H-90); g+=`<line x1="10" x2="${W-10}" y1="${y05}" y2="${y05}" stroke="var(--line)" stroke-dasharray="4 3"/><text x="${W-10}" y="${y05-5}" text-anchor="end" font-size="12" fill="var(--mute)">0.5 = chance</text>`;
    g+=bar(W*0.18,aLeak,'var(--T)','selection on all data')+bar(W*0.56,aHon,'var(--A)','selection inside each fold');
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#lst',el).innerHTML=`<div class="stat"><b>${aLeak.toFixed(2)}</b><span>AUC with leakage</span></div><div class="stat"><b>${aHon.toFixed(2)}</b><span>honest AUC</span></div><div class="stat"><b>${(p/n).toFixed(0)}:1</b><span>features per sample</span></div>`;
    let v='';
    if(k===0) v=`<b>There is no signal at all here</b> — every feature is pure noise. Selecting features on the full data set still produces AUC ${aLeak.toFixed(2)}, because the selection has already seen the test samples' labels. The honest estimate sits near 0.5, where it belongs. This single mistake explains a large share of irreproducible omics classifiers.`;
    else if(aLeak-aHon>0.1) v=`There is real signal (${k} informative features), but the leaky estimate still overstates it by ${(aLeak-aHon).toFixed(2)} AUC. Every data-dependent step — filtering, normalisation fitted on all samples, batch correction, hyperparameter tuning — must happen inside the resampling loop.`;
    else v=`With this much signal relative to noise, the two estimates agree. Leakage hurts most when the signal is weak and p/n is large — lower the effect size or the number of informative features to see it.`;
    R.$('#lv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#lr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#lpl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'mlomics', title:'Machine learning for omics data', short:'ML for omics', track:'Translational & screens', color:'var(--T)', level:'Intermediate → advanced', time:'≈ 5 hours', hero:'pnHero',
 tagline:'Build models that survive contact with new data: the p ≫ n problem, regularisation, nested cross-validation, every way data leaks, honest evaluation beyond AUC, and interpretation with stability and SHAP.',
 overview:`<p>Omics data are wide and short: twenty thousand features, forty samples. Any flexible model can separate such data perfectly, and almost any mistake in the evaluation produces an impressive number. The literature is full of classifiers with AUC 0.95 that fail on the next cohort.</p>
 <p>This module is less about algorithms than about <b>protocol</b>: what the task really is, where the data came from, how resampling must be arranged so that the estimate means something, and how to report it. The algorithms themselves are a short list — penalised regression, tree ensembles, and occasionally deep models — and for most omics problems the simplest one, properly validated, wins.</p>`,
 objectives:['Frame an omics question as a prediction task with a defined outcome and unit','Choose a model class appropriate to p ≫ n','Design nested cross-validation and avoid every common source of leakage','Evaluate with AUC, precision–recall, calibration and decision curves','Interpret models with coefficients, SHAP and stability selection','Report according to community standards and validate externally'],
 concepts:[
  {title:'Framing the task',html:`<ul><li><b>Outcome</b>: binary (responder), multi-class (subtype), continuous (age), time-to-event (survival). Survival needs Cox or random survival forests and concordance index, not accuracy.</li>
  <li><b>Unit of prediction</b>: patient, sample, cell? Predicting per cell with patients as the source means cells from one patient must never be split across folds.</li>
  <li><b>Baseline</b>: what does a model using only clinical variables (age, stage) achieve? Omics must beat that, and the right comparison is the clinical model plus omics versus clinical alone.</li>
  <li><b>Sample size</b>: for binary classification a rough guide is ≥ 10 events per candidate predictor <i>after</i> selection; with 40 samples, expect to detect only large, consistent effects.</li></ul>`},
  {title:'Models that cope with p ≫ n',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Model</th><th>Why it suits omics</th><th>Watch</th></tr></thead><tbody>
  <tr><td>Penalised regression (lasso, ridge, elastic net)</td><td>Handles p ≫ n, gives sparse interpretable coefficients; elastic net copes with correlated features</td><td>λ must be tuned inside the inner loop; lasso picks one of a correlated group arbitrarily</td></tr>
  <tr><td>Random forest</td><td>Non-linear, little tuning, robust</td><td>Biased toward high-cardinality features; importance ≠ causality</td></tr>
  <tr><td>Gradient boosting (XGBoost, LightGBM)</td><td>Often the strongest tabular performer</td><td>Easy to overfit small data; needs careful tuning</td></tr>
  <tr><td>SVM (linear kernel)</td><td>Works well in high dimensions</td><td>Scaling matters; probabilities need calibration</td></tr>
  <tr><td>Nearest shrunken centroid / PAM</td><td>Simple, transparent, classic for expression data</td><td>Assumes independent features</td></tr>
  <tr><td>Deep learning</td><td>Useful for images, sequence, very large cohorts, multi-modal fusion</td><td>Rarely beats regularised linear models on a few hundred tabular omics samples</td></tr></tbody></table></div>
  <p>Reduce dimensionality with biology where you can: pathway scores (GSVA), module eigengenes, or deconvolved cell fractions are far fewer, more stable features than raw genes — and more interpretable.</p>`},
  {title:'Cross-validation, nested and honest',html:`<p>A single train/test split of 40 samples gives an estimate with an enormous confidence interval. Use <b>repeated k-fold cross-validation</b> (e.g. 5-fold × 10 repeats), stratified by class and grouped by subject or batch.</p>
  <p><b>Nested CV</b> separates two jobs: the <i>inner</i> loop tunes hyperparameters and selects features; the <i>outer</i> loop estimates performance. Using one loop for both reports the best tuning result, which is optimistically biased.</p>
  <div class="key">Everything that looks at the outcome must live inside the loop: feature filtering, normalisation parameters, batch correction, imputation, class balancing, and tuning. Only steps that ignore labels and treat samples independently (log transform, per-sample normalisation) may be done beforehand.</div>`},
  {title:'Where data leaks',html:`<ul><li><b>Feature selection on all samples</b> — the classic; the lab below shows AUC 0.8+ from pure noise.</li>
  <li><b>Normalisation or batch correction fitted on all samples</b> (quantile normalisation, ComBat, scaling) before splitting.</li>
  <li><b>Duplicates and relatives</b>: technical replicates, multiple samples per patient, or tumour/normal pairs split across folds.</li>
  <li><b>Batch confounded with outcome</b>: the model learns the batch, not the biology. Check by predicting batch from the features.</li>
  <li><b>Temporal leakage</b>: using measurements taken after the outcome, or features that encode treatment given because of the outcome.</li>
  <li><b>Repeated peeking</b>: tuning until the test set looks good is leakage spread over time; lock a hold-out and touch it once.</li></ul>`},
  {title:'Evaluation beyond AUC',anim:'rocCal',caption:'AUC stays the same while prevalence changes; the positive predictive value does not.',html:`<ul><li><b>AUC</b> is prevalence-independent and threshold-free, which is exactly why it can mislead for rare outcomes. Report <b>precision–recall AUC</b> and the confusion matrix at the operating threshold too.</li>
  <li><b>Calibration</b>: do predicted probabilities match observed frequencies? Plot a calibration curve; report Brier score. An uncalibrated model is unusable for decisions even with good discrimination.</li>
  <li><b>Decision-curve analysis</b> shows net benefit across threshold probabilities — closer to the clinical question than any single metric.</li>
  <li><b>Uncertainty</b>: report confidence intervals (across repeats or bootstrap), not a single number.</li>
  <li><b>Comparison</b>: against a clinical baseline and against a permuted-label null.</li></ul>`},
  {title:'Interpretation and reporting',html:`<ul><li><b>Coefficients</b> for linear models (on standardised features) are the most transparent explanation.</li>
  <li><b>SHAP</b> values give per-sample attributions for tree and other models; summary plots show direction and magnitude. They explain the <i>model</i>, not the biology.</li>
  <li><b>Stability selection</b>: refit on many bootstrap samples and keep features chosen in a high fraction of them. Omics feature lists are notoriously unstable — report selection frequency.</li>
  <li><b>Report</b> following TRIPOD+AI (prediction models) or DOME (ML in biology): data source, preprocessing, resampling scheme, tuning grid, metrics with intervals, and code. Deposit the model and the exact feature list.</li>
  <li><b>External validation</b> on an independent cohort, ideally generated elsewhere, is the only convincing evidence.</li></ul>`}
 ],
 workflow:{title:'A defensible ML workflow',steps:[
  {phase:'pre',name:'Define task & baseline',tools:'analysis plan',in:'Question',out:'Task definition',what:'Outcome, unit, baseline model, success criterion and sample size, written before modelling.'},
  {phase:'pre',name:'Lock a hold-out',tools:'stratified split',in:'Task definition',out:'Train / hold-out',what:'If the cohort allows, set aside a test set (or an external cohort) and do not touch it until the end.'},
  {phase:'pre',name:'Label-free preprocessing',tools:'log, per-sample normalisation',in:'Train / hold-out',out:'Preprocessed data',what:'Only transformations that treat each sample independently happen outside the loop.'},
  {phase:'core',name:'Build the pipeline object',tools:'tidymodels, scikit-learn Pipeline',in:'Preprocessed data',out:'Pipeline',what:'Filtering, scaling, imputation, selection and the model as one object, so resampling applies to all of it.',lang:'python',cmd:'pipe = Pipeline([("var", VarianceThreshold()),\n                 ("scale", StandardScaler()),\n                 ("sel", SelectKBest(f_classif, k=20)),\n                 ("clf", LogisticRegression(penalty="elasticnet", solver="saga", l1_ratio=0.5))])'},
  {phase:'core',name:'Nested cross-validation',tools:'GroupKFold, repeated CV',in:'Pipeline',out:'Performance estimate',what:'Inner loop tunes, outer loop evaluates; group by subject/batch, stratify by class, repeat.'},
  {phase:'qc',name:'Leakage and confounding checks',tools:'permutation test, batch prediction',in:'Performance estimate',out:'Checked estimate',what:'Shuffle labels: the pipeline should drop to chance. Try predicting batch: it should be hard.',qc:'Permuted AUC ≈ 0.5.'},
  {phase:'core',name:'Fit the final model',tools:'full training data',in:'Checked estimate',out:'Final model',what:'Refit the whole pipeline on all training data with the chosen settings.'},
  {phase:'down',name:'Evaluate on hold-out',tools:'ROC, PR, calibration, DCA',in:'Final model',out:'Hold-out metrics',what:'Once. Report discrimination, calibration and net benefit with intervals.'},
  {phase:'down',name:'Interpret',tools:'coefficients, SHAP, stability selection',in:'Hold-out metrics',out:'Explanations',what:'Which features drive predictions, how stable they are, and whether they make biological sense.'},
  {phase:'out',name:'Report & share',tools:'TRIPOD+AI, DOME, model card',in:'Explanations',out:'Reproducible report',what:'Code, seeds, versions, the feature list, and the trained model; state the intended use and limits.'}]},
 codeIntro:'Python with scikit-learn, and R with tidymodels. The structure matters more than the library: one pipeline object, resampled as a whole.',
 code:[
  {title:'Nested CV with grouping, in scikit-learn',lang:'python',code:'import numpy as np\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.feature_selection import SelectKBest, f_classif\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import GridSearchCV, StratifiedGroupKFold, cross_val_score\n\npipe = Pipeline([("scale", StandardScaler()),\n                 ("sel", SelectKBest(f_classif)),\n                 ("clf", LogisticRegression(max_iter=5000, penalty="l2"))])\ngrid = {"sel__k": [10, 25, 50, 100], "clf__C": [0.01, 0.1, 1, 10]}\n\ninner = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=1)\nouter = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=2)\nsearch = GridSearchCV(pipe, grid, scoring="roc_auc", cv=inner, n_jobs=-1)\nscores = cross_val_score(search, X, y, groups=patient_id, scoring="roc_auc", cv=outer)\nprint(f"nested AUC {scores.mean():.3f} +/- {scores.std():.3f}")',note:'<code>groups=patient_id</code> keeps all samples from one patient in the same fold — omitting it is a silent, common leak.'},
  {title:'The permutation sanity check',lang:'python',code:'from sklearn.model_selection import permutation_test_score\nscore, perm_scores, pvalue = permutation_test_score(\n    search, X, y, groups=patient_id, cv=outer, scoring="roc_auc",\n    n_permutations=200, n_jobs=-1, random_state=0)\nprint(f"observed {score:.3f}, permuted mean {perm_scores.mean():.3f}, p = {pvalue:.3f}")',out:'observed 0.812, permuted mean 0.503, p = 0.005'},
  {title:'Calibration, PR curve and SHAP',lang:'python',code:'from sklearn.calibration import CalibratedClassifierCV, calibration_curve\nfrom sklearn.metrics import average_precision_score, brier_score_loss\nimport shap\n\ncal = CalibratedClassifierCV(search, method="isotonic", cv=5).fit(X_tr, y_tr)\np = cal.predict_proba(X_te)[:, 1]\nprint("AP:", average_precision_score(y_te, p), "Brier:", brier_score_loss(y_te, p))\nfrac_pos, mean_pred = calibration_curve(y_te, p, n_bins=10)\n\nmodel = search.fit(X_tr, y_tr).best_estimator_\nexplainer = shap.Explainer(model.predict_proba, X_tr[:100])\nshap.summary_plot(explainer(X_te[:200])[..., 1], feature_names=feature_names)'},
  {title:'Elastic net and stability selection in R',lang:'r',code:'library(glmnet)\nset.seed(1)\ncv <- cv.glmnet(x = as.matrix(X), y = factor(y), family = "binomial",\n                alpha = 0.5, nfolds = 10, type.measure = "auc")\ncoef(cv, s = "lambda.1se")[coef(cv, s = "lambda.1se")[, 1] != 0, ]\n\n# stability: how often is each feature selected across bootstraps?\nfreq <- Reduce(`+`, lapply(1:200, function(b) {\n  i <- sample(nrow(X), replace = TRUE)\n  f <- glmnet(as.matrix(X[i, ]), factor(y[i]), family = "binomial", alpha = 0.5,\n              lambda = cv$lambda.1se)\n  as.numeric(as.matrix(coef(f))[-1, 1] != 0)\n})) / 200\nhead(sort(setNames(freq, colnames(X)), decreasing = TRUE), 20)'}],
 sim:'leakLab', simTitle:'Lab: how feature selection fakes an AUC', simIntro:'Start with zero informative features — the data are pure noise. Compare cross-validated AUC when features are chosen on the whole data set against choosing them inside each training fold.',
 sims:{leakLab}, anims:{pnHero,rocCal},
 pitfalls:[
  {t:'Selection outside the loop',d:'The single most common cause of irreproducible omics classifiers. Put every label-aware step inside resampling.'},
  {t:'Ignoring groups',d:'Multiple samples per patient, or technical replicates, split across folds inflate performance.'},
  {t:'Batch confounded with outcome',d:'The model learns the batch. Test whether batch is predictable from the features.'},
  {t:'AUC alone for rare outcomes',d:'A high AUC can still mean most positive calls are false. Report PPV at the threshold you would use.'},
  {t:'Uncalibrated probabilities',d:'Discrimination without calibration cannot support decisions; calibrate and check.'},
  {t:'Unstable feature lists sold as signatures',d:'Report selection frequency across resamples; a list that changes with the seed is not a signature.'}],
 practice:{intro:'In omics the number of features exceeds the number of samples by orders of magnitude, which means a model can always fit the training data perfectly. Everything therefore depends on how the data was split.',dos:['<b>Put every data-dependent step inside the cross-validation loop</b> — feature selection, scaling, imputation, batch correction, class balancing.','<b>Use nested cross-validation</b> when you also tune hyperparameters, and report the outer-loop performance.','<b>Split by the unit that generalises</b>: patient, donor, batch, site or time. Never split by sample when several samples come from one subject.','<b>Start with a strong simple baseline</b> — regularised logistic regression on a handful of features, or the existing clinical model — and report it alongside.','<b>Report calibration as well as discrimination</b> (calibration curve, Brier score). An AUC of 0.85 with terrible calibration is not usable for decisions.','<b>Use AUPRC and MCC for imbalanced outcomes</b>, not accuracy.','<b>Report confidence intervals and the variability across repeats and seeds</b>, not a single number.','<b>Validate externally</b> on a cohort collected elsewhere before claiming clinical utility, and follow TRIPOD+AI for reporting.','<b>Check what the model learned</b>: permutation importance on held-out data, and a sanity check that the top features are not technical (batch markers, library size, sex-chromosome genes).'],donts:['<b>Don\'t select features on the full dataset and then cross-validate.</b> This single error can turn random noise into 90% accuracy.','<b>Don\'t tune on the test set</b>, including by repeatedly looking at it.','<b>Don\'t oversample (SMOTE) before splitting</b> — synthetic copies of test samples end up in training.','<b>Don\'t report accuracy on a 95:5 outcome.</b>','<b>Don\'t use deep learning on 200 samples</b> and conclude it underperforms; the comparison is uninformative at that size.','<b>Don\'t interpret SHAP or feature importances as causal</b>, and do not present them as mechanism.','<b>Don\'t let batch predict the outcome</b>: if cases and controls were processed separately, the model learns the batch.','<b>Don\'t report the best of many runs.</b> Report the distribution.','<b>Don\'t claim clinical readiness from internal cross-validation.</b>'],recovery:[{s:'Cross-validated AUC near 1.0',c:'Leakage — almost always feature selection outside the loop, duplicate samples, or batch confounding.',f:'Rebuild as a single Pipeline object with every step inside; re-split by subject; check for duplicated or near-duplicate rows.'},{s:'Performance collapses on external data',c:'Overfitting to site-specific technical variation.',f:'Harmonise features across sites, use site-stratified CV during development, and expect a drop — report both numbers.'},{s:'Top features are housekeeping genes or library size',c:'The model found a technical covariate.',f:'Regress out or include the covariate, and re-check. If the signal disappears, there was no biological signal.'},{s:'Different random seeds give very different feature sets',c:'Unstable selection in a high-dimension, low-n setting.',f:'Use stability selection across resamples and report selection frequency rather than a single list.'},{s:'Model is well-discriminating but badly calibrated',c:'Imbalanced training, or a method that outputs scores rather than probabilities.',f:'Apply Platt scaling or isotonic regression on a held-out calibration set; report the calibration curve.'},{s:'Adding more features keeps improving CV performance',c:'The CV is leaking.',f:'Check that the feature-selection step is inside the loop and that no sample appears in both folds.'}],rules:'<b>If a step looks at the data, it belongs inside the cross-validation loop.</b> That one rule prevents the majority of inflated performance in omics machine learning.'},
 quiz:[
  {q:'You select the 20 most differential features on all 40 samples, then run 5-fold CV. What is wrong?',o:['Nothing','The selection has already seen every sample\'s label, so the CV estimate is optimistic','The folds are too few','AUC is the wrong metric'],a:1,why:'Label-aware steps must be repeated inside each training fold.'},
  {q:'What is nested cross-validation for?',o:['Speed','Separating hyperparameter tuning (inner loop) from performance estimation (outer loop)','Handling missing values','Batch correction'],a:1,why:'Using one loop for both reports the best tuning result, which is biased.'},
  {q:'Your cohort has 3 samples from each of 20 patients. How should folds be made?',o:['Randomly across all 60 samples','Grouped by patient, so all of a patient\'s samples stay in one fold','Stratified by sample type only','One sample per fold'],a:1,why:'Otherwise the model can recognise the patient rather than the outcome.'},
  {q:'A model has AUC 0.85 for a disease with 2% prevalence. What is likely?',o:['Most positive predictions are correct','Positive predictive value is low — most positives are false alarms','The model is uncalibrated by definition','Prevalence does not affect PPV'],a:1,why:'With few true positives, even modest false-positive rates dominate the positive calls.'},
  {q:'A permutation test gives a permuted AUC of 0.72. What does this indicate?',o:['Strong signal','A leak or confounding in the pipeline — shuffled labels should give ≈ 0.5','Good calibration','Too many folds'],a:1,why:'With labels shuffled, nothing should be predictable.'},
  {q:'What do SHAP values explain?',o:['Biological causality','The contribution of each feature to the model\'s predictions','The p-value of each gene','The batch effect'],a:1,why:'They are model explanations, not biological mechanisms.'}],
 resources:[
  {t:'scikit-learn: model selection',u:'https://scikit-learn.org/stable/model_selection.html',d:'pipelines, nested CV, metrics'},
  {t:'tidymodels',u:'https://www.tidymodels.org/',d:'the equivalent framework in R'},
  {t:'TRIPOD+AI reporting guideline',u:'https://www.tripod-statement.org/',d:'how to report prediction models'},
  {t:'DOME recommendations for ML in biology',u:'https://www.nature.com/articles/s41592-021-01205-4',d:'reporting standards'},
  {t:'glmnet vignette',u:'https://glmnet.stanford.edu/articles/glmnet.html',d:'penalised regression'},
  {t:'SHAP documentation',u:'https://shap.readthedocs.io/',d:'model explanation'},
  {t:'CS229 machine learning',u:'http://cs229.stanford.edu/',d:'the underlying theory'}]
});
})();
