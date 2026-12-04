/* Module: Long-read sequencing */
(function(){
const R=window.R2R;
const COL={A:'var(--A)',C:'var(--C)',G:'var(--G)',T:'var(--T)'};
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: PacBio ZMW + circular consensus ---- */
function zmw(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(13); const ins='ACGTTGCAAGTCCATG'; let t=0, passes=[];
  const draw=()=>{ const ang=(t/22)%360; const k=Math.floor(t/(360*22)); let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="${FH}" fill="var(--ink)">HiFi: one polymerase reads a circular molecule again and again</text>`;
    g+=`<rect x="70" y="70" width="230" height="230" rx="14" fill="var(--panel2)" stroke="var(--line)"/><text x="185" y="318" text-anchor="middle" font-size="12.5" fill="var(--mute)">zero-mode waveguide (tiny well, lit from below)</text>`;
    g+=`<circle cx="185" cy="175" r="78" fill="none" stroke="var(--C)" stroke-width="7"/><path d="M130,120 A78,78 0 0 1 240,120" fill="none" stroke="var(--G)" stroke-width="9"/><text x="185" y="88" text-anchor="middle" font-size="11.5" fill="var(--G)">hairpin adapters</text><path d="M130,230 A78,78 0 0 0 240,230" fill="none" stroke="var(--G)" stroke-width="9"/>`;
    const a=ang*Math.PI/180; const px=185+78*Math.cos(a), py=175+78*Math.sin(a); g+=`<circle cx="${px}" cy="${py}" r="14" fill="var(--A)"/><text x="${px}" y="${py+4}" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">pol</text>`;
    const pulse=Math.floor(t/90)%4; g+=`<circle cx="185" cy="280" r="${6+((t/90)%1)*8}" fill="${['var(--A)','var(--C)','var(--G)','var(--T)'][pulse]}" opacity="${1-((t/90)%1)}"/>`;
    g+=`<text x="340" y="80" font-size="13" fill="var(--mute)">Each pass is ~90% accurate; errors are random, so they disagree</text>`;
    const show=Math.min(6,k+1);
    for(let p=0;p<show;p++){ const y=100+p*26; const r2=R.rng(100+p); g+=`<text x="340" y="${y+13}" font-size="12" fill="var(--mute)">pass ${p+1}</text>`;
      [...ins].forEach((b,i)=>{ const err=r2()<0.1; const bb=err?'ACGT'[Math.floor(r2()*4)]:b; g+=`<text x="${400+i*20}" y="${y+13}" font-family="${FM}" font-size="14" font-weight="${err?700:400}" fill="${err?'var(--T)':'var(--ink)'}">${bb}</text>`; }); }
    const q=Math.min(40,Math.round(10+show*5)); g+=`<text x="340" y="${100+show*26+22}" font-size="13" fill="var(--ink)" font-weight="700">consensus (CCS):</text><text x="470" y="${100+show*26+22}" font-family="${FM}" font-size="14" fill="var(--A)" font-weight="700">${show>=3?ins:'…'}</text><text x="340" y="${100+show*26+44}" font-size="12.5" fill="var(--mute)">${show} passes → about Q${q}</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{t+=360*22;draw();},reset:()=>{t=0;draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; t+=dt*1.3; if(t>360*22*7) t=0; draw(); });
}

/* ---- consensus accuracy calculator ---- */
function ccs(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Single-pass accuracy <output id="cao"></output></span><input type="range" id="ca" min="80" max="97" value="88"></label>
   <label><span>Number of passes <output id="cno"></output></span><input type="range" id="cn" min="1" max="25" value="8"></label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="cq">Q0</b><span>consensus quality</span></div><div class="stat"><b id="cin">0 kb</b><span>insert for a 300 kb polymerase read</span></div></div>
   <p class="note">Majority vote at each position (an idealised model; real CCS uses an HMM and does better). Longer inserts give fewer passes in the same polymerase read — the HiFi trade-off between length and accuracy.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="cp"></svg></div></div></div>`);
  const binom=(n,k,p)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c*Math.pow(p,k)*Math.pow(1-p,n-k);};
  const err=(n,acc)=>{ const e=1-acc; let pe=0; for(let k=0;k<=n;k++){ const wrong=k; const right=n-k; if(wrong*1>right*1 /* errors outvote */ || (wrong===right&&wrong>0)) pe+=binom(n,k,e)*(wrong===right?0.5:1); }
    /* errors are spread over 3 alternative bases (and indels); a wrong majority needs errors to agree: divide by ~3 for k>=2 */ return n===1?e:Math.max(1e-6,pe/3); };
  const q=(n,acc)=>Math.min(60,-10*Math.log10(err(n,acc)));
  const paint=()=>{ const acc=+R.$('#ca',el).value/100, n=+R.$('#cn',el).value; R.$('#cao',el).textContent=Math.round(acc*100)+'%'; R.$('#cno',el).textContent=n;
    R.$('#cq',el).textContent='Q'+q(n,acc).toFixed(0); R.$('#cin',el).textContent=(300/n/2).toFixed(1)+' kb';
    const svg=R.$('#cp',el), W=svg.parentNode.clientWidth||500, H=260, ml=40; const X=i=>ml+(i-1)/24*(W-ml-14), Y=v=>H-30-v/60*(H-50);
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Consensus quality vs passes</text>`; [10,20,30,40,50].forEach(v=>g+=`<line x1="${ml}" x2="${W-14}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">Q${v}</text>`);
    let p=''; for(let i=1;i<=25;i++) p+=(i>1?' L':'M')+X(i)+','+Y(q(i,acc)); g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2.5"/><circle cx="${X(n)}" cy="${Y(q(n,acc))}" r="6" fill="var(--A)"/>`;
    g+=`<line x1="${ml}" x2="${W-14}" y1="${Y(20)}" y2="${Y(20)}" stroke="var(--G)" stroke-dasharray="5 4"/><text x="${W-14}" y="${Y(20)-6}" text-anchor="end" font-size="12" fill="var(--G)">HiFi threshold Q20 (99%)</text>`;
    [1,5,10,15,20,25].forEach(i=>g+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${i}</text>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#cp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- methylation from native reads ---- */
function modbase(el){
  const svg=stage(el,'0 0 800 300',260); let t=0;
  const seq='ACGTTCGATCGGACGTACG'.split(''); const meth=new Set([1,5,13,17]);
  const draw=()=>{ let g=`<text x="20" y="28" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Modified bases change the signal — no bisulfite needed</text>`;
    seq.forEach((b,i)=>{ const cpg=b==='C'&&seq[i+1]==='G'; const m=meth.has(i); g+=`<rect x="${40+i*38}" y="60" width="34" height="30" rx="6" fill="${m?'var(--T)':cpg?'var(--C)':'var(--panel2)'}"/><text x="${57+i*38}" y="80" text-anchor="middle" font-family="${FM}" font-size="14" fill="${m||cpg?'#fff':'var(--ink)'}">${b}${m?'ᵐ':''}</text>`; });
    let p1='M40,200', p2='M40,200'; for(let x=0;x<720;x+=3){ const i=Math.floor(x/38); const base=150+Math.sin(i*1.7)*30; const sh=meth.has(i)||meth.has(i-1)?-22:0; const n=Math.sin(x*0.9+t/100)*3; p1+=` L${40+x},${200-(base-150)+n}`; p2+=` L${40+x},${200-(base-150)-sh+n}`; }
    g+=`<path d="${p1}" fill="none" stroke="var(--mute)" stroke-width="1.5" opacity=".7"/><path d="${p2}" fill="none" stroke="var(--T)" stroke-width="2"/>`;
    g+=`<text x="40" y="270" font-size="12.5" fill="var(--mute)">grey = expected current for unmodified DNA; red = measured. The shift around 5mC lets Dorado/modkit call methylation per read.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- lab: assembly vs read length ---- */
function asmLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Read length N50 <output></output></span><input type="range" id="an" min="0.15" max="60" step="0.05" value="0.15"></label>
   <label><span>Coverage <output></output></span><input type="range" id="ac" min="5" max="60" value="30"></label>
   <label><span>Longest repeat in genome <output></output></span><input type="range" id="ar" min="2" max="40" value="12"></label>
   <button id="ag">New random reads</button>
   <p class="note">A 1 Mb toy chromosome with repeats from 0.3 kb (transposons) up to the length you choose (segmental duplications, rDNA). A repeat is resolved only if at least two reads span it with unique sequence on both sides.</p></div>
   <div><div class="fig" style="min-height:250px"><svg id="ap"></svg></div><div class="stats" id="as"></div><div class="verdict" id="av"></div></div></div>`;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='ac'?i.value+'×':(+i.value<1?(+i.value*1000).toFixed(0)+' bp':(+i.value).toFixed(i.value<10?1:0)+' kb'); i.addEventListener('input',f); f();});
  let seed=4; const G=1000;
  const paint=()=>{ const N50=+R.$('#an',el).value, C=+R.$('#ac',el).value, maxR=+R.$('#ar',el).value; const rnd=R.rng(seed);
    const reps=[]; const rr=R.rng(99); for(let i=0;i<26;i++){ const L=0.3+Math.pow(rr(),2.2)*(maxR-0.3); reps.push({s:20+rr()*950,L}); } reps.push({s:500,L:maxR});
    const nReads=Math.round(C*G/N50); const reads=[]; const lim=Math.min(nReads,40000);
    for(let i=0;i<lim;i++){ const L=N50*Math.exp(R.gauss(rnd)*0.5); const s=rnd()*(G+L)-L; reads.push([s,s+L]); }
    const scale=nReads/lim;
    reps.forEach(r=>{ let n=0; reads.forEach(([a,b])=>{ if(a<r.s-0.5&&b>r.s+r.L+0.5) n++; }); r.span=n*scale; r.ok=r.span>=2; });
    const breaks=reps.filter(r=>!r.ok).map(r=>r.s).sort((a,b)=>a-b); const ctg=[]; let last=0; breaks.forEach(b=>{ctg.push(b-last);last=b;}); ctg.push(G-last);
    const sorted=ctg.slice().sort((a,b)=>b-a); let cum=0,n50=0; for(const c of sorted){cum+=c; if(cum>=G/2){n50=c;break;}}
    const svg=R.$('#ap',el), W=svg.parentNode.clientWidth||520, H=250, X=x=>14+x/G*(W-28);
    let g=`<text x="14" y="16" font-size="12.5" fill="var(--mute)">Chromosome (1 Mb) with repeats — red = unresolved, green = spanned</text><rect x="14" y="40" width="${W-28}" height="14" rx="7" fill="var(--panel2)"/>`;
    reps.forEach(r=>g+=`<rect x="${X(r.s)}" y="34" width="${Math.max(2,X(r.s+r.L)-X(r.s))}" height="26" rx="2" fill="${r.ok?'var(--A)':'var(--T)'}" opacity=".85"/>`);
    g+=`<text x="14" y="96" font-size="12.5" fill="var(--mute)">Assembled contigs</text>`; let x=0; const pal=['var(--C)','var(--G)']; ctg.forEach((c,i)=>{ g+=`<rect x="${X(x)+1}" y="106" width="${Math.max(1,X(x+c)-X(x)-2)}" height="16" rx="4" fill="${pal[i%2]}"/>`; x+=c; });
    g+=`<text x="14" y="152" font-size="12.5" fill="var(--mute)">Sample of reads at this length</text>`; reads.slice(0,60).forEach(([a,b],i)=>g+=`<rect x="${X(Math.max(0,a))}" y="${162+(i%8)*9}" width="${Math.max(1.5,X(Math.min(G,b))-X(Math.max(0,a)))}" height="5" rx="2" fill="var(--mute)" opacity=".6"/>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#as',el).innerHTML=`<div class="stat"><b>${ctg.length}</b><span>contigs</span></div><div class="stat"><b>${n50.toFixed(0)} kb</b><span>contig N50</span></div><div class="stat"><b>${reps.filter(r=>r.ok).length}/${reps.length}</b><span>repeats resolved</span></div><div class="stat"><b>${nReads.toLocaleString()}</b><span>reads</span></div>`;
    R.$('#av',el).innerHTML=ctg.length===1?'<b>Telomere-to-telomere.</b> Every repeat is spanned: the chromosome assembles in one piece. This is why T2T-CHM13 needed ultra-long ONT reads for its largest repeats.':N50<1?'<b>Short reads:</b> almost every repeat longer than the read breaks the assembly. Short-read assemblies are fragmented however deep you sequence.':`<b>${breaks.length} break(s) remain</b> at repeats longer than most reads. Longer reads (ultra-long ONT) or scaffolding with Hi-C or optical maps close them.`; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#ag',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#ap',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'longread', title:'Long-read sequencing', short:'Long-read sequencing', track:'Foundations', color:'var(--A)', level:'Intermediate', time:'≈ 4 hours', hero:'zmw',
 tagline:'PacBio HiFi and Oxford Nanopore: how single molecules are read, what long reads solve that short reads cannot, and the tools for alignment, variants, phasing, methylation and assembly.',
 overview:`<p>Short reads are cheap and accurate but only 150 bp long, so they cannot cross repeats, phase distant variants or read full-length transcripts. <b>Long reads</b> (10–100+ kb) solve all three. With accuracy now at ≥ Q20 (ONT) and ≥ Q30 (PacBio HiFi), they are a first-line choice for de novo assembly, structural variants, repeat expansions, haplotype-resolved genomes and native DNA/RNA modifications.</p>
 <p>This module extends the foundations module (which introduced the nanopore signal) with the analysis toolkit: Dorado and CCS basecalling, minimap2, Clair3/DeepVariant, Sniffles2, WhatsHap, modkit, and hifiasm.</p>`,
 objectives:['Explain PacBio circular consensus and the length–accuracy trade-off','Explain nanopore basecalling, duplex reads and modified-base calling','Choose read length, coverage and platform for a project','Align long reads and call SNVs, SVs and repeat expansions','Phase variants into haplotypes and call methylation from native reads','Assemble a genome and assess it with N50, BUSCO and k-mer QV'],
 concepts:[
  {title:'Two technologies, one goal',html:`<div class="tbl"><table class="stack ref"><thead><tr><th></th><th>PacBio HiFi (Revio, Vega)</th><th>Oxford Nanopore (MinION → PromethION)</th></tr></thead><tbody>
  <tr><td>Principle</td><td>Polymerase in a zero-mode waveguide; fluorescent nucleotides; circular consensus</td><td>Ionic current through a protein pore; neural-network basecalling</td></tr>
  <tr><td>Read length</td><td>15–25 kb inserts</td><td>Up to the DNA length; ultra-long protocols give N50 &gt; 100 kb</td></tr>
  <tr><td>Accuracy</td><td>Q30+ (99.9%) per read</td><td>~Q20+ simplex with R10.4.1 + Dorado sup; higher with duplex</td></tr>
  <tr><td>Modifications</td><td>5mC (CpG) from kinetics</td><td>5mC, 5hmC, 6mA and more, directly; direct RNA (m6A, pseudouridine)</td></tr>
  <tr><td>Strengths</td><td>Uniform, accurate, simple analysis</td><td>Longest reads, portable, real-time, cheap entry</td></tr>
  <tr><td>Weak spots</td><td>Input DNA, instrument cost</td><td>Homopolymer errors, more variable runs</td></tr></tbody></table></div>
  <p><b>Input DNA is everything.</b> Read length is limited by the DNA you load: use high-molecular-weight extraction (e.g. Circulomics/PacBio Nanobind, Monarch HMW), avoid vortexing and freeze–thaw, and check sizes by pulsed-field or Femto Pulse electrophoresis.</p>`},
  {title:'Circular consensus: trading length for accuracy',anim:'ccs',caption:'More passes of the same insert give a better consensus. Each extra pass costs read length.',html:`<p>A SMRTbell is a double-stranded insert closed by hairpin adapters, so the polymerase can go round and round. Each pass has ~10% random errors; because they rarely coincide, the consensus of ≥ 3–4 passes reaches Q20, and of ~10 passes Q30+. The CCS algorithm (and DeepConsensus) runs on the instrument and outputs HiFi reads in BAM format, including kinetics tags for methylation.</p>
  <p>Nanopore achieves something similar with <b>duplex</b> reads (both strands of one molecule read in succession) and accuracy has climbed mostly through better basecaller models — always record the Dorado version and model (e.g. <code>dna_r10.4.1_e8.2_400bps_sup@v5.0.0</code>).</p>`},
  {title:'Native base modifications',anim:'modbase',caption:'5-methylcytosine shifts the nanopore current, so methylation is read from the same molecules as the sequence.',html:`<p>Because there is no PCR, the original DNA chemistry is preserved. ONT basecallers output per-read modification probabilities in the BAM <code>MM/ML</code> tags; <b>modkit</b> aggregates them into per-site bedMethyl tables. PacBio's <b>pb-CpG-tools</b> does the same from HiFi kinetics.</p>
  <p>Because each read carries both sequence and methylation, you get <b>haplotype-resolved methylation</b>: allele-specific imprinting, X inactivation, and methylation on each copy of a repeat expansion (e.g. FMR1 in fragile X) — impossible with bisulfite short reads.</p>`},
  {title:'Variants, structural variants and phasing',html:`<ul><li><b>Alignment.</b> <code>minimap2 -ax map-ont</code> or <code>map-hifi</code> (or <code>pbmm2</code>). Use <code>lr:hq</code> preset for Q20+ ONT.</li>
  <li><b>Small variants.</b> Clair3 (ONT and HiFi), DeepVariant (HiFi and ONT R10 models), or PEPPER-Margin-DeepVariant. Accuracy is comparable to short reads for SNVs; indels in homopolymers remain harder on ONT.</li>
  <li><b>Structural variants.</b> Sniffles2, cuteSV, pbsv. Long reads find two to three times more SVs than short reads, especially insertions and those inside repeats. Multi-sample merging with Sniffles2's <code>.snf</code> files or Jasmine.</li>
  <li><b>Repeat expansions.</b> STRs like HTT (Huntington), C9orf72 and FMR1 are measured directly: TRGT (HiFi), STRique/Straglr (ONT).</li>
  <li><b>Phasing.</b> WhatsHap, HiPhase or LongPhase assign heterozygous variants to haplotypes using reads that cover several; <code>whatshap haplotag</code> labels each read HP:1 or HP:2 so you can split coverage, methylation or expression by allele. Phase blocks of hundreds of kb to Mb are routine.</li></ul>`},
  {title:'De novo assembly',html:`<p>Assemblers build a graph of read overlaps and walk it into contigs. A repeat breaks the walk unless a read spans it — so <b>read length, not depth, sets contiguity</b>. The lab below shows this directly.</p>
  <ul><li><b>hifiasm</b> is the standard for HiFi; with Hi-C or trio data it produces two haplotype-resolved assemblies. <b>Verkko</b> combines HiFi with ultra-long ONT for telomere-to-telomere genomes. <b>Flye</b> and <b>Shasta</b> assemble ONT alone; polishing with Medaka improves ONT consensus.</li>
  <li><b>Scaffolding</b> with Hi-C (YaHS, SALSA) orders contigs into chromosomes; check by eye in a contact map (Juicebox/PretextView).</li>
  <li><b>Assessment:</b> contig N50 and number of contigs (QUAST); gene completeness (<b>BUSCO</b>, e.g. &gt; 95% complete single-copy); base accuracy and completeness from k-mers (<b>Merqury</b> QV ≥ 50 is excellent); false duplications (BUSCO duplicates, k-mer spectra).</li>
  <li>Small genomes (bacteria, fungi such as <i>Candida</i>) close to single contigs per chromosome with one ONT flow cell plus short-read or HiFi polishing — see the Perfect bacterial genome tutorial.</li></ul>`},
  {title:'Long-read transcriptomics',html:`<p>One read = one full-length transcript. PacBio <b>Kinnex/Iso-Seq</b> (concatenated cDNA for throughput) and ONT cDNA or <b>direct RNA</b> sequencing reveal isoforms, fusion transcripts and poly-A tail lengths without assembly. Tools: IsoSeq + pigeon, FLAIR, bambu, IsoQuant for isoform discovery and quantification; SQANTI3 classifies isoforms against the annotation. Direct RNA additionally reads RNA modifications (m6A with Dorado models). Single-cell long-read protocols add cell barcodes for isoform-resolved single-cell data.</p>`}
 ],
 workflow:{title:'Long-read genome: variants, phasing, methylation and assembly',steps:[
  {phase:'wet',name:'HMW DNA extraction',tools:'Nanobind, Monarch HMW',in:'Cells / tissue / blood',out:'HMW DNA',what:'Gentle extraction to keep molecules tens to hundreds of kb long.',qc:'Femto Pulse / pulsed-field size; DIN; A260/230 ≥ 2.0.'},
  {phase:'wet',name:'Library prep',tools:'SMRTbell prep / ONT LSK114',in:'HMW DNA',out:'Library',what:'Shear (or not) and size-select; ligate hairpins (PacBio) or motor-protein adapters (ONT). No PCR, so modifications are preserved.'},
  {phase:'raw',name:'Sequence & basecall',tools:'Revio CCS / Dorado',in:'Library',out:'HiFi BAM / POD5 → BAM',what:'PacBio outputs HiFi reads on-instrument. ONT raw signal (POD5) is basecalled with Dorado, ideally the sup model, with modified-base calling.',cmd:'dorado basecaller sup,5mCG_5hmCG pod5/ > calls.bam\ndorado summary calls.bam > summary.tsv',qc:'Yield (Gb), read N50, median Q.'},
  {phase:'qc',name:'Read QC',tools:'NanoPlot, seqkit',in:'HiFi BAM / POD5 → BAM',out:'QC report',what:'Length and quality distributions; filter very short or low-quality reads if needed.',cmd:'NanoPlot --ubam calls.bam -t 8 -o nanoplot'},
  {phase:'pre',name:'Align',tools:'minimap2, pbmm2',in:'QC report',out:'Aligned BAM',what:'Align keeping MM/ML modification tags (samtools fastq -T MM,ML into minimap2 -y).',cmd:'samtools fastq -T MM,ML calls.bam \\\n | minimap2 -t 16 -ax lr:hq -y GRCh38.mmi - \\\n | samtools sort -@8 -o aln.bam - && samtools index aln.bam'},
  {phase:'core',name:'Small variants',tools:'Clair3, DeepVariant',in:'Aligned BAM',out:'SNV/indel VCF',what:'Neural-network callers trained for each chemistry.',cmd:'run_clair3.sh --bam_fn=aln.bam --ref_fn=GRCh38.fa \\\n  --model_path=r1041_e82_400bps_sup_v500 --platform=ont \\\n  --threads=16 --output=clair3'},
  {phase:'core',name:'Structural variants',tools:'Sniffles2, pbsv',in:'Aligned BAM',out:'SV VCF',what:'Deletions, insertions, inversions, duplications, translocations from split and spanning reads.',cmd:'sniffles --input aln.bam --reference GRCh38.fa \\\n  --tandem-repeats human_GRCh38.trf.bed --vcf sv.vcf.gz --snf sample.snf'},
  {phase:'core',name:'Phase & haplotag',tools:'WhatsHap, HiPhase',in:'SNV/indel VCF',out:'Phased VCF + tagged BAM',what:'Assign het variants to haplotypes and tag each read HP:1/HP:2.',cmd:'whatshap phase -o phased.vcf.gz --reference GRCh38.fa clair3/merge_output.vcf.gz aln.bam\nwhatshap haplotag -o tagged.bam --reference GRCh38.fa phased.vcf.gz aln.bam'},
  {phase:'down',name:'Methylation',tools:'modkit, pb-CpG-tools',in:'Phased VCF + tagged BAM',out:'bedMethyl per haplotype',what:'Aggregate per-read probabilities into per-CpG methylation, split by haplotype.',cmd:'modkit pileup tagged.bam meth --ref GRCh38.fa --cpg \\\n  --combine-strands --partition-tag HP -t 16'},
  {phase:'down',name:'De novo assembly',tools:'hifiasm, Verkko, Flye',in:'QC report',out:'Contigs (FASTA)',what:'Assemble haplotype-resolved contigs; scaffold with Hi-C if available.',cmd:'hifiasm -o asm -t 32 --h1 hic_R1.fq.gz --h2 hic_R2.fq.gz hifi.fq.gz\nawk \'/^S/{print ">"$2"\\n"$3}\' asm.hic.hap1.p_ctg.gfa > hap1.fa'},
  {phase:'out',name:'Assembly QC',tools:'QUAST, BUSCO, Merqury',in:'Contigs (FASTA)',out:'QC metrics',what:'Contiguity, gene completeness, k-mer QV and completeness, false duplication.',qc:'BUSCO complete > 95%; QV ≥ 40–50; N50 in Mb.'}]},
 codeIntro:'Commands for an ONT human genome; replace the preset and model for HiFi. <a href="https://github.com/epi2me-labs/wf-human-variation" target="_blank" rel="noopener">epi2me wf-human-variation</a> and <a href="https://nf-co.re/pacvar" target="_blank" rel="noopener">nf-core/pacvar</a> wrap them.',
 code:[
  {title:'Basecall with modifications and align',lang:'bash',code:'dorado download --model dna_r10.4.1_e8.2_400bps_sup@v5.0.0\ndorado basecaller sup,5mCG_5hmCG pod5/ --min-qscore 10 > calls.bam\n\n# keep modification tags through alignment\nsamtools fastq -T MM,ML calls.bam \\\n  | minimap2 -t 16 -ax lr:hq -y GRCh38.fa - \\\n  | samtools sort -@8 -o aln.bam -\nsamtools index aln.bam\ncramino aln.bam            # quick yield / N50 / identity summary'},
  {title:'SVs, repeat expansions and methylation',lang:'bash',code:'sniffles --input aln.bam --reference GRCh38.fa \\\n  --tandem-repeats GRCh38.trf.bed --vcf sv.vcf.gz\n\n# PacBio HiFi: genotype known pathogenic repeats\ntrgt genotype --genome GRCh38.fa --repeats pathogenic_repeats.bed \\\n  --reads hifi_aln.bam --output-prefix trgt_out\n\nmodkit pileup aln.bam meth.bed --ref GRCh38.fa --cpg --combine-strands -t 16\nmodkit summary aln.bam'},
  {title:'Assemble a fungal or bacterial genome from ONT',lang:'bash',code:'flye --nano-hq reads.fastq.gz --out-dir flye -t 16 --genome-size 12.5m\nmedaka_consensus -i reads.fastq.gz -d flye/assembly.fasta -o medaka -t 16 \\\n  -m r1041_e82_400bps_sup_v5.0.0\nquast medaka/consensus.fasta -o quast\nbusco -i medaka/consensus.fasta -l saccharomycetes_odb10 -m genome -o busco -c 16',out:'C:98.6%[S:98.2%,D:0.4%],F:0.3%,M:1.1%,n:2137'},
  {title:'Read-length N50 in Python',lang:'python',code:'import gzip\nfrom itertools import islice\n\ndef lengths(fq):\n    with gzip.open(fq, "rt") as f:\n        for i, line in enumerate(f):\n            if i % 4 == 1:\n                yield len(line.strip())\n\nL = sorted(lengths("reads.fastq.gz"), reverse=True)\nhalf, s = sum(L) / 2, 0\nfor l in L:\n    s += l\n    if s >= half:\n        print(f"reads={len(L):,}  yield={sum(L)/1e9:.2f} Gb  N50={l:,} bp")\n        break'}],
 sim:'asmLab', simTitle:'Lab: read length versus assembly', simIntro:'Start at 150 bp (short reads), then drag the read length up. Watch repeats turn green and contigs merge. Then increase the longest repeat and see what it takes to finish the chromosome.',
 sims:{asmLab}, anims:{zmw,ccs,modbase},
 pitfalls:[
  {t:'Sheared input DNA',d:'Read length can never exceed the molecules you load. Check sizes before library prep and handle DNA gently.'},
  {t:'Basecaller model mismatch',d:'Variant callers like Clair3 need the model that matches chemistry and basecaller version. Record both.'},
  {t:'Homopolymer indels (ONT)',d:'Expect residual indels in long A/T runs; be cautious with frameshifts called only by ONT.'},
  {t:'Dropping modification tags',d:'Converting BAM to FASTQ without <code>-T MM,ML</code> silently discards methylation.'},
  {t:'Collapsed or duplicated haplotypes',d:'Assemblies can merge two haplotypes or keep both as duplicates. Use purge_dups and check BUSCO duplication and k-mer spectra.'},
  {t:'Judging by N50 alone',d:'Mis-joins also raise N50. Validate with Hi-C maps, Merqury and synteny with a related genome.'}],
 quiz:[
  {q:'Why does PacBio HiFi reach Q30 from ~90%-accurate passes?',o:['The polymerase gets better over time','Random errors in independent passes rarely coincide, so the consensus corrects them','The chip filters bad reads','It uses PCR duplicates'],a:1,why:'Circular consensus of several passes votes out random errors.'},
  {q:'What mostly limits contiguity in a de novo assembly?',o:['Sequencing depth','Read length relative to the longest repeats','Base quality','The number of CPU cores'],a:1,why:'A repeat breaks the assembly unless reads span it with unique flanks.'},
  {q:'How can nanopore data report CpG methylation?',o:['After bisulfite conversion','Modified bases shift the current, and basecallers predict modification probabilities','By PCR','From MAPQ'],a:1,why:'Methylation is read from native DNA; probabilities sit in MM/ML tags.'},
  {q:'What does whatshap haplotag do?',o:['Calls SVs','Assigns each read to haplotype 1 or 2 using phased variants','Removes duplicates','Polishes assemblies'],a:1,why:'HP tags let you split coverage, methylation or expression by allele.'},
  {q:'Which metric measures base-level accuracy of an assembly without a reference?',o:['N50','Merqury k-mer QV','Number of contigs','GC content'],a:1,why:'Merqury compares assembly k-mers with read k-mers.'},
  {q:'A clinician asks for the size of an FMR1 CGG expansion. Best approach?',o:['Short-read WES','Long reads spanning the repeat (e.g. TRGT on HiFi)','RNA-seq','Array CGH'],a:1,why:'Only reads longer than the expansion measure it directly, including its methylation.'}],
 resources:[
  {t:'WCS NGS course: long-read analysis (Oxford Nanopore)',u:'https://github.com/WCSCourses/NGS_Bioinformatics_2025',d:'notebook practical'},
  {t:'Perfect bacterial genome tutorial',u:'https://github.com/rrwick/Perfect-bacterial-genome-tutorial',d:'hybrid assembly done right'},
  {t:'Galaxy: MRSA assembly with MinION',u:'https://training.galaxyproject.org/training-material/topics/assembly/tutorials/mrsa-nanopore/tutorial.html',d:'no installation needed'},
  {t:'Dorado',u:'https://github.com/nanoporetech/dorado',d:'ONT basecaller and models'},
  {t:'hifiasm',u:'https://github.com/chhylp123/hifiasm',d:'haplotype-resolved assembly'},
  {t:'Sniffles2',u:'https://github.com/fritzsedlazeck/Sniffles',d:'long-read SV caller'},
  {t:'modkit',u:'https://github.com/nanoporetech/modkit',d:'modified-base tables'},
  {t:'nf-core/pacvar',u:'https://nf-co.re/pacvar',d:'PacBio variant pipeline'}]
});
})();
