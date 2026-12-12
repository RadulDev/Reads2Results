/* Module: DNA methylation */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';
const COL={A:'var(--A)',C:'var(--C)',G:'var(--G)',T:'var(--T)',U:'var(--T)'};

/* ---- hero: bisulfite conversion ---- */
function bisulfite(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const seq='ACGTTCGACCATCGGTCA'.split(''); const meth=new Set([1,5,12]);
  const draw=()=>{ const ph=Math.floor((t%10000)/2500); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Original DNA: some CpG cytosines are methylated (5mC)','Bisulfite (or enzymes in EM-seq) turns unmethylated C into U','PCR copies U as T; 5mC stays C','Align: a C at a CpG = methylated, a T = unmethylated'][ph]}</text>`;
    const row=(y,lab,fn)=>{ g+=`<text x="20" y="${y+18}" font-size="12.5" fill="var(--mute)">${lab}</text>`; seq.forEach((b,i)=>{ const o=fn(b,i); g+=`<rect x="${130+i*34}" y="${y}" width="30" height="28" rx="5" fill="${o.bg}"/><text x="${145+i*34}" y="${y+19}" text-anchor="middle" font-family="${FM}" font-size="14" font-weight="700" fill="${o.fg}">${o.t}</text>`; }); };
    row(70,'reference',(b,i)=>({t:b,bg:'var(--panel2)',fg:'var(--ink)'}));
    if(ph>=0) row(110,'sample DNA',(b,i)=>meth.has(i)?{t:'C',bg:'var(--T)',fg:'#fff'}:{t:b,bg:'var(--panel2)',fg:'var(--ink)'});
    if(ph>=1) row(150,'after treatment',(b,i)=>b==='C'&&!meth.has(i)?{t:'U',bg:'var(--G)',fg:'#fff'}:meth.has(i)?{t:'C',bg:'var(--T)',fg:'#fff'}:{t:b,bg:'var(--panel2)',fg:'var(--ink)'});
    if(ph>=2) row(190,'sequenced read',(b,i)=>b==='C'&&!meth.has(i)?{t:'T',bg:'var(--G)',fg:'#fff'}:meth.has(i)?{t:'C',bg:'var(--T)',fg:'#fff'}:{t:b,bg:'var(--panel2)',fg:'var(--ink)'});
    if(ph>=3){ g+=`<text x="130" y="260" font-size="13" fill="var(--ink)">CpG 1: C → methylated · CpG 2: C → methylated · CpG 3: C → methylated · all non-CpG Cs read as T</text><text x="130" y="284" font-size="12.5" fill="var(--mute)">Conversion rate = fraction of non-CpG C read as T (expect > 99%; checked with unmethylated lambda DNA spike-in).</text><text x="130" y="306" font-size="12.5" fill="var(--mute)">Aligners map reads to in-silico C→T and G→A converted genomes (Bismark, bwa-meth).</text>`; }
    g+=`<text x="130" y="${ph>=3?336:250}" font-size="12.5" fill="var(--mute)"><tspan fill="var(--T)">■</tspan> 5-methylcytosine   <tspan fill="var(--G)">■</tspan> converted cytosine</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- beta vs M ---- */
function betaM(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Beta value <output id="bo"></output></span><input type="range" id="bb" min="0.01" max="0.99" step="0.01" value="0.5"></label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="bm">0</b><span>M = log2(β / (1 − β))</span></div><div class="stat"><b id="bc">0 / 0</b><span>methylated / total reads at 20×</span></div></div>
   <p class="note">β (0–1) is intuitive and reported; M is better behaved for statistics because its variance does not shrink near 0 and 1 (heteroscedasticity). Sequencing data can also be modelled directly as counts (beta-binomial: DSS, methylKit).</p></div>
   <div><div class="fig" style="min-height:220px"><svg id="bp"></svg></div></div></div>`);
  const paint=()=>{ const b=+R.$('#bb',el).value; R.$('#bo',el).textContent=b.toFixed(2); const M=Math.log2(b/(1-b)); R.$('#bm',el).textContent=M.toFixed(2); R.$('#bc',el).textContent=Math.round(b*20)+' / 20';
    const svg=R.$('#bp',el), W=svg.parentNode.clientWidth||480, H=220; const X=x=>40+x*(W-60), Y=m=>H/2-m/7*(H/2-20); let p=''; for(let i=1;i<100;i++){ const x=i/100; p+=(i>1?' L':'M')+X(x)+','+Y(Math.log2(x/(1-x))); }
    let g=`<line x1="40" x2="${W-20}" y1="${H/2}" y2="${H/2}" stroke="var(--line)"/><path d="${p}" fill="none" stroke="var(--C)" stroke-width="2.5"/><circle cx="${X(b)}" cy="${Y(M)}" r="7" fill="var(--T)"/>`;
    [0,0.5,1].forEach(v=>g+=`<text x="${X(v)}" y="${H-4}" text-anchor="middle" font-size="12" fill="var(--mute)">β ${v}</text>`); [-6,0,6].forEach(m=>g+=`<text x="34" y="${Y(m)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${m}</text>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$('#bb',el).oninput=paint; const ro=new ResizeObserver(paint); ro.observe(R.$('#bp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: DMR detection ---- */
function dmrLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Coverage per CpG <output></output></span><input type="range" id="dc" min="2" max="60" value="10"></label>
   <label><span>Replicates per group <output></output></span><input type="range" id="dr" min="1" max="6" value="3"></label>
   <label><span>Methylation difference in the DMR <output></output></span><input type="range" id="dd" min="0" max="0.6" step="0.05" value="0.3"></label>
   <label><span>Smoothing window (CpGs) <output></output></span><input type="range" id="dw" min="1" max="15" value="7"></label>
   <label><span>Call threshold on smoothed |Δβ| <output></output></span><input type="range" id="dt" min="0.05" max="0.4" step="0.01" value="0.15"></label>
   <button id="dn">New samples</button>
   <p class="note">A 2 kb region with 60 CpGs; a true DMR spans CpGs 25–40 (shaded). A DMR is called where ≥ 3 consecutive CpGs exceed the threshold after smoothing — the idea behind BSmooth, DSS and dmrseq.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="dp"></svg></div><div class="stats" id="ds"></div><div class="verdict" id="dv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='dc'?'×':''); i.addEventListener('input',f); f();});
  let seed=4; const N=60, a=25, b=40;
  const paint=()=>{ const cov=+R.$('#dc',el).value, rep=+R.$('#dr',el).value, dlt=+R.$('#dd',el).value, w=+R.$('#dw',el).value, th=+R.$('#dt',el).value; const rnd=R.rng(seed*11);
    const pos=Array.from({length:N},(_,i)=>i*33+rnd()*20); const base=pos.map((_,i)=>0.75+0.1*Math.sin(i/6));
    const truth=(g,i)=>Math.max(0.02,Math.min(0.98,base[i]-(g&&i>=a&&i<=b?dlt:0)));
    const sample=(g)=>pos.map((_,i)=>{ const p=Math.max(0.01,Math.min(0.99,truth(g,i)+R.gauss(rnd)*0.05)); const n=Math.max(0,Math.round(cov*Math.exp(R.gauss(rnd)*0.3))); let m=0; for(let k=0;k<n;k++) if(rnd()<p) m++; return {m,n}; });
    const G=[0,1].map(g=>Array.from({length:rep},()=>sample(g)));
    const pooled=G.map(rs=>pos.map((_,i)=>{ let m=0,n=0; rs.forEach(r=>{m+=r[i].m;n+=r[i].n;}); return n?m/n:NaN; }));
    const smooth=arr=>arr.map((_,i)=>{ let s=0,c=0; for(let j=Math.max(0,i-Math.floor(w/2));j<=Math.min(N-1,i+Math.floor(w/2));j++) if(!isNaN(arr[j])){s+=arr[j];c++;} return c?s/c:NaN; });
    const sA=smooth(pooled[0]), sB=smooth(pooled[1]); const diff=sA.map((v,i)=>v-sB[i]); const hit=diff.map(d=>Math.abs(d)>=th);
    const regs=[]; let st=-1; hit.forEach((h,i)=>{ if(h&&st<0) st=i; if((!h||i===N-1)&&st>=0){ const e=h?i:i-1; if(e-st+1>=3) regs.push([st,e]); st=-1; } });
    const svg=R.$('#dp',el), W=svg.parentNode.clientWidth||520, H=300; const X=i=>40+pos[i]/pos[N-1]*(W-60), Y=v=>H-40-v*(H-70);
    let g=`<rect x="${X(a)}" y="20" width="${X(b)-X(a)}" height="${H-60}" fill="var(--G)" opacity=".1"/><text x="${(X(a)+X(b))/2}" y="34" text-anchor="middle" font-size="12" fill="var(--G)">true DMR</text>`;
    [0,0.5,1].forEach(v=>g+=`<line x1="40" x2="${W-20}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="34" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v}</text>`);
    [[0,'var(--C)'],[1,'var(--T)']].forEach(([gi,c])=>{ G[gi].forEach(r=>r.forEach((x,i)=>{ if(x.n) g+=`<circle cx="${X(i)+(gi?2:-2)}" cy="${Y(x.m/x.n)}" r="2.6" fill="${c}" opacity=".35"/>`; })); const s=gi?sB:sA; let p=''; s.forEach((v,i)=>{ if(!isNaN(v)) p+=(p?' L':'M')+X(i)+','+Y(v); }); g+=`<path d="${p}" fill="none" stroke="${c}" stroke-width="2.5"/>`; });
    regs.forEach(([s,e])=>{ const ok=!(e<a||s>b); g+=`<rect x="${X(s)}" y="${H-30}" width="${Math.max(3,X(e)-X(s))}" height="10" rx="3" fill="${ok?'var(--A)':'var(--T)'}"/>`; });
    g+=`<text x="40" y="${H-6}" font-size="12" fill="var(--mute)">called DMRs (green = overlaps truth, red = false) · <tspan fill="var(--C)">control</tspan> vs <tspan fill="var(--T)">case</tspan> per-CpG β with smoothed lines</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const tp=regs.filter(([s,e])=>!(e<a||s>b)).length, fp=regs.length-tp;
    R.$('#ds',el).innerHTML=`<div class="stat"><b>${regs.length}</b><span>DMRs called</span></div><div class="stat"><b>${tp?'yes':'no'}</b><span>true DMR found</span></div><div class="stat"><b>${fp}</b><span>false DMRs</span></div>`;
    let v=''; if(rep===1) v+='<b>No replicates:</b> biological variation between individuals cannot be estimated, so any difference looks real. Methylation varies between people; use ≥ 3 per group. ';
    if(cov<6) v+='Low coverage per CpG: each β is 0, ½ or 1 from a couple of reads. Smoothing across neighbouring CpGs, as BSmooth does, rescues low-coverage WGBS. ';
    if(w===1) v+='Without smoothing, single noisy CpGs trigger calls; DMRs are regional by nature. ';
    if(!v) v='Region-level testing borrows strength across correlated neighbouring CpGs. Formal tools (DSS, dmrseq) add replicate-aware statistics and FDR across regions.';
    R.$('#dv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#dn',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#dp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'methyl', title:'DNA methylation (WGBS, EM-seq, arrays)', short:'DNA methylation', track:'Epigenomics & chromatin', color:'var(--G)', level:'Intermediate', time:'≈ 4 hours', hero:'bisulfite',
 tagline:'Read 5-methylcytosine across the genome: bisulfite and enzymatic conversion, RRBS and arrays, alignment with Bismark, conversion QC, β and M values, DMRs, and direct detection with long reads.',
 overview:`<p>Cytosine methylation at CpG dinucleotides is the most studied epigenetic mark: it silences transposons and imprinted genes, marks cell identity, changes with age (epigenetic clocks) and in cancer, and leaves stable signals in cell-free DNA. About 70–80% of the ~28 million CpGs in the human genome are methylated, but CpG islands at promoters are mostly unmethylated.</p>
 <p>Short-read methods convert unmethylated C to T so methylation becomes a sequence difference; long reads read 5mC directly. Arrays (Illumina EPIC v2, ~935k CpGs) remain common for large cohorts and clinical classifiers (e.g. brain tumour methylation classification).</p>`,
 objectives:['Compare WGBS, EM-seq, RRBS, targeted panels, arrays and nanopore/HiFi methylation','Explain bisulfite and enzymatic conversion and how aligners handle them','Assess conversion efficiency, M-bias and coverage','Extract per-CpG methylation and use β and M values correctly','Call differentially methylated loci and regions','Process EPIC arrays and know the confounders: cell composition, age, sex'],
 concepts:[
  {title:'Methods',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Coverage</th><th>Notes</th></tr></thead><tbody>
  <tr><td>WGBS</td><td>~all CpGs; 30× for full power</td><td>Gold standard; bisulfite degrades DNA, GC bias</td></tr>
  <tr><td>EM-seq</td><td>~all CpGs</td><td>Enzymatic conversion (TET2 + APOBEC): less damage, more uniform, lower input; analysed like WGBS</td></tr>
  <tr><td>RRBS</td><td>~2–4 M CpGs (CpG-rich, MspI sites)</td><td>Cheap; reads start at restriction sites — no duplicate removal</td></tr>
  <tr><td>Targeted bisulfite / capture</td><td>Chosen regions</td><td>Clinical panels, cfDNA</td></tr>
  <tr><td>EPIC v2 array</td><td>~935k CpGs</td><td>Cheap, robust, cohort studies, clocks, classifiers</td></tr>
  <tr><td>Nanopore / HiFi</td><td>All CpGs on native DNA</td><td>No conversion, phased haplotype methylation, 5hmC (ONT)</td></tr></tbody></table></div>
  <p>Bisulfite cannot distinguish 5mC from 5hmC (both read as C); oxidative bisulfite or TAPS variants separate them.</p>`},
  {title:'Alignment and extraction',html:`<p>Converted reads no longer match the reference at unmethylated Cs. <b>Bismark</b> aligns each read to C→T and G→A converted versions of the genome (four combinations for directional/non-directional libraries) with Bowtie2/HISAT2; <b>bwa-meth</b> does the same with BWA-MEM and is faster. Then:</p>
  <ul><li><b>Deduplicate</b> (WGBS/EM-seq yes; RRBS no).</li><li><b>M-bias</b>: methylation by read position; end-repair artefacts inflate or deflate the first and last few bases — trim them (<code>--ignore</code>, MethylDackel <code>mbias</code>).</li><li><b>Extract</b> per-CpG methylated/unmethylated counts (bismark_methylation_extractor, MethylDackel); merge strands for CpGs.</li><li><b>Conversion rate</b> from non-CpG cytosines or an unmethylated lambda spike-in: expect ≥ 99%. Mammalian CHH methylation is near zero outside brain and stem cells, so high CHH methylation signals incomplete conversion.</li></ul>`},
  {title:'β values, M values and coverage',anim:'betaM',caption:'β is the fraction methylated; M is its logit — better behaved for statistics at the extremes.',html:`<p>For sequencing, β = methylated reads / total reads at a CpG — its precision depends on coverage (at 10×, the 95% interval for β = 0.5 is roughly ±0.3). Filter CpGs with fewer than ~5–10 reads, or model counts with beta-binomial methods (DSS, methylKit, MethylSig), or smooth across neighbours.</p>
  <p>Remove CpGs overlapping common SNPs (a C/T SNP looks like unmethylated C) — or call SNPs from bisulfite data (Bis-SNP, MethylDackel). For arrays, also remove cross-reactive probes.</p>`},
  {title:'Differential methylation',html:`<ul><li><b>DMLs</b> (single CpGs) are noisy; neighbouring CpGs are correlated over hundreds of bp, so <b>DMRs</b> (regions) are the natural unit.</li>
  <li>Tools: <b>DSS</b> (beta-binomial with smoothing, general designs), <b>dmrseq</b> (region-level permutation FDR), <b>methylKit</b> (logistic regression, tiles), <b>BSmooth</b> (bsseq), <b>metilene</b> (fast segmentation).</li>
  <li>Report effect size (Δβ, commonly ≥ 0.1) and FDR; annotate to promoters, CpG islands/shores, enhancers.</li>
  <li><b>Confounders</b>: cell-type composition (blood methylation differs by leukocyte type — estimate with EpiDISH/Houseman), age, sex, smoking, genotype (meQTLs), batch/array position.</li></ul>`},
  {title:'Arrays and epigenetic clocks',html:`<p>Process EPIC arrays with <b>minfi</b> or <b>SeSAMe</b>: detection p-values, background and dye-bias correction (noob), normalisation (functional normalisation, BMIQ for type I/II probe differences), filtering (failed, cross-reactive, SNP-affected, sex-chromosome probes as appropriate), then limma on M-values with cell-composition covariates.</p>
  <p><b>Clocks</b> (Horvath, GrimAge, DunedinPACE) predict age or ageing rate from weighted CpGs; methylation <b>classifiers</b> diagnose tumour types (e.g. CNS tumours); cfDNA methylation underlies tissue-of-origin and early-detection tests (see the ctDNA module).</p>`}
 ],
 workflow:{title:'WGBS / EM-seq from reads to DMRs',steps:[
  {phase:'wet',name:'Conversion & library',tools:'EM-seq, bisulfite kits',in:'Genomic DNA + lambda spike',out:'Converted library',what:'Spike unmethylated lambda (and methylated pUC19) controls; convert and build libraries.'},
  {phase:'raw',name:'Sequence',tools:'NovaSeq 2×150',in:'Converted library',out:'FASTQ',what:'~30× per strand-combined CpG for WGBS; lower base diversity — spike PhiX on older instruments.'},
  {phase:'pre',name:'Trim',tools:'Trim Galore, fastp',in:'FASTQ',out:'Trimmed FASTQ',what:'Adapter and quality trimming; RRBS-specific end trimming (--rrbs).'},
  {phase:'pre',name:'Align',tools:'Bismark, bwa-meth',in:'Trimmed FASTQ',out:'BAM',what:'Align to converted genome indexes.',cmd:'bismark_genome_preparation --parallel 8 genome/\nbismark --genome genome/ -1 S1_R1.trim.fq.gz -2 S1_R2.trim.fq.gz --parallel 4 -o bismark/'},
  {phase:'pre',name:'Deduplicate',tools:'deduplicate_bismark, Picard',in:'BAM',out:'Dedup BAM',what:'Remove PCR duplicates (not for RRBS).'},
  {phase:'qc',name:'Conversion & M-bias',tools:'Bismark reports, MethylDackel mbias',in:'Dedup BAM',out:'QC metrics',what:'Lambda conversion ≥ 99%, CHH methylation, M-bias trimming, coverage.',qc:'Conversion ≥ 99%; flat M-bias after trimming.'},
  {phase:'core',name:'Extract methylation',tools:'MethylDackel, bismark_methylation_extractor',in:'Dedup BAM',out:'CpG bedGraph / coverage',what:'Per-CpG methylated and unmethylated counts, strands merged.',cmd:'MethylDackel extract --mergeContext --minDepth 5 \\\n  --nOT 2,2,2,2 --nOB 2,2,2,2 genome.fa S1.dedup.bam -o S1'},
  {phase:'qc',name:'Filter CpGs',tools:'bsseq, methylKit',in:'CpG bedGraph / coverage',out:'Filtered matrix',what:'Coverage thresholds, remove SNP-overlapping CpGs and blacklist.'},
  {phase:'core',name:'DMLs & DMRs',tools:'DSS, dmrseq, methylKit',in:'Filtered matrix',out:'DMRs',what:'Smoothed, replicate-aware tests with covariates; FDR on regions.'},
  {phase:'down',name:'Annotate & integrate',tools:'annotatr, ChIPseeker, RNA-seq',in:'DMRs',out:'Annotated DMRs',what:'Promoters, CpG islands/shores, enhancers; relate to expression changes.'},
  {phase:'out',name:'Visualise & report',tools:'IGV, methylation heatmaps',in:'Annotated DMRs',out:'Figures, report',what:'Region plots with per-sample β, effect sizes and FDR.'}]},
 codeIntro:'<a href="https://nf-co.re/methylseq" target="_blank" rel="noopener">nf-core/methylseq</a> wraps Bismark or bwa-meth with all QC; downstream in R with bsseq/DSS or minfi for arrays.',
 code:[
  {title:'Run the whole preprocessing with nf-core',lang:'bash',code:'nextflow run nf-core/methylseq -r 2.7.1 -profile docker \\\n  --input samplesheet.csv --genome GRCh38 --em_seq --outdir results\n# --aligner bwameth for speed; --rrbs for RRBS libraries'},
  {title:'DMRs with DSS (R)',lang:'r',code:'library(bsseq); library(DSS)\n# each file: chr, pos, N (total), X (methylated)\ndat <- lapply(files, read.table, header = TRUE)\nbs <- makeBSseqData(dat, sampleNames = names(files))\nbs <- bs[rowSums(getCoverage(bs) >= 5) == ncol(bs), ]      # covered in all samples\n\ndml <- DMLtest(bs, group1 = c("ctrl1","ctrl2","ctrl3"), group2 = c("case1","case2","case3"),\n               smoothing = TRUE)\ndmrs <- callDMR(dml, delta = 0.1, p.threshold = 1e-4, minlen = 50, minCG = 3)\nhead(dmrs)\nshowOneDMR(dmrs[1, ], bs)'},
  {title:'EPIC v2 arrays with SeSAMe and limma',lang:'r',code:'library(sesame); library(limma)\nbetas <- openSesame("idats/", prep = "QCDPB")       # QC, dye bias, detection p, noob\nbetas <- betas[rowMeans(is.na(betas)) < 0.1, ]\nM <- log2(betas / (1 - betas))\n# estimate blood cell composition and include it\ndesign <- model.matrix(~ group + age + sex + CD8T + Mono + Neu, meta)\nfit <- eBayes(lmFit(M, design))\ntopTable(fit, coef = "groupcase", number = 20)'},
  {title:'Methylation from nanopore reads',lang:'bash',code:'dorado basecaller sup,5mCG_5hmCG pod5/ > calls.bam\nsamtools fastq -T MM,ML calls.bam | minimap2 -ax lr:hq -y GRCh38.fa - | samtools sort -o aln.bam\nmodkit pileup aln.bam meth.bed --ref GRCh38.fa --cpg --combine-strands -t 16'}],
 sim:'dmrLab', simTitle:'Lab: find a differentially methylated region', simIntro:'Two groups, a 2 kb region and a true DMR in the middle. Vary coverage, replicates, the size of the difference, the smoothing window and the calling threshold.',
 sims:{dmrLab}, anims:{bisulfite,betaM},
 pitfalls:[
  {t:'Incomplete conversion',d:'Unconverted Cs look methylated. Check lambda conversion and CHH methylation in every sample.'},
  {t:'C/T SNPs',d:'A genetic C→T looks like loss of methylation. Remove CpGs at common SNPs or call genotypes.'},
  {t:'Cell-type composition',d:'Tissue and blood methylation largely reflect cell mixtures. Estimate and adjust, or sort cells.'},
  {t:'Deduplicating RRBS',d:'RRBS reads start at MspI sites by design; deduplication removes real data.'},
  {t:'Single-CpG significance at low coverage',d:'β from 3 reads is meaningless; filter, smooth or use count models.'},
  {t:'5hmC confusion',d:'Bisulfite reads 5hmC as methylated; in brain, a large fraction of "5mC" may be 5hmC.'}],
 practice:{intro:'Methylation data is highly reproducible and highly confounded — by cell composition, by age, by sex, and by the conversion chemistry itself.',dos:['<b>Always adjust for cell-type composition</b> in blood or any heterogeneous tissue (Houseman/EpiDISH reference-based, or reference-free). Most EWAS hits are composition until proven otherwise.','<b>Include age, sex, smoking and batch</b> in the model; methylation tracks all of them strongly.','<b>Check bisulfite conversion efficiency</b> with spike-in controls or non-CpG methylation (should be very low in most mammalian tissues).','<b>Use M-values for statistical testing and beta values for reporting</b> — beta values are heteroscedastic at the extremes.','<b>Consider EM-seq over bisulfite</b> for new work: less degradation, more even coverage, better representation of GC extremes.','<b>Filter array probes</b> that are cross-reactive, overlap SNPs, or are on sex chromosomes when combining sexes (use maintained lists for EPIC/EPICv2).','<b>Report coverage per CpG for sequencing-based methods</b> and set a minimum (often ≥10×) — beta values from 3 reads are nearly meaningless.','<b>Use a regional method (DMRs) as well as single CpGs</b>; biological effects are usually regional and regional tests are better powered.','<b>Report the array version and normalisation</b> (noob, funnorm, BMIQ) — EPIC and EPICv2 are not directly comparable.'],donts:['<b>Don\'t report an EWAS hit without cell-composition adjustment</b> and a statement of what was adjusted for.','<b>Don\'t treat a 2% beta difference as biologically meaningful</b> without a mechanism or replication, even at a tiny p-value.','<b>Don\'t compare methylation across tissues</b> and interpret differences as regulation; tissue identity dominates.','<b>Don\'t ignore SNPs under probes or at the CpG itself</b> — a genetic polymorphism reads as a methylation difference.','<b>Don\'t apply an epigenetic clock outside the tissue and age range it was trained on</b>, and don\'t interpret \'age acceleration\' causally.','<b>Don\'t use bisulfite sequencing to distinguish 5mC from 5hmC</b> — they are indistinguishable; oxBS or TAB-seq is required.','<b>Don\'t forget that bisulfite reduces sequence complexity</b>; alignment needs a bisulfite-aware aligner and mappability is lower.','<b>Don\'t average beta values across a region with mixed directionality</b>; it cancels the signal.'],recovery:[{s:'Non-CpG methylation is high',c:'Incomplete bisulfite conversion.',f:'Check conversion controls; re-convert. Uncorrected, it inflates methylation estimates everywhere.'},{s:'EWAS hits are all in immune-related genes',c:'Cell composition differences between groups.',f:'Estimate and adjust for cell proportions; re-run. Expect most hits to disappear — that is the correct outcome.'},{s:'Bimodal beta values at a probe with intermediate group means',c:'A SNP under the probe creating a genotype-driven signal.',f:'Cross-reference probe SNP annotations and remove, or genotype and model it.'},{s:'Array data clusters by slide or by position on the chip',c:'Technical batch.',f:'Use control-probe-based normalisation and include slide/position as random effects; randomise sample layout in future runs.'},{s:'Coverage very uneven in WGBS with CpG islands poorly covered',c:'Bisulfite degradation and GC bias during PCR.',f:'Use EM-seq or a PCR-free protocol; report coverage distribution rather than the mean.'},{s:'Differentially methylated regions do not replicate',c:'Small effect sizes with cell-composition or batch residual confounding.',f:'Replicate in an independent cohort with the same adjustment set; report effect sizes, not only p-values.'}],rules:'<b>Assume cell composition explains it until you have shown otherwise.</b> In blood, that one adjustment changes more conclusions than any other analytical choice.'},
 quiz:[
  {q:'After bisulfite conversion and PCR, an unmethylated C reads as…',o:['C','T','G','A'],a:1,why:'C → U → T; methylated C stays C.'},
  {q:'How is bisulfite conversion efficiency usually checked?',o:['FRiP','Methylation of a spiked-in unmethylated lambda genome or non-CpG cytosines','Duplicate rate','Insert size'],a:1,why:'Any C left in unmethylated lambda DNA means incomplete conversion.'},
  {q:'Why use M values for statistical tests?',o:['They are easier to read','Their variance is stable across the range, unlike β near 0 and 1','Arrays require them','They remove batch effects'],a:1,why:'β is heteroscedastic; the logit transform fixes it.'},
  {q:'Why should you not deduplicate RRBS data?',o:['It is too slow','Reads start at MspI sites by design, so identical starts are expected','RRBS has no PCR','Bismark forbids it'],a:1,why:'Position-based duplicate marking would discard most genuine reads.'},
  {q:'A blood EWAS finds thousands of DMPs between patients and controls. What confounder should you check first?',o:['Read length','Leukocyte composition differences','Conversion rate','Array scanner'],a:1,why:'Disease often shifts blood cell proportions, which dominate methylation profiles.'},
  {q:'What advantage do nanopore reads offer for methylation?',o:['Higher accuracy than bisulfite always','Methylation read directly on native, long, haplotype-phased molecules','No need for alignment','Only RRBS regions'],a:1,why:'No conversion; long reads phase methylation to alleles.'}],
 resources:[
  {t:'nf-core/methylseq',u:'https://nf-co.re/methylseq',d:'Bismark / bwa-meth pipeline'},
  {t:'Bismark user guide',u:'https://felixkrueger.github.io/Bismark/',d:'alignment and extraction'},
  {t:'DSS vignette',u:'https://bioconductor.org/packages/DSS/',d:'DML/DMR testing'},
  {t:'SeSAMe',u:'https://bioconductor.org/packages/sesame/',d:'Infinium array processing'},
  {t:'minfi',u:'https://bioconductor.org/packages/minfi/',d:'array analysis'},
  {t:'modkit',u:'https://github.com/nanoporetech/modkit',d:'nanopore modified-base tables'}]
});
})();
