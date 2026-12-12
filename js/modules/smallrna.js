/* Module: Small RNA, lncRNA & isoforms */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: miRNA biogenesis and targeting ---- */
function mirna(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%10000)/2500); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['pri-miRNA hairpin is transcribed','Drosha and Dicer cut it to a ~22 nt duplex','One strand loads into Argonaute (RISC)','The seed (nt 2–8) pairs with a 3′UTR → repression'][ph]}</text>`;
    const hp=(x,y,s,cut)=>{ let p=`<path d="M${x},${y} h${120*s} q${30*s},0 ${30*s},${-22*s} q0,${-22*s} ${-30*s},${-22*s} h${-120*s}" fill="none" stroke="var(--C)" stroke-width="5"/>`; if(cut) p+=`<path d="M${x+20},${y+12} v-60" stroke="var(--T)" stroke-dasharray="4 3"/><path d="M${x+130*s},${y+12} v-60" stroke="var(--T)" stroke-dasharray="4 3"/>`; return p; };
    if(ph===0){ g+=`<path d="M40,170 H250" stroke="var(--C)" stroke-width="5"/>`+hp(250,170,1.2,false)+`<path d="M250,126 H40" stroke="var(--C)" stroke-width="5"/><text x="60" y="210" font-size="13" fill="var(--mute)">RNA polymerase II transcript, capped and polyadenylated</text>`; }
    if(ph===1){ g+=hp(120,170,1.4,true)+`<text x="120" y="210" font-size="13" fill="var(--mute)">Drosha (nucleus) → pre-miRNA ~70 nt → Dicer (cytoplasm)</text><rect x="470" y="130" width="200" height="8" rx="4" fill="var(--C)"/><rect x="474" y="146" width="200" height="8" rx="4" fill="var(--G)"/><text x="470" y="180" font-size="13" fill="var(--mute)">~22 bp duplex, 2-nt 3′ overhangs</text>`; }
    if(ph>=2){ g+=`<ellipse cx="200" cy="160" rx="110" ry="58" fill="color-mix(in srgb,var(--A) 20%,var(--bg))" stroke="var(--A)" stroke-width="2"/><text x="200" y="110" text-anchor="middle" font-size="13" fill="var(--A)" font-weight="700">AGO2 (RISC)</text>`;
      const mi='UAGCUUAUCAGACUGAUGUUGA'; [...mi].forEach((b,i)=>g+=`<text x="${112+i*8.5}" y="166" font-family="${FM}" font-size="12" fill="${i>=1&&i<=7?'var(--T)':'var(--ink)'}" font-weight="${i>=1&&i<=7?700:400}">${b}</text>`);
      g+=`<text x="200" y="190" text-anchor="middle" font-size="12" fill="var(--mute)">miR-21-5p · seed in red</text>`; }
    if(ph===3){ g+=`<path d="M360,250 H770" stroke="var(--ink)" stroke-width="3"/><rect x="380" y="240" width="140" height="20" rx="4" fill="var(--panel2)"/><text x="450" y="255" text-anchor="middle" font-size="12" fill="var(--ink)">coding sequence</text><text x="700" y="275" font-size="12" fill="var(--mute)">AAAAA</text><rect x="600" y="238" width="60" height="24" rx="5" fill="var(--T)" opacity=".7"/><text x="630" y="230" text-anchor="middle" font-size="12" fill="var(--T)">seed match</text><text x="360" y="305" font-size="13" fill="var(--mute)">target mRNA is destabilised and translated less — one miRNA tunes hundreds of genes</text><path d="M300,170 C450,170 560,200 620,236" stroke="var(--A)" stroke-width="2" fill="none" stroke-dasharray="5 4"/>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- small RNA read structure ---- */
