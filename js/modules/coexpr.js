/* Module: Co-expression networks & clustering */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const PAL=['var(--C)','var(--T)','var(--A)','var(--G)','#8e6bd8','#1aa7a0','#d6609a','#7a8b2c'];

/* ---------- shared maths ---------- */
function corMat(X){ const n=X.length, m=X[0].length; const Z=X.map(r=>{ const mu=r.reduce((a,b)=>a+b,0)/m; let s=0; for(let j=0;j<m;j++) s+=(r[j]-mu)**2; s=Math.sqrt(s)||1; return Float64Array.from(r,v=>(v-mu)/s); });
  const C=[]; for(let i=0;i<n;i++){ C.push(new Float64Array(n)); }
  for(let i=0;i<n;i++) for(let j=i;j<n;j++){ let s=0; for(let k=0;k<m;k++) s+=Z[i][k]*Z[j][k]; C[i][j]=C[j][i]=s; } return C; }
function hclustAvg(D,n){ /* average linkage; returns merge order with heights */
  const act=Array.from({length:n},(_,i)=>[i]); const alive=new Array(n).fill(true); const d=D.map(r=>Float64Array.from(r));
  const merges=[];
  for(let step=0;step<n-1;step++){ let bi=-1,bj=-1,bd=Infinity;
    for(let i=0;i<n;i++){ if(!alive[i]) continue; for(let j=i+1;j<n;j++){ if(!alive[j]) continue; if(d[i][j]<bd){bd=d[i][j];bi=i;bj=j;} } }
    const ni=act[bi].length, nj=act[bj].length;
    for(let k=0;k<n;k++){ if(!alive[k]||k===bi||k===bj) continue; const v=(d[bi][k]*ni+d[bj][k]*nj)/(ni+nj); d[bi][k]=d[k][bi]=v; }
    act[bi]=act[bi].concat(act[bj]); alive[bj]=false; merges.push({members:act[bi].slice(),h:bd}); }
  return merges; }
function cutK(merges,n,k){ /* assign clusters by stopping the merge sequence when k clusters remain */
  const lab=Array.from({length:n},(_,i)=>i); const stop=n-k;
  const parent=Array.from({length:n},(_,i)=>i); const find=x=>{ while(parent[x]!==x){ parent[x]=parent[parent[x]]; x=parent[x]; } return x; };
  for(let s=0;s<Math.max(0,stop);s++){ const m=merges[s]; const root=find(m.members[0]); m.members.forEach(x=>{ parent[find(x)]=root; }); }
  const map=new Map(); const out=lab.map(i=>{ const r=find(i); if(!map.has(r)) map.set(r,map.size); return map.get(r); }); return out; }
function ari(a,b){ const n=a.length; const t=new Map();
  a.forEach((x,i)=>{ const k=x+'|'+b[i]; t.set(k,(t.get(k)||0)+1); });
  const ca=new Map(), cb=new Map(); a.forEach(x=>ca.set(x,(ca.get(x)||0)+1)); b.forEach(x=>cb.set(x,(cb.get(x)||0)+1));
  const c2=v=>v*(v-1)/2; let sij=0; t.forEach(v=>sij+=c2(v)); let sa=0,sb=0; ca.forEach(v=>sa+=c2(v)); cb.forEach(v=>sb+=c2(v));
  const tot=c2(n), exp=sa*sb/tot, mx=(sa+sb)/2; return (sij-exp)/(mx-exp||1); }
function sftFit(k){ /* scale-free topology fit: R^2 of log10 p(k) ~ log10 k */
  const kk=k.filter(v=>v>0); if(kk.length<10) return 0; const mn=Math.min(...kk), mx=Math.max(...kk); if(mx<=mn) return 0;
  const B=10, w=(mx-mn)/B, cnt=new Array(B).fill(0); kk.forEach(v=>cnt[Math.min(B-1,Math.floor((v-mn)/w))]++);
  const xs=[],ys=[]; for(let b=0;b<B;b++){ if(!cnt[b]) continue; xs.push(Math.log10(mn+w*(b+0.5))); ys.push(Math.log10(cnt[b]/kk.length)); }
  if(xs.length<4) return 0; const mx2=xs.reduce((a,b)=>a+b,0)/xs.length, my=ys.reduce((a,b)=>a+b,0)/ys.length;
  let sxy=0,sxx=0,syy=0; for(let i=0;i<xs.length;i++){ sxy+=(xs[i]-mx2)*(ys[i]-my); sxx+=(xs[i]-mx2)**2; syy+=(ys[i]-my)**2; }
  const r=sxy/Math.sqrt(sxx*syy||1); return r*r; }

