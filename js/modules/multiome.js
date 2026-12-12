/* Module: Single-cell ATAC & multiome */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const PAL=['var(--C)','var(--T)','var(--A)','var(--G)'];

/* ---- hero: one nucleus, two modalities ---- */
function multiomeHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(8);
  const draw=()=>{ const k=(t%8000)/8000; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">One nucleus, two read-outs, one barcode</text>`;
    g+=`<circle cx="170" cy="190" r="110" fill="color-mix(in srgb,var(--C) 10%,var(--bg))" stroke="var(--C)" stroke-width="2"/><text x="170" y="320" text-anchor="middle" font-size="12.5" fill="var(--mute)">nucleus in a droplet with a barcoded gel bead</text>`;
    let p='M90,200'; for(let i=0;i<40;i++) p+=` Q${100+i*4},${150+((i%2)?60:-40)} ${110+i*4},${200+Math.sin(i)*20}`; g+=`<path d="${p}" fill="none" stroke="var(--mute)" stroke-width="2.5"/>`;
    for(let i=0;i<5;i++){ g+=`<ellipse cx="${110+i*30}" cy="${210+(i%2)*12}" rx="12" ry="9" fill="var(--panel2)" stroke="var(--mute)"/>`; }
    if(k>0.2) for(let i=0;i<4;i++){ g+=`<rect x="${150+i*22}" y="${150-i*6}" width="18" height="10" rx="4" fill="var(--T)"/>`; }
    if(k>0.2) for(let i=0;i<6;i++){ const x=120+rnd()*100, y=110+rnd()*40; g+=`<path d="M${x},${y} q10,-10 20,0 t20,0" stroke="var(--A)" stroke-width="3" fill="none"/>`; }
    g+=`<text x="130" y="120" font-size="12" fill="var(--A)">mRNA (poly-A)</text><text x="230" y="140" font-size="12" fill="var(--T)">Tn5 fragments</text>`;
    if(k>0.45){ g+=`<g transform="translate(360,110)"><rect width="70" height="20" rx="4" fill="var(--G)"/><text x="35" y="14" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">barcode X</text><rect x="74" width="60" height="20" rx="4" fill="var(--panel2)"/><text x="104" y="14" text-anchor="middle" font-size="11" fill="var(--ink)">UMI</text><rect x="138" width="200" height="20" rx="4" fill="var(--A)"/><text x="238" y="14" text-anchor="middle" font-size="11" fill="#fff">cDNA → gene expression library</text></g>`;
      g+=`<g transform="translate(360,160)"><rect width="70" height="20" rx="4" fill="var(--G)"/><text x="35" y="14" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">barcode X</text><rect x="74" width="264" height="20" rx="4" fill="var(--T)"/><text x="206" y="14" text-anchor="middle" font-size="11" fill="#fff">accessible DNA fragment → ATAC library</text></g>`; }
    if(k>0.7) g+=`<text x="360" y="230" font-size="13" fill="var(--ink)">Same barcode ⇒ same cell: expression and chromatin</text><text x="360" y="250" font-size="13" fill="var(--ink)">accessibility measured in the same nucleus.</text><text x="360" y="280" font-size="12.5" fill="var(--mute)">10x Multiome, SHARE-seq; scATAC alone uses the same Tn5 chemistry.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- gene activity ---- */
function genact(el){
  const svg=stage(el,'0 0 800 260',230);
  let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">From peaks to genes: gene activity and peak–gene links</text><line x1="40" x2="760" y1="140" y2="140" stroke="var(--mute)" stroke-width="2"/>`;
  g+=`<rect x="380" y="128" width="200" height="24" rx="5" fill="var(--C)"/><text x="480" y="145" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">gene body</text><path d="M380,120 l-10,0" stroke="var(--C)"/><text x="360" y="112" text-anchor="end" font-size="12" fill="var(--mute)">TSS →</text>`;
  [[150,40,'distal enhancer'],[350,80,'promoter'],[470,30,'intronic'],[700,50,'distal']].forEach(([x,h,l])=>g+=`<rect x="${x-14}" y="${125-h}" width="28" height="${h}" rx="4" fill="var(--T)" opacity=".8"/><text x="${x}" y="${115-h}" text-anchor="middle" font-size="12" fill="var(--ink)">${l}</text>`);
  g+=`<rect x="${380-2000/20}" y="160" width="${200+2000/20}" height="10" rx="4" fill="var(--G)" opacity=".5"/><text x="300" y="190" font-size="12.5" fill="var(--G)">gene activity: sum of fragments over gene body + 2 kb upstream (Signac / ArchR)</text>`;
  g+=`<path d="M150,${125-40} C220,40 420,40 470,128" fill="none" stroke="var(--A)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="250" y="50" font-size="12.5" fill="var(--A)">peak–gene link: accessibility correlates with expression across cells (LinkPeaks)</text>`;
  g+=`<text x="40" y="225" font-size="12.5" fill="var(--mute)">Gene activity lets scATAC be annotated with RNA references; links nominate which distal enhancers regulate which genes.</text>`;
  svg.innerHTML=g;
}

