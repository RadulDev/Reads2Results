/* Module: Spatial transcriptomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const TYPES=[{n:'Tumour',c:'var(--T)'},{n:'Fibroblast',c:'var(--G)'},{n:'T cell',c:'var(--C)'},{n:'Macrophage',c:'var(--A)'}];

/* shared synthetic tissue */
let TISSUE=null;
function tissue(){ if(TISSUE) return TISSUE; const rnd=R.rng(57); const W=600,H=400, cells=[];
  for(let y=6;y<H;y+=12) for(let x=6+((y/12)%2)*6;x<W;x+=12){ const jx=x+(rnd()-.5)*5, jy=y+(rnd()-.5)*5;
    const d=Math.hypot(jx-210,jy-200)-120+Math.sin(jy/25)*14; let t;
    if(d<0) t=rnd()<0.92?0:(rnd()<0.5?2:3); else if(d<45) t=rnd()<0.45?2:rnd()<0.6?3:1; else t=rnd()<0.8?1:(rnd()<0.6?3:2);
    cells.push({x:jx,y:jy,t}); }
  const n=cells.length, nb=[]; for(let i=0;i<n;i++){ const ds=[]; for(let j=0;j<n;j++){ if(i===j) continue; const dx=cells[i].x-cells[j].x; if(Math.abs(dx)>30) continue; const dy=cells[i].y-cells[j].y; if(Math.abs(dy)>30) continue; ds.push([dx*dx+dy*dy,j]); } ds.sort((a,b)=>a[0]-b[0]); nb.push(ds.slice(0,6).map(d=>d[1])); }
  TISSUE={W,H,cells,nb}; return TISSUE; }

