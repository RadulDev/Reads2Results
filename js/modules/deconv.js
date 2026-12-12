/* Module: Cell-type deconvolution */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: bulk = mixture ---- */
function mixHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const TY=[['T cells','var(--C)',0.34],['Monocytes','var(--T)',0.26],['B cells','var(--A)',0.16],['NK','var(--G)',0.12],['Other','var(--mute)',0.12]];
  const draw=()=>{ const ph=Math.floor((t%12000)/3000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['A tissue is a mixture of cell types','Each type has a characteristic expression profile','Bulk RNA-seq measures the weighted average','Deconvolution solves for the weights'][ph]}</text>`;
    if(ph===0){ const rnd=R.rng(9); for(let i=0;i<120;i++){ let r=rnd(),acc=0,ci=0; for(let j=0;j<TY.length;j++){acc+=TY[j][2]; if(r<acc){ci=j;break;}} g+=`<circle cx="${110+rnd()*560}" cy="${90+rnd()*200}" r="${7+rnd()*4}" fill="${TY[ci][1]}" opacity=".8"/>`; } }
    if(ph===1){ TY.forEach(([n,c],i)=>{ const y=80+i*48; g+=`<text x="100" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text>`;
      const rnd=R.rng(40+i*7); for(let k=0;k<14;k++) g+=`<rect x="${120+k*42}" y="${y+18-rnd()*18}" width="34" height="${2+rnd()*18}" rx="3" fill="${c}" opacity=".85"/>`; }); g+=`<text x="120" y="330" font-size="12.5" fill="var(--mute)">signature matrix: marker genes × cell types</text>`; }
    if(ph>=2){ let x=120; const W=560; TY.forEach(([n,c,f])=>{ g+=`<rect x="${x}" y="110" width="${W*f}" height="40" fill="${c}"/>${W*f>60?`<text x="${x+W*f/2}" y="136" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${Math.round(f*100)}%</text>`:''}`; x+=W*f; });
      g+=`<text x="100" y="136" text-anchor="end" font-size="13" fill="var(--ink)">bulk sample</text>`;
      if(ph===2) g+=`<text x="120" y="210" font-size="13" fill="var(--mute)">one expression value per gene = Σ (proportion × cell-type profile)</text><text x="120" y="236" font-family="JetBrains Mono, monospace" font-size="14" fill="var(--ink)">b = S · f</text>`;
      if(ph===3) g+=`<text x="120" y="210" font-size="13" fill="var(--mute)">given b (bulk) and S (signatures), estimate f ≥ 0, Σf = 1</text><text x="120" y="240" font-family="JetBrains Mono, monospace" font-size="14" fill="var(--ink)">f̂ = argmin ‖b − S·f‖   (non-negative, often ν-SVR or NNLS)</text><text x="120" y="282" font-size="12.5" fill="var(--A)">the answer is only as good as S — wrong reference, wrong proportions</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- signature choice ---- */
function sigchoice(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Right reference, right tissue','A blood signature applied to blood: markers are specific, proportions recover well.','ok'],
   ['Wrong tissue','A blood signature applied to tumour or brain: cell types present in the sample are missing from S, so their signal is forced onto whatever type looks closest.','bad'],
   ['Missing cell type','Leaving out a type that makes up 20% of the sample biases every remaining estimate upward and distorts their ratios.','bad'],
   ['Platform mismatch','Signatures from microarray applied to RNA-seq, or 10x-derived signatures applied to bulk: gene-wise scaling differs, so batch correction or platform-matched references are needed.','warn']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; const col=k[2]==='ok'?'var(--A)':k[2]==='warn'?'var(--G)':'var(--T)';
    const truth=[0.34,0.26,0.16,0.12,0.12];
    const est=[[0.33,0.27,0.15,0.13,0.12],[0.52,0.31,0.09,0.05,0.03],[0.43,0.33,0.20,0.04,0.00],[0.28,0.19,0.24,0.17,0.12]][cur];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${col}">${k[0]}</text>`;
    const names=['T','Mono','B','NK','Other'];
    names.forEach((n,i)=>{ const y=70+i*44; g+=`<text x="76" y="${y+20}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text>`;
      g+=`<rect x="90" y="${y}" width="${truth[i]*900}" height="16" rx="4" fill="var(--mute)" opacity=".55"/><text x="${96+truth[i]*900}" y="${y+13}" font-size="11" fill="var(--mute)">truth ${Math.round(truth[i]*100)}%</text>`;
      g+=`<rect x="90" y="${y+19}" width="${est[i]*900}" height="16" rx="4" fill="${col}"/><text x="${96+est[i]*900}" y="${y+32}" font-size="11" fill="${col}">estimate ${Math.round(est[i]*100)}%</text>`; });
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: deconvolution ---- */
function deconvLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Marker genes per cell type <output></output></span><input type="range" id="dm" min="2" max="60" value="20"></label>
   <label><span>Marker specificity (fold over other types) <output></output></span><input type="range" id="ds" min="1.2" max="20" step="0.2" value="6"></label>
   <label><span>Measurement noise (CV) <output></output></span><input type="range" id="dn" min="0" max="0.6" step="0.02" value="0.15"></label>
   <label><span>Reference mismatch (profile error) <output></output></span><input type="range" id="de" min="0" max="0.6" step="0.02" value="0.1"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dk" style="min-height:0;width:18px;height:18px"> Drop one cell type from the reference</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dc" checked style="min-height:0;width:18px;height:18px"> Constrain to non-negative, sum to 1</label>
   <button id="dr">Resample</button>
   <p class="note">Simulates a 5-type mixture, builds a signature matrix, then solves for proportions by projected gradient descent on the least-squares objective.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="dp"></svg></div><div class="stats" id="dst"></div><div class="verdict" id="dvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=(i.id==='ds'?i.value+'×':i.id==='dm'?i.value:i.value); i.addEventListener('input',f); f();});
  const NAMES=['T cells','Monocytes','B cells','NK','Other'], COLS=['var(--C)','var(--T)','var(--A)','var(--G)','var(--mute)'];
  const TRUTH=[0.34,0.26,0.16,0.12,0.12];
  let seed=11;
  const paint=()=>{ const nm=+R.$('#dm',el).value, spec=+R.$('#ds',el).value, cv=+R.$('#dn',el).value, err=+R.$('#de',el).value, drop=R.$('#dk',el).checked, con=R.$('#dc',el).checked;
    const rnd=R.rng(seed*97); const K=5, G=nm*K;
    /* true profiles: each marker block high in its own type */
    const S=[]; for(let g=0;g<G;g++){ const own=Math.floor(g/nm); const row=[]; for(let k=0;k<K;k++) row.push((k===own?spec:1)*(0.6+rnd()*0.8)); S.push(row); }
    /* bulk from true profiles */
    const bulk=S.map(row=>{ let v=0; for(let k=0;k<K;k++) v+=row[k]*TRUTH[k]; return Math.max(0,v*(1+R.gauss(rnd)*cv)); });
    /* reference used for fitting: perturbed, maybe missing a type */
    const use=drop?[0,1,2,3]:[0,1,2,3,4];
    const Sref=S.map(row=>use.map(k=>Math.max(0.01,row[k]*(1+R.gauss(rnd)*err))));
    /* projected gradient descent */
    const P=use.length; let f=new Array(P).fill(1/P);
    const proj=v=>{ if(!con) return v; let w=v.map(x=>Math.max(0,x)); const s=w.reduce((a,b)=>a+b,0)||1; return w.map(x=>x/s); };
    let lr=0;
    for(let g=0;g<G;g++) for(let k=0;k<P;k++) lr+=Sref[g][k]*Sref[g][k];
    lr=1/(lr/G*P+1e-9)*0.9;
    for(let it=0;it<4000;it++){ const grad=new Array(P).fill(0);
      for(let g=0;g<G;g++){ let pred=0; for(let k=0;k<P;k++) pred+=Sref[g][k]*f[k]; const r=pred-bulk[g]; for(let k=0;k<P;k++) grad[k]+=2*r*Sref[g][k]/G; }
      for(let k=0;k<P;k++) f[k]-=lr*grad[k]; f=proj(f); }
    const estFull=new Array(K).fill(0); use.forEach((k,i)=>estFull[k]=f[i]);
    const mae=TRUTH.reduce((a,t,i)=>a+Math.abs(t-estFull[i]),0)/K;
    /* correlation across types */
    const mt=TRUTH.reduce((a,b)=>a+b,0)/K, me=estFull.reduce((a,b)=>a+b,0)/K;
    let sn=0,sa=0,sb=0; for(let i=0;i<K;i++){ sn+=(TRUTH[i]-mt)*(estFull[i]-me); sa+=(TRUTH[i]-mt)**2; sb+=(estFull[i]-me)**2; }
    const r=sn/Math.sqrt(sa*sb||1e-12);
    const svg=R.$('#dp',el), W=svg.parentNode.clientWidth||520, H=260, bw=(W-110)/K;
    let g2=`<text x="16" y="16" font-size="12" fill="var(--mute)">grey = truth · colour = estimate</text>`;
    const sc=v=>v/0.6*170;
    NAMES.forEach((n,i)=>{ const x=90+i*bw;
      g2+=`<rect x="${x+4}" y="${210-sc(TRUTH[i])}" width="${bw*0.36}" height="${sc(TRUTH[i])}" rx="3" fill="var(--mute)" opacity=".5"/>`;
      g2+=`<rect x="${x+4+bw*0.4}" y="${210-sc(estFull[i])}" width="${bw*0.36}" height="${sc(estFull[i])}" rx="3" fill="${COLS[i]}"/>`;
      g2+=`<text x="${x+bw*0.4}" y="228" text-anchor="middle" font-size="11" fill="var(--ink)">${n}</text>`;
      g2+=`<text x="${x+bw*0.4}" y="246" text-anchor="middle" font-size="11" fill="${COLS[i]}">${(estFull[i]*100).toFixed(0)}% vs ${(TRUTH[i]*100).toFixed(0)}%</text>`; });
    g2+=`<line x1="80" y1="210" x2="${W-10}" y2="210" stroke="var(--line)"/>`;
    [0,0.2,0.4,0.6].forEach(v=>g2+=`<text x="74" y="${214-sc(v)}" text-anchor="end" font-size="10.5" fill="var(--mute)">${(v*100).toFixed(0)}%</text>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g2;
    R.$('#dst',el).innerHTML=`<div class="stat"><b>${(mae*100).toFixed(1)} pp</b><span>mean absolute error</span></div><div class="stat"><b>${r.toFixed(3)}</b><span>correlation with truth</span></div><div class="stat"><b>${G}</b><span>genes in the signature</span></div><div class="stat"><b>${estFull.reduce((a,b)=>a+b,0).toFixed(2)}</b><span>proportions sum</span></div>`;
    let v='';
    if(drop) v+=`<b>A missing cell type cannot be estimated as zero — it is absorbed.</b> "Other" is absent from the reference, so its ${Math.round(TRUTH[4]*100)}% of the signal is redistributed onto the remaining types, inflating them. This is the single most common cause of misleading deconvolution results, and it is invisible unless you check residuals. `;
    if(!con) v+='<b>Unconstrained least squares</b> can return negative proportions, which are meaningless; real methods constrain non-negativity, and most normalise to sum to one (or report scores rather than fractions). ';
    if(nm<6) v+='<b>Too few markers.</b> With a handful of genes per type, noise in any one gene moves the estimate substantially. ';
    if(spec<2.5) v+='<b>Markers are not specific enough</b> — the signature columns are nearly collinear, so the problem is ill-conditioned and closely related types trade off against each other. ';
    if(err>0.3) v+='<b>Large reference mismatch:</b> profiles measured in a different tissue, platform or activation state behave like a different cell type. ';
    if(!v) v=`Good recovery (MAE ${(mae*100).toFixed(1)} percentage points). Even so, treat absolute fractions as approximate and compare them <i>between samples</i> rather than as ground-truth cell counts.`;
    R.$('#dvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#dr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#dp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'deconv', title:'Cell-type deconvolution', short:'Deconvolution', track:'Transcriptomics', color:'var(--C)', level:'Intermediate', time:'≈ 3 hours', hero:'mixHero',
 tagline:'Estimate cell-type proportions from bulk expression: signature matrices, regression and reference-free methods, what single-cell references add, benchmarking, and why composition explains so many "differential expression" results.',
 overview:`<p>Bulk RNA-seq measures a weighted average over the cells in a sample. If the weights change between groups — more infiltrating lymphocytes in responders, fewer neurons in a degenerating brain — the bulk difference is a <b>composition</b> difference, not a change in regulation within any cell. Deconvolution estimates those weights so composition can be adjusted for, or studied in its own right.</p>
 <p>It is a constrained linear inverse problem: given bulk expression <code>b</code> and a signature matrix <code>S</code> of cell-type profiles, find non-negative proportions <code>f</code> with <code>b ≈ S·f</code>. The mathematics is straightforward; everything hard is in <code>S</code> — which cell types, from which tissue, on which platform, in which activation state.</p>`,
 objectives:['State the linear mixture model and its assumptions','Build or choose a signature matrix and know its failure modes','Run reference-based and reference-free deconvolution','Interpret proportions as relative scores rather than cell counts','Adjust differential expression for composition','Benchmark a method against known mixtures'],
 concepts:[
  {title:'The mixture model',html:`<p>For gene <i>g</i> in sample <i>i</i>: <code>b<sub>gi</sub> = Σ<sub>k</sub> S<sub>gk</sub> f<sub>ki</sub> + ε</code>, where <i>k</i> indexes cell types. Assumptions worth stating plainly:</p>
  <ul><li><b>Additivity</b>: cells do not change each other's profiles. False in reality — activation and tissue context shift profiles — but a workable approximation.</li>
  <li><b>Completeness</b>: every cell type contributing meaningfully is present in <code>S</code>. The lab shows what happens when it is not.</li>
  <li><b>Profile transferability</b>: reference profiles match the cells in the sample closely enough.</li>
  <li><b>Scaling</b>: bulk and reference are on comparable scales (both linear, not one log-transformed; cell-size/mRNA-content differences accounted for).</li></ul>
  <div class="key">Deconvolution estimates <b>mRNA fractions</b>, not cell fractions, unless corrected for per-cell mRNA content. A neutrophil and a plasma cell differ several-fold in total RNA.</div>`},
  {title:'Reference-based methods',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Model</th><th>Notes</th></tr></thead><tbody>
  <tr><td>CIBERSORT / CIBERSORTx</td><td>ν-support-vector regression; LM22 signature</td><td>Robust to noise and collinearity; CIBERSORTx adds batch correction, custom single-cell signatures, and group-level expression imputation</td></tr>
  <tr><td>MuSiC</td><td>Weighted NNLS with single-cell reference, cross-subject weighting</td><td>Downweights genes variable across individuals; tree-guided for similar types</td></tr>
  <tr><td>Bisque</td><td>Regression after gene-wise transform between platforms</td><td>Handles bulk/single-cell platform differences well</td></tr>
  <tr><td>SCDC, DWLS, EPIC, quanTIseq</td><td>Ensemble NNLS, dampened weighted least squares, constrained with mRNA-content correction</td><td>quanTIseq and EPIC return absolute fractions including an "uncharacterised" cell compartment</td></tr>
  <tr><td>xCell, GSVA, ssGSEA</td><td>Enrichment scores, not proportions</td><td>Good for comparing one cell type across samples; not interpretable as fractions</td></tr>
  <tr><td>Scaden, TAPE</td><td>Deep learning trained on simulated mixtures</td><td>Strong benchmark performance; needs representative training data</td></tr></tbody></table></div>
  <p><b>Single-cell references</b> changed practice: instead of a fixed marker panel you can build <code>S</code> from an atlas of the same tissue, choose the resolution (CD4 vs CD4 naive/memory/Treg), and pseudobulk it to the right scale.</p>`},
  {title:'Choosing the reference',anim:'sigchoice',caption:'The same bulk sample, four references. Only the first gives usable proportions.',html:`<ul><li><b>Match the tissue.</b> A PBMC signature on a solid tumour has no stromal, epithelial or malignant compartment, so their signal is forced onto immune types.</li>
  <li><b>Include an "other" or uncharacterised compartment</b> when you cannot enumerate every type (quanTIseq and EPIC do this explicitly).</li>
  <li><b>Match resolution to identifiability.</b> Asking for 25 highly similar subtypes makes <code>S</code> nearly collinear; estimates become unstable even though the fit looks fine.</li>
  <li><b>Handle platform differences</b> with batch correction (CIBERSORTx B-mode), gene-wise transforms (Bisque) or platform-matched references.</li>
  <li><b>Activation states matter.</b> Stimulated T cells do not look like resting ones; consider state-aware references in inflammation.</li></ul>`},
  {title:'Reference-free and semi-supervised',html:`<p>Where no reference exists, matrix factorisation can estimate both <code>S</code> and <code>f</code>: NMF-based methods (CellDistinguisher, Linseed, debCAM), or surrogate-variable approaches that simply <i>adjust</i> for composition without naming the components. These recover axes of variation that often correspond to cell types but need interpretation, and are sensitive to initialisation and to the number of components chosen.</p>
  <p>For methylation data, reference-free (RefFreeEWAS, ReFACTor) and reference-based (Houseman, EpiDISH) deconvolution are both standard, and blood cell composition is a mandatory covariate in most EWAS.</p>`},
  {title:'Using the proportions',html:`<ul><li><b>As a covariate</b>: include estimated proportions in the differential-expression design so that regulation within cell types is separated from composition shifts. Beware collinearity — proportions sum to one, so drop one or use a transformation.</li>
  <li><b>As the phenotype</b>: immune infiltration itself is the outcome in many immuno-oncology analyses.</li>
  <li><b>For cell-type-specific expression</b>: interaction models (<code>~ group * proportion</code>), CIBERSORTx group-mode imputation, or methods like <b>bMIND</b> and <b>CIBERSORTx HiRes</b> estimate per-type expression from bulk — useful but heavily model-dependent.</li>
  <li><b>Compare relatively.</b> Proportions from different signatures or methods are not on the same scale; within one pipeline, differences between samples are far more trustworthy than absolute values.</li></ul>`},
  {title:'Benchmarking',html:`<p>Always validate on data where the answer is known:</p>
  <ul><li><b>In-silico mixtures</b> from single-cell data at known proportions (hold out the cells used to build the signature).</li>
  <li><b>Physical mixtures</b> of purified cell types, or bulk samples with matched flow cytometry / CyTOF counts.</li>
  <li>Report both <b>correlation across samples per cell type</b> (does it track changes?) and <b>absolute error</b> (is the level right?). Methods often do well on one and badly on the other — rare types are systematically the worst.</li>
  <li>Independent benchmarks consistently find that no method wins everywhere, and that reference quality dominates method choice.</li></ul>`}
 ],
 workflow:{title:'Bulk deconvolution',steps:[
  {phase:'pre',name:'Prepare bulk expression',tools:'salmon/STAR + tximport',in:'FASTQ',out:'TPM matrix',what:'Use linear-scale TPM or CPM, not log values; keep all genes needed by the signature.',qc:'Check that signature genes are detected at all.'},
  {phase:'pre',name:'Choose or build a reference',tools:'LM22, tissue scRNA atlas',in:'Reference data',out:'Signature matrix',what:'Match tissue, resolution and platform; pseudobulk single-cell data per type; include an uncharacterised compartment if needed.'},
  {phase:'qc',name:'Harmonise scales',tools:'CIBERSORTx B-mode, Bisque',in:'Bulk + reference',out:'Harmonised inputs',what:'Correct platform differences and per-cell mRNA content before fitting.'},
  {phase:'core',name:'Estimate proportions',tools:'CIBERSORTx, MuSiC, DWLS, Scaden',in:'Harmonised inputs',out:'Proportions',what:'Fit the constrained model; run at least two methods and compare.',cmd:'Rscript -e \'library(MuSiC); p <- music_prop(bulk.mtx = bulk, sc.sce = sce, clusters = "celltype", samples = "subject"); write.csv(p$Est.prop.weighted, "props.csv")\''},
  {phase:'qc',name:'Diagnose the fit',tools:'residuals, correlation p-value',in:'Proportions',out:'QC',what:'Large residuals or a poor reconstruction p-value mean the reference is wrong or incomplete.',qc:'Reconstruction correlation; sum of proportions; rare-type stability across bootstraps.'},
  {phase:'down',name:'Validate',tools:'flow cytometry, in-silico mixtures',in:'Proportions',out:'Validated estimates',what:'Compare with an orthogonal measurement on at least a subset of samples.'},
  {phase:'down',name:'Use in the model',tools:'limma/DESeq2 with covariates',in:'Validated estimates',out:'Adjusted results',what:'Adjust differential expression for composition, or analyse composition as the outcome.'},
  {phase:'out',name:'Report',tools:'figures, methods text',in:'Adjusted results',out:'Report',what:'Name the signature, method, version, and state that values are relative mRNA fractions.'}]},
 codeIntro:'MuSiC with a single-cell reference, in-silico benchmarking, and composition-adjusted differential expression.',
 code:[
  {title:'Build a signature and deconvolve with MuSiC',lang:'r',code:'library(MuSiC); library(SingleCellExperiment); library(Biobase)\n\n# single-cell reference for the same tissue\nsce <- readRDS("tissue_atlas_sce.rds")              # colData: celltype, subject\nbulk <- as.matrix(read.csv("bulk_tpm.csv", row.names = 1))\n\nprops <- music_prop(bulk.mtx = bulk, sc.sce = sce,\n                    clusters = "celltype", samples = "subject",\n                    select.ct = c("T_CD4","T_CD8","Mono","B","NK","Fibroblast","Epithelial"),\n                    verbose = TRUE)\n\nest <- props$Est.prop.weighted\nround(head(est), 3)\nrowSums(est)            # should be ~1',note:'select.ct is the single most consequential argument: any real cell type you omit is redistributed onto the ones you keep.'},
  {title:'Benchmark on in-silico mixtures',lang:'r',code:'set.seed(1)\ncells <- colData(sce)\nholdout <- sample(colnames(sce), ncol(sce) %/% 3)      # cells NOT used in the reference\nsig_sce <- sce[, setdiff(colnames(sce), holdout)]\n\nmake_mix <- function(n = 50) {\n  types <- unique(cells$celltype)\n  f <- matrix(rgamma(n * length(types), 1), n, length(types), dimnames = list(NULL, types))\n  f <- f / rowSums(f)\n  mix <- sapply(seq_len(n), function(i) {\n    ids <- unlist(lapply(types, function(t) sample(holdout[cells[holdout, "celltype"] == t],\n                                                   round(f[i, t] * 500), replace = TRUE)))\n    Matrix::rowSums(counts(sce)[, ids])\n  })\n  list(bulk = mix, truth = f)\n}\n\nm <- make_mix()\nfit <- music_prop(bulk.mtx = m$bulk, sc.sce = sig_sce, clusters = "celltype", samples = "subject")\nest <- fit$Est.prop.weighted[, colnames(m$truth)]\n\ndata.frame(celltype = colnames(m$truth),\n           r   = diag(cor(est, m$truth)),\n           mae = colMeans(abs(est - m$truth)))'},
  {title:'Adjust differential expression for composition',lang:'r',code:'library(limma); library(edgeR)\n\nprops <- read.csv("props.csv", row.names = 1)\n# drop one type to avoid perfect collinearity (proportions sum to 1)\ncov <- props[, setdiff(colnames(props), "Other")]\n\ndesign <- model.matrix(~ group + ., data = cbind(meta["group"], cov))\n\ny <- DGEList(counts); y <- calcNormFactors(y)\nv <- voom(y, design, plot = FALSE)\nfit <- eBayes(lmFit(v, design))\n\nunadj <- topTable(eBayes(lmFit(voom(y, model.matrix(~ group, meta)),\n                               model.matrix(~ group, meta))), coef = 2, n = Inf)\nadj   <- topTable(fit, coef = 2, n = Inf)\n\ncat(sum(unadj$adj.P.Val < 0.05), "genes before adjustment;",\n    sum(adj$adj.P.Val < 0.05), "after\\n")',note:'A large drop after adjustment is informative, not disappointing: most of the original signal was a shift in which cells were present.'},
  {title:'Methylation deconvolution',lang:'r',code:'library(EpiDISH)\ndata(centDHSbloodDMC.m)                      # blood reference, 7 cell types\nout <- epidish(beta.m = beta, ref.m = centDHSbloodDMC.m[, 1:7], method = "RPC")\nround(head(out$estF), 3)\n\n# include as covariates in an EWAS\ndesign <- model.matrix(~ phenotype + age + sex + out$estF[, -1])'}],
 sim:'deconvLab', simTitle:'Lab: solve the mixture', simIntro:'Fit proportions for a five-type mixture. Then tick "drop one cell type" and watch the missing 12% get redistributed onto the types that remain — with no obvious warning sign in the output.',
 sims:{deconvLab}, anims:{mixHero,sigchoice},
 pitfalls:[
  {t:'A missing cell type',d:'It is never estimated as zero; its signal inflates whichever types look most similar.'},
  {t:'Log-transformed input',d:'The model is linear. Deconvolving log values silently distorts everything.'},
  {t:'Treating fractions as cell counts',d:'They are mRNA fractions unless corrected for per-cell RNA content.'},
  {t:'Too fine a resolution',d:'Highly similar subtypes make the signature collinear and estimates unstable.'},
  {t:'Comparing across methods',d:'Proportions from different signatures are on different scales; compare within one pipeline.'},
  {t:'Skipping composition adjustment',d:'Many bulk "differential expression" hits are composition shifts in disguise.'}],
 practice:{intro:'Deconvolution is a linear inverse problem where everything difficult lives in the signature matrix.',dos:['<b>Match the reference to the tissue</b> and include every cell type present, or an explicit \'uncharacterised\' compartment.','<b>Use linear-scale input</b> (TPM/CPM), never log values.','<b>Normalise per class to its own internal standard of reliability</b>: check that marker genes are detected at all.','<b>Benchmark on in-silico mixtures</b> built from held-out cells, and report correlation and absolute error separately.','<b>Prefer methods with uncertainty or an unknown class</b> over forced hard assignment.','<b>Validate a subset against flow cytometry or imaging.</b>','<b>Compare proportions within one pipeline</b>, not across methods or signatures.','<b>Adjust differential expression for composition</b>, dropping one proportion to avoid collinearity.'],donts:['<b>Don\'t deconvolve log-transformed data.</b>','<b>Don\'t omit a cell type that is present</b> — its signal is redistributed, invisibly.','<b>Don\'t report fractions as cell counts</b> without per-cell mRNA content correction.','<b>Don\'t ask for 25 highly similar subtypes</b> and expect stable estimates.','<b>Don\'t compare xCell-style enrichment scores as if they were proportions.</b>','<b>Don\'t ignore platform mismatch</b> between a microarray signature and RNA-seq data.'],recovery:[{s:'Proportions do not sum to one or include negatives',c:'Unconstrained least squares.',f:'Use a non-negative, sum-constrained method; negatives are a sign the model is mis-specified.'},{s:'One cell type is estimated at implausibly high proportion',c:'A missing type being absorbed, or collinear signatures.',f:'Add the missing type; check the condition number of the signature matrix and merge indistinguishable subtypes.'},{s:'Estimates correlate with truth but are systematically off',c:'Per-cell mRNA content differences.',f:'Apply a content correction or report relative changes between samples rather than absolute fractions.'},{s:'Most differential-expression hits disappear after composition adjustment',c:'They were composition shifts.',f:'That is the finding — report it as such rather than weakening the adjustment.'},{s:'Results change completely with a different signature matrix',c:'Reference quality dominates method choice.',f:'Benchmark both references against in-silico mixtures from your own tissue and pick on evidence.'}],rules:'<b>Any cell type you leave out of the reference does not come back as zero — it comes back inside the others.</b>'},
 quiz:[
  {q:'What does deconvolution actually estimate from bulk RNA-seq?',o:['Absolute cell counts','Relative mRNA fractions attributable to each cell type','Per-cell expression','DNA copy number'],a:1,why:'Converting to cell fractions needs per-cell mRNA content correction.'},
  {q:'A cell type making up 20% of the sample is absent from the signature matrix. What happens?',o:['It is estimated as 20% anyway','Its signal is redistributed onto the included types, biasing them','The fit fails with an error','Proportions sum to 0.8'],a:1,why:'The model must explain the bulk with the columns it has.'},
  {q:'Why should input be on a linear scale?',o:['To save memory','Because the mixture model is a linear sum of profiles','To improve plots','Because of multiple testing'],a:1,why:'Averaging happens before any log transform.'},
  {q:'Many bulk differential-expression hits disappear after adjusting for estimated proportions. This means:',o:['The adjustment is wrong','Much of the original signal reflected a change in cell composition','The samples were swapped','The signature was too large'],a:1,why:'Which is often the real biological finding — just not a within-cell regulatory one.'},
  {q:'Which approach gives scores rather than proportions?',o:['CIBERSORTx','MuSiC','xCell / ssGSEA enrichment','DWLS'],a:2,why:'Enrichment scores compare one cell type across samples but do not sum to one.'},
  {q:'Best practice when benchmarking a deconvolution method on single-cell data?',o:['Use the same cells for the signature and the mixtures','Hold out cells not used to build the signature, and report both correlation and absolute error','Only report correlation','Use log-transformed mixtures'],a:1,why:'Reusing cells inflates performance; both metrics are needed because methods often pass one and fail the other.'}],
 resources:[
  {t:'CIBERSORTx',u:'https://cibersortx.stanford.edu/',d:'signature building, batch correction, high-resolution modes'},
  {t:'MuSiC',u:'https://xuranw.github.io/MuSiC/',d:'single-cell-reference weighted deconvolution'},
  {t:'Bisque',u:'https://github.com/cozygene/bisque',d:'cross-platform reference-based decomposition'},
  {t:'immunedeconv',u:'https://github.com/omnideconv/immunedeconv',d:'unified R interface to many methods'},
  {t:'omnideconv',u:'https://omnideconv.org/',d:'benchmarking framework and second-generation methods'},
  {t:'EpiDISH',u:'https://bioconductor.org/packages/EpiDISH/',d:'methylation-based deconvolution'}]
});
})();