/* ---- lab: TF-IDF, LSI and the depth component ---- */
function tfidfLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Fragments per cell (median) <output></output></span><input type="range" id="ld" min="500" max="20000" step="500" value="4000"></label>
   <label><span>Variation in depth between cells <output></output></span><input type="range" id="lv" min="0" max="1" step="0.05" value="0.6"></label>
   <label><span>Cell-type-specific peaks <output></output></span><input type="range" id="ls" min="5" max="60" value="25"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="lt" checked style="min-height:0;width:18px;height:18px"> TF-IDF normalise before SVD</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="lx" checked style="min-height:0;width:18px;height:18px"> Drop LSI component 1</label>
   <button id="ln">Resample</button>
   <p class="note">180 cells of 3 types × 600 peaks, binarised (a peak is open or not). LSI = TF-IDF + truncated SVD. The table shows how strongly each component correlates with sequencing depth.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="lp"></svg></div><div class="stats" id="lst"></div><div class="verdict" id="lvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=3;
  const paint=()=>{ const med=+R.$('#ld',el).value, dv=+R.$('#lv',el).value, spec=+R.$('#ls',el).value/100, tf=R.$('#lt',el).checked, drop=R.$('#lx',el).checked; const rnd=R.rng(seed*5);
    const N=180, P=600; const type=Array.from({length:N},(_,i)=>i%3); const depth=type.map(()=>med*Math.exp(R.gauss(rnd)*dv));
    const prof=[0,1,2].map(tp=>Array.from({length:P},(_,j)=>{ const own=Math.floor(j/(P/3))===tp; const specific=(j%100)/100<spec; return specific?(own?1:0.05):0.6; }));
    const X=type.map((tp,i)=>{ const pOpen=Math.min(0.95,depth[i]/40000); return Float64Array.from({length:P},(_,j)=>rnd()<prof[tp][j]*pOpen*3?1:0); });
    let Y=X; if(tf){ const df=new Float64Array(P); X.forEach(r=>r.forEach((v,j)=>df[j]+=v)); Y=X.map(r=>{ const s=r.reduce((a,b)=>a+b,0)||1; return Float64Array.from(r,(v,j)=>Math.log1p(v/s*1e4*Math.log(1+N/(1+df[j])))); }); }
    const mu=new Float64Array(P); Y.forEach(r=>r.forEach((v,j)=>mu[j]+=v/N));
    const K=Array.from({length:N},()=>new Float64Array(N)); for(let i=0;i<N;i++) for(let j=i;j<N;j++){ let s=0; for(let q=0;q<P;q++) s+=Y[i][q]*Y[j][q]; K[i][j]=K[j][i]=s; }
    const comps=[]; for(let c=0;c<5;c++){ let v=new Float64Array(N).map((_,i)=>Math.sin(i*0.7+c*1.3)+1.2), lam=0; for(let it=0;it<120;it++){ const w=new Float64Array(N); for(let i=0;i<N;i++){ let s=0; for(let j=0;j<N;j++) s+=K[i][j]*v[j]; w[i]=s; } const nr=Math.hypot(...w); lam=nr; v=w.map(x=>x/nr); } comps.push(v); for(let i=0;i<N;i++) for(let j=0;j<N;j++) K[i][j]-=lam*v[i]*v[j]; }
    const ld=depth.map(Math.log); const corr=(a,b)=>{ const ma=a.reduce((x,y)=>x+y,0)/N, mb=b.reduce((x,y)=>x+y,0)/N; let s=0,sa=0,sb=0; for(let i=0;i<N;i++){ s+=(a[i]-ma)*(b[i]-mb); sa+=(a[i]-ma)**2; sb+=(b[i]-mb)**2; } return s/Math.sqrt(sa*sb||1); };
    const dc=comps.map(c=>corr([...c],ld)); const use=drop?[1,2]:[0,1];
    const svg=R.$('#lp',el), W=svg.parentNode.clientWidth||500, H=260; const xs=comps[use[0]], ys=comps[use[1]]; const mx=Math.max(...xs.map(Math.abs))*1.15, my=Math.max(...ys.map(Math.abs))*1.15;
    let g=`<text x="10" y="14" font-size="12.5" fill="var(--mute)">Cells on LSI ${use[0]+1} vs LSI ${use[1]+1} (colour = true cell type; size = depth)</text>`;
    for(let i=0;i<N;i++) g+=`<circle cx="${W/2+xs[i]/mx*(W/2-16)}" cy="${(H+20)/2-ys[i]/my*(H/2-26)}" r="${2.5+Math.min(4,depth[i]/med*1.8)}" fill="${PAL[type[i]]}" opacity=".7"/>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#lst',el).innerHTML=dc.slice(0,4).map((c,i)=>`<div class="stat"><b>${c.toFixed(2)}</b><span>corr(LSI ${i+1}, log depth)</span></div>`).join('');
    const sepTypes=()=>{ const cen=[0,1,2].map(tp=>{ const idx=type.map((t2,i)=>t2===tp?i:-1).filter(i=>i>=0); return [idx.reduce((a,i)=>a+xs[i],0)/idx.length, idx.reduce((a,i)=>a+ys[i],0)/idx.length]; }); let d=0; for(let a=0;a<3;a++) for(let b=a+1;b<3;b++) d+=Math.hypot(cen[a][0]-cen[b][0],cen[a][1]-cen[b][1]); return d; };
    let v=''; if(Math.abs(dc[0])>0.7&&!drop) v+='<b>LSI 1 is sequencing depth</b> (|r| > 0.7): cells spread by how many fragments they have, not by type. Standard practice (Signac) is to drop it. ';
    if(!tf) v+='Without TF-IDF, common peaks and deep cells dominate the decomposition. ';
    if(med<1500) v+='Very sparse cells: most peaks read 0 by chance. Clustering needs more fragments per cell (≥ 3,000–5,000 is a common QC floor) or aggregation into metacells. ';
    if(!v) v='With TF-IDF and the depth component removed, the remaining components separate cell types. Clustering would run on LSI 2–30.';
    R.$('#lvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,90);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#ln',el).onclick=()=>{seed++;paint();};
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,150);}); ro.observe(R.$('#lp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'multiome', title:'Single-cell ATAC & multiome', short:'scATAC & multiome', track:'Epigenomics & chromatin', color:'var(--G)', level:'Advanced', time:'≈ 5 hours', hero:'multiomeHero',
 tagline:'Chromatin accessibility in single cells, alone or paired with RNA: fragment files and QC, TF-IDF/LSI, peak calling per cell type, WNN integration, motif activity with chromVAR, peak–gene links and gene regulatory networks.',
 overview:`<p>scATAC-seq applies Tn5 tagmentation (see the ChIP/ATAC module) to single nuclei, revealing which regulatory elements are open in each cell. <b>10x Multiome</b> measures RNA and ATAC in the same nucleus, so expression and its regulatory landscape can be linked cell by cell — the basis for inferring which transcription factors drive which genes.</p>
 <p>The data differ from scRNA-seq: features are hundreds of thousands of peaks, each cell sees only a few thousand fragments, and counts are essentially binary (0, 1 or 2 copies of a locus). The QuaDBio scMultiome vignette covers this end to end with Seurat/Signac — mono-modal analysis, WNN, motif enrichment, chromVAR and GRN reconstruction with Pando — and this module follows the same arc.</p>`,
 objectives:['Process scATAC and multiome data with Cell Ranger ARC and fragment files','QC cells: fragments, TSS enrichment, nucleosome signal, FRiP, doublets','Normalise and reduce with TF-IDF and LSI, dropping the depth component','Call peaks per cell type and annotate with gene activity or RNA','Integrate RNA and ATAC with weighted nearest neighbours','Infer TF activity (chromVAR), peak–gene links and gene regulatory networks'],
 concepts:[
  {title:'Fragments, peaks and QC',html:`<p>The primary data is a <b>fragments file</b>: one line per unique Tn5 fragment with chromosome, start, end, cell barcode and duplicate count. From it you build a cell × peak (or cell × bin) matrix.</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Metric</th><th>Meaning</th><th>Typical filter</th></tr></thead><tbody>
  <tr><td>Unique fragments per cell</td><td>Library complexity per cell</td><td>≥ 1,000–3,000 (tissue dependent)</td></tr>
  <tr><td>TSS enrichment</td><td>Signal-to-noise at promoters</td><td>≥ 4–8</td></tr>
  <tr><td>Fraction of reads in peaks</td><td>Signal vs background</td><td>≥ 15–40%</td></tr>
  <tr><td>Nucleosome signal</td><td>Mono-/nucleosome-free fragment ratio</td><td>&lt; 2–4</td></tr>
  <tr><td>Blacklist fraction</td><td>Artefact regions</td><td>&lt; 5%</td></tr>
  <tr><td>Doublet score</td><td>AMULET (≥ 3 reads at a locus in a diploid cell), ArchR, scDblFinder</td><td>remove</td></tr></tbody></table></div>
  <p>For multiome, apply RNA QC too (genes, UMIs, % mito) and keep cells passing both.</p>`},
  {title:'Dimensionality reduction: TF-IDF and LSI',html:`<p><b>Latent semantic indexing</b> borrows from text mining: term frequency–inverse document frequency (TF-IDF) up-weights rare, informative peaks and normalises for depth; a truncated SVD gives components. The first LSI component nearly always tracks sequencing depth and is dropped; UMAP and clustering use components 2–30. ArchR uses iterative LSI on genome-wide 500 bp tiles; SnapATAC2 uses spectral embedding; scVI-family models (PeakVI, MultiVI) learn a latent space probabilistically. The lab shows the depth component directly.</p>`},
  {title:'Peaks, gene activity and annotation',anim:'genact',caption:'Accessibility around a gene approximates its activity; correlations across cells link distal peaks to genes.',html:`<ul><li><b>Peak calling</b>: call peaks per cluster with MACS2/3 on pseudo-bulk fragments (Signac <code>CallPeaks(group.by=)</code>), then merge — rare cell types' peaks are lost if you call on all cells together.</li>
  <li><b>Gene activity</b>: fragments over gene body + promoter; use it to transfer labels from an scRNA-seq reference (Seurat integration) when only ATAC is available.</li>
  <li><b>Multiome</b>: annotate with the RNA modality directly — far more reliable.</li>
  <li><b>Differential accessibility</b>: logistic regression with depth as a covariate, or pseudobulk per sample with DESeq2 — the replicate rules from single-cell RNA apply.</li></ul>`},
  {title:'Joint analysis: WNN',html:`<p><b>Weighted nearest neighbours</b> (Seurat) computes, for each cell, how well each modality predicts its neighbours' profiles, then builds one graph weighting RNA and ATAC per cell. Clusters can be resolved by whichever modality carries the information — e.g. ATAC separates closely related progenitors whose RNA is similar. Alternatives: MultiVI (probabilistic), MOFA+ on both assays, or ArchR's combined dimensions. See the multi-omics integration module for the broader picture.</p>`},
  {title:'Motifs and TF activity',html:`<ul><li><b>Motif enrichment</b>: test whether differentially accessible peaks contain more JASPAR motifs than GC-matched background peaks (<code>FindMotifs</code>).</li><li><b>chromVAR</b>: per cell, deviation of accessibility at all peaks containing a motif from expectation (corrected for GC and accessibility). A continuous TF-activity score that clusters and changes along trajectories.</li><li><b>Footprinting</b>: aggregated Tn5 insertion around motif sites shows TF-bound protection (Signac Footprint, TOBIAS on pseudobulk).</li><li>Check that the TF itself is expressed (RNA) — many motifs are shared within families (e.g. FOS/JUN).</li></ul>`},
  {title:'Peak–gene links and regulatory networks',html:`<p><b>Peak–gene links</b> correlate each peak's accessibility with nearby genes' expression across cells (Signac <code>LinkPeaks</code>, ArchR peak-to-gene), correcting for GC and accessibility. <b>Gene regulatory networks</b> combine three pieces: TF expression, TF motifs in linked peaks, and target-gene expression.</p>
  <ul><li><b>Pando</b> (QuaDBio) fits regression models of each gene's expression on TF × peak interaction terms, giving TF–target modules with the regulatory regions involved.</li><li><b>SCENIC+</b> builds enhancer-driven regulons from motif enrichment and co-variation; <b>FigR</b>, <b>CellOracle</b> (supports in-silico TF perturbations).</li></ul>
  <p>GRNs are hypotheses: validate key edges with perturbations (CRISPRi, knockouts, Perturb-seq).</p>`}
 ],
 workflow:{title:'10x Multiome: nuclei to regulatory networks',steps:[
  {phase:'wet',name:'Isolate nuclei',tools:'detergent lysis, FACS',in:'Tissue / cells',out:'Nuclei suspension',what:'Gentle nuclei isolation; count and check integrity; tagment bulk nuclei with Tn5 before loading.',qc:'Intact nuclei; low debris.'},
  {phase:'wet',name:'Multiome capture',tools:'10x Chromium Multiome',in:'Nuclei suspension',out:'GEX + ATAC libraries',what:'Shared barcode for RNA and ATAC per nucleus; two libraries.'},
  {phase:'raw',name:'Sequence',tools:'NovaSeq',in:'GEX + ATAC libraries',out:'FASTQs',what:'≈ 20k read pairs/nucleus GEX and ≈ 25k read pairs/nucleus ATAC.'},
  {phase:'pre',name:'Count & fragments',tools:'cellranger-arc',in:'FASTQs',out:'Matrices + fragments.tsv.gz',what:'Align both modalities, call cells, produce RNA matrix, peak matrix and fragments file.',cmd:'cellranger-arc count --id=S1 --reference=refdata-cellranger-arc-GRCh38-2020-A-2.0.0 \\\n  --libraries=libraries.csv --localcores=16 --localmem=128'},
  {phase:'qc',name:'Cell QC & doublets',tools:'Signac, AMULET, scDblFinder',in:'Matrices + fragments.tsv.gz',out:'QC-passed cells',what:'TSS enrichment, nucleosome signal, fragments, FRiP, RNA QC, doublet removal.'},
  {phase:'core',name:'Call peaks per cell type',tools:'MACS3 via Signac',in:'QC-passed cells',out:'Peak set',what:'Pseudobulk peak calling per cluster; merge into a consensus peak set.'},
  {phase:'core',name:'Normalise & reduce',tools:'SCTransform / LSI',in:'Peak set',out:'PCA + LSI',what:'RNA: normalise, PCA. ATAC: TF-IDF, SVD, drop LSI 1.'},
  {phase:'core',name:'WNN & clustering',tools:'Seurat WNN',in:'PCA + LSI',out:'Joint clusters',what:'Weighted nearest-neighbour graph, UMAP, clustering, annotation from RNA.'},
  {phase:'down',name:'Motif activity',tools:'chromVAR, JASPAR',in:'Joint clusters',out:'TF deviations',what:'Per-cell TF activity; differential motifs between clusters.'},
  {phase:'down',name:'Peak–gene links',tools:'LinkPeaks, ArchR p2g',in:'TF deviations',out:'Links',what:'Correlate peak accessibility with gene expression across cells.'},
  {phase:'out',name:'Gene regulatory network',tools:'Pando, SCENIC+',in:'Links',out:'TF → target modules',what:'Infer TF–target modules with their regulatory regions; prioritise for perturbation.'}]},
 codeIntro:'R with Seurat + Signac, following the structure of the QuaDBio scMultiome vignette.',
 code:[
  {title:'Create a multiome object and QC',lang:'r',code:'library(Seurat); library(Signac); library(EnsDb.Hsapiens.v86)\ncounts <- Read10X_h5("S1/outs/filtered_feature_bc_matrix.h5")\nannot <- GetGRangesFromEnsDb(EnsDb.Hsapiens.v86); seqlevelsStyle(annot) <- "UCSC"\nso <- CreateSeuratObject(counts$`Gene Expression`, assay = "RNA")\nso[["ATAC"]] <- CreateChromatinAssay(counts$Peaks, sep = c(":", "-"),\n                    fragments = "S1/outs/atac_fragments.tsv.gz", annotation = annot)\nDefaultAssay(so) <- "ATAC"\nso <- NucleosomeSignal(so); so <- TSSEnrichment(so)\nso[["pct_mt"]] <- PercentageFeatureSet(so, pattern = "^MT-", assay = "RNA")\nso <- subset(so, nCount_ATAC > 2000 & nCount_ATAC < 1e5 & TSS.enrichment > 4 &\n             nucleosome_signal < 2 & nCount_RNA > 1000 & pct_mt < 20)'},
  {title:'Per-cluster peaks, LSI and WNN',lang:'r',code:'peaks <- CallPeaks(so, group.by = "rna_clusters", macs2.path = "/usr/bin/macs3")\nso[["peaks"]] <- CreateChromatinAssay(FeatureMatrix(Fragments(so), features = peaks,\n                                      cells = colnames(so)), fragments = Fragments(so), annotation = annot)\nDefaultAssay(so) <- "peaks"\nso <- RunTFIDF(so) |> FindTopFeatures(min.cutoff = "q5") |> RunSVD()\nDepthCor(so)                                   # LSI_1 ~ depth -> drop it\nDefaultAssay(so) <- "RNA"\nso <- SCTransform(so) |> RunPCA()\nso <- FindMultiModalNeighbors(so, reduction.list = list("pca", "lsi"),\n                              dims.list = list(1:30, 2:30))\nso <- RunUMAP(so, nn.name = "weighted.nn") |> FindClusters(graph.name = "wsnn")'},
  {title:'chromVAR motif activity and peak–gene links',lang:'r',code:'library(JASPAR2020); library(TFBSTools); library(BSgenome.Hsapiens.UCSC.hg38)\npfm <- getMatrixSet(JASPAR2020, opts = list(collection = "CORE", tax_group = "vertebrates"))\nDefaultAssay(so) <- "peaks"\nso <- AddMotifs(so, genome = BSgenome.Hsapiens.UCSC.hg38, pfm = pfm)\nso <- RunChromVAR(so, genome = BSgenome.Hsapiens.UCSC.hg38)\nso <- RegionStats(so, genome = BSgenome.Hsapiens.UCSC.hg38)\nso <- LinkPeaks(so, peak.assay = "peaks", expression.assay = "SCT",\n                genes.use = c("PAX6", "NEUROD2", "SOX2"))\nCoveragePlot(so, region = "PAX6", features = "PAX6", expression.assay = "SCT")'},
  {title:'Gene regulatory network with Pando',lang:'r',code:'library(Pando)\nso <- initiate_grn(so, rna_assay = "RNA", peak_assay = "peaks",\n                   regions = phastConsElements20Mammals.UCSC.hg38)\nso <- find_motifs(so, pfm = motifs, genome = BSgenome.Hsapiens.UCSC.hg38)\nso <- infer_grn(so, peak_to_gene_method = "Signac", genes = VariableFeatures(so, assay = "RNA"))\nso <- find_modules(so)\nGetModules(so)'}],
 sim:'tfidfLab', simTitle:'Lab: sparsity, TF-IDF and the depth component', simIntro:'180 simulated cells from three cell types with binarised peak counts. Change depth, its variability between cells, and how many peaks are cell-type specific. Turn TF-IDF and the "drop LSI 1" step on and off and see which version separates the cell types.',
 sims:{tfidfLab}, anims:{multiomeHero,genact},
 pitfalls:[
  {t:'Calling peaks on all cells together',d:'Rare cell types\' peaks are diluted away. Call per cluster and merge.'},
  {t:'Keeping LSI component 1',d:'It usually encodes depth; clustering on it groups cells by library size.'},
  {t:'Ignoring nuclei quality',d:'Over-lysed nuclei raise mitochondrial and background fragments; check TSS enrichment and nucleosome banding.'},
  {t:'Motif ≠ binding',d:'Family members share motifs; check TF expression and footprints before naming the factor.'},
  {t:'Correlation-based links as causal',d:'Peak–gene links and GRNs are hypotheses; validate with perturbations.'},
  {t:'Cells as replicates for differential accessibility',d:'Use pseudobulk with biological replicates, as for scRNA-seq.'}],
 practice:{intro:'Joint RNA and ATAC from one nucleus removes the alignment problem and adds two sparse modalities whose QC criteria differ.',dos:['<b>QC each modality separately and then jointly</b> — a nucleus can pass RNA QC and fail ATAC.','<b>Check TSS enrichment and fragment-size periodicity</b> for the ATAC side, and mitochondrial fraction for the RNA side.','<b>Use a joint embedding method designed for the pair</b> (WNN, MultiVI, MOFA+) rather than concatenating.','<b>Link peaks to genes with a distance-aware, permutation-controlled method</b>, not nearest-gene assignment.','<b>Report nuclei numbers after each filter.</b>','<b>Validate a key peak–gene link</b> with an orthogonal method or perturbation.'],donts:['<b>Don\'t assume a peak regulates the nearest gene.</b>','<b>Don\'t interpret a correlation between accessibility and expression as causation</b> — both respond to cell state.','<b>Don\'t apply whole-cell RNA QC thresholds to nuclei</b>; nuclear RNA has higher intronic content and lower counts.','<b>Don\'t ignore that ATAC is binary-ish and extremely sparse per cell</b>; aggregate before interpreting.','<b>Don\'t compare peak sets called on different numbers of cells.</b>'],recovery:[{s:'Many nuclei pass RNA QC but have almost no ATAC fragments',c:'Permeabilisation or transposition failure in part of the sample.',f:'Filter on both modalities; if the fraction is large, the prep needs repeating.'},{s:'No nucleosomal periodicity in fragment sizes',c:'Over-transposition or damaged nuclei.',f:'Titrate Tn5 and handle nuclei gently; this is a wet-lab fix.'},{s:'Joint clustering is driven entirely by RNA',c:'Modality weighting.',f:'Use WNN or a method with explicit per-modality weights and inspect the learned weights.'},{s:'Peak–gene links are mostly promoter-proximal',c:'Distance dominates correlation.',f:'Use a background matched for distance and GC; report distal links separately.'}],rules:'<b>Two modalities, two QC regimes, one nucleus.</b> Filter on both and weight them deliberately.'},
 quiz:[
  {q:'What does the fragments file contain?',o:['Read sequences','One line per unique Tn5 fragment with coordinates and cell barcode','Peak calls','Gene counts'],a:1,why:'It is the primary data from which any matrix is built.'},
  {q:'Why is LSI component 1 often discarded?',o:['It is noise','It correlates with sequencing depth rather than biology','It contains doublets','It is mitochondrial'],a:1,why:'Depth dominates the first SVD component of TF-IDF data.'},
  {q:'What does chromVAR compute per cell?',o:['Gene expression','Accessibility deviation at peaks containing each motif, relative to expectation','Copy number','Doublet probability'],a:1,why:'A bias-corrected motif-level accessibility score.'},
  {q:'In multiome data, WNN…',o:['Uses only RNA','Learns per-cell weights for RNA and ATAC and builds a joint neighbour graph','Removes batch effects','Calls peaks'],a:1,why:'Each cell uses the modality that best predicts its neighbours.'},
  {q:'Which QC metric reflects signal at promoters?',o:['Nucleosome signal','TSS enrichment','Blacklist ratio','UMI count'],a:1,why:'Accessible chromatin concentrates at transcription start sites.'},
  {q:'What does Pando infer?',o:['Cell types','TF–target gene modules with the regulatory regions linking them','Copy-number changes','Splicing'],a:1,why:'It models gene expression with TF × peak terms from multiome data.'}],
 resources:[
  {t:'QuaDBio scMultiome vignette',u:'https://github.com/quadbio/scMultiome_analysis_vignette',d:'Signac, WNN, chromVAR, GRN'},
  {t:'Pando',u:'https://github.com/quadbio/Pando',d:'multiome GRN inference'},
  {t:'Signac vignettes',u:'https://stuartlab.org/signac/',d:'scATAC in R'},
  {t:'ArchR',u:'https://www.archrproject.com/',d:'scalable scATAC analysis'},
  {t:'SnapATAC2',u:'https://kzhang.org/SnapATAC2/',d:'fast scATAC in Python'},
  {t:'SCENIC+',u:'https://scenicplus.readthedocs.io/',d:'enhancer-driven GRNs'}]
});
})();
