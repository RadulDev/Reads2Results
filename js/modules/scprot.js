/* Module: Single-cell proteomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: SCoPE-style multiplexing ---- */
function scopeHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Isolate single cells into nanolitre wells','Lyse and digest without clean-up (no losses)','Label each cell (TMT / mTRAQ) and add a carrier','Pool, inject once, read reporter ions per cell'][ph]}</text>`;
    for(let i=0;i<8;i++){ const x=60+i*44, y=90; g+=`<rect x="${x}" y="${y}" width="36" height="36" rx="8" fill="var(--panel2)" stroke="var(--line)"/>`; if(ph>=0) g+=`<circle cx="${x+18}" cy="${y+18}" r="${ph>=1?5:9}" fill="${ph>=2?['var(--C)','var(--A)','var(--G)','var(--T)','#8e6bd8','#1aa7a0','#d6609a','#7a8b2c'][i]:'var(--A)'}" opacity="${ph>=1?.8:.6}"/>`; if(ph>=1) for(let k=0;k<4;k++) g+=`<rect x="${x+6+k*7}" y="${y+28}" width="5" height="3" rx="1" fill="var(--mute)"/>`; }
    g+=`<text x="60" y="150" font-size="12.5" fill="var(--mute)">~0.1–0.3 ng protein per cell (vs ~100 µg in bulk)</text>`;
    if(ph>=2){ g+=`<rect x="420" y="86" width="90" height="44" rx="10" fill="var(--ink)" opacity=".85"/><text x="465" y="113" text-anchor="middle" font-size="12" fill="var(--bg)" font-weight="700">carrier 100×</text><text x="420" y="150" font-size="12.5" fill="var(--mute)">boosts peptide detection (MS1/MS2)</text>`; }
    if(ph>=3){ g+=`<line x1="420" x2="760" y1="300" y2="300" stroke="var(--line)"/>`; const h=[150,18,14,22,9,16,12,20,11]; h.forEach((v,i)=>{ const x=440+i*34; g+=`<rect x="${x}" y="${300-v}" width="10" height="${v}" fill="${i?['var(--C)','var(--A)','var(--G)','var(--T)','#8e6bd8','#1aa7a0','#d6609a','#7a8b2c'][i-1]:'var(--ink)'}"/>`; }); g+=`<text x="420" y="324" font-size="12.5" fill="var(--mute)">reporter ions: carrier, then one per cell</text><text x="420" y="196" font-size="12.5" fill="var(--ink)">Label-free alternatives: one cell per run</text><text x="420" y="216" font-size="12.5" fill="var(--mute)">on timsTOF / Orbitrap Astral (DIA), or</text><text x="420" y="236" font-size="12.5" fill="var(--mute)">plexDIA (mTRAQ, 3 cells per run).</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- missing values ---- */
function missing(el){
  const svg=stage(el,'0 0 800 300',260); const rnd=R.rng(4); let cells=50;
  const bar=R.h(`<div class="ctl"><label>Cells in the data set <input type="range" min="10" max="400" step="10" value="50" id="mc"></label><output id="mco">50</output></div>`); el.prepend(bar);
  const draw=()=>{ let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">Proteins × cells: the more cells, the more missing values</text>`; const P=40, show=Math.min(cells,100); const cw=560/show, ch=6;
    let miss=0,tot=0; for(let p=0;p<P;p++){ const ab=1-p/P; for(let c=0;c<show;c++){ const batch=Math.floor(c/16); const pDet=Math.min(0.98,0.25+ab*0.85-0.002*cells*(1-ab)-(batch%3===2?0.1:0)); const det=rnd()<pDet; tot++; if(!det) miss++; g+=`<rect x="${40+c*cw}" y="${44+p*ch}" width="${Math.max(0.5,cw-0.4)}" height="${ch-0.6}" fill="${det?'var(--C)':'var(--panel2)'}" opacity="${det?0.4+ab*0.6:1}"/>`; } }
    g+=`<text x="620" y="70" font-size="13" fill="var(--ink)" font-weight="700">${Math.round(miss/tot*100)}% missing</text><text x="620" y="94" font-size="12.5" fill="var(--mute)">rows: proteins, most</text><text x="620" y="112" font-size="12.5" fill="var(--mute)">abundant at the top</text><text x="620" y="140" font-size="12.5" fill="var(--mute)">columns: cells (first 100)</text><text x="620" y="168" font-size="12.5" fill="var(--mute)">grey = not quantified</text><text x="620" y="196" font-size="12.5" fill="var(--mute)">batches (every 16 cells)</text><text x="620" y="214" font-size="12.5" fill="var(--mute)">differ in depth</text>`;
    svg.innerHTML=g; };
  R.$('#mc',el).oninput=e=>{cells=+e.target.value; R.$('#mco',el).textContent=cells; draw();}; draw();
}

