/* Module: Cancer genomics & somatic variants */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: clonal evolution fish plot ---- */
function clonal(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const k=Math.min(1,(t%9000)/6000); const X=f=>60+f*680, top=60, H=230;
    const clones=[{n:'founder (truncal: TP53, APC)',c:'var(--C)',s:0,grow:f=>Math.min(1,f*2.2)},{n:'subclone A (KRAS)',c:'var(--A)',s:0.25,grow:f=>Math.max(0,Math.min(0.62,(f-0.25)*1.6)),par:0},{n:'subclone B (after therapy: resistance)',c:'var(--T)',s:0.6,grow:f=>Math.max(0,Math.min(0.35,(f-0.6)*1.4)),par:1}];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">A tumour is a family tree of clones</text>`;
    const N=60; clones.forEach((cl,ci)=>{ const up=[],dn=[]; for(let i=0;i<=N;i++){ const f=i/N; if(f>k) break; const w=cl.grow(f); if(w<=0&&ci>0) continue; const par=ci===0?1:clones[cl.par].grow(f); const width=ci===0?w:w*par; const cy=top+H/2+(ci===2?20:ci===1?-10:0)*w; up.push(`${X(f)},${cy-width*H/2}`); dn.unshift(`${X(f)},${cy+width*H/2}`); }
      if(up.length>1) g+=`<path d="M${up.join(' L')} L${dn.join(' L')} Z" fill="${cl.c}" opacity="${0.35+ci*0.2}"/>`; });
    g+=`<line x1="${X(0.55)}" x2="${X(0.55)}" y1="${top-6}" y2="${top+H+6}" stroke="var(--ink)" stroke-dasharray="5 4"/><text x="${X(0.55)}" y="${top+H+24}" text-anchor="middle" font-size="12.5" fill="var(--ink)">treatment</text>`;
    clones.forEach((cl,i)=>g+=`<rect x="${60+i*240}" y="320" width="12" height="12" rx="3" fill="${cl.c}"/><text x="${78+i*240}" y="331" font-size="12.5" fill="var(--ink)">${cl.n}</text>`);
    g+=`<text x="740" y="${top+H+24}" text-anchor="end" font-size="12.5" fill="var(--mute)">time →</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- VAF model ---- */
function vafmodel(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Tumour purity <output id="vpo"></output></span><input type="range" id="vp" min="0.05" max="1" step="0.05" value="0.6"></label>
   <label><span>Tumour copy number at the locus <output id="vco"></output></span><input type="range" id="vc" min="1" max="6" value="2"></label>
   <label><span>Mutated copies (multiplicity) <output id="vmo"></output></span><input type="range" id="vm" min="1" max="6" value="1"></label>
   <label><span>Cancer-cell fraction (clonality) <output id="vfo"></output></span><input type="range" id="vf" min="0.05" max="1" step="0.05" value="1"></label></div>
   <div><div class="stats" id="vst"></div><p class="verdict" id="vv"></p><p class="note">VAF = p·CCF·m / (p·CN_t + 2·(1−p)). Purity and copy number come from callers such as FACETS, ASCAT, PURPLE or Sequenza; CCF clustering (PyClone-VI) then separates clonal from subclonal mutations.</p></div></div>`);
  const paint=()=>{ const p=+R.$('#vp',el).value, cn=+R.$('#vc',el).value; const mI=R.$('#vm',el); if(+mI.value>cn) mI.value=cn; const m=+mI.value, f=+R.$('#vf',el).value;
    R.$('#vpo',el).textContent=Math.round(p*100)+'%'; R.$('#vco',el).textContent=cn; R.$('#vmo',el).textContent=m; R.$('#vfo',el).textContent=Math.round(f*100)+'%';
    const vaf=p*f*m/(p*cn+2*(1-p)); R.$('#vst',el).innerHTML=`<div class="stat"><b>${(vaf*100).toFixed(1)}%</b><span>expected VAF</span></div><div class="stat"><b>${Math.round(30/Math.max(vaf,0.001))}×</b><span>depth for ~30 alt reads</span></div>`;
    R.$('#vv',el).innerHTML=vaf<0.05?'Low VAF: easily mistaken for an artefact; requires deep sequencing and a good panel of normals.':m===cn&&cn>1?'All copies mutated: typical of a mutation followed by loss of the wild-type allele (LOH) and duplication — e.g. TP53.':'A clonal heterozygous mutation in a diploid region of a 100%-pure tumour would sit at 50%; purity and copy number move it.'; };
  R.$$('input',el).forEach(i=>i.oninput=paint); paint();
}

