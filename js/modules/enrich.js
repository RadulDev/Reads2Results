/* Module: Pathway & functional enrichment */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* log-factorial table helpers */
const LF=[0,0]; const lf=n=>{ if(n<2) return 0; for(let i=LF.length;i<=n;i++) LF[i]=LF[i-1]+Math.log(i); return LF[n]; };
const lchoose=(n,k)=>(k<0||k>n)?-Infinity:lf(n)-lf(k)-lf(n-k);
const hyperUpper=(k,K,n,N)=>{ let s=0; const top=Math.min(K,n); for(let i=k;i<=top;i++) s+=Math.exp(lchoose(K,i)+lchoose(N-K,n-i)-lchoose(N,n)); return Math.min(1,Math.max(1e-300,s)); };

/* ---- hero: ORA versus GSEA ---- */
function oragsea(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(11);
  const genes=Array.from({length:120},(_,i)=>({x:i,set:false}));
  [2,5,6,9,13,16,18,22,27,31,38,44,51,60,73,88,101,112].forEach(i=>genes[i].set=true);
  const draw=()=>{ const ph=Math.floor((t%11000)/2750); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Rank every gene by how much it changed','ORA: cut the list, then count set members above the line','GSEA: walk the whole list, adding for hits and subtracting for misses','The peak of the running sum is the enrichment score'][ph]}</text>`;
    const X=i=>50+i*5.6;
    genes.forEach((gn,i)=>{ const above=i<28; const col=gn.set?'var(--T)':'var(--mute)'; const op=ph>=1&&!above?0.25:0.9;
      g+=`<rect x="${X(i)}" y="${gn.set?66:74}" width="4" height="${gn.set?26:14}" rx="1.5" fill="${col}" opacity="${op}"/>`; });
    g+=`<text x="50" y="118" font-size="12.5" fill="var(--mute)">most up-regulated</text><text x="750" y="118" text-anchor="end" font-size="12.5" fill="var(--mute)">most down-regulated</text>`;
    if(ph===1){ g+=`<line x1="${X(28)}" x2="${X(28)}" y1="56" y2="104" stroke="var(--ink)" stroke-width="2"/><text x="${X(28)+6}" y="52" font-size="12.5" fill="var(--ink)">padj &lt; 0.05 cut-off</text>`;
      g+=`<text x="60" y="170" font-size="14" fill="var(--ink)">Of 28 significant genes, 5 belong to the pathway.</text><text x="60" y="196" font-size="14" fill="var(--ink)">Of 120 genes in the background, 18 belong to it.</text><text x="60" y="230" font-size="13.5" fill="var(--mute)">Hypergeometric test: is 5 of 28 more than expected from 18 of 120?</text><text x="60" y="254" font-size="13.5" fill="var(--mute)">Genes just below the cut-off count for nothing.</text>`; }
    if(ph>=2){ const N=genes.length, K=18; let s=0; const pts=[]; const inc=Math.sqrt((N-K)/K), dec=Math.sqrt(K/(N-K));
      const upto=ph===2?Math.floor(((t%2750)/2750)*N):N;
      for(let i=0;i<N;i++){ s+= genes[i].set?inc:-dec; pts.push(s); }
      const mx=Math.max(...pts.map(Math.abs))||1; let p='';
      for(let i=0;i<Math.max(1,upto);i++) p+=(i?' L':'M')+X(i)+','+(250-pts[i]/mx*90);
      g+=`<line x1="50" x2="750" y1="250" y2="250" stroke="var(--line)"/><path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/>`;
      if(ph===3){ const pk=pts.indexOf(Math.max(...pts)); g+=`<circle cx="${X(pk)}" cy="${250-pts[pk]/mx*90}" r="7" fill="var(--A)"/><text x="${X(pk)+12}" y="${250-pts[pk]/mx*90}" font-size="13" font-weight="700" fill="var(--ink)">enrichment score</text><text x="60" y="320" font-size="13.5" fill="var(--mute)">No cut-off is needed: many genes moving a little counts as much as a few moving a lot.</text>`; }
      else g+=`<text x="60" y="320" font-size="13.5" fill="var(--mute)">+ for a pathway member, − for a non-member, weighted by the ranking statistic.</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- background choice ---- */
function background(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Genes in your significant list <output id="bk1"></output></span><input type="range" id="bn" min="20" max="600" step="10" value="200"></label>
   <label><span>Of those, in the pathway <output id="bk2"></output></span><input type="range" id="bh" min="1" max="60" value="14"></label>
   <label>Background<select id="bb"><option value="20000">Whole genome (20,000 genes)</option><option value="12000" selected>Genes expressed in this tissue (12,000)</option><option value="6000">Genes on the array / panel (6,000)</option></select></label>
   <p class="note">The pathway has 180 members among 12,000 expressed genes. Changing only the background changes the p-value by orders of magnitude — which is why the background must be the genes that could have been detected.</p></div>
   <div><div class="stats" id="bst"></div><div class="verdict" id="bv"></div></div></div>`);
  const paint=()=>{ const n=+R.$('#bn',el).value, N=+R.$('#bb',el).value; const hI=R.$('#bh',el); if(+hI.value>n) hI.value=n; const k=+hI.value;
    const K=Math.round(180*N/12000); R.$('#bk1',el).textContent=n; R.$('#bk2',el).textContent=k;
    const p=hyperUpper(k,K,n,N); const fold=(k/n)/(K/N);
    R.$('#bst',el).innerHTML=`<div class="stat"><b>${p<1e-4?p.toExponential(1):p.toFixed(4)}</b><span>hypergeometric p</span></div><div class="stat"><b>${fold.toFixed(2)}×</b><span>fold enrichment</span></div><div class="stat"><b>${(n*K/N).toFixed(1)}</b><span>expected by chance</span></div>`;
    R.$('#bv',el).innerHTML=N===20000?'<b>Whole-genome background inflates significance.</b> Genes that are not expressed in your tissue could never have appeared in the list, so including them makes any tissue-specific pathway look enriched.':N===6000?'A restricted background (array or panel) is conservative but correct — it reflects what the experiment could detect.':'<b>Expressed-gene background.</b> This is the usual right answer: the genes that passed your detection filter.'; };
  R.$$('input,select',el).forEach(i=>i.oninput=paint); paint();
}

/* ---- lab: ORA vs GSEA ---- */
function enrichLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Genes in the pathway <output></output></span><input type="range" id="es" min="15" max="400" step="5" value="100"></label>
   <label><span>Fraction of them that respond <output></output></span><input type="range" id="ef" min="0.05" max="1" step="0.05" value="0.6"></label>
   <label><span>Effect size per responding gene (log2FC) <output></output></span><input type="range" id="ee" min="0" max="2" step="0.05" value="0.4"></label>
   <label><span>Noise (SD of log2FC) <output></output></span><input type="range" id="en" min="0.2" max="1.5" step="0.05" value="0.5"></label>
   <label><span>ORA cut-off: top N genes <output></output></span><input type="range" id="ec" min="50" max="2000" step="50" value="300"></label>
   <button id="er">New experiment</button>
   <p class="note">10,000 genes; one pathway responds coherently. ORA counts how many of its members reach the cut-off. GSEA walks the full ranking. Lower the effect size and watch which test still sees the pathway.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="ep"></svg></div><div class="stats" id="est"></div><div class="verdict" id="ev"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='ef'?Math.round(i.value*100)+'%':i.value; i.addEventListener('input',f); f();});
  let seed=5; const N=10000;
  const paint=()=>{ const K=+R.$('#es',el).value, frac=+R.$('#ef',el).value, eff=+R.$('#ee',el).value, sd=+R.$('#en',el).value, cut=+R.$('#ec',el).value; const rnd=R.rng(seed*13);
    const stat=new Float64Array(N); const inSet=new Uint8Array(N);
    for(let i=0;i<K;i++) inSet[i]=1;
    for(let i=0;i<N;i++){ const resp=inSet[i]&&rnd()<frac; stat[i]=(resp?eff:0)+R.gauss(rnd)*sd; }
    const order=Array.from({length:N},(_,i)=>i).sort((a,b)=>stat[b]-stat[a]);
    /* ORA on the top `cut` genes */
    let k=0; for(let i=0;i<cut;i++) if(inSet[order[i]]) k++;
    const pORA=hyperUpper(k,K,cut,N);
    /* GSEA weighted running sum */
    const run=(ord)=>{ let hitW=0; for(let i=0;i<N;i++) if(inSet[ord[i]]) hitW+=Math.abs(stat[ord[i]]);
      const miss=1/(N-K); let s=0,best=0,bestI=0; const path=[];
      for(let i=0;i<N;i++){ s+= inSet[ord[i]]?Math.abs(stat[ord[i]])/hitW:-miss; if(Math.abs(s)>Math.abs(best)){best=s;bestI=i;} if(i%20===0) path.push([i,s]); }
      return {es:best,bestI,path}; };
    const obs=run(order);
    /* gene-set permutation null */
    let ge=0; const P=200; const idx=Array.from({length:N},(_,i)=>i);
    for(let r=0;r<P;r++){ const perm=new Uint8Array(N); let c=0; while(c<K){ const j=Math.floor(rnd()*N); if(!perm[j]){perm[j]=1;c++;} }
      let hitW=0; for(let i=0;i<N;i++) if(perm[i]) hitW+=Math.abs(stat[i]);
      const miss=1/(N-K); let s=0,best=0;
      for(let i=0;i<N;i++){ const gi=order[i]; s+= perm[gi]?Math.abs(stat[gi])/hitW:-miss; if(Math.abs(s)>Math.abs(best)) best=s; }
      if(Math.abs(best)>=Math.abs(obs.es)) ge++; }
    const pGSEA=(ge+1)/(P+1);
    const svg=R.$('#ep',el), W=svg.parentNode.clientWidth||520, H=300;
    const X=i=>40+i/N*(W-54), mx=Math.max(...obs.path.map(p=>Math.abs(p[1])),0.05);
    let g=`<text x="40" y="14" font-size="12.5" fill="var(--mute)">GSEA running sum over the ranked list</text>`;
    g+=`<line x1="40" x2="${W-14}" y1="150" y2="150" stroke="var(--line)"/>`;
    let p=''; obs.path.forEach((pt,j)=>p+=(j?' L':'M')+X(pt[0])+','+(150-pt[1]/mx*105));
    g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/>`;
    g+=`<circle cx="${X(obs.bestI)}" cy="${150-obs.es/mx*105}" r="6" fill="var(--A)"/>`;
    g+=`<line x1="${X(cut)}" x2="${X(cut)}" y1="24" y2="${H-40}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${X(cut)+5}" y="36" font-size="12" fill="var(--ink)">ORA cut-off</text>`;
    g+=`<text x="40" y="${H-60}" font-size="12.5" fill="var(--mute)">pathway members along the ranking</text>`;
    for(let i=0;i<N;i++) if(inSet[order[i]]) g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${H-52}" y2="${H-34}" stroke="var(--T)" stroke-width="1" opacity=".8"/>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const fmt=v=>v<1e-4?v.toExponential(1):v.toFixed(4);
    R.$('#est',el).innerHTML=`<div class="stat"><b>${k} / ${K}</b><span>members above the cut-off</span></div><div class="stat"><b>${fmt(pORA)}</b><span>ORA p-value</span></div><div class="stat"><b>${obs.es.toFixed(3)}</b><span>GSEA enrichment score</span></div><div class="stat"><b>${pGSEA<0.006?'< 0.005':pGSEA.toFixed(3)}</b><span>GSEA permutation p</span></div>`;
    let v=''; if(pORA>0.05&&pGSEA<0.05) v='<b>GSEA sees it, ORA does not.</b> The pathway shifts coherently but few members clear the cut-off — exactly the case GSEA was designed for.';
    else if(pORA<0.05&&pGSEA>0.05) v='<b>ORA sees it, GSEA does not.</b> A few strong members sit at the very top while the rest are scattered; a cut-off test can be more sensitive to that pattern.';
    else if(pORA<0.05) v='Both tests agree. With a strong, coherent response the choice of method rarely matters.';
    else v='Neither test is significant: the effect is too small or too few members respond. Raise the effect size or the responding fraction.';
    if(cut>1200) v+=' A very loose cut-off dilutes ORA — the list fills with noise genes.';
    R.$('#ev',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#er',el).onclick=()=>{seed++;paint();};
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,120);}); ro.observe(R.$('#ep',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'enrich', title:'Pathway & functional enrichment', short:'Pathway enrichment', track:'Networks, modelling & interpretation', color:'var(--G)', level:'Beginner → intermediate', time:'≈ 3 hours', hero:'oragsea',
 tagline:'Turn a list of genes, proteins or metabolites into biology: over-representation, GSEA, single-sample scoring, topology-aware methods, and how to avoid the backgrounds and redundancies that make enrichment results meaningless.',
 overview:`<p>Every omics module in this course ends with a ranked list or a set of hits. <b>Enrichment analysis</b> asks whether that list is unusually rich in genes sharing an annotation — a pathway, a GO term, a transcription-factor target set, a published signature. It is the most used and most misused step in the whole field.</p>
 <p>Three families of methods answer three different questions. <b>Over-representation (ORA)</b> asks whether a set is over-represented among your significant genes. <b>Functional class scoring (GSEA and relatives)</b> asks whether a set's members sit systematically high or low in the full ranking. <b>Pathway topology and activity methods</b> use the structure of a pathway, or estimate activity per sample. Choosing between them, and setting the background correctly, matters far more than which database you query.</p>`,
 objectives:['Choose between ORA, GSEA and single-sample scoring for a given question','Pick an appropriate background (universe) and explain why it matters','Compute and interpret hypergeometric p-values, enrichment scores and NES','Run clusterProfiler, fgsea, GSVA and decoupleR and read their outputs','Handle redundancy between terms and report databases with versions','Recognise common artefacts: gene-length bias, annotation bias, circularity'],
 concepts:[
  {title:'Which question are you asking?',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Question</th><th>Method</th><th>Input</th></tr></thead><tbody>
  <tr><td>Is this pathway over-represented among my 300 significant genes?</td><td>ORA (hypergeometric / Fisher)</td><td>A gene list plus a background</td></tr>
  <tr><td>Does this pathway shift coherently, even if no single gene is significant?</td><td>GSEA, fgsea, CAMERA, ROAST</td><td>The full ranked list or expression matrix</td></tr>
  <tr><td>How active is this pathway in each individual sample?</td><td>GSVA, ssGSEA, AUCell, singscore</td><td>An expression matrix</td></tr>
  <tr><td>Which upstream regulator explains these changes?</td><td>decoupleR, DoRothEA (TFs), PROGENy (signalling), KSEA (kinases)</td><td>Ranked statistics plus a regulon</td></tr>
  <tr><td>Does the position of genes in a pathway matter?</td><td>SPIA, CePa, topology-aware tools</td><td>Statistics plus pathway graph</td></tr></tbody></table></div>
  <p>Enrichment on a list of proteins, metabolites, peaks or CpGs follows the same logic, with the matching annotation sets — the ChIP/ATAC module maps peaks to genes first, and the metabolomics modules use compound sets.</p>`},
  {title:'Gene sets and their databases',html:`<ul><li><b>Gene Ontology</b>: biological process, molecular function, cellular component — a directed acyclic graph, so parent and child terms overlap heavily. Use the "slim" or reduce redundancy afterwards.</li>
  <li><b>KEGG, Reactome, WikiPathways</b>: curated pathways with structure; Reactome is hierarchical and well maintained, KEGG requires a licence for bulk use.</li>
  <li><b>MSigDB</b>: hallmarks (50 refined, non-redundant sets — a good default), curated (C2), regulatory (C3), ontology (C5), cell-type signatures (C8).</li>
  <li><b>Regulons</b>: DoRothEA (TF–target with confidence levels), CollecTRI, PROGENy (footprints of 14 signalling pathways), PhosphoSitePlus kinase–substrate sets.</li></ul>
  <p>Annotation is <b>biased toward well-studied genes</b>: a poorly annotated gene can never be enriched. Record the database release in your methods — results change between versions.</p>`},
  {title:'Over-representation and the background',anim:'background',caption:'Only the background changes here. Watch the p-value move by orders of magnitude.',html:`<p>ORA puts your genes into a 2×2 table and runs Fisher's exact test (equivalently, the hypergeometric distribution): given K pathway members among N background genes, how surprising is it to find k of them among your n significant genes?</p>
  <p>Three choices decide the answer:</p>
  <ul><li><b>The background (universe)</b> must be the genes that could have been detected and tested — typically those passing your expression filter, not all 20,000 genes.</li>
  <li><b>The cut-off</b> for "significant" is arbitrary; results can flip between padj &lt; 0.05 and padj &lt; 0.1. Report it, and prefer GSEA when the choice is unstable.</li>
  <li><b>Direction</b>: run up- and down-regulated genes separately as well as together — opposite changes in one pathway cancel out.</li></ul>
  <p>RNA-seq has a specific bias: long and highly expressed genes are more likely to reach significance, and they are not randomly distributed across pathways. <b>GOseq</b> corrects for it with a length-aware null.</p>`},
  {title:'GSEA and friends',html:`<p>GSEA ranks all genes by a statistic, walks down the list adding a weighted amount at each pathway member and subtracting at each non-member, and takes the maximum deviation as the <b>enrichment score</b>. The <b>NES</b> normalises it for set size so sets can be compared; FDR comes from permutations.</p>
  <ul><li><b>Ranking metric</b>: use the signed test statistic (DESeq2's <code>stat</code>, limma's <code>t</code>) or the shrunken log2FC — not the raw fold change, which is noisy for low counts, and never only the p-value, which discards direction.</li>
  <li><b>Permutation type</b>: permuting <i>phenotype labels</i> preserves gene–gene correlation and is preferred, but needs ≥ 7 samples per group; permuting <i>gene labels</i> is the fallback and is anti-conservative. <b>fgsea</b> computes gene-permutation p-values fast and accurately; <b>CAMERA</b> and <b>ROAST</b> account for inter-gene correlation directly.</li>
  <li>Pre-ranked GSEA (<code>GSEA-preranked</code>, <code>fgsea</code>) is the usual route when you already have a results table.</li></ul>`},
  {title:'Per-sample pathway activity',html:`<p>Sometimes you want a pathway score for every sample — to correlate with survival, cluster patients, or use as a feature in a model.</p>
  <ul><li><b>GSVA</b> and <b>ssGSEA</b> convert an expression matrix into a pathway × sample matrix you can feed to limma, survival models or clustering.</li>
  <li><b>AUCell</b> works on sparse single-cell data; <b>UCell</b> and <b>singscore</b> are rank-based and robust.</li>
  <li><b>decoupleR</b> unifies many scoring methods (mean, ULM, MLM, consensus) across R and Python, and is the usual way to get TF or pathway activities per cell or sample.</li></ul>
  <div class="key">Scoring per sample and then testing those scores is legitimate — but it is not independent evidence if the gene set was derived from the same data. That circularity is the most common fatal flaw in signature papers.</div>`},
  {title:'Reading and reporting results',html:`<ul><li><b>Collapse redundancy</b>: GO terms overlap heavily. Use <code>simplify()</code> (semantic similarity), REVIGO, or cluster terms by their member overlap before plotting.</li>
  <li><b>Report</b>: the database and version, background size, ranking metric, the exact test, FDR method, and both the adjusted p-value and the effect (fold enrichment or NES).</li>
  <li><b>Plots</b>: dot plots (size = set size, colour = FDR), enrichment-map networks (nodes = sets, edges = overlap), running-score plots for key sets.</li>
  <li><b>Interpretation</b>: enrichment is a hypothesis about mechanism, not evidence that a pathway is "activated" — direction, cell-type composition and annotation bias all intervene. Confirm with orthogonal data (TF activity, phosphoproteomics, perturbation).</li></ul>`}
 ],
 workflow:{title:'From a results table to defensible biology',steps:[
  {phase:'pre',name:'Prepare the statistics',tools:'DESeq2, limma, MSstats',in:'Differential results',out:'Ranked list',what:'Keep the full table with a signed statistic, not just the significant subset. Map identifiers (Ensembl, Entrez, UniProt) consistently, keeping one row per gene.',qc:'No duplicated or unmapped identifiers silently dropped.'},
  {phase:'pre',name:'Define the background',tools:'expression filter',in:'Ranked list',out:'Universe',what:'The genes actually tested after filtering — this is the universe for ORA.',qc:'Universe size recorded in the methods.'},
  {phase:'core',name:'Choose gene sets',tools:'MSigDB, GO, Reactome',in:'Universe',out:'Gene-set collection',what:'Start with hallmarks and Reactome; add GO BP if you need granularity. Record the version.'},
  {phase:'core',name:'Run ORA',tools:'clusterProfiler, g:Profiler',in:'Gene-set collection',out:'ORA table',what:'Test up, down and combined lists against the universe.',lang:'r',cmd:'ego <- enrichGO(gene = sig_genes, universe = expressed_genes,\n                OrgDb = org.Hs.eg.db, keyType = "ENSEMBL",\n                ont = "BP", pAdjustMethod = "BH", qvalueCutoff = 0.05)'},
  {phase:'core',name:'Run GSEA',tools:'fgsea, clusterProfiler',in:'Gene-set collection',out:'GSEA table',what:'Pre-ranked analysis on the signed statistic across all genes.',lang:'r',cmd:'ranks <- sort(setNames(res$stat, res$gene), decreasing = TRUE)\nfg <- fgsea::fgseaMultilevel(pathways = sets, stats = ranks, minSize = 15, maxSize = 500)'},
  {phase:'qc',name:'Check for bias',tools:'GOseq, set-size checks',in:'GSEA table',out:'Bias-checked results',what:'Length bias for RNA-seq ORA; very small or very large sets; sets driven by one or two genes (leading edge).'},
  {phase:'down',name:'Reduce redundancy',tools:'simplify, REVIGO, enrichplot',in:'Bias-checked results',out:'Non-redundant terms',what:'Cluster overlapping terms and keep representatives for the figure.'},
  {phase:'down',name:'Per-sample scores',tools:'GSVA, decoupleR, AUCell',in:'Expression matrix',out:'Pathway × sample matrix',what:'Optional: score each sample or cell for clustering, survival or modelling.'},
  {phase:'out',name:'Visualise & report',tools:'dotplot, emapplot, gseaplot',in:'Non-redundant terms',out:'Figures and methods',what:'Dot plot, enrichment map, running-score plots; methods with versions, background and metric.'}]},
 codeIntro:'R with clusterProfiler, fgsea and GSVA; the Python equivalents are gseapy and decoupler-py.',
 code:[
  {title:'ORA and GSEA with clusterProfiler',lang:'r',code:'library(clusterProfiler); library(org.Hs.eg.db); library(msigdbr)\n\nres <- read.csv("de_results.csv")                 # gene, log2FoldChange, stat, padj\nexpressed <- res$gene                              # the universe: everything tested\nsig <- subset(res, padj < 0.05 & log2FoldChange > 0)$gene\n\nego <- enrichGO(gene = sig, universe = expressed, OrgDb = org.Hs.eg.db,\n                keyType = "ENSEMBL", ont = "BP", pAdjustMethod = "BH",\n                pvalueCutoff = 0.05, qvalueCutoff = 0.2, readable = TRUE)\nego <- simplify(ego, cutoff = 0.7, by = "p.adjust", select_fun = min)\ndotplot(ego, showCategory = 20)\n\nh <- msigdbr(species = "Homo sapiens", category = "H")\nranks <- sort(setNames(res$stat, res$gene_symbol), decreasing = TRUE)\ngs <- GSEA(ranks, TERM2GENE = h[, c("gs_name", "gene_symbol")], pvalueCutoff = 0.05)\nhead(as.data.frame(gs)[, c("ID", "NES", "p.adjust", "setSize")])'},
  {title:'fgsea with leading-edge genes',lang:'r',code:'library(fgsea)\nsets <- gmtPathways("h.all.v2024.1.Hs.symbols.gmt")\nfg <- fgseaMultilevel(sets, ranks, minSize = 15, maxSize = 500, nPermSimple = 10000)\nfg <- fg[order(fg$padj), ]\nhead(fg[, c("pathway", "NES", "padj", "size")])\n\n# which genes drive the signal?\nfg$leadingEdge[[1]]\nplotEnrichment(sets[[fg$pathway[1]]], ranks) + ggplot2::labs(title = fg$pathway[1])',note:'Always inspect the leading edge: a "significant" pathway driven by three genes is a weak claim.'},
  {title:'Per-sample scores with GSVA and decoupleR',lang:'r',code:'library(GSVA); library(limma); library(decoupleR)\n\nvsd <- assay(DESeq2::vst(dds))\npar <- gsvaParam(vsd, sets, kcdf = "Gaussian")\nscores <- gsva(par)                               # pathways x samples\n\ndesign <- model.matrix(~ batch + condition, meta)\nfit <- eBayes(lmFit(scores, design))\ntopTable(fit, coef = "conditiontreated", number = 15)\n\n# transcription-factor activity from the same data\nnet <- get_collectri(organism = "human")\nacts <- run_ulm(mat = vsd, net = net, .source = "source", .target = "target", .mor = "mor")'},
  {title:'Python: gseapy and decoupler',lang:'python',code:'import gseapy as gp, pandas as pd, decoupler as dc\n\nres = pd.read_csv("de_results.csv").dropna(subset=["stat"])\nrnk = res[["symbol", "stat"]].sort_values("stat", ascending=False)\npre = gp.prerank(rnk=rnk, gene_sets="MSigDB_Hallmark_2020", permutation_num=1000,\n                 min_size=15, max_size=500, seed=1, threads=8)\nprint(pre.res2d[["Term", "NES", "FDR q-val"]].head())\n\nnet = dc.get_progeny(organism="human", top=500)\nacts, pvals = dc.run_mlm(mat=expr.T, net=net, source="source", target="target", weight="weight")'}],
 sim:'enrichLab', simTitle:'Lab: when does GSEA beat ORA?', simIntro:'Ten thousand genes with one responding pathway. Change how many members respond and how strongly, then compare the hypergeometric p-value from a cut-off with the GSEA score computed from the full ranking.',
 sims:{enrichLab}, anims:{oragsea,background},
 pitfalls:[
  {t:'Whole-genome background',d:'Using all annotated genes as the universe when only 12,000 were expressed inflates every tissue-specific term.'},
  {t:'Mixing up and down genes',d:'A pathway with half its members up and half down cancels in a combined test. Analyse directions separately too.'},
  {t:'Unreported database versions',d:'GO and Reactome change every release; results are not reproducible without the version.'},
  {t:'Redundant term lists',d:'Twenty variations of one GO branch is one finding, not twenty. Collapse before interpreting.'},
  {t:'Circular signatures',d:'Deriving a signature and testing it on the same samples proves nothing. Validate on independent data.'},
  {t:'Gene-length bias in RNA-seq ORA',d:'Longer genes reach significance more easily; use GOseq or a length-aware null when the lists are large.'}],
 practice:{intro:'Enrichment analysis is the step where a defensible gene list becomes an indefensible story. Almost all of the damage is done by the background set, by redundant terms, and by treating a p-value as evidence of pathway activity.',dos:['<b>Use the set of genes that could have been tested as the background</b> — genes expressed and detected in your experiment, not the whole genome.','<b>Prefer a ranked method (GSEA, fgsea, CAMERA) over a threshold-based one</b> when you have a full ranking; it avoids an arbitrary cut and uses genes with coordinated small changes.','<b>Account for gene-set overlap</b> when reporting: cluster terms (EnrichmentMap, simplifyEnrichment, REVIGO) and present representative terms with their members.','<b>State the database and version</b> (GO release, MSigDB version, Reactome version); results change between releases.','<b>Use a method that handles inter-gene correlation</b> (CAMERA, fgsea with proper permutation of sample labels rather than genes) — gene-permutation p-values are anti-conservative.','<b>Report the genes driving each term</b>, not just the term name and p-value.','<b>Check for length and expression bias</b> in RNA-seq-derived lists (goseq) — longer genes are more likely to reach significance.','<b>Interpret direction explicitly</b>: an enriched term does not say up or down unless the method is directional.'],donts:['<b>Don\'t use the whole genome as background</b> for a list derived from expressed genes. It is the single most common error in the field and it manufactures significance.','<b>Don\'t report 40 overlapping GO terms</b> as 40 findings; they are usually one.','<b>Don\'t run enrichment on a list of 8 genes</b> and report a p-value as evidence.','<b>Don\'t conclude \'the pathway is activated\' from enrichment.</b> It says the gene set is over-represented among changed genes, nothing about flux, protein level or direction of activity.','<b>Don\'t mix ontologies and databases in one ranking</b> without correcting across the whole family of tests you ran.','<b>Don\'t use GSEA with fewer than ~6 samples per group and permute sample labels</b> — the permutation null is unreliable; use gene-set permutation with the caveat, or CAMERA.','<b>Don\'t ignore that annotation is biased</b> toward well-studied genes and pathways; absence of enrichment in an understudied area means little.','<b>Don\'t chase significance by trying several tools and reporting the one that worked.</b>'],recovery:[{s:'Everything is significant, including implausible terms',c:'Wrong background, or the list is very large.',f:'Restrict the background to detected genes and re-run; typically most terms vanish.'},{s:'Hundreds of near-identical GO terms',c:'The GO hierarchy is nested and highly redundant.',f:'Use an enrichment-map or semantic-similarity clustering and report clusters, with the most informative specific term as the label.'},{s:'The result flips when a different database is used',c:'Gene-set definitions differ substantially between Reactome, KEGG, GO and MSigDB Hallmark.',f:'Pick the resource in advance for the question, and report that the result is resource-dependent if it is.'},{s:'GSEA p-values are all extremely small',c:'Gene-permutation null with correlated genes.',f:'Use sample permutation where sample size allows, or a correlation-aware method like CAMERA.'},{s:'Enrichment driven entirely by one large gene family',c:'Related paralogues inflate the overlap.',f:'Inspect the leading-edge genes; report them and note the family.'},{s:'No enrichment despite a convincing gene list',c:'The biology is not captured by existing annotation, or the list spans several processes.',f:'Try a different resource, co-expression modules, or a protein-interaction neighbourhood approach — and accept \'no clean enrichment\' as a legitimate result.'}],rules:'<b>Background set, redundancy, and direction.</b> Get those three right and most enrichment analyses become defensible; get the first one wrong and nothing else matters.'},
 quiz:[
  {q:'You tested 12,000 expressed genes and found 300 significant. What should the ORA universe be?',o:['All ~20,000 human genes','The 12,000 tested genes','The 300 significant genes','The genes in the pathway'],a:1,why:'The universe is what could have been detected and tested.'},
  {q:'Which input does pre-ranked GSEA need?',o:['Only the significant gene list','A ranking of all tested genes by a signed statistic','A 2×2 contingency table','Raw counts'],a:1,why:'GSEA walks the complete ranked list; no cut-off is applied.'},
  {q:'A pathway is significant by GSEA but its leading edge contains 3 of 180 genes. How should you read it?',o:['Strong coherent activation','Weak: the signal comes from a handful of genes, so treat it as a hypothesis','Proof of causality','An artefact of the background'],a:1,why:'Coherence is the point of GSEA; a tiny leading edge undermines that interpretation.'},
  {q:'Why is phenotype permutation preferred to gene permutation in GSEA?',o:['It is faster','It preserves correlation between genes, giving calibrated p-values','It needs fewer samples','It avoids multiple testing'],a:1,why:'Genes in a pathway are correlated; shuffling gene labels breaks that and is anti-conservative.'},
  {q:'What does GSVA produce?',o:['A p-value per pathway','A pathway-by-sample score matrix','A ranked gene list','A network'],a:1,why:'It converts expression into per-sample pathway scores for downstream modelling.'},
  {q:'Which bias specifically affects ORA on RNA-seq lists?',o:['GC bias','Longer and more highly expressed genes reach significance more often','Index hopping','Batch effects only'],a:1,why:'Detection power scales with counts, and gene length drives counts; GOseq corrects it.'}],
 resources:[
  {t:'clusterProfiler book',u:'https://yulab-smu.top/biomedical-knowledge-mining-book/',d:'ORA, GSEA and visualisation in R'},
  {t:'fgsea',u:'https://bioconductor.org/packages/fgsea/',d:'fast pre-ranked GSEA'},
  {t:'MSigDB',u:'https://www.gsea-msigdb.org/gsea/msigdb/',d:'hallmark and curated gene sets'},
  {t:'decoupleR',u:'https://saezlab.github.io/decoupleR/',d:'pathway and TF activity scoring'},
  {t:'GSVA',u:'https://bioconductor.org/packages/GSVA/',d:'per-sample pathway scores'},
  {t:'g:Profiler',u:'https://biit.cs.ut.ee/gprofiler/',d:'web ORA with correct multiple-testing'},
  {t:'MGBP functional enrichment workshop',u:'https://monashbioinformaticsplatform.github.io/Functional_Enrichment_BioCommons_2024/',d:'practical course material'}]
});
})();
