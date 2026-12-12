/* Module: Single-cell RNA-seq */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const PAL=['var(--C)','var(--T)','var(--A)','var(--G)','#8e6bd8','#1aa7a0','#d6609a','#7a8b2c','#5c6bc0','#b5651d'];

/* ---- droplet encapsulation ---- */
function droplet(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(21); let items=[], drops=[], t=0, acc=0;
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">Cells and barcoded beads meet in oil droplets</text>`;
    g+=`<path d="M20,110 H330 M20,170 H330 M330,110 L380,130 M330,170 L380,150" stroke="var(--line)" stroke-width="2" fill="none"/><path d="M380,130 H780 M380,150 H780" stroke="var(--line)" stroke-width="0"/>`;
    g+=`<rect x="380" y="90" width="400" height="100" rx="10" fill="color-mix(in srgb,var(--G) 10%,var(--bg))" stroke="var(--line)"/><text x="580" y="210" text-anchor="middle" font-size="12.5" fill="var(--mute)">oil → each droplet (GEM) is a tiny reaction tube</text>`;
    g+=`<text x="24" y="100" font-size="12.5" fill="var(--mute)">beads (gel, one barcode each)</text><text x="24" y="192" font-size="12.5" fill="var(--mute)">cells (dilute → most droplets empty)</text>`;
    items.forEach(it=>{ g+= it.k==='bead'?`<circle cx="${it.x}" cy="${it.y}" r="8" fill="var(--C)"/>`:`<circle cx="${it.x}" cy="${it.y}" r="10" fill="var(--A)" opacity=".85"/><circle cx="${it.x}" cy="${it.y}" r="4" fill="var(--bg)" opacity=".7"/>`; });
    drops.forEach(d=>{ g+=`<circle cx="${d.x}" cy="140" r="22" fill="var(--bg)" stroke="var(--G)" stroke-width="2"/>`; if(d.b) g+=`<circle cx="${d.x-6}" cy="140" r="7" fill="var(--C)"/>`; if(d.c) g+=`<circle cx="${d.x+7}" cy="140" r="9" fill="var(--A)" opacity=".85"/>`; if(d.c===2) g+=`<circle cx="${d.x+7}" cy="128" r="7" fill="var(--T)" opacity=".85"/>`; });
    g+=`<g transform="translate(40,250)"><text font-size="13" fill="var(--ink)" font-weight="600">Each bead's oligo:</text>
      <rect x="0" y="12" width="90" height="24" rx="5" fill="var(--panel2)"/><text x="45" y="29" text-anchor="middle" font-size="12" fill="var(--ink)">Read 1 primer</text>
      <rect x="94" y="12" width="120" height="24" rx="5" fill="var(--C)"/><text x="154" y="29" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">cell barcode 16 nt</text>
      <rect x="218" y="12" width="96" height="24" rx="5" fill="var(--G)"/><text x="266" y="29" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">UMI 12 nt</text>
      <rect x="318" y="12" width="100" height="24" rx="5" fill="var(--T)"/><text x="368" y="29" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">poly(dT) 30</text>
      <text x="430" y="29" font-size="12.5" fill="var(--mute)">← captures poly-A mRNA inside the droplet</text>
      <text y="66" font-size="12.5" fill="var(--mute)">Read 1 = barcode + UMI (28 bp). Read 2 = cDNA (90 bp). Same barcode ⇒ same cell; same UMI ⇒ same molecule.</text></g>`;
    g+=`<text x="580" y="78" text-anchor="middle" font-size="12" fill="var(--mute)">red = a second cell → doublet</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{acc=900;},reset:()=>{items=[];drops=[];draw();}});
  draw(); R.loop(el,dt=>{ if(!st.playing)return; t+=dt; acc+=dt; if(acc>700){acc=0; items.push({k:'bead',x:20,y:110}); if(rnd()<0.45) items.push({k:'cell',x:20,y:170}); }
    items.forEach(it=>{ it.x+=dt*0.14; if(it.x>330){ it.y+=(140-it.y)*0.2; } }); const arrived=items.filter(it=>it.x>375); items=items.filter(it=>it.x<=375);
    if(arrived.length){ const b=arrived.some(a=>a.k==='bead'), c=arrived.filter(a=>a.k==='cell').length; if(b||c) drops.push({x:400,b,c:c>1||(c===1&&rnd()<0.08)?2:c?1:0}); }
    drops.forEach(d=>d.x+=dt*0.08); drops=drops.filter(d=>d.x<760); draw(); });
}

/* ---- UMI collapse ---- */
function umi(el){
  const svg=stage(el,'0 0 800 300',260); let col=false;
  const mols=[{g:'GAPDH',u:'ACGTTGCA',n:6},{g:'GAPDH',u:'TTGACCAG',n:3},{g:'CD3E',u:'GGCATTAC',n:8},{g:'CD3E',u:'GGCATTAC',n:0},{g:'MS4A1',u:'CATGCAAT',n:1}];
  const draw=()=>{ let g=`<text x="20" y="28" font-size="17" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${col?'Count unique UMIs per gene — PCR copies collapse':'After PCR, each original molecule appears many times'}</text>`;
    let y=56; const genes={};
    mols.filter(m=>m.n).forEach((m,i)=>{ const n=col?1:m.n; for(let k=0;k<n;k++){ const x=40+k*58; g+=`<rect x="${x}" y="${y}" width="52" height="18" rx="5" fill="${PAL[i]}" opacity="${col?1:.75}"/><text x="${x+26}" y="${y+13}" text-anchor="middle" font-size="10" fill="#fff" font-family="JetBrains Mono, ui-monospace, monospace">${m.u.slice(0,6)}</text>`; }
      g+=`<text x="${40+(col?1:m.n)*58+8}" y="${y+13}" font-size="13" fill="var(--ink)">${m.g}</text>`; y+=36; genes[m.g]=(genes[m.g]||0)+(col?1:m.n); });
    g+=`<text x="560" y="70" font-size="13" fill="var(--mute)">${col?'UMI counts':'Read counts'} in this cell</text>`; Object.entries(genes).forEach(([k,v],i)=>g+=`<text x="560" y="${100+i*26}" font-size="15" fill="var(--ink)" font-weight="600">${k}: ${v}</text>`);
    g+=`<text x="20" y="${y+18}" font-size="12.5" fill="var(--mute)">Reads with the same barcode + UMI + gene are one molecule. Tools also merge UMIs one sequencing error apart.</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{col=!col;draw();},reset:()=>{col=false;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2800){acc=0;col=!col;draw();} });
}

