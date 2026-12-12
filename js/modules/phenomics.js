/* Module: Phenomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: genotype to phenotype ---- */
function phenHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Molecular data is cheap; phenotype is the bottleneck','Measure traits at scale: imaging, sensors, growth over time','The same genotype gives different phenotypes in different environments','Variance partitioning tells you what is genetic and what is not'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(29);
    if(ph===0){ [['genome','var(--C)',0.95],['transcriptome','var(--C)',0.8],['proteome','var(--T)',0.6],['metabolome','var(--G)',0.45],['phenotype','var(--A)',0.18]].forEach(([n,c,w],i)=>{
        const y=86+i*46; g+=`<text x="250" y="${y+20}" text-anchor="end" font-size="13" fill="var(--ink)">${n}</text><rect x="262" y="${y}" width="${w*420}" height="28" rx="6" fill="${c}" opacity=".8"/>`;
        g+=`<text x="${272+w*420}" y="${y+19}" font-size="11.5" fill="var(--mute)">${['millions of variants','20k genes','10k proteins','thousands of features','a handful of traits'][i]}</text>`; });
      g+=`<text x="250" y="330" text-anchor="end" font-size="12.5" fill="var(--A)">the narrow end</text>`; }
    if(ph===1){ const P=[['RGB imaging','morphology, colour, architecture'],['hyperspectral','pigments, water status, composition'],['thermal','stomatal conductance, stress'],['3D / LiDAR','canopy structure, biomass'],['sensors & logs','growth curves, yield, clinical metrics']];
      P.forEach(([n,d],i)=>{ const y=78+i*48; g+=`<rect x="120" y="${y}" width="170" height="34" rx="8" fill="var(--panel2)" stroke="var(--line)"/><text x="205" y="${y+22}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${n}</text><text x="306" y="${y+22}" font-size="12.5" fill="var(--mute)">${d}</text>`; }); }
    if(ph===2){ g+=`<line x1="140" y1="280" x2="700" y2="280" stroke="var(--line)"/><text x="420" y="310" text-anchor="middle" font-size="12.5" fill="var(--mute)">environment (e.g. water availability) →</text>`;
      [['genotype A','var(--C)',230,70],['genotype B','var(--A)',120,220],['genotype C','var(--G)',180,160]].forEach(([n,c,y1,y2])=>{
        g+=`<line x1="180" y1="${y1}" x2="660" y2="${y2}" stroke="${c}" stroke-width="3"/><circle cx="180" cy="${y1}" r="5" fill="${c}"/><circle cx="660" cy="${y2}" r="5" fill="${c}"/><text x="672" y="${y2+4}" font-size="12" fill="${c}">${n}</text>`; });
      g+=`<text x="150" y="70" font-size="12.5" fill="var(--T)">crossing reaction norms = genotype × environment interaction</text>`; }
    if(ph===3){ const V=[['genotype (G)',0.34,'var(--C)'],['environment (E)',0.28,'var(--A)'],['G × E',0.14,'var(--T)'],['replicate / error',0.24,'var(--mute)']];
      let x=120; V.forEach(([n,f,c])=>{ g+=`<rect x="${x}" y="130" width="${f*560}" height="54" fill="${c}"/>`; if(f>0.12) g+=`<text x="${x+f*560/2}" y="163" text-anchor="middle" font-size="12.5" fill="#fff" font-weight="700">${Math.round(f*100)}%</text>`; x+=f*560; });
      let lx=120; V.forEach(([n,f,c])=>{ g+=`<rect x="${lx}" y="210" width="12" height="12" rx="3" fill="${c}"/><text x="${lx+18}" y="220" font-size="11.5" fill="var(--mute)">${n}</text>`; lx+=150; });
      g+=`<text x="120" y="280" font-size="13" fill="var(--ink)">broad-sense heritability H² = V<tspan baseline-shift="sub" font-size="10">G</tspan> / V<tspan baseline-shift="sub" font-size="10">total</tspan> = 0.34 — most of the variation is not genetic</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- image pipeline ---- */
function imgpipe(el){
  const svg=stage(el,'0 0 800 300',260); let i=0;
  const S=[['Raw image','A plant, plate or slide under a camera. Everything downstream inherits the illumination, focus and framing of this step.'],
   ['Segmentation','Separate object from background and from each other: thresholding, watershed, or learned segmentation (Cellpose, StarDist, ilastik). The hardest and most error-prone step.'],
   ['Feature extraction','Size, shape, colour, texture, intensity statistics per object — hundreds to thousands of numbers (CellProfiler, PlantCV, scikit-image).'],
   ['Profile assembly','Aggregate per object to per well, plant or plot; normalise within plate or block.'],
   ['Batch correction & analysis','Remove plate, position and day effects, then compare groups or link to genotype.']];
  const draw=()=>{ const s=S[i]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${i+1}. ${s[0]}</text>`;
    const rnd=R.rng(5);
    const blobs=[]; for(let k=0;k<14;k++) blobs.push([190+rnd()*380,90+rnd()*150,14+rnd()*16]);
    if(i===0){ g+=`<rect x="170" y="70" width="430" height="190" rx="8" fill="var(--panel2)" stroke="var(--line)"/>`;
      blobs.forEach(([x,y,r])=>g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--G)" opacity=".4"/>`); }
    if(i===1){ g+=`<rect x="170" y="70" width="430" height="190" rx="8" fill="var(--panel2)" stroke="var(--line)"/>`;
      blobs.forEach(([x,y,r],k)=>g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${k===3||k===9?'var(--T)':'var(--A)'}" stroke-width="2.5" stroke-dasharray="${k===3||k===9?'4 3':'none'}"/>`);
      g+=`<text x="170" y="286" font-size="12" fill="var(--T)">dashed = touching or out-of-focus objects, where segmentation fails and errors propagate</text>`; }
    if(i===2){ g+=`<circle cx="250" cy="160" r="52" fill="var(--G)" opacity=".35" stroke="var(--G)" stroke-width="2"/>`;
      ['area','perimeter','eccentricity','mean intensity','texture (Haralick)','radial distribution'].forEach((f,k)=>{ const y=84+k*32; g+=`<text x="360" y="${y}" font-size="12.5" fill="var(--ink)">${f}</text><rect x="520" y="${y-11}" width="${40+rnd()*140}" height="12" rx="4" fill="var(--C)" opacity=".7"/>`; }); }
    if(i===3){ for(let r=0;r<4;r++) for(let c=0;c<8;c++){ const x=200+c*52, y=96+r*44; g+=`<rect x="${x}" y="${y}" width="42" height="34" rx="5" fill="var(--C)" opacity="${0.2+((r*8+c)%7)/9}"/>`; }
      g+=`<text x="200" y="288" font-size="12" fill="var(--mute)">per-object features aggregated to wells or plots — mean, median and the shape of the distribution</text>`; }
    if(i===4){ g+=`<text x="200" y="76" font-size="12.5" fill="var(--mute)">before correction</text><text x="480" y="76" font-size="12.5" fill="var(--mute)">after correction</text>`;
      for(let p=0;p<2;p++) for(let k=0;k<40;k++){ const batch=k%3; const off=p?0:batch*26;
        g+=`<circle cx="${200+p*280+rnd()*180}" cy="${200+off-rnd()*70}" r="3.2" fill="${['var(--C)','var(--A)','var(--T)'][batch]}" opacity=".75"/>`; }
      g+=`<text x="200" y="286" font-size="12" fill="var(--mute)">plate, position and imaging-day effects are usually larger than the biology</text>`; }
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{i=(i+1)%S.length;draw();},reset:()=>{i=0;draw();}});
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const render=()=>{ draw(); cap.innerHTML=`<b>${S[i][0]}.</b> ${S[i][1]}`; };
  const _d=draw; let acc=0; render();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2600){acc=0;i=(i+1)%S.length;render();} });
  el.addEventListener('click',()=>setTimeout(()=>{cap.innerHTML=`<b>${S[i][0]}.</b> ${S[i][1]}`;},0));
}

