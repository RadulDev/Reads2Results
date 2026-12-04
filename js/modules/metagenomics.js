/* Module: Metagenomics (16S & shotgun) */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const TAX=['Bacteroides','Prevotella','Faecalibacterium','Bifidobacterium','Escherichia','Akkermansia','Lactobacillus','Roseburia'];
const TC=['var(--C)','var(--A)','var(--G)','var(--T)','#8e6bd8','#1aa7a0','#d6609a','#7a8b2c'];

/* ---- hero: amplicon vs shotgun ---- */
function mgHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let mode='amp', t=0; const rnd=R.rng(12);
  const bugs=Array.from({length:26},(_,i)=>({x:60+rnd()*300,y:80+rnd()*200,t:i%8,a:rnd()*6.28}));
  const bar=R.h(`<div class="filters" style="margin:0 0 6px"><button class="on" data-m="amp">16S amplicon</button><button data-m="shot">Shotgun</button></div>`); el.prepend(bar);
  const draw=()=>{ let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${mode==='amp'?'Amplify one marker gene: who is there?':'Sequence all DNA: who is there and what can they do?'}</text>`;
    bugs.forEach(b=>{ const x=b.x+Math.sin(t/900+b.a)*4, y=b.y+Math.cos(t/1100+b.a)*4; g+=`<rect x="${x-16}" y="${y-8}" width="32" height="16" rx="8" fill="${TC[b.t]}" opacity=".3" stroke="${TC[b.t]}"/>`; if(mode==='amp') g+=`<rect x="${x-5}" y="${y-3}" width="10" height="6" rx="2" fill="${TC[b.t]}"/>`; else for(let k=0;k<4;k++) g+=`<rect x="${x-13+k*7}" y="${y-2}" width="5" height="4" rx="1" fill="${TC[b.t]}"/>`; });
    g+=`<text x="210" y="320" text-anchor="middle" font-size="12.5" fill="var(--mute)">sample: stool, soil, water, skin…</text>`;
    if(mode==='amp'){ g+=`<g transform="translate(420,70)"><text font-size="13" font-weight="700" fill="var(--ink)">16S rRNA gene (~1,500 bp)</text>`; for(let i=0;i<9;i++) g+=`<rect x="${i*38}" y="16" width="${i%2?34:34}" height="20" rx="3" fill="${i%2?'var(--T)':'var(--panel2)'}" opacity="${i%2?.75:1}"/>`;
      g+=`<text x="0" y="56" font-size="12" fill="var(--mute)">grey = conserved (primer sites), red = variable regions V1–V9</text><rect x="114" y="70" width="80" height="20" rx="4" fill="var(--A)"/><text x="154" y="85" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">V3–V4</text><text x="0" y="116" font-size="12.5" fill="var(--ink)">PCR the V3–V4 region → ASVs → taxonomy</text><text x="0" y="138" font-size="12.5" fill="var(--mute)">cheap, works on low biomass; genus level,</text><text x="0" y="156" font-size="12.5" fill="var(--mute)">no functions, primer and copy-number bias</text><text x="0" y="186" font-size="12.5" fill="var(--mute)">ITS for fungi · 18S for eukaryotes</text></g>`; }
    else { g+=`<g transform="translate(420,70)"><text font-size="13" font-weight="700" fill="var(--ink)">Random fragments of every genome</text>`; for(let i=0;i<40;i++) g+=`<rect x="${(i%8)*42}" y="${16+Math.floor(i/8)*16}" width="36" height="9" rx="3" fill="${TC[(i*7)%8]}" opacity=".85"/>`;
      g+=`<text x="0" y="116" font-size="12.5" fill="var(--ink)">taxonomy to species/strain + genes and pathways</text><text x="0" y="138" font-size="12.5" fill="var(--mute)">assemble genomes (MAGs) from the community</text><text x="0" y="156" font-size="12.5" fill="var(--mute)">needs more depth; host DNA must be removed</text><text x="0" y="186" font-size="12.5" fill="var(--mute)">viruses, plasmids and AMR genes visible too</text></g>`; }
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();};
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- rarefaction ---- */
function rarefy(el){
  const svg=stage(el,'0 0 800 300',260); let t=0;
  const comm=[{n:'Gut (rich)',S:320,a:0.9,c:'var(--A)'},{n:'Skin',S:120,a:1.2,c:'var(--C)'},{n:'Low-biomass (with contaminants)',S:60,a:1.6,c:'var(--T)'}];
  const draw=()=>{ const k=Math.min(1,(t%8000)/5000); let g=`<text x="20" y="26" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">Rarefaction: how many taxa do you find as you sequence more?</text>`;
    g+=`<line x1="60" x2="760" y1="260" y2="260" stroke="var(--line)"/><line x1="60" x2="60" y1="40" y2="260" stroke="var(--line)"/><text x="410" y="290" text-anchor="middle" font-size="12.5" fill="var(--mute)">reads sampled →</text><text x="22" y="150" transform="rotate(-90 22 150)" text-anchor="middle" font-size="12.5" fill="var(--mute)">observed taxa</text>`;
    comm.forEach((c,ci)=>{ let p=''; for(let i=0;i<=100*k;i++){ const n=i*600; const obs=c.S*(1-Math.exp(-n/(c.S*60*c.a))); p+=(i?' L':'M')+(60+i*7)+','+(260-obs/340*210); } g+=`<path d="${p}" fill="none" stroke="${c.c}" stroke-width="2.5"/><text x="600" y="${70+ci*22}" font-size="12.5" fill="${c.c}">${c.n}</text>`; });
    g+=`<text x="60" y="${280}" font-size="12" fill="var(--mute)">A plateau means depth is sufficient. Compare diversity at equal depth, or use estimators that handle unequal depth.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- lab: compositional data ---- */
function compLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Bloom of ${TAX[4]} in sample B <output></output></span><input type="range" id="cb" min="1" max="50" value="30"></label>
   <label><span>Total microbial load in B vs A <output></output></span><input type="range" id="cl" min="0.25" max="4" step="0.05" value="1"></label>
   <label><span>Sequencing depth (reads) <output></output></span><input type="range" id="cd" min="1000" max="100000" step="1000" value="20000"></label>
   <p class="note">Only ${TAX[4]} truly changes in sample B. Sequencing returns proportions (a closed composition), so watch what happens to the others on each scale.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="cp"></svg></div><div class="stats" id="cs"></div><div class="verdict" id="cv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='cd'?(+i.value).toLocaleString():i.value+'×'; i.addEventListener('input',f); f();});
  const base=[30,18,15,10,2,8,5,12];
  const paint=()=>{ const bl=+R.$('#cb',el).value, load=+R.$('#cl',el).value, depth=+R.$('#cd',el).value; const rnd=R.rng(3);
    const A=base.slice(), B=base.map((v,i)=>(i===4?v*bl:v)*load); const sA=A.reduce((a,b)=>a+b,0), sB=B.reduce((a,b)=>a+b,0);
    const draw=(abs,s)=>abs.map(v=>{ const p=v/s; return Math.max(0,Math.round(depth*p+R.gauss(rnd)*Math.sqrt(depth*p))); });
    const cA=draw(A,sA), cB=draw(B,sB); const rel=c=>{const s=c.reduce((a,b)=>a+b,0);return c.map(v=>v/s);};
    const clr=c=>{ const l=c.map(v=>Math.log(v+0.5)); const m=l.reduce((a,b)=>a+b,0)/l.length; return l.map(v=>v-m); };
    const rA=rel(cA), rB=rel(cB), zA=clr(cA), zB=clr(cB);
    const shannon=r=>-r.reduce((a,p)=>a+(p>0?p*Math.log(p):0),0);
    const svg=R.$('#cp',el), W=svg.parentNode.clientWidth||520, H=300; const bw=Math.min(70,(W-140)/2);
    let g=`<text x="10" y="14" font-size="12.5" fill="var(--mute)">Relative abundance (stacked)</text>`;
    [[rA,'A'],[rB,'B']].forEach(([r,lab],j)=>{ let y=H-30; const x=40+j*(bw+20); r.forEach((p,i)=>{ const h=p*(H-60); g+=`<rect x="${x}" y="${y-h}" width="${bw}" height="${h}" fill="${TC[i]}"/>`; y-=h; }); g+=`<text x="${x+bw/2}" y="${H-12}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${lab}</text>`; });
    const lx=40+2*(bw+20)+20; g+=`<text x="${lx}" y="14" font-size="12.5" fill="var(--mute)">log2 change B vs A, per taxon</text>`;
    const ch=TAX.map((n,i)=>({n,rel:Math.log2((rB[i]+1e-6)/(rA[i]+1e-6)),clr:(zB[i]-zA[i])/Math.LN2,abs:Math.log2(B[i]/A[i])}));
    const mx=Math.max(4,...ch.map(c=>Math.max(Math.abs(c.rel),Math.abs(c.abs),Math.abs(c.clr)))); const cw=W-lx-90; const X=v=>lx+80+cw/2+v/mx*cw/2;
    g+=`<line x1="${X(0)}" x2="${X(0)}" y1="22" y2="${H-24}" stroke="var(--line)"/>`;
    ch.forEach((c,i)=>{ const y=34+i*((H-60)/8); g+=`<text x="${lx+74}" y="${y+8}" text-anchor="end" font-size="12" fill="var(--ink)">${c.n}</text><circle cx="${X(c.abs)}" cy="${y+4}" r="5" fill="var(--ink)"/><circle cx="${X(c.rel)}" cy="${y+4}" r="5" fill="var(--T)" opacity=".8"/><circle cx="${X(c.clr)}" cy="${y+4}" r="5" fill="var(--C)" opacity=".8"/>`; });
    g+=`<g font-size="12"><circle cx="${lx+84}" cy="${H-10}" r="5" fill="var(--ink)"/><text x="${lx+92}" y="${H-6}" fill="var(--ink)">true absolute</text><circle cx="${lx+190}" cy="${H-10}" r="5" fill="var(--T)"/><text x="${lx+198}" y="${H-6}" fill="var(--ink)">relative</text><circle cx="${lx+260}" cy="${H-10}" r="5" fill="var(--C)"/><text x="${lx+268}" y="${H-6}" fill="var(--ink)">CLR</text></g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const others=ch.filter((c,i)=>i!==4); const falseDrop=others.filter(c=>c.rel<-0.3).length;
    R.$('#cs',el).innerHTML=`<div class="stat"><b>${shannon(rA).toFixed(2)} → ${shannon(rB).toFixed(2)}</b><span>Shannon diversity A → B</span></div><div class="stat"><b>${falseDrop} of 7</b><span>unchanged taxa that look "down" in relative data</span></div>`;
    R.$('#cv',el).innerHTML=falseDrop?`<b>Compositional artefact.</b> One taxon's bloom takes a bigger share of a fixed number of reads, so every other taxon appears to fall — though its absolute amount ${load===1?'did not change':'changed only with total load'}. CLR (log-ratios to the sample's geometric mean) is the right scale for compositional statistics (ANCOM-BC, ALDEx2), but only spike-ins, qPCR of 16S copies or flow-cytometry cell counts recover absolute change.`:`With a small bloom, relative abundances stay close to the truth. Increase the bloom or change total load to see the closure problem.`; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#cp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'metagenomics', title:'Metagenomics (16S & shotgun)', short:'Metagenomics', track:'Genomics', color:'var(--A)', level:'Intermediate', time:'≈ 5 hours', hero:'mgHero',
 tagline:'Profile microbial communities: amplicon ASVs with DADA2/QIIME 2, shotgun taxonomy and function, metagenome-assembled genomes, diversity, compositional statistics and the controls low-biomass work needs.',
 overview:`<p>Microbial communities — gut, soil, ocean, hospital surfaces — are mostly unculturable, so we read them by sequencing their DNA directly. <b>Amplicon sequencing</b> of a marker gene (16S rRNA for bacteria and archaea, ITS for fungi) answers "who is there?" cheaply. <b>Shotgun metagenomics</b> sequences all DNA, giving species- and strain-level taxonomy, genes and pathways, antimicrobial-resistance genes, viruses, and whole genomes reconstructed from the mixture (MAGs).</p>
 <p>The statistics are unusual: data are <b>compositional</b> (proportions of a whole), sparse, and sensitive to contamination when biomass is low. This module covers both routes and those pitfalls; for a single cultured organism, see the long-read module on assembling bacterial and fungal genomes.</p>`,
 objectives:['Choose between 16S/ITS amplicon and shotgun sequencing','Denoise amplicons into ASVs and assign taxonomy (DADA2, QIIME 2, SILVA)','Profile shotgun data taxonomically (Kraken2/Bracken, MetaPhlAn) and functionally (HUMAnN)','Assemble, bin and quality-check MAGs (MEGAHIT, MetaBAT2, CheckM2, GTDB-Tk)','Compute alpha/beta diversity and test differential abundance on compositional data','Use negative controls, mock communities and contamination removal'],
 concepts:[
  {title:'Study design and controls',html:`<ul><li><b>Collection & storage</b> change composition: freeze quickly or use stabilisers (e.g. OMNIgene, RNAlater); record time to freezing.</li>
  <li><b>Extraction bias</b>: Gram-positive bacteria need bead-beating; use one kit for the whole study.</li>
  <li><b>Negative controls</b> (extraction blanks, PCR blanks) at every step and in every batch — mandatory for low-biomass samples (blood, tissue, placenta), where reagent "kitome" contaminants can dominate. <code>decontam</code> removes taxa more prevalent in blanks or inversely correlated with DNA concentration.</li>
  <li><b>Positive controls</b>: mock communities (ZymoBIOMICS) of known composition measure bias and pipeline accuracy.</li>
  <li><b>Metadata</b>: diet, antibiotics, medications (e.g. metformin, PPIs) and transit time are major confounders of gut composition.</li></ul>`},
  {title:'Amplicon analysis: ASVs',html:`<p>Older pipelines clustered reads into 97% OTUs. <b>Amplicon sequence variants (ASVs)</b> from <b>DADA2</b> or Deblur model sequencing errors to infer exact biological sequences — reproducible across studies and finer than OTUs.</p>
  <ol><li>Remove primers (cutadapt); inspect quality and truncate reads where quality drops, keeping enough overlap to merge pairs.</li><li>Learn the error model, denoise, merge pairs, build the ASV table.</li><li>Remove chimeras (PCR artefacts joining two templates).</li><li>Assign taxonomy with a classifier trained on SILVA or GTDB (genus level is usually the reliable limit for V3–V4).</li><li>Build a phylogeny for UniFrac (QIIME 2, phyloseq).</li></ol>
  <p>16S gene copy number varies 1–15 per genome, so read share is not cell share. Functional prediction from 16S (PICRUSt2) is an inference, not a measurement.</p>`},
  {title:'Shotgun profiling: taxonomy and function',html:`<ul><li><b>Host removal</b>: map to the host genome (e.g. Bowtie2 against GRCh38/T2T) and discard; human DNA can be &gt; 90% in some samples.</li>
  <li><b>k-mer classification</b>: Kraken2 assigns reads to the lowest common ancestor in a database; <b>Bracken</b> re-estimates species abundances. Database choice (Standard, GTDB-based) changes results — report it.</li>
  <li><b>Marker genes</b>: MetaPhlAn 4 uses clade-specific markers — fewer false positives, relative abundances of known and "unknown" species-level genome bins.</li>
  <li><b>Function</b>: HUMAnN 3 maps reads to gene families (UniRef90) and MetaCyc pathways, stratified by species.</li>
  <li><b>Resistome</b>: AMR genes with CARD/RGI, AMRFinderPlus, or ResFinder.</li>
  <li><b>Depth</b>: ~5–10 M read pairs for profiling, 20–50 M+ for assembly of a gut sample.</li></ul>`},
  {title:'Metagenome-assembled genomes',html:`<p>Co-assemble or individually assemble reads with <b>MEGAHIT</b> or <b>metaSPAdes</b> (or long-read metaFlye/hifiasm-meta), map reads back, and <b>bin</b> contigs into genomes by coverage across samples and sequence composition (MetaBAT2, MaxBin2, CONCOCT, SemiBin2; DAS Tool combines binners).</p>
  <ul><li><b>CheckM2</b> estimates completeness and contamination; MIMAG standards: high quality ≥ 90% complete, &lt; 5% contamination (plus rRNA and tRNA genes); medium ≥ 50% / &lt; 10%.</li><li><b>GTDB-Tk</b> assigns taxonomy; many MAGs represent species with no cultured representative.</li><li>Annotate genes with Prokka/Bakta; pathways with KEGG/eggNOG.</li></ul>`},
  {title:'Diversity',anim:'rarefy',caption:'Observed richness keeps rising until the community is sampled deeply enough.',html:`<ul><li><b>Alpha diversity</b> (within sample): richness, Shannon (richness + evenness), Simpson, Faith's phylogenetic diversity. Depends on depth — compare at equal depth (rarefy for alpha only) or use estimators (breakaway).</li>
  <li><b>Beta diversity</b> (between samples): Bray–Curtis (abundance), Jaccard (presence), UniFrac (phylogenetic), Aitchison (Euclidean on CLR, compositionally sound). Visualise with PCoA; test group differences with <b>PERMANOVA</b> (<code>adonis2</code>) — and check dispersion (<code>betadisper</code>), because unequal spread also gives significant PERMANOVA.</li></ul>`},
  {title:'Differential abundance on compositional data',html:`<p>Sequencing fixes the total, so proportions are not independent: a rise in one taxon forces others down (try the lab). Differential-abundance methods handle this differently and often disagree on the same data:</p>
  <ul><li><b>ANCOM-BC2</b>: bias-corrected log abundances with sampling-fraction estimation.</li><li><b>ALDEx2</b>: CLR on Monte Carlo draws from a Dirichlet.</li><li><b>MaAsLin 2/3</b>: linear models with covariates and random effects.</li><li><b>DESeq2/edgeR</b> with care (many zeros, compositional bias).</li></ul>
  <p>Report results from more than one method, prevalence-filter rare taxa, include covariates, and when the biological question is about absolute changes, measure load (qPCR, spike-ins, flow cytometry).</p>`}
 ],
 workflow:{title:'From sample to community insights',steps:[
  {phase:'wet',name:'Collect & extract',tools:'bead-beating kit, blanks, mock',in:'Stool / swab / soil',out:'DNA',what:'Standardised collection and extraction with negative and positive controls in every batch.',qc:'DNA yield vs blanks; mock community recovered.'},
  {phase:'wet',name:'Library: amplicon or shotgun',tools:'16S V3–V4 PCR / shotgun prep',in:'DNA',out:'Library',what:'Amplify the marker region with barcoded primers, or prepare a shotgun library.'},
  {phase:'raw',name:'Sequence',tools:'MiSeq 2×300 / NovaSeq 2×150',in:'Library',out:'FASTQ',what:'Amplicons: ~30–100k reads per sample. Shotgun: 5–50 M read pairs.'},
  {phase:'qc',name:'QC, primers, host removal',tools:'fastp, cutadapt, Bowtie2',in:'FASTQ',out:'Clean reads',what:'Trim primers/adapters, remove host reads for shotgun.'},
  {phase:'core',name:'Amplicon: ASVs & taxonomy',tools:'DADA2, QIIME 2, SILVA',in:'Clean reads',out:'ASV table',what:'Denoise, merge, remove chimeras, classify.',lang:'r',cmd:'out <- filterAndTrim(fwd, filtF, rev, filtR, truncLen = c(240, 200), maxEE = c(2, 2))\nerrF <- learnErrors(filtF); errR <- learnErrors(filtR)\nseqtab <- makeSequenceTable(mergePairs(dada(filtF, errF), filtF, dada(filtR, errR), filtR))\nseqtab <- removeBimeraDenovo(seqtab, method = "consensus")\ntaxa <- assignTaxonomy(seqtab, "silva_nr99_v138.1_train_set.fa.gz")'},
  {phase:'core',name:'Shotgun: taxonomy',tools:'Kraken2 + Bracken, MetaPhlAn 4',in:'Clean reads',out:'Species profiles',what:'Classify reads and estimate species abundance.',cmd:'kraken2 --db k2_standard --paired --threads 16 --report S1.k2report \\\n  --output /dev/null S1_R1.clean.fq.gz S1_R2.clean.fq.gz\nbracken -d k2_standard -i S1.k2report -o S1.bracken -r 150 -l S'},
  {phase:'core',name:'Shotgun: function',tools:'HUMAnN 3, RGI',in:'Clean reads',out:'Pathways, AMR genes',what:'Gene families, pathway abundance, resistance genes.'},
  {phase:'core',name:'Assemble & bin MAGs',tools:'MEGAHIT, MetaBAT2, CheckM2, GTDB-Tk',in:'Clean reads',out:'MAGs',what:'Assemble, bin by coverage and composition, assess and classify genomes.'},
  {phase:'qc',name:'Decontaminate',tools:'decontam',in:'ASV table',out:'Clean feature table',what:'Remove taxa explained by blanks or by low DNA concentration.'},
  {phase:'down',name:'Diversity',tools:'phyloseq, vegan, QIIME 2',in:'Clean feature table',out:'Alpha/beta diversity',what:'Shannon, Faith PD; Bray–Curtis/UniFrac/Aitchison PCoA; PERMANOVA with dispersion check.'},
  {phase:'down',name:'Differential abundance',tools:'ANCOM-BC2, ALDEx2, MaAsLin 2',in:'Clean feature table',out:'Associated taxa',what:'Compositionally aware tests with covariates; compare methods.'},
  {phase:'out',name:'Report & deposit',tools:'ENA/SRA, MIxS metadata',in:'Associated taxa',out:'Results',what:'Share raw reads with MIxS metadata, databases and versions used.'}]},
 codeIntro:'R (DADA2, phyloseq, ANCOM-BC2) for amplicons; command-line tools for shotgun. <a href="https://nf-co.re/ampliseq" target="_blank" rel="noopener">nf-core/ampliseq</a>, <a href="https://nf-co.re/taxprofiler" target="_blank" rel="noopener">taxprofiler</a> and <a href="https://nf-co.re/mag" target="_blank" rel="noopener">mag</a> run these at scale.',
 code:[
  {title:'Amplicons: from ASV table to diversity (R)',lang:'r',code:'library(phyloseq); library(vegan)\nps <- phyloseq(otu_table(seqtab, taxa_are_rows = FALSE), tax_table(taxa), sample_data(meta))\nps <- prune_taxa(taxa_sums(ps) > 0, ps)\n\nplot_richness(ps, x = "group", measures = c("Observed", "Shannon"))\n\nbc <- phyloseq::distance(ps, method = "bray")\nadonis2(bc ~ group + antibiotics, data = data.frame(sample_data(ps)))\nanova(betadisper(bc, sample_data(ps)$group))      # check dispersion too\nplot_ordination(ps, ordinate(ps, "PCoA", "bray"), color = "group")'},
  {title:'Remove contaminants with decontam',lang:'r',code:'library(decontam)\nsample_data(ps)$is_neg <- sample_data(ps)$type == "blank"\ncont <- isContaminant(ps, method = "either", neg = "is_neg", conc = "dna_ng_ul")\ntable(cont$contaminant)\nps_clean <- prune_taxa(!cont$contaminant, ps)'},
  {title:'Compositional differential abundance',lang:'r',code:'library(ANCOMBC)\nres <- ancombc2(data = ps_clean, tax_level = "Genus", fix_formula = "group + age",\n                p_adj_method = "holm", prv_cut = 0.10, group = "group", struc_zero = TRUE)\nhead(res$res[order(res$res$q_groupcase), ])\n\nlibrary(ALDEx2)\nx <- aldex(t(otu_table(ps_clean)), sample_data(ps_clean)$group, test = "t", effect = TRUE)\nsubset(x, we.eBH < 0.05)'},
  {title:'Shotgun: MetaPhlAn, HUMAnN and MAGs',lang:'bash',code:'metaphlan S1.clean.fq.gz --input_type fastq --nproc 16 -o S1.metaphlan.txt\nhumann --input S1.clean.fq.gz --output humann/S1 --threads 16\n\nmegahit -1 S1_R1.clean.fq.gz -2 S1_R2.clean.fq.gz -o megahit_S1 -t 16\nbowtie2-build megahit_S1/final.contigs.fa asm && \\\n  bowtie2 -x asm -1 S1_R1.clean.fq.gz -2 S1_R2.clean.fq.gz -p 16 | samtools sort -o S1.asm.bam\njgi_summarize_bam_contig_depths --outputDepth depth.txt S1.asm.bam\nmetabat2 -i megahit_S1/final.contigs.fa -a depth.txt -o bins/bin -t 16\ncheckm2 predict -i bins -o checkm2 -x fa -t 16\ngtdbtk classify_wf --genome_dir bins --out_dir gtdbtk -x fa --cpus 16'}],
 sim:'compLab', simTitle:'Lab: the compositional trap', simIntro:'Two samples identical except that one bacterium blooms in sample B. Change the bloom, the total microbial load and the sequencing depth, and compare true absolute changes with what relative abundances and CLR show.',
 sims:{compLab}, anims:{mgHero,rarefy},
 pitfalls:[
  {t:'No negative controls',d:'In low-biomass samples, reagent contaminants can be most of the signal. Without blanks you cannot tell.'},
  {t:'Treating proportions as absolute',d:'A bloom of one taxon makes all others look depleted. Use compositional methods, and measure load when absolute change matters.'},
  {t:'Mixing primers, kits or databases',d:'Different 16S regions, extraction kits or Kraken databases are not comparable. Standardise within a study.'},
  {t:'Rarefying for differential abundance',d:'Throwing away reads loses power; rarefy only for alpha diversity comparisons, if at all.'},
  {t:'PERMANOVA without dispersion checks',d:'Groups with different spreads give significant results even with the same centroid.'},
  {t:'Species claims from short amplicons',d:'V3–V4 rarely resolves species; use full-length 16S (PacBio/ONT) or shotgun for that.'}],
 quiz:[
  {q:'What is an ASV?',o:['A 97% similarity cluster','An exact biological sequence variant inferred by modelling sequencing errors','A species','A k-mer'],a:1,why:'DADA2/Deblur denoise reads into exact sequences.'},
  {q:'One taxon doubles; all others unchanged in absolute terms. In relative abundance data the others…',o:['Stay the same','Appear to decrease','Appear to increase','Disappear'],a:1,why:'Proportions sum to one, so the others\' share falls.'},
  {q:'Why include extraction blanks?',o:['To measure depth','To identify reagent and environmental contaminant DNA','To estimate diversity','To calibrate qPCR'],a:1,why:'Taxa present in blanks are likely contaminants, critical in low-biomass samples.'},
  {q:'A MAG is 95% complete with 3% contamination. MIMAG category?',o:['Low quality','Medium quality','High quality (if rRNA and tRNA genes are present)','Not a genome'],a:2,why:'High quality: ≥ 90% complete and < 5% contamination, plus rRNA/tRNA genes.'},
  {q:'Which gives functional gene and pathway profiles directly?',o:['16S amplicons','Shotgun metagenomics with HUMAnN','ITS sequencing','Bray–Curtis'],a:1,why:'Shotgun reads cover all genes; 16S functional prediction is only inferred.'},
  {q:'PERMANOVA is significant between groups. What else should you check?',o:['Read length','Homogeneity of dispersion (betadisper)','Chimeras','MAPQ'],a:1,why:'Different spreads can drive PERMANOVA significance.'}],
 resources:[
  {t:'Carpentries metagenomics',u:'https://carpentries-incubator.github.io/metagenomics/index.html',d:'processing and visualisation'},
  {t:'Orchestrating Microbiome Analysis',u:'https://microbiome.github.io/OMA/docs/devel/',d:'Bioconductor microbiome book'},
  {t:'DADA2 tutorial',u:'https://benjjneb.github.io/dada2/tutorial.html',d:'amplicon pipeline'},
  {t:'QIIME 2 documentation',u:'https://docs.qiime2.org/',d:'end-to-end amplicon analysis'},
  {t:'MICB405 metagenome annotation workflow',u:'https://github.com/cmorganl/MICB405-Metagenomics',d:'course material'},
  {t:'EDAMAME microbial metagenome workshop',u:'https://github.com/edamame-course',d:'workshop'},
  {t:'Astrobiomike tutorials',u:'https://astrobiomike.github.io/all_tutorials/',d:'amplicon and metagenomics walkthroughs'},
  {t:'nf-core/mag',u:'https://nf-co.re/mag',d:'assembly and binning pipeline'}]
});
})();