/* ---- lab: carrier channel trade-off ---- */
function carrierLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Carrier amount (cell equivalents) <output></output></span><input type="range" id="cc" min="0" max="500" step="10" value="40"></label>
   <label><span>Single cells per run <output></output></span><input type="range" id="cn" min="1" max="16" value="12"></label>
   <label><span>Ion accumulation target (AGC, ×10⁴ charges) <output></output></span><input type="range" id="ca" min="1" max="50" value="10"></label>
   <label><span>Max injection time (ms) <output></output></span><input type="range" id="ct" min="50" max="1000" step="50" value="300"></label>
   <p class="note">A carrier makes peptides easier to detect and identify, but ions are shared: once the trap fills with carrier-derived ions, each single cell contributes only a few reporter ions, and counting noise (CV ≈ 1/√ions) dominates. Longer injection times collect more ions at the cost of fewer scans.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="cpv"></svg></div><div class="stats" id="cst"></div><div class="verdict" id="cv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const model=(carrier,n,agc,it)=>{ const flux=20; /* charges per ms per cell-equivalent for one precursor window */ const total=carrier+n; const fillTime=agc*1e4/(flux*Math.max(total,0.5)); const time=Math.min(it,fillTime);
    const ionsCell=flux*time*0.01; /* fraction of a cell's charges ending up as its reporter ion */ const idProb=1-Math.exp(-total/25); const cv=Math.sqrt(1/Math.max(ionsCell,0.5)+0.05*0.05)*100; return {ionsCell,idProb,cv,time}; };
  const paint=()=>{ const C=+R.$('#cc',el).value, n=+R.$('#cn',el).value, agc=+R.$('#ca',el).value, it=+R.$('#ct',el).value; const m=model(C,n,agc,it);
    const svg=R.$('#cpv',el), W=svg.parentNode.clientWidth||500, H=260; const X=c=>40+c/500*(W-60), Yid=v=>H-30-v*(H-60), Ycv=v=>H-30-Math.min(60,v)/60*(H-60);
    let pi='', pc=''; for(let c=0;c<=500;c+=5){ const mm=model(c,n,agc,it); pi+=(c?' L':'M')+X(c)+','+Yid(mm.idProb); pc+=(c?' L':'M')+X(c)+','+Ycv(mm.cv); }
    let g=`<text x="40" y="14" font-size="12.5" fill="var(--mute)">As the carrier grows: identification ↑ but per-cell quantification noise ↑</text><path d="${pi}" fill="none" stroke="var(--A)" stroke-width="2.5"/><path d="${pc}" fill="none" stroke="var(--T)" stroke-width="2.5"/>`;
    g+=`<line x1="${X(C)}" x2="${X(C)}" y1="24" y2="${H-30}" stroke="var(--ink)" stroke-dasharray="4 3"/>`;
    [0,100,200,300,400,500].forEach(c=>g+=`<text x="${X(c)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${c}×</text>`);
    g+=`<text x="${W-14}" y="40" text-anchor="end" font-size="12" fill="var(--A)">P(identify peptide)</text><text x="${W-14}" y="58" text-anchor="end" font-size="12" fill="var(--T)">single-cell CV (0–60%)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#cst',el).innerHTML=`<div class="stat"><b>${m.ionsCell<10?m.ionsCell.toFixed(1):Math.round(m.ionsCell)}</b><span>reporter ions per cell (median peptide)</span></div><div class="stat"><b>${m.cv.toFixed(0)}%</b><span>counting-noise CV per cell</span></div><div class="stat"><b>${Math.round(m.idProb*100)}%</b><span>peptide identification</span></div><div class="stat"><b>${m.time.toFixed(0)} ms</b><span>accumulation time used</span></div>`;
    R.$('#cv',el).innerHTML=m.cv>30?'<b>Quantification is ion-limited.</b> Each cell contributes too few ions: reduce the carrier (≤ 20–50× is common), raise AGC / injection time, or use fewer cells per run. Values look precise only because the carrier makes them detectable.':m.idProb<0.5?'<b>Few identifications.</b> Without enough material, peptides are rarely fragmented or identified. A modest carrier, longer injections or a more sensitive instrument help.':'<b>Balanced.</b> Enough ions per cell for useful quantification while the carrier still supports identification. This trade-off was characterised by Cheung et al. (2021) for SCoPE-style experiments.'; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#cpv',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'scprot', title:'Single-cell proteomics', short:'Single-cell proteomics', track:'Proteomics & metabolomics', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'scopeHero',
 tagline:'Mass spectrometry of individual cells: nanolitre sample prep, multiplexed (SCoPE2, plexDIA) and label-free acquisition, carrier effects, missing values, batch correction and the scp workflow.',
 overview:`<p>Transcript levels predict protein levels only moderately, and proteins carry PTMs, localisation and turnover that RNA cannot show. <b>Single-cell proteomics by mass spectrometry (SCP)</b> now quantifies ~1,000–5,000 proteins per mammalian cell without antibodies, thanks to loss-free nanolitre sample preparation (cellenONE, nPOP, proteoCHIP), multiplexing and ultra-sensitive instruments (timsTOF Ultra, Orbitrap Astral).</p>
 <p>It builds on the LC-MS proteomics module and borrows ideas from single-cell RNA-seq — but with fewer features, much higher missingness and strong batch structure tied to acquisition runs. Community guidelines (Gatto et al., 2023, "Initial recommendations for performing, benchmarking and reporting single-cell proteomics experiments") set the reporting standard.</p>`,
 objectives:['Describe cell isolation, nanolitre lysis and digestion','Compare multiplexed (TMT, SCoPE2, plexDIA) and label-free strategies','Explain the carrier-channel trade-off and ratio compression','QC single cells and runs; filter by identification and quantification quality','Normalise, handle missing values and correct run batch effects','Analyse clusters and differential abundance with appropriate replicates'],
 concepts:[
  {title:'Sample preparation without losses',html:`<p>Bulk protocols lose most of 200 pg of protein to surfaces. SCP preparation: isolate cells by FACS or image-based dispensers (cellenONE) into wells or nanolitre droplets; lyse with MS-compatible reagents (DMSO, n-dodecyl-β-D-maltoside, freezing–heating); digest with trypsin in the same volume; label if multiplexing; pool and inject directly — no clean-up. Automation (nPOP on glass slides, proteoCHIP) processes thousands of cells per day.</p>
  <p>Include <b>negative controls</b> (empty wells processed identically) and reference samples in every batch, and record cell metadata (size from imaging, sort gates) — cell size scales protein content.</p>`},
  {title:'Acquisition strategies',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Strategy</th><th>How</th><th>Pros</th><th>Cons</th></tr></thead><tbody>
  <tr><td>SCoPE2 / TMTpro</td><td>Up to 14–16 single cells per run + carrier</td><td>Throughput, fewer missing values within a run</td><td>Ratio compression, carrier effects, MS2-level reporter quantification</td></tr>
  <tr><td>plexDIA (mTRAQ)</td><td>3 cells per run, non-isobaric labels, DIA</td><td>DIA completeness and accuracy with multiplexing</td><td>Low plex</td></tr>
  <tr><td>Label-free DIA</td><td>One cell per run (diaPASEF, Astral)</td><td>Accurate MS1/MS2 quantification, simple</td><td>Lower throughput (tens to hundreds of cells/day)</td></tr>
  <tr><td>Label-free DDA</td><td>One cell per run</td><td>Simple</td><td>Stochastic sampling, many missing values</td></tr></tbody></table></div>
  <p>Search engines: DIA-NN (with plexDIA support), MaxQuant/MSFragger for TMT, Spectronaut; FDR at precursor and protein level is controlled across all cells together.</p>`},
  {title:'Missing values and batches',anim:'missing',caption:'Missingness depends on abundance and on run depth, and grows as more cells and runs are combined.',html:`<p>Missing values in SCP are mostly <b>not at random</b> (low-abundance peptides fall below detection) and also depend on <b>run quality</b>. Typical data sets are 50–80% missing at the peptide level. Options:</p>
  <ul><li>Filter features detected in too few cells; analyse peptides then aggregate to proteins.</li><li>Model missingness explicitly (e.g. hurdle or limma with detection covariates) rather than imputing everything.</li><li>If imputing (kNN, MinProb), do it after batch correction considerations and report results with and without imputation.</li></ul>
  <p>Each MS run is a batch (and for TMT, each label channel can carry bias). Correct with ComBat/limma including run and channel, or model them in the statistical test; check with PCA coloured by run.</p>`},
  {title:'Quality control',html:`<ul><li><b>Per run</b>: identifications, chromatographic quality, sample-to-carrier ratio, reference-channel stability.</li><li><b>Per cell</b>: number of peptides/proteins, median coefficient of variation of peptides mapping to the same protein (SCoPE2 metric; real cells show lower CV than empty wells), total intensity vs cell size.</li><li><b>Negative controls</b>: empty wells must show far fewer identifications — they define the signal floor.</li><li>The <b>scp</b> Bioconductor package (with QFeatures) implements this as a reproducible workflow from PSMs to proteins.</li></ul>`},
  {title:'Downstream analysis',html:`<p>After log transformation, normalisation (median centring per cell and per protein), batch correction and dimensionality reduction (PCA, often on imputed or weighted data), clustering and annotation follow single-cell RNA practice — but with ~10× fewer features. Integrate with scRNA-seq from similar samples to transfer labels and compare protein vs mRNA for the same genes. For differential abundance between conditions, the replicate is again the donor or culture, not the cell: use pseudobulk or mixed models.</p>`}
 ],
 workflow:{title:'Multiplexed SCP (SCoPE2 / plexDIA)',steps:[
  {phase:'wet',name:'Isolate single cells',tools:'cellenONE, FACS',in:'Cell suspension',out:'One cell per well',what:'Dispense cells with image records; include empty-well controls and carrier/reference samples.',qc:'Cell diameter recorded; doublets excluded by imaging.'},
  {phase:'wet',name:'Lyse & digest in nanolitres',tools:'nPOP, proteoCHIP',in:'One cell per well',out:'Single-cell digests',what:'MS-compatible lysis, trypsin digestion in the same volume, no clean-up.'},
  {phase:'wet',name:'Label & pool',tools:'TMTpro / mTRAQ',in:'Single-cell digests',out:'Pooled set',what:'Label each cell and the carrier/reference; pool one set per run.'},
  {phase:'raw',name:'LC-MS acquisition',tools:'timsTOF Ultra, Orbitrap Astral',in:'Pooled set',out:'Raw files',what:'Low-flow LC; DDA with long injection times for TMT, or DIA for plexDIA/label-free.'},
  {phase:'core',name:'Search & FDR',tools:'DIA-NN, MaxQuant, MSFragger',in:'Raw files',out:'PSM / precursor tables',what:'Identify and quantify across all runs; FDR at precursor and protein level.'},
  {phase:'qc',name:'Cell & run QC',tools:'scp, QFeatures',in:'PSM / precursor tables',out:'QC-passed cells',what:'Remove failed runs, cells with low IDs or high median CV, compare with empty wells.',qc:'Cells clearly separated from negative controls.'},
  {phase:'pre',name:'Aggregate & normalise',tools:'scp',in:'QC-passed cells',out:'Protein × cell matrix',what:'Peptides to proteins; log, normalise per cell and per protein.'},
  {phase:'pre',name:'Missing values & batch',tools:'limma, ComBat, kNN',in:'Protein × cell matrix',out:'Corrected matrix',what:'Filter sparse proteins, model or impute missingness, correct run/channel effects.'},
  {phase:'core',name:'Embed & cluster',tools:'PCA, UMAP, Leiden',in:'Corrected matrix',out:'Cell clusters',what:'Cluster cells, annotate with markers or by integration with scRNA-seq.'},
  {phase:'out',name:'Biology & reporting',tools:'pseudobulk limma, community guidelines',in:'Cell clusters',out:'Results',what:'Sample-level differential abundance; report per SCP recommendations; deposit to PRIDE.'}]},
 codeIntro:'R with the Bioconductor <b>scp</b> package (QFeatures-based), following its SCoPE2 vignette.',
 code:[
  {title:'Read search output into a QFeatures object',lang:'r',code:'library(scp); library(QFeatures)\npsms <- read.delim("evidence.txt")                 # MaxQuant TMT output\nsample_annot <- read.csv("sample_annotation.csv")    # Raw.file, Channel, SampleType\nsce <- readSCP(assayData = psms, colData = sample_annot,\n               runCol = "Raw.file", batchCol = "Raw.file", channelCol = "Channel")\nsce <- zeroIsNA(sce, i = names(sce))'},
  {title:'Filter PSMs, compute SCR and median CV',lang:'r',code:'sce <- filterFeatures(sce, ~ Reverse != "+" & Potential.contaminant != "+" & PIF > 0.8)\nsce <- computeSCR(sce, i = names(sce), colvar = "SampleType",\n                  carrierPattern = "Carrier", samplePattern = "Macrophage|Monocyte")\nsce <- filterFeatures(sce, ~ !is.na(MeanSCR) & MeanSCR < 0.1)\nsce <- pep2qvalue(sce, i = names(sce), PEP = "dart_PEP", rowDataName = "qvalue")\nsce <- filterFeatures(sce, ~ qvalue < 0.01)\nsce <- aggregateFeatures(sce, i = names(sce), fcol = "modseq", name = paste0("peptides_", names(sce)), fun = colMedians)\nsce <- joinAssays(sce, i = grep("^peptides_", names(sce)), name = "peptides")\nsce <- medianCVperCell(sce, i = "peptides", groupBy = "Leading.razor.protein", nobs = 5, colDataName = "MedianCV")'},
  {title:'Normalise, aggregate to proteins, correct batch',lang:'r',code:'sce <- subsetByColData(sce, sce$MedianCV < 0.65 & sce$SampleType != "Blank")\nsce <- logTransform(sce, i = "peptides", name = "peptides_log")\nsce <- aggregateFeatures(sce, i = "peptides_log", name = "proteins",\n                         fcol = "Leading.razor.protein", fun = matrixStats::colMedians, na.rm = TRUE)\nsce <- normalizeSCP(sce, "proteins", name = "proteins_norm", method = "center.median")\nsce <- impute(sce, i = "proteins_norm", name = "proteins_imp", method = "knn", k = 3)\nmat <- assay(sce[["proteins_imp"]])\nmat <- limma::removeBatchEffect(mat, batch = sce$Raw.file, design = model.matrix(~ SampleType, colData(sce)))'},
  {title:'plexDIA with DIA-NN',lang:'bash',code:'diann --f run01.raw --f run02.raw --lib "" --predictor --fasta human.fasta --fasta-search \\\n  --fixed-mod mTRAQ,140.0949630177,nK --channels "mTRAQ,0,nK,0:0; mTRAQ,4,nK,4.0070994:4.0070994; mTRAQ,8,nK,8.0141988132:8.0141988132" \\\n  --original-mods --peak-translation --ms1-isotope-quant --report-lib-info \\\n  --qvalue 0.01 --matrices --threads 16 --out plexdia_report.tsv'}],
 sim:'carrierLab', simTitle:'Lab: the carrier-channel trade-off', simIntro:'A simplified ion-counting model of an isobaric-labelled SCP run. Change the carrier amount, cells per run, ion accumulation target and maximum injection time, and see identification probability and single-cell quantification noise move in opposite directions.',
 sims:{carrierLab}, anims:{scopeHero,missing},
 pitfalls:[
  {t:'Too large a carrier',d:'Carriers of 200× or more improve IDs but starve single-cell channels of ions, making quantification noisy and compressed.'},
  {t:'No negative controls',d:'Without empty wells you cannot show that a "cell" differs from background contamination.'},
  {t:'Imputing everything',d:'With 70% missing values, imputation can create structure; report analyses with and without imputation.'},
  {t:'Runs confounded with cell types',d:'Spread cell types and conditions across runs and label channels, or batch effects become biology.'},
  {t:'Cells as replicates for conditions',d:'As in scRNA-seq, compare conditions across donors or cultures, not cells.'},
  {t:'Ignoring cell size',d:'Larger cells have more protein; normalise and consider size as a covariate.'}],
 quiz:[
  {q:'Why do SCoPE2-style experiments add a carrier channel?',o:['To quantify the carrier','To provide more ions for peptide detection and identification','To remove batch effects','To calibrate retention time'],a:1,why:'The carrier boosts precursor signal so peptides are sampled and identified.'},
  {q:'What is the downside of a very large carrier?',o:['Longer gradients','Single-cell reporter ions become too few, increasing noise and ratio compression','Lower FDR','More cells per run'],a:1,why:'The ion trap fills with carrier ions, leaving few per cell.'},
  {q:'Missing values in SCP are mostly…',o:['Missing completely at random','Related to low abundance and run depth (not at random)','Due to the FASTA','Decoy hits'],a:1,why:'Detection depends on abundance and on run quality.'},
  {q:'What do empty-well controls establish?',o:['Mass calibration','The background signal level that real cells must exceed','The carrier ratio','FDR'],a:1,why:'They show how many identifications arise without a cell.'},
  {q:'Which acquisition gives one cell per run with DIA?',o:['SCoPE2','Label-free DIA (e.g. diaPASEF, Astral)','TMT MS3','SILAC'],a:1,why:'Label-free single-cell DIA trades throughput for accuracy.'},
  {q:'What package implements an SCP processing workflow in R?',o:['DESeq2','scp (with QFeatures)','Seurat','Bismark'],a:1,why:'scp manages PSM-to-protein processing, QC and batch handling.'}],
 resources:[
  {t:'scp (Bioconductor)',u:'https://bioconductor.org/packages/scp/',d:'SCP data processing'},
  {t:'Single-cell proteomics resources',u:'https://scp.slavovlab.net/',d:'SCoPE2, nPOP, plexDIA protocols and data'},
  {t:'DIA-NN',u:'https://github.com/vdemichev/DiaNN',d:'plexDIA and label-free DIA'},
  {t:'PayneLab organoid SCP notebooks',u:'https://nbviewer.org/github/PayneLab/organoid_scp',d:'example analysis notebooks'},
  {t:'PRIDE Archive',u:'https://www.ebi.ac.uk/pride/',d:'public SCP data sets'}]
});
})();
