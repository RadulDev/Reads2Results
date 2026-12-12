/* Module: Spatial proteomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const MK=['PanCK','CD3','CD8','CD20','CD68'];
const MC={PanCK:'#f2b632',CD3:'#5b9bff',CD8:'#ff6b6b',CD20:'#3ccf7c',CD68:'#c77dff'};

/* ---- hero: cyclic immunofluorescence ---- */
function cyclic(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(5); let t=0;
  const cells=Array.from({length:70},()=>({x:40+rnd()*300,y:60+rnd()*250,m:Math.floor(rnd()*5)}));
  const cyc=[['DAPI','PanCK','CD3'],['DAPI','CD8','CD20'],['DAPI','CD68','Ki67']];
  const draw=()=>{ const k=Math.floor(t/2600)%4, ph=(t%2600)/2600; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Stain → image → remove signal → repeat: dozens of markers on one section</text>`;
    g+=`<rect x="30" y="50" width="320" height="270" rx="12" fill="#0d1114"/>`;
    cells.forEach(c=>{ g+=`<circle cx="${c.x}" cy="${c.y}" r="5" fill="#3d5afe" opacity=".55"/>`; if(k<3){ const mk=cyc[k][1+(c.m%2)]; const show=(c.m===k||c.m===k+2)&&ph<0.75; if(show&&MC[mk]) g+=`<circle cx="${c.x}" cy="${c.y}" r="10" fill="none" stroke="${MC[mk]}" stroke-width="3.5" opacity="${ph<0.6?1:1-(ph-0.6)*6}"/>`; } });
    g+=`<text x="190" y="340" text-anchor="middle" font-size="12.5" fill="var(--mute)">${k<3?`cycle ${k+1}: ${cyc[k].join(' + ')} — ${ph<0.6?'imaging':'signal removed'}`:'all cycles registered on DAPI → one multiplex image'}</text>`;
    for(let i=0;i<6;i++){ const done=i<(k>=3?6:(k*2+(ph>0.5?2:0))); g+=`<rect x="${430+i*14}" y="${80+i*24}" width="220" height="150" rx="10" fill="${done?['#5b9bff','#f2b632','#ff6b6b','#3ccf7c','#c77dff','#9aa8ad'][i]:'var(--panel2)'}" opacity="${done?.22:.5}" stroke="var(--line)"/>`; }
    ['DAPI','PanCK','CD3','CD8','CD20','CD68'].forEach((m,i)=>g+=`<text x="${660+i*14-70}" y="${100+i*24}" font-size="12.5" fill="var(--ink)" font-weight="600">${m}</text>`);
    g+=`<text x="440" y="330" font-size="12.5" fill="var(--mute)">CODEX/PhenoCycler: 40–100 markers via DNA-barcoded antibodies</text><text x="440" y="350" font-size="12.5" fill="var(--mute)">IMC / MIBI: metal-tagged antibodies read by mass spectrometry</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- segmentation ---- */
function segment(el){
  const svg=stage(el,'0 0 800 300',260); let ph=0; const rnd=R.rng(8);
  const nuc=Array.from({length:22},(_,i)=>({x:60+(i%6)*62+rnd()*20,y:70+Math.floor(i/6)*58+rnd()*14,r:12+rnd()*6}));
  const PH=['1. Nuclear stain (DAPI)','2. Deep-learning model finds nuclei (Mesmer, Cellpose, StarDist)','3. Expand to cell boundary using a membrane stain','4. Mean intensity of every marker per cell → cell × marker table'];
  const draw=()=>{ let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${PH[ph]}</text><rect x="30" y="44" width="420" height="240" rx="10" fill="#0d1114"/>`;
    nuc.forEach((n,i)=>{ if(ph>=2) g+=`<circle cx="${n.x}" cy="${n.y}" r="${n.r+11}" fill="none" stroke="#3ccf7c" stroke-width="1.5"/>`; g+=`<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="#3d5afe" opacity="${ph>=1?.45:.85}"/>`; if(ph>=1) g+=`<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="none" stroke="#fff" stroke-width="1.5"/>`; });
    if(ph>=3){ g+=`<g font-size="12.5" font-family="JetBrains Mono, monospace"><text x="480" y="70" fill="var(--mute)">cell   PanCK   CD3   CD8</text>`; [0,1,2,3,4,5,6].forEach(i=>{ g+=`<text x="480" y="${96+i*24}" fill="var(--ink)">${String(i+1).padEnd(6)} ${(rnd()*3).toFixed(2).padStart(5)}  ${(rnd()*3).toFixed(2).padStart(5)} ${(rnd()*3).toFixed(2).padStart(5)}</text>`; }); g+=`</g>`; }
    else g+=`<text x="480" y="120" font-size="13" fill="var(--mute)">Touching cells, uneven stains and</text><text x="480" y="140" font-size="13" fill="var(--mute)">3-D cells cut into a 2-D section make</text><text x="480" y="160" font-size="13" fill="var(--mute)">segmentation the largest source of</text><text x="480" y="180" font-size="13" fill="var(--mute)">error in spatial proteomics.</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{ph=(ph+1)%4;draw();},reset:()=>{ph=0;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2800){acc=0;ph=(ph+1)%4;draw();} });
}

/* ---- lab: gating + neighbourhoods ---- */
let SP=null;
function makeTissue(){ if(SP) return SP; const rnd=R.rng(91); const cells=[]; const W=600,H=400;
  for(let y=7;y<H;y+=13) for(let x=7+((y/13)%2)*6;x<W;x+=13){ const px=x+(rnd()-.5)*6, py=y+(rnd()-.5)*6; const d=Math.hypot(px-200,py-190)-115; const tls=Math.hypot(px-470,py-110)<55; let t;
    if(d<0) t=rnd()<0.88?'Tumour':rnd()<0.6?'CD8 T':'Macrophage';
    else if(tls) t=rnd()<0.6?'B cell':rnd()<0.6?'CD4 T':'CD8 T';
    else if(d<50) t=rnd()<0.3?'CD8 T':rnd()<0.4?'Macrophage':rnd()<0.4?'CD4 T':'Stroma';
    else t=rnd()<0.7?'Stroma':rnd()<0.5?'Macrophage':rnd()<0.6?'CD4 T':'CD8 T';
    cells.push({x:px,y:py,t}); }
  const pos={Tumour:['PanCK'],'CD8 T':['CD3','CD8'],'CD4 T':['CD3'],'B cell':['CD20'],Macrophage:['CD68'],Stroma:[]};
  cells.forEach(c=>{ c.raw={}; MK.forEach(m=>{ const on=pos[c.t].includes(m); c.raw[m]=on?Math.exp(3.2+R.gauss(rnd)*0.55):Math.exp(0.6+R.gauss(rnd)*0.7); }); });
  /* lateral spillover: a fraction of neighbours' signal */
  cells.forEach(c=>{ c.sp={}; MK.forEach(m=>c.sp[m]=0); }); cells.forEach((c,i)=>{ for(let j=Math.max(0,i-60);j<Math.min(cells.length,i+60);j++){ if(i===j) continue; const o=cells[j]; if(Math.hypot(c.x-o.x,c.y-o.y)<15) MK.forEach(m=>c.sp[m]+=o.raw[m]*0.12); } });
  cells.forEach(c=>{ c.v={}; MK.forEach(m=>c.v[m]=Math.asinh((c.raw[m]+c.sp[m])/5)); });
  SP={W,H,cells}; return SP; }
function phenoLab(el){
  const T=makeTissue(); const th={PanCK:1.6,CD3:1.6,CD8:1.6,CD20:1.6,CD68:1.6}; let radius=25, seed=1;
  el.innerHTML=`<div class="simgrid"><div class="knobs">${MK.map(m=>`<label><span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${MC[m]};margin-right:6px"></i>${m} positive above</span> <output></output></span><input type="range" data-m="${m}" min="0.2" max="3.5" step="0.05" value="${th[m]}"></label><svg class="hist" data-h="${m}" height="34" style="width:100%"></svg>`).join('')}
   <label><span>Neighbourhood radius <output></output></span><input type="range" id="prad" min="10" max="60" value="${radius}"></label>
   <p class="note">Intensities are arcsinh-transformed (cofactor 5). Signal from neighbouring cells "spills" into each cell — the bump just right of the negative peak. Gating order: PanCK → tumour; CD3 (CD8±) → T cells; CD20 → B; CD68 → macrophage; else stroma.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="pmap"></svg></div><div class="stats" id="pst"></div><div class="verdict" id="pv"></div></div></div>`;
  const truthCol={Tumour:'var(--T)','CD8 T':'var(--C)','CD4 T':'#1aa7a0','B cell':'var(--A)',Macrophage:'#8e6bd8',Stroma:'var(--line)'};
  const assign=c=>{ const v=c.v; const p=m=>v[m]>th[m]; if(p('PanCK')) return 'Tumour'; if(p('CD3')) return p('CD8')?'CD8 T':'CD4 T'; if(p('CD20')) return 'B cell'; if(p('CD68')) return 'Macrophage'; return 'Stroma'; };
  const paint=()=>{ R.$$('input[data-m]',el).forEach(i=>{ th[i.dataset.m]=+i.value; i.parentNode.querySelector('output').textContent=(+i.value).toFixed(2); });
    radius=+R.$('#prad',el).value; R.$('#prad',el).parentNode.querySelector('output').textContent=radius+' µm';
    MK.forEach(m=>{ const s=R.$(`svg[data-h="${m}"]`,el); const W=s.clientWidth||260; const b=new Array(40).fill(0); T.cells.forEach(c=>{ const i=Math.min(39,Math.floor(c.v[m]/4*40)); b[i]++; }); const mx=Math.max(...b);
      s.setAttribute('viewBox',`0 0 ${W} 34`); s.innerHTML=b.map((n,i)=>`<rect x="${i*W/40}" y="${32-n/mx*30}" width="${W/40-1}" height="${n/mx*30}" fill="${i/40*4>th[m]?MC[m]:'var(--line)'}"/>`).join('')+`<line x1="${th[m]/4*W}" x2="${th[m]/4*W}" y1="0" y2="34" stroke="var(--ink)" stroke-width="1.5"/>`; });
    const lab=T.cells.map(assign); const svg=R.$('#pmap',el), W=svg.parentNode.clientWidth||520, sc=W/T.W, H=T.H*sc;
    let g=''; T.cells.forEach((c,i)=>g+=`<circle cx="${c.x*sc}" cy="${c.y*sc}" r="${5.6*sc}" fill="${truthCol[lab[i]]}" ${lab[i]!==c.t?'stroke="var(--ink)" stroke-width="1.4"':''}/>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=H+'px'; svg.innerHTML=g;
    const acc=lab.filter((l,i)=>l===T.cells[i].t).length/lab.length;
    /* CD8 near tumour: observed vs permuted */
    const tum=T.cells.filter((c,i)=>lab[i]==='Tumour'); const near=c=>tum.some(t=>Math.abs(t.x-c.x)<radius&&Math.hypot(t.x-c.x,t.y-c.y)<radius);
    const nearMask=T.cells.map(c=>near(c)); const cd8=lab.map(l=>l==='CD8 T'); const nC=cd8.filter(Boolean).length;
    const obs=cd8.filter((x,i)=>x&&nearMask[i]).length/Math.max(1,nC);
    const nonTum=lab.map((l,i)=>l!=='Tumour'?i:-1).filter(i=>i>=0); const rnd=R.rng(seed); let exp=0, ge=0; const P=200;
    for(let r=0;r<P;r++){ let hit=0; for(let k=0;k<nC;k++){ const i=nonTum[Math.floor(rnd()*nonTum.length)]; if(nearMask[i]) hit++; } const f=hit/Math.max(1,nC); exp+=f; if(f>=obs) ge++; } exp/=P;
    const counts={}; lab.forEach(l=>counts[l]=(counts[l]||0)+1);
    R.$('#pst',el).innerHTML=`<div class="stat"><b>${Math.round(acc*100)}%</b><span>cells labelled correctly</span></div><div class="stat"><b>${counts['CD8 T']||0}</b><span>CD8 T cells called</span></div><div class="stat"><b>${Math.round(obs*100)}% vs ${Math.round(exp*100)}%</b><span>CD8 near tumour: observed vs random</span></div><div class="stat"><b>${(ge+1)/(P+1)<0.01?'< 0.01':((ge+1)/(P+1)).toFixed(2)}</b><span>permutation p</span></div>`;
    let v=''; const tooLow=MK.filter(m=>th[m]<1.0), tooHigh=MK.filter(m=>th[m]>2.6);
    if(tooLow.length) v+=`<b>${tooLow.join(', ')} gate too low:</b> spillover from neighbours is called positive — outlined cells are mislabelled, often tumour cells next to T cells or vice versa. `;
    if(tooHigh.length) v+=`<b>${tooHigh.join(', ')} gate too high:</b> dim but real positives are lost. `;
    if(!v) v=`Gates sit between the negative and positive peaks. CD8 T cells are ${obs>exp?'enriched':'depleted'} around tumour cells compared with random placement — an "${obs>exp?'infiltrated':'excluded'}" pattern at ${radius} µm.`;
    R.$('#pv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,120);}); ro.observe(el); R.onCleanup(()=>ro.disconnect()); paint();
}

R.register({
 id:'spatialprot', title:'Spatial proteomics', short:'Spatial proteomics', track:'Proteomics & metabolomics', color:'var(--T)', level:'Intermediate → advanced', time:'≈ 4 hours', hero:'cyclic',
 tagline:'Image dozens of proteins on one tissue section, turn pixels into single cells, phenotype them, and measure how cells organise into neighbourhoods — plus laser-microdissection proteomics with mass spectrometry.',
 overview:`<p>Proteins are the functional readout and the clinical language of pathology. <b>Spatial proteomics</b> measures many of them in place, at single-cell resolution, on standard FFPE sections. Two routes exist:</p>
 <ul><li><b>Highly multiplexed imaging</b> with antibodies: cyclic immunofluorescence (CODEX/PhenoCycler, CyCIF, COMET, MACSima), and mass-spectrometry imaging of metal-tagged antibodies (Imaging Mass Cytometry, MIBI). 30–100 markers, sub-cellular resolution.</li>
 <li><b>Mass-spectrometry proteomics of regions or cells</b>: laser microdissection followed by ultra-sensitive LC-MS (Deep Visual Proteomics) measures thousands of proteins without antibodies, guided by images and AI-based cell selection.</li></ul>
 <p>For imaging data, the analysis is image processing → segmentation → single-cell phenotyping → spatial statistics. It shares its downstream tools with spatial transcriptomics (SpatialData, Squidpy, sopa), and its upstream steps with digital pathology.</p>`,
 objectives:['Compare cyclic IF, IMC/MIBI and Deep Visual Proteomics','Design and validate an antibody panel','Process images: illumination correction, stitching, registration, background subtraction','Segment cells and extract per-cell marker intensities','Phenotype cells by gating and clustering with transformed intensities','Quantify neighbourhoods, interactions and cellular niches'],
 concepts:[
  {title:'Technologies',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Platform</th><th>Readout</th><th>Markers</th><th>Resolution</th><th>Notes</th></tr></thead><tbody>
  <tr><td>CODEX / PhenoCycler-Fusion</td><td>DNA-barcoded antibodies, fluorescent reporters in cycles</td><td>40–100+</td><td>~0.5 µm</td><td>Whole slides, fast</td></tr>
  <tr><td>CyCIF, COMET, MACSima, Orion</td><td>Iterative staining/bleaching or one-shot spectral IF</td><td>20–60+</td><td>~0.3–0.5 µm</td><td>Standard antibodies</td></tr>
  <tr><td>Imaging Mass Cytometry (Hyperion)</td><td>Metal tags, laser ablation, CyTOF</td><td>~40</td><td>1 µm</td><td>No autofluorescence; slower, small areas</td></tr>
  <tr><td>MIBI-TOF</td><td>Metal tags, ion beam, TOF MS</td><td>~40</td><td>down to 0.3 µm</td><td>High sensitivity</td></tr>
  <tr><td>Deep Visual Proteomics</td><td>Laser microdissection + LC-MS</td><td>3,000–5,000 proteins</td><td>Pools of 100–1,000 cells</td><td>Unbiased, no antibodies</td></tr>
  <tr><td>GeoMx DSP protein / CosMx protein</td><td>Oligo-tagged antibodies, regions or cells</td><td>~60–70</td><td>Region / cell</td><td>RNA + protein workflows</td></tr></tbody></table></div>
  <p><b>Panel design</b> is the first analysis: lineage markers (CD45, CD3, CD8, CD4, CD20, CD68, PanCK, αSMA), functional states (Ki67, PD-1, PD-L1, GZMB, HLA-DR), structure (collagen, CD31) and segmentation stains (DAPI/histone + a pan-membrane marker). Validate every antibody on control tissue and titrate; bright channels for rare markers.</p>`},
  {title:'From raw images to clean channels',html:`<ol><li><b>Illumination correction</b> (BaSiC) flattens uneven tile brightness.</li><li><b>Stitching and registration</b> (ASHLAR) aligns tiles and aligns cycles on the DAPI channel; sub-pixel errors create artefactual "co-expression".</li><li><b>Background subtraction</b> using blank cycles or autofluorescence channels.</li><li><b>QC</b>: tissue loss across cycles, focus, saturation, antibody stain patterns compared with expected morphology.</li></ol>
  <p><b>MCMICRO</b> (a Nextflow pipeline) chains these steps with segmentation and quantification; <b>sopa</b> and <b>SpatialData</b> handle PhenoCycler, MACSima and Hyperion data alongside spatial transcriptomics.</p>`},
  {title:'Segmentation and quantification',anim:'segment',caption:'Nuclei are found first, then expanded or bounded by a membrane stain; every marker is summarised per cell.',html:`<p><b>Mesmer</b> (DeepCell), <b>Cellpose</b> and <b>StarDist</b> are the standard models; give them nuclear + membrane channels. The output mask lets you compute per-cell mean intensities, morphology (area, eccentricity) and centroid coordinates.</p>
  <p><b>Spillover</b> from touching cells is unavoidable in 2-D sections: a T cell pressed against a tumour cell picks up some cytokeratin signal. Mitigate with careful segmentation, using nuclear or membrane compartments appropriate to each marker, and spillover correction (e.g. REDSEA for MIBI/IMC).</p>`},
  {title:'Transformation, normalisation and phenotyping',html:`<ul><li><b>Transform</b> intensities with arcsinh (cofactor ~5 for IMC counts, larger for fluorescence) or log, then clip extreme values at the 99th–99.9th percentile.</li>
  <li><b>Normalise</b> across slides carefully: staining varies by batch. Per-marker z-scores or reference-tissue controls help; never normalise away real biological differences.</li>
  <li><b>Gating</b>: hierarchical thresholds per marker (like flow cytometry) — transparent and robust; use the lab below. Tools: CyLinter (QC), scimap (gating), Gater.</li>
  <li><b>Clustering</b>: Leiden/FlowSOM on marker intensities, then annotate clusters; or knowledge-guided probabilistic assignment (Astir, CELESTA) which also use spatial context.</li>
  <li>Validate by overlaying phenotypes on the images — the single most important QC step.</li></ul>`},
  {title:'Spatial analysis',html:`<ul><li><b>Densities and distances</b>: cells per mm² per region; distance from each CD8 T cell to the nearest tumour cell (infiltrated, excluded, desert immune phenotypes).</li>
  <li><b>Neighbourhood enrichment / interactions</b>: are two types adjacent more than chance? Compare with permutations that shuffle labels while keeping positions (Squidpy, histoCAT, scimap). The lab does this for CD8 T cells around tumour.</li>
  <li><b>Cellular neighbourhoods (CNs)</b>: cluster the composition of each cell's k nearest neighbours into recurring microenvironments (e.g. tumour–immune boundary, TLS, vascular niche) and compare their frequency between patient groups.</li>
  <li><b>Spatial statistics</b>: Ripley's K/L and cross-type functions for clustering at multiple scales.</li>
  <li>Patient-level inference: aggregate per image/patient; cells and fields of view are not independent replicates.</li></ul>`},
  {title:'Deep Visual Proteomics',html:`<p>DVP couples imaging with LC-MS: stain the tissue, use AI to segment and classify cells, laser-microdissect hundreds of cells of each class or region, and analyse them with ultra-sensitive DIA proteomics (timsTOF, Orbitrap Astral). It returns thousands of proteins per cell population, including PTMs, with no antibody panel — linking morphology to deep molecular profiles. The analysis then follows the proteomics module (DIA-NN, limma), with spatial metadata attached to each sample.</p>`}
 ],
 workflow:{title:'Multiplexed imaging: slide to neighbourhoods',steps:[
  {phase:'wet',name:'Panel design & validation',tools:'antibody titration',in:'Marker list',out:'Validated panel',what:'Choose lineage, state and structural markers; conjugate (barcodes or metals); validate on control tissue.',qc:'Expected staining pattern per antibody; no cross-reactivity.'},
  {phase:'wet',name:'Stain & acquire',tools:'PhenoCycler, Hyperion, COMET',in:'Validated panel',out:'Raw image tiles',what:'Cyclic staining and imaging, or one-step staining and laser ablation.'},
  {phase:'pre',name:'Correct, stitch, register',tools:'BaSiC, ASHLAR',in:'Raw image tiles',out:'Multichannel OME-TIFF',what:'Flat-field correction, tile stitching, cycle registration on DAPI, background subtraction.',cmd:'nextflow run labsyspharm/mcmicro --in exemplar-001 \\\n  --params params.yml -profile docker'},
  {phase:'qc',name:'Image QC',tools:'napari, CyLinter',in:'Multichannel OME-TIFF',out:'QC-passed image',what:'Check focus, tissue loss, saturation, artefacts; mask damaged regions.'},
  {phase:'core',name:'Segment cells',tools:'Mesmer, Cellpose, StarDist',in:'QC-passed image',out:'Cell masks',what:'Nuclear + membrane segmentation into labelled masks.'},
  {phase:'core',name:'Quantify per cell',tools:'MCQuant, sopa',in:'Cell masks',out:'Cell × marker table',what:'Mean intensities per compartment, morphology and centroids for every cell.'},
  {phase:'core',name:'Transform & normalise',tools:'arcsinh, z-score',in:'Cell × marker table',out:'Normalised table',what:'Transform, clip outliers, correct batch effects between slides.'},
  {phase:'core',name:'Phenotype cells',tools:'scimap gating, FlowSOM, Astir',in:'Normalised table',out:'Cell types',what:'Gate or cluster into cell types and states; verify on images.'},
  {phase:'down',name:'Spatial statistics',tools:'Squidpy, scimap, histoCAT',in:'Cell types',out:'Interactions',what:'Neighbourhood enrichment, distances, Ripley\'s functions.'},
  {phase:'down',name:'Cellular neighbourhoods',tools:'scimap, Squidpy',in:'Interactions',out:'Niches',what:'Cluster local compositions into microenvironments; compare across patients.'},
  {phase:'out',name:'Patient-level analysis',tools:'R / Python',in:'Niches',out:'Associations',what:'Relate densities, interactions and niches to outcome or treatment with patients as the unit.'}]},
 codeIntro:'Python with scimap and Squidpy on a cell × marker table, the common output of MCMICRO, steinbock (IMC) or sopa.',
 code:[
  {title:'Load a single-cell table into AnnData',lang:'python',code:'import pandas as pd, numpy as np, anndata as ad\ndf = pd.read_csv("mcquant/unmicst-sample_cell.csv")\nmarkers = ["PanCK", "CD3", "CD8", "CD4", "CD20", "CD68", "Ki67", "PD1"]\nX = np.arcsinh(df[markers].values / 5.0)\nX = np.clip(X, None, np.percentile(X, 99.9, axis=0))\nadata = ad.AnnData(X, obs=df[["CellID", "Area"]].astype(str))\nadata.var_names = markers\nadata.obsm["spatial"] = df[["X_centroid", "Y_centroid"]].values'},
  {title:'Gate phenotypes with scimap',lang:'python',code:'import scimap as sm\ngates = pd.DataFrame({"markers": markers, "gate": [1.6, 1.5, 1.4, 1.4, 1.5, 1.6, 1.2, 1.2]})\nadata = sm.pp.rescale(adata, gate=gates)\nphenotype = pd.DataFrame({\n    "phenotype": ["Tumour", "T cell", "CD8 T", "CD4 T", "B cell", "Macrophage"],\n    "parent":    ["all",    "all",    "T cell", "T cell", "all", "all"],\n    "PanCK": ["pos", "", "", "", "", ""], "CD3": ["", "pos", "", "", "", ""],\n    "CD8": ["", "", "pos", "neg", "", ""], "CD20": ["", "", "", "", "pos", ""],\n    "CD68": ["", "", "", "", "", "pos"]})\n# scimap expects its phenotype-workflow layout; see its tutorial for the exact format\nadata = sm.tl.phenotype_cells(adata, phenotype=phenotype, label="phenotype")'},
  {title:'Neighbourhoods and niches',lang:'python',code:'import squidpy as sq\nsq.gr.spatial_neighbors(adata, coord_type="generic", radius=30)\nsq.gr.nhood_enrichment(adata, cluster_key="phenotype")\nsq.pl.nhood_enrichment(adata, cluster_key="phenotype")\n\n# cellular neighbourhoods: composition of the 10 nearest cells, clustered\nadata = sm.tl.spatial_count(adata, phenotype="phenotype", method="knn", knn=10)\nadata = sm.tl.spatial_cluster(adata, df_name="spatial_count", method="kmeans", k=8)\nsm.pl.spatial_scatterPlot(adata, colorBy=["spatial_kmeans"])'},
  {title:'IMC preprocessing with steinbock',lang:'bash',code:'alias steinbock="docker run -v $PWD:/data ghcr.io/bodenmillergroup/steinbock:0.16.1"\nsteinbock preprocess imc panel\nsteinbock preprocess imc images --hpf 50\nsteinbock segment deepcell --minmax\nsteinbock measure intensities\nsteinbock measure neighbors --type expansion --dmax 4'}],
 sim:'phenoLab', simTitle:'Lab: gate phenotypes and test infiltration', simIntro:'A simulated tumour section of ~1,400 cells with five markers, including realistic spillover from neighbouring cells. Set a positivity gate for each marker using the histograms; mislabelled cells get an outline. Then read whether CD8 T cells sit closer to tumour cells than chance at your chosen radius.',
 sims:{phenoLab}, anims:{cyclic,segment},
 pitfalls:[
  {t:'Unvalidated antibodies',d:'A marker that stains the wrong compartment poisons every downstream phenotype. Validate on control tissue first.'},
  {t:'Registration errors',d:'A 1 µm misalignment between cycles produces false double-positive cells at boundaries.'},
  {t:'Spillover read as co-expression',d:'"PanCK+ T cells" usually mean touching cells. Use compartment-specific intensities and check images.'},
  {t:'Global gates across slides',d:'Staining intensity varies by slide and batch; set or adjust gates per slide, or normalise with care.'},
  {t:'Cells as replicates',d:'Millions of cells from five patients is n = 5 for clinical associations.'},
  {t:'Region selection bias',d:'Small fields of view chosen by eye over-represent striking areas. Sample regions systematically or image whole slides.'}],
 practice:{intro:'Highly multiplexed imaging is an antibody experiment with a computer-vision problem attached; both halves fail silently.',dos:['<b>Validate every antibody in your tissue and fixation</b>, not from the vendor datasheet.','<b>Include tissue controls on every slide</b> and image them in the same session.','<b>Segment with a method suited to the tissue</b> (Mesmer, Cellpose, StarDist) and inspect the masks visually on random fields.','<b>Quantify and report spillover/lateral signal</b> between channels and compensate where the technology requires it.','<b>Normalise per slide or per acquisition</b>, and check that cell-type proportions are not driven by batch.','<b>Report the fraction of cells excluded</b> by segmentation and area filters.','<b>Test spatial statistics against an appropriate null</b> (random labelling, permutation within tissue) rather than complete spatial randomness.'],donts:['<b>Don\'t annotate cell types from marker intensity alone</b> without checking segmentation quality — spillover from neighbours creates false double-positives.','<b>Don\'t compare marker intensities across slides without normalisation.</b>','<b>Don\'t interpret \'cell–cell interaction\' from proximity alone.</b>','<b>Don\'t use complete spatial randomness as the null</b> in structured tissue.','<b>Don\'t report neighbourhood analyses from a single region of interest.</b>'],recovery:[{s:'Many cells positive for mutually exclusive lineage markers',c:'Segmentation spillover from densely packed neighbours.',f:'Improve segmentation, apply a spillover compensation step, and check the double-positive rate as a QC metric.'},{s:'Marker intensity differs systematically between slides',c:'Staining or acquisition batch.',f:'Normalise per slide using control tissue; include batch in the model.'},{s:'A cell type appears only in one ROI',c:'Sampling — one field is not a tissue.',f:'Image multiple ROIs per sample and treat the sample, not the ROI, as the unit.'},{s:'Neighbourhood enrichment significant for almost every pair',c:'Wrong null — tissue structure itself creates proximity.',f:'Permute cell labels within the tissue, preserving spatial structure.'}],rules:'<b>Antibody validation and segmentation quality bound everything downstream.</b> Report both.'},
 quiz:[
  {q:'What distinguishes IMC/MIBI from cyclic immunofluorescence?',o:['They do not use antibodies','Antibodies carry metal tags read by mass spectrometry, so there is no autofluorescence or cycling','They measure RNA','They cannot resolve single cells'],a:1,why:'Metal isotopes are detected by TOF mass spectrometry after ablation or ion-beam sputtering.'},
  {q:'Why apply an arcsinh transform to marker intensities?',o:['To remove background','To compress the dynamic range while keeping near-zero values roughly linear','To segment cells','To register cycles'],a:1,why:'arcsinh behaves like log for large values and linear near zero.'},
  {q:'Many cells are called both PanCK+ and CD3+ at the tumour border. Most likely cause?',o:['A new cell type','Lateral spillover from touching cells or segmentation errors','Antibody degradation','Wrong DAPI channel'],a:1,why:'Signal from adjacent cells leaks into masks in 2-D sections.'},
  {q:'How do you test whether CD8 T cells are enriched near tumour cells?',o:['t-test on intensities','Compare observed adjacency with permutations that shuffle labels over fixed positions','UMAP','Count all CD8 cells'],a:1,why:'Permutations preserve tissue architecture while breaking label–location association.'},
  {q:'What is a cellular neighbourhood?',o:['A cluster of cells by marker expression','A recurring local composition of cell types around cells','The radius used for segmentation','A tissue microarray core'],a:1,why:'CNs cluster the composition of each cell\'s neighbours into microenvironments.'},
  {q:'Deep Visual Proteomics measures thousands of proteins by…',o:['Using 5,000 antibodies','Laser-microdissecting classified cells and running ultra-sensitive LC-MS','Sequencing','Imaging mass cytometry'],a:1,why:'It combines imaging-guided cell selection with mass-spectrometry proteomics.'}],
 resources:[
  {t:'MCMICRO',u:'https://mcmicro.org/',d:'Nextflow pipeline for multiplexed tissue imaging'},
  {t:'sopa (QuaDBio)',u:'https://github.com/quadbio/sopa',d:'handles PhenoCycler, MACSima, Hyperion'},
  {t:'scimap',u:'https://scimap.xyz/',d:'phenotyping and spatial analysis'},
  {t:'steinbock (IMC)',u:'https://bodenmillergroup.github.io/steinbock/',d:'IMC preprocessing and segmentation'},
  {t:'Squidpy',u:'https://squidpy.readthedocs.io/',d:'spatial statistics'},
  {t:'nf-core/mcmicro',u:'https://nf-co.re/mcmicro',d:'nf-core version of MCMICRO'},
  {t:'Galaxy imaging / MTI training',u:'https://training.galaxyproject.org/',d:'multiplex tissue imaging tutorials'}]
});
})();
