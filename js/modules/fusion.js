/* Module: Gene fusion detection */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: translocation to chimeric transcript ---- */
function fusionHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%11000)/2750); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Two genes on different chromosomes','A translocation joins them','One chimeric transcript is produced','Reads cross the junction or straddle it'][ph]}</text>`;
    if(ph===0||ph===1){ g+=`<rect x="60" y="90" width="300" height="26" rx="6" fill="var(--C)"/><text x="210" y="108" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">gene A (5′ partner)</text><text x="60" y="80" font-size="12" fill="var(--mute)">chr 2</text>`;
      g+=`<rect x="440" y="170" width="300" height="26" rx="6" fill="var(--T)"/><text x="590" y="188" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">gene B (3′ partner, kinase domain)</text><text x="440" y="160" font-size="12" fill="var(--mute)">chr 5</text>`;
      if(ph===1) g+=`<path d="M300,116 C340,150 400,150 460,170" stroke="var(--A)" stroke-width="3" fill="none" stroke-dasharray="6 4"/><text x="380" y="146" text-anchor="middle" font-size="12.5" fill="var(--A)">breakpoint</text>`; }
    if(ph>=2){ g+=`<rect x="120" y="100" width="260" height="30" rx="6" fill="var(--C)"/><rect x="380" y="100" width="300" height="30" rx="6" fill="var(--T)"/><line x1="380" y1="92" x2="380" y2="138" stroke="var(--ink)" stroke-width="2"/>`;
      g+=`<text x="250" y="121" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">A exons 1–6</text><text x="530" y="121" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">B exons 12–20</text><text x="380" y="86" text-anchor="middle" font-size="12" fill="var(--ink)">junction</text>`; }
    if(ph===3){ for(let i=0;i<5;i++){ const y=160+i*20; const off=(i-2)*22; g+=`<rect x="${340+off}" y="${y}" width="80" height="11" rx="5" fill="var(--A)" opacity=".85"/><text x="${340+off+40}" y="${y+9}" text-anchor="middle" font-size="9.5" fill="#fff">split read</text>`; }
      for(let i=0;i<4;i++){ const y=280+i*18; g+=`<rect x="${250-i*16}" y="${y}" width="56" height="10" rx="5" fill="var(--G)"/><rect x="${470+i*18}" y="${y}" width="56" height="10" rx="5" fill="var(--G)"/><line x1="${306-i*16}" y1="${y+5}" x2="${470+i*18}" y2="${y+5}" stroke="var(--G)" stroke-dasharray="3 3"/>`; }
      g+=`<text x="620" y="192" font-size="12.5" fill="var(--A)">split reads cross the junction itself</text><text x="620" y="300" font-size="12.5" fill="var(--G)">spanning pairs sit either side</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- artefacts ---- */
function artefacts(el){
  const svg=stage(el,'0 0 800 300',260); let cur='readthrough';
  const K={readthrough:['Read-through transcription','Two neighbouring genes on the same strand are transcribed into one RNA. Very common, usually not a somatic event — callers flag pairs closer than ~100 kb on the same strand.'],
   homology:['Sequence homology / paralogues','Reads from a paralogue mismap across a family (e.g. a pseudogene), producing a convincing but false junction. Filter by mappability and require unique anchors on both sides.'],
   template:['Reverse-transcriptase template switching','RT jumps between templates during library prep, creating chimeric cDNA. Usually few supporting reads, no breakpoint consistency, and absent from DNA.'],
   real:['A real fusion','Many split reads with one consistent breakpoint, spanning pairs on both sides, in-frame open reading frame, and preferably DNA-level or orthogonal confirmation.']};
  const bar=R.h(`<div class="filters">${Object.keys(K).map((k,i)=>`<button data-k="${k}" class="${i?'':'on'}">${K[k][0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${K[cur][0]}</text>`;
    if(cur==='readthrough'){ g+=`<rect x="80" y="90" width="260" height="26" rx="6" fill="var(--C)"/><rect x="360" y="90" width="260" height="26" rx="6" fill="var(--T)"/><text x="210" y="108" text-anchor="middle" font-size="13" fill="#fff">GENE1</text><text x="490" y="108" text-anchor="middle" font-size="13" fill="#fff">GENE2</text><text x="350" y="80" text-anchor="middle" font-size="12" fill="var(--mute)">20 kb apart, same strand</text><path d="M80,140 H620" stroke="var(--A)" stroke-width="3"/><text x="350" y="162" text-anchor="middle" font-size="12.5" fill="var(--A)">one continuous transcript</text>`; }
    if(cur==='homology'){ g+=`<rect x="80" y="90" width="220" height="26" rx="6" fill="var(--C)"/><rect x="420" y="90" width="220" height="26" rx="6" fill="var(--C)" opacity=".5"/><text x="190" y="108" text-anchor="middle" font-size="13" fill="#fff">GENEX</text><text x="530" y="108" text-anchor="middle" font-size="13" fill="var(--ink)">GENEX pseudogene (96% identical)</text>`;
      for(let i=0;i<5;i++) g+=`<rect x="${150+i*30}" y="${140+i*16}" width="70" height="10" rx="5" fill="var(--mute)"/><path d="M${220+i*30},${145+i*16} C${320},${160+i*16} ${380},${150+i*16} ${440+i*10},${145+i*16}" stroke="var(--mute)" stroke-dasharray="3 3" fill="none"/>`;
      g+=`<text x="350" y="250" text-anchor="middle" font-size="12.5" fill="var(--mute)">MAPQ 0 reads: the aligner cannot tell the two copies apart</text>`; }
    if(cur==='template'){ g+=`<rect x="80" y="100" width="240" height="22" rx="6" fill="var(--C)"/><rect x="420" y="160" width="240" height="22" rx="6" fill="var(--T)"/><path d="M320,111 C380,111 380,171 420,171" stroke="var(--G)" stroke-width="3" fill="none"/><text x="370" y="205" text-anchor="middle" font-size="12.5" fill="var(--G)">RT jumps templates mid-synthesis</text><text x="80" y="250" font-size="12.5" fill="var(--mute)">Typical signature: 1–2 supporting reads, inconsistent breakpoints, no DNA support.</text>`; }
    if(cur==='real'){ g+=`<rect x="120" y="100" width="240" height="26" rx="6" fill="var(--C)"/><rect x="360" y="100" width="280" height="26" rx="6" fill="var(--T)"/><line x1="360" y1="92" x2="360" y2="134" stroke="var(--ink)" stroke-width="2"/>`;
      for(let i=0;i<7;i++) g+=`<rect x="${320+(i-3)*16}" y="${150+i*13}" width="80" height="9" rx="4" fill="var(--A)" opacity=".9"/>`;
      g+=`<text x="120" y="268" font-size="12.5" fill="var(--mute)">Consistent breakpoint, in-frame, both partners expressed, confirmed on DNA or by RT-PCR.</text>`; }
    cap.innerHTML=`<b>${K[cur][0]}.</b> ${K[cur][1]}`; svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=b.dataset.k; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: fusion evidence ---- */
function fusionLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Fusion transcript expression (TPM) <output></output></span><input type="range" id="ft" min="0.5" max="200" step="0.5" value="20"></label>
   <label><span>Library size (million read pairs) <output></output></span><input type="range" id="fd" min="5" max="150" step="5" value="50"></label>
   <label><span>Read length (bp) <output></output></span><input type="range" id="fl" min="50" max="250" step="25" value="100"></label>
   <label><span>Mean fragment length (bp) <output></output></span><input type="range" id="fi" min="150" max="500" step="25" value="250"></label>
   <label><span>Minimum anchor each side (bp) <output></output></span><input type="range" id="fa" min="8" max="40" value="20"></label>
   <label><span>Tumour purity / fusion-positive cells <output></output></span><input type="range" id="fp" min="5" max="100" step="5" value="60"></label>
   <button id="fr">Resample</button>
   <p class="note">Expected junction evidence for a 3 kb fusion transcript. A split read must cross the junction with enough unique sequence on both sides; a spanning pair must have its two mates on opposite sides.</p></div>
   <div><div class="fig" style="min-height:250px"><svg id="fpl"></svg></div><div class="stats" id="fst"></div><div class="verdict" id="fvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='fp'?'%':''); i.addEventListener('input',f); f();});
  let seed=4;
  const paint=()=>{ const tpm=+R.$('#ft',el).value, M=+R.$('#fd',el).value, L=+R.$('#fl',el).value, frag=+R.$('#fi',el).value, anchor=+R.$('#fa',el).value, pur=+R.$('#fp',el).value/100;
    const rnd=R.rng(seed*53); const txLen=3000;
    /* reads from this transcript: TPM share x library size, scaled by fraction of positive cells */
    const reads=tpm*1e-6*M*1e6*pur;                       // read pairs originating from the fusion transcript
    const effLen=Math.max(1,txLen-frag);
    const pSplit=Math.max(0,(L-2*anchor))/effLen*2;        // either mate can cross the junction
    const pSpan=Math.max(0,(frag-2*L))/effLen;             // junction inside the unsequenced insert
    const lamSplit=reads*pSplit, lamSpan=reads*pSpan;
    const pois=lam=>{ if(lam>30) return Math.max(0,Math.round(lam+R.gauss(rnd)*Math.sqrt(lam))); let k=0,p=1,L2=Math.exp(-lam); do{k++;p*=rnd();}while(p>L2&&k<400); return k-1; };
    const nSplit=pois(lamSplit), nSpan=pois(lamSpan);
    const called=nSplit>=3&&nSplit+nSpan>=5;
    const svg=R.$('#fpl',el), W=svg.parentNode.clientWidth||520, H=250; const jx=W/2;
    let g=`<rect x="20" y="60" width="${jx-20}" height="22" rx="5" fill="var(--C)"/><rect x="${jx}" y="60" width="${W-20-jx}" height="22" rx="5" fill="var(--T)"/><line x1="${jx}" y1="52" x2="${jx}" y2="92" stroke="var(--ink)" stroke-width="2"/><text x="${jx}" y="46" text-anchor="middle" font-size="12" fill="var(--ink)">junction</text>`;
    const showS=Math.min(nSplit,8), showP=Math.min(nSpan,6);
    for(let i=0;i<showS;i++){ const off=(i-showS/2)*18; const w=L*0.9; g+=`<rect x="${jx+off-w/2}" y="${100+i*13}" width="${w}" height="9" rx="4" fill="var(--A)" opacity=".9"/>`; }
    for(let i=0;i<showP;i++){ const y=100+showS*13+10+i*13; const d=60+i*14; g+=`<rect x="${jx-d-50}" y="${y}" width="46" height="9" rx="4" fill="var(--G)"/><rect x="${jx+d}" y="${y}" width="46" height="9" rx="4" fill="var(--G)"/><line x1="${jx-d-4}" y1="${y+4.5}" x2="${jx+d}" y2="${y+4.5}" stroke="var(--G)" stroke-dasharray="3 3"/>`; }
    g+=`<text x="20" y="${H-8}" font-size="12" fill="var(--mute)">green = split reads (shown up to 8) · amber = spanning pairs (up to 6)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#fst',el).innerHTML=`<div class="stat"><b>${nSplit}</b><span>split reads (expected ${lamSplit.toFixed(1)})</span></div><div class="stat"><b>${nSpan}</b><span>spanning pairs (expected ${lamSpan.toFixed(1)})</span></div><div class="stat"><b>${called?'yes':'no'}</b><span>passes a typical threshold</span></div><div class="stat"><b>${Math.round(reads)}</b><span>read pairs from the fusion</span></div>`;
    let v='';
    if(pSpan<=0) v+=`<b>No spanning pairs are possible:</b> with ${L} bp reads and ${frag} bp fragments the mates overlap, so every informative read must cross the junction itself. Longer fragments restore this second line of evidence. `;
    if(nSplit<3) v+=`<b>Too little junction evidence.</b> At ${tpm} TPM and ${M} M read pairs only ${lamSplit.toFixed(1)} split reads are expected. Low-expressed fusions need deeper sequencing, targeted panels (anchored multiplex PCR) or longer reads. `;
    if(anchor>30) v+='A long required anchor improves specificity but loses genuine split reads near the junction. ';
    if(!v) v=`Comfortable evidence: ${nSplit} split reads and ${nSpan} spanning pairs with one consistent breakpoint. For a clinical report this would still need the frame checked, the partners\' expression confirmed and orthogonal validation.`;
    R.$('#fvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,100);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#fr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#fpl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'fusion', title:'Gene fusion detection', short:'Gene fusions', track:'Transcriptomics', color:'var(--C)', level:'Intermediate', time:'≈ 3 hours', hero:'fusionHero',
 tagline:'Find chimeric transcripts in RNA-seq: split reads and spanning pairs, callers and their filters, read-through and homology artefacts, DNA confirmation, long reads, and clinical reporting of actionable fusions.',
 overview:`<p>A gene fusion joins parts of two genes into one transcript. Many are potent oncogenic drivers — BCR::ABL1 in CML, EML4::ALK in lung cancer, TMPRSS2::ERG in prostate cancer, NTRK fusions across tumour types — and several are directly actionable with approved inhibitors, which makes detection a routine clinical question rather than a research curiosity.</p>
 <p>RNA-seq is the most sensitive discovery route because the fusion is expressed and the junction is precise at base resolution. The difficulty is specificity: libraries are full of chimeric artefacts, neighbouring genes are transcribed together, and paralogues mismap. This module covers the evidence types, the callers, and the filters that separate a driver from a laboratory artefact.</p>`,
 objectives:['Explain split-read and spanning-pair evidence and what limits each','Run and compare fusion callers (Arriba, STAR-Fusion, FusionCatcher)','Recognise read-through, homology and template-switching artefacts','Decide when DNA or long-read confirmation is needed','Judge whether a fusion is in frame and retains the functional domain','Report fusions to clinical standards with orthogonal validation'],
 concepts:[
  {title:'What the reads look like',html:`<p>Two kinds of evidence support a fusion junction:</p>
  <ul><li><b>Split (junction) reads</b> cross the breakpoint. The aligner soft-clips one part and places it on the partner gene. They give base-level precision, and their number depends on expression, read length and how much unique sequence (the <b>anchor</b>) each side needs.</li>
  <li><b>Spanning (discordant) pairs</b> have one mate in each partner, with the junction inside the unsequenced middle of the fragment. They add independent support — but only if fragments are longer than twice the read length, which the lab demonstrates.</li></ul>
  <p>Callers combine both, then score the breakpoint by consistency, anchor length, the number of distinct start positions (duplicates inflate counts), and whether both partners are otherwise expressed.</p>`},
  {title:'Callers and how they differ',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Tool</th><th>Approach</th><th>Notes</th></tr></thead><tbody>
  <tr><td>Arriba</td><td>Uses STAR chimeric output with extensive blacklists and filters</td><td>Fast, high precision, good visualisation; widely used clinically</td></tr>
  <tr><td>STAR-Fusion (CTAT)</td><td>Chimeric junctions mapped against a curated reference library</td><td>Ships FusionInspector for in-silico validation</td></tr>
  <tr><td>FusionCatcher</td><td>Multiple aligners plus large artefact databases</td><td>Sensitive, slower, many candidates to triage</td></tr>
  <tr><td>JAFFA, SQUID, INTEGRATE</td><td>Assembly- or DNA-aware strategies</td><td>Useful for complex or non-canonical events</td></tr>
  <tr><td>FusionInspector / confirmation</td><td>Re-align reads to candidate fusion contigs</td><td>Removes many mapping artefacts</td></tr></tbody></table></div>
  <p>Benchmarks consistently show that <b>no single caller is sufficient</b>: intersecting two or three raises precision substantially, at some cost in sensitivity. For clinical panels, anchored multiplex PCR assays (e.g. Archer-style) detect fusions with unknown partners at much lower input and depth.</p>`},
  {title:'Artefacts and filters',anim:'artefacts',caption:'Four patterns that look alike in a results table and are completely different in origin.',html:`<ul><li><b>Read-through transcription</b> between neighbouring same-strand genes — biologically real RNA, rarely a somatic driver. Filter by distance (&lt; 100 kb) and strand unless specifically of interest.</li>
  <li><b>Homology and paralogues</b>: pseudogenes and gene families produce confident but wrong junctions. Require unique anchors, check mappability, and use caller blacklists built from normal tissue.</li>
  <li><b>Template switching</b> during reverse transcription creates chimeric cDNA with few supporting reads and inconsistent breakpoints.</li>
  <li><b>PCR chimeras and index hopping</b>: use unique dual indexes and watch for the same fusion appearing at low level across a batch.</li>
  <li><b>Normal-tissue fusions</b> exist; compare against panels of normals and databases of recurrent artefacts.</li></ul>`},
  {title:'Interpretation: frame, domains and partners',html:`<ul><li><b>Reading frame</b>: an in-frame fusion can produce a chimeric protein; out-of-frame usually truncates. Callers report frame, but confirm against the transcript used.</li>
  <li><b>Retained domains</b>: the oncogenic logic is usually a kinase domain from the 3′ partner placed under a strong promoter or dimerisation domain from the 5′ partner. Check which functional domains survive the breakpoint.</li>
  <li><b>Recurrence</b>: is this pair known (COSMIC, Mitelman, ChimerDB, FusionGDB)? Novel partners of a known oncogene (NTRK1/2/3, ALK, ROS1, RET, FGFR1-3) are often still actionable.</li>
  <li><b>Expression</b>: a driver fusion is usually well expressed, and often raises expression of the 3′ partner's kinase domain relative to its 5′ end — a useful orthogonal signal.</li></ul>`},
  {title:'DNA and long reads',html:`<p>RNA shows the expressed junction; DNA shows the rearrangement. Whole-genome sequencing with SV callers (Manta, GRIDSS2) finds the genomic breakpoint, which may be intronic and far from the RNA junction. Agreement between RNA and DNA is strong evidence; disagreement usually means a read-through, a complex event, or an artefact.</p>
  <p><b>Long-read RNA sequencing</b> (PacBio Kinnex, ONT cDNA) reads the entire chimeric transcript in one molecule, resolving which isoform of each partner is involved and confirming the frame directly — see the long-read module. Targeted long-read assays are increasingly used for confirmation.</p>`},
  {title:'Clinical reporting',html:`<ul><li>Report the <b>5′ and 3′ partners in order</b> with the convention <code>GENE1::GENE2</code>, exon-level breakpoints, transcript IDs, frame, and supporting read counts.</li>
  <li>Confirm clinically actionable calls orthogonally: FISH (break-apart probes), RT-PCR with Sanger, a targeted panel, or a second platform.</li>
  <li>State the assay's limits: fusions with partners not in a panel's design, low-expressed fusions, and those in regions of poor mappability may be missed.</li>
  <li>Link to actionability through OncoKB, CIViC or local guidelines — and remember that an actionable fusion in the wrong tumour context may not confer sensitivity.</li></ul>`}
 ],
 workflow:{title:'Fusion detection from RNA-seq',steps:[
  {phase:'wet',name:'Library choice',tools:'rRNA-depleted total RNA or poly-A',in:'RNA',out:'Library',what:'Longer fragments and paired-end reads give both evidence types; FFPE RNA needs probe-based or targeted assays.',qc:'DV200 for FFPE; adequate library complexity.'},
  {phase:'raw',name:'Sequence deeply enough',tools:'2×100–150',in:'Library',out:'FASTQ',what:'50–100 M read pairs for discovery; targeted panels need far less.'},
  {phase:'pre',name:'Chimeric alignment',tools:'STAR with chimeric settings',in:'FASTQ',out:'Chimeric junctions',what:'Enable chimeric detection and keep the chimeric output needed by callers.',cmd:'STAR --genomeDir star_idx --readFilesIn R1.fq.gz R2.fq.gz --readFilesCommand zcat \\\n  --outSAMtype BAM Unsorted --chimSegmentMin 10 --chimOutType WithinBAM SoftClip \\\n  --chimJunctionOverhangMin 10 --chimScoreMin 1 --chimScoreJunctionNonGTAG -1 \\\n  --chimMultimapNmax 50 --peOverlapNbasesMin 10 --alignSplicedMateMapLminOverLmate 0.5'},
  {phase:'core',name:'Call fusions',tools:'Arriba, STAR-Fusion, FusionCatcher',in:'Chimeric junctions',out:'Candidate fusions',what:'Run at least two callers with their recommended blacklists and reference libraries.',cmd:'arriba -x Aligned.out.bam -o fusions.tsv -O fusions.discarded.tsv \\\n  -a GRCh38.fa -g gencode.gtf -b blacklist_hg38.tsv.gz \\\n  -k known_fusions_hg38.tsv.gz -t known_fusions_hg38.tsv.gz -p protein_domains_hg38.gff3'},
  {phase:'qc',name:'Filter artefacts',tools:'caller filters, panel of normals',in:'Candidate fusions',out:'Filtered list',what:'Remove read-throughs, homologous pairs, low-anchor and duplicate-driven calls, and anything recurrent in normals.',qc:'Breakpoint consistent across supporting reads; both partners expressed.'},
  {phase:'core',name:'In-silico validation',tools:'FusionInspector',in:'Filtered list',out:'Validated candidates',what:'Re-align reads to candidate fusion contigs to confirm the junction and count evidence cleanly.'},
  {phase:'down',name:'Annotate and interpret',tools:'Arriba plots, COSMIC, OncoKB',in:'Validated candidates',out:'Interpreted fusions',what:'Frame, retained domains, recurrence, expression of the partners, actionability.'},
  {phase:'down',name:'Orthogonal confirmation',tools:'FISH, RT-PCR, DNA SV calling, long reads',in:'Interpreted fusions',out:'Confirmed fusions',what:'Required for clinically actionable calls; DNA breakpoints or a second technology.'},
  {phase:'out',name:'Report',tools:'HGVS-style nomenclature',in:'Confirmed fusions',out:'Report',what:'GENE1::GENE2 with exons, transcripts, frame, read support, method and limitations.'}]},
 codeIntro:'STAR with chimeric output feeding Arriba and STAR-Fusion; <a href="https://nf-co.re/rnafusion" target="_blank" rel="noopener">nf-core/rnafusion</a> runs several callers and produces a merged report.',
 code:[
  {title:'Run several callers with nf-core/rnafusion',lang:'bash',code:'nextflow run nf-core/rnafusion -r 3.0.2 -profile docker \\\n  --build_references --genomes_base refs --outdir refs\n\nnextflow run nf-core/rnafusion -r 3.0.2 -profile docker \\\n  --input samplesheet.csv --genomes_base refs --outdir results \\\n  --arriba --starfusion --fusioncatcher --fusioninspector_filter',note:'The merged report shows which callers support each candidate — the single most useful filter in practice.'},
  {title:'Triage a candidate list in R',lang:'r',code:'library(dplyr); library(readr)\nfus <- read_tsv("fusions.tsv")\n\ntriaged <- fus |>\n  filter(confidence != "low",\n         split_reads1 + split_reads2 >= 3,\n         discordant_mates >= 1,\n         !grepl("read-through|duplicates|homolog", filters)) |>\n  mutate(same_chrom_close = site1 == site2 &\n           abs(as.numeric(sub(".*:", "", breakpoint1)) -\n               as.numeric(sub(".*:", "", breakpoint2))) < 1e5) |>\n  filter(!same_chrom_close) |>\n  arrange(desc(split_reads1 + split_reads2 + discordant_mates))\n\ntriaged |> select(`#gene1`, gene2, breakpoint1, breakpoint2, reading_frame,\n                  split_reads1, split_reads2, discordant_mates, confidence) |> head(10)'},
  {title:'Check expression imbalance across the breakpoint',lang:'bash',code:'# a 3\x27 kinase partner in a driver fusion is often over-expressed relative to its 5\x27 end\nsamtools depth -a -r chr2:29190000-29230000 Aligned.sortedByCoord.out.bam \\\n | awk \x27{ if ($2 < 29210000) a += $3; else b += $3 } END { printf "5\x27 mean %.1f, 3\x27 mean %.1f, ratio %.2f\\n", a/20000, b/20000, (b/20000)/(a/20000) }\x27'},
  {title:'Confirm on DNA and with long reads',lang:'bash',code:'# genomic breakpoint from WGS\nmanta --tumorBam tumour.bam --normalBam normal.bam --referenceFasta GRCh38.fa --runDir manta\nmanta/runWorkflow.py -j 16\nbcftools view manta/results/variants/somaticSV.vcf.gz | grep -E "BND|ALK|EML4"\n\n# full-length chimeric transcript from long reads\nminimap2 -ax splice:hq -uf GRCh38.fa isoseq_flnc.fq.gz | samtools sort -o lr.bam\n# inspect supplementary alignments spanning both partners'}],
 sim:'fusionLab', simTitle:'Lab: will you see the fusion?', simIntro:'Set the fusion transcript expression, library size, read length and fragment length, and see how much junction evidence you can expect. Note what happens to spanning pairs when fragments are shorter than twice the read length.',
 sims:{fusionLab}, anims:{fusionHero,artefacts},
 pitfalls:[
  {t:'Read-throughs reported as fusions',d:'Neighbouring same-strand genes produce chimeric RNA routinely. Filter by distance and strand.'},
  {t:'One caller only',d:'Precision rises sharply when two or three callers agree; single-caller lists are full of artefacts.'},
  {t:'Duplicate-driven support',d:'Ten identical reads are one molecule. Check distinct start positions, not raw counts.'},
  {t:'Short fragments',d:'When fragments are shorter than twice the read length, spanning-pair evidence disappears entirely.'},
  {t:'Ignoring frame and domains',d:'An out-of-frame junction rarely produces an oncoprotein; report frame and retained domains.'},
  {t:'No orthogonal confirmation',d:'Clinically actionable fusions need a second method before reporting.'}],
 practice:{intro:'Fusion calling is a specificity problem: libraries are full of chimeric artefacts, and the callers return long lists by default.',dos:['<b>Run at least two callers and require agreement</b> for anything you will act on.','<b>Check distinct start positions, not raw read counts</b> — duplicates inflate support.','<b>Filter read-throughs by distance and strand</b> (same-strand neighbours under ~100 kb).','<b>Validate in silico with FusionInspector</b> before any wet-lab step.','<b>Check reading frame and retained functional domains</b>, and report transcript IDs with exon-level breakpoints.','<b>Confirm actionable fusions orthogonally</b> — FISH, RT-PCR with Sanger, DNA SV calling, or long reads.','<b>Use anchored multiplex PCR panels for low-input FFPE</b> where partners are unknown.','<b>Report using <code>GENE1::GENE2</code> convention</b> with the 5′ partner first.'],donts:['<b>Don\'t report a fusion supported by one caller and a handful of duplicate reads.</b>','<b>Don\'t ignore paralogues and pseudogenes</b> — they produce confident false junctions.','<b>Don\'t expect spanning pairs when fragments are shorter than twice the read length.</b>','<b>Don\'t assume an actionable fusion confers sensitivity in any tumour context.</b>','<b>Don\'t treat a fusion detected in normal tissue as abnormal</b>; some are recurrent in normals.','<b>Don\'t skip the frame check</b> and then describe a chimeric protein.'],recovery:[{s:'Hundreds of candidate fusions',c:'Single-caller output with default filters, including read-throughs and homology artefacts.',f:'Intersect callers, apply distance/strand filters, remove blacklisted pairs, and require consistent breakpoints.'},{s:'A fusion with 40 reads all starting at one position',c:'PCR duplicates of one molecule.',f:'Count distinct start positions; deduplicate and re-score.'},{s:'Fusion detected in RNA but no genomic breakpoint',c:'Read-through, template switching, or an intronic genomic breakpoint far from the RNA junction.',f:'Check distance and strand; WGS breakpoints can be far away, so absence is not disproof — but combined with low read support it is.'},{s:'Low-expressed fusion missed in a sample that should have it',c:'Insufficient depth or degraded FFPE RNA.',f:'Use a targeted anchored-multiplex assay; report the limit of detection.'}],rules:'<b>Two callers, distinct start positions, consistent breakpoints, correct frame — then orthogonal confirmation before anyone acts.</b>'},
 quiz:[
  {q:'What is a split read in fusion detection?',o:['A read with low quality','A read that crosses the fusion junction, aligning partly to each partner','A duplicate read','A read with an indel'],a:1,why:'It is soft-clipped at the breakpoint and gives base-level precision.'},
  {q:'With 150 bp reads and 250 bp fragments, how much spanning-pair evidence do you expect?',o:['Plenty','Almost none, because the mates overlap and leave no unsequenced middle','More than split reads','It depends on GC content'],a:1,why:'Spanning pairs require the junction to fall between the two mates.'},
  {q:'Two adjacent same-strand genes 20 kb apart give a chimeric transcript. Most likely?',o:['A driver fusion','Read-through transcription','Template switching','Index hopping'],a:1,why:'Read-through is common and usually filtered by distance and strand.'},
  {q:'A fusion is supported by 40 reads, all starting at the same position. What should you check?',o:['The reading frame','Whether they are PCR duplicates of one molecule','The gene names','The GC content'],a:1,why:'Distinct start positions, not raw read counts, measure independent support.'},
  {q:'Why do many clinical labs use anchored multiplex PCR panels for fusions?',o:['They are cheaper than FISH only','They detect fusions with unknown partners from low-input FFPE RNA at modest depth','They sequence DNA','They avoid reporting frames'],a:1,why:'One gene-specific primer plus an adapter primer captures unknown partners.'},
  {q:'What does FusionInspector do?',o:['Calls fusions de novo','Re-aligns reads to candidate fusion contigs to validate junctions in silico','Performs FISH','Assembles genomes'],a:1,why:'It is a validation step that removes many mapping artefacts.'}],
 resources:[
  {t:'Arriba',u:'https://arriba.readthedocs.io/',d:'fusion detection, filters and plots'},
  {t:'STAR-Fusion / CTAT',u:'https://github.com/STAR-Fusion/STAR-Fusion/wiki',d:'caller plus FusionInspector'},
  {t:'nf-core/rnafusion',u:'https://nf-co.re/rnafusion',d:'multi-caller pipeline'},
  {t:'Mitelman database',u:'https://mitelmandatabase.isb-cgc.org/',d:'chromosome aberrations and gene fusions in cancer'},
  {t:'COSMIC fusions',u:'https://cancer.sanger.ac.uk/cosmic/fusion',d:'curated cancer fusions'},
  {t:'OncoKB',u:'https://www.oncokb.org/',d:'actionability of fusion alterations'}]
});
})();
