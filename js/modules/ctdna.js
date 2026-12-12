/* Module: ctDNA & liquid biopsy */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: blood → cfDNA ---- */
function cfdna(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(3); let t=0;
  const frags=Array.from({length:42},(_,i)=>({x:330+rnd()*430,y:90+rnd()*170,tum:i%14===0,dx:(rnd()-.5)*0.02,dy:(rnd()-.5)*0.02}));
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="${FH}" fill="var(--ink)">A blood draw carries DNA shed by the tumour</text>`;
    g+=`<rect x="60" y="60" width="90" height="240" rx="22" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/><rect x="62" y="170" width="86" height="128" rx="20" fill="var(--T)" opacity=".75"/><rect x="62" y="158" width="86" height="12" fill="#e9e2d0"/><rect x="62" y="80" width="86" height="78" fill="#f2d98a" opacity=".7"/>`;
    g+=`<text x="105" y="122" text-anchor="middle" font-size="12" fill="var(--ink)">plasma</text><text x="105" y="240" text-anchor="middle" font-size="12" fill="#fff">cells</text><text x="105" y="322" text-anchor="middle" font-size="12" fill="var(--mute)">after 2 spins</text>`;
    g+=`<path d="M152,118 C220,118 250,170 315,170" stroke="var(--mute)" stroke-width="2" fill="none" stroke-dasharray="5 4"/>`;
    g+=`<rect x="320" y="70" width="460" height="210" rx="16" fill="var(--panel2)" stroke="var(--line)"/>`;
    frags.forEach(f=>{ f.x+=f.dx*16; f.y+=f.dy*16; if(f.x<330||f.x>740) f.dx*=-1; if(f.y<85||f.y>265) f.dy*=-1;
      const L=f.tum?24:32; g+=`<rect x="${f.x}" y="${f.y}" width="${L}" height="7" rx="3.5" fill="${f.tum?'var(--T)':'var(--C)'}" opacity="${f.tum?1:.55}"/>`; });
    g+=`<text x="330" y="300" font-size="12.5" fill="var(--mute)"><tspan fill="var(--C)">■</tspan> cfDNA from blood cells (~167 bp: one nucleosome + linker)</text><text x="330" y="320" font-size="12.5" fill="var(--mute)"><tspan fill="var(--T)">■</tspan> ctDNA from the tumour — often 0.01–10% of cfDNA, and slightly shorter</text>`;
    g+=`<text x="330" y="344" font-size="12.5" fill="var(--mute)">A 10 mL tube gives ~4 mL plasma and ~10–30 ng cfDNA ≈ 3,000–9,000 genome copies.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- UMI duplex consensus ---- */
function duplex(el){
  const svg=stage(el,'0 0 800 340',300); let ph=0;
  const PH=['Each original molecule gets a unique molecular identifier (UMI) on both strands','PCR + sequencing: copies of the top (α) and bottom (β) strands, with errors','Single-strand consensus: errors in a minority of copies are voted out','Duplex consensus: keep a base only if both strands agree — PCR errors in the first cycle are removed too'];
  const draw=()=>{ let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${PH[ph]}</text>`;
    const base='ACGTAC', alt=3; const rowsA=[[-1],[-1],[2],[-1]], rowsB=[[-1],[0],[-1],[4]]; const real=true;
    const strand=(x,y,errs,c,lab,mut)=>{ let s=`<text x="${x-10}" y="${y+15}" text-anchor="end" font-size="12" fill="var(--mute)">${lab}</text><rect x="${x}" y="${y}" width="40" height="20" rx="4" fill="var(--G)"/><text x="${x+20}" y="${y+14}" text-anchor="middle" font-size="10" fill="#fff" font-family="${FM}">UMI</text>`;
      [...base].forEach((b,i)=>{ const isMut=i===alt&&mut; const err=errs.includes(i); s+=`<rect x="${x+46+i*26}" y="${y}" width="24" height="20" rx="4" fill="${isMut?'var(--T)':err?'var(--G)':c}" opacity="${isMut||err?1:.4}"/><text x="${x+58+i*26}" y="${y+14}" text-anchor="middle" font-size="12" font-family="${FM}" fill="${isMut||err?'#fff':'var(--ink)'}">${isMut?'T':err?'N':b}</text>`; }); return s; };
    if(ph===0){ g+=strand(220,90,[],'var(--C)','α top',real)+strand(220,130,[],'var(--A)','β bottom',real); g+=`<text x="220" y="190" font-size="13" fill="var(--mute)">one molecule carrying a real tumour mutation (red)</text>`; }
    if(ph>=1){ rowsA.forEach((e,i)=>g+=strand(140,70+i*28,ph>=2&&ph<3?[]:e,'var(--C)','α copy '+(i+1),real)); rowsB.forEach((e,i)=>g+=strand(140,200+i*28,ph>=2&&ph<3?[]:e,'var(--A)','β copy '+(i+1),real));
      if(ph===1) g+=`<text x="520" y="110" font-size="13" fill="var(--mute)">amber = random PCR / sequencing errors</text><text x="520" y="132" font-size="13" fill="var(--mute)">(~1 in 1,000 bases)</text>`; }
    if(ph>=2){ g+=`<path d="M440,120 L520,140" stroke="var(--mute)" stroke-width="2"/><path d="M440,250 L520,230" stroke="var(--mute)" stroke-width="2"/>`+strand(580,130,[],'var(--C)','SSC α',real)+strand(580,220,[],'var(--A)','SSC β',real); }
    if(ph>=3){ g+=`<rect x="570" y="275" width="210" height="44" rx="10" fill="var(--bg)" stroke="var(--A)" stroke-width="2"/><text x="675" y="294" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">Duplex: error rate &lt; 10⁻⁷</text><text x="675" y="311" text-anchor="middle" font-size="12" fill="var(--mute)">the mutation is on both strands ✓</text>`; }
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{ph=(ph+1)%4;draw();},reset:()=>{ph=0;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>3200){acc=0;ph=(ph+1)%4;draw();} });
}