/* ---- lab: VAF histogram and subclones ---- */
function vafLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Purity <output></output></span><input type="range" id="lp" min="0.1" max="1" step="0.05" value="0.7"></label>
   <label><span>Sequencing depth <output></output></span><input type="range" id="ld" min="30" max="500" step="10" value="80"></label>
   <label><span>Subclone cancer-cell fraction <output></output></span><input type="range" id="ls" min="0.1" max="0.9" step="0.05" value="0.35"></label>
   <label><span>Mutations in subclone <output></output></span><input type="range" id="ln" min="0" max="400" step="10" value="150"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="lg" style="min-height:0;width:18px;height:18px"> Tumour-only: leave germline variants in</label>
   <button id="lr">Resample</button>
   <p class="note">500 clonal heterozygous mutations in diploid regions plus a subclone. Reads are sampled binomially at the chosen depth. Tumour-only runs without a matched normal let germline SNPs (≈ 50%) leak in.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="lpl"></svg></div><div class="stats" id="lst"></div><div class="verdict" id="lv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='ld'?i.value+'×':i.id==='ln'?i.value:Math.round(i.value*100)+'%'; i.addEventListener('input',f); f();});
  let seed=1;
  const paint=()=>{ const p=+R.$('#lp',el).value, d=+R.$('#ld',el).value, ccf=+R.$('#ls',el).value, ns=+R.$('#ln',el).value, germ=R.$('#lg',el).checked; const rnd=R.rng(seed*17);
    const binom=(n,q)=>{ if(n<60){let k=0;for(let i=0;i<n;i++) if(rnd()<q)k++;return k;} return Math.max(0,Math.min(n,Math.round(n*q+R.gauss(rnd)*Math.sqrt(n*q*(1-q))))); };
    const muts=[]; const add=(n,v,c)=>{ for(let i=0;i<n;i++){ const dp=Math.max(5,Math.round(d*Math.exp(R.gauss(rnd)*0.25))); const a=binom(dp,v); if(a>=3) muts.push({vaf:a/dp,c}); } };
    add(500,p/2,'clonal'); add(ns,p*ccf/2,'sub'); if(germ) add(600,0.5,'germ');
    const bins=new Array(50).fill(0).map(()=>({clonal:0,sub:0,germ:0})); muts.forEach(m=>bins[Math.min(49,Math.floor(m.vaf*50))][m.c]++);
    const mx=Math.max(...bins.map(b=>b.clonal+b.sub+b.germ),1);
    const svg=R.$('#lpl',el), W=svg.parentNode.clientWidth||520, H=280; const bw=(W-50)/50, Y=v=>H-30-v/mx*(H-60);
    let g=`<text x="40" y="14" font-size="12.5" fill="var(--mute)">Variant allele fraction histogram (called somatic mutations)</text>`;
    bins.forEach((b,i)=>{ let y=H-30; [['clonal','var(--C)'],['sub','var(--A)'],['germ','var(--G)']].forEach(([k,c])=>{ const h=b[k]/mx*(H-60); if(h>0){ g+=`<rect x="${40+i*bw}" y="${y-h}" width="${bw-1}" height="${h}" fill="${c}" opacity=".85"/>`; y-=h; } }); });
    [0,0.25,0.5,0.75,1].forEach(v=>g+=`<text x="${40+v*50*bw}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`);
    g+=`<line x1="${40+p/2*50*bw}" x2="${40+p/2*50*bw}" y1="24" y2="${H-30}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${44+p/2*50*bw}" y="34" font-size="12" fill="var(--ink)">purity/2</text>`;
    g+=`<g font-size="12"><rect x="${W-250}" y="22" width="10" height="10" fill="var(--C)"/><text x="${W-236}" y="31" fill="var(--ink)">clonal</text><rect x="${W-180}" y="22" width="10" height="10" fill="var(--A)"/><text x="${W-166}" y="31" fill="var(--ink)">subclonal</text><rect x="${W-96}" y="22" width="10" height="10" fill="var(--G)"/><text x="${W-82}" y="31" fill="var(--ink)">germline</text></g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const sep=Math.abs(p/2-p*ccf/2)/Math.sqrt((p/2)*(1-p/2)/d);
    R.$('#lst',el).innerHTML=`<div class="stat"><b>${(p/2*100).toFixed(0)}%</b><span>clonal VAF peak</span></div><div class="stat"><b>${(p*ccf/2*100).toFixed(0)}%</b><span>subclonal VAF peak</span></div><div class="stat"><b>${sep.toFixed(1)}</b><span>peak separation (SDs)</span></div><div class="stat"><b>${muts.length}</b><span>mutations called</span></div>`;
    let v=''; if(sep<3) v+='<b>Peaks overlap:</b> at this depth binomial noise blurs clonal and subclonal mutations. Sequence deeper or use multi-region sampling to resolve the clonal structure. ';
    if(p<0.3) v+='Low purity compresses everything toward 0 — many subclonal mutations fall below detection. ';
    if(germ) v+='Germline variants form a peak at 50% regardless of purity. Without a matched normal, filter with gnomAD and a panel of normals, and expect some rare germline variants to remain (a privacy and reporting issue too). ';
    if(!v) v='Two clear peaks: clonal at purity/2, subclonal lower. Clustering cancer-cell fractions (PyClone-VI, after copy-number correction) formalises this.';
    R.$('#lv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#lr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#lpl',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'somatic', title:'Cancer genomics & somatic variants', short:'Somatic variants', track:'Genomics', color:'var(--T)', level:'Advanced', time:'≈ 5 hours', hero:'clonal',
 tagline:'Find the mutations a tumour acquired: tumour–normal calling with Mutect2, purity and copy number, structural variants, mutational signatures, TMB and MSI, clonal architecture and clinical interpretation.',
 overview:`<p>A tumour's genome differs from the patient's germline by somatic SNVs, indels, copy-number changes and rearrangements. Calling them is harder than germline calling: tumours are <b>impure</b> (mixed with normal cells), <b>aneuploid</b> (copy number shifts allele fractions), <b>heterogeneous</b> (subclones carry mutations at low fractions) and often <b>FFPE-damaged</b>. The standard is to sequence the tumour and a matched normal (usually blood) and ask what is present in the tumour only.</p>
 <p>Outputs feed diagnosis and treatment: actionable drivers (EGFR, BRAF, KRAS G12C), tumour mutational burden and microsatellite instability for immunotherapy, homologous-recombination deficiency for PARP inhibitors, and signatures that reveal the mutational processes at work.</p>`,
 objectives:['Design tumour–normal sequencing and choose depth','Call somatic SNVs/indels with Mutect2 and filter artefacts (FFPE, orientation bias, contamination)','Estimate purity, ploidy and allele-specific copy number','Interpret VAF through purity, copy number and clonality','Call somatic SVs, compute TMB/MSI/HRD and mutational signatures','Classify variants with AMP/ASCO/CAP tiers and OncoKB'],
 concepts:[
  {title:'Tumour–normal design',html:`<ul><li><b>Matched normal</b> removes germline variants and individual artefacts. Tumour-only calling needs a large panel of normals (PoN) and population databases, and still lets rare germline variants through.</li>
  <li><b>Depth</b>: WGS ~60–100× tumour / 30–40× normal; exomes ~150–300× tumour; panels 500–1000×+ (more for low-purity samples).</li>
  <li><b>Sample quality</b>: pathologist-estimated tumour content; FFPE causes C&gt;T deamination artefacts and short inserts; fresh-frozen is cleaner.</li>
  <li><b>Normal contamination by tumour</b> (e.g. leukaemia in blood normals) makes callers reject real mutations — use skin, saliva or sorted cells when needed.</li></ul>`},
  {title:'Allele fraction, purity and copy number',anim:'vafmodel',caption:'Change purity, copy number, multiplicity and clonality and watch the expected VAF.',html:`<p>A clonal heterozygous mutation in a pure diploid tumour has VAF 50%. Normal-cell contamination dilutes it, copy-number gains or losses move it, and subclonal mutations sit lower. Allele-specific copy-number tools (FACETS, ASCAT, PURPLE, Sequenza) jointly fit read depth and B-allele frequencies of heterozygous germline SNPs to estimate purity, ploidy and the copy number of each allele — including <b>LOH</b> and <b>whole-genome doubling</b>.</p>`},
  {title:'Calling and filtering somatic mutations',html:`<p><b>Mutect2</b> (GATK) is the most widely used caller; Strelka2, VarDict, and DeepSomatic are alternatives (ensembles of two or more raise precision). The GATK flow:</p>
  <ol><li>Call with tumour and normal, a germline resource (gnomAD AF) and a panel of normals.</li><li><code>LearnReadOrientationModel</code> on F1R2 counts to catch FFPE and oxidation (G&gt;T) orientation artefacts.</li><li><code>GetPileupSummaries</code> + <code>CalculateContamination</code> for cross-sample contamination and tumour segmentation.</li><li><code>FilterMutectCalls</code> applies all models and an FDR-like threshold.</li></ol>
  <p>Then annotate (VEP, OncoKB, CIViC, COSMIC) and review key calls in IGV: strand balance, read position, mapping quality, support in the normal.</p>`},
  {title:'Structural variants and copy number',html:`<p>Somatic SVs (Manta, GRIDSS2 + GRIPSS, SvABA, DELLY somatic mode) reveal gene fusions (EML4–ALK, TMPRSS2–ERG), amplifications (ERBB2, MYC) and complex events — <b>chromothripsis</b> (shattered chromosomes) and extrachromosomal DNA. Long reads resolve complex rearrangements far better. Copy-number profiles reveal arm-level gains and losses, focal amplifications and deep deletions (CDKN2A).</p>`},
  {title:'Mutational signatures, TMB, MSI and HRD',html:`<p>Each mutational process leaves a pattern in the 96 trinucleotide contexts (C&gt;A, C&gt;G, C&gt;T, T&gt;A, T&gt;C, T&gt;G × flanking bases). COSMIC signatures include <b>SBS1</b> (clock-like deamination), <b>SBS4</b> (tobacco), <b>SBS7</b> (UV), <b>SBS2/13</b> (APOBEC), <b>SBS3</b> (HR deficiency), and mismatch-repair signatures. SigProfilerExtractor and MutationalPatterns fit or extract them.</p>
  <ul><li><b>TMB</b>: somatic coding mutations per Mb; definitions differ by panel — harmonise before comparing.</li><li><b>MSI</b>: indel instability at microsatellites (MSIsensor2/MSIsensor-pro, MANTIS) predicts response to checkpoint inhibitors.</li><li><b>HRD</b>: scars such as LOH, telomeric imbalance and large-scale transitions, or CHORD/HRDetect classifiers — predicting PARP-inhibitor benefit.</li></ul>`},
  {title:'Clonality and interpretation',html:`<p>Convert VAF to cancer-cell fraction using purity and local copy number, then cluster (PyClone-VI, DPClust) to infer clones; phylogenies across regions or time points (CITUP, PhylogicNDT) show which drivers are truncal — the best therapeutic targets — and which arose later.</p>
  <p><b>Clinical interpretation</b> uses the AMP/ASCO/CAP four-tier system (Tier I strong clinical significance … Tier IV benign) and knowledge bases (OncoKB levels, CIViC, ClinGen somatic). Germline findings in cancer predisposition genes (BRCA1/2, Lynch genes) uncovered by tumour–normal sequencing need consent-aware reporting and genetic counselling.</p>`}
 ],
 workflow:{title:'Tumour–normal WGS/WES (GATK somatic)',steps:[
  {phase:'wet',name:'Tumour & normal samples',tools:'pathology review',in:'Tumour + blood',out:'DNA pair',what:'Estimate tumour content, extract DNA from tumour (FFPE or frozen) and matched normal.',qc:'Tumour content ≥ 20–30%; DNA integrity.'},
  {phase:'raw',name:'Sequence the pair',tools:'Illumina',in:'DNA pair',out:'FASTQ pair',what:'Tumour deeper than normal.'},
  {phase:'pre',name:'Align, dedup, BQSR',tools:'bwa-mem2, GATK',in:'FASTQ pair',out:'BAM pair',what:'Identical preprocessing for both samples.'},
  {phase:'qc',name:'Sample QC',tools:'somalier, CalculateContamination',in:'BAM pair',out:'QC metrics',what:'Confirm tumour and normal come from the same person; estimate contamination.',qc:'Relatedness ≈ 1 between pair; contamination < 2%.'},
  {phase:'core',name:'Call SNVs/indels',tools:'Mutect2',in:'BAM pair',out:'Unfiltered VCF',what:'Joint tumour–normal calling with germline resource and panel of normals.',cmd:'gatk Mutect2 -R GRCh38.fa -I tumour.bam -I normal.bam -normal NORMAL_SM \\\n  --germline-resource af-only-gnomad.hg38.vcf.gz --panel-of-normals pon.vcf.gz \\\n  --f1r2-tar-gz f1r2.tar.gz -O unfiltered.vcf.gz'},
  {phase:'core',name:'Filter artefacts',tools:'LearnReadOrientationModel, FilterMutectCalls',in:'Unfiltered VCF',out:'Filtered VCF',what:'Orientation bias, contamination, germline, strand and position artefacts.',cmd:'gatk LearnReadOrientationModel -I f1r2.tar.gz -O ro-model.tar.gz\ngatk GetPileupSummaries -I tumour.bam -V common_biallelic.vcf.gz -L common_biallelic.vcf.gz -O t.pileups.table\ngatk CalculateContamination -I t.pileups.table -tumor-segmentation segs.table -O contam.table\ngatk FilterMutectCalls -R GRCh38.fa -V unfiltered.vcf.gz --ob-priors ro-model.tar.gz \\\n  --contamination-table contam.table --tumor-segmentation segs.table -O filtered.vcf.gz'},
  {phase:'core',name:'Copy number & purity',tools:'FACETS, ASCAT, PURPLE',in:'BAM pair',out:'Allele-specific CN',what:'Purity, ploidy, segment copy numbers, LOH.'},
  {phase:'core',name:'Structural variants',tools:'Manta, GRIDSS2',in:'BAM pair',out:'SV VCF',what:'Somatic rearrangements, fusions, amplicon structures.'},
  {phase:'down',name:'Annotate drivers',tools:'VEP, OncoKB, CIViC',in:'Filtered VCF',out:'Annotated calls',what:'Consequences, hotspots, actionability.'},
  {phase:'down',name:'Signatures & biomarkers',tools:'SigProfiler, MSIsensor, CHORD',in:'Annotated calls',out:'TMB, MSI, HRD, SBS',what:'Mutational processes and genomic biomarkers.'},
  {phase:'down',name:'Clonality',tools:'PyClone-VI',in:'Allele-specific CN',out:'Clones',what:'CCF clustering, truncal vs subclonal drivers.'},
  {phase:'out',name:'Molecular tumour board report',tools:'AMP/ASCO/CAP tiers',in:'Clones',out:'Report',what:'Tiered variants, biomarkers, trial options, germline findings with counselling.'}]},
 codeIntro:'Production pipelines: <a href="https://nf-co.re/sarek" target="_blank" rel="noopener">nf-core/sarek</a> (Mutect2, Strelka2, Manta, ASCAT, CNVkit, MSIsensor) and the Hartwig toolkit (PURPLE, GRIDSS, LINX).',
 code:[
  {title:'Panel of normals from normal samples',lang:'bash',code:'for n in normals/*.bam; do\n  gatk Mutect2 -R GRCh38.fa -I "$n" --max-mnp-distance 0 -O "${n%.bam}.pon.vcf.gz"\ndone\ngatk GenomicsDBImport -R GRCh38.fa -L targets.interval_list \\\n  --genomicsdb-workspace-path pon_db $(for v in normals/*.pon.vcf.gz; do echo -V $v; done)\ngatk CreateSomaticPanelOfNormals -R GRCh38.fa -V gendb://pon_db \\\n  --germline-resource af-only-gnomad.hg38.vcf.gz -O pon.vcf.gz'},
  {title:'Purity and copy number with FACETS (R)',lang:'r',code:'library(facets)\n# snp-pileup -g -q15 -Q20 -P100 -r25,0 common_snps.vcf.gz out.csv.gz normal.bam tumour.bam\nrc <- readSnpMatrix("out.csv.gz")\nxx <- preProcSample(rc, gbuild = "hg38")\noo <- procSample(xx, cval = 150)\nfit <- emcncf(oo)\nc(purity = fit$purity, ploidy = fit$ploidy)\nplotSample(x = oo, emfit = fit)'},
  {title:'Mutational signatures in R',lang:'r',code:'library(MutationalPatterns); library(BSgenome.Hsapiens.UCSC.hg38)\nvcfs <- read_vcfs_as_granges(vcf_files, sample_names, "BSgenome.Hsapiens.UCSC.hg38")\nmat <- mut_matrix(vcfs, ref_genome = "BSgenome.Hsapiens.UCSC.hg38")   # 96 x samples\nplot_96_profile(mat[, 1:2])\ncosmic <- get_known_signatures(muttype = "snv", genome = "GRCh38")\nfit <- fit_to_signatures_strict(mat, cosmic, max_delta = 0.004)\nplot_contribution(fit$fit_res$contribution)'},
  {title:'TMB from a filtered VCF',lang:'bash',code:'# coding, PASS, VAF >= 5%, depth >= 50, not in gnomAD > 0.1%\nbcftools view -f PASS filtered.vep.vcf.gz \\\n | bcftools +split-vep -s worst -c Consequence,gnomADe_AF \\\n | bcftools view -i \'FMT/AF[0:0]>=0.05 && FMT/DP[0]>=50 && (gnomADe_AF<0.001 || gnomADe_AF=".") && Consequence~"missense|stop|frameshift|inframe|splice"\' \\\n | bcftools view -H | wc -l\n# divide by the callable coding Mb of your panel or exome'}],
 sim:'vafLab', simTitle:'Lab: read clonal structure from allele fractions', simIntro:'A simulated tumour with clonal mutations and one subclone. Adjust purity, depth and the subclone\'s cancer-cell fraction; switch to tumour-only mode to see germline variants contaminate the call set.',
 sims:{vafLab}, anims:{clonal,vafmodel},
 pitfalls:[
  {t:'FFPE deamination',d:'C>T at low VAF in FFPE samples is often artefact. Use orientation-bias models, UDG treatment and caution with low-VAF C>T.'},
  {t:'Tumour-in-normal contamination',d:'Haematological cancers in blood normals make callers discard real mutations; choose a clean normal source.'},
  {t:'Ignoring purity and ploidy',d:'Reading VAF as clonality without copy number misclassifies clonal mutations in amplified or LOH regions.'},
  {t:'Comparing TMB across assays',d:'Panel size, filters and germline handling change TMB; use harmonised definitions.'},
  {t:'Germline findings',d:'Tumour–normal sequencing can reveal cancer-predisposition variants; plan consent and counselling.'},
  {t:'Single biopsy = whole tumour',d:'Heterogeneity means one region may miss subclonal drivers; consider multi-region or ctDNA.'}],
 quiz:[
  {q:'A clonal heterozygous mutation in a diploid region of a 40%-pure tumour has expected VAF…',o:['50%','40%','20%','10%'],a:2,why:'VAF = purity × 1 / 2 = 0.4 / 2 = 20%.'},
  {q:'Why sequence a matched normal?',o:['To increase depth','To remove germline variants and individual artefacts from the somatic call set','To estimate TMB','To call SVs only'],a:1,why:'Anything present in the normal is not somatic.'},
  {q:'What does LearnReadOrientationModel address?',o:['Duplicates','Strand-orientation artefacts such as FFPE deamination and oxidation','Sample swaps','Copy number'],a:1,why:'Artefacts arising before library prep show F1R2/F2R1 orientation bias.'},
  {q:'Signature SBS4 dominating a lung tumour suggests…',o:['UV exposure','Tobacco smoking','APOBEC activity','Mismatch-repair deficiency'],a:1,why:'SBS4 is the tobacco-smoking signature.'},
  {q:'Two VAF peaks at 35% and 12% in a 70%-pure tumour most likely indicate…',o:['Two tumours','A clonal population and a subclone at ~35% CCF','Germline variants','Contamination'],a:1,why:'Clonal at purity/2 = 35%; 12% corresponds to CCF ≈ 0.34.'},
  {q:'Which biomarker predicts benefit from immune checkpoint inhibitors?',o:['ERBB2 amplification only','MSI-high status (and high TMB)','HRD score only','KRAS G12C'],a:1,why:'MSI-H/dMMR tumours carry many neoantigens and respond to checkpoint blockade.'}],
 resources:[
  {t:'GATK somatic short variant discovery',u:'https://gatk.broadinstitute.org/hc/en-us/articles/360035894731-Somatic-short-variant-discovery-SNVs-Indels-',d:'Mutect2 best practice'},
  {t:'nf-core/sarek',u:'https://nf-co.re/sarek',d:'tumour–normal pipeline'},
  {t:'COSMIC mutational signatures',u:'https://cancer.sanger.ac.uk/signatures/',d:'SBS, DBS, ID, CN signatures'},
  {t:'OncoKB',u:'https://www.oncokb.org/',d:'precision oncology knowledge base'},
  {t:'CIViC',u:'https://civicdb.org/',d:'community clinical interpretations'},
  {t:'Hartwig Medical Foundation tools',u:'https://github.com/hartwigmedical/hmftools',d:'PURPLE, LINX, SAGE, GRIDSS'}]
});
})();
