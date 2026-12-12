/* Module: Viral informatics & genomic surveillance */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: swab to lineage to tree ---- */
function virHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Sequence the virus from a clinical or environmental sample','Build a consensus genome — and mark what you could not see','Assign a lineage against a reference nomenclature','Place it on a tree with time and place attached'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(41);
    if(ph===0){ g+=`<rect x="90" y="150" width="620" height="18" rx="9" fill="var(--panel2)" stroke="var(--line)"/><text x="90" y="140" font-size="12" fill="var(--mute)">viral genome (~30 kb)</text>`;
      for(let i=0;i<24;i++){ const x=96+i*26; g+=`<rect x="${x}" y="${(i%2?176:124)}" width="44" height="10" rx="5" fill="var(--A)" opacity=".8"/>`; }
      g+=`<text x="90" y="236" font-size="12.5" fill="var(--mute)">tiled amplicons: overlapping PCR products covering the genome, the standard for clinical surveillance</text>`;
      g+=`<text x="90" y="262" font-size="12.5" fill="var(--mute)">alternatives: bait capture for degraded samples, untargeted metagenomics for unknown agents</text>`; }
    if(ph===1){ g+=`<rect x="90" y="150" width="620" height="24" rx="6" fill="var(--C)" opacity=".7"/>`;
      [[200,60],[420,34],[560,20]].forEach(([x,w])=>g+=`<rect x="${x}" y="150" width="${w}" height="24" fill="var(--panel2)" stroke="var(--T)" stroke-dasharray="3 2"/><text x="${x+w/2}" y="${144}" text-anchor="middle" font-family="${FM}" font-size="11" fill="var(--T)">NNN</text>`);
      g+=`<text x="90" y="212" font-size="12.5" fill="var(--T)">low coverage becomes N, not reference</text><text x="90" y="236" font-size="12.5" fill="var(--mute)">calling reference bases where you have no reads invents data and hides real deletions</text>`; }
    if(ph===2){ const LIN=[['B.1.1.7',0.18],['BA.2',0.32],['XBB.1.5',0.27],['JN.1',0.23]];
      let x=110; LIN.forEach(([n,f],i)=>{ g+=`<rect x="${x}" y="120" width="${f*560}" height="46" fill="${['var(--C)','var(--A)','var(--T)','var(--G)'][i]}"/><text x="${x+f*560/2}" y="149" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">${n}</text>`; x+=f*560; });
      g+=`<text x="110" y="208" font-size="12.5" fill="var(--mute)">Pango lineages are a nomenclature for epidemiological tracking, not a taxonomy —</text><text x="110" y="232" font-size="12.5" fill="var(--mute)">designations are added, renamed and withdrawn as the tree is re-examined</text>`; }
    if(ph===3){ const N=[[120,190],[220,140],[220,240],[330,110],[330,170],[330,220],[330,270],[460,100],[460,150],[460,210],[460,250],[460,290],[600,120],[600,180],[600,240],[600,300]];
      const E=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[3,7],[3,8],[4,9],[5,10],[6,11],[7,12],[8,13],[9,14],[10,15]];
      E.forEach(([a,b])=>g+=`<path d="M${N[a][0]},${N[a][1]} H${(N[a][0]+N[b][0])/2} V${N[b][1]} H${N[b][0]}" stroke="var(--line)" stroke-width="1.8" fill="none"/>`);
      N.forEach(([x,y],i)=>g+=`<circle cx="${x}" cy="${y}" r="${i>7?5:4}" fill="${['var(--C)','var(--A)','var(--T)','var(--G)'][i%4]}"/>`);
      g+=`<line x1="110" y1="330" x2="640" y2="330" stroke="var(--line)"/>`;
      ['Jan','Mar','May','Jul','Sep'].forEach((m,i)=>g+=`<text x="${120+i*130}" y="348" text-anchor="middle" font-size="11" fill="var(--mute)">${m}</text>`);
      g+=`<text x="660" y="190" font-size="12.5" fill="var(--mute)">a time tree:</text><text x="660" y="212" font-size="12.5" fill="var(--mute)">branch length</text><text x="660" y="232" font-size="12.5" fill="var(--mute)">is calendar time</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- sequencing strategies ---- */
function strategies(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Tiled amplicon (ARTIC-style)','Overlapping PCR products across a known genome. Cheap, works at high Ct (low viral load), and dominates clinical surveillance. Vulnerable to primer-site mutations, which cause amplicon dropout that looks like deletion.','var(--A)'],
   ['Bait capture / hybridisation','Biotinylated probes pull viral fragments out of a complex library. More tolerant of primer-site mutation and divergent strains, keeps some host context, costs more and needs more input.','var(--C)'],
   ['Untargeted metagenomics','Sequence everything and find the virus afterwards. The only approach that can detect an unexpected or novel agent, but viral reads may be one in a million without host depletion.','var(--T)'],
   ['Direct RNA / long read','Nanopore or PacBio reads spanning whole genomes and subgenomic RNAs; resolves recombination, structural variation and transcript architecture directly, with higher per-base error.','var(--G)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0].replace('(','')}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(13+cur*5);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    g+=`<rect x="70" y="150" width="660" height="20" rx="10" fill="var(--panel2)" stroke="var(--line)"/>`;
    if(cur===0){ for(let i=0;i<22;i++){ const x=76+i*30; const drop=i===9||i===10;
        g+=`<rect x="${x}" y="${(i%2?184:124)}" width="50" height="11" rx="5" fill="${drop?'var(--T)':c}" opacity="${drop?0.25:0.85}"/>`;
        if(drop) g+=`<text x="${x+25}" y="${(i%2?208:118)}" text-anchor="middle" font-size="10" fill="var(--T)">dropout</text>`; } }
    if(cur===1){ for(let i=0;i<16;i++){ const x=80+i*42; g+=`<path d="M${x},128 q10,-14 20,0" stroke="${c}" stroke-width="3" fill="none"/><rect x="${x-6}" y="${134+((i*7)%22)}" width="44" height="9" rx="4" fill="${c}" opacity=".75"/>`; }
      g+=`<text x="80" y="226" font-size="12.5" fill="var(--mute)">probes tolerate mismatches, so divergent strains are still captured</text>`; }
    if(cur===2){ for(let i=0;i<180;i++){ const x=70+rnd()*660, y=90+rnd()*160; const viral=rnd()<0.012;
        g+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${viral?14:9}" height="5" rx="2.5" fill="${viral?c:'var(--mute)'}" opacity="${viral?1:0.3}"/>`; }
      g+=`<text x="70" y="250" font-size="12.5" fill="${c}">coloured = viral reads; the rest is host and bacteria</text>`; }
    if(cur===3){ for(let i=0;i<5;i++){ const y=104+i*34, w=180+rnd()*460; g+=`<rect x="${76+rnd()*60}" y="${y}" width="${w}" height="11" rx="5" fill="${c}" opacity=".8"/>`; }
      g+=`<text x="76" y="250" font-size="12.5" fill="var(--mute)">one read can span a recombination junction that short reads can only infer</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: amplicon dropout and consensus quality ---- */
function consensusLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Amplicons in the scheme <output></output></span><input type="range" id="va" min="20" max="200" step="2" value="98"></label>
   <label><span>Mean read depth <output></output></span><input type="range" id="vd" min="5" max="2000" step="5" value="400"></label>
   <label><span>Amplicon efficiency spread <output></output></span><input type="range" id="ve" min="0" max="100" value="45"></label>
   <label><span>Primer-site mutations <output></output></span><input type="range" id="vm" min="0" max="12" value="2"></label>
   <label><span>Minimum depth to call a base <output></output></span><input type="range" id="vt" min="1" max="100" value="20"></label>
   <label><span>Sample Ct (viral load proxy) <output></output></span><input type="range" id="vc" min="15" max="38" value="24"></label>
   <button id="vr">Resample</button>
   <p class="note">A 30 kb genome covered by overlapping amplicons. Efficiency varies between amplicons; a mutation under a primer knocks one out entirely. Bases below the depth threshold become N.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="vp"></svg></div><div class="stats" id="vst"></div><div class="verdict" id="vvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='ve'?'%':''); i.addEventListener('input',f); f();});
  let seed=2;
  const paint=()=>{ const nA=+R.$('#va',el).value, depth=+R.$('#vd',el).value, spread=+R.$('#ve',el).value/100,
      nMut=+R.$('#vm',el).value, minD=+R.$('#vt',el).value, ct=+R.$('#vc',el).value;
    const rnd=R.rng(seed*63); const G=29903;
    /* viral load factor: each Ct is roughly a doubling, 24 taken as the reference point */
    const load=Math.pow(2,(24-ct)*0.8);
    const eff=[]; for(let i=0;i<nA;i++) eff.push(Math.max(0.02,1+R.gauss(rnd)*spread));
    const dropped=new Set();
    for(let i=0;i<nMut;i++) dropped.add(Math.floor(rnd()*nA));
    dropped.forEach(i=>eff[i]=0.004);
    const aLen=Math.round(G/nA*1.25), step=G/nA;
    const cov=new Float32Array(G);
    for(let i=0;i<nA;i++){ const s=Math.round(i*step), e=Math.min(G,s+aLen); const d=depth*load*eff[i];
      for(let x=s;x<e;x++) cov[x]+=d/1.25; }
    let nN=0; for(let x=0;x<G;x++) if(cov[x]<minD) nN++;
    const pctN=nN/G*100;
    /* longest N run */
    let run=0,maxRun=0; for(let x=0;x<G;x++){ if(cov[x]<minD){run++; if(run>maxRun)maxRun=run;} else run=0; }
    const medCov=(()=>{ const a=Array.from(cov).sort((p,q)=>p-q); return a[Math.floor(G/2)]; })();
    const svg=R.$('#vp',el), W=svg.parentNode.clientWidth||520, H=260;
    const X=p=>50+p/G*(W-70);
    const mx=Math.max(10,...Array.from({length:300},(_,i)=>cov[Math.min(G-1,Math.floor(i*G/300))]||0));
    const Y=v=>190-Math.min(1,Math.log10(1+v)/Math.log10(1+mx))*150;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">coverage across the genome (log scale) · shaded = below the calling threshold</text>`;
    let d='';
    for(let i=0;i<=600;i++){ const p=Math.min(G-1,Math.floor(i*G/600)); d+=(i?'L':'M')+X(p).toFixed(1)+','+Y(cov[p]).toFixed(1); }
    g+=`<path d="${d}" stroke="var(--C)" stroke-width="1.8" fill="none"/>`;
    /* N regions */
    let s0=null;
    for(let i=0;i<=600;i++){ const p=Math.min(G-1,Math.floor(i*G/600)); const lo=cov[p]<minD;
      if(lo&&s0===null) s0=p; if((!lo||i===600)&&s0!==null){ g+=`<rect x="${X(s0)}" y="40" width="${Math.max(1,X(p)-X(s0))}" height="150" fill="var(--T)" opacity=".18"/>`; s0=null; } }
    g+=`<line x1="50" y1="${Y(minD)}" x2="${W-20}" y2="${Y(minD)}" stroke="var(--A)" stroke-dasharray="5 4"/><text x="${W-24}" y="${Y(minD)-6}" text-anchor="end" font-size="11" fill="var(--A)">min depth ${minD}×</text>`;
    g+=`<line x1="50" y1="190" x2="${W-20}" y2="190" stroke="var(--line)"/>`;
    [0,10000,20000,29903].forEach(p=>g+=`<text x="${X(p)}" y="208" text-anchor="middle" font-size="10.5" fill="var(--mute)">${(p/1000).toFixed(0)}kb</text>`);
    /* consensus strip */
    g+=`<text x="16" y="230" font-size="11.5" fill="var(--mute)">consensus</text>`;
    for(let i=0;i<300;i++){ const p=Math.floor(i*G/300); const lo=cov[p]<minD;
      g+=`<rect x="${X(p)}" y="236" width="${(W-70)/300+0.8}" height="14" fill="${lo?'var(--T)':'var(--C)'}" opacity="${lo?0.75:0.85}"/>`; }
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const callable=pctN<5, pangoOk=pctN<10;
    R.$('#vst',el).innerHTML=`<div class="stat"><b>${pctN.toFixed(1)}%</b><span>genome called N</span></div><div class="stat"><b>${maxRun.toLocaleString()}</b><span>longest N run (bp)</span></div><div class="stat"><b>${Math.round(medCov).toLocaleString()}×</b><span>median depth</span></div><div class="stat"><b>${dropped.size}</b><span>amplicons dropped out</span></div>`;
    let v='';
    if(dropped.size>0) v+=`<b>${dropped.size} amplicon${dropped.size>1?'s':''} failed because of a primer-site mutation</b>, leaving ${maxRun.toLocaleString()} bp of continuous N. This is the single most important artefact in amplicon surveillance: a dropout is indistinguishable from a deletion in the consensus, and it has repeatedly caused real deletions to be reported where there were none — and real mutations to be missed. The fix is to check the coverage profile, not just the FASTA, and to update primer schemes as the virus evolves. `;
    if(ct>32) v+=`<b>A high Ct (${ct}) means very little template.</b> Coverage becomes patchy and stochastic, minor-variant calls become unreliable, and PCR jackpotting dominates. Most surveillance programmes set a Ct cut-off and reject samples above it rather than publishing a half-empty genome. `;
    if(pctN>=10) v+=`<b>At ${pctN.toFixed(1)}% N this genome should not be lineage-assigned.</b> Pangolin and Nextclade flag sequences with too much missing data, because defining mutations may simply be unobserved — the assignment then reflects the gaps, not the virus. `;
    else if(pctN>=5) v+=`At ${pctN.toFixed(1)}% N the assignment is possible but should be flagged; a lineage call made on an incomplete genome tends to collapse to a parent lineage. `;
    if(minD<10) v+=`<b>A threshold of ${minD}× is too permissive.</b> At low depth a single PCR error or an index-hopped read can become a consensus base, which creates phantom mutations that then propagate into trees and lineage definitions. `;
    if(spread>0.7) v+='Highly variable amplicon efficiency produces a saw-tooth coverage profile; rebalancing primer pool concentrations usually helps more than sequencing deeper. ';
    if(!v) v=`A clean genome: ${pctN.toFixed(1)}% N, median depth ${Math.round(medCov)}×. Deposit the BAM or the coverage profile alongside the consensus — the consensus alone cannot be re-examined when a lineage definition changes six months later.`;
    R.$('#vvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#vr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#vp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'viralinfo', title:'Viral informatics & genomic surveillance', short:'Viral informatics', track:'Genomics', color:'var(--A)', level:'Intermediate', time:'≈ 4 hours', hero:'virHero',
 tagline:'From swab to phylogeny: amplicon and capture sequencing, consensus calling and its artefacts, lineage nomenclature, time-scaled trees and phylodynamics, within-host diversity, recombination, wastewater and virus discovery.',
 overview:`<p>Viral genomics is the fastest feedback loop in biology: a sample sequenced today can change a public-health decision this week. The analysis is deceptively simple — small genomes, a known reference, a well-trodden pipeline — and the errors are correspondingly easy to make and hard to see, because a consensus FASTA looks the same whether it was built from 2,000× coverage or from two reads and an assumption.</p>
 <p>This module covers the parts specific to viruses: amplicon dropout, consensus calling, lineage nomenclature, time-scaled phylogenetics and phylodynamics, within-host variation, recombination, and the special cases of wastewater and unknown-pathogen discovery.</p>`,
 objectives:['Choose between amplicon, capture and metagenomic sequencing','Build a consensus genome and recognise dropout artefacts','Assign lineages and know when not to','Build and interpret a time-scaled tree','Distinguish within-host diversity from sequencing error','Detect recombination and interpret wastewater mixtures'],
 concepts:[
  {title:'Viral genomes are different',html:`<ul><li><b>Small and fast.</b> RNA virus polymerases lack proofreading, giving mutation rates around 10⁻⁴–10⁻⁶ per site per replication — so a genome accumulates detectable change within weeks, and an infected person carries a <b>swarm of related sequences</b> (a quasispecies), not one genome.</li>
  <li><b>The consensus is a summary</b> of that swarm, usually the majority base at each site. It is the right unit for epidemiology and the wrong unit for within-host biology.</li>
  <li><b>Segmented genomes</b> (influenza, rotavirus) reassort, so each segment has its own history and must be analysed separately. Coronaviruses and others recombine, which breaks the single-tree assumption.</li>
  <li><b>Integration</b> matters for retroviruses and some DNA viruses; HIV analysis has its own established toolset.</li>
  <li><b>Reference choice</b> is consequential: aligning a divergent strain to a distant reference inflates apparent divergence and misplaces indels.</li></ul>`},
  {title:'Getting sequence out of a sample',anim:'strategies',caption:'Four strategies with different failure modes. Amplicon dominates surveillance; metagenomics is the only one that can find something new.',html:`<ul><li><b>Tiled amplicons</b> (ARTIC and successors) work down to low viral load and are cheap enough for population-scale surveillance. Their weakness is <b>primer-site mutation</b>: an amplicon fails, a block of the genome becomes N, and in the consensus that is indistinguishable from a deletion. Schemes need updating as the virus evolves, and coverage must be inspected, not assumed.</li>
  <li><b>Primer trimming is mandatory.</b> Primer sequence is synthetic; if it is not soft-clipped (iVar, samtools ampliconclip, fgbio), the primer's own bases overwrite real variants beneath it.</li>
  <li><b>Amplicon-aware variant calling</b>: reads within one amplicon are PCR copies of few molecules, so apparent allele frequencies are not independent observations. Tools such as iVar and LoFreq handle this partially; strand and amplicon balance checks catch the rest.</li>
  <li><b>Capture</b> tolerates divergence and gives more even coverage, at higher cost and input requirement.</li>
  <li><b>Metagenomics</b> is the route to unknown agents — see the metatranscriptomics module for host depletion and contamination control, which matter even more here.</li></ul>`},
  {title:'Consensus calling, honestly',html:`<p>Three parameters decide what the consensus says, and all three belong in the methods section:</p>
  <ul><li><b>Minimum depth</b> below which a position is N. Ten to twenty reads is typical; lower thresholds let single PCR errors become consensus bases.</li>
  <li><b>Allele frequency threshold</b> for calling the alternate base, commonly 0.5 (majority) or 0.75. Between these, positions may be called as IUPAC ambiguity codes — which many downstream tools silently treat as N.</li>
  <li><b>Indel handling</b>, especially in homopolymers for nanopore data.</li></ul>
  <div class="key">Never fill low-coverage regions with the reference. It invents data, masks genuine deletions, and the resulting "sequence" will be used to define lineages and build trees. Publish the coverage profile or the BAM alongside the FASTA.</div>
  <p><b>QC that matters</b>: percent N, longest N run, median depth, coverage uniformity, Ct or viral load, and the fraction of reads on target. Nextclade produces most of these and flags sequences unfit for interpretation.</p>`},
  {title:'Lineages, clades and naming',html:`<ul><li><b>Pango lineages</b> (B.1.1.7, BA.2, XBB.1.5, JN.1) are a dynamic nomenclature for epidemiological tracking, assigned by <b>pangolin</b> (UShER-based placement with a machine-learning fallback). Designations are added, split, renamed and withdrawn — so <b>pin the pangolin and designation versions</b>, or results will not reproduce.</li>
  <li><b>Nextstrain clades</b> and <b>WHO labels</b> are coarser groupings for communication, not interchangeable with Pango.</li>
  <li><b>Recombinant lineages</b> carry an X prefix and require parental assignment; a sequence with many Ns can be mis-assigned as recombinant.</li>
  <li><b>Incomplete genomes collapse upward</b>: missing defining mutations push the assignment to a parent lineage, which looks like a confident answer and is not.</li>
  <li>For other viruses the equivalents are subtype/genotype assignment tools: influenza clade assignment, HIV subtyping (COMET, REGA), HCV genotyping, and Nextclade datasets for a growing list of pathogens.</li></ul>`},
  {title:'Phylogenetics and phylodynamics',html:`<ul><li><b>Alignment</b>: for closely related viral genomes, reference-based alignment (nextalign, minimap2 + consensus) beats progressive MSA; mafft with the reference-addition options is standard for large builds.</li>
  <li><b>Masking</b>: known problem sites (homoplasic positions, primer regions, the ends of the genome) are masked before tree building. The site list is itself a curated artefact that changes.</li>
  <li><b>Trees</b>: IQ-TREE or FastTree for maximum likelihood on thousands of sequences; UShER for placing new sequences on an existing mutation-annotated tree, which is how real-time surveillance scales to millions.</li>
  <li><b>Time trees</b>: TreeTime (as used by Nextstrain) or BEAST/BEAST2 fit a molecular clock, giving branch lengths in calendar time, inferred dates for internal nodes, and estimates of the clock rate. Check the <b>root-to-tip regression</b> first — if divergence does not increase with sampling date, there is not enough temporal signal and dates from the model are not meaningful.</li>
  <li><b>Phylodynamics</b> estimates epidemiological quantities from the tree: effective population size through time (skyline models), reproduction number, and introduction counts from phylogeographic models. All of these inherit <b>sampling bias</b> — a tree built from sequences collected where sequencing happened, not where infection happened.</li>
  <li><b>Transmission inference</b> (TransPhylo, phybreak, outbreaker2) can suggest who-infected-whom, but genomic resolution is limited when the virus mutates slower than it transmits; present these as consistent scenarios, not conclusions.</li></ul>`},
  {title:'Within-host variation, recombination and mixtures',html:`<ul><li><b>iSNVs</b> (intra-host single-nucleotide variants) reveal within-host evolution, immune escape during chronic infection and sometimes transmission links. They are also where artefacts live: PCR error, amplicon jackpotting, index hopping and contamination all produce low-frequency variants. Require replicate agreement, strand balance, a frequency floor matched to depth, and a negative control.</li>
  <li><b>Co-infection and contamination</b> look alike: many sites at intermediate frequency. Check whether the minor alleles form a coherent second lineage.</li>
  <li><b>Recombination</b> breaks the assumption of one tree. Detect with RDP5, 3SEQ, GARD or simply by phylogenetic incongruence between genome regions; for SARS-CoV-2, recombinant lineage assignment tools exist. Long reads resolve junctions directly.</li>
  <li><b>Wastewater</b> is a deliberate mixture: deconvolve lineage proportions from allele frequencies (Freyja, LCS, VaQuERo). The result is sensitive to the reference lineage set, to amplicon dropout and to RNA degradation, and it reports what is shed into a catchment, not case numbers.</li>
  <li><b>Antiviral and vaccine escape</b>: resistance mutation databases (Stanford HIVdb, influenza resistance panels) and deep-mutational-scanning escape maps link sequence to phenotype — a prediction to test, not a measurement.</li></ul>`},
  {title:'Discovery, metadata and sharing',html:`<ul><li><b>Virus discovery</b> from metagenomic data: assemble, then search by protein homology (DIAMOND against viral proteins), profile HMMs, or structure (Foldseek) for the truly divergent. Classification into taxa follows ICTV rules; tools include VirSorter2, geNomad, CheckV for completeness, and vConTACT for clustering.</li>
  <li><b>Endogenous viral elements</b> and index hopping are the standard false positives; reagent contamination has produced several "novel viruses" that were not.</li>
  <li><b>Metadata is the analysis.</b> Collection date, location, host, sample type and sequencing method determine what a tree means. Missing or imprecise dates break time trees; use standards (GISAID/INSDC fields, Nextstrain metadata schema).</li>
  <li><b>Data sharing</b>: GISAID (restricted terms), the INSDC databases and the SARS-CoV-2 Data Hub each have different access and redistribution rules. Record which you used; analyses built on GISAID data cannot always be redistributed with the data.</li>
  <li><b>Privacy</b>: pathogen sequence plus fine-grained location and date can identify individuals in small outbreaks. Aggregate or coarsen before publishing.</li></ul>`}
 ],
 workflow:{title:'Sample to interpreted genome',steps:[
  {phase:'wet',name:'Extract and amplify',tools:'ARTIC scheme, capture panel',in:'Clinical/environmental sample',out:'Library',what:'Record Ct or viral load; include negative controls in every batch.',qc:'Negative controls sequenced alongside.'},
  {phase:'raw',name:'Sequence',tools:'Illumina or nanopore',in:'Library',out:'FASTQ',what:'Depth per amplicon matters more than total reads.'},
  {phase:'pre',name:'QC and trim',tools:'fastp, nanofilt',in:'FASTQ',out:'Clean reads',what:'Quality and length filtering appropriate to the platform.'},
  {phase:'pre',name:'Align and clip primers',tools:'minimap2/bwa + iVar trim',in:'Clean reads',out:'BAM',what:'Soft-clip primer sequence before any variant calling.',cmd:'minimap2 -ax sr ref.fa r1.fq.gz r2.fq.gz | samtools sort -o raw.bam\nsamtools index raw.bam\nivar trim -i raw.bam -b primers.bed -p trimmed -e -m 30 -q 20\nsamtools sort -o trimmed.sorted.bam trimmed.bam && samtools index trimmed.sorted.bam'},
  {phase:'qc',name:'Inspect coverage',tools:'samtools depth, plots',in:'BAM',out:'Coverage profile',what:'Per-amplicon depth; identify dropouts before they become Ns in a published genome.',qc:'Flag amplicons below threshold; check against known primer-site mutations.'},
  {phase:'core',name:'Call consensus',tools:'iVar, samtools/bcftools, medaka',in:'BAM',out:'Consensus FASTA',what:'Explicit depth and frequency thresholds; N where there is no evidence.',cmd:'samtools mpileup -aa -A -d 0 -Q 20 trimmed.sorted.bam \\\n | ivar consensus -p sample -q 20 -t 0.75 -m 20 -n N'},
  {phase:'core',name:'Call variants',tools:'iVar variants, LoFreq, freebayes',in:'BAM',out:'VCF',what:'Consensus-level and, if intended, intra-host variants with amplicon-aware filters.',cmd:'samtools mpileup -aa -A -d 600000 -B -Q 0 trimmed.sorted.bam \\\n | ivar variants -p sample -q 20 -t 0.03 -m 20 -r ref.fa -g ref.gff'},
  {phase:'qc',name:'Genome QC',tools:'Nextclade',in:'Consensus',out:'QC verdict',what:'Percent N, private mutations, frame shifts, stop codons, clustered differences.',qc:'Reject or flag sequences failing QC rather than publishing them.',cmd:'nextclade run --input-dataset data/sars-cov-2 --output-all out/ consensus.fasta'},
  {phase:'core',name:'Assign lineage',tools:'pangolin, Nextclade',in:'Consensus',out:'Lineage',what:'Record tool, model and designation versions.',cmd:'pangolin consensus.fasta --outfile lineage_report.csv\npangolin --all-versions   # record this in the methods'},
  {phase:'core',name:'Align and mask',tools:'nextalign/mafft, mask sites',in:'Consensus set',out:'Alignment',what:'Reference-based alignment; mask problematic and primer-overlapping sites.'},
  {phase:'core',name:'Build the tree',tools:'IQ-TREE, UShER, TreeTime',in:'Alignment + dates',out:'Time tree',what:'ML tree then clock calibration; check root-to-tip signal before trusting dates.',cmd:'iqtree2 -s aln.fasta -m GTR+G -ninit 2 -n 2 -me 0.05 -nt 8 -redo\ntreetime --aln aln.fasta --tree aln.fasta.treefile --dates metadata.tsv \\\n  --outdir timetree --clock-filter 4 --coalescent skyline'},
  {phase:'down',name:'Interpret with metadata',tools:'Nextstrain/Auspice, microreact',in:'Time tree + metadata',out:'Interpretation',what:'Introductions, clusters, growth; state the sampling bias explicitly.',cmd:'augur refine --tree tree_raw.nwk --alignment aln.fasta --metadata metadata.tsv \\\n  --output-tree tree.nwk --output-node-data branch_lengths.json \\\n  --timetree --coalescent opt --date-confidence --date-inference marginal'},
  {phase:'out',name:'Share',tools:'GISAID / INSDC',in:'Consensus + metadata',out:'Public record',what:'Deposit reads where permitted, with complete metadata and method details.'}]},
 codeIntro:'A reproducible consensus pipeline, intra-host variant filtering that survives scrutiny, and the root-to-tip check that should precede every time tree.',
 code:[
  {title:'Consensus with explicit, recorded thresholds',lang:'bash',code:'set -euo pipefail\nS=$1; REF=ref.fa; BED=primers.bed\nMIN_DEPTH=20; MIN_FREQ=0.75; MIN_Q=20\n\nminimap2 -ax sr $REF ${S}_R1.fq.gz ${S}_R2.fq.gz | samtools sort -o ${S}.raw.bam\nsamtools index ${S}.raw.bam\nivar trim -i ${S}.raw.bam -b $BED -p ${S}.trim -e -m 30 -q $MIN_Q\nsamtools sort -o ${S}.bam ${S}.trim.bam && samtools index ${S}.bam\n\nsamtools mpileup -aa -A -d 0 -Q $MIN_Q -f $REF ${S}.bam \\\n | ivar consensus -p ${S} -q $MIN_Q -t $MIN_FREQ -m $MIN_DEPTH -n N\n\n# the QC numbers that decide whether this genome is usable\nN=$(grep -v ">" ${S}.fa | tr -cd "Nn" | wc -c)\nL=$(grep -v ">" ${S}.fa | tr -d "\\n" | wc -c)\nMED=$(samtools depth -a ${S}.bam | awk \x27{print $3}\x27 | sort -n | awk \x27{a[NR]=$1} END {print a[int(NR/2)]}\x27)\nprintf "%s\\tpctN=%.2f\\tmedian_depth=%s\\n" "$S" "$(echo "100*$N/$L" | bc -l)" "$MED"',note:'Those three threshold variables are the result. Put them in the methods, not in a script nobody sees.'},
  {title:'Find amplicon dropout before it becomes a deletion',lang:'python',code:'import pysam, pandas as pd, numpy as np\n\nprimers = pd.read_csv("primers.bed", sep="\\t", header=None,\n                      names=["chrom", "start", "end", "name", "score", "strand"])\nprimers["amp"] = primers.name.str.replace(r"_(LEFT|RIGHT).*", "", regex=True)\namps = primers.groupby("amp").agg(start=("start", "min"), end=("end", "max")).reset_index()\n\nbam = pysam.AlignmentFile("sample.bam")\ncov = np.zeros(bam.lengths[0])\nfor col in bam.pileup(stepper="nofilter", max_depth=0):\n    cov[col.reference_pos] = col.nsegments\n\namps["median_depth"] = [np.median(cov[r.start:r.end]) for r in amps.itertuples()]\namps["status"] = np.where(amps.median_depth < 20, "DROPOUT",\n                  np.where(amps.median_depth < 100, "low", "ok"))\n\nbad = amps.query("status == \'DROPOUT\'")\nif len(bad):\n    print(f"{len(bad)} amplicons dropped out - check primer-site mutations before reporting deletions:")\n    print(bad[["amp", "start", "end", "median_depth"]].to_string(index=False))\nprint(f"overall: {(cov < 20).mean():.1%} of the genome below 20x")'},
  {title:'Intra-host variants that survive scrutiny',lang:'python',code:'import pandas as pd\n\nv = pd.read_csv("sample.tsv", sep="\\t")          # iVar variants output\n\n# every one of these filters removes a known artefact class\nkeep = v[(v.ALT_DP >= 10) &                        # enough alt reads, not just a frequency\n         (v.TOTAL_DP >= 100) &                     # enough depth for the frequency to mean anything\n         (v.ALT_FREQ.between(0.03, 0.97)) &        # intra-host range\n         (v.ALT_QUAL >= 30) &                      # base quality\n         (v.PASS)]\n\n# strand balance: PCR and alignment artefacts are usually strand-skewed\nkeep = keep.assign(strand_ratio=lambda d: d.ALT_RV / d.ALT_DP.clip(lower=1))\nkeep = keep[keep.strand_ratio.between(0.15, 0.85)]\n\n# replicate agreement is the strongest filter available\nrep = pd.read_csv("sample_rep2.tsv", sep="\\t")\nshared = keep.merge(rep, on=["POS", "ALT"], suffixes=("", "_r2"))\nshared = shared[(shared.ALT_FREQ_r2 - shared.ALT_FREQ).abs() < 0.1]\n\nprint(f"{len(v)} raw -> {len(keep)} filtered -> {len(shared)} replicated iSNVs")\n\n# do the minor alleles form a coherent second lineage? that is co-infection, not evolution\nprint(shared[["POS", "REF", "ALT", "ALT_FREQ", "ALT_FREQ_r2"]].head(20))',note:'A list of iSNVs from one library with no replicate and no negative control is a list of PCR errors with coordinates.'},
  {title:'Check temporal signal before building a time tree',lang:'r',code:'library(ape); library(ggplot2)\n\ntr  <- read.tree("tree.nwk")\nmd  <- read.delim("metadata.tsv")                 # strain, date\nd   <- as.numeric(as.Date(md$date[match(tr$tip.label, md$strain)])) / 365.25 + 1970\n\nrtt <- node.depth.edgelength(tr)[1:Ntip(tr)]      # root-to-tip divergence\nok  <- !is.na(d)\nfit <- lm(rtt[ok] ~ d[ok])\n\ncat(sprintf("clock rate %.2e subs/site/year, R2 = %.3f\\n",\n            coef(fit)[2], summary(fit)$r.squared))\nif (summary(fit)$r.squared < 0.2)\n  warning("weak temporal signal - dates from a molecular clock model will not be meaningful")\n\nggplot(data.frame(date = d[ok], div = rtt[ok]), aes(date, div)) +\n  geom_point(alpha = .5) + geom_smooth(method = "lm") + theme_minimal() +\n  labs(x = "sampling date", y = "root-to-tip divergence")',note:'Run this before TreeTime or BEAST. A flat root-to-tip plot means the dataset cannot date anything, however confident the posterior looks.'},
  {title:'Deconvolve a wastewater mixture',lang:'bash',code:'# Freyja: estimate lineage proportions from allele frequencies in a mixed sample\nfreyja variants trimmed.sorted.bam --variants ww.variants.tsv --depths ww.depths \\\n  --ref ref.fa\nfreyja demix ww.variants.tsv ww.depths --output ww.demix --covcut 10\n\ncat ww.demix\n# summarized / lineages / abundances / resid / coverage\n# resid is the residual: a high value means the observed frequencies are not explained\n# by the reference lineage set - usually a new lineage, or amplicon dropout distorting the input',note:'Wastewater output is a proportion of shed RNA in a catchment, not a case count, and it is only as current as the barcode set it was deconvolved against.'}],
 sim:'consensusLab', simTitle:'Lab: when is a genome good enough?', simIntro:'Add primer-site mutations and watch a block of the genome turn into N — the artefact that has been repeatedly published as a deletion. Then raise the Ct and see coverage fragment.',
 sims:{consensusLab}, anims:{virHero,strategies},
 pitfalls:[
  {t:'Filling gaps with the reference',d:'Invents data and hides real deletions; use N.'},
  {t:'Not trimming primers',d:'Primer bases overwrite genuine variants underneath them.'},
  {t:'Reading dropout as deletion',d:'Check the coverage profile before reporting any deletion from amplicon data.'},
  {t:'Lineage-calling incomplete genomes',d:'Missing defining mutations collapse the assignment to a parent lineage.'},
  {t:'Not pinning tool versions',d:'Pango designations change; an unversioned lineage call is irreproducible.'},
  {t:'iSNVs without replicates or controls',d:'PCR error, jackpotting and index hopping all look like low-frequency variants.'},
  {t:'Time trees without temporal signal',d:'Check root-to-tip regression first.'},
  {t:'Ignoring sampling bias',d:'Phylogeography reflects where sequencing happened, not where transmission did.'},
  {t:'Assuming one tree',d:'Recombination and reassortment make a single phylogeny wrong.'},
  {t:'Publishing fine-grained location and date',d:'Pathogen sequence plus precise metadata can identify individuals.'}],
 practice:{intro:'Viral surveillance is fast, standardised and unforgiving: the consensus FASTA looks identical whether it came from 2,000× coverage or from two reads and an assumption.',dos:['<b>Soft-clip primers before variant calling</b> — primer bases are synthetic and overwrite real variants beneath them.','<b>Publish or retain the coverage profile and the BAM</b>, not only the consensus.','<b>Set and report three thresholds</b>: minimum depth to call a base, allele-frequency threshold for the alternate, and indel handling.','<b>Use N for low coverage</b>, never the reference base.','<b>Pin pangolin, Nextclade, dataset and designation versions</b> in the methods; lineage definitions change monthly.','<b>Check percent N, longest N run and median depth</b> before any lineage call or tree inclusion.','<b>Check root-to-tip temporal signal</b> before building a time tree.','<b>Mask known problematic sites and primer regions</b> before phylogenetics.','<b>Run negative controls in every batch</b> and sequence them.','<b>Coarsen location and date before publishing</b> in small outbreaks — sequence plus fine metadata can identify individuals.'],donts:['<b>Don\'t report a deletion from amplicon data without checking coverage</b> — amplicon dropout from a primer-site mutation looks identical.','<b>Don\'t lineage-call a genome with >5–10% N.</b>','<b>Don\'t call intra-host variants from one library with no replicate and no control.</b>','<b>Don\'t build one tree for a segmented or recombining virus.</b>','<b>Don\'t interpret phylogeography without acknowledging sampling bias</b> — the tree reflects where sequencing happened.','<b>Don\'t use a consensus threshold below ~10× depth</b>; single PCR errors become consensus bases and propagate into lineage definitions.','<b>Don\'t mix amplicon schemes within a dataset</b> and compare coverage or variants.','<b>Don\'t treat wastewater lineage proportions as case numbers.</b>'],recovery:[{s:'A block of N in the same genomic region across many samples',c:'Primer-site mutation knocking out an amplicon.',f:'Check the per-amplicon depth; update the primer scheme or spike in a replacement primer. Report the region as not covered.'},{s:'Lineage assignment collapses to a parent lineage',c:'Defining mutations fall in uncovered regions.',f:'Report percent N with the call, and exclude from lineage-frequency statistics.'},{s:'Flat root-to-tip regression',c:'Insufficient temporal signal — sampling window too short or divergence too low.',f:'Do not fit a molecular clock; report divergence without dates, or extend the sampling window.'},{s:'Many sites at intermediate frequency genome-wide',c:'Co-infection or cross-contamination, not within-host evolution.',f:'Check whether minor alleles form a coherent second lineage; inspect negative controls and the plate layout.'},{s:'Freyja residual is high in wastewater',c:'An unrepresented lineage, or amplicon dropout distorting allele frequencies.',f:'Update the barcode set and check amplicon coverage before interpreting proportions.'},{s:'A sequence has many private mutations',c:'Contamination, a chimeric consensus, or a genuinely divergent lineage.',f:'Nextclade flags this; inspect the reads at those positions before reporting a novel variant.'}],rules:'<b>Publish the coverage, not only the consensus.</b> A FASTA cannot be re-examined when thresholds, masks or lineage definitions change next year.'},
 quiz:[
  {q:'An amplicon fails because of a mutation under a primer. In the consensus this appears as:',o:['A SNP','A block of N — indistinguishable from a deletion unless you check coverage','Nothing','A frameshift'],a:1,why:'Which is why coverage profiles must be inspected and published.'},
  {q:'Why must primer sequences be soft-clipped before variant calling?',o:['To save disk space','Primer bases are synthetic and overwrite real variants beneath them','To improve alignment speed','To remove adapters'],a:1,why:'Otherwise every variant under a primer is invisible.'},
  {q:'A genome with 15% N is assigned a lineage by pangolin. You should:',o:['Report it normally','Treat the assignment as unreliable — defining mutations may simply be missing','Re-run with different settings','Trust it if the confidence is high'],a:1,why:'Incomplete genomes collapse to parent lineages.'},
  {q:'What does root-to-tip regression check?',o:['Tree topology','Whether divergence increases with sampling date — i.e. whether there is temporal signal to date the tree','Alignment quality','Recombination'],a:1,why:'Without it, molecular-clock dates are model output, not inference.'},
  {q:'Many sites at intermediate allele frequency across a viral genome most likely indicates:',o:['Rapid evolution','Co-infection or contamination — check whether minor alleles form a coherent second lineage','A new variant','Low coverage'],a:1,why:'Within-host evolution rarely produces many coordinated intermediate-frequency sites.'},
  {q:'Wastewater lineage deconvolution reports:',o:['Case numbers','Proportions of lineages in shed RNA from a catchment, relative to a reference barcode set','Individual infections','Transmission chains'],a:1,why:'And a high residual usually means an unrepresented lineage or dropout.'},
  {q:'Why do influenza segments need separate phylogenies?',o:['They are different lengths','Reassortment gives each segment its own evolutionary history','Sequencing differs','They mutate at the same rate'],a:1,why:'A concatenated tree would be a mixture of incompatible histories.'},
  {q:'The most important reason to deposit reads rather than only a consensus FASTA:',o:['File size','The consensus cannot be re-examined when thresholds, masks or lineage definitions change later','Journal requirements','Compression'],a:1,why:'Reads are the evidence; the consensus is one interpretation of it.'}],
 resources:[
  {t:'Nextstrain',u:'https://nextstrain.org/',d:'real-time phylodynamic analysis and visualisation'},
  {t:'Nextclade',u:'https://clades.nextstrain.org/',d:'clade assignment, QC and mutation calling'},
  {t:'pangolin',u:'https://github.com/cov-lineages/pangolin',d:'Pango lineage assignment'},
  {t:'ARTIC network',u:'https://artic.network/',d:'amplicon protocols and bioinformatics SOPs'},
  {t:'iVar',u:'https://andersen-lab.github.io/ivar/html/',d:'primer trimming, consensus and variant calling for amplicon data'},
  {t:'TreeTime',u:'https://treetime.readthedocs.io/',d:'molecular clock and ancestral reconstruction'},
  {t:'BEAST 2',u:'https://www.beast2.org/',d:'Bayesian phylodynamics'},
  {t:'UShER',u:'https://usher-wiki.readthedocs.io/',d:'rapid placement on very large phylogenies'},
  {t:'Freyja',u:'https://github.com/andersen-lab/Freyja',d:'lineage deconvolution for wastewater'},
  {t:'geNomad / CheckV',u:'https://portal.nersc.gov/genomad/',d:'virus identification and completeness from metagenomes'},
  {t:'nf-core/viralrecon',u:'https://nf-co.re/viralrecon',d:'reproducible viral amplicon and metagenomic pipeline'}]
});
})();