/* ---- Louvain with resolution ---- */
function louvain(nbrs,gamma){ /* nbrs: array of Map(node->w) */
  let n=nbrs.length; let comm=[...Array(n).keys()]; let adj=nbrs; let map=[...Array(n).keys()];
  for(let level=0;level<3;level++){
    const N=adj.length; const k=adj.map(m=>{let s=0;m.forEach(w=>s+=w);return s;}); const m2=k.reduce((a,b)=>a+b,0); const c=[...Array(N).keys()]; const tot=k.slice();
    let moved=true, it=0;
    while(moved&&it<20){ moved=false; it++;
      for(let i=0;i<N;i++){ const ci=c[i]; const w2c=new Map(); adj[i].forEach((w,j)=>{ if(j!==i) w2c.set(c[j],(w2c.get(c[j])||0)+w); });
        tot[ci]-=k[i]; let best=ci, bg=(w2c.get(ci)||0)-gamma*tot[ci]*k[i]/m2;
        w2c.forEach((w,cc)=>{ const gain=w-gamma*tot[cc]*k[i]/m2; if(gain>bg+1e-12){bg=gain;best=cc;} });
        c[i]=best; tot[best]+=k[i]; if(best!==ci) moved=true; } }
    const ids=[...new Set(c)]; const re=new Map(ids.map((v,i)=>[v,i]));
    map=map.map(x=>re.get(c[x]));
    if(ids.length===N) break;
    const nadj=ids.map(()=>new Map()); for(let i=0;i<N;i++) adj[i].forEach((w,j)=>{ const a=re.get(c[i]),b=re.get(c[j]); nadj[a].set(b,(nadj[a].get(b)||0)+w); });
    adj=nadj; }
  return map;
}

