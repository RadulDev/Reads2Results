/* Module: Metatranscriptomics & pathogen profiling */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: who is there vs who is active ---- */
function activeHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const TAX=[['Bacteroides','var(--C)',0.30,0.10],['Faecalibacterium','var(--A)',0.18,0.34],['Escherichia','var(--T)',0.06,0.28],['Akkermansia','var(--G)',0.14,0.06],['others','var(--mute)',0.32,0.22]];
  const draw=()=>{ const ph=Math.floor((t%9000)/3000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['DNA: who is present','RNA: who is transcribing','Presence and activity are different questions'][ph]}</text>`;
    const bars=(x,key,label)=>{ let out=`<text x="${x+130}" y="78" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${label}</text>`; let y=96;
      TAX.forEach(([n,c,d,r])=>{ const v=key==='d'?d:r; out+=`<rect x="${x}" y="${y}" width="${v*560}" height="22" rx="5" fill="${c}"/><text x="${x+v*560+8}" y="${y+16}" font-size="11.5" fill="var(--ink)">${n} ${Math.round(v*100)}%</text>`; y+=36; });
      return out; };
    if(ph===0) g+=bars(80,'d','metagenome (DNA)');
    if(ph===1) g+=bars(80,'r','metatranscriptome (RNA)');
    if(ph===2){ let y=96; g+=`<text x="210" y="78" text-anchor="middle" font-size="12.5" fill="var(--mute)">DNA abundance</text><text x="560" y="78" text-anchor="middle" font-size="12.5" fill="var(--mute)">RNA activity</text>`;
      TAX.forEach(([n,c,d,r])=>{ g+=`<rect x="${340-d*250}" y="${y}" width="${d*250}" height="20" rx="4" fill="${c}" opacity=".45"/><rect x="${370}" y="${y}" width="${r*250}" height="20" rx="4" fill="${c}"/><text x="${355}" y="${y+15}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${n.slice(0,4)}</text>`;
        const fold=r/d; g+=`<text x="${372+r*250+8}" y="${y+15}" font-size="11.5" fill="${fold>1.5?'var(--A)':fold<0.6?'var(--T)':'var(--mute)'}">${fold>=1?fold.toFixed(1)+'× more active':(1/fold).toFixed(1)+'× less active'}</text>`; y+=36; }); }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- host depletion ---- */
function depletion(el){
  const svg=stage(el,'0 0 800 300',260); let i=0;
  const S=[['Total RNA from tissue or sputum','host rRNA 80% · host mRNA 15% · microbial 5%',0.80,0.15,0.05,0],
   ['rRNA depletion (host + bacterial probes)','host rRNA 20% · host mRNA 45% · microbial 35%',0.20,0.45,0.35,0],
   ['Host transcript depletion / enrichment capture','host 15% · microbial 85%',0.05,0.10,0.85,0],
   ['Sequence and remove host in silico','host reads filtered to a decoy genome; microbial reads retained',0.02,0.03,0.95,0]];
  const draw=()=>{ const s=S[i]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${s[0]}</text><text x="20" y="54" font-size="12.5" fill="var(--mute)">${s[1]}</text>`;
    const W=720; let x=40;
    [[s[2],'var(--mute)','host rRNA'],[s[3],'var(--C)','host mRNA'],[s[4],'var(--A)','microbial']].forEach(([f,c,lab])=>{
      if(f>0.005){ g+=`<rect x="${x}" y="100" width="${W*f}" height="52" fill="${c}"/>`; if(W*f>80) g+=`<text x="${x+W*f/2}" y="131" text-anchor="middle" font-size="12.5" fill="#fff" font-weight="700">${lab} ${Math.round(f*100)}%</text>`; x+=W*f; } });
    g+=`<text x="40" y="200" font-size="12.5" fill="var(--ink)">Useful microbial reads per 10 M sequenced: <tspan font-weight="700">${(s[4]*10).toFixed(1)} M</tspan></text>`;
    g+=`<text x="40" y="232" font-size="12.5" fill="var(--mute)">Every depletion step is a bias: probe-based methods remove some microbial sequence too, and enrichment capture</text><text x="40" y="254" font-size="12.5" fill="var(--mute)">only finds organisms in the panel. Record which method was used — it changes the composition you measure.</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{i=(i+1)%S.length;draw();},reset:()=>{i=0;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2600){acc=0;i=(i+1)%S.length;draw();} });
}