/* ---- lab: variance components & heritability ---- */
function heritLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Genotypes <output></output></span><input type="range" id="hg" min="4" max="200" step="2" value="40"></label>
   <label><span>Environments <output></output></span><input type="range" id="he" min="1" max="8" value="3"></label>
   <label><span>Replicates per genotype × environment <output></output></span><input type="range" id="hr" min="1" max="10" value="3"></label>
   <label><span>True genetic variance <output></output></span><input type="range" id="hvg" min="0" max="100" value="35"></label>
   <label><span>True G×E variance <output></output></span><input type="range" id="hvi" min="0" max="100" value="15"></label>
   <label><span>Measurement / plot noise <output></output></span><input type="range" id="hvr" min="1" max="100" value="25"></label>
   <button id="hb">Resample</button>
   <p class="note">A balanced two-way design, analysed by the usual expected-mean-squares decomposition. Variance components are estimated from the data, so they are themselves estimates with error.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="hp"></svg></div><div class="stats" id="hst"></div><div class="verdict" id="hvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=7;
  const paint=()=>{ const G=+R.$('#hg',el).value, E=+R.$('#he',el).value, Rr=+R.$('#hr',el).value,
      vg=+R.$('#hvg',el).value/100, vi=+R.$('#hvi',el).value/100, ve=+R.$('#hvr',el).value/100;
    const rnd=R.rng(seed*71);
    const gEff=[],eEff=[],geEff=[];
    for(let i=0;i<G;i++) gEff.push(R.gauss(rnd)*Math.sqrt(vg));
    for(let j=0;j<E;j++) eEff.push(R.gauss(rnd)*Math.sqrt(0.3));
    for(let i=0;i<G;i++){ const row=[]; for(let j=0;j<E;j++) row.push(R.gauss(rnd)*Math.sqrt(vi)); geEff.push(row); }
    const y=[]; for(let i=0;i<G;i++){ const row=[]; for(let j=0;j<E;j++){ const cell=[];
      for(let k=0;k<Rr;k++) cell.push(10+gEff[i]+eEff[j]+geEff[i][j]+R.gauss(rnd)*Math.sqrt(ve)); row.push(cell); } y.push(row); }
    /* two-way ANOVA with replication */
    const all=[]; y.forEach(r=>r.forEach(c=>c.forEach(v=>all.push(v))));
    const gm=all.reduce((a,b)=>a+b,0)/all.length;
    const gMean=y.map(r=>{ let s=0,n=0; r.forEach(c=>c.forEach(v=>{s+=v;n++;})); return s/n; });
    const eMean=[]; for(let j=0;j<E;j++){ let s=0,n=0; for(let i=0;i<G;i++) y[i][j].forEach(v=>{s+=v;n++;}); eMean.push(s/n); }
    const cellMean=y.map(r=>r.map(c=>c.reduce((a,b)=>a+b,0)/c.length));
    let ssG=0,ssE=0,ssGE=0,ssErr=0;
    for(let i=0;i<G;i++) ssG+=E*Rr*Math.pow(gMean[i]-gm,2);
    for(let j=0;j<E;j++) ssE+=G*Rr*Math.pow(eMean[j]-gm,2);
    for(let i=0;i<G;i++) for(let j=0;j<E;j++) ssGE+=Rr*Math.pow(cellMean[i][j]-gMean[i]-eMean[j]+gm,2);
    for(let i=0;i<G;i++) for(let j=0;j<E;j++) y[i][j].forEach(v=>ssErr+=Math.pow(v-cellMean[i][j],2));
    const dfG=G-1, dfE=E-1, dfGE=(G-1)*(E-1), dfErr=G*E*(Rr-1);
    const msG=ssG/Math.max(dfG,1), msE=ssE/Math.max(dfE,1), msGE=ssGE/Math.max(dfGE,1), msErr=dfErr>0?ssErr/dfErr:NaN;
    /* expected mean squares -> variance components (random model) */
    const sErr=dfErr>0?msErr:0;
    const sGE=dfGE>0&&dfErr>0?Math.max(0,(msGE-msErr)/Rr):0;
    const sG=Math.max(0,(msG-(dfGE>0?msGE:sErr))/(E*Rr));
    const tot=sG+sGE+sErr;
    const H2=tot>0?sG/tot:0;
    /* line-mean heritability (what selection actually acts on) */
    const H2line=sG>0?sG/(sG+sGE/E+sErr/(E*Rr)):0;
    const fGE=dfErr>0?msGE/msErr:NaN;
    const svg=R.$('#hp',el), W=svg.parentNode.clientWidth||520, H=280;
    /* reaction norms for up to 12 genotypes */
    const show=Math.min(G,12);
    const vals=[]; for(let i=0;i<show;i++) vals.push(cellMean[i]);
    const flat=vals.flat(); const lo=Math.min(...flat), hi=Math.max(...flat);
    const X=j=>E===1?W/2:70+j*(W-110)/(E-1), Y=v=>215-(v-lo)/((hi-lo)||1)*175;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">reaction norms: each line is one genotype across environments (${show} of ${G} shown)</text>`;
    const COLS=['var(--C)','var(--A)','var(--T)','var(--G)','#8b5cf6','var(--mute)'];
    vals.forEach((row,i)=>{ let d=''; row.forEach((v,j)=>d+=(j?'L':'M')+X(j).toFixed(1)+','+Y(v).toFixed(1));
      g+=`<path d="${d}" stroke="${COLS[i%6]}" stroke-width="1.8" fill="none" opacity=".8"/>`;
      row.forEach((v,j)=>g+=`<circle cx="${X(j).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.6" fill="${COLS[i%6]}"/>`); });
    g+=`<line x1="60" y1="215" x2="${W-20}" y2="215" stroke="var(--line)"/>`;
    for(let j=0;j<E;j++) g+=`<text x="${X(j)}" y="234" text-anchor="middle" font-size="11" fill="var(--mute)">env ${j+1}</text>`;
    /* variance bar */
    let bx=60; const bw=W-90;
    [[sG,'var(--C)','G'],[sGE,'var(--T)','G×E'],[sErr,'var(--mute)','error']].forEach(([v,c,n])=>{ const f=tot>0?v/tot:0;
      g+=`<rect x="${bx}" y="248" width="${f*bw}" height="18" fill="${c}"/>`; if(f>0.1) g+=`<text x="${bx+f*bw/2}" y="261" text-anchor="middle" font-size="10.5" fill="#fff">${n} ${Math.round(f*100)}%</text>`; bx+=f*bw; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#hst',el).innerHTML=`<div class="stat"><b>${H2.toFixed(2)}</b><span>H² (single plot)</span></div><div class="stat"><b>${H2line.toFixed(2)}</b><span>H² on genotype means</span></div><div class="stat"><b>${isNaN(fGE)?'—':fGE.toFixed(2)}</b><span>G×E F-ratio</span></div><div class="stat"><b>${G*E*Rr}</b><span>plots measured</span></div>`;
    let v='';
    if(Rr===1) v+='<b>With one replicate per genotype × environment there is no error term</b>, so G×E and residual variance cannot be separated at all — the interaction is confounded with noise. This is the most common design flaw in phenotyping experiments. ';
    if(E===1) v+='<b>One environment cannot reveal G×E.</b> Heritability measured in a single environment is specific to that environment and routinely fails to transfer. ';
    if(vi>0.25&&E>1) v+=`<b>Substantial genotype × environment interaction.</b> Genotype rankings change between environments, so a single "best genotype" does not exist — the question becomes which genotype for which environment, and stability analysis (AMMI, GGE biplots, Finlay–Wilkinson regression) is the right tool. `;
    if(H2line-H2>0.2) v+=`Note the gap between H² on a single plot (${H2.toFixed(2)}) and on genotype means (${H2line.toFixed(2)}): replication does not change the genetics, it changes how precisely you see it. Quote which one you mean. `;
    if(ve>0.5) v+='<b>Noise dominates.</b> In field phenotyping this is usually spatial — soil gradients, edge effects, shading. Spatial models (row/column, splines, SpATS) recover a surprising amount of heritability without any extra measurement. ';
    if(!v) v=`H² = ${H2.toFixed(2)} on single plots. Remember that heritability is a property of a population in an environment, not of a trait — it changes with the genotypes sampled, the environments used and the precision of measurement.`;
    R.$('#hvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#hb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#hp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'phenomics', title:'Phenomics & high-throughput phenotyping', short:'Phenomics', track:'Phenotypes & imaging', color:'var(--A)', level:'Intermediate', time:'≈ 3 hours', hero:'phenHero',
 tagline:'Measuring traits at the scale of the molecular data: imaging and sensor platforms, image-analysis pipelines, high-content cell profiling, clinical and EHR phenotyping, variance components and G×E, and the standards that make phenotype data reusable.',
 overview:`<p>Sequencing is cheap and phenotyping is not, which is why the phenotype is now the limiting factor in most genotype–phenotype studies. Phenomics is the attempt to close that gap: measure many traits, on many individuals, repeatedly over time, with instruments rather than people.</p>
 <p>The data are images, sensor streams and clinical records rather than count matrices, so the analysis skills differ — segmentation, feature extraction, spatial models and variance partitioning. But the statistical traps are familiar ones: batch effects larger than the signal, confounded designs, and traits that look heritable only in the environment where they were measured.</p>`,
 objectives:['Choose phenotyping platforms and traits that answer the question','Build an image-analysis pipeline and judge its segmentation','Handle plate, position, spatial and temporal batch effects','Partition variance and interpret heritability honestly','Recognise and model genotype × environment interaction','Apply phenotype standards (MIAPPE, ontologies) so data is reusable'],
 concepts:[
  {title:'Platforms and what they measure',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Modality</th><th>Measures</th><th>Caveats</th></tr></thead><tbody>
  <tr><td>RGB imaging</td><td>Size, shape, colour, architecture, growth curves</td><td>Illumination and perspective; needs calibration targets</td></tr>
  <tr><td>Hyperspectral / multispectral</td><td>Pigments, water content, nitrogen, disease indices (NDVI and relatives)</td><td>Indices saturate; sensitive to angle, cloud and soil background</td></tr>
  <tr><td>Thermal</td><td>Canopy temperature → stomatal conductance, water status</td><td>Strongly weather-dependent; needs reference surfaces</td></tr>
  <tr><td>3D (LiDAR, photogrammetry, structured light)</td><td>Canopy architecture, volume, biomass proxies</td><td>Occlusion inside dense canopies</td></tr>
  <tr><td>Root phenotyping (rhizotrons, X-ray CT, MRI)</td><td>Root system architecture</td><td>Artificial growth media; destructive or low throughput</td></tr>
  <tr><td>UAV / satellite</td><td>Field-scale, repeated, inexpensive per plot</td><td>Resolution limits; radiometric calibration essential</td></tr>
  <tr><td>High-content cell imaging (Cell Painting)</td><td>Thousands of morphological features per cell</td><td>Plate and edge effects dominate without careful design</td></tr>
  <tr><td>Clinical / EHR, wearables</td><td>Deep human phenotypes at cohort scale</td><td>Ascertainment bias, missingness, coding drift</td></tr></tbody></table></div>
  <p>The useful question is not "what can this instrument measure" but "which measurable quantity is closest to the trait I care about" — a vegetation index is a proxy for a proxy for yield, and each step adds slack.</p>`},
  {title:'From images to features',anim:'imgpipe',caption:'Five steps. Segmentation errors propagate silently into every downstream number.',html:`<ul><li><b>Segmentation</b> is the hard step. Classical approaches (thresholding, watershed) work on clean, high-contrast images; learned segmentation (<b>Cellpose</b>, <b>StarDist</b>, ilastik, SAM-based tools) is now standard for cells and increasingly for plants. Always inspect segmentations by eye on a random sample — summary statistics cannot reveal systematic failure.</li>
  <li><b>Feature extraction</b>: CellProfiler for cells, PlantCV for plants, scikit-image and napari for custom work. Features cover size, shape, intensity, texture (Haralick, Zernike) and spatial distribution.</li>
  <li><b>Profiles</b>: aggregate per object to per well or plot; the distribution shape often carries more information than the mean.</li>
  <li><b>Deep learning features</b> (pretrained embeddings, self-supervised models like DINO) are increasingly competitive with engineered features for profiling, at the cost of interpretability.</li>
  <li><b>Pipelines</b>: pycytominer for profile normalisation and feature selection; keep the image-level provenance so you can go back to the picture when a feature behaves oddly.</li></ul>`},
  {title:'Design, batch and spatial effects',html:`<p>In phenotyping, the nuisance variation is usually larger than the signal.</p>
  <ul><li><b>Plate and position effects</b> in high-content imaging: edge wells evaporate and behave differently; column and row gradients are routine. Randomise treatments across plates and positions; never put one condition in one column.</li>
  <li><b>Spatial field trials</b>: soil gradients, shading and edge effects. Incomplete block designs, row–column models and spline-based spatial correction (SpATS, ASReml, sommer) typically raise heritability substantially — recovering information that would otherwise be lost to noise.</li>
  <li><b>Temporal effects</b>: imaging day, time of day, sensor drift, growth stage. Model time explicitly for growth curves rather than analysing single timepoints.</li>
  <li><b>Normalisation</b>: per-plate robust z-scores against the controls on that plate are the standard for high-content screens; then feature selection to remove redundant and unstable features.</li>
  <li><b>Correction methods</b> borrowed from omics (ComBat, mutual nearest neighbours) apply here too — with the usual caution about removing the biology when batch and group are confounded.</li></ul>`},
  {title:'Variance components and heritability',html:`<p>The core quantitative-genetics question is how much of the observed variation is genetic.</p>
  <ul><li><b>Broad-sense heritability</b> H² = V<sub>G</sub> / V<sub>P</sub> (all genetic variance); <b>narrow-sense</b> h² uses additive variance only, and is what predicts response to selection in outbred populations.</li>
  <li><b>Heritability is not a property of a trait.</b> It depends on the genotypes sampled, the environments used and the precision of measurement. Better phenotyping raises H² without changing any genetics.</li>
  <li><b>Which H²?</b> On a single plot, or on genotype means across replicates? They differ substantially — the lab shows by how much. Say which you report.</li>
  <li><b>Mixed models</b> are the practical tool: genotype as random, environment and design factors appropriately, with spatial terms. REML variance components rather than naive ANOVA for unbalanced data.</li>
  <li><b>Repeatability</b> for traits measured repeatedly on the same individual sets an upper bound on heritability.</li></ul>`},
  {title:'Genotype × environment interaction',html:`<p>When genotype rankings change across environments, no single "best" genotype exists. This is the central problem in breeding and a common reason that associations fail to replicate.</p>
  <ul><li><b>Reaction norms</b> plot each genotype's performance across environments; crossing lines are the signature of interaction.</li>
  <li><b>Analysis</b>: Finlay–Wilkinson regression on an environmental index, AMMI (additive main effects and multiplicative interaction), GGE biplots, and factor-analytic mixed models for multi-environment trials.</li>
  <li><b>Stability</b> is itself a selectable trait; some programmes select for mean performance, others for stability, and the two can conflict.</li>
  <li><b>Design requirement</b>: you need several environments <i>and</i> replication within them. With one replicate per genotype–environment cell, interaction and error are completely confounded.</li>
  <li><b>Envirotyping</b> — characterising environments by measured weather, soil and management covariates — turns "environment" from a label into predictors, enabling prediction into untested environments.</li></ul>`},
  {title:'Linking phenotype to molecular data',html:`<ul><li><b>GWAS and genomic prediction</b>: image-derived traits and growth-curve parameters can be mapped like any other trait; multi-trait and longitudinal models use the full time series rather than one endpoint.</li>
  <li><b>PheWAS</b>: the mirror of GWAS — test one variant against many phenotypes, typically EHR-derived phecodes. Requires careful phenotype definition and control for ascertainment.</li>
  <li><b>Deep phenotyping in the clinic</b>: HPO (Human Phenotype Ontology) terms for rare-disease diagnosis, and phenotype-driven variant prioritisation (Exomiser and similar).</li>
  <li><b>Image-based profiling for perturbation</b>: Cell Painting profiles cluster compounds and genetic perturbations by mechanism, and can be matched against transcriptomic profiles — a practical multi-omics link.</li>
  <li><b>Standards</b>: MIAPPE for plant phenotyping experiments, ISA-Tab structures, Crop Ontology and Plant Trait Ontology for trait terms, HPO for human phenotypes. Without these, phenotype data is effectively single-use — the field's biggest avoidable loss.</li></ul>`}
 ],
 workflow:{title:'A phenotyping experiment',steps:[
  {phase:'pre',name:'Define traits and proxies',tools:'ontologies (Crop Ontology, HPO)',in:'Question',out:'Trait list',what:'Name traits with ontology terms; be explicit about what each measurement is a proxy for.'},
  {phase:'pre',name:'Design',tools:'randomisation, incomplete blocks',in:'Trait list',out:'Layout',what:'Replicate within environment; randomise across plates/positions; several environments if G×E matters.',qc:'No treatment confounded with plate, row or imaging day.'},
  {phase:'wet',name:'Acquire',tools:'imaging platform, UAV, sensors',in:'Plants/cells/subjects',out:'Images and sensor data',what:'Calibration targets in every image; log time, weather and settings.',qc:'Radiometric and geometric calibration recorded.'},
  {phase:'pre',name:'Segment',tools:'Cellpose, StarDist, PlantCV, ilastik',in:'Images',out:'Object masks',what:'Train or tune on representative images; inspect a random sample by eye.',cmd:'python -m cellpose --dir ./images --pretrained_model cyto3 --diameter 0 \\\n  --save_tif --no_npy --use_gpu'},
  {phase:'core',name:'Extract features',tools:'CellProfiler, PlantCV, scikit-image',in:'Masks + images',out:'Per-object features',what:'Shape, intensity, texture, spatial distribution; keep object-level data, not only means.',cmd:'cellprofiler -c -r -p analysis.cppipe -i ./images -o ./output\n# or PlantCV for plant shape and colour traits'},
  {phase:'pre',name:'Aggregate and normalise',tools:'pycytominer, per-plate z-scores',in:'Per-object features',out:'Profiles',what:'Aggregate to well/plot, normalise within plate to controls, drop unstable features.',cmd:'python -c "import pycytominer as pc, pandas as pd; df=pd.read_csv(\'cells.csv\'); agg=pc.aggregate(df, strata=[\'Metadata_Plate\',\'Metadata_Well\'], features=\'infer\'); norm=pc.normalize(agg, method=\'mad_robustize\', samples=\'Metadata_control==1\'); pc.feature_select(norm, operation=[\'variance_threshold\',\'correlation_threshold\',\'drop_na_columns\']).to_csv(\'profiles.csv\', index=False)"'},
  {phase:'qc',name:'Diagnose batch and spatial effects',tools:'PCA by plate, spatial plots',in:'Profiles',out:'QC verdict',what:'Plot by plate, row, column and day before any biological comparison.',qc:'Control replicate correlation; plate effect size relative to treatment effect.'},
  {phase:'core',name:'Fit the model',tools:'lme4, sommer, ASReml, SpATS',in:'Profiles + design',out:'Adjusted means + variance components',what:'Genotype as random, spatial and design terms included; extract BLUPs.',cmd:'Rscript -e \'library(SpATS); m <- SpATS(response="yield", genotype="geno", genotype.as.random=TRUE, spatial=~PSANOVA(col, row, nseg=c(10,10)), data=d); h <- getHeritability(m); print(h); blups <- predict(m, which="geno")\''},
  {phase:'down',name:'G×E and stability',tools:'AMMI, GGE, factor-analytic models',in:'Multi-environment data',out:'Stability analysis',what:'Reaction norms, interaction structure, which genotype for which environment.'},
  {phase:'down',name:'Link to molecular data',tools:'GWAS, genomic prediction, profile matching',in:'Adjusted means',out:'Associations/predictions',what:'Map traits, predict performance, or match image profiles to perturbation signatures.'},
  {phase:'out',name:'Deposit to standards',tools:'MIAPPE, ISA-Tab, image repositories',in:'All data',out:'Reusable dataset',what:'Trait ontology terms, design, environment covariates, images and code.'}]},
 codeIntro:'Variance components and heritability, spatial correction that recovers signal, and plate-aware normalisation for image profiles.',
 code:[
  {title:'Variance components and two kinds of heritability',lang:'r',code:'library(lme4)\n\nd <- read.csv("trial.csv")   # geno, env, rep, value\n\nm <- lmer(value ~ (1 | geno) + (1 | env) + (1 | geno:env), data = d)\nvc <- as.data.frame(VarCorr(m))\nv  <- setNames(vc$vcov, vc$grp)\n\nnE <- length(unique(d$env)); nR <- mean(table(d$geno, d$env))\n\nH2_plot <- v["geno"] / (v["geno"] + v["geno:env"] + v["Residual"])\nH2_mean <- v["geno"] / (v["geno"] + v["geno:env"]/nE + v["Residual"]/(nE*nR))\n\nprint(round(v, 3))\ncat(sprintf("H2 on a single plot: %.2f\\nH2 on genotype means: %.2f\\n", H2_plot, H2_mean))\n\n# is the interaction worth modelling?\nm0 <- lmer(value ~ (1 | geno) + (1 | env), data = d, REML = FALSE)\nm1 <- lmer(value ~ (1 | geno) + (1 | env) + (1 | geno:env), data = d, REML = FALSE)\nprint(anova(m0, m1))',note:'Report which heritability you mean. The gap between them is replication, not genetics.'},
  {title:'Spatial correction in a field trial',lang:'r',code:'library(SpATS)\n\nd$R <- as.factor(d$row); d$C <- as.factor(d$col)\n\nm_raw <- SpATS(response = "yield", genotype = "geno", genotype.as.random = TRUE,\n               fixed = ~ 1, random = ~ R + C, data = d,\n               spatial = ~ PSANOVA(col, row, nseg = c(10, 10)))\n\nm_nosp <- SpATS(response = "yield", genotype = "geno", genotype.as.random = TRUE,\n                random = ~ R + C, data = d, spatial = ~ PSANOVA(col, row, nseg = c(1, 1)))\n\ncat(sprintf("heritability without spatial model: %.2f\\nwith spatial model: %.2f\\n",\n            getHeritability(m_nosp), getHeritability(m_raw)))\n\nplot(m_raw)                      # spatial trend surface and residuals\nblups <- predict(m_raw, which = "geno")',note:'A spatial model usually buys more heritability than another replicate would, at no extra field cost.'},
  {title:'Growth curves instead of single timepoints',lang:'r',code:'library(nlme); library(dplyr)\n\ngc <- read.csv("growth.csv")     # plant_id, geno, day, projected_area\n\n# logistic growth per plant, then analyse the parameters as traits\nfit <- nlme(projected_area ~ SSlogis(day, Asym, xmid, scal),\n            data = gc, fixed = Asym + xmid + scal ~ 1,\n            random = Asym + xmid ~ 1 | plant_id,\n            start = c(Asym = max(gc$projected_area), xmid = median(gc$day), scal = 5))\n\npars <- coef(fit) |> tibble::rownames_to_column("plant_id") |>\n  left_join(distinct(gc, plant_id, geno), by = "plant_id")\n\n# Asym (final size), xmid (timing) and scal (rate) are three separate traits\npars |> group_by(geno) |> summarise(across(c(Asym, xmid, scal), mean)) |> head()',note:'Timing and rate are often more heritable and more biologically interesting than the endpoint everyone measures.'},
  {title:'Plate-aware normalisation for image profiles',lang:'python',code:'import pandas as pd, numpy as np\n\ndf = pd.read_csv("well_profiles.csv")      # Metadata_Plate, Metadata_Well, Metadata_Row,\n                                           # Metadata_Col, Metadata_Treatment, feature columns\nfeats = [c for c in df.columns if not c.startswith("Metadata_")]\n\n# robust z-score against the negative controls ON THE SAME PLATE\ndef plate_norm(g):\n    ctrl = g[g.Metadata_Treatment == "DMSO"][feats]\n    med, mad = ctrl.median(), (ctrl - ctrl.median()).abs().median() * 1.4826\n    g[feats] = (g[feats] - med) / mad.replace(0, np.nan)\n    return g\n\nnorm = df.groupby("Metadata_Plate", group_keys=False).apply(plate_norm)\n\n# edge wells behave differently - check before deciding whether to drop them\nnorm["edge"] = norm.Metadata_Row.isin([1, 16]) | norm.Metadata_Col.isin([1, 24])\nprint(norm.groupby("edge")[feats].mean().T.describe().loc[["mean", "std"]])\n\n# control replicate correlation is the single best QC number for a screen\nctrl = norm[norm.Metadata_Treatment == "DMSO"][feats]\nprint("median control-control correlation:",\n      round(np.median(np.corrcoef(ctrl.dropna(axis=1).values)[np.triu_indices(len(ctrl), 1)]), 3))'}],
 sim:'heritLab', simTitle:'Lab: how much of this is genetic?', simIntro:'Set replicates to one and watch G×E become inseparable from error. Then set environments to one and note that the heritability you measure applies only to that environment.',
 sims:{heritLab}, anims:{phenHero,imgpipe},
 pitfalls:[
  {t:'One replicate per genotype × environment',d:'Interaction and residual variance are completely confounded.'},
  {t:'Heritability quoted without context',d:'It depends on the genotypes, environments and measurement precision, not on the trait alone.'},
  {t:'Single-environment conclusions',d:'G×E means rankings can reverse elsewhere.'},
  {t:'Trusting segmentation without looking',d:'Systematic segmentation failure is invisible in summary statistics.'},
  {t:'Treatments aligned with plate columns',d:'Position effects become treatment effects.'},
  {t:'Ignoring spatial trend in field trials',d:'A spatial model often recovers more signal than another replicate would.'},
  {t:'Analysing one timepoint of a growth curve',d:'Rate and timing are separate, often more heritable traits.'},
  {t:'Vegetation indices treated as the trait',d:'They are proxies that saturate and depend on angle, soil and weather.'},
  {t:'Phenotype data without ontologies or metadata',d:'Expensive data that nobody, including you, can reuse.'}],
 practice:{intro:'High-throughput phenotyping measures an image or a sensor reading, not a trait; most of the variance is position, time of day and growth stage.',dos:['<b>Randomise and replicate layout</b>, and model spatial field or plate effects explicitly.','<b>Calibrate at every imaging session</b> — reference panels, colour standards, known-size objects.','<b>Record the imaging conditions</b> (light, time of day, temperature) and include them as covariates.','<b>Align by developmental stage</b>, not calendar date, when comparing genotypes with different growth rates.','<b>Define the trait operationally</b> and report how it was extracted from the image.','<b>Estimate repeatability/heritability of the derived trait</b> before using it for selection or GWAS.','<b>Keep the raw images</b> — pipelines improve.','<b>Blind annotation</b> where human scoring is involved, and report inter-rater agreement.'],donts:['<b>Don\'t compare images acquired under different illumination.</b>','<b>Don\'t treat a plant or plot as an independent replicate</b> when the treatment is applied at the block level.','<b>Don\'t interpret a trait with low repeatability.</b>','<b>Don\'t ignore edge effects</b> in field trials or plate assays.','<b>Don\'t train a segmentation model on one growth stage and apply it across the season.</b>','<b>Don\'t report a vegetation index as biomass</b> without a calibration curve for your species and conditions.'],recovery:[{s:'Genotype effect tracks field position',c:'Spatial variation not modelled.',f:'Fit a spatial model (AR1×AR1, splines) or use augmented designs; re-estimate the genotype effect.'},{s:'Trait values shift between imaging days',c:'Illumination or camera settings.',f:'Normalise using the reference panel from each session; include session as a random effect.'},{s:'Segmentation fails later in the season',c:'Canopy closure or colour change outside the training distribution.',f:'Retrain across stages; report per-stage accuracy.'},{s:'Very low heritability for a derived trait',c:'The extraction pipeline is adding noise.',f:'Simplify the trait, increase replication, and check repeatability on the same plant imaged twice.'},{s:'Index saturates at high biomass',c:'Known saturation of ratio indices like NDVI.',f:'Use an index with a wider dynamic range or a structural measurement (LiDAR, stereo).'}],rules:'<b>Calibrate, randomise, model space and stage, then check repeatability.</b> An unrepeatable trait cannot be mapped or selected.'},
 quiz:[
  {q:'Why is phenotype now the bottleneck in genotype–phenotype studies?',o:['Phenotypes are unimportant','Molecular measurement has become cheap and scalable while trait measurement has not','Genotyping is inaccurate','Ontologies are missing'],a:1,why:'Which is the motivation for high-throughput phenotyping.'},
  {q:'What does crossing of reaction norms indicate?',o:['Measurement error','Genotype × environment interaction — rankings change between environments','High heritability','A batch effect'],a:1,why:'And it means no single best genotype exists across those environments.'},
  {q:'With one replicate per genotype–environment combination you cannot:',o:['Estimate genotype means','Separate G×E variance from residual error','Fit a mixed model','Measure the trait'],a:1,why:'The interaction term and the error term are the same thing in that design.'},
  {q:'Heritability measured on genotype means is higher than on single plots because:',o:['The genetics changed','Averaging replicates reduces the non-genetic variance in the quantity being compared','Selection occurred','Spatial effects were removed'],a:1,why:'Which is why you must state which heritability you report.'},
  {q:'In high-content imaging, the largest source of unwanted variation is usually:',o:['Camera noise','Plate, well-position and imaging-day effects','Cell line drift','Software version'],a:1,why:'Hence per-plate normalisation to on-plate controls and randomised layouts.'},
  {q:'Adding a spatial model to a field trial typically:',o:['Lowers heritability','Raises heritability by removing soil and position gradients from the residual','Has no effect','Requires more plots'],a:1,why:'It recovers information already collected.'},
  {q:'Why is a vegetation index an imperfect trait?',o:['It is hard to compute','It is a proxy that saturates and depends on viewing angle, soil and weather','It cannot be measured by UAV','It is not heritable'],a:1,why:'Every proxy step adds slack between measurement and biology.'},
  {q:'MIAPPE and Crop Ontology exist to:',o:['Standardise statistical analysis','Make phenotype experiments and trait definitions describable and reusable','Replace raw data','Control multiple testing'],a:1,why:'Metadata standards are what make expensive phenotype data reusable.'}],
 resources:[
  {t:'PlantCV',u:'https://plantcv.readthedocs.io/',d:'open plant image analysis toolkit'},
  {t:'CellProfiler',u:'https://cellprofiler.org/',d:'image feature extraction for high-content screens'},
  {t:'Cellpose',u:'https://cellpose.readthedocs.io/',d:'generalist deep-learning segmentation'},
  {t:'pycytominer',u:'https://github.com/cytomining/pycytominer',d:'image-based profile processing'},
  {t:'SpATS',u:'https://cran.r-project.org/package=SpATS',d:'spatial analysis of field trials'},
  {t:'sommer',u:'https://cran.r-project.org/package=sommer',d:'mixed models for quantitative genetics'},
  {t:'MIAPPE',u:'https://www.miappe.org/',d:'minimum information for plant phenotyping experiments'},
  {t:'Human Phenotype Ontology',u:'https://hpo.jax.org/',d:'standard vocabulary for human phenotypes'},
  {t:'Crop Ontology',u:'https://cropontology.org/',d:'trait definitions across crops'},
  {t:'Cell Painting gallery',u:'https://github.com/broadinstitute/cellpainting-gallery',d:'public image-based profiling datasets'}]
});
})();