/* ---------- synthetic data shared by anim and lab ---------- */
function makeData(seed,opt){ const rnd=R.rng(seed); const nS=opt.samples, mods=opt.mods, perMod=opt.perMod, noise=opt.noise;
  const eig=Array.from({length:mods},()=>Float64Array.from({length:nS},()=>R.gauss(rnd)));
  const X=[], truth=[];
  for(let m=0;m<mods;m++) for(let g=0;g<perMod;g++){ const load=opt.strength*(0.6+rnd()*0.7)*(rnd()<0.12?-1:1);
    X.push(Float64Array.from({length:nS},(_,s)=>load*eig[m][s]+R.gauss(rnd))); truth.push(m); }
  for(let g=0;g<noise;g++){ X.push(Float64Array.from({length:nS},()=>R.gauss(rnd))); truth.push(mods); }
  return {X,truth,eig}; }

/* ---- hero: modules emerging from a correlation network ---- */
function netHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(31); let t=0;
  const K=4, per=9; const nodes=[];
  for(let m=0;m<K;m++){ const cx=190+(m%2)*300, cy=120+Math.floor(m/2)*140;
    for(let i=0;i<per;i++){ const a=i/per*6.283+m; nodes.push({m,cx,cy,a,r:30+rnd()*26,x:400+R.gauss(rnd)*120,y:180+R.gauss(rnd)*70}); } }
  const draw=()=>{ const k=Math.min(1,(t%9000)/5000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Genes that move together form modules</text>`;
    nodes.forEach(n=>{ const tx=n.cx+Math.cos(n.a)*n.r, ty=n.cy+Math.sin(n.a)*n.r; n.px=n.x+(tx-n.x)*k; n.py=n.y+(ty-n.y)*k; });
    nodes.forEach((a,i)=>nodes.forEach((b,j)=>{ if(j<=i) return; const same=a.m===b.m; if(!same&&k>0.3) return; if(same||rnd()<0.02) g+=`<line x1="${a.px}" y1="${a.py}" x2="${b.px}" y2="${b.py}" stroke="${same?PAL[a.m]:'var(--line)'}" stroke-width="${same?1.2:0.6}" opacity="${same?0.25+k*0.45:0.25*(1-k)}"/>`; }));
    nodes.forEach(n=>g+=`<circle cx="${n.px}" cy="${n.py}" r="${5+(n.a*7%3)}" fill="${k>0.25?PAL[n.m]:'var(--mute)'}" opacity=".9"/>`);
    g+=`<text x="20" y="330" font-size="13" fill="var(--mute)">Each module is summarised by its first principal component — the module eigengene — which can be correlated with traits.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- soft thresholding ---- */
function softpower(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Soft-thresholding power β <output id="spo"></output></span><input type="range" id="sp" min="1" max="20" value="6"></label>
   <div class="stats" id="sps"></div>
   <p class="note">Raising correlations to a power keeps strong ones and pushes weak ones toward zero, without the all-or-nothing choice a hard cut-off makes. WGCNA picks the smallest β whose network is approximately scale-free (R² ≈ 0.8–0.9) while keeping mean connectivity reasonable.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="spp"></svg></div></div></div>`);
  const d=makeData(7,{samples:30,mods:4,perMod:25,noise:60,strength:0.9});
  const C=corMat(d.X); const n=C.length;
  const stats=[]; for(let b=1;b<=20;b++){ const k=new Float64Array(n);
    for(let i=0;i<n;i++){ let s=0; for(let j=0;j<n;j++){ if(i===j) continue; s+=Math.pow(Math.abs(C[i][j]),b); } k[i]=s; }
    stats.push({b,r2:sftFit([...k]),mean:[...k].reduce((a,c)=>a+c,0)/n}); }
  const paint=()=>{ const b=+R.$('#sp',el).value; R.$('#spo',el).textContent=b; const s=stats[b-1];
    R.$('#sps',el).innerHTML=`<div class="stat"><b>${s.r2.toFixed(2)}</b><span>scale-free fit R²</span></div><div class="stat"><b>${s.mean.toFixed(1)}</b><span>mean connectivity</span></div>`;
    const svg=R.$('#spp',el), W=svg.parentNode.clientWidth||500, H=260, ml=40;
    const X=i=>ml+(i)/19*(W-ml-16), Y=v=>H-32-v*(H-56);
    let p1='',p2=''; const mmax=Math.max(...stats.map(x=>x.mean));
    stats.forEach((x,i)=>{ p1+=(i?' L':'M')+X(i)+','+Y(Math.max(0,x.r2)); p2+=(i?' L':'M')+X(i)+','+Y(x.mean/mmax); });
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">R² (green) and mean connectivity, scaled (blue), against β</text>`;
    g+=`<line x1="${ml}" x2="${W-16}" y1="${Y(0.85)}" y2="${Y(0.85)}" stroke="var(--line)" stroke-dasharray="4 3"/><text x="${W-16}" y="${Y(0.85)-5}" text-anchor="end" font-size="12" fill="var(--mute)">R² = 0.85</text>`;
    g+=`<path d="${p1}" fill="none" stroke="var(--A)" stroke-width="2.5"/><path d="${p2}" fill="none" stroke="var(--C)" stroke-width="2.5"/>`;
    g+=`<circle cx="${X(b-1)}" cy="${Y(Math.max(0,s.r2))}" r="6" fill="var(--A)"/><circle cx="${X(b-1)}" cy="${Y(s.mean/mmax)}" r="6" fill="var(--C)"/>`;
    [1,5,10,15,20].forEach(v=>g+=`<text x="${X(v-1)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`);
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$('#sp',el).oninput=paint; const ro=new ResizeObserver(paint); ro.observe(R.$('#spp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: module detection ---- */
function wgcnaLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Samples <output></output></span><input type="range" id="wn" min="8" max="60" step="2" value="30"></label>
   <label><span>Module strength <output></output></span><input type="range" id="ws" min="0.2" max="1.6" step="0.05" value="0.9"></label>
   <label><span>Unconnected noise genes <output></output></span><input type="range" id="wx" min="0" max="120" step="10" value="60"></label>
   <label><span>Soft power β <output></output></span><input type="range" id="wb" min="1" max="16" value="6"></label>
   <label><span>Clusters to cut <output></output></span><input type="range" id="wk" min="2" max="10" value="5"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="wt" checked style="min-height:0;width:18px;height:18px"> Use topological overlap (TOM) instead of correlation alone</label>
   <button id="wr">New data</button>
   <p class="note">4 real modules of 25 genes plus unconnected noise genes. The heatmap shows the adjacency matrix with genes ordered by the clustering; the bar underneath shows detected modules against the truth.</p></div>
   <div><div class="fig" style="min-height:320px"><svg id="wp"></svg></div><div class="stats" id="wst"></div><div class="verdict" id="wv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=3;
  const paint=()=>{ const nS=+R.$('#wn',el).value, str=+R.$('#ws',el).value, noise=+R.$('#wx',el).value, beta=+R.$('#wb',el).value, kcut=+R.$('#wk',el).value, useTom=R.$('#wt',el).checked;
    const d=makeData(seed*29,{samples:nS,mods:4,perMod:25,noise,strength:str});
    const C=corMat(d.X); const n=C.length;
    const A=[]; for(let i=0;i<n;i++){ A.push(new Float64Array(n)); for(let j=0;j<n;j++) A[i][j]= i===j?1:Math.pow(Math.abs(C[i][j]),beta); }
    const kconn=new Float64Array(n); for(let i=0;i<n;i++){ let s=0; for(let j=0;j<n;j++) if(i!==j) s+=A[i][j]; kconn[i]=s; }
    let Dis;
    if(useTom){ const T=[]; for(let i=0;i<n;i++) T.push(new Float64Array(n));
      for(let i=0;i<n;i++) for(let j=i;j<n;j++){ let s=0; for(let u=0;u<n;u++){ if(u===i||u===j) continue; s+=A[i][u]*A[u][j]; }
        const v=(s+A[i][j])/(Math.min(kconn[i],kconn[j])+1-A[i][j]); T[i][j]=T[j][i]=i===j?1:v; }
      Dis=T.map((r,i)=>Float64Array.from(r,(v,j)=>i===j?0:1-v)); }
    else Dis=A.map((r,i)=>Float64Array.from(r,(v,j)=>i===j?0:1-v));
    const merges=hclustAvg(Dis,n); const lab=cutK(merges,n,kcut);
    const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>lab[a]-lab[b]||d.truth[a]-d.truth[b]);
    /* match detected clusters to truth modules for scoring */
    const realIdx=d.truth.map((t2,i)=>t2<4?i:-1).filter(i=>i>=0);
    const score=ari(realIdx.map(i=>lab[i]),realIdx.map(i=>d.truth[i]));
    const svg=R.$('#wp',el), W=Math.min(svg.parentNode.clientWidth||440,460), cell=W/n, H=W+70;
    let g=''; for(let a=0;a<n;a++){ const i=order[a]; for(let b=0;b<n;b++){ const j=order[b]; const v=A[i][j]; if(v<0.05) continue;
      g+=`<rect x="${b*cell}" y="${a*cell}" width="${cell+0.4}" height="${cell+0.4}" fill="var(--T)" opacity="${Math.min(1,v).toFixed(2)}"/>`; } }
    order.forEach((i,a)=>{ g+=`<rect x="${a*cell}" y="${W+8}" width="${cell+0.4}" height="12" fill="${PAL[lab[i]%PAL.length]}"/>`;
      g+=`<rect x="${a*cell}" y="${W+26}" width="${cell+0.4}" height="12" fill="${d.truth[i]<4?PAL[d.truth[i]]:'var(--line)'}"/>`; });
    g+=`<text x="0" y="${W+54}" font-size="12" fill="var(--mute)">top bar: detected modules · bottom bar: truth (grey = noise gene)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=(H+8)+'px'; svg.innerHTML=g;
    const r2=sftFit([...kconn]);
    R.$('#wst',el).innerHTML=`<div class="stat"><b>${score.toFixed(2)}</b><span>agreement with truth (ARI)</span></div><div class="stat"><b>${r2.toFixed(2)}</b><span>scale-free fit R²</span></div><div class="stat"><b>${n}</b><span>genes in the network</span></div>`;
    let v=''; if(nS<15) v+='<b>Too few samples:</b> correlations estimated from under ~15 samples are unstable, so modules fragment and noise genes join them. WGCNA\'s own guidance is a minimum of about 15–20 samples, and 30+ for reliable modules. ';
    if(!useTom&&noise>40) v+='Without TOM, noise genes with one spuriously high correlation get pulled into modules; TOM asks whether two genes share <i>neighbours</i>, which is far more robust. ';
    if(beta<3) v+='A low β keeps weak correlations, so everything connects to everything. ';
    if(beta>12) v+='A very high β leaves only the strongest edges and can break real modules apart. ';
    if(!v) v=`Modules recovered cleanly (ARI ${score.toFixed(2)}). In a real analysis you would then compute module eigengenes, correlate them with traits, and look at hub genes inside the modules that matter.`;
    R.$('#wv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,120);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#wr',el).onclick=()=>{seed++;paint();};
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,150);}); ro.observe(R.$('#wp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'coexpr', title:'Co-expression networks & clustering', short:'Co-expression networks', track:'Networks, modelling & interpretation', color:'var(--G)', level:'Intermediate', time:'≈ 4 hours', hero:'netHero',
 tagline:'Group genes that move together: correlation networks, WGCNA soft-thresholding and topological overlap, module eigengenes and trait correlation, hub genes, preservation — and the clustering methods behind it all.',
 overview:`<p>Differential expression asks about one gene at a time. <b>Co-expression analysis</b> asks which genes change <i>together</i> across samples, grouping them into <b>modules</b> that often correspond to pathways, cell types or shared regulation. A module can then be summarised by a single number per sample — its <b>eigengene</b> — and correlated with clinical traits, which collapses twenty thousand tests into a few dozen.</p>
 <p>The best-known framework is <b>WGCNA</b>, and its two ideas carry well beyond it: <i>soft-thresholding</i> instead of an arbitrary correlation cut-off, and <i>topological overlap</i>, which asks whether two genes share neighbours rather than whether they merely correlate. This module also covers the general clustering toolkit (hierarchical, k-means, consensus) and how to tell a real module from a comfortable illusion.</p>`,
 objectives:['Decide when co-expression adds something that differential expression cannot','Choose a soft power using scale-free topology and mean connectivity','Explain adjacency, topological overlap and dynamic tree cutting','Compute module eigengenes and relate them to traits and to each other','Identify hub genes and assess module preservation in independent data','Choose and validate a clustering method, including number of clusters'],
 concepts:[
  {title:'When co-expression helps',html:`<ul><li><b>No clear contrast.</b> A cohort with continuous traits (age, tumour purity, drug response) has no two-group comparison; module–trait correlation gives structure anyway.</li>
  <li><b>Too many hits.</b> Three thousand differential genes become ten modules with interpretable themes.</li>
  <li><b>Unannotated genes.</b> Guilt-by-association: an uncharacterised gene inside a mitochondrial module is a candidate mitochondrial gene.</li>
  <li><b>Cross-condition comparison.</b> Build modules in one data set, test whether they are preserved in another (disease vs control, species, tissue).</li></ul>
  <div class="key">Co-expression needs variation across many samples. WGCNA's authors recommend at least 15–20 samples and prefer 30+; with fewer, correlations are too noisy and "modules" are artefacts.</div>`},
  {title:'From correlation to adjacency',anim:'softpower',caption:'Move β and watch the scale-free fit rise while mean connectivity falls.',html:`<p>Start with a correlation matrix between genes (Pearson on variance-stabilised data, or biweight midcorrelation, which resists outliers). A <b>hard threshold</b> ("edge if |r| &gt; 0.7") throws away the difference between 0.69 and 0.71. <b>Soft-thresholding</b> instead raises the correlation to a power β: a(i,j) = |cor(i,j)|<sup>β</sup>, which preserves the continuous nature of the relationship while suppressing weak edges.</p>
  <p>β is chosen so the network is approximately <b>scale-free</b> — a few hubs, many low-connectivity genes, as biological networks tend to be. In practice: take the smallest β with R² ≈ 0.8–0.9 and a mean connectivity that is not vanishing. Defaults when the curve is flat: 6 for unsigned, 12 for signed networks.</p>
  <p><b>Signed vs unsigned</b>: an unsigned network treats r = −0.9 like r = +0.9, mixing activated and repressed genes in one module. Signed (or "signed hybrid") networks are usually preferable for interpretation.</p>`},
  {title:'Topological overlap and module detection',html:`<p>Two genes may correlate by chance. The <b>topological overlap measure (TOM)</b> also counts their shared neighbours: genes connected to the same set of other genes get high TOM even if their direct correlation is moderate. Clustering on 1 − TOM is much more robust to noise than clustering on correlation alone — the lab below lets you switch it off and watch noise genes invade the modules.</p>
  <p>Modules come from <b>hierarchical clustering</b> (average linkage) of the TOM dissimilarity, cut with <b>dynamic tree cut</b>, which adapts the cut height to each branch rather than slicing the dendrogram at one level. Afterwards, modules whose eigengenes correlate above ~0.75 are usually merged.</p>`},
  {title:'Eigengenes, traits and hubs',html:`<ul><li><b>Module eigengene (ME)</b>: the first principal component of the module's scaled expression — one value per sample summarising the module.</li>
  <li><b>Module–trait correlation</b>: correlate MEs with age, stage, treatment, survival time. This is a small, interpretable table of tests, far better behaved than 20,000 gene-wise tests.</li>
  <li><b>Module membership (kME)</b>: correlation of each gene with its module eigengene. High-kME genes are <b>hubs</b> — central, usually well connected, often but not always functionally important.</li>
  <li><b>Gene significance (GS)</b>: correlation of each gene with the trait. Plotting GS against kME inside a trait-related module highlights candidate drivers.</li>
  <li><b>Enrichment</b> of each module (previous module of this course) names the biology.</li></ul>`},
  {title:'Validation and preservation',html:`<p>Modules always appear — even in random data, clustering returns clusters. The question is whether they are reproducible.</p>
  <ul><li><b>Module preservation statistics</b> (WGCNA's <code>modulePreservation</code>, Z<sub>summary</sub>) test whether a module found in one data set holds together in an independent one: Z &gt; 10 is strong, &lt; 2 is no evidence.</li>
  <li><b>Resampling</b>: rebuild the network on bootstrap samples and measure how often gene pairs land in the same module.</li>
  <li><b>Biological coherence</b>: a module with no enrichment, no trait correlation and no preservation is probably noise or a batch effect.</li>
  <li>Always check whether a module correlates with a technical variable (batch, RIN, library size) before claiming biology.</li></ul>`},
  {title:'Clustering beyond WGCNA',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Use</th><th>Caution</th></tr></thead><tbody>
  <tr><td>Hierarchical (average/Ward)</td><td>Genes or samples; dendrogram shows structure</td><td>Linkage and distance choices change everything</td></tr>
  <tr><td>k-means / PAM</td><td>Fast, large data</td><td>Needs k; sensitive to scaling and initialisation</td></tr>
  <tr><td>Consensus clustering</td><td>Choosing k, assessing stability</td><td>Can produce apparent structure in null data</td></tr>
  <tr><td>Graph clustering (Leiden)</td><td>Single-cell and large networks</td><td>Resolution parameter sets granularity</td></tr>
  <tr><td>MEGENA, CEMiTool, hdWGCNA</td><td>Alternative or single-cell co-expression</td><td>Single-cell sparsity requires metacells or pseudobulk</td></tr></tbody></table></div>
  <p>Evaluate with silhouette width, gap statistic or consensus scores, and check stability under resampling — not by the prettiness of the heatmap. For single-cell data, build co-expression on <b>metacells</b> or pseudobulk; raw single-cell correlations are dominated by sparsity.</p>`}
 ],
 workflow:{title:'A WGCNA analysis end to end',steps:[
  {phase:'pre',name:'Prepare the matrix',tools:'DESeq2 vst, limma',in:'Counts or intensities',out:'Normalised matrix',what:'Variance-stabilise, remove outlier samples, keep the most variable genes (e.g. 5,000–15,000). Regress out or include technical covariates.',qc:'Sample dendrogram shows no extreme outliers.'},
  {phase:'core',name:'Choose soft power',tools:'pickSoftThreshold',in:'Normalised matrix',out:'β',what:'Scan β, pick the smallest with scale-free R² ≈ 0.85 and sensible connectivity.',lang:'r',cmd:'sft <- pickSoftThreshold(datExpr, powerVector = 1:20, networkType = "signed")\nplot(sft$fitIndices$Power, -sign(sft$fitIndices$slope) * sft$fitIndices$SFT.R.sq)'},
  {phase:'core',name:'Build the network',tools:'blockwiseModules',in:'β',out:'Modules',what:'Adjacency, TOM, hierarchical clustering, dynamic tree cut, merge similar modules.',lang:'r',cmd:'net <- blockwiseModules(datExpr, power = 6, networkType = "signed",\n                        TOMType = "signed", minModuleSize = 30,\n                        mergeCutHeight = 0.25, numericLabels = TRUE, maxBlockSize = 20000)'},
  {phase:'qc',name:'Check modules',tools:'eigengene correlation, technical covariates',in:'Modules',out:'Checked modules',what:'Module sizes, grey (unassigned) fraction, correlation of eigengenes with batch, RIN, library size.',qc:'Grey module not dominant; no module is purely technical.'},
  {phase:'core',name:'Module eigengenes',tools:'moduleEigengenes',in:'Checked modules',out:'ME matrix',what:'One value per module per sample.',lang:'r',cmd:'MEs <- moduleEigengenes(datExpr, colors = net$colors)$eigengenes\nMEs <- orderMEs(MEs)'},
  {phase:'down',name:'Module–trait relationships',tools:'cor, corPvalueStudent',in:'ME matrix',out:'Trait table',what:'Correlate eigengenes with clinical or experimental traits; adjust for multiple testing across modules.',lang:'r',cmd:'modTrait <- cor(MEs, traits, use = "p")\nmodP <- corPvalueStudent(modTrait, nrow(datExpr))'},
  {phase:'down',name:'Hub genes',tools:'kME, GS',in:'Trait table',out:'Candidate genes',what:'Rank genes by module membership and trait significance within relevant modules.'},
  {phase:'down',name:'Enrichment',tools:'clusterProfiler',in:'Candidate genes',out:'Module annotation',what:'Name each module by the biology its genes share.'},
  {phase:'out',name:'Preservation & export',tools:'modulePreservation, Cytoscape',in:'Module annotation',out:'Validated modules',what:'Test preservation in an independent cohort; export edges for visualisation.',lang:'r',cmd:'mp <- modulePreservation(list(ref = datExpr, test = datExpr2),\n                         list(ref = net$colors), nPermutations = 100)'}]},
 codeIntro:'R with WGCNA; hdWGCNA extends it to single-cell data via metacells.',
 code:[
  {title:'Full WGCNA skeleton',lang:'r',code:'library(WGCNA); enableWGCNAThreads(8)\noptions(stringsAsFactors = FALSE)\n\nvsd <- DESeq2::vst(dds)\ndatExpr <- t(assay(vsd)[head(order(-rowVars(assay(vsd))), 10000), ])   # samples x genes\ngsg <- goodSamplesGenes(datExpr); datExpr <- datExpr[gsg$goodSamples, gsg$goodGenes]\n\nsft <- pickSoftThreshold(datExpr, powerVector = 1:20, networkType = "signed", verbose = 0)\nbeta <- sft$powerEstimate\n\nnet <- blockwiseModules(datExpr, power = beta, networkType = "signed", TOMType = "signed",\n                        minModuleSize = 30, mergeCutHeight = 0.25,\n                        numericLabels = TRUE, saveTOMs = FALSE, maxBlockSize = 20000)\ntable(net$colors)\nMEs <- orderMEs(moduleEigengenes(datExpr, labels2colors(net$colors))$eigengenes)'},
  {title:'Module–trait heatmap and hub genes',lang:'r',code:'traits <- meta[rownames(datExpr), c("age", "stage", "response")]\nmodTrait <- cor(MEs, traits, use = "p")\nmodP <- corPvalueStudent(modTrait, nrow(datExpr))\nlabeledHeatmap(Matrix = modTrait, xLabels = colnames(traits), yLabels = colnames(MEs),\n               textMatrix = paste0(signif(modTrait, 2), "\\n(", signif(modP, 1), ")"),\n               colors = blueWhiteRed(50), setStdMargins = FALSE)\n\nkME <- signedKME(datExpr, MEs)\nmod <- "blue"\nhub <- sort(kME[labels2colors(net$colors) == mod, paste0("kME", mod)], decreasing = TRUE)\nhead(names(hub), 20)'},
  {title:'Preservation in an independent cohort',lang:'r',code:'multiExpr  <- list(ref = list(data = datExpr), test = list(data = datExpr2))\nmultiColor <- list(ref = labels2colors(net$colors))\nmp <- modulePreservation(multiExpr, multiColor, referenceNetworks = 1,\n                         nPermutations = 100, randomSeed = 1, verbose = 0)\nz <- mp$preservation$Z$ref.test[[2]][, "Zsummary.pres"]\ndata.frame(module = rownames(mp$preservation$Z$ref.test[[2]]), Zsummary = round(z, 1))',note:'Z > 10 strong preservation, 2–10 weak, < 2 none. Modules that are not preserved should not be reported as biology.'},
  {title:'Single-cell co-expression with metacells',lang:'r',code:'library(hdWGCNA); library(Seurat)\nso <- SetupForWGCNA(so, gene_select = "fraction", fraction = 0.05, wgcna_name = "tumour")\nso <- MetacellsByGroups(so, group.by = c("celltype", "sample"), k = 25, max_shared = 10,\n                        ident.group = "celltype")\nso <- NormalizeMetacells(so)\nso <- SetDatExpr(so, group_name = "Malignant", group.by = "celltype")\nso <- TestSoftPowers(so); so <- ConstructNetwork(so, soft_power = 8, tom_name = "tumour")\nso <- ModuleEigengenes(so); so <- ModuleConnectivity(so)\nGetHubGenes(so, n_hubs = 10)'}],
 sim:'wgcnaLab', simTitle:'Lab: build a co-expression network', simIntro:'Four true modules plus unconnected noise genes. Change the number of samples, module strength, soft power and how many clusters you cut — and switch topological overlap off to see why it exists.',
 sims:{wgcnaLab}, anims:{netHero,softpower},
 pitfalls:[
  {t:'Too few samples',d:'Correlations from 8–10 samples are mostly noise; modules will appear anyway and mean nothing.'},
  {t:'Unsigned networks by default',d:'Mixing positively and negatively correlated genes makes modules hard to interpret. Prefer signed.'},
  {t:'Modules that are batch effects',d:'Correlate every eigengene with technical variables before interpreting biology.'},
  {t:'Hub genes assumed causal',d:'High connectivity means central in a correlation structure, not necessary or druggable. Validate.'},
  {t:'No preservation test',d:'Clustering always returns clusters. Without independent data or resampling, a module is a hypothesis.'},
  {t:'Single-cell correlations on raw counts',d:'Dropout dominates; use metacells, pseudobulk or methods designed for sparsity.'}],
 practice:{intro:'A correlation network is a set of statements about one dataset; sample size, normalisation and module definition determine almost all of what it says.',dos:['<b>Use enough samples</b> — correlation estimates below ~20 samples are too noisy for network inference; 30+ is a reasonable floor.','<b>Use variance-stabilised or log data</b>, not raw counts.','<b>Check the scale-free fit when choosing the soft-threshold power</b> and report the value used.','<b>Collapse duplicate probes/genes</b> before building the network.','<b>Check module robustness</b> by resampling or across independent cohorts (module preservation statistics).','<b>Correlate modules with traits using the module eigengene</b>, and correct for multiple testing across modules.','<b>Inspect what drives a module</b> — a cell-type proportion shift produces modules that look like regulation.'],donts:['<b>Don\'t interpret a correlation edge as a regulatory relationship.</b>','<b>Don\'t build a network on bulk tissue and interpret modules as intracellular programmes</b> without considering composition.','<b>Don\'t pick the soft-threshold power to get the module count you wanted.</b>','<b>Don\'t report hub genes as drivers</b> — hubness is a property of the correlation structure.','<b>Don\'t remove batch effects and then interpret remaining structure as purely biological</b> without saying what was removed.','<b>Don\'t compare module membership across studies</b> without a preservation analysis.'],recovery:[{s:'One enormous module containing most genes',c:'Soft-threshold power too low, or a dominant global effect (batch, RIN, cell composition).',f:'Check the scale-free fit; inspect the eigengene against technical covariates.'},{s:'Many tiny modules',c:'Power too high or minimum module size too small.',f:'Raise the minimum module size and merge modules by eigengene correlation.'},{s:'The top module correlates with RNA integrity or batch',c:'Technical variation.',f:'Regress out the covariate or include it in the model; report that you did.'},{s:'Modules do not replicate in an independent cohort',c:'Overfitting to one dataset.',f:'Report module preservation Z-scores; treat non-preserved modules as dataset-specific.'},{s:'Modules map cleanly onto cell types',c:'Composition, not coexpression within cells.',f:'Deconvolve and adjust, or move to single-cell data.'}],rules:'<b>Sample size, power selection and preservation.</b> A module that does not replicate is a description of one dataset.'},
 quiz:[
  {q:'Why raise correlations to a power β instead of applying a hard cut-off?',o:['It is faster','It keeps the continuous strength of relationships while suppressing weak edges','It removes batch effects','It makes the matrix sparse'],a:1,why:'Soft-thresholding avoids the arbitrary loss of information at a hard threshold.'},
  {q:'What does the topological overlap measure add over correlation?',o:['It corrects p-values','It counts shared neighbours, so chance correlations are down-weighted','It normalises library size','It clusters samples'],a:1,why:'TOM asks whether two genes connect to the same other genes.'},
  {q:'What is a module eigengene?',o:['The hub gene','The first principal component of the module\'s expression, one value per sample','The most differentially expressed gene','The module average p-value'],a:1,why:'It summarises the module per sample for trait correlation.'},
  {q:'A module correlates strongly with RIN and library size. What should you conclude?',o:['It is a key biological module','It likely reflects technical variation, not biology','It needs a higher β','It proves degradation causes disease'],a:1,why:'Technical confounders produce coherent, strong modules.'},
  {q:'How do you show a module is more than a clustering artefact?',o:['Increase β','Test preservation in an independent dataset (Zsummary) or by resampling','Add more genes','Use k-means instead'],a:1,why:'Reproducibility in independent data is the standard evidence.'},
  {q:'Why use metacells for single-cell co-expression?',o:['To reduce file size','To overcome dropout-driven sparsity that distorts gene–gene correlations','To remove doublets','To call peaks'],a:1,why:'Aggregating similar cells restores usable correlation structure.'}],
 resources:[
  {t:'WGCNA tutorials',u:'https://horvath.genetics.ucla.edu/html/CoexpressionNetwork/Rpackages/WGCNA/Tutorials/',d:'the original step-by-step tutorials'},
  {t:'hdWGCNA',u:'https://smorabit.github.io/hdWGCNA/',d:'co-expression networks in single-cell data'},
  {t:'CEMiTool',u:'https://bioconductor.org/packages/CEMiTool/',d:'automated co-expression module analysis'},
  {t:'Computational Genomics with R — clustering',u:'https://compgenomr.github.io/book/',d:'clustering methods and validation'},
  {t:'Cytoscape',u:'https://cytoscape.org/',d:'network visualisation and analysis'},
  {t:'Linear models in R (Monash)',u:'https://monashdatafluency.github.io/r-linear/',d:'background for module–trait modelling'}]
});
})();
