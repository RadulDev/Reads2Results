/* Module: Statistics for omics */
(function(){
const R=window.R2R, esc=R.esc;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: p-value histograms ---- */
function pvaldist(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const k=(t/7000)%1, frac=k<0.5?k*0.6:0.3; const rnd=R.rng(Math.floor(t/350)); const N=4000, bins=new Array(20).fill(0);
    for(let i=0;i<N;i++){ const alt=rnd()<frac; const p=alt?Math.pow(rnd(),6):rnd(); bins[Math.min(19,Math.floor(p*20))]++; }
    const mx=Math.max(...bins,N/20*2.2); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">A p-value histogram tells you how much signal there is</text>`;
    bins.forEach((b,i)=>{ g+=`<rect x="${70+i*24}" y="${320-b/mx*250}" width="21" height="${b/mx*250}" rx="2" fill="${i===0?'var(--T)':'var(--C)'}" opacity=".85"/>`; });
    g+=`<line x1="70" x2="550" y1="${320-(N*(1-frac)/20)/mx*250}" y2="${320-(N*(1-frac)/20)/mx*250}" stroke="var(--G)" stroke-width="2" stroke-dasharray="6 4"/><text x="70" y="342" font-size="12.5" fill="var(--mute)">0</text><text x="550" y="342" text-anchor="end" font-size="12.5" fill="var(--mute)">1</text><text x="310" y="342" text-anchor="middle" font-size="12.5" fill="var(--mute)">p-value</text>`;
    g+=`<text x="580" y="90" font-size="14" font-weight="700" fill="var(--ink)">${Math.round(frac*100)}% of tests are real effects</text><text x="580" y="116" font-size="12.5" fill="var(--mute)">True nulls give a flat histogram</text><text x="580" y="136" font-size="12.5" fill="var(--mute)">(amber line, height ≈ π₀·N/20).</text><text x="580" y="166" font-size="12.5" fill="var(--mute)">Real effects pile up near 0.</text><text x="580" y="196" font-size="12.5" fill="var(--mute)">A hump at 1, or a U-shape, means</text><text x="580" y="216" font-size="12.5" fill="var(--mute)">the test is mis-specified — fix</text><text x="580" y="236" font-size="12.5" fill="var(--mute)">the model before trusting any FDR.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt; draw();});
}

/* ---- Poisson vs negative binomial ---- */
function nbpois(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Mean count μ <output id="nmo"></output></span><input type="range" id="nm" min="2" max="200" value="40"></label>
   <label><span>Dispersion α (biological CV²) <output id="nao"></output></span><input type="range" id="na" min="0" max="0.6" step="0.01" value="0.1"></label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="nvp">0</b><span>Poisson variance = μ</span></div><div class="stat"><b id="nvn">0</b><span>NB variance = μ + αμ²</span></div></div>
   <p class="note">Technical counting noise is Poisson. Biological replicates add variation that grows with the mean — the negative binomial captures both. At high counts, α dominates: deeper sequencing cannot remove biological variability.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="np"></svg></div></div></div>`);
  const lg=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
  const lgam=z=>{ const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let x=z,y=z,t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for(const k of c) s+=k/++y; return -t+Math.log(2.5066282746310005*s/x); };
  const paint=()=>{ const mu=+R.$('#nm',el).value, a=+R.$('#na',el).value; R.$('#nmo',el).textContent=mu; R.$('#nao',el).textContent=a.toFixed(2); R.$('#nvp',el).textContent=mu; R.$('#nvn',el).textContent=Math.round(mu+a*mu*mu);
    const top=Math.ceil(mu+5*Math.sqrt(mu+a*mu*mu)); const pois=k=>Math.exp(-mu+k*Math.log(mu)-lg(k)); const r=a>0?1/a:1e9; const nb=k=>a<=0?pois(k):Math.exp(lgam(k+r)-lgam(r)-lg(k)+r*Math.log(r/(r+mu))+k*Math.log(mu/(r+mu)));
    const svg=R.$('#np',el), W=svg.parentNode.clientWidth||500, H=260; const pts=[]; let mx=0; for(let k=0;k<=top;k++){ const p=pois(k), n=nb(k); pts.push([k,p,n]); mx=Math.max(mx,p,n); }
    const X=k=>34+k/top*(W-48), Y=v=>H-28-v/mx*(H-50); let g=`<text x="34" y="14" font-size="12.5" fill="var(--mute)">Probability of each count</text>`;
    const path=i=>pts.map((p,j)=>(j?'L':'M')+X(p[0])+','+Y(p[i])).join(' '); g+=`<path d="${path(1)}" fill="none" stroke="var(--C)" stroke-width="2.5"/><path d="${path(2)}" fill="none" stroke="var(--T)" stroke-width="2.5"/>`;
    [0,0.5,1].forEach(f=>{const k=Math.round(top*f); g+=`<text x="${X(k)}" y="${H-8}" text-anchor="middle" font-size="12" fill="var(--mute)">${k}</text>`;});
    g+=`<text x="${W-14}" y="30" text-anchor="end" font-size="12.5" fill="var(--C)">Poisson</text><text x="${W-14}" y="48" text-anchor="end" font-size="12.5" fill="var(--T)">Negative binomial</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#np',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: design matrix and confounding ---- */
const SCN={
 balanced:{n:'Balanced: batches split across conditions',s:[['C','b1','d1'],['C','b1','d2'],['C','b2','d3'],['C','b2','d4'],['T','b1','d5'],['T','b1','d6'],['T','b2','d7'],['T','b2','d8']]},
 confounded:{n:'Confounded: all controls in batch 1',s:[['C','b1','d1'],['C','b1','d2'],['C','b1','d3'],['C','b1','d4'],['T','b2','d5'],['T','b2','d6'],['T','b2','d7'],['T','b2','d8']]},
 partial:{n:'Partly confounded: 3 of 4 controls in batch 1',s:[['C','b1','d1'],['C','b1','d2'],['C','b1','d3'],['C','b2','d4'],['T','b2','d5'],['T','b2','d6'],['T','b2','d7'],['T','b1','d8']]},
 paired:{n:'Paired: each donor before and after treatment',s:[['C','b1','d1'],['T','b1','d1'],['C','b1','d2'],['T','b1','d2'],['C','b2','d3'],['T','b2','d3'],['C','b2','d4'],['T','b2','d4']]}};
const FORM={'~ condition':['condition'],'~ batch + condition':['batch','condition'],'~ donor + condition':['donor','condition'],'~ batch + donor + condition':['batch','donor','condition']};
function rank(M){ const A=M.map(r=>r.slice()); const m=A.length, n=A[0].length; let rk=0; const used=new Array(m).fill(false);
  for(let c=0;c<n;c++){ let p=-1; for(let r=0;r<m;r++) if(!used[r]&&Math.abs(A[r][c])>1e-9){p=r;break;} if(p<0) continue; used[p]=true; rk++; for(let r=0;r<m;r++){ if(r!==p&&Math.abs(A[r][c])>1e-9){ const f=A[r][c]/A[p][c]; for(let k=c;k<n;k++) A[r][k]-=f*A[p][k]; } } } return rk; }
function designLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs"><label>Experiment<select id="dsc">${Object.entries(SCN).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('')}</select></label>
   <label>Model formula<select id="dfm">${Object.keys(FORM).map(f=>`<option ${f==='~ batch + condition'?'selected':''}>${f}</option>`).join('')}</select></label>
   <p class="note">The design matrix has one row per sample and one column per coefficient (treatment coding: an intercept for the reference level, then one indicator column per non-reference level). The condition effect is estimable only if its column is not a combination of the others — the matrix must have full column rank.</p>
   <div class="stats" id="dst"></div></div>
   <div><div class="tbl" id="dtab"></div><div class="verdict" id="dv"></div></div></div>`;
  const paint=()=>{ const sc=SCN[R.$('#dsc',el).value], f=R.$('#dfm',el).value, terms=FORM[f]; const samples=sc.s.map(([c,b,d],i)=>({id:'S'+(i+1),condition:c,batch:b,donor:d}));
    const cols=['(Intercept)']; const lev={condition:['C','T'],batch:['b1','b2'],donor:[...new Set(samples.map(s=>s.donor))]};
    terms.forEach(t=>lev[t].slice(1).forEach(l=>cols.push(t+(t==='condition'?'T':l))));
    const M=samples.map(s=>{ const row=[1]; terms.forEach(t=>lev[t].slice(1).forEach(l=>row.push(s[t]===l?1:0))); return row; });
    const rk=rank(M), full=rk===cols.length; const ci=cols.indexOf('conditionT');
    const withoutCond=M.map(r=>r.filter((_,j)=>j!==ci)); const rk2=rank(withoutCond); const estimable=full||(rank(M)>rk2);
    const resid=samples.length-rk;
    R.$('#dtab',el).innerHTML=`<table class="ref" style="font-family:var(--fm);font-size:12.5px"><thead><tr><th>sample</th><th>cond</th><th>batch</th><th>donor</th>${cols.map(c=>`<th style="${c==='conditionT'?'color:var(--T)':''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${samples.map((s,i)=>`<tr><td>${s.id}</td><td>${s.condition}</td><td>${s.batch}</td><td>${s.donor}</td>${M[i].map((v,j)=>`<td style="${cols[j]==='conditionT'?'font-weight:700;color:var(--T)':''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    R.$('#dst',el).innerHTML=`<div class="stat"><b>${cols.length}</b><span>coefficients</span></div><div class="stat"><b>${rk}</b><span>matrix rank</span></div><div class="stat"><b>${resid}</b><span>residual degrees of freedom</span></div>`;
    let v; if(!full&&!estimable) v=`<b>Not estimable.</b> The condition column equals a combination of other columns (rank ${rk} &lt; ${cols.length}). Batch and condition are perfectly confounded — no software can separate them. Redesign the experiment.`;
    else if(!full) v=`<b>Rank deficient</b> (rank ${rk} of ${cols.length}): some coefficients are not estimable; DESeq2 and limma will refuse or drop columns. With donors nested inside batches, donor already captures batch — drop batch from the formula.`;
    else if(resid<2) v=`<b>Estimable but almost no residual degrees of freedom (${resid})</b>: variance cannot be estimated reliably. Simplify the model or add samples.`;
    else if(R.$('#dsc',el).value==='paired'&&!terms.includes('donor')) v='<b>Estimable, but wasteful.</b> Without the donor term, donor-to-donor variability stays in the residual and power drops. Add <code>donor</code> for a paired analysis.';
    else if(R.$('#dsc',el).value==='partial'&&terms.includes('batch')) v='<b>Estimable, with reduced precision.</b> Partial confounding inflates the variance of the condition effect: fewer samples inform it independently of batch.';
    else if(R.$('#dsc',el).value!=='paired'&&!terms.includes('batch')&&R.$('#dsc',el).value!=='confounded') v='<b>Estimable.</b> If the batch affects expression, leaving it out adds unexplained variance; include it.';
    else v=`<b>Good.</b> The condition effect is estimable with ${resid} residual degrees of freedom.`;
    R.$('#dv',el).innerHTML=v; };
  R.$$('select',el).forEach(s=>s.onchange=paint); paint();
}

R.register({
 id:'stats', title:'Statistics for omics', short:'Statistics for omics', track:'Foundations', color:'var(--C)', level:'Beginner → intermediate', time:'≈ 4 hours', hero:'pvaldist',
 tagline:'The statistics underneath every module: experimental design, count models, linear models and design matrices, multiple testing, batch effects, power, and how to report results honestly.',
 overview:`<p>Every omics analysis ends with a statistical claim: these genes change, this variant is real, this cell type expands. The same handful of ideas carries across modalities — <b>replication, models of noise, linear models, multiple testing and confounding</b>. Get them right and the tools (DESeq2, limma, MSstats, DiffBind, propeller) become variations on a theme.</p>
 <div class="key">Paul Harrison of the Monash Bioinformatics Platform puts it well: don't be overwhelmed by the zoo of tests — learn linear models. They provide a systematic way to think about the factors in your experiment and how they become a statistical model.</div>`,
 objectives:['Distinguish biological from technical replication and choose the unit of replication','Explain Poisson and negative binomial noise and why dispersion matters','Write design formulas, read design matrices and detect confounding','Control false discoveries with Benjamini–Hochberg and read p-value histograms','Handle batch effects by design and by modelling','Estimate power and report effect sizes with uncertainty'],
 concepts:[
  {title:'Replication and the experimental unit',html:`<p>The <b>experimental unit</b> is the smallest thing that could independently receive a treatment: a mouse, a patient, a culture flask. Measurements within a unit (technical replicates, lanes, cells from one donor, fields of view from one slide) are not independent replicates.</p>
  <ul><li>Biological replicates estimate the variability your conclusion must generalise over; technical replicates mostly don't.</li><li>Pooling samples hides variance; sequencing deeper does not create replicates.</li><li><b>Randomise</b> order of processing, extraction and runs; <b>block</b> known nuisance factors (balance each batch across conditions).</li><li>Decide the analysis plan, including the main contrast, before looking at the results.</li></ul>`},
  {title:'Count data: Poisson and negative binomial',anim:'nbpois',caption:'Biological variability makes replicate counts spread far more than Poisson sampling alone.',html:`<p>Sequencing counts are sampled molecules: technical noise is roughly Poisson (variance = mean). Between biological replicates, the true expression itself varies, adding variance proportional to mean². The <b>negative binomial</b> (variance μ + αμ²) models both; α is the dispersion, and √α is the biological coefficient of variation (edgeR's BCV).</p>
  <p>With 3 replicates, a per-gene α is very noisy, so DESeq2 and edgeR <b>shrink</b> it towards a trend across genes; limma-voom does the same with log-scale variances (empirical Bayes). This borrowing of information is why omics tests work with small n.</p>
  <p>Other data types use other families: proteomics and arrays are near-Gaussian on the log scale; methylation counts are binomial (methylated of total) with over-dispersion (beta-binomial); presence/absence data (scATAC) are Bernoulli.</p>`},
  {title:'Linear models and design matrices',html:`<p>A <b>design formula</b> lists what explains expression: <code>~ batch + condition</code>. R turns it into a <b>design matrix</b>: an intercept (the reference group, e.g. control in batch 1) and indicator columns for every other level. Each coefficient is a difference from the reference; a <b>contrast</b> combines coefficients to ask a specific question.</p>
  <ul><li><b>Paired designs</b>: <code>~ donor + condition</code> compares treatment within each donor, removing donor-to-donor variation.</li>
  <li><b>Interactions</b>: <code>~ genotype * treatment</code> asks whether the treatment effect differs by genotype — the interaction coefficient, not two separate p-values compared by eye.</li>
  <li><b>Continuous covariates</b> (age, RIN, purity) enter as columns of numbers.</li>
  <li><b>Random effects</b> (mixed models: lme4, dream/variancePartition, MSstats) handle repeated measures or nested structure.</li>
  <li>If two columns can be written as combinations of each other, the matrix loses rank and the effect is <b>not estimable</b> — that is confounding, made concrete. Try it in the lab.</li></ul>`},
  {title:'Multiple testing',html:`<p>Testing 20,000 genes at α = 0.05 yields ~1,000 false positives if nothing changes. Two error rates:</p>
  <ul><li><b>Family-wise error (Bonferroni)</b>: probability of any false positive. Strict; for GWAS (p &lt; 5×10⁻⁸) and confirmatory tests.</li>
  <li><b>False discovery rate (Benjamini–Hochberg)</b>: expected proportion of false positives among discoveries. Standard for omics; <code>padj</code> in DESeq2, <code>adj.P.Val</code> in limma. Storey's q-value also estimates π₀, the proportion of true nulls.</li></ul>
  <p>Always plot the <b>p-value histogram</b> (the animation at the top). Flat with a spike at 0 = healthy; a hump at 1 = conservative or discrete tests; skew toward 0 everywhere = unmodelled variance or confounding. <b>Independent filtering</b> (removing low-count genes before adjustment) raises power legitimately, as long as the filter does not use the condition labels.</p>`},
  {title:'Batch effects',html:`<p>Batches — extraction days, library kits, flow cells, LC columns, operators — shift whole profiles. Handle them in this order:</p>
  <ol><li><b>Design</b>: balance conditions within batches (otherwise nothing can be fixed).</li><li><b>Model</b>: include batch in the design formula for testing.</li><li><b>Correct for visualisation only</b>: <code>limma::removeBatchEffect</code> or ComBat on log data for PCA and heatmaps; ComBat-seq for counts. Never test on corrected data and then also model batch.</li><li><b>Unknown factors</b>: RUVseq or SVA estimate hidden variation from control genes or residuals.</li></ol>`},
  {title:'Power, effect sizes and reporting',html:`<ul><li><b>Power</b> depends on effect size, biological variability, n, depth and α. Pilot data or published dispersions (RNASeqPower, PROPER, ssizeRNA) turn this into a sample-size estimate; in the bulk RNA-seq lab you explored it directly.</li>
  <li><b>Effect sizes</b>: report log fold changes with confidence intervals (shrunken estimates for ranking), not just p-values. A tiny p for a 5% change may be irrelevant biologically.</li>
  <li><b>Thresholds</b>: test against a minimum effect (<code>lfcThreshold</code>, <code>treat</code> in limma) rather than filtering fold changes after the fact.</li>
  <li><b>Reproducibility</b>: share code, versions, the design and the exact contrasts; deposit raw data (GEO, SRA, PRIDE, MetaboLights).</li></ul>`}
 ],
 workflow:{title:'A statistical analysis plan for any omics study',steps:[
  {phase:'wet',name:'Define the question',tools:'analysis plan',in:'Biological question',out:'Primary contrast',what:'Write the main comparison and the experimental unit before generating data.'},
  {phase:'wet',name:'Power & sample size',tools:'RNASeqPower, pilot data',in:'Primary contrast',out:'n per group',what:'Use expected effect sizes and dispersions to choose replicates.'},
  {phase:'wet',name:'Randomise & block',tools:'sample sheet',in:'n per group',out:'Run layout',what:'Balance conditions across batches, plates and runs; randomise order.',qc:'Cross-tabulate condition × batch: no empty cells.'},
  {phase:'qc',name:'Exploratory analysis',tools:'PCA, correlation heatmaps',in:'Data matrix',out:'Outliers, structure',what:'Find outliers, swaps and the main axes of variation before testing.'},
  {phase:'core',name:'Specify the model',tools:'model.matrix, design formula',in:'Outliers, structure',out:'Design matrix',what:'Include condition, blocking factors and known covariates; check full rank.',lang:'r',cmd:'design <- model.matrix(~ batch + condition, data = meta)\nqr(design)$rank == ncol(design)   # TRUE = all coefficients estimable'},
  {phase:'core',name:'Fit & test',tools:'DESeq2, limma, edgeR',in:'Design matrix',out:'Statistics per feature',what:'Use the count or intensity model suited to the data; test the planned contrast.'},
  {phase:'qc',name:'Diagnostics',tools:'p-value histogram, MA plot, dispersion plot',in:'Statistics per feature',out:'Validated model',what:'Check the p-value distribution, dispersion trend and residual structure.'},
  {phase:'down',name:'Multiple testing',tools:'Benjamini–Hochberg, q-value',in:'Validated model',out:'FDR-controlled hits',what:'Adjust across all features tested; apply independent filtering.'},
  {phase:'out',name:'Report',tools:'effect sizes + CIs, code',in:'FDR-controlled hits',out:'Results',what:'Effect sizes with uncertainty, the exact model, software versions, and data deposition.'}]},
 codeIntro:'R, because limma, DESeq2 and edgeR live there; the ideas carry to statsmodels in Python.',
 code:[
  {title:'Design matrices and contrasts',lang:'r',code:'meta <- data.frame(condition = factor(rep(c("ctrl","trt"), each = 4)),\n                   batch = factor(rep(c("b1","b2"), times = 4)))\ndesign <- model.matrix(~ batch + condition, meta)\ndesign\nqr(design)$rank                 # 3 = full rank for 3 columns\n\n# no-intercept parameterisation: one column per group, contrasts by subtraction\ndesign2 <- model.matrix(~ 0 + condition + batch, meta)\nlimma::makeContrasts(conditiontrt - conditionctrl, levels = design2)',out:'  (Intercept) batchb2 conditiontrt\n1           1       0            0\n2           1       1            0\n3           1       0            0\n4           1       1            0\n5           1       0            1\n6           1       1            1\n7           1       0            1\n8           1       1            1'},
  {title:'limma-voom with a paired design',lang:'r',code:'library(edgeR); library(limma)\ny <- DGEList(counts); y <- y[filterByExpr(y, group = meta$condition), , keep.lib.sizes = FALSE]\ny <- calcNormFactors(y)                       # TMM\ndesign <- model.matrix(~ donor + condition, meta)\nv <- voom(y, design, plot = TRUE)            # mean-variance trend -> weights\nfit <- eBayes(lmFit(v, design))\nres <- topTable(fit, coef = "conditiontrt", number = Inf)\nhist(res$P.Value, breaks = 50)              # always look'},
  {title:'Multiple testing by hand',lang:'r',code:'set.seed(1)\np <- c(runif(18000), rbeta(2000, 0.5, 20))   # 2,000 true effects\nsum(p < 0.05)                                # raw "hits"\nsum(p.adjust(p, "bonferroni") < 0.05)\nsum(p.adjust(p, "BH") < 0.05)\nqvalue::qvalue(p)$pi0                        # estimated fraction of nulls'},
  {title:'Batch correction for plots only',lang:'r',code:'vsd <- DESeq2::vst(dds)\nmat <- limma::removeBatchEffect(assay(vsd), batch = vsd$batch,\n                                design = model.matrix(~ condition, colData(vsd)))\npca <- prcomp(t(mat)); plot(pca$x[, 1:2], col = vsd$condition, pch = 16)\n# test with the original dds and design ~ batch + condition, not with `mat`'},
  {title:'Power for a two-group comparison',lang:'r',code:'library(RNASeqPower)\nrnapower(depth = 20, cv = 0.4, effect = c(1.5, 2), alpha = 0.001, power = 0.8)\n# replicates per group needed at 20x gene depth, 40% biological CV'}],
 sim:'designLab', simTitle:'Lab: design matrices and confounding', simIntro:'Pick an experiment layout and a model formula. The app builds the design matrix, computes its rank and residual degrees of freedom, and tells you whether the condition effect can be estimated — and how well.',
 sims:{designLab}, anims:{pvaldist,nbpois},
 pitfalls:[
  {t:'Pseudoreplication',d:'Cells, lanes or technical replicates analysed as if they were independent subjects give absurdly small p-values.'},
  {t:'Confounding by design',d:'A factor aligned with condition (batch, date, operator) can never be modelled away.'},
  {t:'Testing corrected data and modelling batch',d:'Double correction distorts variance. Model batch in the test; correct only for plots.'},
  {t:'Cherry-picking contrasts',d:'Trying many models until something is significant invalidates the FDR. Pre-specify.'},
  {t:'p-values without effect sizes',d:'Report fold changes with intervals; tiny significant effects may not matter biologically.'},
  {t:'Ignoring the p-value histogram',d:'It is the cheapest diagnostic of a mis-specified model.'}],
 quiz:[
  {q:'Ten mice, four tissue sections each. How many biological replicates?',o:['40','10','4','1'],a:1,why:'The mouse is the experimental unit; sections are technical/sub-samples.'},
  {q:'Why does the negative binomial fit RNA-seq replicates better than Poisson?',o:['Counts are negative','It adds biological variability that scales with the mean squared','It is faster','It removes zeros'],a:1,why:'Variance = μ + αμ²; Poisson only allows μ.'},
  {q:'All controls were processed in batch 1 and all treated in batch 2. Fitting ~ batch + condition…',o:['Removes the batch effect','Cannot estimate the condition effect: the design matrix is rank deficient','Doubles power','Requires more PCs'],a:1,why:'The condition column equals the batch column — perfectly confounded.'},
  {q:'What does BH-adjusted p < 0.05 control?',o:['Probability of any false positive','Expected proportion of false positives among the discoveries','Effect size','Power'],a:1,why:'That is the false discovery rate.'},
  {q:'The p-value histogram has a large hump near 1. What does it suggest?',o:['Very strong effects','A conservative or mis-specified test (e.g. discrete low counts, wrong model)','Perfect calibration','Too many replicates'],a:1,why:'Under a well-calibrated test, nulls are uniform.'},
  {q:'You want genes whose treatment effect differs between genotypes. Which term do you test?',o:['genotype','treatment','The genotype:treatment interaction','The intercept'],a:2,why:'Comparing two separate significance calls is not a test of difference; the interaction is.'}],
 resources:[
  {t:'Modern Statistics for Modern Biology',u:'https://www.huber.embl.de/msmb/',d:'Holmes & Huber — the book for this module'},
  {t:'Linear models in R (Monash)',u:'https://monashdatafluency.github.io/r-linear/',d:'linear models as the common language'},
  {t:'A guide to creating design matrices',u:'https://bioconductor.org/packages/release/workflows/vignettes/RNAseq123/inst/doc/designmatrices.html',d:'every common design, worked'},
  {t:'Choosing the correct statistical test',u:'https://stats.oarc.ucla.edu/other/mult-pkg/whatstat/',d:'UCLA quick reference'},
  {t:'Computational Genomics with R',u:'https://compgenomr.github.io/book/',d:'statistics chapters'},
  {t:'limma user guide',u:'https://bioconductor.org/packages/release/bioc/vignettes/limma/inst/doc/usersguide.pdf',d:'designs, contrasts, voom'}]
});
})();
