/* Module: Hi-C & 3D genome */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: proximity ligation ---- */
function hicHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${['Fix chromatin: DNA far apart in sequence touches in 3D','Cut with a restriction enzyme, fill ends with biotin','Ligate the touching ends together','Paired reads map to the two distant loci → one contact'][ph]}</text>`;
    let p='M60,300'; for(let i=0;i<=60;i++){ const a=i/60*Math.PI*2.2; p+=` L${200+Math.cos(a)*(120-i*1.2)+i*3},${190+Math.sin(a)*(90-i*0.6)}`; } g+=`<path d="${p}" fill="none" stroke="var(--C)" stroke-width="6" stroke-linecap="round"/>`;
    g+=`<circle cx="320" cy="150" r="9" fill="var(--T)"/><circle cx="292" cy="172" r="9" fill="var(--A)"/><text x="336" y="146" font-size="12.5" fill="var(--T)">locus A</text><text x="230" y="186" font-size="12.5" fill="var(--A)">locus B (1 Mb away)</text>`;
    if(ph>=0) g+=`<ellipse cx="306" cy="160" rx="34" ry="26" fill="none" stroke="var(--G)" stroke-width="2" stroke-dasharray="4 3"/><text x="306" y="124" text-anchor="middle" font-size="12" fill="var(--G)">cross-link</text>`;
    if(ph>=1) g+=`<path d="M320,138 v24 M292,160 v24" stroke="var(--ink)" stroke-width="2"/><circle cx="326" cy="150" r="3.5" fill="var(--G)"/><circle cx="298" cy="172" r="3.5" fill="var(--G)"/>`;
    if(ph>=2){ g+=`<g transform="translate(480,120)"><rect width="110" height="16" rx="5" fill="var(--T)"/><rect x="110" width="110" height="16" rx="5" fill="var(--A)"/><circle cx="110" cy="8" r="5" fill="var(--G)"/><text x="110" y="38" text-anchor="middle" font-size="12" fill="var(--mute)">chimeric ligation junction (biotin pull-down)</text></g>`; }
    if(ph>=3){ g+=`<g transform="translate(480,190)"><rect width="60" height="12" rx="4" fill="var(--T)"/><path d="M64,6 h92" stroke="var(--mute)" stroke-dasharray="3 3"/><rect x="160" width="60" height="12" rx="4" fill="var(--A)"/><text x="0" y="32" font-size="12" fill="var(--mute)">read 1 → chr8:127.7 Mb   read 2 → chr8:128.7 Mb</text><text x="0" y="56" font-size="12.5" fill="var(--ink)">count it in the contact matrix at (A, B)</text></g>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* matrix model shared by concept and lab */
function makeMat(n,o){ const rnd=R.rng(o.seed||1); const b=[0,Math.round(n*0.22),Math.round(n*0.47),Math.round(n*0.71),n]; const comp=i=>Math.sin(i/n*Math.PI*5)>0?1:-1;
  const tadOf=i=>{ for(let k=0;k<b.length-1;k++) if(i>=b[k]&&i<b[k+1]) return k; return 0; }; const loops=[[b[1]+2,b[2]-3],[b[2]+2,b[3]-2],[b[3]+3,n-3]];
  const M=[]; for(let i=0;i<n;i++){ M.push(new Float64Array(n)); }
  for(let i=0;i<n;i++) for(let j=i;j<n;j++){ const d=j-i; let v=Math.pow(d+1,-o.alpha); if(tadOf(i)===tadOf(j)) v*=1+o.tad; v*=1+o.comp*0.5*comp(i)*comp(j); loops.forEach(([a,c])=>{ if(Math.abs(i-a)<=1&&Math.abs(j-c)<=1) v*=1+o.loop*(Math.abs(i-a)+Math.abs(j-c)===0?1:0.4); });
    const lam=v*o.depth; let obs=lam>30?Math.max(0,lam+R.gauss(rnd)*Math.sqrt(lam)):(()=>{let k=0,L=Math.exp(-lam),p=1;do{k++;p*=rnd();}while(p>L&&k<200);return k-1;})(); M[i][j]=M[j][i]=obs; }
  return {M,b,loops}; }