/* ---- lab: pathogen detection ---- */
function pathoLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Pathogen fraction of total RNA <output></output></span><input type="range" id="pf" min="-7" max="-1" step="0.1" value="-5"></label>
   <label><span>Library size (million reads) <output></output></span><input type="range" id="pd" min="1" max="200" step="1" value="20"></label>
   <label><span>Host fraction of the library after depletion <output></output></span><input type="range" id="ph" min="2" max="95" value="70"></label>
   <label><span>Reagent / environmental contamination rate <output></output></span><input type="range" id="pc" min="0" max="200" step="5" value="30"></label>
   <label><span>Negative controls in the batch <output></output></span><input type="range" id="pn" min="0" max="8" value="2"></label>
   <button id="pr">Resample</button>
   <p class="note">Simulates reads assigned to one candidate pathogen in a sample and in negative controls. Undepleted tissue RNA is taken as ~95% host, so lowering the host fraction enriches the pathogen proportionally. A call needs both enough reads and a convincing excess over the controls.</p></div>
   <div><div class="fig" style="min-height:250px"><svg id="pp"></svg></div><div class="stats" id="pst"></div><div class="verdict" id="pvv"></div></div></div>`;
  const fmt=v=>{const x=Math.pow(10,v); return x>=1e-2?(x*100).toFixed(1)+'%':x.toExponential(1);};
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='pf'?fmt(+i.value):i.id==='ph'?i.value+'%':i.value; i.addEventListener('input',f); f();});
  let seed=3;
  const paint=()=>{ const lf=+R.$('#pf',el).value, M=+R.$('#pd',el).value, host=+R.$('#ph',el).value/100, cont=+R.$('#pc',el).value, nctl=+R.$('#pn',el).value;
    const rnd=R.rng(seed*67); const frac=Math.pow(10,lf);
    /* undepleted tissue RNA is ~95% host; depleting host enriches everything else proportionally */
    const enrich=(1-host)/0.05;
    const pois=lam=>{ if(lam>30) return Math.max(0,Math.round(lam+R.gauss(rnd)*Math.sqrt(lam))); let k=0,p=1,L=Math.exp(-lam); do{k++;p*=rnd();}while(p>L&&k<500); return k-1; };
    /* true pathogen reads: fraction is of total RNA, survives depletion proportionally among non-host */
    const lamTrue=frac*M*1e6*enrich;
    const lamCont=cont*(M/20);
    const obs=pois(lamTrue)+pois(lamCont);
    const ctls=[]; for(let i=0;i<nctl;i++) ctls.push(pois(lamCont*(0.6+rnd()*0.8)));
    const ctlMean=nctl?ctls.reduce((a,b)=>a+b,0)/nctl:null;
    /* RPM normalisation and the standard rpm-ratio heuristic */
    const rpm=obs/M, rpmCtl=ctlMean==null?null:ctlMean/M;
    const ratio=rpmCtl?rpm/Math.max(rpmCtl,0.01):null;
    const called=obs>=10&&(ratio===null?lamTrue>lamCont*5:ratio>=10);
    const svg=R.$('#pp',el), W=svg.parentNode.clientWidth||520, H=250;
    const vals=[obs,...ctls]; const mx=Math.max(10,...vals); const sc=v=>Math.log10(1+v)/Math.log10(1+mx)*150;
    const bw=Math.min(70,(W-100)/(1+Math.max(1,nctl)));
    let g=`<text x="16" y="16" font-size="12" fill="var(--mute)">reads assigned to the candidate (log scale)</text>`;
    g+=`<rect x="70" y="${200-sc(obs)}" width="${bw}" height="${sc(obs)}" rx="4" fill="var(--A)"/><text x="${70+bw/2}" y="${196-sc(obs)}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--A)">${obs}</text><text x="${70+bw/2}" y="220" text-anchor="middle" font-size="11.5" fill="var(--ink)">sample</text>`;
    ctls.forEach((c,i)=>{ const x=70+(i+1)*(bw+14); g+=`<rect x="${x}" y="${200-sc(c)}" width="${bw}" height="${sc(c)}" rx="4" fill="var(--mute)" opacity=".6"/><text x="${x+bw/2}" y="${196-sc(c)}" text-anchor="middle" font-size="11.5" fill="var(--mute)">${c}</text><text x="${x+bw/2}" y="220" text-anchor="middle" font-size="11.5" fill="var(--mute)">NTC ${i+1}</text>`; });
    g+=`<line x1="60" y1="200" x2="${W-10}" y2="200" stroke="var(--line)"/>`;
    g+=`<text x="16" y="242" font-size="12" fill="var(--mute)">true signal ≈ ${lamTrue.toFixed(1)} reads · contamination ≈ ${lamCont.toFixed(1)} reads</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#pst',el).innerHTML=`<div class="stat"><b>${obs}</b><span>reads in the sample</span></div><div class="stat"><b>${rpm.toFixed(2)}</b><span>reads per million</span></div><div class="stat"><b>${ratio===null?'—':ratio.toFixed(1)+'×'}</b><span>RPM vs controls</span></div><div class="stat"><b>${called?'report':'not called'}</b><span>decision</span></div>`;
    let v='';
    if(nctl===0) v+='<b>No negative controls.</b> Without them you cannot distinguish a real low-abundance pathogen from reagent or environmental contamination, which is present in every metagenomic run. Controls are not optional in clinical metagenomics. ';
    if(obs<10) v+=`<b>Too few reads.</b> At a pathogen fraction of ${fmt(lf)} and ${M} M reads only ~${lamTrue.toFixed(1)} true reads are expected; detecting rare organisms needs deeper sequencing, better host depletion, or targeted enrichment. `;
    if(host>0.85) v+=`<b>Host reads dominate.</b> Most of the library is spent on the host, so the pathogen is enriched only ${enrich.toFixed(1)}× over undepleted RNA; rRNA plus host-transcript depletion typically raises microbial yield several-fold and is usually cheaper than buying the equivalent depth. `;
    if(ratio!==null&&ratio<10&&obs>=10) v+='<b>Not clearly above the controls.</b> A common heuristic requires roughly a ten-fold RPM excess over the no-template controls before reporting. ';
    if(!v) v=`Comfortable call: ${obs} reads, ${ratio?ratio.toFixed(1)+'× above controls':'well above the contamination level'}. Before clinical reporting, confirm coverage is spread across the genome rather than piled on one conserved region, check for close relatives that could explain the reads, and corroborate with a targeted assay such as PCR.`;
    R.$('#pvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,100);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#pr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#pp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'metatx', title:'Metatranscriptomics & pathogen profiling', short:'Metatranscriptomics', track:'Metagenomics & microbiome', color:'var(--G)', level:'Advanced', time:'≈ 4 hours', hero:'activeHero',
 tagline:'Move from who is present to who is doing what: host depletion, rRNA removal, taxonomic and functional profiling of community RNA, DNA/RNA ratios, and unbiased pathogen detection with proper controls.',
 overview:`<p>Metagenomics tells you which organisms and genes are present. Metatranscriptomics tells you which are <b>expressed</b> — and the two often disagree sharply: an abundant organism can be dormant, while a rare one drives most of the community's metabolic activity. For questions about function in situ (which pathways are running, how a community responds to a perturbation, whether a detected organism is actually alive and active), RNA is the right molecule.</p>
 <p>The same data type underlies <b>clinical metagenomic sequencing</b>: unbiased detection of bacteria, viruses, fungi and parasites directly from a patient sample, including RNA viruses that DNA sequencing misses entirely. That application brings its own discipline — host depletion, negative controls, contamination thresholds and validated reporting criteria.</p>`,
 objectives:['Choose between metagenomics, metatranscriptomics and targeted assays','Design host and rRNA depletion for a given sample type','Profile community taxonomy and function from RNA','Interpret RNA/DNA ratios as activity, with their caveats','Detect pathogens without a priori hypotheses, using controls and thresholds','Recognise contamination, index hopping and database artefacts'],
 concepts:[
  {title:'Presence versus activity',html:`<p>Comparing a metatranscriptome to a matched metagenome from the same sample gives an expression-per-gene-copy measure. Ratios above one suggest active transcription relative to abundance; below one, relative dormancy. Caveats are substantial:</p>
  <ul><li>RNA half-lives differ by organism and transcript; a high ratio is not a rate measurement.</li>
  <li>rRNA content scales with growth rate, so rRNA-based "activity" conflates growth with transcription.</li>
  <li>Both measurements are <b>compositional</b>: if one taxon blooms, everything else falls in relative terms. Use CLR transforms or ratio-aware methods, as in the metagenomics module.</li>
  <li>RNA is fragile. Sampling, transport and extraction dominate the variance; without RNA stabilisation the "activity profile" largely measures handling.</li></ul>`},
  {title:'Getting to microbial RNA',anim:'depletion',caption:'Four stages of enrichment. Each one buys microbial reads and costs some fidelity.',html:`<ul><li><b>rRNA depletion</b> is essential: rRNA is 80–95% of total RNA. Kits combine probes for host and bacterial rRNA (Ribo-Zero Plus, RiboMinus, NEBNext rRNA depletion, or RNase H-based protocols). Probes are species-biased — a probe set designed for one clade removes less rRNA from another.</li>
  <li><b>Host depletion</b> for tissue, sputum, blood or biopsy: saponin/nuclease pre-treatment of intact host cells, host-transcript probe depletion, or CRISPR-based depletion (DASH, FLASH) targeting abundant host sequences.</li>
  <li><b>Targeted enrichment</b> (probe capture panels such as VirCapSeq or respiratory panels) raises sensitivity enormously but only for organisms in the design — it is not unbiased detection.</li>
  <li><b>In-silico host removal</b> against the host genome plus a decoy, retaining unmapped reads. Keep the host fraction as a QC metric.</li>
  <li><b>Library chemistry</b>: strand-specific (dUTP) libraries are important — antisense signal and operon structure otherwise become uninterpretable.</li></ul>`},
  {title:'Taxonomic and functional profiling',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Goal</th><th>Tools</th><th>Notes</th></tr></thead><tbody>
  <tr><td>Taxonomy from reads</td><td>Kraken2 + Bracken, MetaPhlAn 4, Centrifuge, Kaiju</td><td>Fast; confidence thresholds matter enormously for false positives</td></tr>
  <tr><td>Function from reads</td><td>HUMAnN 3, MEGAN, SUPER-FOCUS</td><td>Maps to UniRef/MetaCyc; gives pathway abundance and contribution by taxon</td></tr>
  <tr><td>Assembly-based</td><td>MEGAHIT/metaSPAdes (rnaviralSPAdes for RNA viruses), Trinity</td><td>Recovers novel transcripts and viral genomes; needed when databases fail</td></tr>
  <tr><td>Quantification</td><td>salmon/kallisto against a catalogue, or bowtie2 + featureCounts on contigs</td><td>Report both per-gene and per-taxon normalisation</td></tr>
  <tr><td>Differential analysis</td><td>ALDEx2, ANCOM-BC, MaAsLin 3, DESeq2 with care</td><td>Compositional methods preferred; zeros are structural, not just low counts</td></tr></tbody></table></div>
  <p>Functional profiles are usually more reproducible across individuals than taxonomic ones — different organisms performing the same pathways. Report both, and state the database and version: results are not comparable across database releases.</p>`},
  {title:'Unbiased pathogen detection',html:`<p>Clinical metagenomics asks a different question: is there a pathogen here that we did not think to test for? The analysis is a needle-in-haystack problem with a well-developed set of safeguards.</p>
  <ul><li><b>Negative (no-template) controls in every batch</b>, and ideally a known-input positive spike-in. Reagents, water and plastic carry DNA and RNA; without controls there is no way to set a threshold.</li>
  <li><b>Thresholds</b>: reads per million for the organism, a required fold excess over the controls (often ~10×), minimum read count, and coverage spread across the genome rather than piling up on one conserved locus.</li>
  <li><b>Close relatives and database bias</b>: incomplete databases force reads onto whatever is present; conserved regions attract spurious assignments. Confirm by aligning to the candidate genome and inspecting coverage.</li>
  <li><b>Index hopping</b> on patterned flow cells moves reads between samples; use unique dual indexes.</li>
  <li><b>Host response as corroboration</b>: a host transcriptional signature (interferon-stimulated genes, bacterial-versus-viral classifiers) adds independent evidence and is increasingly used alongside the microbial read-out.</li>
  <li><b>RNA matters</b>: RNA viruses (influenza, SARS-CoV-2, enteroviruses, arboviruses) are invisible to DNA metagenomics.</li>
  <li><b>Validation</b>: clinically reported calls are confirmed orthogonally (PCR, culture, serology) and the assay's limit of detection is established per organism class.</li></ul>
  <div class="key">Detection is not causation. Commensals, latent viruses and colonisers appear routinely; the report must distinguish detection from attribution, with clinical context.</div>`},
  {title:'Strain level and antimicrobial resistance',html:`<ul><li><b>Strain tracking</b>: StrainPhlAn, inStrain and MIDAS2 use SNV patterns to follow strains between samples — transmission, engraftment after faecal transplant, persistence through treatment.</li>
  <li><b>Resistance</b>: RGI/CARD, AMRFinderPlus and ResFinder detect resistance genes. From RNA you learn whether they are <b>expressed</b>, which DNA alone cannot tell you — but absence of expression at one timepoint does not mean the gene cannot be induced.</li>
  <li><b>Mobile elements and plasmids</b> complicate attribution: a resistance gene detected in a community may sit on a plasmid in an unexpected host. Long reads help link genes to genomes.</li>
  <li><b>Virulence factors</b> and toxin expression often distinguish a coloniser from a pathogen better than presence does.</li></ul>`},
  {title:'Experimental design',html:`<ul><li><b>Stabilise RNA at collection</b> (RNAlater, DNA/RNA Shield, flash-freezing). This is the largest controllable source of variance.</li>
  <li><b>Sequence deeply.</b> After host and rRNA removal, usable microbial reads may be a few per cent of the library. Budget accordingly, and report usable depth, not raw depth.</li>
  <li><b>Pair RNA with DNA</b> from the same aliquot when activity is the question.</li>
  <li><b>Record everything about the protocol</b>: extraction kit, depletion chemistry, library kit, database versions. Metatranscriptome composition is protocol-dependent to a degree that makes cross-study comparison hazardous.</li>
  <li><b>Blanks and spike-ins</b>: extraction blanks, no-template controls, and a synthetic spike-in for absolute-ish quantification.</li></ul>`}
 ],
 workflow:{title:'Community RNA to activity and pathogens',steps:[
  {phase:'wet',name:'Collect and stabilise',tools:'RNA stabilisation buffers',in:'Sample',out:'Stabilised sample',what:'RNA degrades within minutes; stabilise at the point of collection and record time-to-freeze.',qc:'RIN/DV200 where measurable.'},
  {phase:'wet',name:'Deplete host and rRNA',tools:'saponin+nuclease, Ribo-Zero Plus, DASH',in:'Total RNA',out:'Enriched RNA',what:'Choose chemistry by sample type; keep an undepleted aliquot if possible.',qc:'Fraction host reads in a shallow test run.'},
  {phase:'wet',name:'Strand-specific library + controls',tools:'dUTP protocols, NTC, spike-in',in:'Enriched RNA',out:'Libraries',what:'Include no-template controls and a positive spike-in in every batch; unique dual indexes.'},
  {phase:'raw',name:'Sequence',tools:'Illumina 2×150; ONT for long reads',in:'Libraries',out:'FASTQ',what:'Depth driven by expected microbial fraction, not by total reads.'},
  {phase:'pre',name:'QC and trim',tools:'fastp, bbduk',in:'FASTQ',out:'Clean reads',what:'Adapters, quality, duplicate and low-complexity removal.'},
  {phase:'pre',name:'Remove host',tools:'bowtie2/hisat2 vs host genome',in:'Clean reads',out:'Non-host reads',what:'Map to host plus decoy and keep unmapped; report host fraction.',cmd:'bowtie2 -p 16 -x host_plus_decoy -1 r1.fq.gz -2 r2.fq.gz --un-conc-gz nonhost \\\n  -S /dev/null 2> host_stats.txt'},
  {phase:'pre',name:'Remove residual rRNA',tools:'SortMeRNA, bbduk vs SILVA',in:'Non-host reads',out:'mRNA-enriched reads',what:'Quantify and remove remaining rRNA; report the fraction as QC.',cmd:'sortmerna --ref silva-bac-16s.fasta --ref silva-euk-18s.fasta \\\n  --reads nonhost.1.fq.gz --reads nonhost.2.fq.gz --aligned rrna --other mrna --fastx -t 16'},
  {phase:'core',name:'Taxonomic profile',tools:'Kraken2 + Bracken, MetaPhlAn 4',in:'mRNA-enriched reads',out:'Taxon abundances',what:'Use a confidence threshold and a curated database; run the controls identically.',cmd:'kraken2 --db k2_pluspf --paired mrna_1.fq.gz mrna_2.fq.gz --confidence 0.1 \\\n  --report sample.kreport --output sample.kraken --threads 16\nbracken -d k2_pluspf -i sample.kreport -o sample.bracken -r 150 -l S'},
  {phase:'core',name:'Functional profile',tools:'HUMAnN 3',in:'mRNA-enriched reads',out:'Pathway abundances',what:'Gene-family and pathway abundance with per-taxon contributions.',cmd:'humann --input mrna.fq.gz --output humann_out --threads 16 --search-mode uniref90\nhumann_renorm_table --input humann_out/sample_pathabundance.tsv --units cpm --output path_cpm.tsv'},
  {phase:'core',name:'Assemble when databases fail',tools:'metaSPAdes / rnaviralSPAdes, Trinity',in:'mRNA-enriched reads',out:'Contigs',what:'Essential for novel viruses and for linking genes to genomes.'},
  {phase:'qc',name:'Contamination control',tools:'NTC comparison, decontam',in:'Profiles + controls',out:'Filtered calls',what:'Require a fold excess over controls; remove taxa whose abundance scales inversely with input.'},
  {phase:'down',name:'Activity and differential analysis',tools:'ALDEx2, MaAsLin 3, RNA/DNA ratios',in:'Filtered calls',out:'Results',what:'Compositional methods; RNA/DNA ratios where matched DNA exists.'},
  {phase:'out',name:'Report',tools:'standardised criteria',in:'Results',out:'Report',what:'For clinical work: organism, reads and RPM, control comparison, coverage, confirmation status, and explicit limitations.'}]},
 codeIntro:'A metatranscriptomics pipeline from host depletion to functional profiles, plus the arithmetic of a pathogen call.',
 code:[
  {title:'Host and rRNA removal, then profiling',lang:'bash',code:'set -euo pipefail\nS=$1\n\nfastp -i ${S}_R1.fq.gz -I ${S}_R2.fq.gz -o ${S}.t1.fq.gz -O ${S}.t2.fq.gz \\\n  --detect_adapter_for_pe -l 50 -j ${S}.fastp.json -w 8\n\nbowtie2 -p 16 -x refs/host_decoy -1 ${S}.t1.fq.gz -2 ${S}.t2.fq.gz \\\n  --un-conc-gz ${S}.nonhost -S /dev/null 2> ${S}.host.log\n\nsortmerna --ref refs/silva_bac_16s.fa --ref refs/silva_bac_23s.fa \\\n  --reads ${S}.nonhost.1.gz --reads ${S}.nonhost.2.gz \\\n  --aligned ${S}.rrna --other ${S}.mrna --fastx --paired_in -t 16\n\n# record the yield: this is the number that matters\nhost=$(grep -oP "^\\\\S+(?=% overall alignment)" ${S}.host.log | tail -1)\necho -e "${S}\\thost_pct=${host}"'},
  {title:'Activity: RNA versus DNA from the same sample',lang:'r',code:'library(dplyr); library(compositions)\n\ndna <- read.delim("metaG_bracken.tsv")   # name, fraction_total_reads\nrna <- read.delim("metaT_bracken.tsv")\n\nclr_safe <- function(x) { x <- x + min(x[x > 0]) / 2; as.numeric(clr(x)) }\n\nact <- inner_join(dna, rna, by = "name", suffix = c("_dna", "_rna")) |>\n  filter(new_est_reads_dna >= 100, new_est_reads_rna >= 100) |>\n  mutate(clr_dna = clr_safe(fraction_total_reads_dna),\n         clr_rna = clr_safe(fraction_total_reads_rna),\n         activity = clr_rna - clr_dna) |>\n  arrange(desc(activity))\n\nhead(act[, c("name", "fraction_total_reads_dna", "fraction_total_reads_rna", "activity")], 10)',note:'Work in CLR space: raw RNA/DNA ratios of compositional fractions are not comparable between samples.'},
  {title:'A pathogen call with controls',lang:'python',code:'import pandas as pd\n\nk = pd.read_csv("kraken_summary.tsv", sep="\\t")   # sample, taxon, reads, total_reads\nk["rpm"] = k.reads / k.total_reads * 1e6\n\nntc = (k[k["sample"].str.startswith("NTC")]\n         .groupby("taxon").rpm.max().rename("ntc_rpm"))\n\ncalls = (k[~k["sample"].str.startswith("NTC")]\n           .join(ntc, on="taxon")\n           .fillna({"ntc_rpm": 0.0})\n           .assign(ratio=lambda d: d.rpm / d.ntc_rpm.clip(lower=0.05)))\n\nreportable = calls.query("reads >= 10 and ratio >= 10").sort_values("rpm", ascending=False)\nprint(reportable[["sample", "taxon", "reads", "rpm", "ntc_rpm", "ratio"]].head(15))',note:'Then confirm coverage breadth on the candidate genome before anyone sees the word "detected".'},
  {title:'Check coverage breadth, not just read count',lang:'bash',code:'# align candidate-assigned reads to the candidate genome\nbowtie2 -p 8 -x refs/candidate -1 ${S}.mrna_1.fq.gz -2 ${S}.mrna_2.fq.gz \\\n | samtools sort -o ${S}.cand.bam && samtools index ${S}.cand.bam\n\nsamtools coverage ${S}.cand.bam\n# meanbaseq, coverage% and depth spread: reads piled on a single conserved gene\n# with 2% genome coverage is a database artefact, not an organism'},
  {title:'Expressed resistance genes',lang:'bash',code:'# assemble, then annotate resistance determinants and quantify their expression\nmetaspades.py --meta -1 ${S}.mrna_1.fq.gz -2 ${S}.mrna_2.fq.gz -o asm -t 16\nrgi main -i asm/contigs.fasta -o rgi_out -t contig -a DIAMOND -n 16 --include_loose\n\nsalmon index -t asm/contigs.fasta -i asm_idx -k 31\nsalmon quant -i asm_idx -l A -1 ${S}.mrna_1.fq.gz -2 ${S}.mrna_2.fq.gz -o quant -p 16\n# join rgi hits to quant TPM: presence from DNA, expression only from RNA'}],
 sim:'pathoLab', simTitle:'Lab: is that a pathogen?', simIntro:'Set the pathogen abundance, depth, host fraction and contamination level, and see whether a defensible call is possible. Try setting negative controls to zero and note that you lose the ability to decide at all.',
 sims:{pathoLab}, anims:{activeHero,depletion},
 pitfalls:[
  {t:'No negative controls',d:'Reagent and environmental contamination is universal; without controls there is no threshold.'},
  {t:'Treating detection as diagnosis',d:'Commensals, colonisers and latent viruses are detected routinely. Attribution needs clinical context and corroboration.'},
  {t:'Reads without coverage breadth',d:'A pile of reads on one conserved locus is a database artefact.'},
  {t:'Unstabilised RNA',d:'Degradation during collection dominates the variance and distorts composition.'},
  {t:'Ignoring compositionality',d:'One blooming taxon lowers every other relative abundance; use CLR or ratio-aware methods.'},
  {t:'Cross-study comparison',d:'Depletion chemistry and database version change composition enough to invalidate naive comparisons.'},
  {t:'Reporting raw depth',d:'What matters is usable non-host, non-rRNA reads.'}],
 practice:{intro:'Community RNA tells you who is active, and it does so through several layers of depletion chemistry and contamination that each change the answer.',dos:['<b>Stabilise RNA at collection</b> and record time-to-freeze; this dominates the variance.','<b>Run negative controls and, ideally, a positive spike-in in every batch.</b>','<b>Report usable depth</b> — non-host, non-rRNA reads — not raw depth.','<b>Use strand-specific libraries</b>; antisense signal and operon structure are otherwise uninterpretable.','<b>Deplete host and rRNA deliberately</b>, and record the chemistry; composition is protocol-dependent.','<b>Pair RNA with DNA from the same aliquot</b> when activity is the question, and work in CLR space for ratios.','<b>For pathogen detection, require a fold excess over controls</b> (commonly ~10× RPM) and check coverage breadth across the genome.','<b>Report the database and version</b> for every taxonomic and functional assignment.'],donts:['<b>Don\'t report a pathogen from read count alone</b> — reads piled on one conserved gene are a database artefact.','<b>Don\'t equate detection with causation</b>; commensals, colonisers and latent viruses are detected routinely.','<b>Don\'t compare metatranscriptomes across depletion chemistries.</b>','<b>Don\'t interpret RNA/DNA ratios as transcription rates</b> — half-life, growth rate and compositionality all intervene.','<b>Don\'t skip host depletion and then complain about depth.</b>','<b>Don\'t assume absence of a resistance transcript means the gene cannot be induced.</b>','<b>Don\'t analyse without checking the negative controls first.</b>'],recovery:[{s:'Microbial reads are a tiny fraction of the library',c:'Host and rRNA dominate.',f:'Improve depletion (saponin/nuclease, probe-based, CRISPR-based); sequencing deeper is the expensive way to solve this.'},{s:'A candidate pathogen appears in several samples at similar low levels',c:'Reagent contamination or index hopping.',f:'Compare against no-template controls on the same run; use unique dual indexes.'},{s:'Taxonomic profile shifts dramatically between batches',c:'Different extraction or depletion kit.',f:'Keep protocol constant within a study; otherwise include batch in the model and avoid cross-batch composition claims.'},{s:'High residual rRNA after depletion',c:'Probe set mismatched to the clades present.',f:'Quantify and remove in silico (SortMeRNA), report the fraction, and consider a different depletion chemistry.'},{s:'Coverage of a detected organism is 2% of its genome',c:'Conserved-region cross-mapping.',f:'Map reads to the candidate genome and require breadth as well as depth before reporting.'}],rules:'<b>Usable depth and negative controls are the two numbers that decide whether a metatranscriptome means anything.</b>'},
 quiz:[
  {q:'What does metatranscriptomics add over metagenomics?',o:['Better taxonomy','Which genes and organisms are actively transcribing, plus RNA viruses','Lower cost','Longer reads'],a:1,why:'DNA shows presence; RNA shows expression — and RNA viruses have no DNA stage to detect.'},
  {q:'Why are negative controls essential in clinical metagenomics?',o:['To calibrate quality scores','Because reagents and the environment contribute reads that must be subtracted or thresholded','To measure host fraction','For index assignment'],a:1,why:'Contamination is universal; thresholds are set relative to controls.'},
  {q:'A candidate organism has 400 reads, all within one conserved gene, covering 1.5% of its genome. Interpretation?',o:['Confident detection','Likely a database or conserved-region artefact; coverage breadth is missing','Proof of active infection','A new species'],a:1,why:'Real organisms give coverage spread across the genome.'},
  {q:'rRNA depletion probe sets are species-biased. Consequence?',o:['None','Residual rRNA and composition differ by clade, so protocol must be reported and held constant','Reads get longer','Host reads increase'],a:1,why:'Protocol-dependent bias makes cross-protocol comparison unreliable.'},
  {q:'Which statement about RNA/DNA ratios is correct?',o:['They measure transcription rate directly','They are a relative activity indicator confounded by RNA half-life, growth rate and compositionality','They are unaffected by normalisation','They require no matched DNA'],a:1,why:'Useful but not a rate; interpret in CLR space with caveats stated.'},
  {q:'Why does a resistance gene detected in DNA not mean resistance is expressed?',o:['DNA is unreliable','Expression requires transcription, which RNA measures; though absence now does not exclude induction later','Genes are always expressed','Resistance is phenotypic only'],a:1,why:'RNA adds the expression layer, with that caveat.'}],
 resources:[
  {t:'HUMAnN 3 / bioBakery',u:'https://huttenhower.sph.harvard.edu/humann/',d:'functional profiling of community sequence data'},
  {t:'Kraken2 & Bracken',u:'https://ccb.jhu.edu/software/kraken2/',d:'taxonomic classification and abundance estimation'},
  {t:'SortMeRNA',u:'https://github.com/sortmerna/sortmerna',d:'rRNA filtering'},
  {t:'nf-core/taxprofiler',u:'https://nf-co.re/taxprofiler',d:'multi-classifier profiling pipeline'},
  {t:'CZ ID (IDseq)',u:'https://czid.org/',d:'open platform for metagenomic pathogen detection'},
  {t:'CARD / RGI',u:'https://card.mcmaster.ca/',d:'antimicrobial resistance gene detection'},
  {t:'inStrain',u:'https://instrain.readthedocs.io/',d:'strain-level comparison from metagenomes'}]
});
})();