function srlen(el){
  const svg=stage(el,'0 0 800 300',260);
  const L=[[16,2],[18,4],[19,6],[20,12],[21,34],[22,100],[23,60],[24,22],[25,8],[26,6],[27,5],[28,8],[29,11],[30,14],[31,10],[32,6],[33,4]];
  let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">A 75 bp read of a 22 nt miRNA is mostly adapter</text>`;
  g+=`<rect x="40" y="48" width="${22*9}" height="22" rx="4" fill="var(--A)"/><text x="${40+11*9}" y="64" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">insert 22 nt</text><rect x="${40+22*9}" y="48" width="${53*9*0.8}" height="22" rx="4" fill="var(--G)" opacity=".8"/><text x="${40+22*9+53*9*0.4}" y="64" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">3′ adapter (e.g. TGGAATTCTCGGGTGCCAAGG)</text>`;
  g+=`<text x="40" y="98" font-size="12.5" fill="var(--mute)">After adapter trimming: insert-length distribution of a good library</text>`;
  L.forEach(([l,v])=>{ const x=40+(l-15)*40; g+=`<rect x="${x}" y="${250-v*1.3}" width="30" height="${v*1.3}" rx="3" fill="${l>=20&&l<=24?'var(--A)':l>=28?'var(--C)':'var(--mute)'}"/><text x="${x+15}" y="268" text-anchor="middle" font-size="11.5" fill="var(--mute)">${l}</text>`; });
  g+=`<text x="300" y="130" font-size="12.5" fill="var(--A)">miRNAs: 21–23 nt peak</text><text x="560" y="180" font-size="12.5" fill="var(--C)">piRNAs ~26–31 nt (germline)</text><text x="40" y="290" font-size="12" fill="var(--mute)">Fragments of rRNA and tRNA, and degraded mRNA, spread across lengths — a broad smear means degraded input.</text>`;
  svg.innerHTML=g;
}

/* ---- PSI concept ---- */
function psi(el){
  const svg=stage(el,'0 0 800 280',250); let inc=true;
  const draw=()=>{ let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">Percent spliced in (PSI) of a cassette exon</text>`;
    g+=`<line x1="40" x2="760" y1="120" y2="120" stroke="var(--mute)" stroke-width="2"/>`; [[60,200,'var(--C)','exon 1'],[340,440,'var(--G)','cassette'],[600,740,'var(--C)','exon 3']].forEach(([a,b,c,l])=>g+=`<rect x="${a}" y="106" width="${b-a}" height="28" rx="5" fill="${c}"/><text x="${(a+b)/2}" y="125" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${l}</text>`);
    g+=`<path d="M200,104 Q270,40 340,104" fill="none" stroke="var(--A)" stroke-width="4"/><path d="M440,104 Q520,40 600,104" fill="none" stroke="var(--A)" stroke-width="4"/><text x="270" y="58" text-anchor="middle" font-size="12.5" fill="var(--A)">inclusion junction 1</text><text x="520" y="58" text-anchor="middle" font-size="12.5" fill="var(--A)">inclusion junction 2</text>`;
    g+=`<path d="M200,136 Q400,230 600,136" fill="none" stroke="var(--T)" stroke-width="4"/><text x="400" y="214" text-anchor="middle" font-size="12.5" fill="var(--T)">skipping junction</text>`;
    g+=`<text x="40" y="258" font-size="13" fill="var(--ink)">PSI = (I / 2) / (I / 2 + S)   — inclusion reads are split over two junctions, so they are halved (rMATS also corrects for effective length).</text>`;
    svg.innerHTML=g; }; draw();
}