/* ---- hero: spots vs imaging ---- */
function spatialhero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let mode='seq', t=0;
  const bar=R.h(`<div class="filters" style="margin:0 0 6px"><button class="on" data-m="seq">Sequencing-based (Visium)</button><button data-m="img">Imaging-based (Xenium, MERFISH, CosMx)</button></div>`); el.prepend(bar);
  const T=tissue(); const sc=0.62, ox=20, oy=46;
  const draw=()=>{ let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${mode==='seq'?'Barcoded spots capture RNA from a tissue section, then sequencing':'Probes are imaged in place: every transcript is a dot with x,y coordinates'}</text>`;
    T.cells.forEach(c=>g+=`<circle cx="${ox+c.x*sc}" cy="${oy+c.y*sc}" r="3.4" fill="${TYPES[c.t].c}" opacity="${mode==='seq'?.35:.18}"/>`);
    if(mode==='seq'){ const k=Math.min(1,(t%6000)/2500);       let i=0; for(let r=0;r*48<400;r++) for(let x=(r%2)*28;x<600;x+=56){ const y=r*48; i++; if(i/150>k) continue; g+=`<circle cx="${ox+x*sc+14}" cy="${oy+y*sc+14}" r="${55/2*sc}" fill="none" stroke="var(--ink)" stroke-width="1.2" opacity=".6"/>`; }
      g+=`<text x="420" y="80" font-size="13" fill="var(--ink)" font-weight="600">Visium: 55 µm spots, 100 µm apart</text><text x="420" y="100" font-size="12.5" fill="var(--mute)">each spot = 1–10 cells, whole transcriptome</text><text x="420" y="130" font-size="13" fill="var(--ink)" font-weight="600">Visium HD: 2 µm squares, binned to 8 µm</text><text x="420" y="150" font-size="12.5" fill="var(--mute)">near single-cell, whole transcriptome</text><text x="420" y="180" font-size="12.5" fill="var(--mute)">Spatial barcode → read 1; cDNA → read 2</text><text x="420" y="200" font-size="12.5" fill="var(--mute)">(Stereo-seq, Slide-seq, Curio work alike)</text>`; }
    else { const rnd=R.rng(9+Math.floor(t/1200)); T.cells.forEach((c,i)=>{ if(i%2) return; for(let k=0;k<3;k++){ const a=rnd()*6.28, r=rnd()*5; g+=`<circle cx="${ox+(c.x+Math.cos(a)*r)*sc}" cy="${oy+(c.y+Math.sin(a)*r)*sc}" r="1.2" fill="${TYPES[c.t].c}"/>`; } });
      g+=`<text x="420" y="80" font-size="13" fill="var(--ink)" font-weight="600">Sub-cellular resolution</text><text x="420" y="100" font-size="12.5" fill="var(--mute)">targeted panels of 100–5,000+ genes</text><text x="420" y="130" font-size="13" fill="var(--ink)" font-weight="600">Cyclic hybridisation + imaging</text><text x="420" y="150" font-size="12.5" fill="var(--mute)">each gene decoded from a colour barcode</text><text x="420" y="180" font-size="12.5" fill="var(--mute)">Cells must be segmented to assign</text><text x="420" y="200" font-size="12.5" fill="var(--mute)">transcripts → cell × gene matrix</text>`; }
    TYPES.forEach((ty,i)=>g+=`<circle cx="${426+i*96}" cy="${240}" r="6" fill="${ty.c}"/><text x="${436+i*96}" y="${245}" font-size="12.5" fill="var(--ink)">${ty.n}</text>`);
    svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); t=0; draw();};
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- platform map ---- */
function sptech(el){
  const svg=stage(el,'0 0 640 360',300);
  const P=[['Visium',55,18000,'var(--C)','r'],['Visium HD',8,18000,'var(--C)','r'],['Stereo-seq',0.5,20000,'var(--C)','r'],['Slide-seq',10,20000,'var(--C)','l'],['Xenium 5K',0.2,5000,'var(--A)','r'],['MERSCOPE',0.2,500,'var(--A)','r'],['CosMx 6K',0.2,6000,'var(--A)','l'],['GeoMx DSP',200,18000,'var(--G)','l'],['scRNA-seq (no space)',null,20000,'var(--mute)','']];
  const X=v=>70+(Math.log10(v)+1)/(Math.log10(300)+1)*480, Y=v=>320-(Math.log10(v)-2)/(4.5-2)*270;
  let g=`<line x1="70" y1="320" x2="600" y2="320" stroke="var(--line)"/><line x1="70" y1="40" x2="70" y2="320" stroke="var(--line)"/>`;
  [0.1,1,10,100].forEach(v=>g+=`<text x="${X(v)}" y="340" text-anchor="middle" font-size="12.5" fill="var(--mute)">${v} µm</text>`); [100,1000,10000].forEach(v=>g+=`<text x="62" y="${Y(v)+4}" text-anchor="end" font-size="12.5" fill="var(--mute)">${v>=1000?v/1000+'k':v}</text>`);
  g+=`<text x="335" y="358" text-anchor="middle" font-size="12.5" fill="var(--mute)">spatial resolution (finer ←)</text><text x="18" y="180" transform="rotate(-90 18 180)" text-anchor="middle" font-size="12.5" fill="var(--mute)">genes measured</text>`;
  g+=`<rect x="70" y="${Y(20000)-10}" width="${X(1)-70}" height="20" fill="var(--A)" opacity=".08"/><text x="76" y="${Y(20000)-14}" font-size="12" fill="var(--A)">the goal: single-cell, whole transcriptome</text>`;
  P.forEach(([n,res,genes,c,pos],i)=>{ if(!res) return; const x=X(res), y=Y(genes); g+=`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><text x="${pos==='l'?x-12:x+12}" y="${y+(i%2?16:-6)}" text-anchor="${pos==='l'?'end':'start'}" font-size="13" font-weight="600" fill="var(--ink)">${n}</text>`; });
  svg.innerHTML=g; el.insertAdjacentHTML('beforeend','<p class="tag" style="padding:0 10px 8px">Blue = sequencing-based capture, green = imaging-based, amber = region-of-interest profiling. Approximate, 2025; platforms change fast.</p>');
}

/* ---- lab ---- */
function spatialLab(el){
  el.innerHTML=`<div class="filters" id="slt"><button class="on" data-t="res">1 · Resolution & mixing</button><button data-t="svg">2 · Spatially variable genes</button></div><div id="slb"></div>`;
  const T=tissue(); let tab='res', spot=55, pat='zone', seed=1;
  const paintRes=()=>{ const box=R.$('#slb',el); if(!R.$('#srp',box)){ box.innerHTML=`<div class="simgrid"><div class="knobs"><label><span>Spot / bin size <output></output></span><input type="range" id="ssz" min="8" max="100" value="${spot}"></label>
      <div class="filters" id="spre" style="margin:0"><button data-v="8">Visium HD 8 µm</button><button data-v="16">HD 16 µm</button><button data-v="55">Visium 55 µm</button><button data-v="100">100 µm</button></div>
      <p class="note">Cells are ~12 µm apart. Each square shows the dominant cell type; faint = mixed. Mixed spots need <b>deconvolution</b> with a single-cell reference (cell2location, RCTD, Tangram) to estimate how much of each type they contain.</p></div>
      <div><div class="fig" style="min-height:300px"><svg id="srp"></svg></div><div class="stats" id="srs"></div></div></div>`;
      const s=R.$('#ssz',box), o=s.parentNode.querySelector('output'); const f=()=>o.textContent=s.value+' µm'; f(); s.oninput=()=>{spot=+s.value;f();paintRes();};
      R.$('#spre',box).onclick=e=>{const b=e.target.closest('button'); if(!b)return; spot=+b.dataset.v; s.value=spot; f(); paintRes();}; }
    const svg=R.$('#srp',box), W=svg.parentNode.clientWidth||520, sc=W/T.W, H=T.H*sc; const bins=new Map();
    T.cells.forEach(c=>{ const k=Math.floor(c.x/spot)+','+Math.floor(c.y/spot); if(!bins.has(k)) bins.set(k,[0,0,0,0]); bins.get(k)[c.t]++; });
    let g='', pure=0, tot=0, cellsIn=0; bins.forEach((v,k)=>{ const [bx,by]=k.split(',').map(Number); const n=v.reduce((a,b)=>a+b,0); const mx=Math.max(...v); const t=v.indexOf(mx); const p=mx/n; tot++; cellsIn+=n; if(p>=0.9) pure++;
      g+=`<rect x="${bx*spot*sc}" y="${by*spot*sc}" width="${spot*sc-0.6}" height="${spot*sc-0.6}" fill="${TYPES[t].c}" opacity="${0.2+0.8*Math.pow(p,2)}"/>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=H+'px'; svg.innerHTML=g;
    R.$('#srs',box).innerHTML=`<div class="stat"><b>${tot.toLocaleString()}</b><span>spots/bins with tissue</span></div><div class="stat"><b>${(cellsIn/tot).toFixed(1)}</b><span>cells per spot</span></div><div class="stat"><b>${Math.round(pure/tot*100)}%</b><span>spots ≥ 90% one type</span></div>`; };
  const paintSvg=()=>{ const box=R.$('#slb',el); if(!R.$('#ssp',box)){ box.innerHTML=`<div class="simgrid"><div class="knobs"><label>Gene expression pattern<select id="spat"><option value="zone">Tumour marker (domain)</option><option value="grad">Hypoxia gradient</option><option value="edge">Invasive-front gene</option><option value="rand">Housekeeping (no pattern)</option></select></label>
      <button id="snew">Resample expression</button><p class="note">Moran's I compares each cell's expression with its 6 nearest neighbours: I ≈ 0 for random placement, up to 1 for smooth domains. Significance from 199 permutations of expression across cells. Squidpy, SPARK-X and nnSVG test thousands of genes this way.</p></div>
      <div><div class="fig" style="min-height:300px"><svg id="ssp"></svg></div><div class="stats" id="sss"></div></div></div>`;
      R.$('#spat',box).onchange=e=>{pat=e.target.value;paintSvg();}; R.$('#snew',box).onclick=()=>{seed++;paintSvg();}; }
    const rnd=R.rng(seed*31); const n=T.cells.length;
    const val=T.cells.map(c=>{ const d=Math.hypot(c.x-210,c.y-200); let m; if(pat==='zone') m=c.t===0?4:0.3; else if(pat==='grad') m=c.t===0?Math.max(0,4-d/30):0.2; else if(pat==='edge') m=Math.abs(d-125)<35?3.5:0.3; else m=2;
      let k=0,L=Math.exp(-m),p=1; do{k++;p*=rnd();}while(p>L&&k<60); return k-1; });
    const moran=v=>{ const mu=v.reduce((a,b)=>a+b,0)/n; let num=0,den=0,Wt=0; for(let i=0;i<n;i++){ den+=(v[i]-mu)**2; T.nb[i].forEach(j=>{num+=(v[i]-mu)*(v[j]-mu);Wt++;}); } return den?(n/Wt)*num/den:0; };
    const I=moran(val); let ge=0; const perm=val.slice(); for(let r=0;r<199;r++){ for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];} if(moran(perm)>=I) ge++; }
    const pv=(ge+1)/200; const mx=Math.max(...val,1);
    const svg=R.$('#ssp',box), W=svg.parentNode.clientWidth||520, sc=W/T.W, H=T.H*sc;
    let g=''; T.cells.forEach((c,i)=>g+=`<circle cx="${c.x*sc}" cy="${c.y*sc}" r="${5.2*sc}" fill="var(--C)" opacity="${0.06+0.94*val[i]/mx}"/>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=H+'px'; svg.innerHTML=g;
    R.$('#sss',box).innerHTML=`<div class="stat"><b>${I.toFixed(3)}</b><span>Moran's I</span></div><div class="stat"><b>${pv<0.006?'< 0.005':pv.toFixed(3)}</b><span>permutation p</span></div><div class="stat"><b>${pv<0.05?'Yes':'No'}</b><span>spatially variable?</span></div>`; };
  const paint=()=>{ R.$('#slb',el).innerHTML=''; tab==='res'?paintRes():paintSvg(); };
  R.$('#slt',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; tab=b.dataset.t; R.$$('#slt button',el).forEach(x=>x.classList.toggle('on',x===b)); paint();};
  paint(); let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>tab==='res'?paintRes():paintSvg(),150);}); ro.observe(el); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'spatialtx', title:'Spatial transcriptomics', short:'Spatial transcriptomics', track:'Transcriptomics', color:'var(--C)', level:'Intermediate → advanced', time:'≈ 5 hours', hero:'spatialhero',
 tagline:'Measure gene expression without losing where cells are: capture-based and imaging-based platforms, segmentation, deconvolution, spatial domains, spatially variable genes and cell–cell neighbourhoods.',
 overview:`<p>Single-cell RNA-seq dissociates tissue and throws away location. <b>Spatial transcriptomics</b> keeps it: which cells sit next to which, how expression changes across a tumour boundary or a lymph-node follicle, and where signalling partners meet. Nature Methods named it Method of the Year 2020, and platforms have moved from 55 µm spots to sub-cellular imaging of thousands of genes since.</p>
 <p>Two families dominate. <b>Sequencing-based</b> methods (10x Visium/Visium HD, Stereo-seq, Slide-seq) capture polyadenylated RNA onto spatially barcoded surfaces — whole transcriptome, resolution set by the spot size. <b>Imaging-based</b> methods (10x Xenium, Vizgen MERSCOPE, Bruker CosMx) image targeted probes cycle by cycle — sub-cellular resolution, hundreds to thousands of genes, but cells must be <b>segmented</b>. Analyses borrow heavily from single-cell RNA-seq, then add space.</p>`,
 objectives:['Compare sequencing- and imaging-based platforms by resolution, genes and tissue type','Process Visium with Space Ranger and Xenium with Xenium Ranger','Segment cells and judge segmentation quality','Deconvolve spots with a single-cell reference','Find spatial domains and spatially variable genes','Analyse neighbourhoods and cell–cell communication in space'],
 concepts:[
  {title:'Platforms: resolution versus genes',anim:'sptech',caption:'Every platform trades spatial resolution, gene coverage, sensitivity, area and cost.',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Question</th><th>Good fit</th></tr></thead><tbody>
  <tr><td>Unbiased discovery across a tissue, FFPE archives</td><td>Visium / Visium HD (probe-based, whole transcriptome)</td></tr>
  <tr><td>Single-cell maps of known cell types, cell–cell contacts</td><td>Xenium, MERSCOPE, CosMx with a designed or 5k panel</td></tr>
  <tr><td>Deep profiles of selected regions (e.g. tumour vs stroma)</td><td>GeoMx DSP (regions of interest)</td></tr>
  <tr><td>Large tissue areas, embryos, at sub-cellular bins</td><td>Stereo-seq</td></tr>
  <tr><td>Protein and RNA together</td><td>CosMx protein panels, Visium CytAssist with antibodies; see the spatial proteomics module</td></tr></tbody></table></div>
  <p>Plan the experiment around tissue: section thickness (5–10 µm), RNA quality (DV200 for FFPE), the capture area (6.5 mm Visium, ~1 cm² Xenium), and the number of sections — one section per donor is not a replicate design.</p>`},
  {title:'From raw data to a spatial count matrix',html:`<p><b>Visium.</b> Space Ranger aligns the H&amp;E (or IF) image to the slide fiducials, assigns spots under tissue, and counts UMIs per spot from the spatial barcodes, producing a matrix plus spot coordinates and image scale factors. Visium HD outputs 2 µm squares binned to 8 and 16 µm, and (from Space Ranger 4) nucleus-guided cell segmentation.</p>
  <p><b>Xenium/MERSCOPE/CosMx.</b> On-instrument decoding yields a table of transcripts (gene, x, y, z, quality) plus DAPI and membrane images. Cells are segmented and transcripts assigned to them; the output is a cell × gene matrix, cell polygons and a <code>.zarr</code>/<code>SpatialData</code> object.</p>
  <p><b>SpatialData</b> (scverse) and <b>sopa</b> (QuaDBio's technology-invariant pipeline) store images, shapes, points and tables together and run segmentation at scale across Xenium, MERSCOPE, CosMx, PhenoCycler and more.</p>`},
  {title:'Segmentation: the hidden first analysis',html:`<p>For imaging data, which transcripts belong to which cell is decided by segmentation, and every downstream result inherits its errors.</p>
  <ul><li><b>Nucleus expansion</b> (DAPI + expand by a few µm): simple, mis-assigns transcripts at cell borders.</li>
  <li><b>Image-based deep learning</b>: Cellpose, StarDist, Mesmer on nuclear + membrane stains.</li>
  <li><b>Transcript-based</b>: Baysor, Proseg, ProSeg-style models use the transcripts' own co-occurrence to draw cell boundaries — better when membrane stains are weak.</li>
  <li><b>Check it:</b> overlay polygons on the image; look for "doublet-like" cells co-expressing markers of neighbours (e.g. epithelial + immune); compare transcripts per cell and fraction of transcripts assigned to cells.</li></ul>`},
  {title:'Deconvolution and mapping',html:`<p>A 55 µm spot holds several cells, so its profile is a mixture (try the lab). <b>Deconvolution</b> estimates cell-type abundances per spot from a single-cell reference of the same tissue: <b>cell2location</b> (Bayesian, absolute abundances), <b>RCTD</b> (Poisson model with platform effects), <b>CARD</b> (adds spatial correlation), <b>Tangram</b> and <b>Seurat anchors</b> (map single cells onto space). Results are only as good as the reference: missing cell types in the reference are forced onto the ones you have.</p>
  <p>For imaging data, label cells directly by clustering or by label transfer from scRNA-seq (e.g. QuaDBio's cellmapper, scANVI); spatial context helps resolve ambiguous labels.</p>`},
  {title:'Spatial domains and spatially variable genes',html:`<p><b>Spatial domains</b> are regions of coherent expression (cortical layers, tumour core vs margin). Methods smooth expression over neighbours before clustering: <b>BANKSY</b> (augments each cell with its neighbourhood average), SpaGCN and GraphST (graph neural networks), BayesSpace (spot sub-clustering).</p>
  <p><b>Spatially variable genes</b> (SVGs) are genes whose expression depends on location. Moran's I (Squidpy), SPARK-X, nnSVG and Hotspot test it. Expression of a cell-type marker is automatically spatially variable if the cell type clusters — ask whether a gene varies <i>within</i> a cell type across space to find niche-driven programmes.</p>`},
  {title:'Neighbourhoods and communication',html:`<ul><li><b>Neighbourhood enrichment</b>: are T cells next to tumour cells more often than chance? Squidpy's <code>nhood_enrichment</code> permutes labels; co-occurrence across distances shows exclusion vs infiltration.</li>
  <li><b>Cellular niches</b>: cluster each cell's neighbourhood composition into recurring microenvironments (e.g. tertiary lymphoid structures).</li>
  <li><b>Cell–cell communication</b>: ligand–receptor scores restricted to cells within signalling distance (COMMOT, CellChat v2 spatial, LIANA+). Spatial proximity strongly reduces the false positives of dissociated-cell inference.</li>
  <li><b>Statistics</b>: as in single-cell, the replicate is the donor/section. Compare niches and compositions across conditions at that level.</li></ul>`}
 ],
 workflow:{title:'Visium HD / Xenium analysis',steps:[
  {phase:'wet',name:'Tissue & section QC',tools:'H&E, DV200',in:'FFPE / fresh-frozen block',out:'Sections on slide',what:'Choose the region, cut sections, check RNA quality and morphology.',qc:'DV200 > 30–50% for FFPE; intact morphology.'},
  {phase:'wet',name:'Assay',tools:'Visium HD / Xenium',in:'Sections on slide',out:'Library or imaging run',what:'Probe hybridisation, capture or cyclic imaging; record image metadata.'},
  {phase:'raw',name:'Sequence or decode',tools:'NovaSeq / on-instrument',in:'Library or imaging run',out:'FASTQ / transcripts.parquet',what:'Sequencing of spatial barcodes + cDNA, or decoded transcript coordinates.'},
  {phase:'pre',name:'Spatial count matrix',tools:'Space Ranger, Xenium Ranger',in:'FASTQ / transcripts.parquet',out:'Matrix + coordinates',what:'Image registration, barcode-to-location mapping, UMI counting or transcript-to-cell assignment.',cmd:'spaceranger count --id=HD1 --transcriptome=refdata-gex-GRCh38-2024-A \\\n  --probe-set=Visium_Human_Transcriptome_Probe_Set_v2.0_GRCh38-2024-A.csv \\\n  --fastqs=fastq/ --cytaimage=cyta.tif --image=he.tif --slide=H1-XXXX --area=A1',qc:'Reads under tissue, UMIs per bin/cell, saturation.'},
  {phase:'pre',name:'Cell segmentation',tools:'Cellpose, Baysor, Proseg, sopa',in:'Matrix + coordinates',out:'Cell polygons',what:'Draw cell boundaries and reassign transcripts (imaging, Visium HD).',qc:'Transcripts assigned to cells; mixed-marker cells.'},
  {phase:'qc',name:'Spot / cell QC',tools:'Scanpy, Seurat',in:'Cell polygons',out:'Filtered object',what:'Remove low-count spots/cells, off-tissue bins, damaged areas; check spatial QC maps.'},
  {phase:'core',name:'Normalise, embed, cluster',tools:'Scanpy, Seurat',in:'Filtered object',out:'Clusters',what:'As for scRNA-seq (normalise, PCA, neighbours, Leiden), then view clusters in space.'},
  {phase:'core',name:'Deconvolve or annotate',tools:'cell2location, RCTD, label transfer',in:'Clusters',out:'Cell-type map',what:'Estimate cell-type proportions per spot or label single cells using a matched scRNA-seq reference.'},
  {phase:'core',name:'Spatial domains',tools:'BANKSY, SpaGCN',in:'Cell-type map',out:'Domains',what:'Cluster with neighbourhood information to find tissue regions.'},
  {phase:'down',name:'Spatially variable genes',tools:'Squidpy, SPARK-X, nnSVG',in:'Domains',out:'SVG list',what:'Test genes for spatial autocorrelation, ideally within cell types.'},
  {phase:'down',name:'Neighbourhoods & communication',tools:'Squidpy, COMMOT, LIANA+',in:'SVG list',out:'Niches, L–R pairs',what:'Neighbourhood enrichment, niche clustering, distance-restricted ligand–receptor analysis.'},
  {phase:'out',name:'Compare & share',tools:'SpatialData, Xenium Explorer, napari',in:'Niches, L–R pairs',out:'Figures, .zarr',what:'Compare niches across donors and conditions; share interactive objects.'}]},
 codeIntro:'Python with the scverse stack (Scanpy, Squidpy, SpatialData). Seurat v5 offers equivalent functions in R.',
 code:[
  {title:'Load Visium HD and explore in Squidpy',lang:'python',code:'import scanpy as sc, squidpy as sq\nadata = sc.read_visium("HD1/outs/binned_outputs/square_016um")   # 16 µm bins\nsc.pp.calculate_qc_metrics(adata, inplace=True)\nadata = adata[adata.obs.total_counts > 50].copy()\nadata.layers["counts"] = adata.X.copy()\nsc.pp.normalize_total(adata); sc.pp.log1p(adata)\nsc.pp.highly_variable_genes(adata, n_top_genes=3000)\nsc.pp.pca(adata); sc.pp.neighbors(adata); sc.tl.leiden(adata, resolution=0.6)\nsq.pl.spatial_scatter(adata, color="leiden", size=1.2)'},
  {title:'Spatial statistics',lang:'python',code:'sq.gr.spatial_neighbors(adata, coord_type="grid", n_neighs=6)\nsq.gr.spatial_autocorr(adata, mode="moran", n_perms=100, n_jobs=8)\nadata.uns["moranI"].head(10)                      # top spatially variable genes\n\nsq.gr.nhood_enrichment(adata, cluster_key="leiden")\nsq.pl.nhood_enrichment(adata, cluster_key="leiden")\nsq.gr.co_occurrence(adata, cluster_key="leiden")'},
  {title:'Xenium with SpatialData',lang:'python',code:'import spatialdata_io, spatialdata as sd, spatialdata_plot\nsdata = spatialdata_io.xenium("xenium_output/")\nprint(sdata)                       # images, shapes (cells, nuclei), points (transcripts), table\nadata = sdata.tables["table"]\nsc.pp.filter_cells(adata, min_counts=20)\nsdata.pl.render_images("morphology_focus").pl.render_shapes("cell_boundaries", color="leiden").pl.show()'},
  {title:'Deconvolve Visium spots with cell2location',lang:'python',code:'import cell2location as c2l\n# 1) reference signatures from annotated scRNA-seq\nc2l.models.RegressionModel.setup_anndata(ref, batch_key="donor", labels_key="celltype")\nreg = c2l.models.RegressionModel(ref); reg.train(max_epochs=250)\nref = reg.export_posterior(ref)\ninf_aver = ref.varm["means_per_cluster_mu_fg"]\n# 2) map onto spots\nc2l.models.Cell2location.setup_anndata(vis)\nmod = c2l.models.Cell2location(vis, cell_state_df=inf_aver, N_cells_per_location=8)\nmod.train(max_epochs=20000)\nvis = mod.export_posterior(vis)'},
  {title:'Run sopa on any imaging platform',lang:'bash',code:'pip install sopa\nsopa convert xenium_output/ --technology xenium\nsopa segmentation cellpose sample.zarr --channels DAPI --diameter 35\nsopa resolve cellpose sample.zarr\nsopa aggregate sample.zarr\nsopa explorer write sample.zarr     # view in Xenium Explorer'}],
 sim:'spatialLab', simTitle:'Lab: resolution, mixing and spatial genes', simIntro:'A simulated tumour section of about 1,600 cells. Tab 1: change the spot size from Visium HD bins to 100 µm spots and watch spots become mixtures. Tab 2: pick a gene pattern and test it with Moran\'s I and a permutation test.',
 sims:{spatialLab}, anims:{spatialhero,sptech},
 pitfalls:[
  {t:'Treating spots as cells',d:'A 55 µm spot is a mixture. Deconvolve before saying a cell type "expresses" a gene in a region.'},
  {t:'Trusting segmentation blindly',d:'Mis-assigned transcripts create fake co-expression at cell borders. Inspect polygons on the image.'},
  {t:'Panel bias',d:'Imaging panels only see the genes you chose. Clusters and SVGs are limited to them; plan panels with a single-cell reference.'},
  {t:'One section per condition',d:'Sections from one donor are technical replicates. Compare conditions across donors.'},
  {t:'Diffusion and lateral spread',d:'RNA can drift a few µm during capture, smearing sharp boundaries; check with known sharp markers.'},
  {t:'Ignoring tissue artefacts',d:'Folds, tears, bubbles and edge effects show as spatial "patterns". Mask them before analysis.'}],
 practice:{intro:'Spatial data adds a coordinate and a great deal of confounding: every technology trades resolution against gene panel, and every spot or cell carries signal from its neighbours.',dos:['<b>State the technology\'s resolution honestly</b> — Visium spots contain several cells; imaging-based methods are single-cell but panel-limited.','<b>Deconvolve or map cell types for spot-based data</b> (cell2location, RCTD, SPOTlight) rather than annotating spots as cell types.','<b>Model spatial autocorrelation</b> in any statistical test; neighbouring spots are not independent.','<b>Register and QC the image</b> alongside the expression — tissue folds, detachment and out-of-focus regions produce artefacts.','<b>Use spatially aware methods for domain detection</b> (BayesSpace, SpaGCN, GraphST) rather than clustering expression alone.','<b>Report probe panel and version</b> for targeted platforms.','<b>Validate a key spatial claim with imaging</b> (RNAscope, immunofluorescence).'],donts:['<b>Don\'t treat a Visium spot as a cell.</b>','<b>Don\'t run standard differential expression between regions without spatial correction</b> — p-values will be far too small.','<b>Don\'t interpret ligand–receptor \'interactions\' from co-expression</b> as physical signalling without spatial proximity and ideally perturbation.','<b>Don\'t ignore lateral diffusion and optical crowding</b> in imaging-based methods; segmentation errors assign transcripts to the wrong cell.','<b>Don\'t compare gene detection across platforms</b> with different panels.','<b>Don\'t analyse one tissue section and generalise</b> — sections vary.'],recovery:[{s:'A region shows uniformly low counts',c:'Tissue damage, detachment, or poor permeabilisation.',f:'Check the H&E image; mask the region rather than interpreting it.'},{s:'Spot clusters follow the capture-area edges',c:'Edge effects in permeabilisation or hybridisation.',f:'Exclude edge spots or include position as a covariate.'},{s:'Everything is significantly differentially expressed between two regions',c:'Spatial autocorrelation treated as independence.',f:'Use spatially aware tests or aggregate to independent units (sections, animals).'},{s:'Cell-type map shows a type in an anatomically impossible location',c:'Deconvolution reference missing that region\'s cell types, or spot bleed.',f:'Check the reference covers the tissue; inspect the raw marker expression at those spots.'},{s:'Segmentation assigns transcripts to the wrong cells in dense tissue',c:'Nuclear segmentation expanded naively into cytoplasm.',f:'Use a transcript-aware segmentation method (Baysor, proseg) and report the fraction of unassigned transcripts.'}],rules:'<b>Resolution, autocorrelation and segmentation.</b> Every spatial claim must survive all three.'},
 quiz:[
  {q:'Which statement about a 55 µm Visium spot is true?',o:['It captures exactly one cell','It usually captures a mixture of 1–10 cells','It captures only nuclei','It measures 300 genes'],a:1,why:'Spot profiles are mixtures, hence deconvolution.'},
  {q:'What must imaging-based data go through that Visium spots do not?',o:['Demultiplexing','Cell segmentation to assign transcripts to cells','Adapter trimming','Pseudo-alignment'],a:1,why:'Transcript coordinates have to be assigned to segmented cells.'},
  {q:'Moran\'s I near 0 for a gene means…',o:['It is highly expressed','Its expression shows no spatial autocorrelation','It is a marker gene','It failed QC'],a:1,why:'I near 0 = neighbours are no more similar than random cells.'},
  {q:'What does cell2location need besides the Visium data?',o:['A Hi-C map','A single-cell reference of the same tissue with cell-type labels','A protein panel','A long-read assembly'],a:1,why:'Reference signatures define what each cell type looks like.'},
  {q:'Why are ligand–receptor results more trustworthy with spatial data?',o:['More genes are measured','Interactions can be restricted to cells close enough to signal','Spatial data has no noise','It uses proteins'],a:1,why:'Proximity removes many impossible pairings inferred from dissociated cells.'},
  {q:'Which method adds neighbourhood expression to each cell before clustering to find domains?',o:['DESeq2','BANKSY','MACS3','Harmony'],a:1,why:'BANKSY augments features with neighbourhood averages.'}],
 resources:[
  {t:'sopa (QuaDBio)',u:'https://github.com/quadbio/sopa',d:'technology-invariant spatial omics pipeline'},
  {t:'Squidpy',u:'https://squidpy.readthedocs.io/',d:'spatial statistics in Python'},
  {t:'SpatialData',u:'https://spatialdata.scverse.org/',d:'unified spatial omics data format'},
  {t:'Single-cell best practices — spatial chapters',u:'https://www.sc-best-practices.org/',d:'deconvolution, domains, SVGs'},
  {t:'cell2location',u:'https://cell2location.readthedocs.io/',d:'spot deconvolution'},
  {t:'nf-core/spatialvi',u:'https://nf-co.re/spatialvi',d:'Visium pipeline'},
  {t:'Seurat spatial vignettes',u:'https://satijalab.org/seurat/',d:'Visium, Visium HD, Xenium in R'}]
});
})();