function drawMat(svg,W,M,n,opt={}){ const cell=W/n; let mx=0; for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) mx=Math.max(mx,Math.log1p(M[i][j])); let g='';
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const v=Math.log1p(M[i][j])/mx; if(v<0.04) continue; g+=`<rect x="${j*cell}" y="${i*cell}" width="${cell+0.4}" height="${cell+0.4}" fill="var(--T)" opacity="${Math.min(1,v).toFixed(2)}"/>`; }
  return g; }

/* ---- contact map features ---- */
function contactmap(el){
  const svg=stage(el,'0 0 800 330',300); const n=60; let mode='all';
  const bar=R.h(`<div class="filters"><button class="on" data-m="all">All features</button><button data-m="decay">Distance decay only</button><button data-m="tad">+ TADs</button><button data-m="comp">+ compartments</button></div>`); el.prepend(bar);
  const draw=()=>{ const o={alpha:1.1,tad:mode==='decay'||mode==='comp'?0:2.2,comp:mode==='comp'||mode==='all'?1:0,loop:mode==='all'?8:0,depth:400,seed:3}; if(mode==='comp') o.tad=2.2; const {M,loops}=makeMat(n,o);
    let g=`<g transform="translate(30,20)">${drawMat(null,290,M,n)}</g><rect x="30" y="20" width="290" height="290" fill="none" stroke="var(--line)"/>`;
    if(mode==='all') loops.forEach(([a,c])=>g+=`<circle cx="${30+(c+0.5)*290/n}" cy="${20+(a+0.5)*290/n}" r="7" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`);
    const notes={all:['Diagonal: nearby loci touch most','Squares on the diagonal: TADs','Plaid pattern far from diagonal: A/B compartments','Circled dots: loops (often CTCF–CTCF, cohesin)'],decay:['Contact frequency falls with distance','roughly as a power law, P(s) ∝ s^-1','A plain polymer with no structure'],tad:['Topologically associating domains','loci inside a TAD contact each other more','boundaries enriched for CTCF; loop extrusion'],comp:['Compartments: open, active A vs closed B','A contacts A and B contacts B, even far away','first eigenvector of the correlation matrix']}[mode];
    notes.forEach((t,i)=>g+=`<text x="360" y="${70+i*30}" font-size="${i?13:14}" font-weight="${i?400:700}" fill="${i?'var(--mute)':'var(--ink)'}">${t}</text>`);
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: resolution, depth and TAD boundaries ---- */
function hicLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Contacts (sequencing depth) <output></output></span><input type="range" id="hd" min="5" max="2000" step="5" value="120"></label>
   <label><span>Bin size (resolution) <output></output></span><input type="range" id="hb" min="1" max="4" value="1"></label>
   <label><span>TAD strength <output></output></span><input type="range" id="ht" min="0" max="4" step="0.1" value="1.6"></label>
   <label><span>Insulation window (bins) <output></output></span><input type="range" id="hw" min="2" max="10" value="5"></label>
   <button id="hn">Resample</button>
   <p class="note">A 2.4 Mb region with three true TAD boundaries. The insulation score sums contacts in a square sliding along the diagonal; boundaries are its local minima (as in cooltools / TopDom).</p></div>
   <div><div class="fig" style="min-height:340px"><svg id="hp"></svg></div><div class="stats" id="hs"></div><div class="verdict" id="hv"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='hb'?(i.value*25)+' kb':i.id==='hd'?i.value:i.value; i.addEventListener('input',f); f();});
  let seed=6;
  const paint=()=>{ const depth=+R.$('#hd',el).value, bin=+R.$('#hb',el).value, tad=+R.$('#ht',el).value, w=+R.$('#hw',el).value; const n0=96;
    const {M:M0,b}=makeMat(n0,{alpha:1.05,tad,comp:0.6,loop:3,depth,seed});
    const n=Math.floor(n0/bin); const M=[]; for(let i=0;i<n;i++){ M.push(new Float64Array(n)); for(let j=0;j<n;j++){ let s=0; for(let a=0;a<bin;a++) for(let c=0;c<bin;c++) s+=M0[i*bin+a][j*bin+c]; M[i][j]=s; } }
    const ins=[]; for(let i=0;i<n;i++){ let s=0,c=0; for(let a=Math.max(0,i-w);a<i;a++) for(let d=i+1;d<=Math.min(n-1,i+w);d++){ s+=M[a][d]; c++; } ins.push(c?Math.log2((s/c)+1):NaN); }
    const mean=ins.filter(x=>!isNaN(x)).reduce((a,c2)=>a+c2,0)/ins.filter(x=>!isNaN(x)).length; const z=ins.map(x=>x-mean);
    const bnd=[]; for(let i=w;i<n-w;i++){ if(z[i]<z[i-1]&&z[i]<=z[i+1]){ let lw=Math.max(...z.slice(Math.max(0,i-w),i)), rw=Math.max(...z.slice(i+1,i+w+1)); if(Math.min(lw,rw)-z[i]>0.35) bnd.push(i); } }
    const svg=R.$('#hp',el), W=Math.min(svg.parentNode.clientWidth||400,440), H=W+110; let g=`<g>${drawMat(null,W,M,n)}</g><rect width="${W}" height="${W}" fill="none" stroke="var(--line)"/>`;
    const truth=b.slice(1,-1).map(x=>x/bin);
    truth.forEach(x=>g+=`<line x1="${x*W/n}" x2="${x*W/n}" y1="${W+8}" y2="${H-6}" stroke="var(--G)" stroke-width="3" opacity=".5"/>`);
    let p=''; const zm=Math.max(...z.filter(x=>!isNaN(x)).map(Math.abs),0.5); z.forEach((v,i)=>{ if(!isNaN(v)) p+=(p?' L':'M')+((i+0.5)*W/n)+','+(W+55-v/zm*40); }); g+=`<path d="${p}" fill="none" stroke="var(--C)" stroke-width="2"/>`;
    bnd.forEach(i=>g+=`<circle cx="${(i+0.5)*W/n}" cy="${W+55-z[i]/zm*40}" r="5" fill="var(--ink)"/>`);
    g+=`<text x="0" y="${H}" font-size="12" fill="var(--mute)">insulation score; dots = called boundaries, amber = true</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H+4}`); svg.parentNode.style.minHeight=(H+10)+'px'; svg.innerHTML=g;
    const hits=truth.filter(tb=>bnd.some(x=>Math.abs(x-tb)<=Math.max(1,2/bin))).length, fp=bnd.filter(x=>!truth.some(tb=>Math.abs(x-tb)<=Math.max(1,2/bin))).length;
    const perBin=depth*n0*n0/(n*n)/8;
    R.$('#hs',el).innerHTML=`<div class="stat"><b>${hits}/3</b><span>true boundaries found</span></div><div class="stat"><b>${fp}</b><span>false boundaries</span></div><div class="stat"><b>${bin*25} kb</b><span>bin size</span></div>`;
    R.$('#hv',el).innerHTML=depth<40?'<b>Too sparse:</b> most bins hold zero or one contact and the matrix is noise. Resolution is limited by depth — roughly 1 billion contacts for kilobase-scale human maps.':bin>=3?'Large bins are smoother but blur boundary positions and lose small TADs and loops.':tad<0.5?'With weak domain structure (e.g. after cohesin loss) boundaries disappear — a real biological result.':`Insulation minima align with the true boundaries. Window size trades sensitivity for small domains against noise.`; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#hn',el).onclick=()=>{seed++;paint();};
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,120);}); ro.observe(R.$('#hp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'hic', title:'Hi-C & 3D genome', short:'Hi-C & 3D genome', track:'Epigenomics & chromatin', color:'var(--G)', level:'Advanced', time:'≈ 4 hours', hero:'hicHero',
 tagline:'Capture how chromosomes fold: proximity ligation, pairs and cooler files, normalisation, compartments, TADs and loops, differential contacts, and Hi-C scaffolding of genome assemblies.',
 overview:`<p>Two metres of DNA fold into a nucleus a few micrometres across, and the folding matters: enhancers contact promoters hundreds of kilobases away, domains insulate genes from neighbouring regulation, and broken boundaries cause disease (e.g. limb malformations, oncogene activation). <b>Hi-C</b> measures contact frequencies between all pairs of loci by cross-linking chromatin, cutting, ligating fragments that touch, and sequencing the chimeric junctions.</p>
 <p>The result is a <b>contact matrix</b> whose patterns reveal <b>A/B compartments</b> (megabase scale), <b>TADs</b> (~100 kb–1 Mb) and <b>loops</b> (often CTCF-anchored). Variants include Micro-C (nucleosome resolution), Capture-C/Capture Hi-C (selected viewpoints), HiChIP/PLAC-seq (protein-centred contacts) and single-cell Hi-C. Hi-C is also the standard way to scaffold chromosome-scale genome assemblies.</p>`,
 objectives:['Explain proximity ligation and the Hi-C library','Process reads to pairs and multi-resolution cooler files','Normalise contact matrices (ICE/KR) and choose resolution from depth','Call compartments, TADs (insulation) and loops','Compare conditions and integrate with ChIP/ATAC and expression','Use Hi-C to scaffold assemblies'],
 concepts:[
  {title:'Contact maps: what you see',anim:'contactmap',caption:'Toggle the features to see how each contributes to a Hi-C map.',html:`<ul><li><b>Distance decay</b> P(s): contact probability falls roughly as s⁻¹ within chromosomes; its slope changes with cell cycle and cohesin.</li>
  <li><b>Compartments</b>: the first eigenvector of the distance-normalised correlation matrix splits the genome into A (gene-rich, active, early-replicating) and B (gene-poor, inactive, lamina-associated). Orient the sign with GC content or gene density.</li>
  <li><b>TADs</b>: self-interacting domains with insulated boundaries, formed by cohesin loop extrusion stopped at convergent CTCF sites.</li>
  <li><b>Loops</b>: focal enriched pixels connecting two anchors, often CTCF–CTCF; enhancer–promoter loops are usually weaker and need deep data or Micro-C.</li>
  <li>Between chromosomes, contacts are sparse; translocations show up as strong off-diagonal blocks — Hi-C is used to detect them in tumours.</li></ul>`},
  {title:'From reads to contact matrices',html:`<ol><li><b>Align</b> each mate independently (they come from different loci): <code>bwa mem -SP5M</code> or chromap.</li><li><b>Parse pairs</b> with <b>pairtools</b>: classify each read pair (unique–unique, multi-mappers, walks), record ligation junctions, remove duplicates, filter MAPQ.</li><li>Write <b>.pairs</b> and bin them into a <b>.cool</b> matrix with cooler; build a multi-resolution <b>.mcool</b> (e.g. 1 kb–1 Mb).</li><li><b>Balance</b> (ICE / Knight–Ruiz): iterative correction so every bin has equal total coverage, removing mappability, GC and restriction-site biases.</li><li>Visualise with HiGlass, Juicebox (.hic files) or cooltools plots.</li></ol>
  <p><b>QC</b>: fraction of valid pairs, duplicates (library complexity), cis/trans ratio (good libraries &gt; 60% cis), cis contacts &gt; 20 kb (long-range fraction), and the shape of P(s).</p>`},
  {title:'Resolution and depth',html:`<p>"Resolution" is the bin size at which the map has enough contacts per bin to be trusted. A rule of thumb (Rao et al.): the smallest bin size at which 80% of bins have ≥ 1,000 contacts. Human maps at 5–10 kb need ~1–3 billion valid pairs; TAD-level analysis at 25–50 kb works with a few hundred million. The lab shows what sparsity does to boundary calls.</p>`},
  {title:'Calling structure',html:`<ul><li><b>Compartments</b>: cooltools <code>eigs-cis</code> at 100 kb–250 kb; saddle plots quantify compartment strength.</li>
  <li><b>TADs/insulation</b>: cooltools insulation score (sliding diamond), TopDom, Arrowhead (Juicer), HiCExplorer <code>hicFindTADs</code>. Boundaries are robust; exact TAD lists depend on parameters, so prefer boundary strength.</li>
  <li><b>Loops</b>: HiCCUPS (Juicer), Mustache, chromosight, Peakachu; aggregate peak analysis (APA) pile-ups confirm sets of loops on average.</li>
  <li><b>Differential</b>: compare balanced matrices after distance normalisation (observed/expected), with replicates — diffHic, multiHiCcompare, CHESS for structural changes; HiCRep or GenomeDISCO for reproducibility between replicates.</li></ul>`},
  {title:'Targeted and related methods',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>What it adds</th></tr></thead><tbody>
  <tr><td>Micro-C</td><td>MNase instead of restriction enzyme: nucleosome-level resolution, fine loops and stripes</td></tr>
  <tr><td>Capture-C / Capture Hi-C</td><td>Enrich contacts of chosen promoters or variants: deep data at specific loci (e.g. GWAS variant → gene)</td></tr>
  <tr><td>HiChIP / PLAC-seq</td><td>ChIP for a protein (H3K27ac, cohesin) after ligation: active regulatory contacts at low depth (FitHiChIP, hichipper)</td></tr>
  <tr><td>Pore-C</td><td>Long reads capture multi-way contacts in one molecule</td></tr>
  <tr><td>Single-cell Hi-C, Dip-C</td><td>Cell-to-cell variation in folding; very sparse</td></tr></tbody></table></div>`},
  {title:'Hi-C for genome assembly',html:`<p>Contact frequency is highest within a chromosome and decays with distance, so Hi-C orders and orients contigs into chromosomes. Pipelines: map Hi-C reads to contigs (Arima/Omni-C protocols), scaffold with <b>YaHS</b> or SALSA2, then curate manually in Juicebox or PretextView, correcting mis-joins. Combined with HiFi assemblies (hifiasm with Hi-C phasing), this produces chromosome-scale, haplotype-resolved genomes — see the long-read module.</p>`}
 ],
 workflow:{title:'Hi-C: cells to loops',steps:[
  {phase:'wet',name:'Cross-link & digest',tools:'formaldehyde, DpnII / Arima / MNase',in:'Cells / tissue',out:'Digested chromatin',what:'Fix 3D contacts, cut with one or several enzymes.'},
  {phase:'wet',name:'Fill-in & ligate',tools:'biotin-dATP, ligase',in:'Digested chromatin',out:'Ligation products',what:'Biotinylate ends, ligate in situ, reverse cross-links, shear, pull down biotin junctions.'},
  {phase:'raw',name:'Sequence',tools:'2×150',in:'Ligation products',out:'FASTQ',what:'Hundreds of millions to billions of read pairs depending on target resolution.'},
  {phase:'pre',name:'Align mates',tools:'bwa mem -SP5M, chromap',in:'FASTQ',out:'BAM',what:'Align each mate independently, keep chimeric alignments for junction parsing.',cmd:'bwa mem -SP5M -t 16 GRCh38.fa R1.fq.gz R2.fq.gz | samtools view -b -o S1.bam'},
  {phase:'pre',name:'Parse & deduplicate pairs',tools:'pairtools',in:'BAM',out:'.pairs',what:'Classify pair types, sort, remove duplicates, collect stats.',cmd:'pairtools parse --min-mapq 30 --walks-policy 5unique \\\n  --max-inter-align-gap 30 -c GRCh38.chrom.sizes S1.bam \\\n  | pairtools sort --nproc 8 | pairtools dedup --output-stats S1.dedup.stats -o S1.pairs.gz'},
  {phase:'qc',name:'Library QC',tools:'pairtools stats, MultiQC',in:'.pairs',out:'QC report',what:'Valid pairs, duplication, cis/trans, long-range cis fraction, P(s).',qc:'cis > 60%; long-range (>20 kb) cis a large share; low duplication.'},
  {phase:'core',name:'Bin & balance',tools:'cooler',in:'.pairs',out:'.mcool',what:'Bin contacts at many resolutions and ICE-balance.',cmd:'cooler cload pairs -c1 2 -p1 3 -c2 4 -p2 5 GRCh38.chrom.sizes:1000 S1.pairs.gz S1.1kb.cool\ncooler zoomify --balance -r 1000,5000,10000,25000,50000,100000,250000,500000,1000000 S1.1kb.cool'},
  {phase:'core',name:'Compartments',tools:'cooltools eigs-cis',in:'.mcool',out:'A/B tracks',what:'Eigenvector of correlation matrices at 100 kb, oriented by GC content; saddle plots.'},
  {phase:'core',name:'TADs / insulation',tools:'cooltools insulation, TopDom',in:'.mcool',out:'Boundaries',what:'Insulation profiles and boundary strength at 10–50 kb.'},
  {phase:'core',name:'Loops',tools:'Mustache, HiCCUPS, chromosight',in:'.mcool',out:'Loop calls',what:'Focal enrichments; APA to validate sets of loops.'},
  {phase:'down',name:'Compare & integrate',tools:'diffHic, CTCF ChIP, RNA-seq',in:'Loop calls',out:'Differential structure',what:'Reproducibility (HiCRep), differential contacts, overlap of anchors with CTCF/cohesin and enhancers.'},
  {phase:'out',name:'Visualise',tools:'HiGlass, Juicebox, pyGenomeTracks',in:'Differential structure',out:'Figures',what:'Matrices with tracks of ChIP, ATAC and genes.'}]},
 codeIntro:'The Open2C stack (pairtools, cooler, cooltools) in Python; <a href="https://nf-co.re/hic" target="_blank" rel="noopener">nf-core/hic</a> and distiller-nf run the preprocessing.',
 code:[
  {title:'Compartments and insulation with cooltools',lang:'python',code:'import cooler, cooltools, bioframe\nclr = cooler.Cooler("S1.mcool::resolutions/100000")\nview = bioframe.make_viewframe(clr.chromsizes[[f"chr{i}" for i in range(1, 23)]])\ngc = cooltools.genome.frac_gc(clr.bins()[:][["chrom", "start", "end"]],\n                              bioframe.load_fasta("GRCh38.fa"))\neig_vals, eig_tracks = cooltools.eigs_cis(clr, gc, view_df=view, n_eigs=3)\n\nclr25 = cooler.Cooler("S1.mcool::resolutions/25000")\nins = cooltools.insulation(clr25, window_bp=[250000, 500000], view_df=view)\nboundaries = ins[ins["is_boundary_250000"]]\nprint(len(boundaries), "boundaries")'},
  {title:'Expected and aggregate loop pile-up',lang:'python',code:'clr10 = cooler.Cooler("S1.mcool::resolutions/10000")\nexp = cooltools.expected_cis(clr10, view_df=view, nproc=8)\nloops = bioframe.read_table("loops.bedpe", schema="bedpe")\nstack = cooltools.pileup(clr10, loops, view_df=view, expected_df=exp, flank=100000)\nimport numpy as np\napa = np.nanmean(stack, axis=2)        # plot as a heatmap: a bright centre = enriched loops'},
  {title:'Loops with Mustache',lang:'bash',code:'mustache -f S1.mcool -r 10000 -pt 0.1 -o S1.loops.tsv -p 16'},
  {title:'Scaffold an assembly with Hi-C',lang:'bash',code:'bwa index asm.fa\nbwa mem -5SP -t 16 asm.fa hic_R1.fq.gz hic_R2.fq.gz | samtools view -b -F 0x904 \\\n  | samtools sort -n -o hic.bam\nyahs asm.fa hic.bam -o yahs_out\n# review and correct in Juicebox (juicer pre -a) or PretextView'}],
 sim:'hicLab', simTitle:'Lab: depth, resolution and TAD boundaries', simIntro:'A simulated 2.4 Mb contact map with three true TAD boundaries, distance decay, compartments and loops. Change the number of contacts, the bin size, the domain strength and the insulation window, and compare called boundaries with the truth.',
 sims:{hicLab}, anims:{hicHero,contactmap},
 pitfalls:[
  {t:'Too little depth for the claimed resolution',d:'5 kb loops from 200 M contacts are noise. Report resolution honestly.'},
  {t:'Unbalanced matrices',d:'Raw maps reflect mappability and GC biases; analyse balanced (ICE/KR) matrices, observed/expected for compartments.'},
  {t:'Eigenvector sign flips',d:'The sign of E1 is arbitrary; orient with GC or gene density before comparing samples.'},
  {t:'TAD lists treated as ground truth',d:'Callers disagree; compare boundary strength and insulation profiles rather than counts.'},
  {t:'Copy-number changes in tumours',d:'Amplifications and translocations distort maps; normalise for CNV or interpret patterns as rearrangements.'},
  {t:'No replicates for differential claims',d:'Use biological replicates and reproducibility metrics before calling differential structures.'}],
 practice:{intro:'Hi-C data is intensely structured by distance and by coverage, and most apparent \'interactions\' are those two effects.',dos:['<b>Normalise with a matrix-balancing method</b> (ICE, KR) and be explicit about it.','<b>Model distance dependence explicitly</b> when calling loops — raw contact counts fall off steeply with genomic distance.','<b>Choose resolution from the depth you have</b>; loop calling at 5 kb needs billions of contacts.','<b>Report the cis/trans ratio, duplicate rate and valid-pair fraction</b> as library QC.','<b>Compare matrices after depth-matching</b> or with a method designed for differential analysis.','<b>Validate key loops orthogonally</b> (4C, Capture-C, imaging).','<b>State the assay precisely</b> — Hi-C, Micro-C, HiChIP and Capture Hi-C have different resolutions and biases.'],donts:['<b>Don\'t call loops without a distance-aware background model.</b>','<b>Don\'t compare raw contact maps between samples with different depths.</b>','<b>Don\'t interpret TAD boundaries as hard, absolute structures</b> — they are population averages and boundary calls are caller-dependent.','<b>Don\'t assume a loop means a regulatory interaction.</b>','<b>Don\'t ignore copy-number variation in cancer samples</b>; amplifications create apparent contacts.','<b>Don\'t compare TAD counts between tools or resolutions.</b>'],recovery:[{s:'Very high trans contact fraction',c:'Random ligation — poor crosslinking or over-digestion.',f:'Check the valid-pair statistics; a high trans fraction means low signal-to-noise and the library may need re-making.'},{s:'Loops concentrated at short distances only',c:'No distance normalisation.',f:'Use an observed/expected matrix or a caller with an explicit distance model (HiCCUPS, Mustache, SIP).'},{s:'TAD boundaries differ between callers',c:'Boundary definition is caller- and resolution-dependent.',f:'Use insulation scores rather than discrete boundaries for comparisons, and report the caller and window size.'},{s:'Apparent structural change that matches a copy-number change',c:'CNV altering contact density.',f:'Normalise for copy number or restrict comparison to copy-neutral regions.'},{s:'Low resolution despite deep sequencing',c:'High duplicate rate or low valid-pair fraction.',f:'Check library complexity; deeper sequencing of a low-complexity library adds duplicates, not resolution.'}],rules:'<b>Distance and coverage explain most of a Hi-C matrix.</b> Everything you want to claim must survive normalisation for both.'},
 quiz:[
  {q:'What does a single Hi-C read pair represent?',o:['A transcript','Two loci that were close in 3D and ligated together','A methylated CpG','A PCR duplicate'],a:1,why:'Proximity ligation joins fragments that touched in the nucleus.'},
  {q:'How are A and B compartments usually identified?',o:['Peak calling','The first eigenvector of the (observed/expected) correlation matrix','Insulation minima','Loop calling'],a:1,why:'E1 separates the two interaction classes; orient with GC or gene density.'},
  {q:'What forms most TAD boundaries and CTCF loops in mammals?',o:['DNA methylation','Cohesin loop extrusion halted at convergent CTCF sites','Nuclear lamina','RNA polymerase'],a:1,why:'Loop extrusion is blocked at CTCF sites oriented toward each other.'},
  {q:'Why balance (ICE) a Hi-C matrix?',o:['To remove duplicates','To correct bin-specific biases such as mappability, GC and restriction-site density','To call loops','To phase haplotypes'],a:1,why:'Iterative correction equalises bin visibility.'},
  {q:'A map shows a strong block between chr9 and chr22 in a leukaemia sample. Likely?',o:['A TAD','A translocation (e.g. BCR–ABL1)','A compartment','Normalisation error'],a:1,why:'Inter-chromosomal blocks with high counts indicate rearrangements.'},
  {q:'Which method gives deep contact data for chosen promoters at low cost?',o:['Micro-C','Capture-C / Capture Hi-C','scHi-C','RRBS'],a:1,why:'Capture enriches contacts of selected viewpoints.'}],
 resources:[
  {t:'Hi-C with Chromosomal Conformation Course',u:'https://github.com/4DGenome/Chromosomal-Conformation-Course',d:'hands-on course'},
  {t:'Open2C (pairtools, cooler, cooltools)',u:'https://open2c.github.io/',d:'Python Hi-C ecosystem'},
  {t:'nf-core/hic',u:'https://nf-co.re/hic',d:'preprocessing pipeline'},
  {t:'HiGlass',u:'https://higlass.io/',d:'interactive contact-map browser'},
  {t:'Juicer / Juicebox',u:'https://github.com/aidenlab/juicer',d:'Hi-C processing and visualisation'},
  {t:'YaHS',u:'https://github.com/c-zhou/yahs',d:'Hi-C scaffolding'}]
});
})();
