/* Module: Biomarker discovery & validation */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
function auc(scores,labels){ const idx=scores.map((s,i)=>[s,labels[i]]).sort((a,b)=>a[0]-b[0]);
  let rs=0,n1=0,n0=0,i=0;
  while(i<idx.length){ let j=i; while(j+1<idx.length&&idx[j+1][0]===idx[i][0]) j++; const r=(i+j+2)/2;
    for(let k=i;k<=j;k++){ if(idx[k][1]===1){rs+=r;n1++;} else n0++; } i=j+1; }
  return n1&&n0?(rs-n1*(n1+1)/2)/(n1*n0):0.5; }

/* ---- hero: development phases ---- */
function phases(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const P=[['1 · Preclinical discovery','Find candidates in tissue or cells. Many markers, few samples, no claims.','var(--C)',1000],
          ['2 · Clinical assay','Build and lock a reproducible assay. Measure precision, limits, stability.','var(--A)',200],
          ['3 · Retrospective validation','Does it detect disease in stored samples collected before diagnosis?','var(--G)',40],
          ['4 · Prospective screening','Apply it in the intended population; measure detection rate and false positives.','var(--T)',8],
          ['5 · Impact','Does using it change outcomes, and at what cost?','#8e6bd8',2]];
  const draw=()=>{ const k=Math.min(1,(t%10000)/6000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Most candidates die between phase 1 and phase 3</text>`;
    P.forEach((p,i)=>{ const show=k>i/6; const w=90+p[3]/1000*520; const x=40, y=62+i*58;
      g+=`<rect x="${x}" y="${y}" width="${show?w:0}" height="44" rx="10" fill="${p[2]}" opacity=".3" stroke="${p[2]}"/>`;
      if(show){ g+=`<text x="${x+14}" y="${y+20}" font-size="13.5" font-weight="700" fill="var(--ink)">${p[0]}</text><text x="${x+14}" y="${y+37}" font-size="12.5" fill="var(--mute)">${p[1]}</text>`;
        g+=`<text x="${x+w+10}" y="${y+28}" font-size="13" font-weight="700" fill="${p[2]}">${p[3]}</text>`; } });
    g+=`<text x="40" y="352" font-size="12.5" fill="var(--mute)">Illustrative attrition, in the spirit of the EDRN five-phase framework for biomarker development.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- analytical validity ---- */
function assayval(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Biological difference between groups <output id="ad1"></output></span><input type="range" id="ab" min="0" max="3" step="0.1" value="1.2"></label>
   <label><span>Assay imprecision (CV) <output id="ad2"></output></span><input type="range" id="av" min="2" max="60" value="12"></label>
   <label><span>Pre-analytical variation (handling, timing) <output id="ad3"></output></span><input type="range" id="ap" min="0" max="60" value="10"></label>
   <div class="stats" id="ast"></div>
   <p class="note">A marker can only separate groups as well as the total noise allows. Analytical imprecision and pre-analytical variation add to biological variation — and only the first is usually measured.</p></div>
   <div><div class="fig" style="min-height:240px"><svg id="apl"></svg></div><div class="verdict" id="avv"></div></div></div>`);
  const erf=x=>{ const s=Math.sign(x); x=Math.abs(x); const t2=1/(1+0.3275911*x); return s*(1-(((((1.061405429*t2-1.453152027)*t2)+1.421413741)*t2-0.284496736)*t2+0.254829592)*t2*Math.exp(-x*x)); };
  const paint=()=>{ const d=+R.$('#ab',el).value, cv=+R.$('#av',el).value/100, pre=+R.$('#ap',el).value/100;
    R.$('#ad1',el).textContent=d.toFixed(1)+' SD'; R.$('#ad2',el).textContent=Math.round(cv*100)+'%'; R.$('#ad3',el).textContent=Math.round(pre*100)+'%';
    const sd=Math.sqrt(1+cv*cv*4+pre*pre*4); const eff=d/sd; const A=0.5*(1+erf(eff/2));
    R.$('#ast',el).innerHTML=`<div class="stat"><b>${eff.toFixed(2)}</b><span>effective separation (SD)</span></div><div class="stat"><b>${A.toFixed(2)}</b><span>best achievable AUC</span></div>`;
    const svg=R.$('#apl',el), W=svg.parentNode.clientWidth||480, H=240; const X=v=>W/2+v/6*(W-40), Y=v=>H-30-v*(H-60);
    const g1=x=>Math.exp(-((x+eff/2)**2)/2), g2=x=>Math.exp(-((x-eff/2)**2)/2);
    let p1='',p2=''; for(let i=0;i<=120;i++){ const x=-4+8*i/120; p1+=(i?' L':'M')+X(x)+','+Y(g1(x)); p2+=(i?' L':'M')+X(x)+','+Y(g2(x)); }
    let g=`<path d="${p1}" fill="var(--C)" opacity=".22" stroke="var(--C)" stroke-width="2"/><path d="${p2}" fill="var(--T)" opacity=".22" stroke="var(--T)" stroke-width="2"/>`;
    g+=`<text x="12" y="18" font-size="12.5" fill="var(--mute)">measured marker distributions: <tspan fill="var(--C)">controls</tspan> vs <tspan fill="var(--T)">cases</tspan></text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#avv',el).innerHTML=cv>0.25?'<b>The assay is the bottleneck.</b> With this imprecision no biological difference can be detected reliably — fix the assay (phase 2) before running any clinical study.':pre>0.25?'<b>Pre-analytical variation dominates.</b> Time to freezing, tube type and processing differences between sites can exceed the disease effect. Standardise collection and include it in validation.':'The assay is good enough that biology sets the limit — the right place to be before a clinical study.'; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#apl',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: winner's curse ---- */
function winnerLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Candidate markers screened <output></output></span><input type="range" id="wc" min="10" max="2000" step="10" value="500"></label>
   <label><span>Discovery samples (half cases) <output></output></span><input type="range" id="wn" min="20" max="300" step="10" value="40"></label>
   <label><span>Validation samples <output></output></span><input type="range" id="wv" min="20" max="600" step="20" value="200"></label>
   <label><span>Markers with real signal <output></output></span><input type="range" id="wk" min="0" max="20" value="0"></label>
   <label><span>True effect size of those <output></output></span><input type="range" id="we" min="0" max="2" step="0.1" value="0.8"></label>
   <button id="wr">Run the study again</button>
   <p class="note">Every marker is measured in a discovery cohort; the best one by AUC is carried forward and measured again in an independent validation cohort. Start with zero real markers.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="wp"></svg></div><div class="stats" id="wst"></div><div class="verdict" id="wvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=1;
  const paint=()=>{ const M=+R.$('#wc',el).value, nD=+R.$('#wn',el).value, nV=+R.$('#wv',el).value, k=+R.$('#wk',el).value, eff=+R.$('#we',el).value; const rnd=R.rng(seed*97);
    const yD=Array.from({length:nD},(_,i)=>i<nD/2?1:0), yV=Array.from({length:nV},(_,i)=>i<nV/2?1:0);
    const aucD=new Float64Array(M), aucV=new Float64Array(M);
    for(let m=0;m<M;m++){ const real=m<k?eff:0;
      const xD=yD.map(c=>R.gauss(rnd)+(c?real:0)); aucD[m]=auc(xD,yD);
      const xV=yV.map(c=>R.gauss(rnd)+(c?real:0)); aucV[m]=auc(xV,yV); }
    let best=0; for(let m=1;m<M;m++) if(aucD[m]>aucD[best]) best=m;
    const svg=R.$('#wp',el), W=svg.parentNode.clientWidth||520, H=280, m0=42;
    const X=v=>m0+(v-0.3)/0.7*(W-m0-16), Y=v=>H-34-(v-0.3)/0.7*(H-60);
    let g=`<text x="${m0}" y="14" font-size="12.5" fill="var(--mute)">Discovery AUC (x) vs validation AUC (y), one dot per candidate</text>`;
    g+=`<line x1="${X(0.3)}" y1="${Y(0.5)}" x2="${X(1)}" y2="${Y(0.5)}" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="${X(0.5)}" y1="${Y(0.3)}" x2="${X(0.5)}" y2="${Y(1)}" stroke="var(--line)" stroke-dasharray="4 3"/>`;
    g+=`<line x1="${X(0.3)}" y1="${Y(0.3)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--line)"/>`;
    const step=Math.max(1,Math.floor(M/600));
    for(let m=0;m<M;m+=step) g+=`<circle cx="${X(aucD[m])}" cy="${Y(aucV[m])}" r="${m<k?3.6:2.4}" fill="${m<k?'var(--A)':'var(--mute)'}" opacity="${m<k?.95:.35}"/>`;
    g+=`<circle cx="${X(aucD[best])}" cy="${Y(aucV[best])}" r="8" fill="none" stroke="var(--T)" stroke-width="3"/>`;
    [0.5,0.7,0.9].forEach(v=>{ g+=`<text x="${X(v)}" y="${H-12}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text><text x="${m0-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v}</text>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#wst',el).innerHTML=`<div class="stat"><b>${aucD[best].toFixed(2)}</b><span>AUC of the winner, discovery</span></div><div class="stat"><b>${aucV[best].toFixed(2)}</b><span>same marker, validation</span></div><div class="stat"><b>${(aucD[best]-aucV[best]).toFixed(2)}</b><span>shrinkage</span></div><div class="stat"><b>${best<k?'real':'noise'}</b><span>was the winner a true marker?</span></div>`;
    let v='';
    if(k===0) v=`<b>No marker here has any signal.</b> Screening ${M} candidates in ${nD} samples still produces a winner at AUC ${aucD[best].toFixed(2)} — the maximum of many noisy estimates. In validation it falls to ${aucV[best].toFixed(2)}. This is the winner's curse, and it is why discovery AUCs are never reportable as performance.`;
    else if(best>=k) v=`The winner is a noise marker that beat the real ones by luck. With ${nD} discovery samples, the sampling error of an AUC is larger than the difference between a good and a mediocre marker.`;
    else v=`The winner is a genuine marker, but its discovery AUC (${aucD[best].toFixed(2)}) is still optimistic: selection on a noisy estimate biases it upward. Validation gives ${aucV[best].toFixed(2)}, the number to report.`;
    if(nD>=150) v+=' Larger discovery cohorts shrink the curse because each AUC estimate is more precise.';
    R.$('#wvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#wr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#wp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'biomarker', title:'Biomarker discovery & validation', short:'Biomarker discovery', track:'Translational & screens', color:'var(--T)', level:'Intermediate → advanced', time:'≈ 4 hours', hero:'phases',
 tagline:'Take a candidate from a discovery cohort to something that could be used: intended use, study phases, analytical and clinical validity, the winner\'s curse, lock-down and reporting standards.',
 overview:`<p>Thousands of biomarkers are published every year; a handful reach the clinic. The gap is rarely biology — it is study design. A marker that separates 20 cases from 20 controls in one hospital's frozen samples tells you almost nothing about whether it will detect disease in an unselected population, measured by a different lab, a year earlier.</p>
 <p>This module is about the discipline around the statistics: defining the <b>intended use</b> before measuring anything, distinguishing <b>analytical validity</b> (does the assay measure what it claims, reproducibly?) from <b>clinical validity</b> (does the measurement relate to the condition?) and <b>clinical utility</b> (does using it improve outcomes?), and avoiding the selection effects that make discovery results look so much better than they are.</p>`,
 objectives:['Write an intended-use statement and choose the matching study design','Distinguish prognostic, predictive, diagnostic, monitoring and safety biomarkers','Explain the five-phase biomarker development framework','Quantify and avoid the winner\'s curse and over-fitting in discovery','Assess analytical validity: precision, linearity, stability, pre-analytical effects','Report according to REMARK, STARD and TRIPOD, with a locked signature'],
 concepts:[
  {title:'What kind of biomarker, and for whom?',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Type</th><th>Question</th><th>Design that can answer it</th></tr></thead><tbody>
  <tr><td>Diagnostic</td><td>Does this person have the condition now?</td><td>Consecutive patients with the clinical question, blinded reference standard</td></tr>
  <tr><td>Screening / early detection</td><td>Will it find disease before symptoms, in an unselected population?</td><td>Pre-diagnostic samples from a cohort, then prospective screening</td></tr>
  <tr><td>Prognostic</td><td>What happens without this treatment?</td><td>Cohort with follow-up; adjust for known clinical factors</td></tr>
  <tr><td>Predictive</td><td>Who benefits from <i>this</i> treatment?</td><td>Randomised trial with a marker × treatment interaction test</td></tr>
  <tr><td>Monitoring / response</td><td>Is the disease changing?</td><td>Serial samples within patients; within-subject variability matters most</td></tr>
  <tr><td>Safety / pharmacodynamic</td><td>Is the drug hitting the target, is there toxicity?</td><td>Early-phase trials with paired samples</td></tr></tbody></table></div>
  <div class="key">A prognostic marker that is significant in a cohort does not predict treatment benefit. Only an interaction test in a randomised trial supports a predictive claim — this distinction is the single most common error in biomarker papers.</div>`},
  {title:'The five phases',html:`<p>The EDRN framework for early-detection markers generalises well:</p>
  <ol><li><b>Preclinical exploratory</b>: find candidates (tissue vs normal, omics discovery).</li>
  <li><b>Clinical assay development</b>: build a reproducible assay on clinical specimens; define precision, limits, stability, and lock the procedure.</li>
  <li><b>Retrospective longitudinal</b>: test on samples collected <i>before</i> diagnosis in a cohort — does the marker rise early enough to matter?</li>
  <li><b>Prospective screening</b>: apply in the intended population; measure detection rate, false-positive rate, and the work-up those positives trigger.</li>
  <li><b>Cancer control / impact</b>: does using the marker change outcomes, and at what cost and harm?</li></ol>
  <p>Most published work stops at phase 1 while writing conclusions appropriate to phase 4. Nested case–control sampling inside a cohort is the practical way to run phase 3 affordably — but cases and controls must be drawn from the same cohort with the same handling.</p>`},
  {title:'Analytical validity comes first',anim:'assayval',caption:'Assay and pre-analytical noise add to biological variation and cap the achievable AUC.',html:`<p>Before any clinical claim: can the assay measure the marker reliably?</p>
  <ul><li><b>Precision</b>: within-run and between-run CV, across operators, days, lots and sites. For most protein assays, CV &lt; 10–15% is expected.</li>
  <li><b>Trueness and linearity</b>: calibrators, dilution series, recovery of spiked material.</li>
  <li><b>Limits</b>: limit of detection and limit of quantification — values below them are not measurements.</li>
  <li><b>Stability</b>: freeze–thaw cycles, time at room temperature, tube type, haemolysis. For circulating markers, pre-analytical variation often exceeds the disease effect (see the ctDNA module).</li>
  <li><b>Reference intervals</b> and the effect of age, sex, renal function, medication.</li></ul>
  <p>Report CVs alongside performance. An AUC of 0.85 from an assay with 40% CV is not reproducible, regardless of the statistics.</p>`},
  {title:'The winner\'s curse and over-optimism',html:`<p>Screening thousands of candidates and reporting the best one's performance guarantees an inflated estimate: you have selected on noise as well as signal. Three distinct problems compound:</p>
  <ul><li><b>Selection bias (winner's curse)</b>: the maximum of many noisy estimates exceeds the true maximum. The lab below quantifies it.</li>
  <li><b>Over-fitting</b>: multivariate signatures fitted and evaluated on the same data (see the ML module).</li>
  <li><b>Spectrum bias</b>: comparing advanced cases with healthy young controls makes any marker look excellent; the real question is early disease versus the conditions it must be distinguished from.</li></ul>
  <p>Remedies: pre-specify, split data properly, require independent validation, and report the <i>validation</i> performance as the headline number. Honest discovery output is a short, ranked candidate list — not a performance claim.</p>`},
  {title:'Validation, lock-down and thresholds',html:`<ul><li><b>Lock everything</b> before validation: the features, the model coefficients, the preprocessing, the threshold. A signature re-fitted in the validation cohort has not been validated.</li>
  <li><b>Threshold selection</b> belongs to discovery, chosen from the intended use (high sensitivity for ruling out, high specificity for ruling in), not picked post hoc in validation to maximise accuracy.</li>
  <li><b>Validation cohorts</b> should be independent in every way that matters: different sites, operators, and ideally different assay runs and populations.</li>
  <li><b>Report</b> AUC with confidence intervals, sensitivity and specificity at the locked threshold, predictive values at the <i>intended-use prevalence</i>, calibration, and net benefit.</li>
  <li><b>Guidelines</b>: REMARK (prognostic tumour markers), STARD (diagnostic accuracy), TRIPOD+AI (prediction models), MIQE (qPCR assays), BRISQ (specimen reporting).</li></ul>`},
  {title:'Omics-specific practicalities',html:`<ul><li><b>Platform transfer</b>: a signature discovered by RNA-seq rarely transfers unchanged to qPCR or NanoString; re-establish and re-validate on the final platform.</li>
  <li><b>Batch and site effects</b> are the main reason signatures fail. Randomise case/control across batches and include controls in every run.</li>
  <li><b>Composite scores</b>: fewer features are easier to assay and more stable. Shrink the signature deliberately, then lock it.</li>
  <li><b>Cell composition</b>: blood-based expression markers often reflect changing leukocyte proportions — deconvolve (see the deconvolution module) and decide whether that is your marker or a confounder.</li>
  <li><b>Regulatory path</b>: for clinical use, assays follow analytical and clinical validation requirements of the relevant regulator; research-use results do not transfer automatically.</li></ul>`}
 ],
 workflow:{title:'From candidate to validated marker',steps:[
  {phase:'pre',name:'Intended use statement',tools:'protocol',in:'Clinical question',out:'Intended use',what:'Population, comparator, decision the marker informs, and the performance that would be clinically meaningful.'},
  {phase:'wet',name:'Specimen plan',tools:'SOPs, BRISQ',in:'Intended use',out:'Sample collection plan',what:'Matched collection, handling and storage for cases and controls; randomised across batches; record every pre-analytical variable.',qc:'Cases and controls processed identically and interleaved.'},
  {phase:'core',name:'Discovery',tools:'omics module of choice',in:'Discovery cohort',out:'Candidate list',what:'Differential analysis or model fitting, with FDR control. Output is a ranked candidate list, not a performance claim.'},
  {phase:'qc',name:'Candidate triage',tools:'biology, assayability',in:'Candidate list',out:'Shortlist',what:'Plausibility, abundance within assay range, availability of reagents, robustness to pre-analytical variation.'},
  {phase:'wet',name:'Assay development & analytical validation',tools:'ELISA, PRM/MRM, qPCR, panel',in:'Shortlist',out:'Locked assay',what:'Precision, linearity, LOD/LOQ, stability, interference, reference range.',qc:'CV within target; LOQ below the clinically relevant concentration.'},
  {phase:'core',name:'Lock the model',tools:'fixed coefficients and threshold',in:'Locked assay',out:'Locked signature',what:'Freeze features, weights, preprocessing and cut-off, with the version recorded.'},
  {phase:'down',name:'Independent validation',tools:'separate cohort, blinded',in:'Locked signature',out:'Validation results',what:'Measure blinded to outcome; apply the locked rule; report pre-specified metrics.'},
  {phase:'down',name:'Clinical context',tools:'PPV/NPV at prevalence, DCA',in:'Validation results',out:'Clinical performance',what:'Translate to the intended-use population; compare against existing standard of care.'},
  {phase:'out',name:'Report & register',tools:'REMARK, STARD, TRIPOD+AI',in:'Clinical performance',out:'Publication / dossier',what:'Full reporting with the locked rule, assay details, limitations and the population studied.'}]},
 codeIntro:'R for the statistics that matter here: AUC with confidence intervals, comparison against a clinical model, calibration and decision curves.',
 code:[
  {title:'AUC with confidence intervals and comparison',lang:'r',code:'library(pROC)\nroc_marker <- roc(valid$outcome, valid$marker, ci = TRUE, direction = "<")\nroc_clin   <- roc(valid$outcome, predict(clinical_model, valid, type = "response"), ci = TRUE)\nroc_both   <- roc(valid$outcome, predict(combined_model, valid, type = "response"), ci = TRUE)\n\nci.auc(roc_marker)                                  # DeLong CI\nroc.test(roc_both, roc_clin, method = "delong")      # does the marker add anything?\n\ncoords(roc_marker, x = locked_threshold, input = "threshold",\n       ret = c("sensitivity", "specificity", "ppv", "npv"))',note:'The question is almost never "does the marker work?" but "does it add to what we already know?" — hence the comparison with the clinical model.'},
  {title:'Predictive values at the intended-use prevalence',lang:'r',code:'pv <- function(sens, spec, prevalence) {\n  tp <- sens * prevalence; fn <- (1 - sens) * prevalence\n  tn <- spec * (1 - prevalence); fp <- (1 - spec) * (1 - prevalence)\n  c(PPV = tp / (tp + fp), NPV = tn / (tn + fn))\n}\nround(pv(sens = 0.85, spec = 0.90, prevalence = 0.01), 3)    # screening setting\nround(pv(sens = 0.85, spec = 0.90, prevalence = 0.30), 3)    # symptomatic clinic',out:'  PPV   NPV \n0.079 0.998 \n  PPV   NPV \n0.785 0.933'},
  {title:'Calibration and decision-curve analysis',lang:'r',code:'library(rms); library(dcurves)\nval <- val.prob(p = predicted_prob, y = valid$outcome, pl = TRUE)   # calibration slope/intercept\n\ndca(outcome ~ marker_model + clinical_model, data = valid,\n    thresholds = seq(0.01, 0.5, by = 0.01)) |> plot(smooth = TRUE)\n# net benefit above "treat all" and "treat none" is what justifies clinical use'},
  {title:'Prognostic vs predictive: the interaction test',lang:'r',code:'library(survival)\n# prognostic: does the marker relate to outcome at all?\ncoxph(Surv(time, event) ~ marker + age + stage, data = trial)\n\n# predictive: does treatment benefit depend on the marker?\nfit <- coxph(Surv(time, event) ~ marker * treatment + age + stage, data = trial)\nsummary(fit)$coefficients["marker:treatmentB", ]   # the interaction term is the claim',note:'Reporting "significant in treated, not in controls" is not a test of interaction and is a frequent error.'}],
 sim:'winnerLab', simTitle:"Lab: the winner's curse", simIntro:'Screen hundreds of candidate markers in a small discovery cohort, pick the best, and measure it again in an independent validation set. Start with zero real markers and watch a convincing biomarker appear from nothing.',
 sims:{winnerLab}, anims:{phases,assayval},
 pitfalls:[
  {t:'Reporting discovery performance',d:'The AUC of the selected winner is biased upward. Only validation numbers are reportable.'},
  {t:'Spectrum bias',d:'Late-stage cases versus healthy young controls flatters every marker. Use the clinically realistic comparison group.'},
  {t:'Re-fitting in validation',d:'Any re-estimation of coefficients or thresholds turns validation back into discovery.'},
  {t:'Prognostic claimed as predictive',d:'Treatment-benefit claims require a marker × treatment interaction in a randomised trial.'},
  {t:'Ignoring pre-analytical variation',d:'Collection, handling and storage differences between case and control sources can create the entire signal.'},
  {t:'PPV at the wrong prevalence',d:'Performance from a 50/50 case–control study does not transfer to a 1% prevalence screening population.'}],
 practice:{intro:'Biomarker discovery fails the same way every time: the model learns the study, and the performance estimate includes the information it was supposed to withhold.',dos:['<b>Hold out a test set before any analysis</b> and touch it once.','<b>Put every data-dependent step inside the cross-validation loop</b> — feature selection, normalisation, imputation, batch correction.','<b>Use nested cross-validation</b> for hyperparameter tuning.','<b>Split by patient, batch or site</b>, not by sample, when samples are correlated.','<b>Report calibration as well as discrimination</b> (calibration plot, Brier score), and the full confusion matrix at the chosen threshold.','<b>Compare against clinical variables alone</b> and report the incremental value.','<b>Validate in an independent cohort, ideally prospectively.</b>','<b>Report following TRIPOD+AI / REMARK</b> and state the intended use and population.'],donts:['<b>Don\'t select features on the full dataset and cross-validate afterwards</b> — this is the single commonest cause of inflated AUCs.','<b>Don\'t report AUC alone</b> for a rare outcome; precision at the operating point is what matters clinically.','<b>Don\'t let case and control samples be collected, stored or processed differently</b> — the model will learn that.','<b>Don\'t optimise the threshold on the test set.</b>','<b>Don\'t report a model with more features than events</b> and call it validated.','<b>Don\'t claim clinical utility from discrimination</b> without a decision-analytic argument (net benefit).'],recovery:[{s:'AUC near 1.0 in discovery, near 0.6 externally',c:'Leakage or batch confounding.',f:'Re-run with all preprocessing inside the CV loop; check whether case/control status correlates with batch, site or collection date.'},{s:'Performance drops when splitting by site',c:'The model learned site-specific technical signal.',f:'Use leave-one-site-out validation as the primary estimate; it is the honest one.'},{s:'Different feature sets selected on every fold',c:'The signal is weak relative to the noise.',f:'Report selection stability; an unstable panel is not a panel.'},{s:'Model is well-discriminating but badly calibrated',c:'Class imbalance handling or shifted prevalence.',f:'Recalibrate on the target population; report calibration intercept and slope.'},{s:'A top feature is a known batch-associated protein (e.g. a degradation marker)',c:'Pre-analytical confounding.',f:'Check collection and storage metadata; exclude or adjust and re-evaluate.'}],rules:'<b>Everything data-dependent goes inside the loop, and the split follows the clinical boundary.</b>'},
 quiz:[
  {q:'You screened 1,000 candidates in 40 samples and the best gives AUC 0.82. What can you report?',o:['A validated biomarker with AUC 0.82','A candidate requiring independent validation; the 0.82 is optimistic','Clinical utility','Nothing at all'],a:1,why:'Selecting the maximum of many noisy estimates inflates it — the winner\'s curse.'},
  {q:'Which design can support a predictive (treatment-benefit) claim?',o:['Case–control study','Cohort with follow-up','Randomised trial with a marker × treatment interaction test','Cross-sectional survey'],a:2,why:'Benefit is a comparison between treatment arms conditional on the marker.'},
  {q:'A marker has sensitivity 85% and specificity 90%. In a population with 1% prevalence, PPV is about…',o:['85%','50%','8%','99%'],a:2,why:'Most positives come from the large non-diseased group.'},
  {q:'What does analytical validation establish?',o:['That the marker relates to disease','That the assay measures the analyte reproducibly, with known limits and stability','That using it improves outcomes','The best threshold'],a:1,why:'It is about the measurement, not the clinical relationship.'},
  {q:'Which reporting guideline covers prognostic tumour-marker studies?',o:['MIQE','REMARK','CONSORT','MIAME'],a:1,why:'REMARK; STARD covers diagnostic accuracy and TRIPOD+AI covers prediction models.'},
  {q:'Why lock the threshold before validation?',o:['To simplify the code','Because choosing it in the validation data makes the reported performance optimistic again','Regulators require 0.5','It improves calibration'],a:1,why:'Any data-driven choice in the validation set reintroduces selection bias.'}],
 resources:[
  {t:'REMARK guidelines',u:'https://www.equator-network.org/reporting-guidelines/reporting-recommendations-for-tumour-marker-prognostic-studies-remark/',d:'prognostic marker reporting'},
  {t:'STARD 2015',u:'https://www.equator-network.org/reporting-guidelines/stard/',d:'diagnostic accuracy reporting'},
  {t:'TRIPOD+AI',u:'https://www.tripod-statement.org/',d:'prediction model reporting'},
  {t:'pROC',u:'https://cran.r-project.org/package=pROC',d:'ROC analysis with confidence intervals'},
  {t:'dcurves',u:'https://cran.r-project.org/package=dcurves',d:'decision-curve analysis'},
  {t:'EDRN',u:'https://edrn.nci.nih.gov/',d:'early detection research network and its phase framework'}]
});
})();
