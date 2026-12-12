/* Module: ChIP-seq & ATAC-seq */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- hero: chromatin, ChIP vs ATAC ---- */
function chromatin(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let mode='ATAC', t=0;
  const bar=R.h(`<div class="filters" style="margin:0 0 6px"><button class="on" data-m="ATAC">ATAC-seq</button><button data-m="ChIP">ChIP-seq</button></div>`); el.prepend(bar);
  const nuc=[90,170,250,560,640,720]; const open=[330,480];
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${mode==='ATAC'?'Tn5 cuts where DNA is open':'An antibody pulls down one protein and its DNA'}</text>`;
    let p='M20,190'; for(let x=20;x<=780;x+=6){ const near=nuc.find(n=>Math.abs(x-n)<36); const y=near!==undefined?190+Math.sin((x-near)/36*Math.PI*2)*26:190+Math.sin(x/30)*4; p+=` L${x},${y}`; } g+=`<path d="${p}" fill="none" stroke="var(--C)" stroke-width="3"/>`;
    nuc.forEach(n=>g+=`<ellipse cx="${n}" cy="190" rx="32" ry="24" fill="var(--panel2)" stroke="var(--mute)" opacity=".9"/><text x="${n}" y="195" text-anchor="middle" font-size="11" fill="var(--mute)">histones</text>`);
    g+=`<rect x="${open[0]}" y="232" width="${open[1]-open[0]}" height="6" rx="3" fill="var(--A)" opacity=".5"/><text x="${(open[0]+open[1])/2}" y="256" text-anchor="middle" font-size="13" fill="var(--A)">nucleosome-free region (enhancer)</text>`;
    g+=`<rect x="392" y="172" width="34" height="28" rx="8" fill="var(--G)"/><text x="409" y="164" text-anchor="middle" font-size="12" fill="var(--ink)">TF</text>`;
    if(mode==='ATAC'){ const ph=(t/900)%3; [[350,0],[455,0.5],[520,1.1]].forEach(([x,d],i)=>{ const k=Math.max(0,Math.min(1,ph-d)); const y=70+k*105; g+=`<g transform="translate(${x},${y})"><rect x="-22" y="-14" width="44" height="28" rx="9" fill="var(--T)"/><text y="5" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">Tn5</text></g>`; if(k>=1) g+=`<path d="M${x},176 l-8,-12 m8,12 l8,-12" stroke="var(--T)" stroke-width="3"/>`; });
      g+=`<text x="20" y="300" font-size="13" fill="var(--mute)">Tn5 transposase, pre-loaded with sequencing adapters, cuts and tags accessible DNA in one step.</text><text x="20" y="322" font-size="13" fill="var(--mute)">Short fragments come from open regions; nucleosome-wrapped DNA is protected.</text>`; }
    else { const k=Math.min(1,((t/1200)%2)); g+=`<g transform="translate(409,${170-k*90})"><path d="M0,0 l-16,-26 M0,0 l16,-26 M0,0 v22" stroke="var(--T)" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
      g+=`<text x="20" y="300" font-size="13" fill="var(--mute)">Cross-link proteins to DNA, shear, immunoprecipitate with an antibody to the TF or histone mark, reverse cross-links.</text><text x="20" y="322" font-size="13" fill="var(--mute)">Reads pile up where the protein was bound. CUT&amp;RUN/CUT&amp;Tag do the same in situ with far less background.</text>`; }
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); t=0; draw();};
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- fragment shift ---- */
function fragshift(el){
  const svg=stage(el,'0 0 800 360',320); let shifted=false; const rnd=R.rng(8); const site=400, d=180;
  const frags=[]; for(let i=0;i<26;i++){ const c=site+R.gauss(rnd)*28; frags.push({s:c-d/2+R.gauss(rnd)*10,e:c+d/2+R.gauss(rnd)*10}); }
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${shifted?'Shift every read by d/2 toward its 3′ end → one sharp peak':'Only fragment ends are sequenced: + reads left of the site, − reads right'}</text>`;
    g+=`<line x1="${site}" y1="44" x2="${site}" y2="330" stroke="var(--G)" stroke-dasharray="4 4"/><text x="${site+6}" y="56" font-size="12" fill="var(--G)">binding site</text>`;
    frags.forEach((f,i)=>{ const y=70+(i%13)*9; const L=36; const fs=shifted?f.s+d/2-L/2:f.s, rs=shifted?f.e-d/2-L/2:f.e-L;
      g+=`<line x1="${f.s}" x2="${f.e}" y1="${y+3}" y2="${y+3}" stroke="var(--line)" stroke-width="1"/><rect x="${fs}" y="${y}" width="${L}" height="6" rx="3" fill="var(--C)" style="transition:x .8s"/><rect x="${rs}" y="${y+120}" width="${L}" height="6" rx="3" fill="var(--T)" style="transition:x .8s"/>`; });
    g+=`<text x="20" y="80" font-size="12.5" fill="var(--C)">+ strand reads</text><text x="20" y="200" font-size="12.5" fill="var(--T)">− strand reads</text>`;
    const bins=new Array(80).fill(0); frags.forEach(f=>{ const a=shifted?f.s+d/2:f.s+18, b=shifted?f.e-d/2:f.e-18; [a,b].forEach(x=>{ for(let k=-3;k<=3;k++){ const bi=Math.floor((x+k*6)/10); if(bi>=0&&bi<80) bins[bi]+=1-Math.abs(k)/4; } }); });
    const mx=Math.max(...bins); let p='M0,330'; bins.forEach((b,i)=>p+=` L${i*10+5},${330-b/mx*60}`); g+=`<path d="${p} L800,330 Z" fill="var(--A)" opacity=".35"/><path d="${p}" fill="none" stroke="var(--A)" stroke-width="2"/><text x="20" y="262" font-size="12.5" fill="var(--mute)">combined signal</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{shifted=!shifted;draw();},reset:()=>{shifted=false;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2800){acc=0;shifted=!shifted;draw();} });
}

/* ---- ATAC fragment length ---- */
function fraglen(el){
  const svg=stage(el,'0 0 800 320',280); let k=0;
  const f=x=>{ const g=(m,s,a)=>a*Math.exp(-((x-m)**2)/(2*s*s)); const nfr=g(60,22,1)*(1+0.18*Math.cos(2*Math.PI*x/10.5)); return nfr+g(195,28,0.42)+g(390,40,0.12)+g(590,55,0.035); };
  const draw=()=>{ const W=800,H=320,ml=60; let mx=0; for(let x=20;x<=800;x+=2) mx=Math.max(mx,f(x)); let p=`M${ml},${H-40}`; const N=Math.floor(k);
    for(let x=20;x<=Math.min(800,20+N);x+=2) p+=` L${ml+(x-20)/780*(W-ml-20)},${H-40-f(x)/mx*230}`;
    let g=`<text x="${ml}" y="24" font-size="17" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">ATAC-seq fragment lengths reveal nucleosomes</text><line x1="${ml}" y1="${H-40}" x2="${W-20}" y2="${H-40}" stroke="var(--line)"/>`;
    [100,200,400,600,800].forEach(v=>g+=`<text x="${ml+(v-20)/780*(W-ml-20)}" y="${H-20}" text-anchor="middle" font-size="12" fill="var(--mute)">${v} bp</text>`);
    g+=`<path d="${p}" fill="none" stroke="var(--C)" stroke-width="2.5"/>`;
    if(N>200) [[60,'nucleosome-free'],[195,'mono-'],[390,'di-'],[590,'tri-nucleosome']].forEach(([x,l])=>g+=`<text x="${ml+(x-20)/780*(W-ml-20)}" y="${H-40-f(x)/mx*230-12}" text-anchor="middle" font-size="12.5" fill="var(--ink)">${l}</text>`);
    g+=`<text x="${W-20}" y="44" text-anchor="end" font-size="12.5" fill="var(--mute)">small ripples every ~10.5 bp = one turn of the DNA helix</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{k=780;draw();},reset:()=>{k=0;draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; if(k<800){k+=dt*0.35;draw();} });
}

/* ---- Poisson helpers ---- */
const lnfact=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
const poisUpper=(k,lam)=>{ if(k<=0) return 1; let s=0; for(let i=0;i<k;i++) s+=Math.exp(-lam+i*Math.log(lam)-lnfact(i)); return Math.max(1e-300,1-s); };

/* ---- lab: peak calling ---- */
function peakLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Sequencing depth (reads in window) <output></output></span><input type="range" id="pd" min="300" max="4000" step="100" value="1200"></label>
   <label><span>Signal-to-noise (enrichment) <output></output></span><input type="range" id="pe" min="1" max="12" step="0.5" value="5"></label>
   <label><span>Bin size <output></output></span><input type="range" id="pw" min="50" max="400" step="50" value="200"></label>
   <label><span>q-value cut-off (−log10) <output></output></span><input type="range" id="pq" min="1" max="10" step="0.5" value="2"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="pc" checked style="min-height:0;width:18px;height:18px"> Use input control for local background</label>
   <button id="pr">New random reads</button></div>
   <div><div class="fig" style="min-height:320px"><svg id="pp"></svg></div><div class="stats" id="ps"></div><div class="verdict" id="pv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='pw'?' bp':i.id==='pe'?'×':''); i.addEventListener('input',f); f();});
  let seed=12; const GL=20000; const peaks=[{c:3000,s:1},{c:7200,s:0.6},{c:11000,s:0.3},{c:16000,s:0.8}]; const bias={a:12500,b:14500,f:3};
  const paint=()=>{ const D=+R.$('#pd',el).value, enr=+R.$('#pe',el).value, W=+R.$('#pw',el).value, qc=+R.$('#pq',el).value, useC=R.$('#pc',el).checked; const rnd=R.rng(seed);
    const dens=x=>{ let v=1; peaks.forEach(p=>v+=enr*p.s*8*Math.exp(-((x-p.c)**2)/(2*150*150))); if(x>bias.a&&x<bias.b) v*=bias.f; return v; };
    const cdens=x=>(x>bias.a&&x<bias.b)?bias.f:1;
    const sampleReads=(fn,n)=>{ const xs=[]; let mx=0; for(let x=0;x<GL;x+=50) mx=Math.max(mx,fn(x)); while(xs.length<n){ const x=rnd()*GL; if(rnd()*mx<fn(x)) xs.push(x); } return xs; };
    const reads=sampleReads(dens,D), ctrl=sampleReads(cdens,D);
    const nb=Math.ceil(GL/W); const cnt=new Array(nb).fill(0), cc=new Array(nb).fill(0); reads.forEach(x=>cnt[Math.floor(x/W)]++); ctrl.forEach(x=>cc[Math.floor(x/W)]++);
    const lbg=D*W/GL; const lam=cnt.map((_,i)=>{ if(!useC) return lbg; const win=k=>{ const h=Math.floor(k/W/2); let s=0,n=0; for(let j=i-h;j<=i+h;j++){ if(j>=0&&j<nb){s+=cc[j];n++;} } return s/Math.max(1,n); }; return Math.max(lbg,win(1000),win(5000)); });
    const p=cnt.map((c,i)=>poisUpper(c,lam[i])); const q=R.bh(p); const call=q.map(v=>-Math.log10(v)>=qc);
    const regs=[]; call.forEach((c,i)=>{ if(c){ if(regs.length&&regs[regs.length-1].b===i-1) regs[regs.length-1].b=i; else regs.push({a:i,b:i}); } });
    const hit=r=>peaks.some(pk=>pk.c>=r.a*W-200&&pk.c<=(r.b+1)*W+200); const TP=peaks.filter(pk=>regs.some(r=>pk.c>=r.a*W-200&&pk.c<=(r.b+1)*W+200)).length, FP=regs.filter(r=>!hit(r)).length;
    const inPk=reads.filter(x=>regs.some(r=>x>=r.a*W&&x<(r.b+1)*W)).length;
    const svg=R.$('#pp',el), SW=svg.parentNode.clientWidth||520, H=320, X=x=>10+x/GL*(SW-20); const mxc=Math.max(...cnt,...cc,1);
    let g=`<text x="10" y="14" font-size="12.5" fill="var(--mute)">ChIP reads per bin</text>`;
    cnt.forEach((c,i)=>g+=`<rect x="${X(i*W)}" y="${130-c/mxc*105}" width="${Math.max(1,X(W)-X(0)-0.5)}" height="${c/mxc*105}" fill="var(--C)" opacity=".8"/>`);
    g+=`<text x="10" y="158" font-size="12.5" fill="var(--mute)">Input control${useC?'':' (ignored)'}</text>`;
    cc.forEach((c,i)=>g+=`<rect x="${X(i*W)}" y="${236-c/mxc*70}" width="${Math.max(1,X(W)-X(0)-0.5)}" height="${c/mxc*70}" fill="var(--mute)" opacity="${useC?.6:.25}"/>`);
    g+=`<rect x="${X(bias.a)}" y="166" width="${X(bias.b)-X(bias.a)}" height="70" fill="var(--G)" opacity=".08"/><text x="${(X(bias.a)+X(bias.b))/2}" y="178" text-anchor="middle" font-size="11.5" fill="var(--G)">amplified / sticky region</text>`;
    g+=`<text x="10" y="262" font-size="12.5" fill="var(--mute)">True binding sites</text>`; peaks.forEach(pk=>g+=`<rect x="${X(pk.c-150)}" y="268" width="${X(300)-X(0)}" height="10" rx="3" fill="var(--A)" opacity="${0.35+pk.s*0.6}"/>`);
    g+=`<text x="10" y="298" font-size="12.5" fill="var(--mute)">Called peaks</text>`; regs.forEach(r=>g+=`<rect x="${X(r.a*W)}" y="304" width="${Math.max(3,X((r.b+1)*W)-X(r.a*W))}" height="10" rx="3" fill="${hit(r)?'var(--A)':'var(--T)'}"/>`);
    svg.setAttribute('viewBox',`0 0 ${SW} ${H}`); svg.innerHTML=g;
    R.$('#ps',el).innerHTML=`<div class="stat"><b>${TP} / 4</b><span>true sites found</span></div><div class="stat"><b>${FP}</b><span>false peaks</span></div><div class="stat"><b>${(inPk/D*100).toFixed(0)}%</b><span>FRiP (reads in peaks)</span></div><div class="stat"><b>${regs.length}</b><span>peaks called</span></div>`;
    let v=''; if(!useC&&FP) v+='<b>No control:</b> the amplified region looks like a broad peak. MACS uses the input to estimate a <i>local</i> λ (1 kb, 5 kb, 10 kb windows), which absorbs such biases. ';
    if(TP<3&&enr<4) v+='Weak enrichment: the faint sites need more depth or a better antibody. ';
    if(W>=350) v+='Large bins blur nearby sites together and dilute narrow peaks. ';
    if(!v) v='Clean result. For a real TF ChIP, FRiP ≥ 1–5% is acceptable (ENCODE), and ATAC-seq usually reaches ≥ 20%.';
    R.$('#pv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#pr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#pp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'chipatac', title:'ChIP-seq & ATAC-seq', short:'ChIP-seq & ATAC-seq', track:'Epigenomics & chromatin', color:'var(--G)', level:'Intermediate', time:'≈ 4 hours', hero:'chromatin',
 tagline:'Map where proteins bind and where chromatin is open: fragment models, peak calling against a control, replicate reproducibility and the motifs behind the peaks.',
 overview:`<p>Gene regulation happens on chromatin. <b>ChIP-seq</b> (and its in-situ successors CUT&amp;RUN and CUT&amp;Tag) maps where a transcription factor binds or where a histone mark sits. <b>ATAC-seq</b> maps accessible DNA — promoters, enhancers and insulators — without needing an antibody, from as few as 500–50,000 cells.</p>
 <p>Both produce reads that pile up in <b>peaks</b>. The analysis shares one backbone: align → filter → call peaks → check reproducibility → annotate → find motifs → compare conditions. The HBC ChIP-seq lessons (MACS2, ChIPQC, IDR, DiffBind) follow exactly this arc.</p>`,
 objectives:['Choose between ChIP-seq, CUT&RUN/CUT&Tag and ATAC-seq','Explain the fragment-shift model and strand cross-correlation','Apply ATAC-specific steps: Tn5 offset, mitochondrial reads, fragment-size QC','Call narrow and broad peaks with MACS3 and an input control','Assess quality with FRiP, NSC/RSC, TSS enrichment and IDR','Annotate peaks, find motifs and test differential binding'],
 concepts:[
  {title:'Assays compared',html:`<div class="tbl"><table class="stack ref"><thead><tr><th></th><th>ChIP-seq</th><th>CUT&amp;RUN / CUT&amp;Tag</th><th>ATAC-seq</th></tr></thead><tbody>
  <tr><td>Measures</td><td>Protein–DNA binding, histone marks</td><td>Same, in situ</td><td>Chromatin accessibility</td></tr>
  <tr><td>Input</td><td>1–10 M cells</td><td>1k–500k cells</td><td>500–50k nuclei</td></tr>
  <tr><td>Needs</td><td>ChIP-grade antibody, input control</td><td>Antibody + pA-MNase / pA-Tn5</td><td>Tn5 only</td></tr>
  <tr><td>Background</td><td>High; control essential</td><td>Very low; IgG or none</td><td>Low; mito reads</td></tr>
  <tr><td>Reads needed</td><td>20–40 M (TF), 40–60 M (broad marks)</td><td>3–10 M</td><td>25–50 M pairs</td></tr>
  <tr><td>Peak shape</td><td>Narrow (TF) or broad (H3K27me3, H3K36me3)</td><td>Narrow / broad</td><td>Narrow</td></tr></tbody></table></div>
  <p>Histone marks to know: <b>H3K4me3</b> active promoters; <b>H3K27ac</b> active enhancers and promoters; <b>H3K4me1</b> enhancers (primed or active); <b>H3K27me3</b> Polycomb repression (broad); <b>H3K9me3</b> heterochromatin; <b>H3K36me3</b> transcribed gene bodies.</p>`},
  {title:'Fragment shift and cross-correlation',anim:'fragshift',caption:'Single-end ChIP reads mark only one end of each fragment, so the forward and reverse pile-ups sit on either side of the true site. MACS estimates the fragment length d and shifts reads by d/2.',html:`<p>MACS builds its <b>model</b> from high-confidence enriched regions: the distance between the forward and reverse read peaks estimates the fragment length <i>d</i>. For paired-end data the whole fragment is known (<code>-f BAMPE</code>), so no model is needed.</p>
  <p><b>Strand cross-correlation</b> (phantompeakqualtools) shifts the + strand coverage against the − strand: a good ChIP shows a strong correlation peak at the fragment length, compared with a "phantom" peak at the read length that comes from mappability. NSC &gt; 1.05 and RSC &gt; 0.8 are ENCODE's guidelines.</p>`},
  {title:'ATAC-seq specifics',anim:'fraglen',caption:'A good ATAC library has a strong nucleosome-free peak below 100 bp and a ladder of mono-, di- and tri-nucleosome fragments.',html:`<ul><li><b>Tn5 offset.</b> Tn5 inserts adapters 9 bp apart on the two strands; shift + strand reads by +4 and − strand by −5 so the cut site is centred (<code>alignmentSieve --ATACshift</code>). It matters for footprinting, little for peak calling.</li>
  <li><b>Mitochondrial reads.</b> mtDNA is nucleosome-free and highly accessible; 20–50% of reads can be chrM. Remove them, and use Omni-ATAC or nuclei isolation to reduce them in the lab.</li>
  <li><b>TSS enrichment.</b> Signal at transcription start sites relative to flanks. ENCODE: ≥ 7 acceptable, ≥ 10 good (GRCh38 RefSeq).</li>
  <li><b>Peak calling.</b> MACS3 with <code>-f BAMPE</code> (whole fragments) or on cut sites with <code>--shift -75 --extsize 150 --nomodel</code>; Genrich and HMMRATAC are ATAC-aware alternatives. Usually no input control.</li></ul>`},
  {title:'Peak calling',html:`<p><b>MACS3</b> slides a window across the genome and tests whether the count in each window exceeds a Poisson background. The key idea is a <b>local λ</b>: the maximum of the genome-wide background and the control's density in 1 kb, 5 kb and 10 kb windows. It absorbs copy-number gains, open-chromatin bias and "sticky" regions that would otherwise look like peaks. p-values are converted to q-values (BH FDR).</p>
  <ul><li><b>Narrow peaks</b> for TFs and H3K4me3/H3K27ac; <b>broad</b> mode (<code>--broad</code>) or SICER2/epic2 for H3K27me3, H3K36me3, H3K9me3.</li>
  <li><b>Blacklists.</b> Remove ENCODE blacklist regions (satellite repeats, rDNA) that show artefactual signal in every experiment.</li>
  <li><b>Replicates.</b> <b>IDR</b> (Irreproducible Discovery Rate) ranks peaks in each replicate and keeps those consistently ranked in both — the ENCODE standard for TFs. For histone marks, overlap of replicates or a consensus with DiffBind is common.</li></ul>`},
  {title:'Quality metrics',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Metric</th><th>What it measures</th><th>Guideline</th></tr></thead><tbody>
  <tr><td>FRiP</td><td>Fraction of reads in peaks</td><td>TF ChIP ≥ 1–5%; ATAC ≥ 20%</td></tr>
  <tr><td>NSC / RSC</td><td>Strand cross-correlation strength</td><td>NSC &gt; 1.05, RSC &gt; 0.8</td></tr>
  <tr><td>NRF, PBC1, PBC2</td><td>Library complexity (non-redundant reads)</td><td>NRF &gt; 0.9, PBC1 &gt; 0.9, PBC2 &gt; 3</td></tr>
  <tr><td>TSS enrichment</td><td>Signal at promoters vs flanks (ATAC)</td><td>≥ 7 acceptable, ≥ 10 good</td></tr>
  <tr><td>Fingerprint (deepTools)</td><td>How unevenly reads are distributed</td><td>Good ChIP bends sharply away from the input curve</td></tr>
  <tr><td>Peaks passing IDR</td><td>Reproducibility between replicates</td><td>TF: ≥ 10–20k for a good factor</td></tr></tbody></table></div>`},
  {title:'From peaks to regulation',html:`<ul><li><b>Annotation.</b> ChIPseeker or HOMER <code>annotatePeaks.pl</code> assigns each peak to the nearest gene and genomic feature (promoter, intron, distal). Remember enhancers can act over hundreds of kilobases; nearest-gene is a heuristic.</li>
  <li><b>Motifs.</b> HOMER <code>findMotifsGenome.pl</code> or MEME-ChIP find enriched known and de novo motifs centred on summits. A TF ChIP should recover its own motif in the top results — a strong check of antibody specificity.</li>
  <li><b>Differential binding.</b> Build a consensus peak set, count reads per sample (DiffBind, csaw), and test with DESeq2/edgeR — the RNA-seq statistics apply directly.</li>
  <li><b>Footprinting.</b> In deep ATAC data, TF-bound sites are protected from Tn5, leaving a footprint; TOBIAS estimates binding of many TFs at once.</li>
  <li><b>Integration.</b> Combine with RNA-seq (do genes near gained peaks go up?), Hi-C (which promoter does the enhancer contact?) and single-cell multiome data.</li></ul>`}
 ],
 workflow:{title:'ChIP-seq / ATAC-seq from reads to motifs',steps:[
  {phase:'wet',name:'IP or tagmentation',tools:'antibody / Tn5',in:'Cells / nuclei',out:'Enriched DNA',what:'ChIP: cross-link, shear, immunoprecipitate, reverse cross-links; keep an input sample. ATAC: tagment nuclei with Tn5 directly.',qc:'qPCR at a known positive and negative locus before sequencing.'},
  {phase:'raw',name:'Sequence',tools:'Illumina PE',in:'Enriched DNA',out:'FASTQ',what:'Paired-end gives true fragment lengths; essential for ATAC.'},
  {phase:'pre',name:'Trim & align',tools:'fastp, Bowtie2',in:'FASTQ',out:'BAM',what:'Bowtie2 end-to-end or local; for ATAC trim Nextera adapters first. Limit fragment size with -X 2000.',cmd:'bowtie2 --very-sensitive -X 2000 -p 16 -x GRCh38 \\\n  -1 S1_R1.trim.fq.gz -2 S1_R2.trim.fq.gz \\\n  | samtools sort -@8 -o S1.bam -',qc:'> 80% aligned.'},
  {phase:'pre',name:'Filter reads',tools:'samtools, Picard',in:'BAM',out:'Filtered BAM',what:'Keep properly paired, MAPQ ≥ 30, remove duplicates, chrM (ATAC) and blacklist regions.',cmd:'samtools view -@8 -b -q 30 -f 2 -F 1804 S1.md.bam \\\n  $(cut -f1 GRCh38.fa.fai | grep -v -E "chrM|_") \\\n  | bedtools intersect -v -abam - -b blacklist.bed > S1.filt.bam',qc:'ATAC: chrM fraction before filtering; NRF/PBC.'},
  {phase:'qc',name:'Enrichment QC',tools:'deepTools, phantompeakqualtools, ATACseqQC',in:'Filtered BAM',out:'QC metrics',what:'Fingerprint plots, strand cross-correlation (ChIP), fragment-size distribution and TSS enrichment (ATAC).',cmd:'plotFingerprint -b chip.bam input.bam -o fingerprint.pdf\nTSSEnrichment / tssEnrichment.py (ATAC)'},
  {phase:'core',name:'Call peaks',tools:'MACS3',in:'Filtered BAM',out:'narrowPeak',what:'Test windows against local Poisson background from the control.',cmd:'macs3 callpeak -t chip.filt.bam -c input.filt.bam \\\n  -f BAMPE -g hs -n TF_rep1 -q 0.01 --outdir peaks/',qc:'Peak count, FRiP.'},
  {phase:'core',name:'Reproducibility',tools:'IDR',in:'narrowPeak',out:'Reproducible peaks',what:'Compare replicate peak ranks; keep peaks with IDR < 0.05.',cmd:'idr --samples rep1_peaks.narrowPeak rep2_peaks.narrowPeak \\\n  --input-file-type narrowPeak --rank p.value \\\n  --idr-threshold 0.05 --output-file idr_peaks.txt --plot'},
  {phase:'down',name:'Signal tracks',tools:'deepTools bamCoverage',in:'Filtered BAM',out:'bigWig',what:'Normalised coverage (CPM or RPGC) for genome browsers and heatmaps.',cmd:'bamCoverage -b S1.filt.bam -o S1.bw --normalizeUsing CPM \\\n  --binSize 10 -p 8\ncomputeMatrix reference-point -S *.bw -R genes.bed -a 3000 -b 3000 -o m.gz\nplotHeatmap -m m.gz -o tss_heatmap.pdf'},
  {phase:'down',name:'Annotate peaks',tools:'ChIPseeker, HOMER',in:'Reproducible peaks',out:'Annotated peaks',what:'Distance to TSS, genomic feature, nearest gene.'},
  {phase:'down',name:'Motif discovery',tools:'HOMER, MEME-ChIP',in:'Reproducible peaks',out:'Motifs',what:'Known and de novo motifs around peak summits (±100 bp).',cmd:'findMotifsGenome.pl summits.bed hg38 motifs/ -size 200 -p 8'},
  {phase:'out',name:'Differential binding',tools:'DiffBind, csaw',in:'Annotated peaks',out:'Differential peaks',what:'Count reads in consensus peaks per sample and test conditions with DESeq2/edgeR.'}]},
 codeIntro:'A paired-end ATAC-seq path; ChIP differs mainly by adding <code>-c input.bam</code> to MACS and skipping the chrM step. <a href="https://nf-co.re/atacseq" target="_blank" rel="noopener">nf-core/atacseq</a> and <a href="https://nf-co.re/chipseq" target="_blank" rel="noopener">nf-core/chipseq</a> automate all of it.',
 code:[
  {title:'ATAC: align, filter, shift',lang:'bash',code:'bowtie2 --very-sensitive -X 2000 -p 16 -x GRCh38 -1 R1.fq.gz -2 R2.fq.gz \\\n  | samtools sort -@8 -o raw.bam - && samtools index raw.bam\n\nsamtools idxstats raw.bam | awk \'$1=="chrM"{m=$3} {t+=$3} END{print "chrM %:", 100*m/t}\'\n\nsamtools markdup -r <(samtools collate -O -u raw.bam | samtools fixmate -m -u - - | samtools sort -u -) dedup.bam\nsamtools view -b -q 30 -f 2 dedup.bam chr{1..22} chrX chrY > filt.bam && samtools index filt.bam\nalignmentSieve -b filt.bam --ATACshift -o shifted.bam -p 8'},
  {title:'Fragment sizes and peaks',lang:'bash',code:'samtools view -f 66 filt.bam | awk \'{print ($9<0?-$9:$9)}\' \\\n  | sort -n | uniq -c > fraglen.txt\n\nmacs3 callpeak -t filt.bam -f BAMPE -g hs -n S1 -q 0.01 \\\n  --keep-dup all --outdir peaks\n\n# FRiP\ntotal=$(samtools view -c filt.bam)\ninpk=$(bedtools intersect -u -a filt.bam -b peaks/S1_peaks.narrowPeak | samtools view -c -)\necho "FRiP: $(echo "$inpk/$total" | bc -l)"'},
  {title:'Annotate peaks and test differential binding in R',lang:'r',code:'library(ChIPseeker); library(TxDb.Hsapiens.UCSC.hg38.knownGene)\npk <- readPeakFile("peaks/S1_peaks.narrowPeak")\nanno <- annotatePeak(pk, tssRegion = c(-3000, 3000),\n                     TxDb = TxDb.Hsapiens.UCSC.hg38.knownGene, annoDb = "org.Hs.eg.db")\nplotAnnoPie(anno)\n\nlibrary(DiffBind)\nsamples <- read.csv("diffbind_samples.csv")   # SampleID, Condition, Replicate, bamReads, Peaks\ndb <- dba(sampleSheet = samples)\ndb <- dba.count(db, summits = 250)\ndb <- dba.normalize(db)\ndb <- dba.contrast(db, design = "~ Condition")\ndb <- dba.analyze(db)\ndba.report(db, th = 0.05)'}],
 sim:'peakLab', simTitle:'Lab: call peaks with and without a control', simIntro:'A 20 kb stretch with four true binding sites of different strength and one amplified region that attracts reads in every library. Tune depth, enrichment, bin size and the q-value; then switch the input control off and see what the amplified region does.',
 sims:{peakLab}, anims:{chromatin,fragshift,fraglen},
 pitfalls:[
  {t:'Antibody quality',d:'Most ChIP failures are antibody failures. Validate (knockout, peptide competition) and check that your top motif is the expected one.'},
  {t:'No or poor input control',d:'Without input, copy-number and open-chromatin bias become "peaks". Sequence the input at least as deep as the ChIP.'},
  {t:'Broad marks called as narrow',d:'H3K27me3 called in narrow mode fragments into thousands of tiny peaks. Use broad mode or domain callers.'},
  {t:'Mitochondrial reads in ATAC',d:'A 40% chrM library has lost almost half its depth; filter, and improve nuclei preparation next time.'},
  {t:'Comparing peak counts between conditions',d:'Peak calls depend on depth and thresholds. Test read counts in a consensus set (DiffBind) instead of overlapping peak lists.'},
  {t:'Ignoring the blacklist',d:'Artefactual high-signal regions dominate heatmaps and motif searches unless removed.'}],
 practice:{intro:'Peak calling turns a continuous coverage signal into a binary list, and almost every ChIP-seq and ATAC-seq controversy is about where that line was drawn and what it was drawn against.',dos:['<b>Always sequence an input or IgG control for ChIP</b>, and use it in peak calling — chromatin accessibility and copy number create coverage structure that looks like peaks.','<b>Use the ENCODE blacklist</b> for your genome build; a handful of regions produce enormous artefactual signal in every experiment.','<b>Report FRiP, NSC/RSC or the strand cross-correlation, and library complexity</b> — these distinguish a working ChIP from a failed one far better than peak count.','<b>Use IDR or a reproducibility-based criterion across replicates</b> rather than taking the union or intersection of peak lists.','<b>Match the peak caller to the mark</b>: narrow mode for transcription factors and ATAC, broad mode for H3K27me3, H3K9me3, H3K36me3.','<b>Shift ATAC reads for the Tn5 insertion</b> (+4/−5) if you are doing footprinting or base-resolution work.','<b>Normalise differential accessibility/binding on a defined consensus peak set</b> with a count-based model (DiffBind, csaw, DESeq2), not by comparing peak calls.','<b>Check mitochondrial read fraction in ATAC</b> and use Omni-ATAC or a mitochondrial-depletion step if it is high.','<b>Confirm a key peak by an orthogonal method</b> (ChIP-qPCR, CUT&RUN, reporter assay) before building a story on it.'],donts:['<b>Don\'t call peaks without a control and then compare peak numbers between samples</b> — differences in efficiency, depth and chromatin state masquerade as biology.','<b>Don\'t equate \'peak present in A, absent in B\' with differential binding.</b> It is a threshold artefact; test the quantitative difference.','<b>Don\'t compare peak counts across antibodies, lots or protocols.</b> Antibody quality dominates.','<b>Don\'t use broad marks with narrow peak settings</b> — you fragment a domain into dozens of peaks and then count them.','<b>Don\'t assume a motif under a peak means direct binding</b>; indirect tethering and hyper-ChIPable regions are common.','<b>Don\'t ignore the fragment-size distribution in ATAC</b> — loss of the nucleosomal ladder means the transposition failed.','<b>Don\'t deduplicate before you have checked complexity</b>; a library with very high duplication has little information regardless of peak count.','<b>Don\'t annotate peaks to the nearest gene and call that the target.</b> Enhancers skip genes; use Hi-C, ABC-model or eQTL evidence.'],recovery:[{s:'Very few peaks and low FRiP',c:'Failed ChIP — bad antibody lot, insufficient crosslinking, or too little material.',f:'Check the antibody validation, run a positive-control locus by qPCR, and do not rescue by lowering the peak threshold.'},{s:'Tens of thousands of peaks, many in gene bodies and promoters generally',c:'Over-sonication, over-amplification, or open-chromatin bias without a proper control.',f:'Re-call with the input control; check the signal profile at blacklist regions and at housekeeping promoters.'},{s:'ATAC fragment distribution has no nucleosomal periodicity',c:'Over-transposition (too much Tn5 per nucleus) or degraded nuclei.',f:'Titrate Tn5 and nuclei number; the ladder is the primary wet-lab QC for ATAC.'},{s:'High mitochondrial read fraction in ATAC',c:'Mitochondria are accessible and abundant.',f:'Use Omni-ATAC with a wash step, or CRISPR/enzymatic mtDNA depletion; filter chrM reads and report the fraction.'},{s:'Differential peaks all point one direction',c:'A global difference in signal-to-noise between conditions, not biology.',f:'Use a normalisation robust to efficiency differences (background-based, e.g. csaw\'s TMM on background bins) and check with a spike-in if available.'},{s:'Peaks appear in both the IP and the input at the same positions',c:'Artefact regions, copy-number amplification, or hyper-ChIPable loci.',f:'Blacklist them and normalise to copy number for cancer samples.'}],rules:'<b>A peak list is a thresholded summary, not a measurement.</b> For any comparison, go back to the counts in a consensus region set.'},
 quiz:[
  {q:'Why does MACS shift single-end ChIP reads?',o:['To remove duplicates','Reads mark fragment ends, so + and − reads sit on opposite sides of the binding site','To correct GC bias','To match the input'],a:1,why:'Shifting each read by d/2 toward its 3′ end centres the signal on the site.'},
  {q:'An ATAC library has a strong peak at ~200 bp but almost nothing below 100 bp. What does that suggest?',o:['Excellent quality','Over-tagmentation','Poor accessibility signal — few nucleosome-free fragments (e.g. dead cells or wrong Tn5 ratio)','Too much PCR'],a:2,why:'A healthy ATAC library is dominated by the nucleosome-free peak.'},
  {q:'What does MACS use the input control for?',o:['Fragment length','A local λ background that absorbs regional biases','Duplicate removal','Motif discovery'],a:1,why:'Local λ is the maximum of genome-wide and control-derived background in several window sizes.'},
  {q:'Which metric captures replicate reproducibility of TF peaks?',o:['FRiP','TSS enrichment','IDR','NSC'],a:2,why:'IDR compares peak ranks across replicates.'},
  {q:'Which histone mark calls for broad peak calling?',o:['H3K4me3','H3K27ac','H3K27me3','CTCF'],a:2,why:'Polycomb H3K27me3 forms large domains; CTCF is a TF, not a histone mark.'},
  {q:'A CTCF ChIP\'s top de novo motif is the AP-1 motif. What should you suspect?',o:['A great new discovery','Antibody specificity or open-chromatin bias','Too much sequencing','A wrong genome'],a:1,why:'A good TF ChIP recovers its own motif; otherwise suspect the antibody or accessibility bias.'}],
 resources:[
  {t:'HBC ChIP-seq lessons (MACS2, ChIPQC, IDR, DiffBind)',u:'https://github.com/hbctraining/In-depth-NGS-Data-Analysis-Course/tree/master/sessionV',d:'the full path from QC to differential peaks'},
  {t:'ENCODE ChIP-seq and ATAC-seq standards',u:'https://www.encodeproject.org/data-standards/',d:'the QC thresholds used above'},
  {t:'MACS3',u:'https://macs3-project.github.io/MACS/',d:'documentation and parameters'},
  {t:'nf-core/atacseq',u:'https://nf-co.re/atacseq',d:'production ATAC pipeline'},
  {t:'nf-core/chipseq',u:'https://nf-co.re/chipseq',d:'production ChIP pipeline'},
  {t:'Harvard ATAC-seq guidelines',u:'https://informatics.fas.harvard.edu/atac-seq-guidelines.html',d:'practical ATAC advice'},
  {t:'HOMER',u:'http://homer.ucsd.edu/homer/',d:'motif discovery and annotation'}]
});
})();
