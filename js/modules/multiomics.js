/* Module: Multi-omics integration */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: factor decomposition ---- */
function mofa(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(4);
  const views=[{n:'RNA',w:150,c:'var(--C)'},{n:'Protein',w:90,c:'var(--T)'},{n:'Methylation',w:120,c:'var(--G)'}];
  const cellv=Array.from({length:400},()=>rnd());
  const draw=()=>{ const k=Math.min(1,(t%8000)/4000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Several data matrices, one set of hidden factors shared by the samples</text>`;
    let x=30; views.forEach((v,vi)=>{ g+=`<text x="${x}" y="62" font-size="13" font-weight="700" fill="${v.c}">${v.n}</text>`; for(let r=0;r<12;r++) for(let c=0;c<v.w/15;c++){ const val=cellv[(r*13+c*7+vi*31)%400]; g+=`<rect x="${x+c*15}" y="${70+r*14}" width="13" height="12" fill="${v.c}" opacity="${0.15+val*0.75*(1-k*0.6)}"/>`; } x+=v.w+18; });
    g+=`<text x="30" y="250" font-size="12.5" fill="var(--mute)">40 samples (rows) × thousands of features per omic (columns)</text>`;
    const zx=430; g+=`<text x="${zx}" y="62" font-size="13" font-weight="700" fill="var(--ink)" opacity="${k}">Z: factors</text>`;
    for(let r=0;r<12;r++) for(let f=0;f<3;f++){ const val=cellv[(r*5+f*11)%400]; g+=`<rect x="${zx+f*18}" y="${70+r*14}" width="16" height="12" fill="${['var(--A)','var(--C)','var(--T)'][f]}" opacity="${k*(0.2+val*0.8)}"/>`; }
    g+=`<text x="${zx+65}" y="160" font-size="20" fill="var(--ink)" opacity="${k}">×</text>`;
    const hx=530; g+=`<text x="${hx}" y="62" font-size="13" font-weight="700" fill="var(--ink)" opacity="${k}">Variance explained (R²)</text>`;
    const r2=[[0.32,0.28,0.18],[0.21,0.01,0.02],[0.01,0.15,0.0]];
    ['Factor 1','Factor 2','Factor 3'].forEach((f,fi)=>{ g+=`<text x="${hx}" y="${96+fi*40}" font-size="12.5" fill="var(--ink)" opacity="${k}">${f}</text>`; views.forEach((v,vi)=>{ g+=`<rect x="${hx+64+vi*58}" y="${80+fi*40}" width="54" height="34" rx="5" fill="var(--A)" opacity="${k*(0.08+r2[fi][vi]*2.6)}"/><text x="${hx+91+vi*58}" y="${102+fi*40}" text-anchor="middle" font-size="12" fill="var(--ink)" opacity="${k}">${Math.round(r2[fi][vi]*100)}%</text>`; }); });
    views.forEach((v,vi)=>g+=`<text x="${hx+91+vi*58}" y="${210}" text-anchor="middle" font-size="11.5" fill="${v.c}" opacity="${k}">${v.n.slice(0,5)}</text>`);
    g+=`<text x="430" y="250" font-size="12.5" fill="var(--mute)" opacity="${k}">Factor 1 is shared by all omics; factor 2 is RNA-specific;</text><text x="430" y="270" font-size="12.5" fill="var(--mute)" opacity="${k}">factor 3 lives mostly in the proteome.</text>`;
    g+=`<text x="30" y="320" font-size="12.5" fill="var(--mute)">MOFA+ decomposes each view as Z · Wᵥᵀ + noise; the weights Wᵥ say which genes, proteins or CpGs drive each factor.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- integration designs ---- */
function designs(el){
  const svg=stage(el,'0 0 800 300',260); let cur='Vertical';
  const D={Vertical:'Same samples, different omics (matched). Integrate through the shared samples: MOFA+, DIABLO, iCluster, SNF; for single cells, WNN or totalVI on multiome/CITE-seq.',Horizontal:'Same omic, different sample sets (batches, studies). This is batch integration: Harmony, ComBat, scVI.',Diagonal:'Different omics measured in different samples or cells. Needs shared anchors in feature space (e.g. gene activity from ATAC) or biology; GLUE, Seurat bridge integration. Least constrained, most assumption-laden.',Mosaic:'Some samples have several omics, others one. Methods such as MultiVI, StabMap and MOFA+ (which tolerates missing views) use the overlap to connect everything.'};
  const bar=R.h(`<div class="filters">${Object.keys(D).map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${k}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const block=(x,y,w,h,c,l)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" opacity=".3" stroke="${c}"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="13" fill="var(--ink)" font-weight="600">${l}</text>`;
  const draw=()=>{ let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${cur} integration</text><text x="40" y="60" font-size="12" fill="var(--mute)">samples ↓   features →</text>`;
    if(cur==='Vertical'){ g+=block(60,74,200,170,'var(--C)','RNA')+block(270,74,130,170,'var(--T)','Protein')+block(410,74,160,170,'var(--G)','Methylation')+`<line x1="40" y1="74" x2="40" y2="244" stroke="var(--A)" stroke-width="4"/><text x="600" y="160" font-size="13" fill="var(--A)">shared samples</text>`; }
    if(cur==='Horizontal'){ g+=block(60,74,260,80,'var(--C)','RNA · study 1')+block(60,164,260,80,'var(--C)','RNA · study 2')+`<line x1="60" y1="64" x2="320" y2="64" stroke="var(--A)" stroke-width="4"/><text x="350" y="120" font-size="13" fill="var(--A)">shared features (genes)</text>`; }
    if(cur==='Diagonal'){ g+=block(60,74,220,80,'var(--C)','RNA · cells A')+block(300,164,220,80,'var(--G)','ATAC · cells B')+`<path d="M280,114 C330,114 300,204 300,204" stroke="var(--A)" stroke-width="3" fill="none" stroke-dasharray="6 4"/><text x="560" y="140" font-size="13" fill="var(--A)">no shared samples or features:</text><text x="560" y="160" font-size="13" fill="var(--A)">link via prior knowledge</text>`; }
    if(cur==='Mosaic'){ g+=block(60,74,200,80,'var(--C)','RNA')+block(270,74,160,80,'var(--T)','Protein')+block(60,164,200,80,'var(--C)','RNA only')+block(440,164,160,80,'var(--G)','ATAC only')+`<text x="620" y="120" font-size="13" fill="var(--A)">partially overlapping</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${cur}.</b> ${D[cur]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=b.dataset.k; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: joint factor analysis ---- */
function pcaK(X,n,k){ /* X: n x p (rows samples), centred. returns k score vectors via eigen of XX^T */
  const K=Array.from({length:n},()=>new Float64Array(n)); for(let i=0;i<n;i++) for(let j=i;j<n;j++){ let s=0; const a=X[i],b=X[j]; for(let q=0;q<a.length;q++) s+=a[q]*b[q]; K[i][j]=K[j][i]=s; }
  const out=[]; for(let c=0;c<k;c++){ let v=new Float64Array(n).map((_,i)=>Math.sin(i*1.3+c)+1.1); let lam=0;
    for(let it=0;it<200;it++){ const w=new Float64Array(n); for(let i=0;i<n;i++){ let s=0; for(let j=0;j<n;j++) s+=K[i][j]*v[j]; w[i]=s; } const nr=Math.hypot(...w); if(!nr) break; lam=nr; v=w.map(x=>x/nr); }
    out.push(v); for(let i=0;i<n;i++) for(let j=0;j<n;j++) K[i][j]-=lam*v[i]*v[j]; }
  return out; }
function factorLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Shared treatment signal <output></output></span><input type="range" id="fs" min="0" max="2" step="0.1" value="1"></label>
   <label><span>RNA-only signal (e.g. cell cycle) <output></output></span><input type="range" id="fr" min="0" max="2" step="0.1" value="1.2"></label>
   <label><span>Protein-only signal (e.g. secretion) <output></output></span><input type="range" id="fp" min="0" max="2" step="0.1" value="1"></label>
   <label><span>Noise <output></output></span><input type="range" id="fn" min="0.3" max="3" step="0.1" value="1"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fb" checked style="min-height:0;width:18px;height:18px"> Scale each omic to equal total variance</label>
   <button id="fnew">New samples</button>
   <p class="note">40 samples (20 treated, 20 control). RNA has 300 features, protein 40. Three hidden programmes: a shared treatment effect, an RNA-only one and a protein-only one. The app runs a joint PCA (a simple cousin of MOFA+) and reports what each factor explains in each omic.</p></div>
   <div><div class="fig" style="min-height:200px"><svg id="fh"></svg></div><div class="fig" style="min-height:220px"><svg id="fsc"></svg></div><div class="verdict" id="fv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=5; const n=40, p1=300, p2=40;
  const paint=()=>{ const a=+R.$('#fs',el).value, b=+R.$('#fr',el).value, c=+R.$('#fp',el).value, nz=+R.$('#fn',el).value, block=R.$('#fb',el).checked; const rnd=R.rng(seed);
    const grp=Array.from({length:n},(_,i)=>i<20?1:-1); const z1=grp.map(g=>g+R.gauss(rnd)*0.3), z2=Array.from({length:n},()=>R.gauss(rnd)), z3=Array.from({length:n},()=>R.gauss(rnd));
    const W1r=Array.from({length:p1},()=>rnd()<0.2?R.gauss(rnd):0), W2r=Array.from({length:p1},()=>rnd()<0.3?R.gauss(rnd):0), W1p=Array.from({length:p2},()=>rnd()<0.3?R.gauss(rnd):0), W3p=Array.from({length:p2},()=>rnd()<0.4?R.gauss(rnd):0);
    const Xr=[],Xp=[]; for(let i=0;i<n;i++){ Xr.push(Float64Array.from({length:p1},(_,j)=>a*z1[i]*W1r[j]+b*z2[i]*W2r[j]+R.gauss(rnd)*nz)); Xp.push(Float64Array.from({length:p2},(_,j)=>a*z1[i]*W1p[j]+c*z3[i]*W3p[j]+R.gauss(rnd)*nz)); }
    const centre=X=>{ const p=X[0].length; for(let j=0;j<p;j++){ let m=0; for(let i=0;i<n;i++) m+=X[i][j]; m/=n; for(let i=0;i<n;i++) X[i][j]-=m; } };
    centre(Xr); centre(Xp); const tv=X=>X.reduce((s,r)=>s+r.reduce((t,v)=>t+v*v,0),0); const vr=tv(Xr), vp=tv(Xp);
    const sr=block?1/Math.sqrt(vr):1, sp=block?1/Math.sqrt(vp):1;
    const J=Xr.map((r,i)=>{ const o=new Float64Array(p1+p2); for(let j=0;j<p1;j++) o[j]=r[j]*sr; for(let j=0;j<p2;j++) o[p1+j]=Xp[i][j]*sp; return o; });
    const Z=pcaK(J,n,3);
    const r2=(X,z,v)=>{ const p=X[0].length; let s=0; for(let j=0;j<p;j++){ let d=0; for(let i=0;i<n;i++) d+=X[i][j]*z[i]; s+=d*d; } return s/v; };
    const R2=Z.map(z=>[r2(Xr,z,vr),r2(Xp,z,vp)]);
    const corr=(x,y)=>{ const mx=x.reduce((a,b)=>a+b,0)/n, my=y.reduce((a,b)=>a+b,0)/n; let sxy=0,sx=0,sy=0; for(let i=0;i<n;i++){ sxy+=(x[i]-mx)*(y[i]-my); sx+=(x[i]-mx)**2; sy+=(y[i]-my)**2; } return sxy/Math.sqrt(sx*sy||1); };
    const lab=Z.map(z=>{ const cs=[['treatment',Math.abs(corr([...z],z1))],['RNA-only',Math.abs(corr([...z],z2))],['protein-only',Math.abs(corr([...z],z3))]].sort((x,y)=>y[1]-x[1]); return cs[0][1]>0.6?cs[0][0]:'mixed / noise'; });
    /* heatmap */
    const h=R.$('#fh',el), W=h.parentNode.clientWidth||520, H=200; let g=`<text x="10" y="16" font-size="12.5" fill="var(--mute)">Variance explained per factor and omic (best match to the true programme)</text>`; const cw=Math.min(130,(W-230)/2);
    ['RNA','Protein'].forEach((v,vi)=>g+=`<text x="${210+vi*(cw+8)+cw/2}" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="${vi?'var(--T)':'var(--C)'}">${v}</text>`);
    R2.forEach((row,k)=>{ const y=52+k*46; g+=`<text x="10" y="${y+24}" font-size="13" font-weight="600" fill="var(--ink)">Factor ${k+1}</text><text x="80" y="${y+24}" font-size="12" fill="var(--mute)">${lab[k]}</text>`; row.forEach((val,vi)=>{ g+=`<rect x="${210+vi*(cw+8)}" y="${y}" width="${cw}" height="38" rx="6" fill="var(--A)" opacity="${0.06+Math.min(1,val*2.2)}"/><text x="${210+vi*(cw+8)+cw/2}" y="${y+24}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${(val*100).toFixed(0)}%</text>`; }); });
    h.setAttribute('viewBox',`0 0 ${W} ${H}`); h.innerHTML=g;
    /* scatter factor 1 vs 2 */
    const s=R.$('#fsc',el), H2=220; const xs=Z[0], ys=Z[1]; const mx=Math.max(...xs.map(Math.abs))*1.15, my=Math.max(...ys.map(Math.abs))*1.15;
    let g2=`<text x="10" y="16" font-size="12.5" fill="var(--mute)">Samples on factors 1 and 2 (red = treated, blue = control)</text><line x1="${W/2}" x2="${W/2}" y1="24" y2="${H2-6}" stroke="var(--line)"/><line x1="10" x2="${W-10}" y1="${(H2+18)/2}" y2="${(H2+18)/2}" stroke="var(--line)"/>`;
    for(let i=0;i<n;i++) g2+=`<circle cx="${W/2+xs[i]/mx*(W/2-20)}" cy="${(H2+18)/2-ys[i]/my*(H2/2-24)}" r="5" fill="${grp[i]>0?'var(--T)':'var(--C)'}" opacity=".85"/>`;
    s.setAttribute('viewBox',`0 0 ${W} ${H2}`); s.innerHTML=g2;
    const found=new Set(lab); let v=''; if(!block&&!found.has('protein-only')&&c>0.5) v+='<b>RNA dominates:</b> with 300 RNA features against 40 proteins, an unscaled joint analysis spends its factors on RNA variation and misses the protein-only programme. Scale views (MOFA+ does this per view; DIABLO weights blocks). ';
    if(nz>2) v+='High noise: weak programmes collapse into "mixed / noise" factors. More samples, or feature selection per omic, help. ';
    if(!v) v=`Recovered: ${[...found].filter(x=>x!=='mixed / noise').join(', ')||'nothing clear'}. A factor explaining variance in both omics is a shared biological axis; one confined to a single omic may be biology (post-transcriptional control) or a technical effect in that assay.`;
    R.$('#fv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#fnew',el).onclick=()=>{seed++;paint();};
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,120);}); ro.observe(el); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'multiomics', title:'Multi-omics integration', short:'Multi-omics integration', track:'Pipelines & integration', color:'var(--A)', level:'Advanced', time:'≈ 5 hours', hero:'mofa',
 tagline:'Combine transcriptomics, proteomics, epigenomics and more: study designs, preprocessing each layer, factor models (MOFA+), supervised integration (DIABLO), single-cell multimodal methods, networks, and how to tell biology from artefact.',
 overview:`<p>Each omic sees one layer of the cell. RNA tells you what is being made, protein what is there, phosphorylation what is active, chromatin what could be expressed, metabolites what the cell is doing. <b>Integration</b> asks questions no single layer can: which regulatory programme connects open chromatin to expression, why mRNA and protein disagree, which multi-layer signature separates responders from non-responders.</p>
 <p>Integration is not a single tool. It starts with design (are the same samples measured in every layer?), runs each layer through its own validated pipeline (the other modules of this course), then chooses a method that matches the question: unsupervised discovery (MOFA+), prediction (DIABLO, multi-block PLS), single-cell joint embeddings (WNN, totalVI, MultiVI), or knowledge-driven networks.</p>`,
 objectives:['Classify designs as vertical, horizontal, diagonal or mosaic','Preprocess and scale each omic so no layer dominates','Run and interpret MOFA+: factors, weights, variance explained','Build a supervised multi-omics classifier with DIABLO and validate it','Integrate single-cell multimodal data with WNN','Connect results to pathways and networks, and organise it all reproducibly with Nextflow'],
 concepts:[
  {title:'Designs: what is shared?',anim:'designs',caption:'The kind of overlap between data sets decides which methods are even possible.',html:`<p>Ask first: <b>are the same biological samples measured in every omic?</b> Matched designs (vertical integration) are by far the most powerful; plan them from the start by splitting each sample into aliquots for RNA, protein and metabolites. When layers come from different samples, you can only integrate through prior knowledge (genes ↔ proteins, peaks ↔ genes) or at the level of results.</p>
  <ul><li><b>Early</b> (concatenate features, then analyse) — simple, but the biggest layer dominates.</li><li><b>Intermediate</b> (joint latent space: MOFA+, DIABLO, WNN) — the usual choice.</li><li><b>Late</b> (analyse each layer, combine results: overlapping gene lists, rank aggregation, pathway-level integration) — robust, loses cross-layer covariation.</li></ul>`},
  {title:'Preparing each layer',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Layer</th><th>Typical preprocessing before integration</th></tr></thead><tbody>
  <tr><td>RNA-seq</td><td>DESeq2 <code>vst</code>, top ~2–5k variable genes</td></tr>
  <tr><td>Proteomics</td><td>log2 MaxLFQ/DIA-NN intensities, normalised, filtered for completeness; keep NAs if the method allows (MOFA+ does)</td></tr>
  <tr><td>Phosphoproteomics</td><td>Class I sites, log2, protein-normalised if the question is stoichiometry</td></tr>
  <tr><td>Methylation</td><td>M-values, most variable CpGs or region summaries</td></tr>
  <tr><td>ATAC / ChIP</td><td>Counts in consensus peaks, vst/TF-IDF, or gene-activity scores</td></tr>
  <tr><td>Metabolomics</td><td>log, Pareto or auto-scaling, batch-corrected (QC samples)</td></tr></tbody></table></div>
  <p>Then: <b>match sample IDs</b> exactly across layers (the most common silent error), remove or model batch effects within each layer, and <b>balance layers</b> — feature selection and per-view scaling so that 20,000 genes do not drown 300 metabolites. The lab shows what happens without it.</p>`},
  {title:'Unsupervised: MOFA+',html:`<p><b>MOFA+</b> (Multi-Omics Factor Analysis) models each view as Z·Wᵥᵀ + noise with sparsity priors. It handles missing samples per view, different likelihoods (Gaussian, Bernoulli, Poisson), and groups (e.g. batches or patients). Outputs:</p>
  <ul><li><b>Variance explained</b> per factor per view — which factors are shared and which are view-specific.</li><li><b>Factor values</b> per sample — correlate with clinical covariates, survival, treatment.</li><li><b>Weights</b> per feature — the genes, proteins and CpGs that drive each factor; run enrichment on them.</li></ul>
  <p>Factor 1 is not automatically interesting: check that strong factors are not batch, sex, tumour purity or sample quality before calling them biology.</p>`},
  {title:'Supervised: DIABLO and prediction',html:`<p><b>DIABLO</b> (mixOmics, multi-block sparse PLS-DA) finds components that both correlate across omics and discriminate predefined groups, selecting a small number of features per layer. A design matrix sets how strongly layers should agree with each other versus discriminate the outcome.</p>
  <ul><li>Tune the number of components and features per block by <b>cross-validation</b> (<code>tune.block.splsda</code>); report balanced error rate from repeated CV.</li>
  <li>With 40 samples and 30,000 features, perfect separation is guaranteed by chance. Always validate on held-out or external samples.</li>
  <li>Alternatives: multi-block / stacked machine learning (elastic net per layer + meta-learner), MOGONET (graph networks), and survival-aware methods.</li></ul>`},
  {title:'Single-cell multimodal integration',html:`<ul><li><b>CITE-seq</b> (RNA + surface proteins): WNN in Seurat or <b>totalVI</b> (scvi-tools) learns a joint latent space and denoises protein counts.</li>
  <li><b>10x Multiome</b> (RNA + ATAC from the same nucleus): WNN, <b>MultiVI</b>, ArchR; then link peaks to genes and infer regulatory networks — QuaDBio's <b>Pando</b> and the scMultiome vignette walk through exactly this.</li>
  <li><b>Unpaired</b> modalities (scRNA from one set of cells, scATAC from another): GLUE, Seurat bridge integration, using gene activity or a multiome "bridge" data set.</li>
  <li><b>muon / MuData</b> and <b>SpatialData</b> hold several modalities in one object for Python workflows.</li></ul>
  <p><b>WNN</b> (weighted nearest neighbours) learns, per cell, how much to trust each modality, and builds one neighbour graph — useful when, for example, protein resolves T-cell subsets that RNA cannot.</p>`},
  {title:'Networks, pathways and mechanisms',html:`<ul><li><b>Pathway-level integration</b>: score pathways in each layer (GSVA, PROGENy for signalling footprints, decoupler for TF activity from RNA, KSEA for kinases from phospho) and compare scores across layers.</li>
  <li><b>Prior-knowledge networks</b>: COSMOS and CARNIVAL connect kinase, TF and metabolite activities through signalling and metabolic networks to propose causal mechanisms.</li>
  <li><b>mRNA–protein discordance</b> is information: low correlation genes point to translational control, protein turnover or secretion.</li>
  <li><b>Metabolic models</b>: constrain genome-scale models with expression or proteomics (e.g. via COBRApy/Troppo context-specific models) and compare predicted fluxes with metabolomics.</li></ul>`},
  {title:'Reproducible multi-omics with Nextflow',html:`<p>Run each layer with its own versioned pipeline (nf-core/rnaseq, quantms, atacseq, methylseq, metaboigniter) from one master samplesheet with a shared <code>sample_id</code>. Then a small integration workflow joins the outputs:</p>
  ${R.codeBlock({title:'integrate.nf',lang:'groovy',code:"workflow {\n    rna_ch  = channel.fromPath(params.rna_counts)\n    prot_ch = channel.fromPath(params.protein_matrix)\n    meta_ch = channel.fromPath(params.samplesheet)\n\n    MATCH_SAMPLES(rna_ch, prot_ch, meta_ch)          // fails loudly on ID mismatch\n    MOFA(MATCH_SAMPLES.out.mudata)\n    DIABLO(MATCH_SAMPLES.out.mudata, params.outcome)\n    REPORT(MOFA.out.model.mix(DIABLO.out.perf).collect())\n}\n\nprocess MOFA {\n    container 'bioconductor/bioconductor_docker:RELEASE_3_20'\n    input:  path mudata\n    output: path 'mofa_model.hdf5', emit: model\n    script: \"Rscript ${projectDir}/bin/run_mofa.R ${mudata}\"\n}"})}
  <p>The Nextflow module explains every construct used here.</p>`}
 ],
 workflow:{title:'Matched multi-omics study',steps:[
  {phase:'wet',name:'Design & split samples',tools:'sample tracking',in:'Biological samples',out:'Matched aliquots',what:'Plan replicates and randomise batches; split each sample for every omic; record one sample_id everywhere.',qc:'Balanced groups per batch in every layer.'},
  {phase:'raw',name:'Generate each layer',tools:'RNA-seq, LC-MS, ATAC, methylation',in:'Matched aliquots',out:'Raw data per omic',what:'Run each assay with its own QC and controls.'},
  {phase:'pre',name:'Process each layer',tools:'nf-core/rnaseq, quantms, atacseq, methylseq',in:'Raw data per omic',out:'Feature matrices',what:'Versioned pipelines turn raw data into normalised matrices, each checked with the QC from its own module.'},
  {phase:'qc',name:'Harmonise samples',tools:'R / Python',in:'Feature matrices',out:'Matched MuData / MAE',what:'Match IDs, check sex and genotype concordance between layers to catch swaps, remove outliers consistently.',qc:'Sample swap checks (XIST/RPS4Y1 RNA vs proteins vs methylation).'},
  {phase:'pre',name:'Select & scale features',tools:'vst, HVGs, per-view scaling',in:'Matched MuData / MAE',out:'Integration-ready views',what:'Choose informative features per layer and balance layer sizes.'},
  {phase:'core',name:'Unsupervised factors',tools:'MOFA+',in:'Integration-ready views',out:'Factors & weights',what:'Fit the factor model; inspect variance explained; relate factors to covariates.',lang:'r',cmd:'mofa <- create_mofa(list(RNA = rna, Protein = prot))\nmodel <- run_mofa(prepare_mofa(mofa, model_options = mo), use_basilisk = TRUE)\nplot_variance_explained(model)'},
  {phase:'core',name:'Supervised signature',tools:'DIABLO (mixOmics)',in:'Integration-ready views',out:'Multi-omics classifier',what:'Select a small cross-omic signature that predicts the outcome; cross-validate.'},
  {phase:'down',name:'Interpret factors',tools:'enrichment, PROGENy, decoupler, KSEA',in:'Factors & weights',out:'Pathways & regulators',what:'Enrich top-weighted features per factor; infer TF and kinase activities.'},
  {phase:'down',name:'Networks & mechanism',tools:'COSMOS, STRING, metabolic models',in:'Pathways & regulators',out:'Mechanistic hypotheses',what:'Connect regulators across layers through prior-knowledge networks.'},
  {phase:'out',name:'Validate',tools:'held-out / external cohort, experiments',in:'Mechanistic hypotheses',out:'Validated findings',what:'Test signatures on independent samples; test mechanisms experimentally.'}]},
 codeIntro:'R with MOFA2 and mixOmics, and Python with muon. Prepare inputs as features × samples with identical sample names in the same order.',
 code:[
  {title:'MOFA+ in R',lang:'r',code:'library(MOFA2)\n# rna: genes x samples (vst), prot: proteins x samples (log2), same column names\nstopifnot(identical(colnames(rna), colnames(prot)))\nmofa <- create_mofa(list(RNA = rna, Protein = prot))\n\ndo <- get_default_data_options(mofa); do$scale_views <- TRUE\nmo <- get_default_model_options(mofa); mo$num_factors <- 10\nto <- get_default_training_options(mofa); to$seed <- 42; to$convergence_mode <- "slow"\nmodel <- run_mofa(prepare_mofa(mofa, data_options = do, model_options = mo,\n                               training_options = to), outfile = "mofa.hdf5")\n\nplot_variance_explained(model, x = "view", y = "factor")\nsamples_metadata(model) <- meta          # sample, group, batch ...\ncorrelate_factors_with_covariates(model, covariates = c("group", "batch"))\nplot_top_weights(model, view = "Protein", factor = 1, nfeatures = 15)'},
  {title:'DIABLO with cross-validation',lang:'r',code:'library(mixOmics)\nX <- list(RNA = t(rna), Protein = t(prot))      # samples x features\nY <- factor(meta$group)\ndesign <- matrix(0.1, 2, 2, dimnames = list(names(X), names(X))); diag(design) <- 0\n\ntune <- tune.block.splsda(X, Y, ncomp = 2, design = design,\n          test.keepX = list(RNA = c(10, 20, 50), Protein = c(5, 10, 20)),\n          validation = "Mfold", folds = 5, nrepeat = 10)\nfit <- block.splsda(X, Y, ncomp = 2, keepX = tune$choice.keepX, design = design)\nperf <- perf(fit, validation = "Mfold", folds = 5, nrepeat = 20)\nperf$WeightedVote.error.rate                       # honest error estimate\nplotDiablo(fit, ncomp = 1); circosPlot(fit, cutoff = 0.7)'},
  {title:'CITE-seq / multiome with muon (Python)',lang:'python',code:'import muon as mu, scanpy as sc\nmdata = mu.read_10x_h5("filtered_feature_bc_matrix.h5")     # RNA + ATAC or RNA + ADT\nrna, atac = mdata.mod["rna"], mdata.mod["atac"]\nsc.pp.normalize_total(rna); sc.pp.log1p(rna); sc.pp.highly_variable_genes(rna, n_top_genes=3000)\nsc.pp.pca(rna); sc.pp.neighbors(rna)\nmu.atac.pp.tfidf(atac); mu.atac.tl.lsi(atac); sc.pp.neighbors(atac, use_rep="X_lsi")\nmu.pp.neighbors(mdata, key_added="wnn")        # weighted nearest neighbours\nmu.tl.umap(mdata, neighbors_key="wnn"); sc.tl.leiden(mdata, neighbors_key="wnn")\nmu.pl.umap(mdata, color=["leiden"])'},
  {title:'mRNA–protein agreement per gene',lang:'r',code:'common <- intersect(rownames(rna_gene), rownames(prot_gene))\nr <- sapply(common, function(g) cor(rna_gene[g, ], prot_gene[g, ], method = "spearman"))\nhist(r, breaks = 40, main = "Per-gene mRNA–protein correlation across samples")\nmedian(r, na.rm = TRUE)      # often only ~0.3–0.5: expected, and informative'}],
 sim:'factorLab', simTitle:'Lab: joint factor analysis of RNA and protein', simIntro:'Simulated RNA and protein data for 40 samples carry three hidden programmes. Adjust their strength and the noise, and switch per-omic scaling off to see one layer swamp the other. The heatmap shows what each factor explains in each layer and which true programme it matches.',
 sims:{factorLab}, anims:{mofa,designs},
 pitfalls:[
  {t:'Mismatched sample IDs',d:'A swapped label between layers destroys every correlation. Check genotype/sex concordance across omics.'},
  {t:'One layer dominates',d:'Thousands of genes vs hundreds of metabolites: select features and scale views.'},
  {t:'Batch confounded with layer or group',d:'If proteomics ran in two batches aligned with groups, factors will find the batch. Randomise every layer.'},
  {t:'Overfitting signatures',d:'High-dimensional data separates any small sample perfectly. Cross-validate properly and test externally.'},
  {t:'Integration for its own sake',d:'Start from a question each layer cannot answer alone; otherwise late integration of separate results is simpler and clearer.'},
  {t:'Expecting mRNA = protein',d:'Moderate correlation is normal biology, not a failure of integration.'}],
 practice:{intro:'Integration multiplies both the information and the confounding. The commonest outcome is a beautiful joint embedding that is driven by batch and explains nothing.',dos:['<b>Decide the integration question first</b>: are the layers from the same samples (vertical), the same assay across studies (horizontal), or unmatched (diagonal)? Methods are not interchangeable between these.','<b>Normalise and transform each layer appropriately before integration</b> — CLR for compositional, VST for counts, log for intensities — rather than forcing one transform on everything.','<b>Match feature scales and numbers.</b> A layer with 20,000 features will dominate one with 200 unless you weight or reduce first.','<b>Check per-layer structure before integrating</b>: if a layer is dominated by batch, fix that first.','<b>Use a method with interpretable factors</b> (MOFA+, DIABLO, iCluster) when you want to know what drives the integration, and inspect each factor\'s loadings and its association with metadata.','<b>Test factors against known covariates</b> (batch, sex, age, tissue) before interpreting them biologically.','<b>Validate across modalities, not within</b>: a multi-omic claim should be supported by an orthogonal measurement.','<b>Report how missing modalities were handled</b> — many samples have only some layers.'],donts:['<b>Don\'t concatenate matrices and run PCA</b> without scaling; the largest matrix wins.','<b>Don\'t interpret a correlation between layers as regulation.</b> mRNA–protein correlation is moderate at best and varies by gene; a discordant gene is not an error.','<b>Don\'t integrate before you understand each layer alone.</b>','<b>Don\'t use a different set of samples for each layer</b> and call it integration.','<b>Don\'t treat a latent factor as a biological entity</b> without showing what loads on it.','<b>Don\'t ignore that layers have different reliability</b> — a noisy metabolomics layer will add noise, not information, if weighted equally.','<b>Don\'t claim a network is causal</b> from correlation across layers; use interventional data or Mendelian randomisation where available.'],recovery:[{s:'The first joint factor correlates with batch',c:'Technical variation shared across layers (same extraction, same day).',f:'Correct per layer first, or include batch as a covariate in the integration; re-check that the biological factor survives.'},{s:'One layer explains almost all the variance',c:'Scale or feature-count imbalance.',f:'Reduce each layer to a comparable number of components first, or use a method with explicit per-view weighting.'},{s:'mRNA and protein disagree for most genes',c:'Expected — post-transcriptional regulation, turnover and measurement coverage all differ.',f:'Report the correlation distribution rather than treating disagreement as error; focus on genes where both layers are well measured.'},{s:'Integration finds structure that disappears in a new cohort',c:'Overfitting to cohort-specific covariance.',f:'Use cross-validation at the sample level within the integration, and validate factors in held-out data.'},{s:'Samples with missing layers dominate a cluster',c:'Missingness itself is being learned.',f:'Use a method that models missingness (MOFA+ handles it), and check that clusters are not defined by which assays were run.'}],rules:'<b>Integrate last.</b> Each layer should be clean, batch-corrected and interpretable on its own before it is allowed to influence the others.'},
 quiz:[
  {q:'RNA, proteomics and metabolomics were all measured on the same 60 patients. Which design is this?',o:['Horizontal','Vertical (matched)','Diagonal','Mosaic'],a:1,why:'Same samples, different omics.'},
  {q:'A MOFA factor explains 25% of RNA variance and 0% of protein variance. It could be…',o:['A shared biological axis','An RNA-specific programme or a technical effect in the RNA assay','A proteomics batch effect','Impossible'],a:1,why:'View-specific factors are either biology confined to one layer or layer-specific artefacts; check covariates.'},
  {q:'Why scale views before a joint analysis?',o:['To speed up computation','So that a layer with many features or large variance does not dominate the factors','To remove missing values','To normalise libraries'],a:1,why:'Unscaled, the largest block drives the decomposition.'},
  {q:'DIABLO gives 0% training error on 30 samples. What next?',o:['Publish the signature','Estimate error with repeated cross-validation and test on independent samples','Add more features','Remove a layer'],a:1,why:'High-dimensional models fit training data perfectly by chance.'},
  {q:'What does WNN learn for each cell?',o:['Its cell type','How much to weight each modality when finding neighbours','Its UMI count','Its doublet score'],a:1,why:'Per-cell modality weights produce one joint neighbour graph.'},
  {q:'The median mRNA–protein correlation across genes is 0.4. This means…',o:['The proteomics failed','Post-transcriptional regulation and measurement noise are normal; discordant genes can be informative','RNA-seq failed','Samples were swapped'],a:1,why:'Moderate correlation is expected; very low correlation for specific genes can point to regulation.'}],
 resources:[
  {t:'MOFA+ tutorials',u:'https://biofam.github.io/MOFA2/tutorials.html',d:'bulk and single-cell multi-omics'},
  {t:'mixOmics (DIABLO)',u:'http://mixomics.org/',d:'multi-block methods with case studies'},
  {t:'QuaDBio scMultiome vignette',u:'https://github.com/quadbio/scMultiome_analysis_vignette',d:'RNA+ATAC integration, WNN, GRNs'},
  {t:'Pando (QuaDBio)',u:'https://github.com/quadbio/Pando',d:'multiome gene regulatory networks'},
  {t:'muon',u:'https://muon.scverse.org/',d:'multimodal omics in Python'},
  {t:'scvi-tools (totalVI, MultiVI)',u:'https://scvi-tools.org/',d:'probabilistic multimodal models'},
  {t:'COSMOS',u:'https://saezlab.github.io/cosmosR/',d:'multi-omics causal networks'},
  {t:'decoupler',u:'https://decoupler-py.readthedocs.io/',d:'TF and pathway activities from omics'}]
});
})();
