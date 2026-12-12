/* Module: Allele-specific expression & RNA editing */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: two haplotypes, unequal output ---- */
function aseHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(27);
  const draw=()=>{ const k=(t%7000)/7000; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">One genome, two alleles, different output</text>`;
    [['maternal','var(--C)',90,0.72],['paternal','var(--T)',230,0.28]].forEach(([lab,col,y,share])=>{
      g+=`<rect x="60" y="${y}" width="420" height="26" rx="6" fill="${col}" opacity=".35" stroke="${col}"/><text x="40" y="${y+18}" text-anchor="end" font-size="12.5" fill="var(--ink)">${lab}</text>`;
      g+=`<rect x="276" y="${y-6}" width="14" height="38" rx="3" fill="${col}"/><text x="283" y="${y-12}" text-anchor="middle" font-size="11.5" fill="var(--ink)">het SNP</text>`;
      const n=Math.round(share*18);
      for(let i=0;i<n;i++){ const prog=(k*2+i*0.06)%1; const x=500+prog*240; g+=`<rect x="${x}" y="${y+6+((i%3)-1)*9}" width="34" height="8" rx="4" fill="${col}" opacity="${0.35+0.65*Math.min(1,prog*3)}"/>`; }
      g+=`<text x="748" y="${y+18}" text-anchor="end" font-size="13" font-weight="700" fill="${col}">${Math.round(share*100)}%</text>`; });
    g+=`<text x="60" y="300" font-size="13" fill="var(--mute)">Reads carrying the reference base come from one haplotype, the alternate base from the other — within the same sample,</text><text x="60" y="322" font-size="13" fill="var(--mute)">so environment, cell type and trans factors are shared. Imbalance implicates a <b>cis</b> effect, imprinting, or nonsense-mediated decay.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- reference mapping bias ---- */
function refbias(el){
  const svg=stage(el,'0 0 800 300',260); let fix=false;
  const draw=()=>{ let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${fix?'After bias correction: both alleles map equally':'Reads carrying the alternate allele have one more mismatch'}</text>`;
    g+=`<text x="40" y="70" font-size="12.5" fill="var(--mute)">reference genome</text>`;
    const seq='ACGTTCGAACGTAC'.split('');
    seq.forEach((b,i)=>g+=`<rect x="${60+i*42}" y="80" width="38" height="26" rx="5" fill="var(--panel2)"/><text x="${79+i*42}" y="99" text-anchor="middle" font-family="${FM}" font-size="13" fill="var(--ink)">${i===7?'A':b}</text>`);
    g+=`<rect x="${60+7*42}" y="80" width="38" height="26" rx="5" fill="var(--C)" opacity=".3"/>`;
    const rows=[[0,'A','var(--C)','ref allele: 0 mismatches'],[1,'G','var(--T)',fix?'alt allele: mapped to a personalised genome':'alt allele: 1 mismatch']];
    rows.forEach(([r,base,col,note])=>{ const y=140+r*70;
      for(let i=2;i<12;i++) g+=`<rect x="${60+i*42}" y="${y}" width="38" height="24" rx="5" fill="${i===7?col:'var(--panel2)'}" opacity="${i===7?0.85:1}"/><text x="${79+i*42}" y="${y+18}" text-anchor="middle" font-family="${FM}" font-size="13" fill="${i===7?'#fff':'var(--ink)'}">${i===7?base:seq[i]}</text>`;
      g+=`<text x="${60+12*42+14}" y="${y+17}" font-size="12.5" fill="var(--ink)">${note}</text>`; });
    const refMap=1.0, altMap=fix?1.0:0.93;
    g+=`<text x="60" y="275" font-size="13" fill="var(--ink)">mapping rate — reference allele <tspan font-weight="700">${Math.round(refMap*100)}%</tspan>, alternate allele <tspan font-weight="700" fill="${fix?'var(--A)':'var(--T)'}">${Math.round(altMap*100)}%</tspan>${fix?'':' → a 4% false bias toward the reference at every site'}</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{fix=!fix;draw();},reset:()=>{fix=false;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2800){acc=0;fix=!fix;draw();} });
}

/* ---- lab: ASE detection ---- */
function aseLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>True allelic ratio (alt / total) <output></output></span><input type="range" id="at" min="0.05" max="0.95" step="0.01" value="0.5"></label>
   <label><span>Read depth at the SNP <output></output></span><input type="range" id="ad" min="5" max="500" step="5" value="30"></label>
   <label><span>Reference mapping bias <output></output></span><input type="range" id="ab" min="0" max="12" value="4"></label>
   <label><span>Overdispersion between replicates <output></output></span><input type="range" id="ao" min="0" max="0.15" step="0.005" value="0.03"></label>
   <label><span>Heterozygous sites tested genome-wide <output></output></span><input type="range" id="an" min="100" max="20000" step="100" value="5000"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="aw" style="min-height:0;width:18px;height:18px"> Correct mapping bias (WASP / personalised genome)</label>
   <button id="ar">Resample</button>
   <p class="note">One site is simulated in detail; the genome-wide count sets the multiple-testing burden. The binomial test assumes 0.5 and no overdispersion — the beta-binomial does not.</p></div>
   <div><div class="fig" style="min-height:250px"><svg id="ap"></svg></div><div class="stats" id="ast"></div><div class="verdict" id="avv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='ab'?i.value+'%':i.value; i.addEventListener('input',f); f();});
  const LF=[0,0]; const lf=n=>{ for(let i=LF.length;i<=n;i++) LF[i]=LF[i-1]+Math.log(i); return n<2?0:LF[n]; };
  const binomP=(k,n,p)=>{ /* two-sided exact-ish */ const lp=i=>lf(n)-lf(i)-lf(n-i)+i*Math.log(p)+(n-i)*Math.log(1-p);
    const obs=lp(k); let s=0; for(let i=0;i<=n;i++){ const v=lp(i); if(v<=obs+1e-9) s+=Math.exp(v); } return Math.min(1,s); };
  let seed=6;
  const paint=()=>{ const truth=+R.$('#at',el).value, dp=+R.$('#ad',el).value, bias=+R.$('#ab',el).value/100, od=+R.$('#ao',el).value, nSites=+R.$('#an',el).value, fix=R.$('#aw',el).checked;
    const rnd=R.rng(seed*31);
    const effective=fix?truth:truth*(1-bias)/(truth*(1-bias)+(1-truth));
    /* beta-binomial draw */
    let p=effective;
    if(od>0){ const s=Math.max(1,1/(od*od)-1); const a=effective*s,b=(1-effective)*s;
      const gam=(k)=>{ let x=0; for(let i=0;i<Math.max(1,Math.round(k*4));i++) x+=-Math.log(rnd()); return x/4; };
      const ga=gam(a),gb=gam(b); p=ga/(ga+gb||1); }
    let alt=0; for(let i=0;i<dp;i++) if(rnd()<p) alt++;
    const ref=dp-alt; const obsRatio=alt/dp;
    const pv=binomP(alt,dp,0.5); const thr=0.05/Math.max(1,nSites);
    const sig=pv<thr;
    const svg=R.$('#ap',el), W=svg.parentNode.clientWidth||520, H=250;
    const barW=W-120, X=v=>60+v*barW;
    let g=`<text x="60" y="18" font-size="12.5" fill="var(--mute)">reads at the heterozygous site</text>`;
    g+=`<rect x="60" y="34" width="${barW*(ref/dp)}" height="34" rx="6" fill="var(--C)"/><rect x="${60+barW*(ref/dp)}" y="34" width="${barW*(alt/dp)}" height="34" rx="6" fill="var(--T)"/>`;
    g+=`<text x="66" y="56" font-size="13" font-weight="700" fill="#fff">${ref} ref</text><text x="${W-64}" y="56" text-anchor="end" font-size="13" font-weight="700" fill="#fff">${alt} alt</text>`;
    g+=`<line x1="${X(0.5)}" y1="26" x2="${X(0.5)}" y2="76" stroke="var(--ink)" stroke-width="2"/><text x="${X(0.5)}" y="92" text-anchor="middle" font-size="12" fill="var(--ink)">expected 50:50</text>`;
    g+=`<line x1="${X(truth)}" y1="104" x2="${X(truth)}" y2="124" stroke="var(--A)" stroke-width="3"/><text x="${X(truth)}" y="138" text-anchor="middle" font-size="12" fill="var(--A)">true ${truth.toFixed(2)}</text>`;
    g+=`<line x1="${X(effective)}" y1="150" x2="${X(effective)}" y2="170" stroke="var(--G)" stroke-width="3"/><text x="${X(effective)}" y="184" text-anchor="middle" font-size="12" fill="var(--G)">after mapping bias ${effective.toFixed(2)}</text>`;
    g+=`<line x1="${X(obsRatio)}" y1="196" x2="${X(obsRatio)}" y2="216" stroke="var(--T)" stroke-width="3"/><text x="${X(obsRatio)}" y="230" text-anchor="middle" font-size="12" fill="var(--T)">observed ${obsRatio.toFixed(2)}</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ast',el).innerHTML=`<div class="stat"><b>${ref} : ${alt}</b><span>ref : alt reads</span></div><div class="stat"><b>${obsRatio.toFixed(2)}</b><span>observed ratio</span></div><div class="stat"><b>${pv<1e-4?pv.toExponential(1):pv.toFixed(4)}</b><span>binomial p (vs 0.5)</span></div><div class="stat"><b>${sig?'yes':'no'}</b><span>significant at ${thr.toExponential(0)}</span></div>`;
    let v='';
    if(Math.abs(truth-0.5)<0.02&&sig&&!fix) v=`<b>A false positive created by mapping bias.</b> The true ratio is balanced, but alternate-allele reads carry an extra mismatch and map slightly less often, pulling the observed ratio to ${effective.toFixed(2)}. At high depth this small bias becomes highly significant. Switch on bias correction.`;
    else if(dp<20) v='<b>Too little depth.</b> Below ~20 reads a site has almost no power; most ASE pipelines require 10–20 reads minimum and still find only well-expressed genes informative.';
    else if(od>0.06&&!sig) v='<b>Overdispersion</b> between replicates means the binomial underestimates variance; a beta-binomial model (or a replicate-aware tool) is required, otherwise p-values are anti-conservative in the other direction.';
    else if(sig) v=`Significant allelic imbalance after correcting for ${nSites.toLocaleString()} tests. Next questions: is it imprinting (parent-of-origin, known loci), nonsense-mediated decay of one allele, or a regulatory variant in cis — and does it replicate in other individuals heterozygous at the same site?`;
    else v='No significant imbalance at this depth and threshold. Absence of detectable ASE is not evidence of balanced expression unless power is adequate.';
    R.$('#avv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,100);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#ar',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#ap',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'ase', title:'Allele-specific expression & RNA editing', short:'ASE & RNA editing', track:'Transcriptomics', color:'var(--C)', level:'Advanced', time:'≈ 4 hours', hero:'aseHero',
 tagline:'Read the two alleles separately: detecting allelic imbalance, mapping bias and how to remove it, phasing and haplotype counting, imprinting and NMD — and distinguishing true A-to-I RNA editing from variants and errors.',
 overview:`<p>Standard RNA-seq counts transcripts per gene and discards which chromosome they came from. At heterozygous sites you can do better: reads carrying the reference base come from one haplotype, reads carrying the alternate base from the other. Because both alleles sit in the same nucleus, exposed to the same trans-acting factors, <b>allelic imbalance implicates a cis effect</b> — a regulatory variant, imprinting, or degradation of one allele.</p>
 <p>The same read-level view also reveals <b>RNA editing</b>: positions where the RNA base differs from the genome, overwhelmingly A-to-I (read as A-to-G) by ADAR enzymes acting on double-stranded RNA, most of it in Alu repeats. Both analyses live or die on the same technical issue — reference mapping bias — and both demand careful separation of biology from artefact.</p>`,
 objectives:['Explain what allelic imbalance can and cannot imply','Diagnose and correct reference mapping bias (WASP, personalised genomes)','Count reads per haplotype using phased genotypes','Choose binomial versus beta-binomial models and handle multiple testing','Recognise imprinting, NMD and eQTL-driven ASE','Detect A-to-I editing and filter out SNPs, errors and mismapping'],
 concepts:[
  {title:'What allelic imbalance means',html:`<p>At a heterozygous exonic SNP in a diploid cell, balanced expression gives roughly equal reference and alternate reads. Departures have a short list of explanations:</p>
  <ul><li><b>Cis-regulatory variation</b>: a promoter or enhancer variant on one haplotype — the allele-specific counterpart of an eQTL, and far better controlled because both alleles share the same environment.</li>
  <li><b>Imprinting</b>: parent-of-origin monoallelic expression at a small number of loci (H19, IGF2, SNRPN, MEG3 and others).</li>
  <li><b>Nonsense-mediated decay</b>: a premature stop on one haplotype degrades that transcript, producing strong imbalance — useful for interpreting loss-of-function variants.</li>
  <li><b>Random monoallelic expression</b> and X-inactivation in female samples, which is clonal and can dominate in small cell populations.</li>
  <li><b>Somatic copy number</b>: in tumours, allelic imbalance in RNA often reflects DNA copy number, not regulation. Always check the matched DNA.</li></ul>
  <div class="key">ASE is measured <i>within</i> a sample, so it cancels trans effects, batch and cell-type composition — but only for genes with a heterozygous site that is expressed and well covered.</div>`},
  {title:'Reference mapping bias',anim:'refbias',caption:'The alternate allele carries one extra mismatch, so it maps slightly less often — a systematic bias toward the reference.',html:`<p>Aligners score mismatches. A read carrying the alternate allele has one more mismatch than the equivalent reference read, so it is marginally more likely to be discarded, clipped or mapped elsewhere. The resulting bias is a few per cent — negligible for gene counts, fatal for ASE, because it applies in the same direction at every site and becomes "significant" at high depth.</p>
  <p>Three standard remedies:</p>
  <ul><li><b>WASP</b>: re-map each read with its alleles swapped; discard reads that do not map back to the same place. Simple, widely used, and conservative.</li>
  <li><b>Personalised or diploid genomes</b>: build both haplotypes from phased genotypes and map to them (vg/graph genomes, or two-genome approaches).</li>
  <li><b>Simulation-based filtering</b>: drop sites where simulated balanced reads do not map back in balance.</li></ul>
  <p>Also exclude sites in low-mappability regions, remove duplicates, and ignore multi-mapping reads.</p>`},
  {title:'Counting and phasing',html:`<ul><li><b>Genotypes must come from DNA</b> where possible. Calling heterozygous sites from the RNA itself biases toward balanced sites — the very thing you are measuring.</li>
  <li><b>Per-site counts</b>: GATK ASEReadCounter, phASER or WASP produce reference and alternate counts at each het site.</li>
  <li><b>Haplotype-level aggregation</b>: phASER combines sites across a gene using read-backed phasing, giving one haplotype count pair per gene — far more powerful than testing single SNPs, and less sensitive to one bad site.</li>
  <li><b>Phasing</b> from population reference panels (SHAPEIT, Beagle) or from long reads (WhatsHap — see the long-read module) lets you say which haplotype, not just that there is imbalance.</li>
  <li><b>Filters</b>: minimum depth (commonly 8–20 reads), minimum base and mapping quality, no indels nearby, not in a blacklisted or repetitive region.</li></ul>`},
  {title:'Statistics',html:`<p>The naive test is binomial against p = 0.5. Two things break it:</p>
  <ul><li><b>Residual bias</b> shifts the null away from 0.5. Estimate the actual null from the data (median ratio across all sites) or use bias-corrected counts.</li>
  <li><b>Overdispersion</b>: technical and biological variation make counts more variable than binomial, so p-values are anti-conservative. Use a <b>beta-binomial</b> model with dispersion estimated across sites or samples.</li></ul>
  <p>Tools: phASER and GATK for counting; <b>MBASED</b>, <b>ANEVA-DOT</b> and <b>stan/beta-binomial</b> approaches for testing; QuASAR and RASQUAL for joint ASE and eQTL mapping. Correct for the number of tested sites or genes, and report power — a site with 12 reads can only detect extreme imbalance.</p>`},
  {title:'RNA editing',html:`<p>Editing changes the RNA sequence post-transcriptionally. In humans the dominant form is <b>A-to-I</b> by ADAR1/2 on double-stranded RNA; inosine is read as G, so edited sites look like A→G mismatches. Most sites lie in inverted Alu repeats and are non-coding; a few recode proteins (GRIA2 Q/R is the classic example). C-to-U editing by APOBEC1 is rarer in humans.</p>
  <ul><li><b>Detection</b>: REDItools 2, RES-Scanner, SPRINT, or JACUSA; databases of known sites (REDIportal) are essential for filtering and for benchmarking.</li>
  <li><b>The hard part is specificity.</b> Every A→G mismatch is also compatible with an unknown SNP, a sequencing error, a mismapped read or a paralogue. Required filters: matched DNA genotypes to exclude SNPs, population databases (gnomAD), base and mapping quality thresholds, removal of read-end positions, strand consistency, and avoidance of splice junctions and homopolymers.</li>
  <li><b>Signals of truth</b>: strong enrichment for A→G over other substitution types, clustering in Alu elements, strandedness consistent with the gene, and reproducibility across samples.</li>
  <li><b>Quantification</b>: editing level = edited reads / total reads at the site, which is itself an allele-ratio problem with the same mapping-bias caveats.</li>
  <li><b>Biology</b>: ADAR activity rises with interferon signalling; editing indices (Alu Editing Index) summarise global activity per sample, and editing of self dsRNA is central to innate-immune regulation and to some cancer immunotherapy biology.</li></ul>`},
  {title:'Single-cell and long-read extensions',html:`<ul><li><b>Single-cell ASE</b> is possible but sparse: a cell yields few reads per site, and bursty transcription makes monoallelic observation common without any regulatory cause. Aggregate across cells of a type (pseudobulk) or model bursting explicitly.</li>
  <li><b>Long reads</b> phase naturally: one read often covers several het sites and whole isoforms, giving haplotype-resolved isoform usage and allele-specific splicing.</li>
  <li><b>Allele-specific chromatin</b> (ATAC, ChIP) uses the same methods and connects a regulatory variant to the transcript it controls.</li></ul>`}
 ],
 workflow:{title:'ASE and editing from RNA-seq',steps:[
  {phase:'pre',name:'Genotype from DNA',tools:'WGS/WES, imputation panels',in:'Sample DNA',out:'Phased VCF',what:'Call and phase heterozygous sites; phasing from a panel or long reads improves haplotype counting.',qc:'Genotype concordance between DNA and RNA.'},
  {phase:'pre',name:'Align RNA',tools:'STAR 2-pass',in:'RNA FASTQ',out:'BAM',what:'Splice-aware alignment; keep duplicates marked and MAPQ intact.'},
  {phase:'qc',name:'Remove mapping bias',tools:'WASP, personalised genome',in:'BAM',out:'Bias-corrected BAM',what:'Re-map allele-swapped reads and keep only those that map back identically.',cmd:'# WASP (snakemake pipeline) or STAR --waspOutputMode SAMtag --varVCFfile sample.vcf\nsamtools view -h aln.bam | grep -v "vW:i:[2-7]" | samtools view -b -o wasp.bam -'},
  {phase:'core',name:'Count alleles',tools:'GATK ASEReadCounter, phASER',in:'Bias-corrected BAM',out:'Per-site counts',what:'Reference and alternate counts at each het site, with depth and quality filters.',cmd:'gatk ASEReadCounter -R GRCh38.fa -I wasp.bam -V het_sites.vcf.gz \\\n  -O ase_counts.table --min-depth-of-non-filtered-base 10 \\\n  --min-mapping-quality 255 --min-base-quality 20'},
  {phase:'core',name:'Aggregate to haplotypes',tools:'phASER gene-level',in:'Per-site counts',out:'Gene haplotype counts',what:'Combine sites within a gene using read-backed phasing for a single powerful test per gene.'},
  {phase:'core',name:'Test for imbalance',tools:'beta-binomial, MBASED',in:'Gene haplotype counts',out:'ASE calls',what:'Model overdispersion, estimate the null ratio from the data, correct for multiple testing.'},
  {phase:'down',name:'Explain the imbalance',tools:'imprinting lists, NMD prediction, CNV',in:'ASE calls',out:'Annotated ASE',what:'Imprinted locus, premature stop codon, somatic copy number, or a candidate cis variant.'},
  {phase:'core',name:'Call RNA editing',tools:'REDItools 2, JACUSA',in:'Bias-corrected BAM',out:'Candidate sites',what:'Mismatch sites with quality and position filters, strand-aware.',cmd:'python reditools.py -f wasp.bam -r GRCh38.fa -o editing.tsv \\\n  -m 20 -q 25 -mbp 6 -Mbp 6 -s 2 -S'},
  {phase:'qc',name:'Filter editing calls',tools:'DNA genotypes, gnomAD, REDIportal',in:'Candidate sites',out:'Edited sites',what:'Remove known and sample-specific SNPs, repeats with poor mappability, read-end artefacts; check A→G enrichment.',qc:'A→G should dominate the substitution spectrum; otherwise filters are failing.'},
  {phase:'out',name:'Summarise & report',tools:'Alu Editing Index, figures',in:'Edited sites',out:'Results',what:'Per-sample editing index, differential editing between conditions, and ASE gene lists with power stated.'}]},
 codeIntro:'GATK and phASER for counting, R for the statistics, REDItools for editing.',
 code:[
  {title:'Bias-aware counting with STAR WASP mode',lang:'bash',code:'STAR --genomeDir star_idx --readFilesIn R1.fq.gz R2.fq.gz --readFilesCommand zcat \\\n  --outSAMtype BAM SortedByCoordinate --outSAMattributes NH HI AS nM vW \\\n  --waspOutputMode SAMtag --varVCFfile sample_het.vcf --twopassMode Basic\n\n# keep only reads that passed the WASP re-mapping test (vW:i:1)\nsamtools view -h Aligned.sortedByCoord.out.bam \\\n | awk \x27$0 ~ /^@/ || $0 ~ /vW:i:1/\x27 | samtools view -b -o wasp.bam -\nsamtools index wasp.bam'},
  {title:'Gene-level haplotype counts with phASER',lang:'bash',code:'python phaser.py --vcf sample_phased.vcf.gz --bam wasp.bam --sample SAMPLE1 \\\n  --baseq 10 --mapq 255 --isize 1e6 --paired_end 1 --o phaser_out --threads 8\n\npython phaser_gene_ae.py --haplotypic_counts phaser_out.haplotypic_counts.txt \\\n  --features gencode_genes.bed --o phaser_gene_ae.txt\n# columns: gene, aCount, bCount, totalCount — one pair of haplotype counts per gene'},
  {title:'Beta-binomial test in R',lang:'r',code:'library(VGAM)\nd <- read.delim("phaser_gene_ae.txt") |>\n  dplyr::filter(totalCount >= 20)\n\n# estimate the null ratio and dispersion from all genes (most are balanced)\nfit0 <- vglm(cbind(aCount, bCount) ~ 1, betabinomial, data = d)\nnull_p  <- plogis(coef(fit0)[1]); rho <- plogis(coef(fit0)[2])\ncat(sprintf("null ratio %.3f, overdispersion %.3f\\n", null_p, rho))\n\nd$p <- mapply(function(a, n) {\n  1 - sum(dbetabinom(0:(a - 1), n, null_p, rho)) - 0.5 * dbetabinom(a, n, null_p, rho)\n}, d$aCount, d$totalCount)\nd$p <- 2 * pmin(d$p, 1 - d$p)\nd$padj <- p.adjust(d$p, "BH")\nhead(d[order(d$padj), c("name", "aCount", "bCount", "p", "padj")])',note:'Estimating the null from the data absorbs residual mapping bias; assuming exactly 0.5 does not.'},
  {title:'Editing: call, filter and check the spectrum',lang:'bash',code:'# 1. call candidate sites (strand-aware for a dUTP library)\npython reditools.py -f wasp.bam -r GRCh38.fa -o editing_raw.tsv -s 2 -S -q 25 -bq 20 -mbp 6 -Mbp 6\n\n# 2. remove known and sample SNPs, keep A>G on the transcribed strand\nawk \x27NR==1 || ($8 ~ /AG/ && $5 >= 10 && $9 >= 0.05)\x27 editing_raw.tsv > editing_ag.tsv\nbedtools subtract -a editing_ag.tsv -b <(zcat gnomad_common.vcf.gz | awk \x27!/^#/{print $1"\\t"$2-1"\\t"$2}\x27) > editing_filtered.tsv\n\n# 3. sanity check: A>G should dominate overwhelmingly\nawk \x27NR>1{print $8}\x27 editing_raw.tsv | sort | uniq -c | sort -rn | head',note:'If A→G is not the dominant substitution, the filters are leaking SNPs or sequencing errors — fix that before any biological interpretation.'}],
 sim:'aseLab', simTitle:'Lab: imbalance, bias and power', simIntro:'Set the true allelic ratio to exactly 0.5, leave mapping bias at a few per cent, and raise the depth. Watch a perfectly balanced gene become significantly "allele-specific" — then switch on bias correction.',
 sims:{aseLab}, anims:{aseHero,refbias},
 pitfalls:[
  {t:'Genotyping from the RNA itself',d:'Sites called from RNA are biased toward balanced expression; use DNA genotypes.'},
  {t:'Uncorrected mapping bias',d:'A few per cent systematic bias becomes highly significant at depth and in the same direction at every site.'},
  {t:'Binomial p-values',d:'Overdispersion makes them anti-conservative. Use a beta-binomial with an empirically estimated null.'},
  {t:'Ignoring copy number in tumours',d:'Allelic imbalance in RNA often just mirrors DNA gain or loss.'},
  {t:'Single-site conclusions',d:'Aggregate across sites within a gene; one SNP can sit in a repeat or near an indel.'},
  {t:'Editing calls without matched DNA',d:'Private SNPs masquerade as edited sites. Matched genotypes and population filters are not optional.'}],
 practice:{intro:'Allelic imbalance is a within-sample comparison, which is its strength and also why a systematic few-per-cent bias ruins it.',dos:['<b>Genotype from DNA</b>, not from the RNA you are testing.','<b>Correct reference mapping bias</b> with WASP, STAR\'s WASP mode, or a personalised/diploid genome.','<b>Aggregate sites to haplotypes per gene</b> (phASER) rather than testing single SNPs.','<b>Use a beta-binomial model</b> with the null ratio estimated from the data, not fixed at 0.5.','<b>Require a minimum depth</b> (commonly 8–20 reads) and report power.','<b>Check copy number in tumours</b> before attributing imbalance to regulation.','<b>Use matched DNA and population databases to filter RNA-editing candidates</b>, and check that A→G dominates the substitution spectrum.','<b>Report the number of tested sites</b> and the multiple-testing correction.'],donts:['<b>Don\'t call heterozygous sites from the RNA</b> — it biases toward balanced expression.','<b>Don\'t use a plain binomial test</b>; overdispersion makes it anti-conservative.','<b>Don\'t ignore mapping bias because it is \'only a few per cent\'</b> — it is systematic and becomes significant at depth.','<b>Don\'t interpret arm-level imbalance in tumours as cis-regulation.</b>','<b>Don\'t report editing sites without matched DNA</b>; private SNPs masquerade as edits.','<b>Don\'t claim single-cell ASE from a handful of reads per cell</b> — transcriptional bursting produces monoallelic observations with no regulatory cause.'],recovery:[{s:'Genome-wide skew toward the reference allele',c:'Uncorrected mapping bias.',f:'Apply WASP or a personalised genome; re-estimate the null ratio from the data and compare.'},{s:'Highly significant imbalance at low depth',c:'Binomial test with overdispersion.',f:'Fit a beta-binomial and re-test; most low-depth hits disappear.'},{s:'Whole chromosome arms show imbalance',c:'Copy-number change.',f:'Overlay DNA copy number; restrict regulatory interpretation to copy-neutral regions.'},{s:'Editing candidates include many non-A→G substitutions',c:'Filters are leaking SNPs or sequencing errors.',f:'Tighten base/mapping quality, remove read-end positions, subtract gnomAD and sample DNA, and re-check the spectrum.'},{s:'ASE detected in only a handful of genes',c:'Low power — depth and heterozygous-site coverage limit what is testable.',f:'Report the number of testable genes alongside the number significant.'}],rules:'<b>DNA genotypes, bias correction, beta-binomial.</b> Without all three, an ASE result is a measurement of the aligner.'},
 quiz:[
  {q:'Why does allele-specific expression control for trans effects?',o:['It uses more reads','Both alleles are in the same cells, sharing all trans-acting factors and environment','It corrects for batch','It uses DNA'],a:1,why:'The internal comparison cancels everything that acts on both alleles equally.'},
  {q:'What causes reference mapping bias?',o:['PCR duplicates','Alternate-allele reads carry an extra mismatch and map slightly less often','Low base quality','Poly-A selection'],a:1,why:'Aligner scoring penalises the extra mismatch, discarding or clipping some alt reads.'},
  {q:'What does WASP do?',o:['Phases genotypes','Re-maps reads with alleles swapped and keeps only those mapping back to the same place','Calls variants','Counts isoforms'],a:1,why:'It removes reads whose mapping depends on which allele they carry.'},
  {q:'Why prefer a beta-binomial model to a binomial for ASE?',o:['It is faster','It accounts for overdispersion beyond binomial sampling noise','It needs no genotypes','It handles indels'],a:1,why:'Real allelic counts vary more than a binomial predicts.'},
  {q:'Most human RNA editing is which substitution, and where?',o:['C-to-U in coding exons','A-to-I (seen as A-to-G), largely in Alu repeats','G-to-A in introns','U-to-C in 5′ UTRs'],a:1,why:'ADAR acts on double-stranded RNA formed by inverted Alu elements.'},
  {q:'A tumour RNA sample shows strong allelic imbalance across a whole chromosome arm. Most likely?',o:['Imprinting','Copy-number change in the DNA','RNA editing','Mapping bias only'],a:1,why:'Arm-level imbalance follows DNA gain or loss; check the matched DNA before invoking regulation.'}],
 resources:[
  {t:'GATK ASEReadCounter',u:'https://gatk.broadinstitute.org/hc/en-us/articles/360037428291-ASEReadCounter',d:'allele counts at het sites'},
  {t:'phASER',u:'https://github.com/secastel/phaser',d:'haplotype-level expression counting'},
  {t:'WASP',u:'https://github.com/bmvdgeijn/WASP',d:'mapping-bias correction'},
  {t:'REDItools 2',u:'https://github.com/BioinfoUNIBA/REDItools2',d:'RNA editing detection'},
  {t:'REDIportal',u:'http://srv00.recas.ba.infn.it/atlas/',d:'database of human RNA editing sites'},
  {t:'MBASED',u:'https://bioconductor.org/packages/MBASED/',d:'meta-analysis of allele-specific expression'},
  {t:'GTEx ASE resources',u:'https://gtexportal.org/',d:'reference ASE and eQTL data'}]
});
})();