/* ---- fragment sizes ---- */
function fragsize(el){
  el.insertAdjacentHTML('afterbegin',`<div class="filters" id="fsb"><button class="on" data-m="0">Healthy donor</button><button data-m="1">Cancer, high tumour fraction</button></div><div class="fig" style="min-height:250px"><svg id="fsp"></svg></div>`);
  let m=0; const paint=()=>{ const svg=R.$('#fsp',el), W=svg.parentNode.clientWidth||600, H=250, ml=40;
    const f=(x,c)=>{ const g=(mu,s,a)=>a*Math.exp(-((x-mu)**2)/(2*s*s)); const ten=1+0.12*Math.cos(2*Math.PI*(x-167)/10.4)*(x<155?1:0); return (g(167,13,1)+g(334,22,0.12))*ten+(c?g(145,14,0.45)*ten:0); };
    const X=x=>ml+(x-60)/(420-60)*(W-ml-14); let mx=0; for(let x=60;x<=420;x++) mx=Math.max(mx,f(x,m));
    let p='', p0=''; for(let x=60;x<=420;x++){ p+=(x>60?' L':'M')+X(x)+','+(H-30-f(x,m)/mx*(H-60)); p0+=(x>60?' L':'M')+X(x)+','+(H-30-f(x,0)/mx*(H-60)); }
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">cfDNA fragment-length distribution</text>`; [100,167,200,300,334,400].forEach(v=>g+=`<text x="${X(v)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`);
    if(m) g+=`<path d="${p0}" fill="none" stroke="var(--mute)" stroke-dasharray="4 4"/>`; g+=`<path d="${p}" fill="none" stroke="${m?'var(--T)':'var(--C)'}" stroke-width="2.5"/>`;
    g+=`<text x="${X(167)}" y="40" text-anchor="middle" font-size="12" fill="var(--ink)">167 bp mono-nucleosome</text>`; if(m) g+=`<text x="${X(130)}" y="${H-30-f(140,1)/mx*(H-60)-10}" text-anchor="middle" font-size="12" fill="var(--T)">extra short fragments (tumour)</text>`;
    g+=`<text x="${W-14}" y="${H-28}" text-anchor="end" font-size="12" fill="var(--mute)">bp →  ripples every ~10 bp below 160 bp</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$('#fsb',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; m=+b.dataset.m; R.$$('#fsb button',el).forEach(x=>x.classList.toggle('on',x===b)); paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#fsp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: detection limit / MRD ---- */
const lpois=(k,l)=>{let s=-l+k*Math.log(Math.max(l,1e-300));for(let i=2;i<=k;i++)s-=Math.log(i);return s;};
const pAtLeast=(k,l)=>{ if(k<=0)return 1; let s=0; for(let i=0;i<k;i++) s+=Math.exp(lpois(i,l)); return Math.max(0,1-s); };
function mrdLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>cfDNA input <output></output></span><input type="range" id="mi" min="2" max="60" value="20"></label>
   <label><span>Unique-molecule recovery <output></output></span><input type="range" id="mr" min="10" max="80" value="40"></label>
   <label><span>Tumour mutations tracked <output></output></span><input type="range" id="mv" min="1" max="1000" value="16"></label>
   <label>Error suppression<select id="me"><option value="1e-3">None (raw reads) · 10⁻³</option><option value="1e-4">Single-strand UMI consensus · 10⁻⁴</option><option value="1e-6" selected>Duplex consensus · 10⁻⁶</option></select></label>
   <label><span>Alt molecules needed to call <output></output></span><input type="range" id="mk" min="1" max="10" value="2"></label>
   <p class="note">Each tracked mutation is sampled from the genome copies that survive library prep. Detection needs at least the set number of mutant molecules summed across all tracked sites.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="mp"></svg></div><div class="stats" id="ms"></div><div class="verdict" id="mvv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='mi'?' ng':i.id==='mr'?'%':''); i.addEventListener('input',f); f();});
  const paint=()=>{ const ng=+R.$('#mi',el).value, rec=+R.$('#mr',el).value/100, V=+R.$('#mv',el).value, err=+R.$('#me',el).value, k=+R.$('#mk',el).value;
    const GE=ng/0.0033, mol=GE*rec; const det=tf=>{ const lam=V*mol*(tf/2)+V*mol*err; return pAtLeast(k,lam); }; const fp=pAtLeast(k,V*mol*err);
    let lod=null; for(let e=-7;e<=-1;e+=0.02){ const tf=Math.pow(10,e); if(det(tf)>=0.95){lod=tf;break;} }
    const svg=R.$('#mp',el), W=svg.parentNode.clientWidth||520, H=300, ml=46, mb=36; const X=e=>ml+(e+7)/6*(W-ml-14), Y=p=>H-mb-p*(H-mb-24);
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Probability of detecting ctDNA vs tumour fraction</text>`;
    [-7,-6,-5,-4,-3,-2,-1].forEach(e=>g+=`<text x="${X(e)}" y="${H-14}" text-anchor="middle" font-size="12" fill="var(--mute)">${['0.00001%','0.0001%','0.001%','0.01%','0.1%','1%','10%'][e+7]}</text>`);
    [0,0.5,0.95,1].forEach(p=>g+=`<line x1="${ml}" x2="${W-14}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--line)"/><text x="${ml-6}" y="${Y(p)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${Math.round(p*100)}%</text>`);
    let p=''; for(let e=-7;e<=-1;e+=0.03){ p+=(p?' L':'M')+X(e)+','+Y(det(Math.pow(10,e))); } g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/>`;
    g+=`<line x1="${ml}" x2="${W-14}" y1="${Y(fp)}" y2="${Y(fp)}" stroke="var(--T)" stroke-dasharray="5 4"/><text x="${W-14}" y="${Y(fp)-6}" text-anchor="end" font-size="12" fill="var(--T)">false-positive rate in a tumour-free sample ${(fp*100).toFixed(fp<0.01?2:0)}%</text>`;
    if(lod) g+=`<circle cx="${X(Math.log10(lod))}" cy="${Y(0.95)}" r="6" fill="var(--A)"/>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const fmt=v=>v>=0.01?(v*100).toFixed(1)+'%':(v*100).toPrecision(2)+'%';
    R.$('#ms',el).innerHTML=`<div class="stat"><b>${Math.round(GE).toLocaleString()}</b><span>genome copies in input</span></div><div class="stat"><b>${Math.round(mol).toLocaleString()}</b><span>unique molecules per site</span></div><div class="stat"><b>${lod?fmt(lod):'> 10%'}</b><span>95% limit of detection</span></div><div class="stat"><b>${(fp*100).toFixed(2)}%</b><span>false-positive rate</span></div>`;
    let v=''; if(fp>0.05) v+='<b>Too many false positives.</b> With this much background error, a tumour-free sample often shows mutant reads. Use duplex consensus or require more supporting molecules. ';
    if(V<5&&lod&&lod<1e-3) v+=''; if(V===1) v+='Tracking one mutation: the limit is set by how many genome copies you have — you cannot detect 1 mutant in 10,000 if you only have 3,000 copies. ';
    if(V>=100) v+='Tracking many patient-specific mutations (tumour-informed panels, or WGS-based MRD) multiplies the molecules you can sample; this is how assays reach 1 in 10⁵–10⁶. ';
    if(!v) v='Sensitivity is limited by molecules (input × recovery × sites); specificity by the error rate. Both must be designed together.';
    R.$('#mvv',el).innerHTML=v; };
  R.$$('input,select',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#mp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'ctdna', title:'ctDNA & liquid biopsy', short:'ctDNA / liquid biopsy', track:'Genomics', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'cfdna',
 tagline:'Find a tumour in a blood draw: cell-free DNA biology, UMIs and duplex consensus, calling variants at 0.1% and below, CHIP, tumour fraction, fragmentomics and minimal residual disease.',
 overview:`<p>Dying cells release DNA into the blood. In cancer patients a fraction of this <b>cell-free DNA (cfDNA)</b> comes from the tumour — <b>circulating tumour DNA (ctDNA)</b>. Sequencing it non-invasively can genotype a tumour for therapy selection, track response, detect relapse months before imaging (<b>minimal residual disease</b>, MRD), and screen for cancer (multi-cancer early detection).</p>
 <p>The difficulty is scale: at 0.1% tumour fraction, 1 in 1,000 molecules is mutant — the same as Illumina's raw error rate — and a tube of blood contains only a few thousand genome copies. Everything in this module is about getting signal above that floor: molecular barcodes, consensus, error models, and biological signals such as fragment size and methylation.</p>`,
 objectives:['Describe cfDNA biology, pre-analytics and expected yields','Explain UMIs, single-strand and duplex consensus and their error rates','Compute the molecule-limited detection limit of an assay','Call low-VAF variants and remove CHIP and germline signals','Estimate tumour fraction from copy number (ichorCNA) and fragmentomics','Distinguish tumour-informed and tumour-agnostic MRD assays'],
 concepts:[
  {title:'cfDNA biology and pre-analytics',html:`<ul><li>cfDNA is mostly released by apoptosis; nucleosomes protect it, so fragments peak at <b>~167 bp</b> (147 bp core + linker), with a 10 bp periodicity below that. ctDNA fragments tend to be shorter (~20–40 bp).</li>
  <li>Most cfDNA in healthy people comes from blood cells. Half-life is short (minutes to 2 hours), so ctDNA reflects the tumour now.</li>
  <li>Tumour fraction ranges from &gt; 10% in metastatic disease to &lt; 0.01% after surgery or in early-stage cancer.</li>
  <li><b>Pre-analytics decide the assay:</b> collect in cell-stabilising tubes (Streck, PAXgene) or process EDTA tubes within ~4 h; double-spin plasma to remove cells; avoid haemolysis. White-cell lysis floods the sample with normal DNA and dilutes the tumour signal.</li>
  <li>Yield is ~1–10 ng per mL plasma; 1 ng ≈ 300 haploid genome copies. That number caps sensitivity before any sequencing happens.</li></ul>`},
  {title:'UMIs and duplex consensus',anim:'duplex',caption:'Grouping reads by their molecular barcode removes sequencing and PCR errors; requiring agreement between both strands removes almost all of them.',html:`<p>A <b>UMI</b> is a random barcode added to each original molecule before PCR. Reads with the same UMI and coordinates are a <b>family</b> of copies; a single-strand consensus (SSCS) votes out errors present in a minority, bringing error from ~10⁻³ to ~10⁻⁴–10⁻⁵. <b>Duplex sequencing</b> tags both strands so the two families can be matched; a mutation must be present on both complementary strands, pushing error below 10⁻⁷. The cost is depth: you need several reads per strand per molecule.</p>
  <p><b>fgbio</b> is the standard toolkit: extract UMIs into tags, group reads (<code>GroupReadsByUmi</code>), call consensus (<code>CallMolecularConsensusReads</code> or <code>CallDuplexConsensusReads</code>), re-align, and filter. Residual errors come from DNA damage (e.g. oxidation G&gt;T, deamination C&gt;T), which duplex largely removes.</p>`},
  {title:'Fragmentomics and tumour fraction',anim:'fragsize',caption:'Cancer patients\' cfDNA shows more short fragments. Size, ends and nucleosome positioning are signals even without mutations.',html:`<p>Mutations are not the only signal:</p>
  <ul><li><b>Copy number from low-pass WGS</b> (0.1–1×): <b>ichorCNA</b> fits a hidden Markov model to binned coverage to estimate tumour fraction (reliable above ~3%) — cheap and tumour-agnostic.</li>
  <li><b>Fragment size</b>: selecting 90–150 bp fragments enriches ctDNA two-fold or more.</li>
  <li><b>Fragmentation profiles</b> genome-wide (DELFI), <b>end motifs</b> and <b>nucleosome footprints</b> at promoters reveal the tissue of origin and cancer presence via machine learning.</li>
  <li><b>Methylation</b> (targeted bisulfite or enzymatic methyl-seq): cancer- and tissue-specific patterns are abundant, which is why multi-cancer early-detection tests are methylation based.</li></ul>`},
  {title:'Calling variants at low allele fraction',html:`<p>Standard germline callers assume 50%/100% allele fractions and discard low-VAF evidence. For ctDNA:</p>
  <ul><li>Call on consensus reads with callers built for low VAF — VarDict, Mutect2 in tumour-only mode with a panel of normals, or position-specific error models (as in iDES, MRDetect) that learn background error at every site from normal samples.</li>
  <li>Require molecule-level support (e.g. ≥ 2–3 duplex families), strand balance and no read-end clustering.</li>
  <li><b>Clonal haematopoiesis (CHIP)</b>: blood cells of older people carry somatic mutations (DNMT3A, TET2, ASXL1, JAK2, PPM1D, TP53) that show up in cfDNA at 0.1–10%. Without sequencing matched white blood cells, CHIP variants are misreported as tumour mutations — the most common false positive in liquid biopsy.</li>
  <li>Remove germline variants (≈ 50% VAF, present in WBC) unless you are studying them.</li></ul>`},
  {title:'Assay designs and MRD',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Design</th><th>How it works</th><th>Typical sensitivity</th><th>Use</th></tr></thead><tbody>
  <tr><td>Hotspot ddPCR</td><td>One known mutation, partitioned PCR</td><td>~0.1%</td><td>Monitoring a known driver (e.g. EGFR T790M)</td></tr>
  <tr><td>Tumour-agnostic panel</td><td>Hybrid capture of 50–500 cancer genes, UMI consensus</td><td>0.1–0.5% VAF</td><td>Genotyping advanced cancer for therapy</td></tr>
  <tr><td>Tumour-informed MRD</td><td>Sequence the tumour, design a personal panel of 16–50 mutations</td><td>~0.01%</td><td>Post-surgery relapse monitoring</td></tr>
  <tr><td>WGS-based MRD</td><td>Track thousands of patient mutations genome-wide at ~30×</td><td>~0.001%</td><td>Ultra-sensitive MRD</td></tr>
  <tr><td>Low-pass WGS / fragmentomics</td><td>Copy-number and fragmentation from shallow WGS</td><td>~3% (CNA)</td><td>Cheap screening, tumour fraction</td></tr>
  <tr><td>Methylation panels</td><td>Cancer- and tissue-specific methylation</td><td>Varies by stage</td><td>Early detection, tissue of origin</td></tr></tbody></table></div>
  <p>The lab below shows the key insight: tracking many mutations multiplies the number of informative molecules, which is why tumour-informed and WGS approaches reach far lower detection limits than single-site assays with the same blood volume.</p>`}
 ],
 workflow:{title:'Targeted ctDNA panel with duplex UMIs',steps:[
  {phase:'wet',name:'Blood collection & plasma',tools:'Streck tubes, double spin',in:'10 mL blood',out:'Plasma + buffy coat',what:'Stabilise, centrifuge twice, keep the buffy coat (white cells) as matched normal for CHIP and germline filtering.',qc:'No haemolysis; processing time recorded.'},
  {phase:'wet',name:'cfDNA extraction & QC',tools:'QIAamp CNA, TapeStation',in:'Plasma + buffy coat',out:'cfDNA (ng)',what:'Extract cfDNA; check the 167 bp peak and absence of high-molecular-weight genomic DNA from lysed cells.',qc:'Mono-nucleosome peak dominant; yield in ng → genome equivalents.'},
  {phase:'wet',name:'UMI library & capture',tools:'xGen Duplex Seq / Twist UMI adapters',in:'cfDNA (ng)',out:'Captured library',what:'Ligate duplex UMI adapters, amplify, hybrid-capture the target panel.'},
  {phase:'raw',name:'Deep sequencing',tools:'NovaSeq',in:'Captured library',out:'FASTQ with UMIs',what:'Raw depth 10,000–50,000× so each molecule is read several times on each strand.'},
  {phase:'pre',name:'UMI extraction & raw alignment',tools:'fgbio, bwa-mem2',in:'FASTQ with UMIs',out:'Grouped BAM',what:'Move UMIs into the RX tag, align, group reads by UMI and position.',cmd:'fgbio FastqToBam -i R1.fq.gz R2.fq.gz --read-structures 3M2S+T 3M2S+T \\\n  --sample S1 --library L1 -o unmapped.bam\n# align (bwa-mem2 via samtools fastq | ... | fgbio ZipperBams), then:\nfgbio GroupReadsByUmi -i mapped.bam -o grouped.bam -s Paired -m 20'},
  {phase:'pre',name:'Duplex consensus',tools:'fgbio',in:'Grouped BAM',out:'Consensus BAM',what:'Collapse each family to a single-strand consensus and pair strands into duplex reads; re-align and filter.',cmd:'fgbio CallDuplexConsensusReads -i grouped.bam -o duplex.unmapped.bam \\\n  --min-reads 2 1 1 --error-rate-pre-umi 45 --error-rate-post-umi 30\nfgbio FilterConsensusReads -i duplex.mapped.bam -o duplex.filt.bam \\\n  -r GRCh38.fa --min-reads 2 1 1 --min-base-quality 30',qc:'Duplex families per site (unique molecule depth), family-size distribution.'},
  {phase:'qc',name:'Error & depth QC',tools:'fgbio, mosdepth',in:'Consensus BAM',out:'QC metrics',what:'Unique-molecule depth across the panel; background error rate by substitution type in normal samples.',qc:'Median duplex depth; error ≤ 10⁻⁶ for duplex.'},
  {phase:'core',name:'Low-VAF variant calling',tools:'VarDict, Mutect2, error models',in:'Consensus BAM',out:'Candidate variants',what:'Call variants at 0.05–1% VAF using molecule counts, strand support and site-specific background.'},
  {phase:'core',name:'Filter CHIP & germline',tools:'matched WBC, panel of normals',in:'Candidate variants',out:'Tumour-derived variants',what:'Remove variants present in white blood cells (CHIP, germline) and recurrent artefacts.'},
  {phase:'down',name:'Tumour fraction',tools:'ichorCNA, VAF modelling',in:'Tumour-derived variants',out:'ctDNA fraction',what:'Estimate tumour fraction from VAFs (×2 for heterozygous clonal mutations) or from shallow-WGS copy number.'},
  {phase:'out',name:'Report / MRD call',tools:'clinical review',in:'ctDNA fraction',out:'Report',what:'Actionable mutations with VAF and confidence, or MRD positive/negative with mean tumour molecules per mL; trend over time.'}]},
 codeIntro:'An fgbio duplex pipeline sketch; adapt read structures to your adapter kit. <a href="https://github.com/fulcrumgenomics/fgbio/blob/main/docs/best-practice-consensus-pipeline.md" target="_blank" rel="noopener">fgbio\'s best-practice consensus pipeline</a> has the full version.',
 code:[
  {title:'Raw FASTQ → consensus BAM with fgbio',lang:'bash',code:'fgbio FastqToBam -i R1.fq.gz R2.fq.gz --read-structures 3M2S+T 3M2S+T \\\n  --sample S1 --library L1 -o unmapped.bam\n\nsamtools fastq unmapped.bam \\\n  | bwa-mem2 mem -t 16 -p -K 150000000 -Y GRCh38.fa - \\\n  | fgbio --compression 1 ZipperBams --unmapped unmapped.bam --ref GRCh38.fa \\\n  | samtools sort -@8 -o mapped.bam -\n\nfgbio GroupReadsByUmi -i mapped.bam -o grouped.bam -s Paired -e 1 -m 20\nfgbio CollectDuplexSeqMetrics -i grouped.bam -o duplex_metrics\nfgbio CallDuplexConsensusReads -i grouped.bam -o cons.unmapped.bam --min-reads 1 1 1'},
  {title:'Tumour fraction from shallow WGS with ichorCNA',lang:'bash',code:'readCounter --window 1000000 --quality 20 \\\n  --chromosome "chr1,chr2,chr3,chr4,chr5,chr6,chr7,chr8,chr9,chr10,chr11,chr12,chr13,chr14,chr15,chr16,chr17,chr18,chr19,chr20,chr21,chr22,chrX" \\\n  plasma.bam > plasma.wig\n\nRscript runIchorCNA.R --id plasma --WIG plasma.wig \\\n  --gcWig gc_hg38_1000kb.wig --mapWig map_hg38_1000kb.wig \\\n  --normalPanel HD_ULP_PoN_hg38_1Mb_median_normAutosome_median.rds \\\n  --ploidy "c(2,3)" --normal "c(0.5,0.75,0.9,0.95,0.99)" --outDir ichor/'},
  {title:'Detection limit in Python',lang:'python',code:'from math import exp, factorial\n\ndef p_detect(tf, ng=20, recovery=0.4, sites=16, err=1e-6, k=2):\n    molecules = ng / 0.0033 * recovery          # unique molecules per site\n    lam = sites * molecules * (tf / 2 + err)     # expected mutant molecules\n    return 1 - sum(exp(-lam) * lam**i / factorial(i) for i in range(k))\n\nfor tf in [1e-2, 1e-3, 1e-4, 1e-5]:\n    print(f"TF {tf:.0e}: P(detect) = {p_detect(tf):.2f}")',out:'TF 1e-02: P(detect) = 1.00\nTF 1e-03: P(detect) = 1.00\nTF 1e-04: P(detect) = 0.59\nTF 1e-05: P(detect) = 0.02'},
  {title:'Fragment-size ratio (short/long) per bin in R',lang:'r',code:'library(Rsamtools); library(GenomicRanges)\nparam <- ScanBamParam(what = c("rname", "pos", "isize"),\n                      flag = scanBamFlag(isProperPair = TRUE, isFirstMateRead = TRUE))\nx <- scanBam("plasma.bam", param = param)[[1]]\nlen <- abs(x$isize)\nbin <- paste(x$rname, x$pos %/% 5e6)\nshort <- tapply(len >= 100 & len <= 150, bin, sum)\nlong  <- tapply(len >= 151 & len <= 220, bin, sum)\nratio <- short / long\nplot(scale(ratio), pch = 16, cex = 0.5, ylab = "short/long (z)")'}],
 sim:'mrdLab', simTitle:'Lab: how low can you detect?', simIntro:'Set the cfDNA input, how many molecules survive library prep, how many tumour mutations you track, and how well errors are suppressed. The curve is the probability of detecting ctDNA at each tumour fraction; the dashed line is how often a tumour-free sample would be called positive.',
 sims:{mrdLab}, anims:{cfdna,duplex,fragsize},
 pitfalls:[
  {t:'CHIP misread as tumour',d:'Sequence matched white blood cells. DNMT3A, TET2 and ASXL1 variants in plasma are usually haematopoietic, not tumour.'},
  {t:'Delayed plasma processing',d:'White-cell lysis dilutes ctDNA. Use stabilising tubes and record processing time.'},
  {t:'Raw depth mistaken for sensitivity',d:'50,000× raw reads from 3,000 genome copies is still 3,000 molecules. Report unique (consensus) depth.'},
  {t:'Ignoring DNA damage',d:'Oxidation (G>T) and deamination (C>T) mimic mutations on one strand; duplex consensus and damage-aware filters fix it.'},
  {t:'One negative test = no cancer',d:'Low shedding tumours (brain, kidney, early-stage) can be ctDNA-negative. Interpret MRD negatives with the assay\'s limit of detection.'},
  {t:'Cross-sample contamination',d:'At 0.01% VAF, a trace of another patient\'s sample is a false positive. Use UDIs, track sample-specific SNPs and run negative controls.'}],
 practice:{intro:'At 0.1% allele fraction the biology and the error rate are the same size. Everything in ctDNA analysis is about making the error rate smaller and knowing exactly what it is.',dos:['<b>Use UMIs and build consensus reads</b> (fgbio, UMI-tools). Without molecular barcoding, PCR and sequencing error sets a floor around 0.1–1% that no filter removes.','<b>Collect into cfDNA-stabilising tubes</b> (Streck, PAXgene) and process within the validated window; EDTA tubes leak genomic DNA from lysing leukocytes within hours and dilute the tumour fraction.','<b>Sequence a matched buffy coat</b> to remove clonal hematopoiesis — CHIP variants in DNMT3A, TET2, ASXL1, PPM1D and TP53 are the single largest source of false \'tumour\' calls in liquid biopsy.','<b>Build and use an error model from a panel of normals</b> run on the same assay, position by position and substitution by substitution.','<b>Define and report the limit of detection</b> per assay, and state the input DNA mass — detection is bounded by the number of genome equivalents, not by sequencing depth.','<b>Report tumour fraction</b> alongside any variant, and interpret negatives in light of it.','<b>Track fragmentomics deliberately if you use it</b> (fragment length, end motifs, nucleosome positioning) — tumour-derived cfDNA is shorter, and this is orthogonal evidence.','<b>Pre-specify the clinical question</b>: MRD detection, resistance monitoring, and tumour genotyping have different depth, panel and statistical requirements.'],donts:['<b>Don\'t report a variant without its depth and the number of supporting unique molecules.</b> Three consensus reads from three molecules is a different claim from three from one.','<b>Don\'t equate \'ctDNA not detected\' with \'no disease\'.</b> State the detection limit and the input amount; low tumour shedding is common in some tumour types and sites.','<b>Don\'t skip the buffy coat</b> and then interpret low-VAF TP53 or DNMT3A variants as tumour-derived.','<b>Don\'t apply germline or standard somatic filters</b> — allele-balance and population-frequency filters remove exactly the variants you want.','<b>Don\'t deduplicate by coordinate alone.</b> With high depth over a small panel, distinct molecules share start positions; only UMIs separate them.','<b>Don\'t compare VAF across timepoints without normalising for total cfDNA concentration</b>; VAF can fall because tumour fell or because normal cfDNA rose.','<b>Don\'t use plasma volume and extraction kit inconsistently within a study</b> — yield varies several-fold between kits.','<b>Don\'t assume a tumour-informed assay and a tumour-naive panel are comparable</b>; their sensitivities differ by an order of magnitude.'],recovery:[{s:'Many singleton low-VAF variants scattered across the panel',c:'No consensus calling, or UMI families of size one being kept.',f:'Require a minimum family size (commonly ≥2–3 reads per UMI family, both strands for duplex) and re-call.'},{s:'Recurrent low-VAF variants in DNMT3A/TET2/ASXL1/PPM1D',c:'Clonal hematopoiesis, not tumour.',f:'Sequence the buffy coat and subtract. If no buffy coat exists, flag these genes explicitly rather than reporting them.'},{s:'Tumour fraction estimate is zero but a known driver is present at low VAF',c:'Tumour fraction estimators need copy-number signal and fail at very low fractions.',f:'Report the variant with its molecule count and state that tumour fraction was below the estimator\'s limit — do not report TF = 0 as an absence of disease.'},{s:'Yield of cfDNA is unusually high with long fragments',c:'Genomic DNA contamination from lysed leukocytes — delayed processing or the wrong tube.',f:'Check the fragment trace for a high-molecular-weight peak; dilution of tumour fraction is unavoidable, so note it as a limitation.'},{s:'A resistance mutation appears and disappears between timepoints',c:'Near the detection limit, so sampling noise dominates.',f:'Report with confidence intervals on the molecule count; confirm with a deeper or orthogonal assay before acting.'},{s:'Background error rate varies by position across the panel',c:'Context-specific error (e.g. after a G in certain motifs) and region-specific mappability.',f:'Use a position- and substitution-specific background model from the panel of normals rather than one global threshold.'}],rules:'<b>Three numbers belong next to every ctDNA variant:</b> unique supporting molecules, total unique molecules at that position, and the assay\'s limit of detection at that input mass.'},
 quiz:[
  {q:'Why do cfDNA fragments peak at ~167 bp?',o:['Library prep size selection','Nucleosomes protect DNA from digestion during apoptosis','Illumina read length','PCR bias'],a:1,why:'147 bp around the histone core plus ~20 bp linker.'},
  {q:'You have 10 ng cfDNA (~3,000 genome copies). What limits detecting a single mutation at 0.01% tumour fraction?',o:['Sequencing depth','There are too few molecules: you expect ~0.15 mutant copies','Read length','Base quality'],a:1,why:'3,000 copies × 0.0001/2 for a heterozygous mutation ≈ 0.15. More depth cannot create molecules.'},
  {q:'What does duplex consensus require of a mutation?',o:['High MAPQ','Presence on both complementary strands of the same original molecule','A known hotspot','50% VAF'],a:1,why:'Errors on one strand do not appear on the other, so agreement removes them.'},
  {q:'A plasma sample shows DNMT3A R882H at 0.8%, absent from the tumour biopsy. Most likely?',o:['Tumour heterogeneity','Clonal haematopoiesis (CHIP)','Sequencing error','Germline variant'],a:1,why:'DNMT3A is the most common CHIP gene; confirm in white blood cells.'},
  {q:'Why do tumour-informed MRD assays track many mutations?',o:['To find new drivers','Each site samples independent molecules, multiplying the chance to see a mutant molecule','To reduce cost','To estimate ploidy'],a:1,why:'Sensitivity scales with sites × molecules.'},
  {q:'What does ichorCNA estimate from 0.1× WGS?',o:['Individual SNVs','Tumour fraction from copy-number changes','Methylation','Fragment end motifs'],a:1,why:'Binned coverage and an HMM model aneuploidy to infer tumour fraction above ~3%.'}],
 resources:[
  {t:'fgbio consensus best practice',u:'https://github.com/fulcrumgenomics/fgbio/blob/main/docs/best-practice-consensus-pipeline.md',d:'UMI / duplex pipeline'},
  {t:'ichorCNA',u:'https://github.com/broadinstitute/ichorCNA',d:'tumour fraction from shallow WGS'},
  {t:'Satam et al. 2023 — diagnostics applications',u:'https://doi.org/10.3390/biology12070997',d:'section 5 on NGS in diagnostics'},
  {t:'nf-core/sarek (UMI-aware mode)',u:'https://nf-co.re/sarek',d:'somatic calling pipeline with UMI support'},
  {t:'BLOODPAC',u:'https://www.bloodpac.org/',d:'liquid-biopsy standards and pre-analytics'},
  {t:'DELFI fragmentomics',u:'https://github.com/cancer-genomics/delfi_scripts',d:'genome-wide fragmentation profiles'}]
});
})();
