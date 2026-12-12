/* Module: Exome & targeted panels */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: hybrid capture ---- */
function capture(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(6); let t=0;
  const frags=Array.from({length:48},(_,i)=>({x:40+rnd()*320,y:70+rnd()*230,tgt:i%6===0,vx:(rnd()-.5)*0.05,vy:(rnd()-.5)*0.05}));
  const beads=[[520,110],[640,150],[560,230],[690,260],[480,290]];
  const draw=()=>{ const ph=(t%9000)/9000; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${ph<0.4?'Only ~1–2% of the genome is coding exons':ph<0.75?'Biotinylated probes hybridise to target fragments':'Streptavidin beads pull targets out; the rest is washed away'}</text>`;
    g+=`<rect x="30" y="55" width="340" height="260" rx="14" fill="var(--panel2)" stroke="var(--line)"/><text x="200" y="336" text-anchor="middle" font-size="12.5" fill="var(--mute)">genomic library</text>`;
    beads.forEach(([x,y])=>g+=`<circle cx="${x}" cy="${y}" r="30" fill="color-mix(in srgb,var(--G) 22%,var(--bg))" stroke="var(--G)" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="var(--ink)">strept.</text>`);
    frags.forEach((f,i)=>{ let x=f.x,y=f.y; if(f.tgt&&ph>0.4){ const b=beads[(i/6)%5]; const k=Math.min(1,(ph-0.4)*3); const a=i; x=f.x+(b[0]+Math.cos(a)*38-f.x)*k; y=f.y+(b[1]+Math.sin(a)*38-f.y)*k; } else { f.x+=f.vx*16; f.y+=f.vy*16; if(f.x<40||f.x>350)f.vx*=-1; if(f.y<65||f.y>300)f.vy*=-1; x=f.x; y=f.y; }
      if(!f.tgt&&ph>0.78) return; g+=`<rect x="${x}" y="${y}" width="28" height="7" rx="3.5" fill="${f.tgt?'var(--A)':'var(--C)'}" opacity="${f.tgt?1:.45}"/>${f.tgt&&ph>0.3?`<rect x="${x+4}" y="${y-6}" width="20" height="4" rx="2" fill="var(--T)"/>`:''}`; });
    g+=`<text x="430" y="336" font-size="12.5" fill="var(--mute)"><tspan fill="var(--A)">■</tspan> exon fragment  <tspan fill="var(--T)">■</tspan> probe  <tspan fill="var(--C)">■</tspan> off-target</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- exome CNV ratio ---- */
function exomecnv(el){
  const svg=stage(el,'0 0 800 300',260); let del=true;
  const bar=R.h(`<div class="filters"><button class="on" data-d="1">Heterozygous deletion of exons 4–6</button><button data-d="0">Normal</button></div>`); el.prepend(bar);
  const draw=()=>{ const rnd=R.rng(del?3:4); let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">Exome CNV: compare each exon's depth with a reference set of samples</text>`;
    g+=`<line x1="60" x2="760" y1="160" y2="160" stroke="var(--line)"/><line x1="60" x2="760" y1="220" y2="220" stroke="var(--line)" stroke-dasharray="4 4"/><text x="52" y="164" text-anchor="end" font-size="12" fill="var(--mute)">1.0</text><text x="52" y="224" text-anchor="end" font-size="12" fill="var(--mute)">0.5</text><text x="52" y="104" text-anchor="end" font-size="12" fill="var(--mute)">1.5</text>`;
    for(let e=1;e<=12;e++){ const r=(del&&e>=4&&e<=6?0.5:1)+R.gauss(rnd)*0.08; const x=60+e*55; g+=`<circle cx="${x}" cy="${160-(r-1)*120}" r="7" fill="${del&&e>=4&&e<=6?'var(--T)':'var(--C)'}"/><text x="${x}" y="260" text-anchor="middle" font-size="12" fill="var(--mute)">ex${e}</text>`; }
    g+=`<text x="20" y="290" font-size="12.5" fill="var(--mute)">Observed / expected depth per exon. ExomeDepth and GATK gCNV model the expected depth from similar samples in the same batch.</text>`;
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; del=b.dataset.d==='1'; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: coverage uniformity ---- */
function covLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Mean target coverage <output></output></span><input type="range" id="cm" min="20" max="250" step="5" value="100"></label>
   <label><span>Uniformity: fold-80 base penalty <output></output></span><input type="range" id="cf" min="1.1" max="3" step="0.05" value="1.6"></label>
   <label><span>Duplicate rate <output></output></span><input type="range" id="cd" min="0" max="60" value="12"></label>
   <label><span>On-target rate <output></output></span><input type="range" id="co" min="30" max="95" value="75"></label>
   <p class="note">Per-base coverage across targets is roughly log-normal: GC-rich first exons and repeats fall behind. Fold-80 penalty = how much more sequencing would bring 80% of bases up to the mean (1.0 = perfect).</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="cp"></svg></div><div class="stats" id="cs"></div><div class="verdict" id="cv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='cm'?'×':i.id==='cd'||i.id==='co'?'%':''); i.addEventListener('input',f); f();});
  const paint=()=>{ const mean=+R.$('#cm',el).value, f80=+R.$('#cf',el).value, dup=+R.$('#cd',el).value/100, ont=+R.$('#co',el).value/100;
    const eff=mean; /* mean target coverage after dedup */ const z80=0.8416; const sigma=-z80+Math.sqrt(z80*z80+2*Math.log(f80)); const mu=Math.log(eff)-sigma*sigma/2;
    const cdf=x=>x<=0?0:0.5*(1+erf((Math.log(x)-mu)/(sigma*Math.SQRT2)));
    const pct=x=>1-cdf(x); const raw=eff/(1-dup)/ont; const target=37e6; const gb=raw*target/1e9;
    const svg=R.$('#cp',el), W=svg.parentNode.clientWidth||500, H=260; const xmax=eff*3; const X=x=>40+x/xmax*(W-54), Y=v=>H-30-v*(H-50);
    let g=`<text x="40" y="14" font-size="12.5" fill="var(--mute)">Fraction of target bases with at least X coverage</text>`; let p=''; for(let i=0;i<=200;i++){ const x=xmax*i/200; p+=(i?' L':'M')+X(x)+','+Y(pct(x)); }
    g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/>`; [20,eff].forEach(x=>g+=`<line x1="${X(x)}" x2="${X(x)}" y1="${Y(1)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${X(x)}" y="${H-12}" text-anchor="middle" font-size="12" fill="var(--mute)">${Math.round(x)}×</text>`);
    [0,0.5,1].forEach(v=>g+=`<text x="34" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v*100}%</text>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const p20=pct(20);
    R.$('#cs',el).innerHTML=`<div class="stat"><b>${(p20*100).toFixed(1)}%</b><span>target bases ≥ 20×</span></div><div class="stat"><b>${(pct(10)*100).toFixed(1)}%</b><span>≥ 10×</span></div><div class="stat"><b>${Math.round(raw)}×</b><span>raw coverage needed</span></div><div class="stat"><b>${gb.toFixed(1)} Gb</b><span>sequence for a 37 Mb exome</span></div>`;
    R.$('#cv',el).innerHTML=p20<0.95?`<b>Below clinical standard.</b> Many diagnostic labs require ≥ 95–98% of target bases at ≥ 20×. Improve uniformity (fold-80 ${f80.toFixed(2)}) or sequence deeper — with poor uniformity, extra depth is spent on already well-covered exons.`:`<b>Meets a typical ≥ 95% at 20× requirement.</b> Duplicates and off-target reads mean you need ${(1/((1-dup)*ont)).toFixed(1)}× more raw sequence than the usable mean coverage.`; };
  const erf=x=>{ const s=Math.sign(x); x=Math.abs(x); const t=1/(1+0.3275911*x); return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x)); };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#cp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'wes', title:'Exome & targeted panels', short:'Exome & panels', track:'Genomics', color:'var(--A)', level:'Intermediate', time:'≈ 3 hours', hero:'capture',
 tagline:'Sequence only what you need: hybrid capture and amplicon panels, on-target and uniformity metrics, calling inside target intervals, exome CNVs, and clinical-grade reporting.',
 overview:`<p>Most known disease-causing variants sit in the ~1–2% of the genome that codes for protein. <b>Whole-exome sequencing (WES)</b> captures ~19,000 genes (~35–60 Mb) and <b>targeted panels</b> a few to a few hundred genes, at much higher depth per dollar than WGS. They remain the workhorses of diagnostic genetics and oncology.</p>
 <p>The analysis is the WGS pipeline (previous module) plus target-awareness: restrict calling to intervals, measure capture efficiency, and handle the uneven coverage that enrichment creates. Amplicon panels add their own rules: no duplicate marking, primer trimming, and strand-specific artefacts.</p>`,
 objectives:['Compare hybrid capture and amplicon enrichment','Read HsMetrics: on-target, fold-80, duplication, coverage at 20×','Restrict calling to padded target intervals','Detect exon-level CNVs from depth','Handle amplicon data correctly (primer trimming, no dedup)','Know what WES misses compared with WGS'],
 concepts:[
  {title:'Hybrid capture versus amplicons',html:`<div class="tbl"><table class="stack ref"><thead><tr><th></th><th>Hybrid capture (exome, large panels)</th><th>Amplicon (small panels, hotspots)</th></tr></thead><tbody>
  <tr><td>How</td><td>Biotinylated RNA/DNA probes pull down fragments from a library</td><td>Multiplex PCR amplifies each target</td></tr>
  <tr><td>Target size</td><td>kb to 60 Mb</td><td>A few kb to ~1 Mb</td></tr>
  <tr><td>Input</td><td>50–200 ng</td><td>1–10 ng, works on FFPE and cfDNA</td></tr>
  <tr><td>Uniformity</td><td>Good (fold-80 ≈ 1.3–2)</td><td>Variable; drop-outs and allele dropout at primer SNPs</td></tr>
  <tr><td>Duplicates</td><td>Mark them</td><td>Every read is a "duplicate" — do not dedup (use UMIs instead)</td></tr>
  <tr><td>CNV / SV</td><td>Exon CNVs from depth; limited SVs</td><td>Poor</td></tr></tbody></table></div>
  <p>Commercial exomes (Twist, IDT xGen, Agilent SureSelect, Illumina) differ in which genes, UTRs and intronic flanks they include. Always use the <b>exact BED file</b> for your kit and genome build.</p>`},
  {title:'Capture metrics',html:`<p>Picard <code>CollectHsMetrics</code> (or mosdepth with the target BED) summarises capture quality:</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Metric</th><th>Meaning</th><th>Typical exome</th></tr></thead><tbody>
  <tr><td>PCT_SELECTED_BASES</td><td>On- or near-target fraction</td><td>&gt; 70–80%</td></tr>
  <tr><td>MEAN_TARGET_COVERAGE</td><td>Mean depth over targets after dedup</td><td>80–150× diagnostic</td></tr>
  <tr><td>FOLD_80_BASE_PENALTY</td><td>Uniformity (1 = perfect)</td><td>&lt; 2.0</td></tr>
  <tr><td>PCT_TARGET_BASES_20X</td><td>Fraction of target bases ≥ 20×</td><td>&gt; 95%</td></tr>
  <tr><td>PCT_EXC_DUPE</td><td>Duplicates</td><td>&lt; 15–20%</td></tr>
  <tr><td>AT/GC_DROPOUT</td><td>Loss in extreme-GC targets</td><td>Low single digits</td></tr></tbody></table></div>
  <p>Also report <b>gene-level coverage gaps</b> for clinically relevant genes — a negative result is only meaningful where coverage was adequate.</p>`},
  {title:'Calling within targets',html:`<ul><li>Pass <code>-L targets.interval_list -ip 100</code> to GATK tools (100 bp padding catches splice-region variants and keeps BQSR/VQSR on relevant sites).</li>
  <li>For small cohorts, use hard filters or DeepVariant's WES model; VQSR needs ≥ 30 exomes.</li>
  <li>Trio exomes: joint-call parents and child; use <code>gatk CalculateGenotypePosteriors</code> with pedigree and check Mendelian errors for QC and de novo variants.</li>
  <li>Off-target reads are not useless: they give low-coverage genome-wide data for ancestry, sex and large CNVs.</li></ul>`},
  {title:'Exome CNVs',anim:'exomecnv',caption:'A heterozygous deletion halves depth relative to comparable samples.',html:`<p>Capture efficiency varies by exon, so a single sample's depth profile is mostly technical. CNV callers compare each sample with a <b>reference set</b> processed the same way (same kit, batch, sequencer): ExomeDepth (beta-binomial on read-count ratios), GATK gCNV (Bayesian model with ploidy calling), CNVkit (on- and off-target bins), CoNIFER. Single-exon events are hard; confirm with MLPA, qPCR or array.</p>`},
  {title:'What exomes miss',html:`<ul><li>Deep intronic and regulatory variants, most structural variants and repeat expansions.</li><li>GC-rich first exons and genes with paralogues (e.g. PMS2, SMN1/SMN2, CYP2D6) — reads map ambiguously.</li><li>Mitochondrial genome (unless added).</li><li>Balanced rearrangements.</li></ul>
  <p>Diagnostic yield of exome sequencing for suspected Mendelian disease is often reported around 25–40%; genome sequencing adds a few percent more through non-coding variants, SVs and better coverage. Many labs now use WGS first-line, or reanalyse exomes as annotations improve.</p>`}
 ],
 workflow:{title:'Diagnostic exome: sample to report',steps:[
  {phase:'wet',name:'Library prep',tools:'Twist, IDT xGen',in:'Genomic DNA',out:'Indexed library',what:'Fragment, ligate adapters and UDIs, amplify.'},
  {phase:'wet',name:'Hybrid capture',tools:'biotinylated probes',in:'Indexed library',out:'Captured library',what:'Pool up to 8–12 libraries per capture, hybridise, pull down, wash, amplify.',qc:'Post-capture yield and fragment size.'},
  {phase:'raw',name:'Sequence',tools:'NovaSeq 2×150',in:'Captured library',out:'FASTQ',what:'~6–12 Gb per exome for 100× mean target coverage.'},
  {phase:'pre',name:'Align & mark duplicates',tools:'bwa-mem2, Picard',in:'FASTQ',out:'BAM',what:'As in WGS, with read groups.'},
  {phase:'qc',name:'Capture QC',tools:'Picard HsMetrics, mosdepth',in:'BAM',out:'QC report',what:'On-target, uniformity, coverage at thresholds, gene-level gaps.',cmd:'gatk CollectHsMetrics -I S1.md.bam -O S1.hs.txt -R GRCh38.fa \\\n  -BI baits.interval_list -TI targets.interval_list\nmosdepth -t 8 --by targets.bed --thresholds 10,20,30 S1 S1.md.bam',qc:'≥ 95% target bases at 20×.'},
  {phase:'pre',name:'BQSR on targets',tools:'GATK',in:'BAM',out:'Recalibrated BAM',what:'Base recalibration restricted to padded targets.'},
  {phase:'core',name:'Call variants',tools:'HaplotypeCaller, DeepVariant WES',in:'Recalibrated BAM',out:'gVCF / VCF',what:'Call in padded targets; joint-genotype trios or cohorts.',cmd:'gatk HaplotypeCaller -R GRCh38.fa -I S1.bqsr.bam -O S1.g.vcf.gz \\\n  -ERC GVCF -L targets.interval_list -ip 100'},
  {phase:'core',name:'Exome CNVs',tools:'ExomeDepth, GATK gCNV',in:'Recalibrated BAM',out:'CNV calls',what:'Compare each sample with a matched reference set.'},
  {phase:'down',name:'Annotate & filter',tools:'VEP, gnomAD, ClinVar',in:'gVCF / VCF',out:'Candidate list',what:'Consequence, frequency, inheritance and phenotype filters (Exomiser with HPO terms).'},
  {phase:'out',name:'Classify & report',tools:'ACMG/AMP, Sanger confirm',in:'Candidate list',out:'Clinical report',what:'Classify, confirm, report coverage limitations of the genes analysed.'}]},
 codeIntro:'Target-aware versions of the WGS commands; <a href="https://nf-co.re/sarek" target="_blank" rel="noopener">nf-core/sarek</a> takes <code>--intervals targets.bed --wes</code>.',
 code:[
  {title:'Prepare interval files',lang:'bash',code:'# kit BED (0-based) -> Picard interval list (1-based, with header)\ngatk BedToIntervalList -I Twist_Exome_Core_hg38.bed -O targets.interval_list -SD GRCh38.dict\n# padded BED for calling and coverage\nbedtools slop -i Twist_Exome_Core_hg38.bed -g GRCh38.fa.fai -b 100 | bedtools merge > targets.pad100.bed'},
  {title:'Gene-level coverage gaps',lang:'bash',code:'mosdepth -t 8 --by targets.bed --thresholds 20 S1 S1.md.bam\n# regions with < 100% of bases at 20x, annotated by gene (4th BED column)\nzcat S1.thresholds.bed.gz | awk \'NR>1{len=$3-$2; if($5<len) print $4"\\t"$1":"$2"-"$3"\\t"$5/len}\' | sort -k3,3g | head'},
  {title:'Amplicon panels: trim primers, keep duplicates',lang:'bash',code:'# soft-clip primer sequences using the primer BED, then call without dedup\nivar trim -i S1.sorted.bam -b primers.bed -p S1.trim -e -q 20\nsamtools sort -o S1.trim.sorted.bam S1.trim.bam && samtools index S1.trim.sorted.bam\n# (fgbio TrimPrimers is an alternative for paired-end panels)'},
  {title:'ExomeDepth CNV calling in R',lang:'r',code:'library(ExomeDepth)\ndata(exons.hg19)   # use a GRCh38 exon table for GRCh38 data\ncounts <- getBamCounts(bed.frame = exons, bam.files = bams, include.chr = TRUE)\nmat <- as.matrix(counts[, grep("bam", names(counts))])\nref <- select.reference.set(test.counts = mat[, 1], reference.counts = mat[, -1],\n                            bin.length = (counts$end - counts$start) / 1000)\nall <- new("ExomeDepth", test = mat[, 1],\n           reference = rowSums(mat[, ref$reference.choice, drop = FALSE]),\n           formula = "cbind(test, reference) ~ 1")\ncnv <- CallCNVs(all, transition.probability = 1e-4,\n                chromosome = counts$chromosome, start = counts$start,\n                end = counts$end, name = counts$exon)\nhead(cnv@CNV.calls)'}],
 sim:'covLab', simTitle:'Lab: depth, uniformity and what it costs', simIntro:'Set the mean target coverage, the capture uniformity (fold-80), duplicates and on-target rate. See how many target bases reach 20× and how much raw sequence that takes.',
 sims:{covLab}, anims:{capture,exomecnv},
 pitfalls:[
  {t:'Wrong BED or build',d:'Kit BEDs exist per version and genome build. A GRCh37 BED on GRCh38 data silently misses targets.'},
  {t:'Deduplicating amplicons',d:'Every amplicon read starts at the same position; marking duplicates deletes your data.'},
  {t:'Primer-binding SNPs',d:'A variant under a primer causes allele dropout: a heterozygote looks homozygous. Use overlapping amplicons.'},
  {t:'Reporting negatives without coverage',d:'"No pathogenic variant" only holds where coverage was adequate. Report gaps.'},
  {t:'Exome CNVs from mismatched references',d:'Reference samples must share kit, batch and pipeline; otherwise capture differences look like CNVs.'},
  {t:'Paralogous genes',d:'PMS2, SMN1, CYP2D6 and others need special methods or orthogonal assays.'}],
 practice:{intro:'Exomes are cheap and partial. The analysis risk is almost entirely about what the capture did not cover and about how a long candidate list is narrowed without discarding the answer.',dos:['<b>Know your capture kit\'s target BED and its version</b>, and compute coverage against it rather than against the whole genome.','<b>Report the fraction of the target above 10× and 20×, and per-gene coverage for the genes in the clinical question.</b>','<b>Sequence deep enough</b>: 100× mean on target is a common minimum, and uniformity matters more than the mean.','<b>Use a panel of normals or a matched-capture reference set</b> for exome CNV calling (ExomeDepth, GATK gCNV, CNVkit) — exome CNV calling without controls from the same kit is not reliable.','<b>Apply inheritance models explicitly</b> (de novo, recessive, compound heterozygous, X-linked) rather than filtering by frequency alone, and phase compound heterozygotes with parental data where possible.','<b>Classify with ACMG/AMP criteria and record each criterion applied</b>, not just the final tier.','<b>Consider the non-coding and structural explanations before calling a case unsolved</b>: deep intronic splice variants, repeat expansions, mitochondrial variants, mosaicism and CNVs are common causes of exome-negative cases.','<b>Use phenotype-driven prioritisation</b> (HPO terms with Exomiser or similar) rather than scanning a gene list by eye.','<b>Keep the raw BAM for reanalysis.</b> Periodic reanalysis of exome-negative cases against updated gene–disease knowledge solves a meaningful fraction of them.'],donts:['<b>Don\'t assume the exome covers the exome.</b> Capture kits miss GC-rich first exons, some clinically important genes, and UTRs entirely.','<b>Don\'t filter at a single population frequency threshold</b> without checking the expected disease prevalence and inheritance mode — a recessive founder variant can be common in the relevant population.','<b>Don\'t rely on an in-silico pathogenicity score as evidence of pathogenicity.</b> These are weak, correlated with each other, and explicitly supporting-level evidence in ACMG.','<b>Don\'t filter out synonymous and intronic variants reflexively</b> — splice effects live there, and splice predictors (SpliceAI) now make them checkable.','<b>Don\'t report a variant of uncertain significance as if it explained the phenotype</b>, and don\'t let a VUS drive clinical action.','<b>Don\'t call CNVs from exome data without stating the limits</b> — single-exon events are unreliable, and breakpoints are not resolved.','<b>Don\'t ignore the possibility of mosaicism</b> in sporadic disease; low allele fraction variants are filtered out by default settings.','<b>Don\'t use a different capture kit mid-project</b> and compare coverage or CNVs across the change.'],recovery:[{s:'A disease gene has poor coverage across all samples',c:'The kit does not target it well — often GC-rich exon 1, or a gene with a pseudogene.',f:'Add a targeted fill-in assay (Sanger, amplicon or a small panel) and state the gap in the report. Choose a different kit next time if the gene matters.'},{s:'Hundreds of candidate variants survive filtering',c:'Frequency filter too loose, or no phenotype weighting applied.',f:'Apply inheritance model, segregation and HPO-driven ranking. If the candidate list is still long, the limiting factor is usually missing family data, not the filter.'},{s:'No candidate at all in a clinically convincing case',c:'The causal variant is outside the exome, structural, repeat-mediated, mitochondrial, mosaic, or in a gene not yet linked to disease.',f:'Escalate to genome sequencing, RNA-seq for splice effects, or a repeat-expansion assay — and schedule reanalysis in 12–18 months.'},{s:'A de novo variant that is absent on re-examination of the parental BAMs',c:'Low parental coverage at that site, so absence was never established.',f:'Check parental depth at the exact position; confirm by Sanger in all three before reporting de novo status.'},{s:'CNV calls differ completely between tools',c:'Exome CNV calling depends heavily on the reference set and on coverage normalisation.',f:'Use a panel of normals from the same kit and batch, require agreement between two methods, and confirm clinically relevant calls by MLPA or array.'},{s:'Compound heterozygous call with no parental data',c:'Phase is unknown — the two variants may be on the same allele.',f:'Phase with read-backed phasing if the variants are close, or with parental sequencing. Report the phase status explicitly.'}],rules:'<b>An exome report should state what was not covered as prominently as what was found.</b> A negative result is only meaningful inside a declared callable region.'},
 quiz:[
  {q:'Why are duplicates not removed in amplicon sequencing?',o:['They have low quality','All reads of an amplicon start and end at the same positions by design','They are off-target','Aligners ignore them'],a:1,why:'Position-based duplicate marking would flag almost every read; use UMIs if you need molecule counts.'},
  {q:'A fold-80 base penalty of 2.5 means…',o:['80% on-target','Coverage is uneven: you need 2.5× more sequencing to bring 80% of bases to the mean','2.5% duplicates','A 2.5 kb insert'],a:1,why:'It measures uniformity; 1.0 would be perfectly even.'},
  {q:'Why pad target intervals by ~100 bp when calling?',o:['To speed up calling','To include splice-region variants and flanking reads that support calls at exon edges','To increase duplicates','To remove off-target reads'],a:1,why:'Canonical splice sites and nearby variants fall just outside exon boundaries.'},
  {q:'How do exome CNV callers infer copy number?',o:['From split reads','By comparing each exon\'s depth with a matched reference set of samples','From allele frequencies only','From MAPQ'],a:1,why:'Capture bias is exon-specific, so comparison with similar samples is essential.'},
  {q:'Which is poorly assessed by exome sequencing?',o:['Missense SNVs in coding exons','Deep intronic variants and repeat expansions','Stop-gain variants','Frameshift indels'],a:1,why:'They lie outside capture targets or beyond short-read reach.'},
  {q:'A heterozygous SNP sits under an amplicon primer. What can happen?',o:['Higher coverage','Allele dropout — the sample looks homozygous','Index hopping','Poly-G tails'],a:1,why:'The primer fails to bind one allele, so only the other is amplified.'}],
 resources:[
  {t:'GATK: germline short variants in exomes',u:'https://gatk.broadinstitute.org/hc/en-us/articles/360035535932-Germline-short-variant-discovery-SNPs-Indels-',d:'interval handling'},
  {t:'Picard CollectHsMetrics',u:'https://gatk.broadinstitute.org/hc/en-us/articles/360036856051-CollectHsMetrics-Picard',d:'metric definitions'},
  {t:'ExomeDepth',u:'https://cran.r-project.org/package=ExomeDepth',d:'exome CNV calling'},
  {t:'nf-core/sarek',u:'https://nf-co.re/sarek',d:'WES/WGS pipeline'},
  {t:'Exomiser',u:'https://github.com/exomiser/Exomiser',d:'phenotype-driven prioritisation'},
  {t:'WCS NGS course (target enrichment)',u:'https://github.com/WCSCourses/NGS_Bioinformatics_2025',d:'course materials'}]
});
})();
