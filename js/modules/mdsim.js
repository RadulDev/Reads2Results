/* Module: Molecular dynamics with GROMACS */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: the pipeline ---- */
function mdHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const S=[['structure','clean the PDB: missing atoms, alternate locations, waters, ligands, protonation'],
   ['topology','pdb2gmx assigns a force field — bonds, angles, dihedrals, charges'],
   ['box & solvent','periodic box with a margin, filled with water'],
   ['ions','neutralise the net charge and set the salt concentration'],
   ['minimise','remove clashes before anything moves'],
   ['NVT then NPT','equilibrate temperature, then density, with the solute restrained'],
   ['production','release restraints and integrate — this is the data'],
   ['analysis','fix periodicity first, then RMSD, RMSF, Rg, contacts, clustering']];
  const draw=()=>{ const i=Math.floor((t%16000)/2000);
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${i+1}. ${S[i][0]}</text><text x="20" y="56" font-size="13" fill="var(--mute)">${S[i][1]}</text>`;
    const rnd=R.rng(11);
    const bx=120, by=110, bw=400, bh=180;
    if(i>=2) g+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="var(--C)" opacity=".10" stroke="var(--C)" stroke-dasharray="${i===2?'6 4':'none'}"/>`;
    if(i>=3) for(let k=0;k<160;k++){ const x=bx+8+rnd()*(bw-16), y=by+8+rnd()*(bh-16);
      g+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.9" fill="var(--C)" opacity=".45"/>`; }
    if(i>=3){ for(let k=0;k<6;k++){ const x=bx+20+rnd()*(bw-40), y=by+20+rnd()*(bh-40);
      g+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4.5" fill="${k%2?'var(--A)':'var(--T)'}"/>`; } }
    /* protein cartoon */
    const jit=i>=6?6:i>=4?2:0;
    let d=`M${bx+60},${by+120} `;
    for(let k=0;k<=30;k++){ const px=bx+60+k*10, py=by+120+Math.sin(k*0.55+(i>=6?t/300:0))*32*Math.exp(-Math.pow((k-15)/18,2))-Math.cos(k*0.3)*16+(jit?Math.sin(k*3+t/120)*jit:0);
      d+=`L${px.toFixed(1)},${py.toFixed(1)} `; }
    g+=`<path d="${d}" stroke="var(--T)" stroke-width="7" fill="none" stroke-linecap="round" opacity="${i>=1?1:0.55}"/>`;
    if(i===0) g+=`<text x="${bx+200}" y="${by+200}" text-anchor="middle" font-size="12.5" fill="var(--mute)">a coordinate file, nothing more</text>`;
    if(i===1){ for(let k=0;k<12;k++){ const x=bx+70+k*28, y=by+120+Math.sin(k*1.4)*20;
        g+=`<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="var(--A)" stroke-width="2"/>`; if(k<11) g+=`<line x1="${x+7}" y1="${y}" x2="${x+21}" y2="${by+120+Math.sin((k+1)*1.4)*20}" stroke="var(--A)" stroke-width="2"/>`; } }
    if(i===4){ g+=`<text x="560" y="150" font-size="12.5" fill="var(--mute)">Fmax falls below</text><text x="560" y="172" font-size="12.5" fill="var(--mute)">the tolerance</text>`;
      let e=''; for(let k=0;k<=40;k++) e+=(k?'L':'M')+(560+k*5)+','+(230-60*Math.exp(-k/7));
      g+=`<path d="${e}" stroke="var(--A)" stroke-width="2" fill="none"/>`; }
    if(i===5){ g+=`<text x="556" y="150" font-size="12.5" fill="var(--A)">NVT: T → 310 K</text><text x="556" y="176" font-size="12.5" fill="var(--T)">NPT: ρ → 1.0 g/cm³</text><text x="556" y="208" font-size="12.5" fill="var(--mute)">solute restrained</text><text x="556" y="230" font-size="12.5" fill="var(--mute)">while solvent relaxes</text>`; }
    if(i===7){ let r=''; for(let k=0;k<=60;k++){ const v=0.28*(1-Math.exp(-k/9))+Math.sin(k*0.7)*0.015+Math.sin(k*0.21)*0.02;
        r+=(k?'L':'M')+(560+k*3.4)+','+(250-v*330); }
      g+=`<path d="${r}" stroke="var(--T)" stroke-width="2" fill="none"/><text x="560" y="130" font-size="12.5" fill="var(--mute)">RMSD (nm)</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- PBC artefacts ---- */
function pbcanim(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['What you see in the raw trajectory','The molecule is wrapped into the box, so it appears broken across the boundary and jumps between frames. Nothing is wrong with the physics — the coordinates are simply stored in one periodic image.','var(--T)'],
   ['-pbc mol -center','Make molecules whole and recentre on the solute. This is the first trjconv call, and the one people skip before computing RMSD on a broken protein.','var(--A)'],
   ['-fit rot+trans','Remove overall rotation and translation against a reference. Required before RMSD, RMSF or PCA — otherwise you measure tumbling, not internal motion.','var(--C)'],
   ['The ordering trap','Centre and make whole first, then fit, and never fit before removing periodicity. Doing it in the wrong order produces plausible-looking numbers that are wrong.','var(--G)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['raw','-pbc mol','-fit','order'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const bx=240,by=70,bw=320,bh=180;
    g+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="none" stroke="var(--line)" stroke-dasharray="5 4"/>`;
    const chain=(ox,oy,clip)=>{ let d=''; const pts=[];
      for(let i=0;i<=28;i++){ let px=ox+i*13, py=oy+Math.sin(i*0.6)*26-Math.cos(i*0.3)*12; pts.push([px,py]); }
      if(clip){ let seg=''; pts.forEach(([px,py],i)=>{ let X=px; if(X>bx+bw) X-=bw; seg+=(i===0||Math.abs(X-(pts[i-1][0]>bx+bw?pts[i-1][0]-bw:pts[i-1][0]))>bw/2?'M':'L')+X.toFixed(1)+','+py.toFixed(1)+' '; });
        return `<path d="${seg}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`; }
      pts.forEach(([px,py],i)=>d+=(i?'L':'M')+px.toFixed(1)+','+py.toFixed(1)+' ');
      return `<path d="${d}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`; };
    if(cur===0){ g+=chain(bx+230,by+95,true); g+=`<text x="${bx+bw/2}" y="${by+bh+30}" text-anchor="middle" font-size="12.5" fill="var(--T)">the chain looks severed at the boundary</text>`; }
    if(cur===1){ g+=chain(bx+70,by+95,false); g+=`<text x="${bx+bw/2}" y="${by+bh+30}" text-anchor="middle" font-size="12.5" fill="var(--A)">whole, and centred</text>`; }
    if(cur===2){ g+=chain(bx+70,by+95,false);
      g+=`<g opacity=".3" transform="rotate(18 ${bx+bw/2} ${by+bh/2})">${chain(bx+70,by+95,false)}</g>`;
      g+=`<text x="${bx+bw/2}" y="${by+bh+30}" text-anchor="middle" font-size="12.5" fill="var(--C)">faint = before fitting: rotation removed, internal motion kept</text>`; }
    if(cur===3){ const steps=['1. -pbc whole / -pbc mol','2. -center on the solute','3. -pbc mol again (after centring)','4. -fit rot+trans for analysis'];
      steps.forEach((s,i)=>{ const y=96+i*42; g+=`<rect x="200" y="${y}" width="400" height="32" rx="7" fill="var(--panel2)" stroke="var(--line)"/><text x="220" y="${y+21}" font-family="${FM}" font-size="13" fill="var(--ink)">${s}</text>`; }); }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: sampling, correlation and error bars ---- */
function sampleLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Production length (ns) <output></output></span><input type="range" id="sl" min="5" max="1000" step="5" value="100"></label>
   <label><span>Correlation time of the observable (ns) <output></output></span><input type="range" id="sc" min="0.1" max="50" step="0.1" value="8"></label>
   <label><span>Equilibration discarded (ns) <output></output></span><input type="range" id="sd" min="0" max="200" step="5" value="10"></label>
   <label><span>Frame interval (ps) <output></output></span><input type="range" id="sf" min="1" max="200" step="1" value="10"></label>
   <label><span>Independent replicas <output></output></span><input type="range" id="sr" min="1" max="6" value="1"></label>
   <button id="sb">Resample</button>
   <p class="note">An observable relaxing to equilibrium and then fluctuating with a finite correlation time. Statistical inefficiency and block-averaged error bars are computed exactly from the generated series.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="sp"></svg></div><div class="stats" id="sst"></div><div class="verdict" id="svv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=3;
  const paint=()=>{ const L=+R.$('#sl',el).value, tau=+R.$('#sc',el).value, disc=+R.$('#sd',el).value,
      dtFrame=+R.$('#sf',el).value/1000, nRep=+R.$('#sr',el).value;
    const rnd=R.rng(seed*67);
    const nFrames=Math.max(10,Math.floor(L/dtFrame));
    const cap=Math.min(nFrames,20000);
    const stride=Math.max(1,Math.floor(nFrames/cap));
    const dt=dtFrame*stride, N=Math.floor(nFrames/stride);
    const a=Math.exp(-dt/tau);                       /* OU autoregressive coefficient */
    const sig=Math.sqrt(1-a*a);
    const reps=[];
    for(let r=0;r<nRep;r++){ const x=[]; let v=R.gauss(rnd)+ (r===0?3.0:2.6+R.gauss(rnd)*0.3);
      const drift0=2.2+R.gauss(rnd)*0.3;             /* equilibration transient */
      for(let i=0;i<N;i++){ v=a*v+sig*R.gauss(rnd);
        const tNs=i*dt; const trans=drift0*Math.exp(-tNs/Math.max(0.5,tau*0.8));
        x.push(0.30+0.02*v+0.02*trans); }
      reps.push(x); }
    const kDisc=Math.min(N-10,Math.floor(disc/dt));
    const prod=reps.map(x=>x.slice(kDisc));
    const M=prod[0].length;
    const mean=arr=>arr.reduce((s,v)=>s+v,0)/arr.length;
    const sd=arr=>{ const m=mean(arr); return Math.sqrt(arr.reduce((s,v)=>s+(v-m)**2,0)/(arr.length-1)); };
    /* statistical inefficiency from the autocorrelation */
    const statIneff=arr=>{ const m=mean(arr), n=arr.length; let c0=0;
      for(let i=0;i<n;i++) c0+=(arr[i]-m)**2; c0/=n; if(c0<=0) return 1;
      let g=1;
      for(let lag=1;lag<Math.min(n-1,Math.floor(n/4));lag++){ let c=0;
        for(let i=0;i<n-lag;i++) c+=(arr[i]-m)*(arr[i+lag]-m); c/=(n-lag)*c0;
        if(c<=0) break; g+=2*c*(1-lag/n); }
      return Math.max(1,g); };
    const g0=statIneff(prod[0]);
    const nEff=M/g0;
    const naiveSem=sd(prod[0])/Math.sqrt(M);
    const trueSem=sd(prod[0])/Math.sqrt(nEff);
    /* block averaging curve */
    const blocks=[]; 
    for(let b=1;b<=Math.min(400,Math.floor(M/5));b=Math.ceil(b*1.35)){
      const nb=Math.floor(M/b); if(nb<5) break;
      const bm=[]; for(let i=0;i<nb;i++) bm.push(mean(prod[0].slice(i*b,(i+1)*b)));
      blocks.push([b*dt,sd(bm)/Math.sqrt(nb)]); }
    const repMeans=prod.map(mean);
    const spread=nRep>1?Math.max(...repMeans)-Math.min(...repMeans):null;
    const svg=R.$('#sp',el), W=svg.parentNode.clientWidth||520, H=300;
    const all=reps.flat(); const lo=Math.min(...all), hi=Math.max(...all);
    const TW=W*0.56;
    const X=i=>56+i/Math.max(1,N-1)*TW, Y=v=>170-(v-lo)/((hi-lo)||1)*130;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">observable (e.g. RMSD, nm) vs time</text>`;
    const COLS=['var(--C)','var(--A)','var(--T)','var(--G)','#8b5cf6','var(--mute)'];
    reps.forEach((x,r)=>{ let d=''; const st=Math.max(1,Math.floor(N/900));
      for(let i=0;i<N;i+=st) d+=(d?'L':'M')+X(i).toFixed(1)+','+Y(x[i]).toFixed(1);
      g+=`<path d="${d}" stroke="${COLS[r%6]}" stroke-width="${nRep>1?1.1:1.4}" fill="none" opacity="${r?0.75:0.95}"/>`; });
    if(kDisc>0) g+=`<rect x="56" y="40" width="${X(kDisc)-56}" height="130" fill="var(--T)" opacity=".12"/><text x="${(56+X(kDisc))/2}" y="34" text-anchor="middle" font-size="11" fill="var(--T)">discarded</text>`;
    g+=`<line x1="50" y1="170" x2="${56+TW}" y2="170" stroke="var(--line)"/>`;
    [0,0.25,0.5,0.75,1].forEach(f=>g+=`<text x="${56+f*TW}" y="188" text-anchor="middle" font-size="10.5" fill="var(--mute)">${(f*L).toFixed(0)}</text>`);
    g+=`<text x="${56+TW/2}" y="206" text-anchor="middle" font-size="11.5" fill="var(--mute)">time (ns)</text>`;
    /* block curve */
    const bx0=56+TW+70, bw0=W-bx0-24;
    const mxb=Math.max(...blocks.map(b=>b[1]))||1, mxt=Math.max(...blocks.map(b=>b[0]))||1;
    g+=`<text x="${bx0}" y="14" font-size="12" fill="var(--mute)">block-averaged SEM</text>`;
    let bd=''; blocks.forEach(([bt,se],i)=>bd+=(i?'L':'M')+(bx0+bt/mxt*bw0).toFixed(1)+','+(170-se/mxb*120).toFixed(1));
    g+=`<path d="${bd}" stroke="var(--A)" stroke-width="2.2" fill="none"/>`;
    g+=`<line x1="${bx0}" y1="${170-trueSem/mxb*120}" x2="${bx0+bw0}" y2="${170-trueSem/mxb*120}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${bx0+bw0}" y="${170-trueSem/mxb*120-6}" text-anchor="end" font-size="10.5" fill="var(--ink)">plateau</text>`;
    g+=`<line x1="${bx0}" y1="${170-naiveSem/mxb*120}" x2="${bx0+bw0}" y2="${170-naiveSem/mxb*120}" stroke="var(--T)" stroke-dasharray="2 3"/><text x="${bx0+bw0}" y="${170-naiveSem/mxb*120+14}" text-anchor="end" font-size="10.5" fill="var(--T)">naive SEM</text>`;
    g+=`<line x1="${bx0-6}" y1="170" x2="${bx0+bw0}" y2="170" stroke="var(--line)"/><text x="${bx0+bw0/2}" y="190" text-anchor="middle" font-size="11" fill="var(--mute)">block length (ns)</text>`;
    if(nRep>1){ g+=`<text x="16" y="236" font-size="12" fill="var(--ink)">replica means: ${repMeans.map(m=>m.toFixed(4)).join('  ')}</text>`;
      g+=`<text x="16" y="258" font-size="12" fill="${spread>3*trueSem?'var(--T)':'var(--A)'}">spread between replicas ${spread.toFixed(4)} vs single-run error bar ±${trueSem.toFixed(4)}</text>`; }
    g+=`<text x="16" y="${nRep>1?282:238}" font-size="11.5" fill="var(--mute)">${N.toLocaleString()} frames analysed · correlation time ${tau} ns</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#sst',el).innerHTML=`<div class="stat"><b>${g0.toFixed(0)}</b><span>statistical inefficiency g</span></div><div class="stat"><b>${nEff.toFixed(1)}</b><span>effectively independent samples</span></div><div class="stat"><b>${(trueSem/Math.max(naiveSem,1e-12)).toFixed(1)}×</b><span>how much the naive error bar understates</span></div><div class="stat"><b>${(L/tau).toFixed(0)}</b><span>correlation times sampled</span></div>`;
    let v='';
    if(nEff<10) v+=`<b>This trajectory contains about ${nEff.toFixed(1)} independent measurements</b>, not ${M.toLocaleString()}. Frames ${(dt*1000).toFixed(0)} ps apart are not independent when the observable decorrelates over ${tau} ns — they are the same measurement sampled repeatedly. Error bars computed as sd/√N are too small by a factor of ${(trueSem/Math.max(naiveSem,1e-12)).toFixed(1)}, which is how simulations end up reporting differences that do not exist. `;
    if(L/tau<20) v+=`<b>Only ${(L/tau).toFixed(0)} correlation times of production.</b> A rough rule is that you need tens of correlation times before a mean is meaningful, and far more before a free-energy difference is. Saving frames more often does not help; only more simulated time, or more replicas, does. `;
    if(disc<tau*2) v+=`<b>The discard looks short.</b> The transient here decays over roughly ${(tau*0.8).toFixed(1)} ns, so discarding ${disc} ns leaves equilibration in the average. Choose the discard by looking at the trace (or with a reverse-cumulative-average or Chodera-style automatic method), not by habit. `;
    if(nRep>1&&spread>3*trueSem) v+=`<b>The replicas disagree by more than their individual error bars</b> (${spread.toFixed(4)} apart with ±${trueSem.toFixed(4)} each). That is the clearest possible evidence of undersampling, and it is why several shorter independent runs are usually more informative than one long one. `;
    if(nRep>1&&spread<=3*trueSem) v+=`The replicas agree within their error bars, which is the check worth reporting — a single trajectory cannot provide it. `;
    if(dtFrame>0.05&&nEff>50) v+='Frames are sparse relative to the correlation time, which is fine: writing more frames of a correlated signal adds disk usage, not information. ';
    if(!v) v=`Comfortable sampling: ${nEff.toFixed(0)} effective samples from ${(L/tau).toFixed(0)} correlation times. Report the block-averaged error, state the discard, and run at least one more replica before believing a difference between two systems.`;
    R.$('#svv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,140);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#sb',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#sp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'mdsim', title:'Molecular dynamics with GROMACS', short:'MD with GROMACS', track:'Molecular simulation', color:'var(--G)', level:'Intermediate', time:'≈ 5 hours', hero:'mdHero',
 tagline:'A protein-only and a protein–ligand simulation from PDB to analysis: preparation, force fields, ligand parameterisation, minimisation, NVT and NPT equilibration, production, periodicity fixes, and error bars that account for correlated frames.',
 overview:`<p>Molecular dynamics integrates Newton's equations for every atom in a solvated system. It gives something no experiment does — a trajectory of coordinates through time — and it gives it whether or not the model, the preparation or the sampling were adequate. The simulation will always finish and always produce plots.</p>
 <p>This module is a worked GROMACS pipeline for the two most common cases, a protein alone and a protein with a small-molecule ligand, with the parameter files written out and explained. The last third is about the part that decides whether any of it means anything: periodicity handling, convergence, and the fact that frames one picosecond apart are not independent measurements.</p>`,
 objectives:['Prepare a structure and build a topology with a chosen force field','Parameterise a small-molecule ligand and merge it into the system','Write and justify minimisation, NVT, NPT and production mdp files','Run and monitor equilibration','Fix periodicity correctly before analysis','Compute RMSD, RMSF, Rg, contacts and clusters','Report error bars that account for correlated frames'],
 concepts:[
  {title:'Before you simulate anything: preparation',html:`<p>Most failed simulations fail here, silently.</p>
  <ul><li><b>Inspect the structure.</b> Missing loops and side chains, alternate conformations, crystallographic waters, cryoprotectants, expression tags, multiple chains, and non-standard residues all need decisions. Missing loops must be modelled (MODELLER, AlphaFold, SWISS-MODEL) or the simulation runs with a hole in the protein.</li>
  <li><b>Protonation states</b> at your pH: histidine tautomers matter enormously in active sites and metal coordination. Use PROPKA, H++ or PDB2PQR rather than the default, and record the choice. GROMACS lets you set them interactively with <code>pdb2gmx -his -asp -glu -lys</code>.</li>
  <li><b>Disulfides</b>: <code>pdb2gmx -ss</code> asks, and getting them wrong changes the fold's stability.</li>
  <li><b>Metals, cofactors and modified residues</b> are the hardest part and often need custom parameters; a protein simulated without its structural zinc is a different molecule.</li>
  <li><b>Force field choice</b>: CHARMM36m and the AMBER ff99SB-ILDN / ff14SB / ff19SB families are the standard protein force fields, each with a matched water model (TIP3P variants, OPC, TIP4P-Ew). <b>Use the water model the force field was parameterised with</b> — mixing them is a common and consequential error. For disordered regions, force fields validated for IDPs (CHARMM36m, a99SB-<i>disp</i>) behave much better than older ones.</li></ul>`},
  {title:'Protein-only system, step by step',html:`<ol><li><b>Topology</b>: <code>pdb2gmx</code> assigns atom types, charges, bonds and angles from the force field and writes <code>topol.top</code> plus position-restraint files.</li>
  <li><b>Box</b>: <code>editconf</code> with at least 1.0–1.2 nm between the solute and the box edge, so a protein never sees its own periodic image. A rhombic dodecahedron holds roughly 70% of the volume of a cube with the same minimum image distance, which is a large saving in water molecules.</li>
  <li><b>Solvate</b>: fill with water.</li>
  <li><b>Ions</b>: neutralise the net charge (mandatory with particle-mesh Ewald) and add salt to a physiological concentration.</li>
  <li><b>Energy minimisation</b>: steepest descent until the maximum force falls below a tolerance. This removes clashes; it is not equilibration.</li>
  <li><b>NVT</b>: heat to the target temperature with the solute position-restrained, typically 100–500 ps.</li>
  <li><b>NPT</b>: let the density relax at constant pressure, still restrained, typically 1 ns or until the density is stable.</li>
  <li><b>Production</b>: remove restraints and run. Length depends entirely on what you are asking — see the sampling section.</li></ol>
  <div class="key"><b>Thermostats and barostats matter.</b> Use a stochastic thermostat (v-rescale, or Nosé–Hoover for a rigorous canonical ensemble) — the Berendsen thermostat does not generate the correct ensemble and is deprecated. For pressure, Parrinello–Rahman or C-rescale for production; Berendsen pressure coupling is for equilibration only. Couple the solute and solvent to <b>separate temperature groups</b> only if you have a reason, and never couple each to a thermostat so tightly that you suppress the dynamics you are measuring.</div>`},
  {title:'Adding a ligand',html:`<p>The protein has a force field; the ligand does not. Parameterising it is the step that distinguishes a protein–ligand simulation from a protein one.</p>
  <ul><li><b>CHARMM route</b>: generate parameters with CGenFF (the ParamChem server or the local program), then convert to GROMACS format with the <code>cgenff_charmm2gmx</code> script. <b>Read the penalty scores</b> that CGenFF reports: charge and parameter penalties above roughly 10 mean the analogy to existing chemistry is poor, and above ~50 the parameters need validating or refitting by hand.</li>
  <li><b>AMBER route</b>: GAFF/GAFF2 via Antechamber with AM1-BCC charges, usually wrapped by ACPYPE, which emits GROMACS files directly. For publication-grade charges, RESP from a quantum calculation is the stricter option.</li>
  <li><b>OpenFF</b> (Sage and successors) is a modern, openly validated small-molecule force field with good GROMACS interoperability via Interchange.</li>
  <li><b>Protonation and tautomer</b> of the ligand at assay pH — just as consequential as for the protein, and more often neglected.</li>
  <li><b>Merging</b>: include the ligand <code>.itp</code> in <code>topol.top</code> <i>after</i> the force field include and <i>before</i> the water topology, add the ligand to <code>[ molecules ]</code>, and build position restraints for it so it stays put during equilibration.</li>
  <li><b>Index groups</b>: make a combined <code>Protein_LIG</code> group for temperature coupling, so the ligand is not coupled with the solvent.</li>
  <li><b>Validate before trusting</b>: a short simulation of the ligand alone in water should reproduce sensible geometry, and the ligand should stay in the pocket during restrained equilibration. A ligand that drifts out in the first nanosecond usually indicates a pose, protonation or parameter problem rather than a biological result.</li></ul>`},
  {title:'Running and watching it',html:`<ul><li><b>Time step</b>: 2 fs with bonds to hydrogen constrained (LINCS); 4 fs is achievable with hydrogen mass repartitioning. Longer steps without constraints integrate the fastest motions badly and the energy drifts.</li>
  <li><b>Cutoffs and electrostatics</b>: particle-mesh Ewald for electrostatics, Verlet cutoff scheme, and cutoffs matched to the force field's parameterisation (CHARMM expects force switching; AMBER does not).</li>
  <li><b>Monitoring equilibration</b>: potential energy, temperature, pressure (noisy by nature — judge the running average), density, box volume, and RMSD of the solute. Pressure fluctuating by hundreds of bar is normal; density settling to the right value is the meaningful check.</li>
  <li><b>Checkpointing and continuation</b>: <code>-cpi</code> to continue, and <code>grompp -t</code> to carry velocities between stages. Continuing without velocities silently restarts the thermalisation.</li>
  <li><b>Performance</b>: GPU offload of nonbonded and PME, thread-MPI ranks, and <code>gmx tune_pme</code>. Check <code>ns/day</code> in the log and the load-imbalance warnings before launching a long run.</li>
  <li><b>Reproducibility</b>: record the GROMACS version, force field version, water model, mdp files, and the random seed. "Simulated in GROMACS" is not a method.</li></ul>`},
  {title:'Periodicity, fitting and the order of operations',anim:'pbcanim',caption:'The trajectory is stored wrapped into the box. Analysing it before fixing that produces confident nonsense.',html:`<p>Before any analysis, the trajectory must be made whole, centred and (for internal-motion measures) fitted. The <b>order matters</b>, and getting it wrong yields plausible numbers that are wrong:</p>
  <ol><li><code>-pbc whole</code> or <code>-pbc mol</code> to repair molecules broken across the boundary;</li>
  <li><code>-center</code> on the solute so it stays in the middle of the box;</li>
  <li><code>-pbc mol</code> again after centring, because recentring can re-break things;</li>
  <li><code>-fit rot+trans</code> last, for RMSD, RMSF and PCA — these measure internal motion, and without fitting you measure overall tumbling instead.</li></ol>
  <p>Never fit before removing periodicity. For multi-chain complexes, <code>-pbc cluster</code> can be needed to keep chains together. Always look at the fixed trajectory in a viewer before computing anything from it.</p>`},
  {title:'Analysis that answers a question',html:`<ul><li><b>RMSD</b> (<code>gmx rms</code>) measures deviation from a reference. It plateaus for a stable fold; a rising RMSD may mean unfolding, a conformational change, or a poor starting model. Choose the fitting group deliberately — backbone RMSD after fitting on the backbone is a different number from RMSD after fitting on a domain.</li>
  <li><b>RMSF</b> (<code>gmx rmsf</code>) per residue identifies flexible loops and termini; comparable to crystallographic B-factors with care.</li>
  <li><b>Radius of gyration</b> (<code>gmx gyrate</code>) for compactness; <b>SASA</b> (<code>gmx sasa</code>) for exposure.</li>
  <li><b>Hydrogen bonds and contacts</b> (<code>gmx hbond</code>, <code>gmx mindist</code>, <code>gmx distance</code>) — for a ligand, the fraction of frames in which each key contact is present is far more informative than an average distance.</li>
  <li><b>Secondary structure</b> over time (<code>gmx dssp</code> in recent versions, or DSSP externally).</li>
  <li><b>Clustering</b> (<code>gmx cluster</code>) to extract representative structures; report the number of clusters and the population of each, since a single "representative structure" from a diverse ensemble is misleading.</li>
  <li><b>Principal component analysis</b> (<code>gmx covar</code>, <code>gmx anaeig</code>) to find the dominant collective motions — and the input to a free-energy landscape, covered in the next module.</li>
  <li><b>MDAnalysis</b> and <b>MDTraj</b> in Python do all of this programmatically and are easier to script and version than a chain of interactive GROMACS prompts.</li></ul>`},
  {title:'Sampling: the part that decides whether it is real',html:`<p>A trajectory is a correlated time series. Frames saved every picosecond are not independent measurements, and treating them as such produces error bars that can be an order of magnitude too small.</p>
  <ul><li><b>Statistical inefficiency</b> <i>g</i> is roughly 1 + 2τ/Δt: the number of frames per independent sample. The effective sample size is the number of frames divided by <i>g</i>, and the lab computes both.</li>
  <li><b>Block averaging</b> gives the right error bar without needing τ explicitly: compute the standard error of block means for increasing block length and read off the plateau.</li>
  <li><b>Equilibration discard</b>: choose it from the data (reverse cumulative averaging, or automatic detection that maximises the effective sample size), not from habit.</li>
  <li><b>Replicas beat length.</b> Several independent simulations from different initial velocities explore more and, crucially, provide an external check: if two replicas disagree by more than their internal error bars, the system is undersampled. A single trajectory cannot tell you this.</li>
  <li><b>Timescales</b>: side-chain rotations are nanoseconds, loop motions tens to hundreds of nanoseconds, domain motions and folding microseconds and beyond. Ask whether the process you care about can even happen in the time you simulated. If it cannot, you need enhanced sampling — metadynamics, replica exchange, accelerated MD, or the umbrella sampling in the next module.</li>
  <li><b>What MD cannot do</b>: it will not fix a wrong starting structure, it does not sample bond breaking, and a force field is a fit to other data, so systematic error does not shrink with more sampling.</li></ul>`}
 ],
 workflow:{title:'GROMACS: PDB to analysed trajectory',steps:[
  {phase:'pre',name:'Clean and inspect the structure',tools:'PyMOL/ChimeraX, PROPKA, MODELLER',in:'PDB entry',out:'Prepared coordinates',what:'Remove crystallisation additives, decide on waters, model missing loops, set protonation states.',qc:'No missing backbone; histidine tautomers chosen deliberately.'},
  {phase:'pre',name:'Parameterise the ligand',tools:'CGenFF, ACPYPE/GAFF2, OpenFF',in:'Ligand structure',out:'lig.itp, lig.gro',what:'Correct protonation and tautomer; check CGenFF penalty scores or validate GAFF charges.',cmd:'# AMBER/GAFF2 route\nacpype -i lig.mol2 -c bcc -n 0 -a gaff2 -o gmx\n# CHARMM/CGenFF route: upload to ParamChem, then\npython cgenff_charmm2gmx_py3_nx2.py LIG lig.mol2 lig.str charmm36-jul2022.ff'},
  {phase:'pre',name:'Build the topology',tools:'gmx pdb2gmx',in:'Protein PDB',out:'topol.top, processed.gro',what:'Choose force field and matched water model; handle disulfides and termini.',cmd:'gmx pdb2gmx -f protein_clean.pdb -o processed.gro -p topol.top -i posre.itp \\\n  -ff charmm36-jul2022 -water tip3p -ignh -ss'},
  {phase:'pre',name:'Merge ligand into the system',tools:'text editor, gmx genrestr',in:'topol.top, lig.itp',out:'complex.gro, topol.top',what:'Include the ligand itp after the forcefield include, append to [ molecules ], add ligand restraints.',cmd:'# in topol.top, after the #include of the force field:\n#   #include "lig.itp"\n#   #ifdef POSRES_LIG\n#   #include "posre_lig.itp"\n#   #endif\n# and at the end of [ molecules ]:  LIG   1\ngmx genrestr -f lig.gro -o posre_lig.itp -fc 1000 1000 1000'},
  {phase:'pre',name:'Box, solvate and ionise',tools:'gmx editconf, solvate, genion',in:'complex.gro',out:'solv_ions.gro',what:'≥1.0 nm margin, dodecahedral box, neutralise and add 0.15 M salt.',cmd:'gmx editconf -f complex.gro -o newbox.gro -c -d 1.2 -bt dodecahedron\ngmx solvate -cp newbox.gro -cs spc216.gro -o solv.gro -p topol.top\ngmx grompp -f ions.mdp -c solv.gro -p topol.top -o ions.tpr -maxwarn 1\necho SOL | gmx genion -s ions.tpr -o solv_ions.gro -p topol.top \\\n  -pname NA -nname CL -neutral -conc 0.15'},
  {phase:'core',name:'Energy minimisation',tools:'gmx grompp/mdrun',in:'solv_ions.gro',out:'em.gro',what:'Steepest descent until Fmax < 1000 kJ/mol/nm.',cmd:'gmx grompp -f minim.mdp -c solv_ions.gro -p topol.top -o em.tpr\ngmx mdrun -v -deffnm em\necho "Potential" | gmx energy -f em.edr -o potential.xvg',qc:'Fmax below tolerance and no large negative energy spikes.'},
  {phase:'core',name:'NVT equilibration',tools:'gmx mdrun',in:'em.gro',out:'nvt.gro, nvt.cpt',what:'100–500 ps with the solute restrained; v-rescale thermostat.',cmd:'gmx make_ndx -f em.gro -o index.ndx   # create Protein_LIG and Water_and_ions\ngmx grompp -f nvt.mdp -c em.gro -r em.gro -p topol.top -n index.ndx -o nvt.tpr\ngmx mdrun -deffnm nvt\necho "Temperature" | gmx energy -f nvt.edr -o temperature.xvg',qc:'Temperature stable at the target.'},
  {phase:'core',name:'NPT equilibration',tools:'gmx mdrun',in:'nvt.gro',out:'npt.gro, npt.cpt',what:'~1 ns with restraints and pressure coupling; check density.',cmd:'gmx grompp -f npt.mdp -c nvt.gro -r nvt.gro -t nvt.cpt -p topol.top -n index.ndx -o npt.tpr\ngmx mdrun -deffnm npt\necho "Density" | gmx energy -f npt.edr -o density.xvg',qc:'Density plateaus near 1000 kg/m³ (system-dependent).'},
  {phase:'core',name:'Production',tools:'gmx mdrun',in:'npt.gro + npt.cpt',out:'md.xtc, md.edr, md.log',what:'Restraints off, velocities carried over, length set by the question. Run replicas with different seeds.',cmd:'gmx grompp -f md.mdp -c npt.gro -t npt.cpt -p topol.top -n index.ndx -o md.tpr\ngmx mdrun -deffnm md -nb gpu -pme gpu -bonded gpu -update gpu\n# replicas: regenerate velocities with a different gen-seed in md.mdp'},
  {phase:'pre',name:'Fix periodicity',tools:'gmx trjconv',in:'md.xtc',out:'md_fit.xtc',what:'Whole → centre → whole → fit. Then look at it in a viewer.',cmd:'echo -e "1\\n0" | gmx trjconv -s md.tpr -f md.xtc -o md_center.xtc -center -pbc mol -ur compact\necho -e "4\\n0" | gmx trjconv -s md.tpr -f md_center.xtc -o md_fit.xtc -fit rot+trans\necho 0 | gmx trjconv -s md.tpr -f md_fit.xtc -o first.gro -dump 0'},
  {phase:'qc',name:'Convergence and sampling check',tools:'block averaging, replicas',in:'Observables',out:'Error bars',what:'Discard equilibration, compute statistical inefficiency, compare replicas.',cmd:'gmx analyze -f rmsd.xvg -ee            # error estimate from autocorrelation\ngmx analyze -f rmsd.xvg -ac -b 20000   # autocorrelation after discarding 20 ns'},
  {phase:'down',name:'Analyse',tools:'gmx rms/rmsf/gyrate/hbond/cluster, MDAnalysis',in:'md_fit.xtc',out:'Results',what:'Match the analysis to the question; report contact occupancies rather than mean distances for ligands.',cmd:'echo -e "4\\n4" | gmx rms -s md.tpr -f md_fit.xtc -o rmsd.xvg -tu ns\necho 4 | gmx rmsf -s md.tpr -f md_fit.xtc -o rmsf.xvg -res\necho 1 | gmx gyrate -s md.tpr -f md_fit.xtc -o gyrate.xvg\necho -e "1\\n13" | gmx hbond -s md.tpr -f md_fit.xtc -num hbnum.xvg'},
  {phase:'out',name:'Report and deposit',tools:'—',in:'Everything',out:'Methods + data',what:'GROMACS and force-field versions, water model, mdp files, ligand parameters, replicas, error estimation, and the trajectory where possible.'}]},
 codeIntro:'The four parameter files, the ligand merge, and analysis with correct error bars.',
 code:[
  {title:'minim.mdp and nvt.mdp',lang:'bash',code:'cat > minim.mdp <<\x27EOF\x27\nintegrator      = steep\nemtol           = 1000.0        ; kJ/mol/nm\nemstep          = 0.01\nnsteps          = 50000\nnstlist         = 10\ncutoff-scheme   = Verlet\ncoulombtype     = PME\nrcoulomb        = 1.2\nrvdw            = 1.2\nvdw-modifier    = force-switch  ; CHARMM expects this; omit for AMBER\nrvdw-switch     = 1.0\npbc             = xyz\nEOF\n\ncat > nvt.mdp <<\x27EOF\x27\ndefine          = -DPOSRES -DPOSRES_LIG   ; restrain solute while solvent relaxes\nintegrator      = md\ndt              = 0.002\nnsteps          = 100000                  ; 200 ps\nnstxout-compressed = 5000\nnstenergy       = 500\ncontinuation    = no\nconstraint-algorithm = lincs\nconstraints     = h-bonds\ncutoff-scheme   = Verlet\nns-type         = grid\nnstlist         = 20\nrcoulomb        = 1.2\nrvdw            = 1.2\nvdw-modifier    = force-switch\nrvdw-switch     = 1.0\ncoulombtype     = PME\npme-order       = 4\nfourierspacing  = 0.12\ntcoupl          = V-rescale               ; stochastic; NOT Berendsen\ntc-grps         = Protein_LIG Water_and_ions\ntau-t           = 0.1   0.1\nref-t           = 310   310\npcoupl          = no\npbc             = xyz\nDispCorr        = no                      ; EnerPres for AMBER-type cutoffs\ngen-vel         = yes\ngen-temp        = 310\ngen-seed        = -1\nEOF',note:'vdw-modifier = force-switch and DispCorr = no are CHARMM conventions. For AMBER force fields use plain cutoffs with DispCorr = EnerPres. Mixing them changes densities and energies.'},
  {title:'npt.mdp and md.mdp',lang:'bash',code:'cat > npt.mdp <<\x27EOF\x27\ndefine          = -DPOSRES -DPOSRES_LIG\nintegrator      = md\ndt              = 0.002\nnsteps          = 500000                  ; 1 ns\nnstxout-compressed = 5000\ncontinuation    = yes                     ; velocities come from nvt.cpt\nconstraints     = h-bonds\nconstraint-algorithm = lincs\ncutoff-scheme   = Verlet\nnstlist         = 20\nrcoulomb        = 1.2\nrvdw            = 1.2\nvdw-modifier    = force-switch\nrvdw-switch     = 1.0\ncoulombtype     = PME\ntcoupl          = V-rescale\ntc-grps         = Protein_LIG Water_and_ions\ntau-t           = 0.1  0.1\nref-t           = 310  310\npcoupl          = C-rescale               ; or Berendsen for equilibration only\npcoupltype      = isotropic\ntau-p           = 2.0\nref-p           = 1.0\ncompressibility = 4.5e-5\nrefcoord-scaling = com                    ; required with position restraints + pcoupl\npbc             = xyz\ngen-vel         = no\nEOF\n\nsed -e \x27s/^define.*/; no restraints in production/\x27 \\\n    -e \x27s/^nsteps.*/nsteps          = 50000000        ; 100 ns/\x27 \\\n    -e \x27s/^pcoupl .*/pcoupl          = Parrinello-Rahman/\x27 \\\n    npt.mdp > md.mdp\necho "nstxout-compressed = 10000" >> md.mdp   ; 20 ps per frame is plenty',note:'refcoord-scaling = com with position restraints and pressure coupling is easy to forget and produces a confusing grompp warning rather than an error.'},
  {title:'Merging the ligand topology',lang:'bash',code:'# 1. ACPYPE output: LIG_GMX.itp and LIG_GMX.gro\nacpype -i lig.mol2 -c bcc -n 0 -a gaff2 -o gmx\n\n# 2. concatenate coordinates (protein first, then ligand), fixing the atom count\nhead -n -1 processed.gro > complex.gro\ntail -n +3 LIG_GMX.gro | head -n -1 >> complex.gro\ntail -n 1 processed.gro >> complex.gro\nN=$(( $(sed -n 2p processed.gro) + $(sed -n 2p LIG_GMX.gro) ))\nsed -i "2s/.*/ $N/" complex.gro\n\n# 3. topol.top: insert the include AFTER the forcefield line and BEFORE water\npython - <<\x27PY\x27\nlines = open("topol.top").read().splitlines(True)\nout, done = [], False\nfor l in lines:\n    out.append(l)\n    if not done and l.startswith(\x27#include\x27) and "forcefield.itp" in l:\n        out += [\x27\\n#include "LIG_GMX.itp"\\n\x27,\n                \x27#ifdef POSRES_LIG\\n#include "posre_lig.itp"\\n#endif\\n\\n\x27]\n        done = True\nout.append("LIG                 1\\n")        # add to [ molecules ]\nopen("topol.top", "w").writelines(out)\nPY\n\n# 4. ligand position restraints and a combined coupling group\ngmx make_ndx -f LIG_GMX.gro -o lig_index.ndx <<< $\x27 0 & ! a H*\\nq\\n\x27\ngmx genrestr -f LIG_GMX.gro -n lig_index.ndx -o posre_lig.itp -fc 1000 1000 1000\ngmx make_ndx -f complex.gro -o index.ndx <<< $\x27 1 | 13\\n name 22 Protein_LIG\\n ! 22\\n name 23 Water_and_ions\\nq\\n\x27',note:'Group numbers from make_ndx differ between systems. Run it interactively once, note the numbers, then script it — blindly copying indices from a tutorial is a classic source of silently wrong temperature coupling.'},
  {title:'Equilibration checks before production',lang:'bash',code:'for term in Potential Temperature Pressure Density; do\n  echo $term | gmx energy -f npt.edr -o ${term,,}.xvg -xvg none >/dev/null 2>&1\n  awk -v t=$term \x27{s+=$2; ss+=$2*$2; n++} END {m=s/n; printf "%-12s mean %10.2f  sd %8.2f\\n", t, m, sqrt(ss/n-m*m)}\x27 ${term,,}.xvg\ndone\n\n# density should be near the experimental value for your water model and salt;\n# pressure fluctuates by hundreds of bar and that is normal - judge the mean\n\n# did the ligand stay put during restrained equilibration?\necho -e "13\\n1" | gmx mindist -s npt.tpr -f npt.xtc -od lig_mindist.xvg -xvg none\nawk \x27{if ($2 > 0.5) print "frame", $1, "ligand drifting:", $2, "nm"}\x27 lig_mindist.xvg | head',note:'A ligand that leaves the pocket under 1000 kJ/mol/nm restraints means the pose, the protonation or the parameters are wrong — fix that before running 100 ns.'},
  {title:'Analysis with honest error bars',lang:'python',code:'import numpy as np, MDAnalysis as mda\nfrom MDAnalysis.analysis import rms, align\n\nu = mda.Universe("md.tpr", "md_fit.xtc")\n\nR = rms.RMSD(u, select="backbone",\n             groupselections=["resname LIG", "backbone and around 6 resname LIG"]).run()\nt_ns, rmsd = R.results.rmsd[:, 1] / 1000, R.results.rmsd[:, 2]\n\ndef statistical_inefficiency(x):\n    """g = 1 + 2*sum_t (1 - t/N) C(t), truncated at the first non-positive C"""\n    x = np.asarray(x, float); N = len(x); x = x - x.mean()\n    c0 = np.dot(x, x) / N\n    g = 1.0\n    for t in range(1, N // 4):\n        c = np.dot(x[:-t], x[t:]) / ((N - t) * c0)\n        if c <= 0: break\n        g += 2 * c * (1 - t / N)\n    return max(1.0, g)\n\ndef block_sem(x, nblocks=10):\n    x = np.asarray(x, float); b = len(x) // nblocks\n    means = np.array([x[i*b:(i+1)*b].mean() for i in range(nblocks)])\n    return means.std(ddof=1) / np.sqrt(nblocks)\n\ndiscard = t_ns > 20                        # chosen by looking at the trace\nprod = rmsd[discard]\ng = statistical_inefficiency(prod)\n\nprint(f"frames analysed         {len(prod)}")\nprint(f"statistical inefficiency{g:9.1f}")\nprint(f"effective samples       {len(prod)/g:9.1f}")\nprint(f"mean RMSD  {prod.mean():.3f} +/- {prod.std(ddof=1)/np.sqrt(len(prod)/g):.3f} nm  (correlation-aware)")\nprint(f"            naive error {prod.std(ddof=1)/np.sqrt(len(prod)):.4f} nm  <- too small")\nprint(f"            block error {block_sem(prod):.4f} nm")',note:'Quote the correlation-aware or block error. The naive one is routinely several times too small, which is how two simulations come to "differ significantly".'},
  {title:'Ligand contacts: occupancy, not averages',lang:'python',code:'import MDAnalysis as mda\nfrom MDAnalysis.analysis import contacts, hydrogenbonds\nimport pandas as pd, numpy as np\n\nu = mda.Universe("md.tpr", "md_fit.xtc")\nlig = u.select_atoms("resname LIG")\nprot = u.select_atoms("protein")\n\n# per-residue contact occupancy: the fraction of frames within 4 A\nnear = u.select_atoms("protein and around 6 resname LIG", updating=False).residues\nocc = {r.resid: 0 for r in near}\nfor ts in u.trajectory:\n    for r in near:\n        d = np.linalg.norm(r.atoms.positions[:, None, :] - lig.positions[None, :, :], axis=-1)\n        if d.min() < 4.0:\n            occ[r.resid] += 1\nn = len(u.trajectory)\ntab = (pd.Series({f"{r.resname}{r.resid}": occ[r.resid] / n for r in near})\n         .sort_values(ascending=False))\nprint(tab.head(12).apply(lambda v: f"{v:.0%}"))\n\nhb = hydrogenbonds.HydrogenBondAnalysis(\n    u, between=["resname LIG", "protein"], d_a_cutoff=3.5, d_h_a_angle_cutoff=150).run()\nprint(f"mean H-bonds to ligand: {hb.results.hbonds.shape[0] / n:.2f} per frame")',note:'"Average distance 4.2 A" can describe a contact present in every frame or one present half the time at 2 A and half at 7 A. Occupancy distinguishes them.'}],
 sim:'sampleLab', simTitle:'Lab: how many independent measurements do you have?', simIntro:'Set a 100 ns run with an observable that decorrelates over 8 ns. Thousands of frames become roughly a dozen independent samples — and the naive error bar is several times too small. Then add replicas and see whether they agree.',
 sims:{sampleLab}, anims:{mdHero,pbcanim},
 pitfalls:[
  {t:'Default protonation states',d:'Histidine tautomers and titratable residues in active sites change the result; set them deliberately.'},
  {t:'Mismatched water model',d:'Use the water model the force field was parameterised with.'},
  {t:'CHARMM cutoffs with AMBER parameters (or vice versa)',d:'Force switching and dispersion correction are part of the parameterisation.'},
  {t:'Berendsen thermostat for production',d:'It does not generate the correct ensemble and is deprecated; use v-rescale or Nosé–Hoover.'},
  {t:'Box too small',d:'Below ~1 nm margin the protein interacts with its own periodic image.'},
  {t:'Analysing before fixing periodicity',d:'Whole, centre, whole, then fit — in that order.'},
  {t:'Fitting before unwrapping',d:'Produces plausible RMSD values that are wrong.'},
  {t:'Ignoring CGenFF penalty scores',d:'High penalties mean the parameters are an analogy nobody validated.'},
  {t:'Error bars from sd/√(number of frames)',d:'Frames are correlated; use block averaging or the statistical inefficiency.'},
  {t:'One trajectory',d:'Replicas are the only external check on sampling.'},
  {t:'Simulating shorter than the process',d:'If the motion takes microseconds, a 100 ns run cannot see it — use enhanced sampling.'},
  {t:'A single "representative structure" from clustering',d:'Report cluster populations, or it misrepresents the ensemble.'}],
 practice:{intro:'A simulation always finishes and always produces plots. Nothing in the output tells you that the protonation was wrong, the box was too small, or that you sampled one basin of many.',dos:['<b>Decide protonation states deliberately</b> with PROPKA/H++ at your pH, especially histidines in active sites and metal coordination, and record every choice.','<b>Model missing loops before simulating</b>, or state that the region was absent — a hole in the protein changes the dynamics around it.','<b>Use the water model the force field was parameterised with</b>, and the cutoff scheme it expects (force-switch for CHARMM, plain cutoffs plus <code>DispCorr = EnerPres</code> for AMBER).','<b>Leave at least 1.0–1.2 nm between solute and box edge</b>, and use a dodecahedral box to save solvent.','<b>Equilibrate in stages with the solute restrained</b>: minimise, NVT, NPT, and only then release restraints.','<b>Use a stochastic thermostat (v-rescale) and Parrinello-Rahman or C-rescale for pressure in production.</b>','<b>Check CGenFF penalty scores</b> or validate GAFF charges before trusting ligand parameters; penalties above ~10 deserve inspection, above ~50 need refitting.','<b>Fix periodicity in the right order before any analysis</b>: make whole → centre → make whole → fit.','<b>Run several independent replicas with different velocity seeds</b> and compare them; this is the only external check on sampling.','<b>Compute error bars with block averaging or the statistical inefficiency</b>, never <code>sd/√(frames)</code>.'],donts:['<b>Don\'t accept default protonation</b> and then interpret an active-site hydrogen bond.','<b>Don\'t use the Berendsen thermostat for production</b> — it does not generate the correct ensemble and is deprecated.','<b>Don\'t fit before removing periodicity</b>; the RMSD will look plausible and be wrong.','<b>Don\'t report RMSF or RMSD without stating the fitting group</b> — the numbers are not comparable otherwise.','<b>Don\'t run 100 ns and discuss a process that takes microseconds.</b>','<b>Don\'t present a single clustering \'representative structure\'</b> without the cluster population.','<b>Don\'t treat frames as independent samples.</b> They are not, and the error bars that result are several times too small.','<b>Don\'t interpret a ligand leaving the pocket in the first nanosecond as unbinding</b> — it is a pose, protonation or parameter problem.','<b>Don\'t change force field, water model or GROMACS major version mid-project</b> and compare across the change.','<b>Don\'t omit the mdp files and versions from the methods.</b> \'Simulated in GROMACS\' is not reproducible.'],recovery:[{s:'LINCS warnings, then the simulation crashes',c:'Bad starting geometry, a clash left by minimisation, or too large a time step for the constraints used.',f:'Re-minimise, check for overlapping atoms and for a ligand placed inside a side chain, and reduce <code>dt</code> to 1 fs for the first equilibration stage.'},{s:'\'1-4 interaction out of range\' or exploding energies',c:'Usually a topology error — wrong ligand parameters, a broken bond assignment, or mismatched atom ordering between .gro and .top.',f:'Check that the ligand atom order in the coordinate and topology files match exactly; re-generate the ligand topology rather than hand-editing.'},{s:'Protein drifts to the box edge and appears broken',c:'Normal periodic behaviour; only a visualisation and analysis issue.',f:'Apply the trjconv sequence; nothing is wrong with the simulation.'},{s:'Density does not reach the expected value in NPT',c:'Insufficient equilibration time, or pressure coupling not yet stable.',f:'Extend NPT and plot the running average; do not start production on a system still shrinking.'},{s:'RMSD rises continuously and never plateaus',c:'Unfolding, a bad starting model, a genuine conformational change, or missing structural ions/cofactors.',f:'Look at the trajectory. Check secondary structure over time and whether a cofactor was omitted; a 50 ns rise with intact secondary structure is often a loop, not unfolding.'},{s:'Two replicas give different answers',c:'Undersampling.',f:'Report both, extend sampling, or use enhanced sampling. Never pick the replica that agrees with your hypothesis.'},{s:'grompp warns about \'atom name does not match\' thousands of times',c:'A mismatch between the coordinate file and the force-field residue definitions, often from a PDB with non-standard naming.',f:'Fix the naming rather than using <code>-maxwarn</code>. Suppressing these warnings is how silently wrong topologies get built.'}],rules:'<b>Preparation decides the result; sampling decides whether you can believe it.</b> Record every preparation choice and report correlation-aware error bars with replicas.'},
 quiz:[
  {q:'Why is a rhombic dodecahedral box usually preferred over a cube?',o:['It is faster to set up','It holds about 70% of the volume for the same minimum image distance, so far fewer waters','It avoids PME artefacts','It improves temperature coupling'],a:1,why:'Most of the computational cost is solvent.'},
  {q:'What is the correct order before computing RMSD?',o:['Fit, then unwrap','Make whole, centre, make whole again, then fit','Centre only','Fit only'],a:1,why:'Fitting a broken molecule gives plausible but wrong numbers.'},
  {q:'Position restraints are applied during NVT and NPT in order to:',o:['Speed up the simulation','Let the solvent relax around a fixed solute before the solute is allowed to move','Prevent unfolding permanently','Improve the force field'],a:1,why:'They are released for production.'},
  {q:'Why should the Berendsen thermostat not be used for production?',o:['It is slow','It does not generate the correct canonical ensemble','It needs GPUs','It conflicts with PME'],a:1,why:'Use v-rescale or Nosé–Hoover; Berendsen is deprecated for this reason.'},
  {q:'A CGenFF parameter has a penalty score of 80. This means:',o:['The parameter is well validated','The analogy to existing chemistry is poor and the parameter needs validation or refitting','The molecule is too large','Charges are zero'],a:1,why:'Penalties are CGenFF\'s own statement of confidence.'},
  {q:'You have 10,000 frames and the observable decorrelates over 8 ns with frames every 10 ps. The effective number of independent samples is roughly:',o:['10,000','on the order of ten','1,000','5,000'],a:1,why:'Total time divided by the correlation time, not the frame count.'},
  {q:'Two replicas give means differing by more than their individual error bars. This indicates:',o:['One simulation is wrong','The system is undersampled and the error bars are too small','A force-field error','A PBC problem'],a:1,why:'It is the most reliable undersampling diagnostic available.'},
  {q:'The ligand leaves the binding site during restrained NPT equilibration. The most likely cause is:',o:['Real unbinding kinetics','A problem with the pose, protonation state or ligand parameters','Too much sampling','The thermostat'],a:1,why:'Under strong restraints and in 1 ns, genuine unbinding is not plausible.'}],
 resources:[
  {t:'GROMACS documentation',u:'https://manual.gromacs.org/',d:'reference manual and the full mdp option list'},
  {t:'Lemkul MD tutorials',u:'http://www.mdtutorials.com/gmx/',d:'the standard lysozyme and protein–ligand walkthroughs'},
  {t:'CHARMM-GUI',u:'https://www.charmm-gui.org/',d:'guided system building, including membranes and glycans'},
  {t:'CGenFF / ParamChem',u:'https://cgenff.com/',d:'CHARMM general force field parameters with penalty scores'},
  {t:'ACPYPE',u:'https://github.com/alanwilter/acpype',d:'AmberTools topologies converted for GROMACS'},
  {t:'Open Force Field',u:'https://openforcefield.org/',d:'openly validated small-molecule force fields'},
  {t:'MDAnalysis',u:'https://www.mdanalysis.org/',d:'scriptable trajectory analysis'},
  {t:'MDTraj',u:'https://www.mdtraj.org/',d:'fast trajectory analysis in Python'},
  {t:'Best practices for foundations of MD simulation',u:'https://livecomsjournal.org/index.php/livecoms/article/view/v1i1e5957',d:'LiveCoMS community best-practices article'},
  {t:'PLUMED',u:'https://www.plumed.org/',d:'enhanced sampling and collective variables, patched into GROMACS'}]
});
})();