/* ---- lab: differential splicing ---- */
function psiLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>True PSI, control <output></output></span><input type="range" id="pa" min="0.05" max="0.95" step="0.05" value="0.7"></label>
   <label><span>True PSI, treated <output></output></span><input type="range" id="pb" min="0.05" max="0.95" step="0.05" value="0.45"></label>
   <label><span>Junction reads per sample <output></output></span><input type="range" id="pn" min="4" max="300" value="30"></label>
   <label><span>Replicates per group <output></output></span><input type="range" id="pr" min="2" max="8" value="3"></label>
   <label><span>Biological variability between replicates <output></output></span><input type="range" id="pv" min="0" max="0.2" step="0.01" value="0.06"></label>
   <button id="pnew">New replicates</button></div>
   <div><div class="fig" style="min-height:260px"><svg id="pp"></svg></div><div class="stats" id="ps"></div><div class="verdict" id="pvv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=2;
  const paint=()=>{ const pa=+R.$('#pa',el).value, pb=+R.$('#pb',el).value, n=+R.$('#pn',el).value, r=+R.$('#pr',el).value, sd=+R.$('#pv',el).value; const rnd=R.rng(seed*7);
    const samp=p0=>{ const p=Math.min(0.99,Math.max(0.01,p0+R.gauss(rnd)*sd)); const pinc=p/(p+ (1-p)*2)*2/2; /* fraction of junction reads that are inclusion reads */ const fi=2*p/(2*p+(1-p)); let I=0; for(let k=0;k<n;k++) if(rnd()<fi) I++; const S=n-I; const est=(I/2)/(I/2+S||1); const se=Math.sqrt(Math.max(est*(1-est),0.01)/Math.max(1,I/2+S)); return {est,lo:Math.max(0,est-1.96*se),hi:Math.min(1,est+1.96*se)}; };
    const A=Array.from({length:r},()=>samp(pa)), B=Array.from({length:r},()=>samp(pb));
    const lg=x=>Math.log((x+0.01)/(1.01-x)); const la=A.map(a=>lg(a.est)), lb=B.map(b=>lg(b.est)); const m=a=>a.reduce((x,y)=>x+y,0)/a.length, v=a=>{const mm=m(a);return a.reduce((s,x)=>s+(x-mm)**2,0)/(a.length-1);};
    const t=(m(lb)-m(la))/Math.sqrt((v(la)+v(lb))/r+1e-9); const pval=R.tPval?R.tPval(Math.abs(t),2*r-2):NaN; const dpsi=m(B.map(b=>b.est))-m(A.map(a=>a.est));
    const svg=R.$('#pp',el), W=svg.parentNode.clientWidth||500, H=260; const Y=p=>H-30-p*(H-50);
    let g=`<text x="40" y="14" font-size="12.5" fill="var(--mute)">PSI per replicate with 95% interval from junction-read counts</text>`;
    [0,0.25,0.5,0.75,1].forEach(p=>g+=`<line x1="40" x2="${W-10}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--line)"/><text x="34" y="${Y(p)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${p}</text>`);
    [[A,'control',pa,'var(--C)'],[B,'treated',pb,'var(--T)']].forEach(([arr,lab,tru,c],gi)=>{ const x0=40+(W-50)*(gi?0.62:0.12), span=(W-50)*0.26;
      g+=`<line x1="${x0-10}" x2="${x0+span+10}" y1="${Y(tru)}" y2="${Y(tru)}" stroke="${c}" stroke-dasharray="5 4"/><text x="${x0+span/2}" y="${H-10}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${lab}</text>`;
      arr.forEach((a,i)=>{ const x=x0+(i+0.5)*span/arr.length; g+=`<line x1="${x}" x2="${x}" y1="${Y(a.lo)}" y2="${Y(a.hi)}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${Y(a.est)}" r="6" fill="${c}"/>`; }); });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ps',el).innerHTML=`<div class="stat"><b>${dpsi>=0?'+':''}${dpsi.toFixed(2)}</b><span>estimated ΔPSI (true ${(pb-pa).toFixed(2)})</span></div><div class="stat"><b>${isNaN(pval)?'—':pval<0.001?'< 0.001':pval.toFixed(3)}</b><span>p (t-test on logit PSI)</span></div>`;
    R.$('#pvv',el).innerHTML=n<20?'<b>Too few junction reads:</b> PSI from 10 reads has an interval of ±0.3 — most genes in a 30 M read library have this few junction reads, which is why splicing studies need depth (50–100 M) or long reads.':sd>0.12?'Biological variability between replicates now dominates: more replicates help more than more depth.':(!isNaN(pval)&&pval>0.05)?'<b>Not significant</b> with this many replicates and reads, even though the estimate is in the right direction. Add replicates or depth.':Math.abs(dpsi)<0.1?'A |ΔPSI| below ~0.1 is usually treated as biologically minor even when significant; tools report both ΔPSI and FDR.':'Clear differential splicing. rMATS, SUPPA2 and leafcutter formalise this with replicate-aware models and FDR.'; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#pnew',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#pp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'smallrna', title:'Small RNA, lncRNA & isoforms', short:'Small RNA & isoforms', track:'Transcriptomics', color:'var(--C)', level:'Intermediate', time:'≈ 4 hours', hero:'mirna',
 tagline:'Beyond gene counts: microRNA and other small RNA sequencing, long non-coding RNAs, alternative splicing with PSI, and full-length isoforms from long reads.',
 overview:`<p>Gene-level RNA-seq hides several layers of regulation. <b>Small RNAs</b> — microRNAs (~22 nt), piRNAs, tRNA fragments, snoRNAs — need their own library type and analysis. <b>Long non-coding RNAs</b> are mostly lower-expressed and tissue-specific, often missed by default annotations. And most human multi-exon genes produce several <b>isoforms</b>; switching between them changes protein domains, localisation and stability without changing the gene's total expression.</p>
 <p>This module extends the bulk RNA-seq module: the DESeq2 statistics carry over; library preparation, mapping, quantification and interpretation change.</p>`,
 objectives:['Prepare and process small RNA-seq: adapters, length selection, UMIs','Quantify miRNAs (miRBase/MirGeneDB), detect isomiRs and novel miRNAs','Identify and annotate lncRNAs and assess coding potential','Quantify alternative splicing with PSI and test differential splicing','Use long reads to discover and quantify full-length isoforms','Link miRNA changes to targets cautiously'],
 concepts:[
  {title:'Small RNA biology and libraries',anim:'srlen',caption:'Small RNA inserts are shorter than any read, so every read contains adapter; the trimmed length distribution is the key QC.',html:`<ul><li>Libraries ligate adapters directly to small RNAs (size-selected ~18–40 nt, or ~145–160 bp after adapters). Ligation bias is strong — some miRNAs are captured far more efficiently — so compare <i>between samples</i> rather than miRNA versus miRNA within a sample. Randomised-end adapters (e.g. NEXTflex) and UMI kits (QIAseq miRNA) reduce bias and PCR duplicates.</li>
  <li>Input: total RNA keeping the small fraction (not column kits that discard &lt; 200 nt); serum/plasma/EVs have very little RNA and high contamination risk.</li>
  <li>QC: adapter-dimer fraction, length distribution, fraction mapping to miRNA vs rRNA/tRNA/mRNA fragments (miRTrace also flags cross-species contamination).</li></ul>`},
  {title:'Quantifying miRNAs',html:`<ol><li>Trim the 3′ adapter (cutadapt) and UMIs; discard reads &lt; 17–18 nt.</li><li>Map to mature and hairpin sequences (miRBase or the curated <b>MirGeneDB</b>) and to the genome, allowing short reads and few mismatches (Bowtie1 with <code>-v 1</code>, or specialised tools: miRDeep2, sRNAbench, miRge3).</li><li>Count per mature miRNA; <b>isomiRs</b> (variants with shifted ends or non-templated 3′ additions) can be collapsed or analysed separately.</li><li>Differential expression with DESeq2/edgeR exactly as for mRNA — a few highly abundant miRNAs can dominate libraries, so robust normalisation (median-of-ratios, TMM) matters.</li><li>Novel miRNA prediction (miRDeep2) needs the precursor structure and Drosha/Dicer cleavage signature, not just short reads.</li></ol>`},
  {title:'From miRNAs to targets',html:`<p>Targets are predicted from seed complementarity in 3′UTRs (TargetScan, miRDB) and supported by experiments (miRTarBase; CLIP methods such as AGO-CLIP). Prediction lists are long and noisy:</p>
  <ul><li>Prefer conserved sites and miRNAs that are actually abundant (top ~100 miRNAs account for most of the RISC).</li><li>Test enrichment of predicted targets among genes changing in matched mRNA data, expecting anticorrelation.</li><li>Functional enrichment of predicted targets alone is biased toward genes with long 3′UTRs — use proper backgrounds or tools that correct for it.</li></ul>`},
  {title:'Long non-coding RNAs',html:`<ul><li>Use comprehensive annotations (GENCODE includes ~20,000 lncRNA genes) and stranded, rRNA-depleted libraries; many lncRNAs are not polyadenylated or are nuclear.</li>
  <li>Novel transcripts: assemble with StringTie, compare with gffcompare (class codes such as "u" intergenic, "x" antisense), then filter by length (&gt; 200 nt), expression and coding potential (CPC2, CPAT; ribosome profiling to rule out small ORFs).</li>
  <li>Quantification and DE as for mRNA; expression is often low and cell-type specific, so expect less power.</li>
  <li>Function needs perturbation (CRISPRi/ASO), not co-expression alone.</li></ul>`},
  {title:'Alternative splicing',anim:'psi',caption:'PSI is estimated from reads that span the junctions supporting inclusion and skipping.',html:`<p>Event types: cassette exons (skipped exon), alternative 5′/3′ splice sites, mutually exclusive exons, retained introns, alternative first/last exons.</p>
  <ul><li><b>Event-based</b>: <b>rMATS</b> (replicate-aware, from BAMs), <b>leafcutter</b> (annotation-free intron clusters), <b>MAJIQ</b> (local splicing variations), <b>SUPPA2</b> (from transcript TPMs, fast).</li><li><b>Isoform-based</b>: DTU with DRIMSeq/DEXSeq on Salmon transcript counts, or IsoformSwitchAnalyzeR, which also predicts consequences (lost domains, NMD).</li><li>Report ΔPSI with FDR; |ΔPSI| ≥ 0.1 is a common minimum. Validate with RT-PCR across the exon.</li></ul>`},
  {title:'Full-length isoforms from long reads',html:`<p>Short reads infer isoforms from fragments; long reads (PacBio Kinnex/Iso-Seq, ONT cDNA or direct RNA) read them whole.</p>
  <ul><li>Process: primer and poly-A removal (lima, pychopper), alignment with minimap2 <code>-ax splice</code>, isoform collapse and quantification (IsoQuant, bambu, FLAIR, Iso-Seq <code>collapse</code> + pigeon).</li><li>Classify against the reference with <b>SQANTI3</b>: full-splice match, novel-in-catalogue (new combination of known junctions), novel-not-in-catalogue (new junctions); filter artefacts (intra-priming, RT switching, 5′ degradation).</li><li>Combine with short reads for quantification depth when needed; single-cell long-read protocols add isoform resolution per cell type.</li></ul>`}
 ],
 workflow:{title:'Small RNA-seq and splicing analysis',steps:[
  {phase:'wet',name:'RNA with small fraction',tools:'miRNeasy, Bioanalyzer small RNA',in:'Cells / biofluid',out:'Total RNA incl. small RNA',what:'Extract keeping RNAs < 200 nt; check quality.'},
  {phase:'wet',name:'Small RNA library',tools:'QIAseq miRNA (UMIs), NEXTflex',in:'Total RNA incl. small RNA',out:'Size-selected library',what:'Ligate 3′ and 5′ adapters, RT with UMIs, amplify, size-select ~150 bp.',qc:'Adapter-dimer peak small.'},
  {phase:'raw',name:'Sequence',tools:'1×75 bp',in:'Size-selected library',out:'FASTQ',what:'5–20 M reads per sample is plenty for miRNAs.'},
  {phase:'pre',name:'Trim & collapse UMIs',tools:'cutadapt, umi_tools',in:'FASTQ',out:'Insert reads',what:'Remove adapter, extract UMIs, keep 18–35 nt.',cmd:'cutadapt -a AACTGTAGGCACCATCAAT -m 18 -M 35 --discard-untrimmed \\\n  -o S1.trim.fq.gz S1.fastq.gz'},
  {phase:'qc',name:'Library QC',tools:'miRTrace, FastQC',in:'Insert reads',out:'QC report',what:'Length distribution, miRNA/rRNA/tRNA fractions, contamination.',qc:'miRNA-mapping fraction appropriate for sample type; 22 nt peak.'},
  {phase:'core',name:'Quantify miRNAs',tools:'miRge3, miRDeep2, nf-core/smrnaseq',in:'Insert reads',out:'miRNA counts',what:'Map to mature/hairpin sequences and the genome; count mature miRNAs and isomiRs.'},
  {phase:'core',name:'Differential expression',tools:'DESeq2, edgeR',in:'miRNA counts',out:'DE miRNAs',what:'Same count models as mRNA; check for dominant miRNAs.'},
  {phase:'down',name:'Targets & integration',tools:'TargetScan, miRTarBase, matched mRNA',in:'DE miRNAs',out:'Candidate targets',what:'Predicted and validated targets; anticorrelation with mRNA changes.'},
  {phase:'core',name:'Splicing from RNA-seq',tools:'STAR (2-pass), rMATS, leafcutter',in:'Long RNA BAMs',out:'Splicing events',what:'Junction-aware alignment, event quantification, differential splicing with ΔPSI and FDR.',cmd:'rmats.py --b1 ctrl.txt --b2 treat.txt --gtf gencode.gtf -t paired \\\n  --readLength 150 --variable-read-length --nthread 8 --od rmats_out --tmp tmp'},
  {phase:'out',name:'Isoform consequences',tools:'IsoformSwitchAnalyzeR, SQANTI3',in:'Splicing events',out:'Interpreted switches',what:'Protein domains gained or lost, NMD sensitivity, coding potential; validate by RT-PCR.'}]},
 codeIntro:'<a href="https://nf-co.re/smrnaseq" target="_blank" rel="noopener">nf-core/smrnaseq</a> runs the small RNA path; rMATS and SUPPA2 cover splicing; IsoQuant and SQANTI3 handle long reads.',
 code:[
  {title:'Small RNA quantification with nf-core',lang:'bash',code:'nextflow run nf-core/smrnaseq -profile docker \\\n  --input samplesheet.csv --genome GRCh38 --mirtrace_species hsa \\\n  --protocol qiaseq --outdir results'},
  {title:'miRNA DE and target overlap in R',lang:'r',code:'library(DESeq2)\ndds <- DESeqDataSetFromMatrix(mirna_counts, meta, ~ condition)\ndds <- dds[rowSums(counts(dds) >= 10) >= 3, ]\nres <- results(DESeq(dds), contrast = c("condition", "treated", "control"))\nup_mirs <- rownames(subset(res, padj < 0.05 & log2FoldChange > 1))\n\n# predicted targets of up-regulated miRNAs should go DOWN in matched mRNA data\nts <- read.delim("TargetScan_conserved_family_info.txt")\ntargets <- unique(ts$Gene.Symbol[ts$miR.Family %in% mir_families(up_mirs)])\nwilcox.test(mrna_res$log2FoldChange[mrna_res$symbol %in% targets],\n            mrna_res$log2FoldChange[!mrna_res$symbol %in% targets], alternative = "less")'},
  {title:'Fast splicing with SUPPA2 from Salmon TPMs',lang:'bash',code:'suppa.py generateEvents -i gencode.gtf -o events -f ioe -e SE SS MX RI FL\nsuppa.py psiPerEvent -i events_SE_strict.ioe -e tpm.tsv -o SE\nsuppa.py diffSplice -m empirical -gc -i events_SE_strict.ioe \\\n  -p SE_ctrl.psi SE_trt.psi -e ctrl_tpm.tsv trt_tpm.tsv -o SE_diff'},
  {title:'Long-read isoforms: IsoQuant and SQANTI3',lang:'bash',code:'isoquant.py --reference GRCh38.fa --genedb gencode.gtf --complete_genedb \\\n  --fastq ctrl1.fq.gz ctrl2.fq.gz trt1.fq.gz trt2.fq.gz \\\n  --data_type nanopore --threads 16 -o isoquant_out\nsqanti3_qc.py isoquant_out/OUT/OUT.transcript_models.gtf gencode.gtf GRCh38.fa \\\n  -d sqanti_out --cpus 16'}],
 sim:'psiLab', simTitle:'Lab: how many reads does a splicing call need?', simIntro:'A cassette exon whose inclusion changes between control and treated. Set the true PSI values, junction reads per sample, replicates and biological variability, and see how wide the estimates are and whether the change is detectable.',
 sims:{psiLab}, anims:{mirna,srlen,psi},
 pitfalls:[
  {t:'Discarding small RNAs at extraction',d:'Standard silica columns lose RNAs < 200 nt. Use kits that retain them.'},
  {t:'Comparing miRNAs within a sample',d:'Ligation bias makes absolute levels unreliable; compare the same miRNA across samples.'},
  {t:'Contamination in biofluids',d:'Low input makes reagent, blood-cell and cross-sample contamination significant. Use controls.'},
  {t:'Over-trusting target predictions',d:'Thousands of predicted targets per miRNA; require expression evidence or experiments.'},
  {t:'Unstranded libraries for lncRNAs',d:'Antisense lncRNAs overlap genes; without strand information they are mis-assigned.'},
  {t:'Splicing calls from low coverage',d:'PSI from a handful of junction reads is unreliable; filter on read support.'}],
 practice:{intro:'Short RNAs and isoform quantification both fail quietly — the first through adapter and ligation bias, the second through transcripts that short reads cannot distinguish.',dos:['<b>Use randomised-adapter protocols</b> (4N) for small RNA; standard ligation has severe sequence bias that changes apparent miRNA abundance by orders of magnitude.','<b>Size-select and check the fragment trace</b>; adapter dimers dominate otherwise.','<b>Quantify miRNAs at the mature-sequence level</b> against miRBase with a declared version, and handle isomiRs explicitly.','<b>Use spike-ins</b> if absolute or cross-sample comparison matters.','<b>For isoforms, prefer long reads or a transcript-aware quantifier</b> with bootstrap/Gibbs uncertainty (salmon, kallisto) and propagate that uncertainty.','<b>Test differential transcript usage, not just expression</b> (DRIMSeq, DEXSeq, satuRn, IsoformSwitchAnalyzeR).','<b>Pin the annotation</b>; isoform quantification is extremely sensitive to it.'],donts:['<b>Don\'t compare miRNA abundances between protocols or kits.</b>','<b>Don\'t report an isoform-level fold change without its uncertainty</b> — inferential variance is often larger than the effect.','<b>Don\'t trust novel isoforms from short reads alone.</b>','<b>Don\'t use a gene-level pipeline and then discuss isoform switching.</b>','<b>Don\'t ignore degradation products</b> in small-RNA libraries — tRNA and rRNA fragments are abundant and real.','<b>Don\'t quantify lncRNAs with the same confidence as mRNAs</b>; they are lowly expressed and poorly annotated.'],recovery:[{s:'Library dominated by a single miRNA',c:'Ligation bias, or genuine biology in a specialised tissue.',f:'Compare against a synthetic equimolar pool run with the same protocol; that tells you which.'},{s:'Huge adapter-dimer peak',c:'Too little input RNA.',f:'Size-select on a gel or with beads; increase input.'},{s:'Isoform-level results unstable across runs',c:'Multi-mapping ambiguity and EM convergence.',f:'Report bootstrap/Gibbs variance (sleuth, swish); collapse indistinguishable isoforms before testing.'},{s:'A gene is unchanged but its isoforms shift',c:'Differential transcript usage — exactly what gene-level analysis hides.',f:'Run a DTU test and report both levels.'},{s:'Many reads map to rRNA or tRNA fragments',c:'Normal for small-RNA libraries.',f:'Quantify them as a separate class rather than discarding them silently; some are biologically interesting.'}],rules:'<b>Small-RNA abundance is protocol-dependent and isoform abundance is uncertainty-dominated.</b> Report the protocol and the uncertainty.'},
 quiz:[
  {q:'Why does every small RNA read contain adapter sequence?',o:['Adapter dimers only','The ~22 nt insert is shorter than the read length','Sequencing errors','UMIs'],a:1,why:'With 50–75 bp reads, the read runs through the insert into the 3′ adapter.'},
  {q:'Which region of a miRNA mainly determines target recognition?',o:['The 3′ end','The seed, nucleotides 2–8','The loop','The poly-A tail'],a:1,why:'Seed pairing in the 3′UTR is the primary determinant.'},
  {q:'PSI of 0.8 means…',o:['80% of reads are adapters','About 80% of the transcripts include the exon','80% splicing efficiency of the gene','80 junction reads'],a:1,why:'Percent spliced in = fraction of transcripts including the exon.'},
  {q:'Which tool classifies long-read isoforms against a reference annotation?',o:['rMATS','SQANTI3','MACS3','Kraken2'],a:1,why:'SQANTI3 assigns structural categories and flags artefacts.'},
  {q:'How can you check that a candidate lncRNA is non-coding?',o:['Its length','Coding-potential tools (CPC2, CPAT) and ribosome profiling','Its expression level','GC content'],a:1,why:'Short ORFs can be translated; check coding potential and ribosome occupancy.'},
  {q:'A gene\'s total expression is unchanged but it switches to an isoform lacking a kinase domain. Which analysis finds this?',o:['Gene-level DESeq2','Differential transcript usage / isoform switch analysis','Peak calling','Variant calling'],a:1,why:'DTU detects changes in isoform proportions independent of gene totals.'}],
 resources:[
  {t:'nf-core/smrnaseq',u:'https://nf-co.re/smrnaseq',d:'small RNA pipeline'},
  {t:'MirGeneDB',u:'https://mirgenedb.org/',d:'curated miRNA genes'},
  {t:'TargetScan',u:'https://www.targetscan.org/',d:'miRNA target prediction'},
  {t:'rMATS-turbo',u:'https://github.com/Xinglab/rmats-turbo',d:'differential splicing'},
  {t:'IsoformSwitchAnalyzeR',u:'https://bioconductor.org/packages/IsoformSwitchAnalyzeR/',d:'isoform switches and consequences'},
  {t:'SQANTI3',u:'https://github.com/ConesaLab/SQANTI3',d:'long-read isoform QC'},
  {t:'Tools for RNA-seq analyses',u:'https://hobrien.github.io/RNAseqTools/',d:'overview of RNA-seq tools'}]
});
})();
