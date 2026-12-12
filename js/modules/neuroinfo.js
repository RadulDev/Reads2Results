/* Module: Neuroinformatics & connectomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: scales ---- */
function connHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Synaptic scale: every neuron, every synapse, from electron microscopy','Mesoscale: projections between brain regions, from tracer injections','Macroscale: white-matter pathways and co-activation, from MRI','Every scale gives a graph — and the graph is only as good as the parcellation'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(37);
    if(ph===0){ for(let i=0;i<9;i++){ const x=120+rnd()*560, y=100+rnd()*180;
        let d=`M${x},${y} `; for(let k=0;k<5;k++) d+=`Q${x+(rnd()-0.5)*120},${y+(rnd()-0.5)*120} ${x+(rnd()-0.5)*220},${y+(rnd()-0.5)*160} `;
        g+=`<path d="${d}" stroke="${['var(--C)','var(--A)','var(--T)','var(--G)'][i%4]}" stroke-width="2" fill="none" opacity=".7"/><circle cx="${x}" cy="${y}" r="9" fill="${['var(--C)','var(--A)','var(--T)','var(--G)'][i%4]}"/>`; }
      g+=`<text x="100" y="326" font-size="12.5" fill="var(--mute)">petabytes of images, machine segmentation, then human proofreading — the bottleneck is the proofreading</text>`; }
    if(ph===1){ const regs=[[200,140],[330,110],[460,140],[560,200],[460,270],[330,300],[200,260],[330,200]];
      regs.forEach(([x,y],i)=>g+=`<ellipse cx="${x}" cy="${y}" rx="40" ry="28" fill="${['var(--C)','var(--A)','var(--T)','var(--G)'][i%4]}" opacity=".3" stroke="${['var(--C)','var(--A)','var(--T)','var(--G)'][i%4]}"/>`);
      [[7,0],[7,1],[7,2],[7,3],[1,2],[3,4],[5,6],[0,6],[2,3]].forEach(([a,b])=>g+=`<line x1="${regs[a][0]}" y1="${regs[a][1]}" x2="${regs[b][0]}" y2="${regs[b][1]}" stroke="var(--line)" stroke-width="${1+(a+b)%4}"/>`);
      g+=`<text x="100" y="330" font-size="12.5" fill="var(--mute)">edge weight = projection strength; direction is known, which MRI cannot give you</text>`; }
    if(ph===2){ g+=`<path d="M160,250 C200,120 330,80 400,110 C470,80 600,120 640,250" stroke="var(--line)" stroke-width="3" fill="none"/>`;
      for(let i=0;i<22;i++){ const a=rnd()*Math.PI, r=120+rnd()*70;
        let d=`M${400-Math.cos(a)*r},${240-Math.sin(a)*r*0.8} `;
        d+=`Q400,${150-rnd()*60} ${400+Math.cos(a*0.7+1)*r},${240-Math.sin(a*0.7+1)*r*0.8}`;
        g+=`<path d="${d}" stroke="${['var(--C)','var(--A)','var(--T)'][i%3]}" stroke-width="1.8" fill="none" opacity=".6"/>`; }
      g+=`<text x="100" y="320" font-size="12.5" fill="var(--T)">tractography streamlines are inferences from diffusion, not observed axons</text>`; }
    if(ph===3){ const n=14; const cx=250, cy=190, rr=110;
      for(let i=0;i<n;i++){ const a=i/n*6.283; g+=`<circle cx="${cx+Math.cos(a)*rr}" cy="${cy+Math.sin(a)*rr}" r="7" fill="var(--C)"/>`; }
      for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) if(rnd()<0.22){ const a1=i/n*6.283,a2=j/n*6.283;
        g+=`<line x1="${cx+Math.cos(a1)*rr}" y1="${cy+Math.sin(a1)*rr}" x2="${cx+Math.cos(a2)*rr}" y2="${cy+Math.sin(a2)*rr}" stroke="var(--line)" stroke-width="1"/>`; }
      for(let i=0;i<10;i++) for(let j=0;j<10;j++) g+=`<rect x="${470+j*22}" y="${110+i*16}" width="20" height="14" fill="var(--C)" opacity="${(i===j?0:0.12+((i*j)%5)/7)}"/>`;
      g+=`<text x="580" y="100" text-anchor="middle" font-size="12" fill="var(--mute)">connectivity matrix</text>`;
      g+=`<text x="100" y="330" font-size="12.5" fill="var(--mute)">change the parcellation and every graph metric changes — report the atlas, always</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- modalities ---- */
function modalities(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Electron microscopy connectomics','Serial-section EM at nanometre resolution, machine segmentation, synapse detection, then proofreading. Gives true synaptic wiring with direction and polarity. Complete for <i>C. elegans</i> and an adult fruit fly brain; a cubic millimetre of mouse cortex is the current mammalian frontier. Petabyte datasets, enormous proofreading cost, and one animal per connectome.','var(--C)'],
   ['Tracer-based mesoscale','Inject an anterograde or retrograde tracer, image the whole brain, and quantify projection density between regions. The Allen Mouse Brain Connectivity Atlas is the reference. Directed and quantitative, at regional rather than cellular resolution, and only feasible in model animals.','var(--A)'],
   ['Diffusion MRI tractography','Infer fibre orientation from water diffusion and trace streamlines between regions. The only non-invasive route to human structural connectivity — and an inference, not an observation. Validation studies consistently find substantial false positives, particularly for long-range and crossing-fibre pathways. No direction, no polarity.','var(--T)'],
   ['Functional connectivity','Correlate BOLD time series between regions. Measures statistical co-activation, not anatomy. Highly sensitive to head motion, physiological noise and preprocessing choices, especially whether global signal is regressed.','var(--G)'],
   ['Electrophysiology','Neuropixels and multi-electrode arrays record spiking from hundreds to thousands of neurons. Gives activity at the right timescale; connectivity must be inferred statistically, which is hard and prone to common-input confounds.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['EM','tracer','dMRI','fMRI','ephys'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(5+cur*11);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    if(cur===0){ for(let i=0;i<30;i++){ const x=100+rnd()*600, y=90+rnd()*160, w=20+rnd()*60, h=14+rnd()*40;
        g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${6+rnd()*10}" fill="${['var(--C)','var(--A)','var(--T)','var(--G)','#8b5cf6'][i%5]}" opacity=".35" stroke="${['var(--C)','var(--A)','var(--T)','var(--G)','#8b5cf6'][i%5]}"/>`; }
      g+=`<text x="100" y="276" font-size="12.5" fill="var(--mute)">segmented processes in one EM section; the same objects must be linked across thousands of sections</text>`; }
    if(cur===1){ g+=`<ellipse cx="400" cy="180" rx="280" ry="100" fill="var(--panel2)" stroke="var(--line)"/><circle cx="250" cy="160" r="16" fill="${c}"/><text x="250" y="132" text-anchor="middle" font-size="11.5" fill="${c}">injection</text>`;
      for(let i=0;i<9;i++){ const x=320+i*42, y=150+Math.sin(i)*40; g+=`<circle cx="${x}" cy="${y}" r="${12-i*0.8}" fill="${c}" opacity="${0.8-i*0.08}"/>`; }
      g+=`<text x="100" y="276" font-size="12.5" fill="var(--mute)">projection density measured in target regions — directed, quantitative, invasive</text>`; }
    if(cur===2){ for(let i=0;i<30;i++){ const y=100+i*5; const bad=i>12&&i<18;
        g+=`<path d="M120,${y} C280,${y-40+rnd()*20} 520,${y+30-rnd()*20} 680,${y}" stroke="${bad?'var(--T)':c}" stroke-width="${bad?2:1.4}" fill="none" opacity="${bad?0.9:0.35}"/>`; }
      g+=`<text x="120" y="278" font-size="12.5" fill="var(--T)">some streamlines connect regions with no real pathway — and look identical to the real ones</text>`; }
    if(cur===3){ ['region A','region B'].forEach((lab,r)=>{ const y=120+r*70; let d='';
        for(let x=0;x<=560;x+=4){ const v=Math.sin(x/38)*18+Math.sin(x/13+r)*7+(r?R.gauss(rnd)*3:R.gauss(rnd)*3); d+=(x?'L':'M')+(120+x)+','+(y-v); }
        g+=`<path d="${d}" stroke="${c}" stroke-width="2" fill="none" opacity="${r?0.7:1}"/><text x="110" y="${y+4}" text-anchor="end" font-size="12" fill="var(--ink)">${lab}</text>`; });
      g+=`<text x="120" y="256" font-size="12.5" fill="var(--mute)">r = 0.71 — but a single head movement can create or destroy a correlation this size</text>`; }
    if(cur===4){ for(let i=0;i<12;i++){ const y=92+i*15; let d=`M130,${y} `;
        for(let x=0;x<=540;x+=6){ d+=(rnd()<0.035)?`L${130+x},${y-11} L${130+x+2},${y} `:`L${130+x},${y} `; }
        g+=`<path d="${d}" stroke="${c}" stroke-width="1.3" fill="none"/>`; }
      g+=`<text x="130" y="288" font-size="12.5" fill="var(--mute)">correlated firing may reflect a shared input rather than a connection between the two cells</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: null models for graph metrics ---- */
function nullLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Nodes <output></output></span><input type="range" id="nn" min="40" max="160" step="10" value="100"></label>
   <label><span>Edge density (%) <output></output></span><input type="range" id="nd" min="4" max="30" value="12"></label>
   <label><span>Distance dependence of wiring <output></output></span><input type="range" id="nl" min="0" max="100" value="75"></label>
   <label><span>Extra long-range edges (%) <output></output></span><input type="range" id="ng" min="0" max="40" value="6"></label>
   <button id="nb">Resample</button>
   <p class="note">A spatially embedded network: nodes on a ring, connection probability falling with distance, plus a few long-range edges. Three nulls are built from the same graph — the conclusion depends on which one you compare against.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="np"></svg></div><div class="stats" id="nst"></div><div class="verdict" id="nvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=6;
  const metrics=(adj,N)=>{
    /* clustering coefficient */
    let C=0, cnt=0;
    for(let i=0;i<N;i++){ const nb=[]; for(let j=0;j<N;j++) if(adj[i][j]) nb.push(j);
      const k=nb.length; if(k<2){ continue; }
      let links=0; for(let a=0;a<k;a++) for(let b=a+1;b<k;b++) if(adj[nb[a]][nb[b]]) links++;
      C+=2*links/(k*(k-1)); cnt++; }
    C=cnt?C/cnt:0;
    /* characteristic path length via BFS */
    let tot=0, pairs=0;
    for(let s=0;s<N;s++){ const dist=new Int32Array(N).fill(-1); dist[s]=0; const q=[s];
      for(let qi=0;qi<q.length;qi++){ const u=q[qi]; for(let v=0;v<N;v++) if(adj[u][v]&&dist[v]<0){ dist[v]=dist[u]+1; q.push(v); } }
      for(let v=0;v<N;v++) if(v!==s&&dist[v]>0){ tot+=dist[v]; pairs++; } }
    const L=pairs?tot/pairs:Infinity;
    return {C,L};
  };
  const paint=()=>{ const N=+R.$('#nn',el).value, dens=+R.$('#nd',el).value/100, lam=+R.$('#nl',el).value/100, lr=+R.$('#ng',el).value/100;
    const rnd=R.rng(seed*51);
    const ringDist=(i,j)=>{ const d=Math.abs(i-j); return Math.min(d,N-d); };
    /* build spatial graph with the requested density */
    const w=[]; for(let i=0;i<N;i++){ w.push([]); for(let j=0;j<N;j++) w[i].push(i===j?0:Math.exp(-lam*6*ringDist(i,j)/(N/2))+lr*0.4); }
    const cand=[]; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++) cand.push([i,j,w[i][j]*(0.5+rnd())]);
    cand.sort((a,b)=>b[2]-a[2]);
    const M=Math.round(dens*N*(N-1)/2);
    const adj=Array.from({length:N},()=>new Uint8Array(N));
    const deg=new Int32Array(N);
    for(let k=0;k<M&&k<cand.length;k++){ const [i,j]=cand[k]; adj[i][j]=adj[j][i]=1; deg[i]++; deg[j]++; }
    const real=metrics(adj,N);
    /* null 1: Erdos-Renyi with same density */
    const er=Array.from({length:N},()=>new Uint8Array(N));
    { let placed=0; while(placed<M){ const i=Math.floor(rnd()*N), j=Math.floor(rnd()*N); if(i!==j&&!er[i][j]){ er[i][j]=er[j][i]=1; placed++; } } }
    const nullER=metrics(er,N);
    /* null 2: degree-preserving double-edge swap */
    const dp=adj.map(r=>Uint8Array.from(r));
    { const edges=[]; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++) if(dp[i][j]) edges.push([i,j]);
      for(let s=0;s<edges.length*12;s++){ const a=Math.floor(rnd()*edges.length), b=Math.floor(rnd()*edges.length);
        const [u,v]=edges[a], [x,y]=edges[b];
        if(new Set([u,v,x,y]).size<4) continue;
        if(dp[u][y]||dp[x][v]) continue;
        dp[u][v]=dp[v][u]=0; dp[x][y]=dp[y][x]=0; dp[u][y]=dp[y][u]=1; dp[x][v]=dp[v][x]=1;
        edges[a]=[u,y]; edges[b]=[x,v]; } }
    const nullDP=metrics(dp,N);
    /* null 3: distance-preserving - rewire only among pairs at similar distance */
    const sp=adj.map(r=>Uint8Array.from(r));
    { const edges=[]; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++) if(sp[i][j]) edges.push([i,j]);
      for(let s=0;s<edges.length*12;s++){ const a=Math.floor(rnd()*edges.length), b=Math.floor(rnd()*edges.length);
        const [u,v]=edges[a], [x,y]=edges[b];
        if(new Set([u,v,x,y]).size<4) continue;
        if(Math.abs(ringDist(u,v)-ringDist(x,y))>Math.max(1,N*0.04)) continue;   // preserve distance bin
        if(Math.abs(ringDist(u,y)-ringDist(u,v))>Math.max(1,N*0.04)) continue;
        if(sp[u][y]||sp[x][v]) continue;
        sp[u][v]=sp[v][u]=0; sp[x][y]=sp[y][x]=0; sp[u][y]=sp[y][u]=1; sp[x][v]=sp[v][x]=1;
        edges[a]=[u,y]; edges[b]=[x,v]; } }
    const nullSP=metrics(sp,N);
    const sigma=nl=>((real.C/Math.max(nl.C,1e-9))/(real.L/Math.max(nl.L,1e-9)));
    const sER=sigma(nullER), sDP=sigma(nullDP), sSP=sigma(nullSP);
    const svg=R.$('#np',el), W=svg.parentNode.clientWidth||520, H=300;
    /* ring graph */
    const cx=Math.min(150,W*0.26), cy=130, rr=95;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">the measured network</text>`;
    for(let i=0;i<N;i++) for(let j=i+1;j<N;j++) if(adj[i][j]){ const a1=i/N*6.283,a2=j/N*6.283;
      const far=ringDist(i,j)>N*0.2;
      g+=`<line x1="${(cx+Math.cos(a1)*rr).toFixed(1)}" y1="${(cy+Math.sin(a1)*rr).toFixed(1)}" x2="${(cx+Math.cos(a2)*rr).toFixed(1)}" y2="${(cy+Math.sin(a2)*rr).toFixed(1)}" stroke="${far?'var(--T)':'var(--C)'}" stroke-width="${far?1.1:0.7}" opacity="${far?0.65:0.3}"/>`; }
    for(let i=0;i<N;i++){ const a=i/N*6.283; g+=`<circle cx="${(cx+Math.cos(a)*rr).toFixed(1)}" cy="${(cy+Math.sin(a)*rr).toFixed(1)}" r="2.4" fill="var(--ink)"/>`; }
    /* sigma bars */
    const bx=cx+rr+60, bw=W-bx-40;
    g+=`<text x="${bx}" y="34" font-size="12" fill="var(--mute)">small-world σ against three nulls</text>`;
    const mxs=Math.max(sER,sDP,sSP,1.6);
    [['random (Erdős–Rényi)',sER,'var(--T)'],['degree-preserving',sDP,'var(--A)'],['distance-preserving',sSP,'var(--G)']].forEach(([n,v,c],i)=>{ const y=56+i*56;
      g+=`<text x="${bx}" y="${y}" font-size="12" fill="var(--ink)">${n}</text>`;
      g+=`<rect x="${bx}" y="${y+6}" width="${Math.max(2,v/mxs*bw)}" height="18" rx="4" fill="${c}"/>`;
      g+=`<text x="${bx+Math.max(2,v/mxs*bw)+8}" y="${y+20}" font-size="12" font-weight="700" fill="${c}">σ = ${v.toFixed(2)}</text>`; });
    g+=`<line x1="${bx+1/mxs*bw}" y1="50" x2="${bx+1/mxs*bw}" y2="${56+2*56+30}" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="${bx+1/mxs*bw}" y="${56+2*56+44}" text-anchor="middle" font-size="11" fill="var(--mute)">σ = 1 (no effect)</text>`;
    g+=`<text x="16" y="262" font-size="12" fill="var(--mute)">measured: C = ${real.C.toFixed(3)}, L = ${real.L.toFixed(2)}</text>`;
    g+=`<text x="16" y="282" font-size="12" fill="var(--mute)">red edges are long-range</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#nst',el).innerHTML=`<div class="stat"><b>${real.C.toFixed(3)}</b><span>clustering coefficient</span></div><div class="stat"><b>${real.L.toFixed(2)}</b><span>characteristic path length</span></div><div class="stat"><b>${sER.toFixed(2)}</b><span>σ vs random null</span></div><div class="stat"><b>${sSP.toFixed(2)}</b><span>σ vs distance-preserving null</span></div>`;
    let v='';
    if(sER>1.5&&sSP<1.25) v+=`<b>"Small-world" against a random null, unremarkable against a spatial one.</b> σ = ${sER.toFixed(2)} compared with Erdős–Rényi, but only ${sSP.toFixed(2)} once the null preserves the distance dependence of wiring. The clustering came from the fact that nearby things connect — a geometric property of brains, not a discovered organisational principle. Comparing brain graphs against random graphs is the single most common inferential error in network neuroscience. `;
    else if(sSP>1.4) v+=`Even against a distance-preserving null the network remains more clustered and short-pathed than expected (σ = ${sSP.toFixed(2)}), which is a far stronger claim than σ against a random graph. The long-range edges you added are doing the work. `;
    else v+=`σ is close to 1 against every null here, so there is no small-world claim to make. `;
    if(sDP<sER-0.2) v+='Note that the <b>degree-preserving</b> null already removes part of the effect: hubs alone shorten paths, so a degree-matched comparison is the minimum standard. ';
    v+='<b>The same logic applies to every graph statistic</b> — modularity, rich club, efficiency, participation coefficient. Each needs a null that preserves everything you are not claiming to have discovered: degree sequence, weight distribution, and for brains, spatial embedding. For maps on the cortical surface, spatial-autocorrelation-preserving nulls (spin tests, variogram matching) do the same job and are now expected.';
    R.$('#nvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,160);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#nb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#np',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'neuroinfo', title:'Neuroinformatics & connectomics', short:'Neuroinformatics', track:'Phenotypes & imaging', color:'var(--A)', level:'Advanced', time:'≈ 4 hours', hero:'connHero',
 tagline:'Brains as data: EM, tracer, diffusion and functional connectivity; parcellations and what they decide; graph metrics and the null models that make them meaningful; sample size and reliability; imaging transcriptomics; BIDS and NWB.',
 overview:`<p>Neuroinformatics covers the data infrastructure and analysis of nervous systems across scales that differ by six orders of magnitude — from synapses reconstructed in electron microscopy to whole-brain networks inferred from MRI. The common output is a <b>graph</b>, and the common failure is forgetting how much of that graph was decided by the measurement and the atlas rather than by the brain.</p>
 <p>The quantitative skills transfer directly from the rest of this course: segmentation and feature extraction as in imaging phenomics, network analysis as in PPI networks, batch effects and reproducibility as everywhere. What is specific here is spatial embedding — brains are physical objects where nearby things connect — and the discipline of choosing null models that respect it.</p>`,
 objectives:['Match a connectivity question to the right modality and its limits','Explain what a parcellation decides and how to report it','Compute graph metrics and choose an appropriate null model','Recognise motion, preprocessing and sample-size problems in neuroimaging','Relate brain maps to gene expression without spatial-autocorrelation artefacts','Use BIDS and NWB so data and pipelines are reusable'],
 concepts:[
  {title:'Scales and modalities',anim:'modalities',caption:'Five ways to measure connectivity. Only the first two observe anatomy directly; the others infer it.',html:`<p>Choose by what the claim requires:</p>
  <ul><li><b>Synaptic</b> (serial EM): true wiring with direction and sign, in one animal, at petabyte scale. Complete connectomes exist for <i>C. elegans</i> and an adult fruit fly; mammalian efforts currently reach about a cubic millimetre of cortex. The analysis bottleneck is proofreading machine segmentations, which is why community platforms (FlyWire, CAVE, neuroglancer) exist.</li>
  <li><b>Mesoscale tracer</b>: directed, quantitative projection strength between regions, invasive, model animals only.</li>
  <li><b>Diffusion MRI tractography</b>: the only non-invasive human structural measure. Streamlines are <i>inferred</i> from water diffusion; validation studies consistently find substantial false positives, especially for long-range and crossing-fibre pathways, and the method gives no direction or sign.</li>
  <li><b>Functional connectivity</b>: correlation of BOLD time series. It measures statistical dependence, not anatomy, and it is exquisitely sensitive to head motion and preprocessing.</li>
  <li><b>Electrophysiology</b>: Neuropixels and arrays give spiking at the right timescale; inferring connectivity from correlated firing is confounded by shared input.</li></ul>`},
  {title:'Parcellation decides the answer',html:`<p>A connectivity matrix needs nodes, and nodes come from an atlas. The choice is not cosmetic:</p>
  <ul><li><b>Anatomical atlases</b> (Desikan–Killiany, AAL), <b>functional/multimodal</b> (Schaefer at several resolutions, the HCP multimodal parcellation), <b>individualised</b> parcellations derived per subject, and <b>voxel- or vertex-wise</b> approaches that avoid parcellation entirely.</li>
  <li><b>Every graph metric depends on the number and size of nodes.</b> Degree, clustering, path length and modularity all shift with resolution, so values are not comparable across atlases and should never be quoted without naming one.</li>
  <li><b>Region size varies</b>, and larger regions attract more streamlines and average more BOLD signal — a systematic bias that must be corrected or acknowledged.</li>
  <li><b>Best practice</b>: repeat the main analysis at two or three parcellation resolutions and report whether the conclusion survives. If it does not, the finding is about the atlas.</li></ul>`},
  {title:'Graph metrics need the right null',html:`<p>Graph statistics are only interpretable relative to a null model, and the null encodes what you are <i>not</i> claiming to have discovered.</p>
  <ul><li><b>Random (Erdős–Rényi) nulls</b> preserve only density. Almost every spatially embedded network looks "small-world" against them, because nearby things connect — which is geometry, not organisation. The lab makes this concrete.</li>
  <li><b>Degree-preserving nulls</b> (double-edge swaps) are the minimum standard: hubs alone shorten paths.</li>
  <li><b>Weight- and strength-preserving</b> nulls for weighted graphs; preserving the weight–distance relationship matters as much as the topology.</li>
  <li><b>Spatially constrained nulls</b> preserve the distance dependence of connectivity. For surface maps, <b>spin tests</b> and variogram-matched surrogates preserve spatial autocorrelation and are now expected when correlating two brain maps — without them, p-values are wildly anti-conservative because neighbouring regions are not independent observations.</li>
  <li><b>Thresholding</b>: dense weighted matrices are usually thresholded, and the threshold changes every metric. Use a range of densities, or threshold-free approaches, and show the curve rather than one value.</li>
  <li><b>Tools</b>: Brain Connectivity Toolbox, bctpy, netneurotools (which implements the spatial nulls), graph-tool and NetworkX.</li></ul>`},
  {title:'Reliability, motion and sample size',html:`<ul><li><b>Head motion</b> is the dominant artefact in functional connectivity: it systematically increases short-range and decreases long-range correlations, and it correlates with age, clinical status and body size — so it mimics exactly the group differences people look for. Censoring ("scrubbing"), motion regressors, ICA-based denoising (ICA-AROMA) and reporting motion by group are all necessary.</li>
  <li><b>Global signal regression</b> removes widespread artefact and also removes real signal, mathematically forcing negative correlations. There is no consensus; report whether you used it and, ideally, show results both ways.</li>
  <li><b>Pipeline variability</b>: the same dataset analysed with different defensible pipelines can yield different conclusions. Standardised, versioned pipelines (fMRIPrep, QSIPrep, FreeSurfer, MRtrix3) and sharing the exact configuration are the mitigation.</li>
  <li><b>Sample size</b>: brain-wide association studies relating imaging measures to behavioural or clinical phenotypes have small true effects. Analyses of large cohorts have shown that studies with tens or low hundreds of participants produce unstable, inflated and poorly replicating effects — thousands are needed for reliable brain-wide associations. Within-subject designs and large consortium data (UK Biobank, ABCD, HCP) are the responses.</li>
  <li><b>Test–retest reliability</b> of edge-level functional connectivity is often modest; reliability of network-level summaries is better. Quote ICCs for the measures you use.</li></ul>`},
  {title:'EM connectomics as a data problem',html:`<ul><li><b>Pipeline</b>: section and image, align sections into a volume, segment neurites (flood-filling networks and successors), detect synapses and assign partners, proofread, then extract the graph.</li>
  <li><b>Proofreading is the bottleneck.</b> Automated segmentation makes merge and split errors; merges are the dangerous ones because they fuse two cells into one apparent neuron with impossible connectivity. Community proofreading platforms with versioned edits (CAVE) and provenance are how large volumes are completed.</li>
  <li><b>Cell typing</b> from morphology and connectivity, increasingly matched to transcriptomic types from single-cell data — a genuine multi-omics link.</li>
  <li><b>Analysis</b>: motif counting, connectivity-based clustering, comparison with functional recordings from the same volume, and simulation of the extracted circuit.</li>
  <li><b>Caveats</b>: typically one specimen, so individual variation is unmeasured; synapse detection has its own error rate; and anatomical connection strength is not synaptic weight.</li></ul>`},
  {title:'Linking brains to molecules and standards',html:`<ul><li><b>Imaging transcriptomics</b>: correlate a brain map (cortical thickness, a case–control difference, a receptor map) with regional gene expression from the Allen Human Brain Atlas. The method is powerful and badly misused — gene expression and brain maps are both strongly spatially autocorrelated, so naive correlations and naive gene-set enrichment produce significance from almost anything. Use spatial nulls, gene-set nulls drawn from brain-expressed genes, and established pipelines (abagen, ENIGMA toolbox) that handle donor normalisation.</li>
  <li><b>PET receptor and neurotransmitter atlases</b> provide a molecular layer for the same analyses, with the same autocorrelation caveats.</li>
  <li><b>Standards make this work reusable</b>: <b>BIDS</b> for neuroimaging organisation (with extensions for EEG, MEG, microscopy), <b>NWB</b> (Neurodata Without Borders) for electrophysiology, and repositories including OpenNeuro, DANDI, EBRAINS and the Allen portals.</li>
  <li><b>Ethics and privacy</b>: brain images are identifiable. Defacing is standard, and genetic plus imaging data together carry real re-identification risk — treat access control as part of the method.</li></ul>`}
 ],
 workflow:{title:'A connectivity analysis',steps:[
  {phase:'pre',name:'Define the claim',tools:'—',in:'Question',out:'Modality choice',what:'Anatomy, direction, timing or co-activation — each points to a different modality and a different limit.'},
  {phase:'raw',name:'Acquire or obtain data',tools:'OpenNeuro, HCP, UK Biobank, DANDI',in:'Study design',out:'Raw data in BIDS/NWB',what:'Use existing large cohorts where possible; small bespoke samples are rarely adequate for association questions.'},
  {phase:'pre',name:'Standardised preprocessing',tools:'fMRIPrep, QSIPrep, FreeSurfer, MRtrix3',in:'Raw data',out:'Preprocessed images',what:'Versioned containerised pipelines; record the exact version and configuration.',cmd:'fmriprep-docker /data /out participant --participant-label 01 \\\n  --output-spaces MNI152NLin2009cAsym fsaverage5 --fs-license-file license.txt'},
  {phase:'qc',name:'Quality control',tools:'MRIQC, visual review, motion summaries',in:'Preprocessed images',out:'QC verdict',what:'Exclude on pre-registered criteria; report motion by group — never only overall.',qc:'Mean framewise displacement compared across groups.'},
  {phase:'core',name:'Parcellate',tools:'Schaefer, HCP-MMP, Desikan',in:'Images',out:'Regional time series or streamline counts',what:'Pick an atlas, and repeat the analysis at another resolution as a robustness check.'},
  {phase:'core',name:'Build the connectome',tools:'MRtrix3 tractography + SIFT2, Nilearn correlation',in:'Regional data',out:'Connectivity matrix',what:'For dMRI, use anatomically constrained tractography and streamline filtering to reduce false positives.',cmd:'tckgen wm_fod.mif tracks.tck -act 5tt.mif -backtrack -crop_at_gmwmi \\\n  -seed_dynamic wm_fod.mif -select 10M -cutoff 0.06\ntcksift2 tracks.tck wm_fod.mif weights.txt -act 5tt.mif\ntck2connectome tracks.tck atlas.mif connectome.csv -tck_weights_in weights.txt \\\n  -symmetric -zero_diagonal -scale_invnodevol'},
  {phase:'core',name:'Compute metrics with nulls',tools:'bctpy, netneurotools',in:'Matrix',out:'Metrics + null distributions',what:'Degree-preserving and spatially constrained nulls; a range of thresholds, not one.',cmd:'python -c "\nimport bct, numpy as np\nA = np.loadtxt(\'connectome.csv\', delimiter=\',\')\nC = bct.clustering_coef_wu(bct.weight_conversion(A, \'normalize\')).mean()\nL = bct.charpath(bct.distance_wei(bct.weight_conversion(A, \'lengths\'))[0])[0]\nnull = [bct.randmio_und(A, 10)[0] for _ in range(100)]\nprint(C, L)\n"'},
  {phase:'down',name:'Relate to phenotype or molecules',tools:'abagen, ENIGMA toolbox, spin tests',in:'Metrics/maps',out:'Associations',what:'Spatial nulls for map–map comparisons; adequate sample size for brain–behaviour associations.',cmd:'python -c "\nimport abagen\nexpr = abagen.get_expression_data(\'atlas.nii.gz\', norm_matched=True, missing=\'interpolate\')\nprint(expr.shape)\n"'},
  {phase:'qc',name:'Robustness checks',tools:'alternative atlas, alternative pipeline',in:'Results',out:'Robustness report',what:'Does the conclusion survive a different parcellation, threshold and denoising choice?'},
  {phase:'out',name:'Share',tools:'BIDS/NWB, OpenNeuro, DANDI',in:'Data + code',out:'Reusable dataset',what:'Defaced images, exact pipeline versions, matrices and analysis code.'}]},
 codeIntro:'Connectome construction, null models that matter, and the spin test that should accompany every brain-map correlation.',
 code:[
  {title:'Functional connectivity with motion handled honestly',lang:'python',code:'from nilearn.maskers import NiftiLabelsMasker\nfrom nilearn.connectome import ConnectivityMeasure\nimport pandas as pd, numpy as np\n\nconf = pd.read_csv("sub-01_desc-confounds_timeseries.tsv", sep="\\t")\nfd = conf["framewise_displacement"].fillna(0)\n\n# censor high-motion volumes rather than hoping regression removes them\nkeep = (fd < 0.5).values\nprint(f"censoring {(~keep).mean():.1%} of volumes; mean FD {fd.mean():.3f} mm")\nif keep.sum() < 0.5 * len(keep):\n    raise SystemExit("too much motion - exclude this subject")\n\ncols = [c for c in conf.columns if c.startswith(("trans_", "rot_", "a_comp_cor_0"))][:24]\nmasker = NiftiLabelsMasker("schaefer200.nii.gz", standardize="zscore_sample",\n                           detrend=True, low_pass=0.1, high_pass=0.01, t_r=2.0)\nts = masker.fit_transform("sub-01_bold.nii.gz", confounds=conf[cols].fillna(0).values)\nts = ts[keep]\n\nconn = ConnectivityMeasure(kind="correlation").fit_transform([ts])[0]\nprint(conn.shape, "matrix; report mean FD per group in the paper, not just overall")',note:'Motion correlates with age, diagnosis and body size. If it differs between groups, so will your connectivity — report it.'},
  {title:'Graph metrics against three nulls',lang:'python',code:'import numpy as np, bct\n\nA = np.loadtxt("connectome.csv", delimiter=",")\nA = bct.threshold_proportional(A, 0.15)          # report the density you chose\nW = bct.weight_conversion(A, "normalize")\n\ndef small_world(W, null_fn, n=100, seed=0):\n    rng = np.random.default_rng(seed)\n    C = bct.clustering_coef_wu(W).mean()\n    L = bct.charpath(bct.distance_wei(bct.weight_conversion(W, "lengths"))[0])[0]\n    Cn, Ln = [], []\n    for _ in range(n):\n        R = null_fn(W)\n        Cn.append(bct.clustering_coef_wu(R).mean())\n        Ln.append(bct.charpath(bct.distance_wei(bct.weight_conversion(R, "lengths"))[0])[0])\n    return (C / np.mean(Cn)) / (L / np.mean(Ln))\n\n# null 1: degree- and weight-preserving randomisation (the minimum standard)\nsigma_deg = small_world(W, lambda X: bct.randmio_und(X, 10)[0], n=50)\n\n# null 2: additionally preserve the strength sequence\nsigma_str = small_world(W, lambda X: bct.null_model_und_sign(X, bin_swaps=5)[0], n=50)\n\nprint(f"sigma vs degree-preserving null: {sigma_deg:.2f}")\nprint(f"sigma vs strength-preserving null: {sigma_str:.2f}")\n# a sigma quoted against an Erdos-Renyi graph tells you the brain is not a random graph,\n# which nobody proposed',note:'netneurotools adds spatially constrained nulls, which is the version that matters for brains.'},
  {title:'Spin test: correlating two brain maps',lang:'python',code:'import numpy as np\nfrom netneurotools import datasets, freesurfer, stats\nfrom scipy.stats import pearsonr\n\nmap_a = np.load("cortical_thickness_diff.npy")   # one value per parcel\nmap_b = np.load("receptor_density.npy")\n\nr_obs, p_naive = pearsonr(map_a, map_b)\n\n# rotate one map on the sphere, preserving spatial autocorrelation\ncoords, hemi = freesurfer.find_parcel_centroids(\n    lhannot="lh.Schaefer2018_200Parcels.annot",\n    rhannot="rh.Schaefer2018_200Parcels.annot", version="fsaverage5")\nspins = stats.gen_spinsamples(coords, hemi, n_rotate=10000, seed=0)\n\nnull_r = np.array([pearsonr(map_a[s], map_b)[0] for s in spins.T])\np_spin = (np.abs(null_r) >= abs(r_obs)).mean()\n\nprint(f"r = {r_obs:.3f}")\nprint(f"naive p = {p_naive:.2e}   spin-test p = {p_spin:.3f}")\n# the naive p-value treats 200 parcels as 200 independent observations.\n# they are not, and the gap between the two p-values is usually enormous.',note:'This is the single most consequential correction in brain-map analysis, and omitting it is still common.'},
  {title:'Imaging transcriptomics without fooling yourself',lang:'python',code:'import abagen, numpy as np, pandas as pd\nfrom scipy.stats import pearsonr\n\n# donor-normalised regional expression from the Allen Human Brain Atlas\nexpr = abagen.get_expression_data("schaefer200.nii.gz", norm_matched=True,\n                                  missing="interpolate", return_donors=False)\n\nbrain_map = pd.Series(np.load("case_control_tstat.npy"), index=expr.index)\n\n# correlate every gene with the map\nr = expr.apply(lambda g: pearsonr(g, brain_map)[0])\ntop = r.sort_values(ascending=False).head(200).index\n\n# the enrichment background MUST be brain-expressed genes, not the whole genome,\n# and significance MUST be assessed against spatially rotated maps\nspins = np.load("spins.npy")                       # from gen_spinsamples\nnull_top = []\nfor s in spins.T[:1000]:\n    rn = expr.apply(lambda g: pearsonr(g, brain_map.values[s])[0])\n    null_top.append(set(rn.sort_values(ascending=False).head(200).index))\n\noverlap = np.mean([len(set(top) & n) for n in null_top])\nprint(f"{len(top)} top genes; expected overlap with spatially rotated nulls: {overlap:.0f}")\n# if your "significant" gene set overlaps heavily with what rotation produces,\n# the result is spatial autocorrelation, not biology'}],
 sim:'nullLab', simTitle:'Lab: small-world, or just spatial?', simIntro:'Raise the distance dependence of wiring. Against a random graph the network looks strikingly small-world; against a null that preserves the same distance dependence, the effect largely vanishes.',
 sims:{nullLab}, anims:{connHero,modalities},
 pitfalls:[
  {t:'Comparing brain graphs to random graphs',d:'Spatial embedding alone produces high clustering; use degree- and distance-preserving nulls.'},
  {t:'Correlating brain maps without spin tests',d:'Spatial autocorrelation makes naive p-values meaningless.'},
  {t:'Quoting graph metrics without the atlas and threshold',d:'Both change every value; neither is comparable across studies.'},
  {t:'Treating streamlines as axons',d:'Tractography infers; validation shows substantial false positives.'},
  {t:'Ignoring motion differences between groups',d:'Motion mimics exactly the connectivity differences people look for.'},
  {t:'Small-sample brain–behaviour associations',d:'Effects are small; tens or low hundreds of subjects give unstable, inflated results.'},
  {t:'Unreported global signal regression',d:'It changes the sign structure of the whole matrix.'},
  {t:'Trusting unproofread EM segmentation',d:'Merge errors create neurons that do not exist, with impossible connectivity.'},
  {t:'Whole-genome background in imaging transcriptomics',d:'The background must be brain-expressed genes.'},
  {t:'Sharing non-defaced images',d:'Brain images are identifiable.'}],
 practice:{intro:'Connectomics and neuroimaging analysis are dominated by motion, by preprocessing choices and by multiple comparisons over hundreds of thousands of voxels or edges.',dos:['<b>Report motion quantitatively</b> (framewise displacement) and the exclusion criteria applied, and check that motion does not differ between groups.','<b>Fix the preprocessing pipeline before looking at results</b>, and report it fully (fMRIPrep and similar make this feasible).','<b>Use cluster-level or TFCE inference with permutation</b>, not uncorrected voxelwise thresholds.','<b>State the atlas/parcellation and resolution</b> — connectivity results depend strongly on it.','<b>Define edges with a stated threshold rule</b> and check robustness across thresholds, or use threshold-free measures.','<b>Normalise graph metrics against degree-preserving random networks</b> before calling a network \'small-world\' or \'modular\'.','<b>Use large samples for brain–behaviour associations</b>; small-sample effect sizes are badly inflated.','<b>Pre-register or hold out</b>, and share the derivatives.'],donts:['<b>Don\'t use global signal regression without reporting it</b> — it changes the sign of correlations.','<b>Don\'t interpret \'functional connectivity\' as anatomical connection.</b>','<b>Don\'t infer fibre direction or synaptic connection from diffusion tractography</b>; it cannot resolve either.','<b>Don\'t threshold networks at a fixed correlation</b> when groups differ in overall connectivity strength — density differences will masquerade as topology differences.','<b>Don\'t compare graph metrics between networks of different density.</b>','<b>Don\'t report a brain–behaviour correlation from n≈25.</b>','<b>Don\'t use circular ROI definition</b> — selecting voxels on the effect then testing it there.'],recovery:[{s:'Group difference in connectivity tracks group difference in motion',c:'Motion artefact.',f:'Match groups on framewise displacement, use stricter censoring, and show the result survives.'},{s:'Results change sign with global signal regression',c:'A known property of the method.',f:'Report both; do not choose the version that supports the hypothesis.'},{s:'Network metrics differ but so does density',c:'Density confound.',f:'Match density across groups or use measures normalised for it.'},{s:'Tractography finds streamlines through implausible paths',c:'Crossing-fibre ambiguity.',f:'Use multi-shell, constrained spherical deconvolution, and anatomical priors; report streamline counts as relative, never as fibre counts.'},{s:'An effect is significant uncorrected but not after correction',c:'It is not an effect.',f:'Report the corrected result; cluster-forming thresholds must be set in advance.'}],rules:'<b>Motion, pipeline, parcellation, correction.</b> Each one can produce the result on its own.'},
 quiz:[
  {q:'A connectome shows high clustering and short path length versus an Erdős–Rényi null. What can you conclude?',o:['It is small-world and this is a discovery','Very little — almost any spatially embedded network beats a random graph; use a distance-preserving null','The parcellation is wrong','Motion was excessive'],a:1,why:'Geometry alone produces the pattern.'},
  {q:'Diffusion MRI tractography provides:',o:['Observed axonal connections with direction','Inferred streamlines with no direction and a substantial false-positive rate','Synaptic weights','Functional coupling'],a:1,why:'It is an inference from water diffusion, validated against tracers with mixed results.'},
  {q:'Why are spin tests needed when correlating two cortical maps?',o:['To correct for multiple comparisons across subjects','Because parcels are spatially autocorrelated and are not independent observations','To remove motion','To normalise units'],a:1,why:'Naive p-values treat neighbouring regions as independent.'},
  {q:'Head motion in functional connectivity:',o:['Adds random noise only','Systematically increases short-range and decreases long-range correlations, and differs between groups','Is removed completely by regression','Only affects task fMRI'],a:1,why:'Which makes it a confound that mimics group differences.'},
  {q:'In EM connectomics, the most dangerous automated segmentation error is:',o:['A split, dividing one neuron in two','A merge, fusing two neurons into one apparent cell with impossible connectivity','Missing a synapse','Misaligned sections'],a:1,why:'Merges create connections that do not exist; splits mostly lose data.'},
  {q:'Changing from a 100-region to a 400-region parcellation will:',o:['Leave graph metrics unchanged','Change degree, clustering, path length and modularity — values are not comparable across atlases','Only affect visualisation','Improve reliability automatically'],a:1,why:'Hence reporting the atlas and repeating at another resolution.'},
  {q:'Brain-wide association studies relating imaging to behaviour require large samples because:',o:['Imaging is expensive','True effect sizes are small, so small samples give unstable and inflated estimates','Atlases need calibration','Motion increases with n'],a:1,why:'Reproducibility analyses in large cohorts established this directly.'},
  {q:'In imaging transcriptomics, the correct enrichment background is:',o:['All protein-coding genes','Genes expressed in brain tissue, with significance assessed against spatially rotated maps','Housekeeping genes','All genes in the atlas'],a:1,why:'Otherwise brain-expression bias and autocorrelation generate the result.'}],
 resources:[
  {t:'BIDS',u:'https://bids.neuroimaging.io/',d:'brain imaging data structure standard'},
  {t:'Neurodata Without Borders',u:'https://www.nwb.org/',d:'standard for neurophysiology data'},
  {t:'fMRIPrep',u:'https://fmriprep.org/',d:'robust, versioned fMRI preprocessing'},
  {t:'MRtrix3',u:'https://www.mrtrix.org/',d:'diffusion MRI and tractography'},
  {t:'Brain Connectivity Toolbox / bctpy',u:'https://sites.google.com/site/bctnet/',d:'graph metrics for brain networks'},
  {t:'netneurotools',u:'https://netneurotools.readthedocs.io/',d:'spatial null models and network neuroscience utilities'},
  {t:'abagen',u:'https://abagen.readthedocs.io/',d:'Allen Human Brain Atlas expression processing'},
  {t:'Allen Brain Map',u:'https://portal.brain-map.org/',d:'connectivity, expression and cell-type atlases'},
  {t:'FlyWire',u:'https://flywire.ai/',d:'proofread whole-brain fly connectome'},
  {t:'OpenNeuro / DANDI',u:'https://openneuro.org/',d:'open repositories for imaging and neurophysiology'},
  {t:'ENIGMA Toolbox',u:'https://enigma-toolbox.readthedocs.io/',d:'cross-disorder brain maps with spatial nulls'}]
});
})();