/* ---- lab: QC + clustering ---- */
function scLab(el){
  el.innerHTML=`<div class="filters" id="sct"><button class="on" data-t="qc">1 · Quality control</button><button data-t="cl">2 · Clustering</button></div><div id="scb"></div>`;
  const rnd=R.rng(77); const D=8;
  const types=[{n:'T cells',c:[3,0,0,0,0,0,0,0],m:'CD3E'},{n:'NK cells',c:[3.6,1.3,0,0,0,0,0,0],m:'NKG7'},{n:'B cells',c:[0,3.5,0,0,0,0,0,0],m:'MS4A1'},{n:'Monocytes',c:[-3,0,0,0,0,0,0,0],m:'LYZ'},{n:'DCs',c:[-3.4,-1.4,0,0,0,0,0,0],m:'FCER1A'},{n:'Platelets',c:[0,-3.4,0,0,0,0,0,0],m:'PPBP'}];
  const sizes=[110,40,60,90,18,22];
  const cells=[]; types.forEach((t,ti)=>{ for(let i=0;i<sizes[ti];i++){ const x=t.c.map(v=>v+R.gauss(rnd)*0.55); const umis=Math.round(Math.exp(8+R.gauss(rnd)*0.45)); cells.push({x,type:ti,umis,genes:Math.round(Math.pow(umis,0.82)*1.25),mt:Math.max(0.5,2+R.gauss(rnd)*1.2),kind:'ok'}); } });
  for(let i=0;i<25;i++){ const um=Math.round(Math.exp(6.3+R.gauss(rnd)*0.3)); cells.push({x:[R.gauss(rnd),R.gauss(rnd),0,0,0,0,0,0].map(v=>v*1.5),type:-1,umis:um,genes:Math.round(Math.pow(um,0.82)*1.1),mt:18+rnd()*25,kind:'dying'}); }
  for(let i=0;i<18;i++){ const a=Math.floor(rnd()*cells.length*0.8), b=Math.floor(rnd()*cells.length*0.8); const A=cells[a],B=cells[b]; if(A.kind!=='ok'||B.kind!=='ok'||A.type===B.type) continue; cells.push({x:A.x.map((v,k)=>(v+B.x[k])/2),type:-2,umis:A.umis+B.umis,genes:Math.round((A.genes+B.genes)*0.8),mt:(A.mt+B.mt)/2,kind:'doublet'}); }
  for(let i=0;i<30;i++){ const um=Math.round(Math.exp(5.2+R.gauss(rnd)*0.3)); cells.push({x:[R.gauss(rnd),R.gauss(rnd),0,0,0,0,0,0].map(v=>v*0.6),type:-3,umis:um,genes:Math.round(Math.pow(um,0.8)),mt:3+rnd()*4,kind:'empty'}); }
  let th={minG:400,maxG:4200,maxMt:10}, kNN=15, res=0.8, tab='qc';
  const keep=c=>c.genes>=th.minG&&c.genes<=th.maxG&&c.mt<=th.maxMt;
  const paintQC=()=>{ const box=R.$('#scb',el); if(!R.$('#qcs',box)){ box.innerHTML=`<div class="simgrid"><div class="knobs">
      <label><span>Min genes per cell <output></output></span><input type="range" data-k="minG" min="0" max="1200" step="50" value="${th.minG}"></label>
      <label><span>Max genes per cell <output></output></span><input type="range" data-k="maxG" min="2000" max="9000" step="100" value="${th.maxG}"></label>
      <label><span>Max % mitochondrial <output></output></span><input type="range" data-k="maxMt" min="2" max="50" value="${th.maxMt}"></label>
      <p class="note">Shown: ${cells.length} barcodes, including empty droplets (ambient RNA), dying cells (high mito %) and doublets (too many genes). Colour shows what each barcode truly is.</p></div>
      <div><div class="fig" style="min-height:300px"><svg id="qcs"></svg></div><div class="stats" id="qcst"></div></div></div>`;
      R.$$('input',box).forEach(i=>{ const o=i.parentNode.querySelector('output'); const f=()=>{o.textContent=i.value+(i.dataset.k==='maxMt'?'%':'');}; f(); i.oninput=()=>{th[i.dataset.k]=+i.value;f();paintQC();}; }); }
    const svg=R.$('#qcs',box), W=svg.parentNode.clientWidth||520, H=300, ml=50, mb=36; const X=v=>ml+(Math.log10(Math.max(80,v))-1.9)/(4.1-1.9)*(W-ml-14), Y=v=>H-mb-Math.min(1,v/50)*(H-mb-20);
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Genes detected (log) vs % mitochondrial reads</text>`;
    [100,300,1000,3000,10000].forEach(v=>g+=`<text x="${X(v)}" y="${H-14}" text-anchor="middle" font-size="12" fill="var(--mute)">${v>=1000?v/1000+'k':v}</text>`); [0,10,20,30,40,50].forEach(v=>g+=`<text x="${ml-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v}%</text>`);
    g+=`<rect x="${X(th.minG)}" y="${Y(th.maxMt)}" width="${Math.max(0,X(th.maxG)-X(th.minG))}" height="${Y(0)-Y(th.maxMt)}" fill="var(--A)" opacity=".08" stroke="var(--A)" stroke-dasharray="4 3"/>`;
    const kc={ok:'var(--C)',dying:'var(--T)',doublet:'var(--G)',empty:'var(--mute)'};
    cells.forEach(c=>g+=`<circle cx="${X(c.genes)}" cy="${Y(c.mt)}" r="3" fill="${kc[c.kind]}" opacity="${keep(c)?.9:.35}"/>`);
    g+=`<g font-size="12"><circle cx="${W-280}" cy="30" r="4" fill="var(--C)"/><text x="${W-272}" y="34" fill="var(--ink)">cell</text><circle cx="${W-228}" cy="30" r="4" fill="var(--T)"/><text x="${W-220}" y="34" fill="var(--ink)">dying</text><circle cx="${W-170}" cy="30" r="4" fill="var(--G)"/><text x="${W-162}" y="34" fill="var(--ink)">doublet</text><circle cx="${W-98}" cy="30" r="4" fill="var(--mute)"/><text x="${W-90}" y="34" fill="var(--ink)">empty</text></g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const k=cells.filter(keep); const lost=cells.filter(c=>c.kind==='ok'&&!keep(c)).length; const bad=k.filter(c=>c.kind!=='ok').length;
    R.$('#qcst',box).innerHTML=`<div class="stat"><b>${k.length}</b><span>barcodes kept</span></div><div class="stat"><b>${lost}</b><span>real cells lost</span></div><div class="stat"><b>${bad}</b><span>bad barcodes kept</span></div><div class="stat"><b>${k.filter(c=>c.kind==='ok').length}</b><span>good cells kept</span></div>`; };
  const paintCL=()=>{ const box=R.$('#scb',el); if(!R.$('#cls',box)){ box.innerHTML=`<div class="simgrid"><div class="knobs">
      <label><span>Neighbours k <output></output></span><input type="range" id="ck" min="5" max="40" value="${kNN}"></label>
      <label><span>Resolution <output></output></span><input type="range" id="cr" min="0.1" max="3" step="0.1" value="${res}"></label>
      <p class="note">Cells that passed QC in step 1 are connected to their k nearest neighbours in an 8-dimensional "PCA" space; the Louvain algorithm then finds communities. Higher resolution → more, smaller clusters.</p>
      <div id="clleg"></div></div><div><div class="fig" style="min-height:320px"><svg id="cls"></svg></div><div class="verdict" id="clv"></div></div></div>`;
      const ck=R.$('#ck',box), cr=R.$('#cr',box); const f=()=>{ck.parentNode.querySelector('output').textContent=ck.value; cr.parentNode.querySelector('output').textContent=cr.value;}; f();
      ck.oninput=()=>{kNN=+ck.value;f();paintCL();}; cr.oninput=()=>{res=+cr.value;f();paintCL();}; }
    const kc=cells.filter(keep); const n=kc.length; const dist=(a,b)=>{let s=0;for(let i=0;i<D;i++)s+=(a.x[i]-b.x[i])**2;return s;};
    const nb=kc.map(()=>new Map()); kc.forEach((c,i)=>{ const ds=kc.map((o,j)=>[dist(c,o),j]).sort((a,b)=>a[0]-b[0]).slice(1,kNN+1); ds.forEach(([d,j])=>{ nb[i].set(j,1); nb[j].set(i,1); }); });
    const cl=louvain(nb,res); const nC=Math.max(...cl)+1;
    const svg=R.$('#cls',box), W=svg.parentNode.clientWidth||520, H=320; const xs=kc.map(c=>c.x[0]+c.x[2]*0.3), ys=kc.map(c=>c.x[1]+c.x[3]*0.3); const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
    const X=v=>20+(v-mnx)/(mxx-mnx)*(W-40), Y=v=>H-20-(v-mny)/(mxy-mny)*(H-50);
    let g=`<text x="20" y="16" font-size="12.5" fill="var(--mute)">2-D embedding, coloured by cluster (${nC} clusters)</text>`;
    kc.forEach((c,i)=>g+=`<circle cx="${X(xs[i])}" cy="${Y(ys[i])}" r="${c.kind==='ok'?3.4:4.5}" fill="${PAL[cl[i]%PAL.length]}" opacity=".85" ${c.kind!=='ok'?'stroke="var(--ink)" stroke-width="1.5"':''}/>`);
    types.forEach((t,ti)=>{ const pts=kc.map((c,i)=>[c,i]).filter(([c])=>c.type===ti); if(!pts.length) return; const mx=pts.reduce((a,[c,i])=>a+X(xs[i]),0)/pts.length, my=pts.reduce((a,[c,i])=>a+Y(ys[i]),0)/pts.length; g+=`<text x="${mx}" y="${my-14}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="var(--bg)" stroke-width="4">${t.n}</text>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const purity=[]; for(let c=0;c<nC;c++){ const mem=kc.filter((x,i)=>cl[i]===c&&x.type>=0); if(!mem.length) continue; const cnt={}; mem.forEach(m=>cnt[m.type]=(cnt[m.type]||0)+1); purity.push(Math.max(...Object.values(cnt))/mem.length); }
    const split=types.filter((t,ti)=>new Set(kc.map((c,i)=>c.type===ti?cl[i]:-1).filter(v=>v>=0)).size>1).map(t=>t.n);
    const merged=[]; for(let c=0;c<nC;c++){ const ts=new Set(kc.filter((x,i)=>cl[i]===c&&x.type>=0).map(x=>x.type)); const big=[...ts].filter(t=>kc.filter((x,i)=>cl[i]===c&&x.type===t).length>5); if(big.length>1) merged.push(big.map(t=>types[t].n).join(' + ')); }
    let v=`<b>${nC} clusters</b> for 6 true cell types. `; if(merged.length) v+=`Merged: ${merged.join('; ')} — increase the resolution. `; if(split.length) v+=`Split: ${split.join(', ')} — real sub-states, or over-clustering? Check marker genes before naming them. `;
    if(kc.some(c=>c.kind==='doublet')) v+='Outlined dots are doublets/low-quality barcodes that survived QC — they sit between clusters and can form fake "intermediate" populations. ';
    R.$('#clv',box).innerHTML=v; R.$('#clleg',box).innerHTML=`<p class="note">Markers you would check: ${types.map(t=>`<b>${t.m}</b> (${t.n})`).join(', ')}.</p>`; };
  const paint=()=>{ R.$('#scb',el).innerHTML=''; tab==='qc'?paintQC():paintCL(); };
  R.$('#sct',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; tab=b.dataset.t; R.$$('#sct button',el).forEach(x=>x.classList.toggle('on',x===b)); paint();};
  paint(); let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>tab==='qc'?paintQC():paintCL(),120);}); ro.observe(el); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'scrna', title:'Single-cell RNA-seq', short:'Single-cell RNA-seq', track:'Transcriptomics', color:'var(--C)', level:'Intermediate', time:'≈ 6 hours', hero:'droplet',
 tagline:'Profile thousands of individual cells: barcodes and UMIs, quality control, normalisation, clustering, annotation, integration across samples and condition comparisons done right.',
 overview:`<p>Single-cell RNA-seq measures expression in each cell separately, revealing cell types, rare populations, continuous trajectories and cell-type-specific responses that bulk data averages away. Droplet methods (10x Genomics Chromium, ~500–20,000 cells per channel) dominate; plate-based full-length methods (Smart-seq3) give fewer cells with isoform information; combinatorial-indexing methods (Parse, Scale, sci-RNA-seq) scale to millions of cells without droplets.</p>
 <p>The data are <b>sparse</b> (most genes read zero in most cells), <b>noisy</b>, and come in a cell × gene matrix of UMI counts. The analysis below follows the Seurat/Scanpy path that the QuaDBio scRNA-seq vignette teaches step by step, including integration methods (Seurat, Harmony, LIGER, MNN, RSS, CSS) and reference mapping.</p>`,
 objectives:['Explain how cell barcodes and UMIs make single-cell counting possible','Filter empty droplets, dying cells and doublets with sensible QC','Normalise, select variable genes, run PCA, build a kNN graph and cluster','Annotate clusters with markers and reference mapping','Integrate samples and recognise over-correction','Compare conditions with composition tests and pseudobulk DE'],
 concepts:[
  {title:'Barcodes, beads and droplets',html:`<p>In a droplet system, a microfluidic chip pairs single cells with single gel beads in oil droplets. Each bead carries millions of oligos with one <b>cell barcode</b>, a random <b>UMI</b> per oligo and a poly(dT) tail. Inside the droplet the cell lyses, mRNAs are captured and reverse-transcribed, so every cDNA is tagged with its cell of origin. Then droplets are broken and everything is pooled for library prep.</p>
  <ul><li>Cells are loaded dilute so most droplets contain zero or one cell — the <b>doublet rate</b> is still ~0.8% per 1,000 cells recovered (~8% at 10,000).</li>
  <li>Every droplet contains <b>ambient RNA</b> from lysed cells; empty droplets have only that, and it contaminates real cells (SoupX, CellBender remove it).</li>
  <li><b>Cell hashing</b> (antibody or lipid tags) and <b>genotype demultiplexing</b> (souporcell, demuxlet) let you pool samples in one channel and detect cross-sample doublets.</li></ul>`},
  {title:'UMIs and the count matrix',anim:'umi',caption:'Reads sharing cell barcode, UMI and gene are PCR copies of one captured molecule.',html:`<p><b>Cell Ranger</b>, <b>STARsolo</b>, <b>alevin-fry</b> or <b>kallisto|bustools</b> correct barcodes against the whitelist, align or pseudo-align read 2, collapse UMIs and decide which barcodes are cells (EmptyDrops-style tests against the ambient profile). The result is a sparse matrix (<code>matrix.mtx</code>, <code>barcodes.tsv</code>, <code>features.tsv</code>) or an <code>.h5</code>/<code>.h5ad</code> file.</p>
  <p>Typical numbers: 20,000–50,000 reads per cell, 1,000–5,000 genes and 2,000–20,000 UMIs detected per cell, sequencing saturation 30–70%. Count intronic reads (default in Cell Ranger 7+) — they help especially for single-nucleus RNA-seq.</p>`},
  {title:'Quality control',html:`<p>Three per-cell metrics do most of the work: <b>number of UMIs</b>, <b>number of genes detected</b> and <b>% mitochondrial reads</b>.</p>
  <ul><li>Very low genes/UMIs → empty droplets or debris.</li><li>High % mito → broken cells that lost cytoplasmic RNA (thresholds are tissue-dependent: 5–10% for PBMC, higher for heart or kidney; not applicable to nuclei).</li><li>Unusually high genes/UMIs → doublets. Use <b>scDblFinder</b> or DoubletFinder rather than a hard ceiling alone.</li></ul>
  <p>Prefer data-driven thresholds (median ± 3–5 MADs per sample) to fixed numbers, and filter per sample. Over-filtering removes genuinely small cells (neutrophils, platelets) or quiescent states. The lab below lets you see both errors.</p>`},
  {title:'Normalisation, features and dimensionality reduction',html:`<ol><li><b>Normalise</b>: scale each cell to the same total (e.g. 10,000) and log1p — or use <b>SCTransform</b> (regularised negative binomial residuals) or scran's pooling size factors. The aim is to remove differences in capture efficiency.</li>
  <li><b>Highly variable genes</b>: keep 2,000–3,000 genes with more variance than expected at their mean; they carry the biology.</li>
  <li><b>Scale</b> each gene to mean 0, variance 1 (optionally regressing out % mito or cell cycle — carefully, as it can remove biology).</li>
  <li><b>PCA</b>: keep the first 20–50 components (elbow plot); this denoises and speeds everything downstream.</li>
  <li><b>UMAP / t-SNE</b>: 2-D pictures for looking, not for measuring. Distances between clusters and cluster sizes in UMAP are not meaningful.</li></ol>`},
  {title:'Graph clustering and annotation',html:`<p>Build a <b>k-nearest-neighbour graph</b> in PCA space (often shared-nearest-neighbour weighted), then find communities with <b>Louvain</b> or <b>Leiden</b>. The <b>resolution</b> parameter trades a few broad clusters for many fine ones — there is no single right value; choose the level that answers your question and check stability (clustree).</p>
  <p><b>Annotation.</b> Find markers for each cluster (Wilcoxon test vs all others; <code>FindAllMarkers</code>, <code>scanpy.tl.rank_genes_groups</code>) and match them to known biology, or transfer labels from an annotated reference (Seurat label transfer, Azimuth, CellTypist, SingleR, scANVI). QuaDBio's RSS/CSS and VoxHunt map organoid cells to reference atlases by transcriptome similarity.</p>
  <p>Beyond clusters: <b>pseudotime</b> (diffusion pseudotime, Monocle 3, Slingshot) orders cells along continuous processes; <b>RNA velocity</b> (scVelo) uses unspliced vs spliced reads to guess direction.</p>`},
  {title:'Integrating samples',html:`<p>Cells from different samples, donors or technologies separate by batch as well as by biology. <b>Integration</b> aligns shared cell states while keeping real differences.</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Idea</th></tr></thead><tbody>
  <tr><td>Harmony</td><td>Iteratively corrects PCA embeddings toward batch-mixed clusters. Fast, robust default.</td></tr>
  <tr><td>Seurat CCA / RPCA anchors</td><td>Finds mutual nearest "anchor" pairs across datasets in a shared space.</td></tr>
  <tr><td>fastMNN</td><td>Mutual nearest neighbours define batch-correction vectors.</td></tr>
  <tr><td>LIGER</td><td>Integrative non-negative matrix factorisation: shared and dataset-specific factors.</td></tr>
  <tr><td>scVI / scANVI</td><td>Variational autoencoder with batch as a covariate; scANVI also uses labels.</td></tr>
  <tr><td>RSS / CSS (simspec)</td><td>Represent each cell by its similarity to reference or cluster profiles.</td></tr></tbody></table></div>
  <p>Integration corrects <i>embeddings</i> for clustering and visualisation. Do not use "corrected" expression values for differential expression; model batch/donor in the DE test instead. Benchmarks (scIB) score both batch mixing and conservation of biology — over-correction that merges distinct cell types is the classic failure.</p>`},
  {title:'Comparing conditions',html:`<p><b>Composition.</b> Did a cell type become more frequent? Cells within a sample are not independent replicates, so per-cell tests (Fisher's exact on pooled cells) are wildly over-confident. Use sample-level models: propeller, scCODA, a GLM with sample as the unit, or milo for neighbourhood-level changes without clusters. The QuaDBio comparison vignette walks through Fisher, GLM, CMH and permutation approaches and their pitfalls.</p>
  <p><b>Expression.</b> For "which genes change in T cells between treated and control?", sum counts per sample and cell type (<b>pseudobulk</b>) and run DESeq2/edgeR with samples as replicates. Pseudobulk controls false discoveries far better than cell-level Wilcoxon tests, which treat thousands of cells as independent.</p>
  <div class="key">The replicate is the donor or the culture, not the cell. Three samples per condition remains the minimum, exactly as in bulk RNA-seq.</div>`}
 ],
 workflow:{title:'10x scRNA-seq: barcodes to biology',steps:[
  {phase:'wet',name:'Dissociate cells / nuclei',tools:'enzymes, FACS',in:'Tissue',out:'Single-cell suspension',what:'Gentle dissociation, dead-cell removal, count and check viability. Dissociation itself induces stress genes (FOS, JUN, heat-shock).',qc:'Viability > 80–90%; few clumps; known concentration.'},
  {phase:'wet',name:'Droplet capture & library',tools:'10x Chromium',in:'Single-cell suspension',out:'Barcoded library',what:'Load target cell number, generate GEMs, reverse-transcribe, break emulsion, amplify cDNA, build library (plus feature-barcode libraries for CITE-seq or hashing).'},
  {phase:'raw',name:'Sequence',tools:'NovaSeq',in:'Barcoded library',out:'FASTQ (R1 barcode+UMI, R2 cDNA)',what:'Read 1 28 bp, i7/i5 indexes, read 2 90 bp. Aim for 20–50k reads per cell.'},
  {phase:'pre',name:'Count matrix',tools:'Cell Ranger, STARsolo, alevin-fry',in:'FASTQ (R1 barcode+UMI, R2 cDNA)',out:'Filtered matrix (.h5)',what:'Correct barcodes, align, collapse UMIs, call cells vs empty droplets.',cmd:'cellranger count --id=S1 --transcriptome=refdata-gex-GRCh38-2024-A \\\n  --fastqs=fastq/ --sample=S1 --create-bam=true --localcores=16',qc:'Web summary: estimated cells, median genes/cell, % reads in cells, saturation.'},
  {phase:'qc',name:'Ambient RNA & doublets',tools:'CellBender, SoupX, scDblFinder',in:'Filtered matrix (.h5)',out:'Cleaned matrix',what:'Remove the ambient "soup" signal and score each barcode for doublet likelihood.'},
  {phase:'qc',name:'Cell QC filtering',tools:'Seurat, Scanpy',in:'Cleaned matrix',out:'QC-passed cells',what:'Filter on genes, UMIs and % mito per sample, using MAD-based thresholds.',lang:'r',cmd:'so[["pct_mt"]] <- PercentageFeatureSet(so, pattern = "^MT-")\nso <- subset(so, nFeature_RNA > 300 & nFeature_RNA < 6000 & pct_mt < 10)'},
  {phase:'core',name:'Normalise & HVGs',tools:'LogNormalize, SCTransform',in:'QC-passed cells',out:'Normalised data',what:'Remove capture-depth differences; select 2–3k variable genes.',lang:'r',cmd:'so <- NormalizeData(so)\nso <- FindVariableFeatures(so, nfeatures = 3000)\nso <- ScaleData(so)'},
  {phase:'core',name:'PCA & integration',tools:'PCA, Harmony',in:'Normalised data',out:'Corrected embedding',what:'Reduce to ~30 PCs; integrate samples if batch effects dominate.',lang:'r',cmd:'so <- RunPCA(so, npcs = 50)\nso <- harmony::RunHarmony(so, group.by.vars = "sample")'},
  {phase:'core',name:'Graph clustering & UMAP',tools:'kNN graph, Leiden',in:'Corrected embedding',out:'Clusters, UMAP',what:'Build the neighbour graph, cluster at a chosen resolution, embed for display.',lang:'r',cmd:'so <- FindNeighbors(so, reduction = "harmony", dims = 1:30)\nso <- FindClusters(so, resolution = 0.6)\nso <- RunUMAP(so, reduction = "harmony", dims = 1:30)'},
  {phase:'down',name:'Annotate cell types',tools:'markers, Azimuth, CellTypist',in:'Clusters, UMAP',out:'Annotated cells',what:'Marker genes plus reference mapping; merge or split clusters to match biology.'},
  {phase:'down',name:'Compare conditions',tools:'propeller, pseudobulk DESeq2',in:'Annotated cells',out:'DA + DE results',what:'Sample-level composition tests and pseudobulk differential expression per cell type.'},
  {phase:'out',name:'Trajectories & sharing',tools:'Monocle 3, scVelo, CELLxGENE',in:'DA + DE results',out:'Figures, .h5ad',what:'Optional pseudotime/velocity; publish the annotated object for interactive browsing.'}]},
 codeIntro:'The same analysis in R (Seurat v5) and Python (Scanpy). The QuaDBio vignette covers every step in detail with organoid data.',
 code:[
  {title:'Seurat: from matrix to annotated clusters',lang:'r',code:'library(Seurat); library(dplyr)\ncounts <- Read10X_h5("S1/outs/filtered_feature_bc_matrix.h5")\nso <- CreateSeuratObject(counts, project = "S1", min.cells = 3, min.features = 200)\nso[["pct_mt"]] <- PercentageFeatureSet(so, pattern = "^MT-")\nVlnPlot(so, c("nFeature_RNA", "nCount_RNA", "pct_mt"), ncol = 3)\nso <- subset(so, nFeature_RNA > 300 & nFeature_RNA < 6000 & pct_mt < 10)\n\nso <- NormalizeData(so) |> FindVariableFeatures(nfeatures = 3000) |>\n      ScaleData() |> RunPCA(npcs = 50)\nElbowPlot(so, ndims = 50)\nso <- FindNeighbors(so, dims = 1:30) |> FindClusters(resolution = 0.6) |>\n      RunUMAP(dims = 1:30)\nDimPlot(so, label = TRUE)\n\nmarkers <- FindAllMarkers(so, only.pos = TRUE, min.pct = 0.25, logfc.threshold = 0.5)\nmarkers |> group_by(cluster) |> slice_max(avg_log2FC, n = 5)\nFeaturePlot(so, c("CD3E", "MS4A1", "LYZ", "NKG7", "PPBP", "FCER1A"))'},
  {title:'Scanpy: the same in Python',lang:'python',code:'import scanpy as sc\nadata = sc.read_10x_h5("S1/outs/filtered_feature_bc_matrix.h5")\nadata.var_names_make_unique()\nadata.var["mt"] = adata.var_names.str.startswith("MT-")\nsc.pp.calculate_qc_metrics(adata, qc_vars=["mt"], inplace=True)\nadata = adata[(adata.obs.n_genes_by_counts > 300) & (adata.obs.pct_counts_mt < 10)].copy()\n\nadata.layers["counts"] = adata.X.copy()\nsc.pp.normalize_total(adata, target_sum=1e4); sc.pp.log1p(adata)\nsc.pp.highly_variable_genes(adata, n_top_genes=3000, flavor="seurat_v3", layer="counts")\nsc.pp.pca(adata, n_comps=50)\nsc.pp.neighbors(adata, n_pcs=30)\nsc.tl.leiden(adata, resolution=0.6)\nsc.tl.umap(adata)\nsc.tl.rank_genes_groups(adata, "leiden", method="wilcoxon")\nsc.pl.umap(adata, color=["leiden", "CD3E", "LYZ"])'},
  {title:'Pseudobulk DE between conditions',lang:'r',code:'library(DESeq2)\n# sum counts per sample x cell type\npb <- AggregateExpression(so, assays = "RNA", return.seurat = FALSE,\n                          group.by = c("celltype", "sample"))$RNA\ntcells <- pb[, grepl("^T cells_", colnames(pb))]\nmeta <- data.frame(sample = sub("^T cells_", "", colnames(tcells)))\nmeta$condition <- ifelse(grepl("treat", meta$sample), "treated", "control")\ndds <- DESeqDataSetFromMatrix(round(tcells), meta, ~ condition)\ndds <- DESeq(dds)\nresults(dds, contrast = c("condition", "treated", "control"))',note:'Each column is now a sample, so DESeq2\'s replicates are real biological replicates.'},
  {title:'Run Cell Ranger or the nf-core pipeline',lang:'bash',code:'cellranger count --id=S1 --transcriptome=refdata-gex-GRCh38-2024-A \\\n  --fastqs=fastq/ --sample=S1 --localcores=16 --localmem=64\n\nnextflow run nf-core/scrnaseq -profile docker --input samplesheet.csv \\\n  --outdir results --genome_fasta GRCh38.fa --gtf genes.gtf --aligner star'}],
 sim:'scLab', simTitle:'Lab: quality control and clustering', simIntro:'A simulated PBMC-like sample with six cell types plus empty droplets, dying cells and doublets. Step 1: set QC thresholds and watch which barcodes you keep or lose. Step 2: cluster the kept cells with a real kNN graph and Louvain algorithm; change k and resolution to merge or split populations.',
 sims:{scLab}, anims:{droplet,umi},
 pitfalls:[
  {t:'Treating cells as replicates',d:'Cell-level tests between conditions give thousands of false positives. Use pseudobulk and sample-level composition models.'},
  {t:'One QC threshold for all tissues',d:'Mito % and gene counts differ hugely between cell types and tissues; use per-sample MAD thresholds and look at the distributions.'},
  {t:'Over-integration',d:'Aggressive batch correction can merge genuinely different states (e.g. disease-specific cells). Check marker conservation after integrating.'},
  {t:'Reading UMAP too literally',d:'Cluster distances, sizes and shapes in UMAP depend on parameters. Make quantitative claims from the data, not the picture.'},
  {t:'Clusters named from one gene',d:'Use several markers, reference mapping and knowledge of the tissue; check doublet scores of "intermediate" clusters.'},
  {t:'Dissociation artefacts',d:'Immediate-early and heat-shock genes rise during digestion. Score them, and consider single-nucleus RNA-seq for hard tissues.'}],
 practice:{intro:'Single-cell analysis has many steps and few hard rules, which makes it unusually easy to produce a confident, attractive, wrong answer. Most errors are made in QC, in clustering, and in the statistics of differential expression.',dos:['<b>Set QC thresholds per sample from the data</b>, using the joint distribution of counts, genes and mitochondrial fraction — not a copied \'mito < 5%\' from a tutorial. Cardiomyocytes and hepatocytes are legitimately high.','<b>Detect and remove ambient RNA</b> (SoupX, CellBender, DecontX) and <b>doublets</b> (scDblFinder, Scrublet, DoubletFinder) explicitly, and report how many cells each step removed.','<b>Integrate across samples with a method matched to the task</b> (Harmony, scVI, scANVI, RPCA) and check that biological differences survive integration — over-integration is as damaging as batch effects.','<b>Use pseudobulk for differential expression between conditions.</b> Aggregate counts per sample per cell type and run DESeq2/edgeR; this respects the real sample size.','<b>Treat clusters as hypotheses</b>, validate them with known markers, and check robustness to resolution and to the number of PCs.','<b>Report the number of donors, samples and cells separately</b>, and state the experimental unit used in each test.','<b>Check cell-cycle, stress and dissociation signatures</b> before interpreting a cluster — dissociation-induced immediate-early genes create artefactual \'activated\' populations.','<b>Keep raw counts</b> and perform normalisation and HVG selection inside the analysis, not once and forever.','<b>Annotate with a reference-based method as well as markers</b> (Azimuth, SingleR, CellTypist) and reconcile disagreements explicitly.'],donts:['<b>Don\'t run a Wilcoxon test across all cells and call it differential expression between conditions.</b> It treats cells as independent replicates and produces p-values of 1e-300 for nothing.','<b>Don\'t use the marker-gene p-values from <code>FindMarkers</code> after clustering on the same data</b> as evidence that a cluster is real — that is double-dipping. Use methods designed for post-clustering inference, or validate on held-out data.','<b>Don\'t tune clustering resolution until you get the number of cell types you expected.</b>','<b>Don\'t interpret UMAP distances, cluster sizes or apparent continuity as biology.</b> UMAP preserves local structure only.','<b>Don\'t regress out mitochondrial percentage, counts and cell cycle by default</b> — each removes real variation along with the artefact.','<b>Don\'t compare cell-type proportions between conditions without a compositional method</b> (scCODA, propeller) and adequate donor numbers.','<b>Don\'t filter at a fixed minimum gene count</b> across tissues with very different RNA content.','<b>Don\'t trust a trajectory without an independent anchor</b> — pseudotime will order random noise.','<b>Don\'t ignore that 10x cell \'counts\' are UMI counts from a sampled fraction</b>; a gene with zero counts is not necessarily unexpressed.'],recovery:[{s:'A cluster of cells with high mitochondrial fraction and low gene counts',c:'Dying or damaged cells, or empty droplets with ambient RNA.',f:'Compare against CellBender/EmptyDrops output; remove rather than annotate as a cell type. Check whether one sample contributes most of them.'},{s:'A cluster expressing markers of two lineages',c:'Doublets.',f:'Run doublet detection per sample before integration; confirm with the cluster\'s unusually high UMI count.'},{s:'Each sample forms its own cluster',c:'Batch effect, or genuinely different biology — they look identical on a UMAP.',f:'Integrate and check whether known cell types co-cluster afterwards. If a known shared cell type still separates by sample, it was batch.'},{s:'After integration, a real disease-specific population has disappeared',c:'Over-integration — the method forced samples together.',f:'Reduce integration strength, use a method with a label-aware mode (scANVI), and always compare pre- and post-integration marker expression.'},{s:'Differential expression gives thousands of genes with astronomically small p-values',c:'Cells treated as replicates.',f:'Switch to pseudobulk per sample per cell type; the gene count will fall by one to two orders of magnitude and become believable.'},{s:'Cell-type proportions differ dramatically between conditions',c:'Could be biology, dissociation bias, or sampling — fragile cell types are lost differentially.',f:'Check total cells recovered per sample, compare with an orthogonal measure (flow, imaging), and use a compositional test with donor-level replication.'},{s:'Immediate-early genes (FOS, JUN, HSPA1A) mark a \'distinct\' cluster',c:'Dissociation stress response.',f:'Score the dissociation signature; consider cold-active protease or nuclei isolation in future experiments, and do not report the cluster as a cell state without that caveat.'}],rules:'<b>The sample is the replicate, not the cell.</b> Every comparison between conditions needs enough donors to support it, and pseudobulk is the simplest way to keep that honest.'},
 quiz:[
  {q:'What does a UMI let you do?',o:['Identify the cell','Collapse PCR duplicates so each captured molecule counts once','Detect doublets','Measure mitochondrial RNA'],a:1,why:'Same cell barcode + UMI + gene = one molecule.'},
  {q:'A cluster has high % mitochondrial reads and few genes. Most likely?',o:['A new cell type','Damaged or dying cells','Doublets','Platelets'],a:1,why:'Broken cells lose cytoplasmic mRNA while mitochondrial transcripts remain.'},
  {q:'Increasing Leiden/Louvain resolution will usually…',o:['Reduce the number of clusters','Increase the number of clusters','Remove doublets','Change the UMAP'],a:1,why:'Resolution scales the modularity penalty, favouring more, smaller communities.'},
  {q:'You want DE genes in monocytes between 3 treated and 3 control donors. Best approach?',o:['Wilcoxon test on all monocytes pooled','Pseudobulk: sum counts per donor, then DESeq2 with 3 vs 3','t-test on UMAP coordinates','Compare cluster sizes'],a:1,why:'Pseudobulk keeps donors as the unit of replication and controls false positives.'},
  {q:'Why are doublets a problem for clustering?',o:['They have low quality scores','They can appear as fake intermediate or "transitional" populations','They reduce sequencing depth','They are mitochondrial'],a:1,why:'A droplet with two cell types expresses markers of both.'},
  {q:'What is integration (Harmony, Seurat anchors) meant to correct?',o:['Gene counts used for DE','Low-dimensional embeddings, so shared cell types from different batches cluster together','Ambient RNA','UMI collisions'],a:1,why:'Use integrated embeddings for clustering; model batch in DE rather than using corrected counts.'}],
 resources:[
  {t:'QuaDBio scRNA-seq analysis vignette',u:'https://github.com/quadbio/scRNAseq_analysis_vignette',d:'Seurat workflow, integration with 6 methods, reference mapping'},
  {t:'QuaDBio condition-comparison vignette',u:'https://github.com/quadbio/scRNAseq_comparison_vignette',d:'composition tests and DE done properly'},
  {t:'Single-cell best practices',u:'https://www.sc-best-practices.org/',d:'community book, Python/scverse'},
  {t:'OSCA (Bioconductor)',u:'https://bioconductor.org/books/release/OSCA/',d:'the Bioconductor path'},
  {t:'Seurat vignettes',u:'https://satijalab.org/seurat/',d:'official tutorials'},
  {t:'Scanpy tutorials',u:'https://scanpy.readthedocs.io/en/stable/tutorials/',d:'official tutorials'},
  {t:'HBC single-cell RNA-seq lessons',u:'https://hbctraining.github.io/main/',d:'QC, clustering, markers'},
  {t:'Hemberg lab scRNA-seq course',u:'https://github.com/hemberg-lab/scRNA.seq.course',d:'a classic course'}]
});
})();
