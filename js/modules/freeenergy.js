/* Module: Free energy — FEL, umbrella sampling and FEP */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: three routes to a free energy ---- */
function feHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Free energy is what determines binding, folding and selectivity','A free-energy landscape: how often the system visits each state','A potential of mean force: the work along a chosen coordinate','An alchemical calculation: change the molecule, not the coordinate'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(29);
    if(ph===0){ g+=`<text x="110" y="120" font-family="${FM}" font-size="22" fill="var(--ink)">ΔG = −k<tspan baseline-shift="sub" font-size="14">B</tspan>T ln K</text>`;
      g+=`<text x="110" y="176" font-size="13.5" fill="var(--mute)">a 5.7 kJ/mol error is a factor of 10 in affinity at body temperature</text>`;
      g+=`<text x="110" y="214" font-size="13.5" fill="var(--mute)">which is why free-energy methods are judged in kJ/mol, not in correlation</text>`;
      let d=''; for(let i=0;i<=120;i++){ const x=110+i*4.6, v=Math.exp(-(i-30)/14); d+=(i?'L':'M')+x.toFixed(1)+','+(320-Math.min(100,v*0+60*Math.exp(-Math.pow((i-30)/18,2))+40*Math.exp(-Math.pow((i-85)/25,2)))).toFixed(1); }
      g+=`<path d="${d}" stroke="var(--C)" stroke-width="2.5" fill="none"/>`; }
    if(ph===1){ for(let i=0;i<28;i++) for(let j=0;j<16;j++){ const x=150+i*17, y=90+j*11;
        const u=(i-8)/6, v=(j-5)/4, u2=(i-20)/5, v2=(j-11)/4;
        const p=Math.exp(-(u*u+v*v))+0.6*Math.exp(-(u2*u2+v2*v2))+0.02;
        const G=-Math.log(p); const c=G<0.5?'#1d3b8c':G<1.5?'#3b82f6':G<2.5?'#60a5fa':G<3.5?'#bfdbfe':'#f1f5f9';
        g+=`<rect x="${x}" y="${y}" width="17" height="11" fill="${c}"/>`; }
      g+=`<text x="150" y="296" font-size="12.5" fill="var(--mute)">ΔG(x,y) = −k<tspan baseline-shift="sub" font-size="9">B</tspan>T ln [ P(x,y) / P<tspan baseline-shift="sub" font-size="9">max</tspan> ] — only as good as the sampling behind P</text>`; }
    if(ph===2){ const W=r=>{ const D=60,a=2.4,r0=0.42; const e=1-Math.exp(-a*(r-r0)); return D*e*e-D; };
      let d=''; for(let i=0;i<=120;i++){ const r=0.25+i*0.014; d+=(i?'L':'M')+(120+i*4.6).toFixed(1)+','+(250+W(r)*1.6).toFixed(1); }
      g+=`<path d="${d}" stroke="var(--A)" stroke-width="2.6" fill="none"/>`;
      for(let w=0;w<10;w++){ const r=0.4+w*0.16; const x=120+((r-0.25)/0.014)*4.6;
        let b=''; for(let i=-18;i<=18;i++){ const rr=r+i*0.01; const xx=120+((rr-0.25)/0.014)*4.6; const u=0.5*700*(rr-r)*(rr-r);
          b+=(i===-18?'M':'L')+xx.toFixed(1)+','+(250+(W(r)-Math.min(u,40))*1.6).toFixed(1); }
        g+=`<path d="${b}" stroke="var(--C)" stroke-width="1.2" fill="none" opacity=".55"/>`; }
      g+=`<text x="120" y="300" font-size="12.5" fill="var(--mute)">harmonic restraints hold the system in overlapping windows along one coordinate</text>`; }
    if(ph===3){ const box=(x,y,w,h,lab,col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col}" opacity=".18" stroke="${col}"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="12.5" fill="var(--ink)">${lab}</text>`;
      g+=box(130,90,180,56,'ligand bound','var(--C)')+box(480,90,180,56,'dummy bound','var(--C)');
      g+=box(130,220,180,56,'ligand in water','var(--A)')+box(480,220,180,56,'dummy in water','var(--A)');
      g+=`<path d="M310,118 H470" stroke="var(--T)" stroke-width="2.5"/><polygon points="476,118 464,113 464,123" fill="var(--T)"/><text x="390" y="110" text-anchor="middle" font-size="12" fill="var(--T)">ΔG₁ (alchemical)</text>`;
      g+=`<path d="M310,248 H470" stroke="var(--T)" stroke-width="2.5"/><polygon points="476,248 464,243 464,253" fill="var(--T)"/><text x="390" y="240" text-anchor="middle" font-size="12" fill="var(--T)">ΔG₂ (alchemical)</text>`;
      g+=`<path d="M220,212 V154" stroke="var(--mute)" stroke-dasharray="5 4"/><text x="212" y="186" text-anchor="end" font-size="12" fill="var(--mute)">ΔG_bind</text>`;
      g+=`<text x="130" y="320" font-size="12.5" fill="var(--ink)">ΔΔG = ΔG₁ − ΔG₂ — the unphysical legs cancel, so only the difference needs to be converged</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- FEL caveats ---- */
function felcaveat(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['What gmx sham actually computes','A histogram of the trajectory, converted with ΔG = −kT ln P. If the simulation did not visit a state, that state has no probability and therefore an infinite free energy. The plot is a map of where <i>this run</i> went, not of where the system can go.','var(--C)'],
   ['Random diffusion makes basins','An unconverged trajectory projected onto its own principal components produces smooth, basin-like landscapes even when the underlying motion is pure diffusion. Check the <b>cosine content</b> of each component: near 1 means the component is indistinguishable from random walk, and any "basins" along it are an artefact.','var(--T)'],
   ['PCs are not reaction coordinates','Principal components maximise variance, which is not the same as describing the slow transition you care about. A barrier along PC1 need not be a barrier in any physical sense, and the apparent barrier height depends on the projection.','var(--A)'],
   ['Convergence check','Split the trajectory in half and build the landscape from each. If the two halves disagree, the landscape is a sampling artefact. Comparing independent replicas is stronger still.','var(--G)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['what it is','diffusion','PCs','convergence'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(13+cur*7);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const grid=(ox,oy,fn,cw=15,ch=10,nx=26,ny=14)=>{ let s='';
      for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const p=fn(i/nx,j/ny)+0.015;
        const G=-Math.log(p); const col=G<0.6?'#1d3b8c':G<1.4?'#3b82f6':G<2.2?'#60a5fa':G<3.2?'#bfdbfe':'#eef2f7';
        s+=`<rect x="${ox+i*cw}" y="${oy+j*ch}" width="${cw}" height="${ch}" fill="${col}"/>`; }
      return s; };
    if(cur===0){ g+=grid(120,70,(u,v)=>Math.exp(-(((u-0.3)*4)**2+((v-0.5)*4)**2))+0.5*Math.exp(-(((u-0.75)*4)**2+((v-0.4)*4)**2)));
      g+=`<text x="120" y="250" font-size="12.5" fill="var(--mute)">dark = frequently visited = low apparent ΔG</text>`;
      g+=`<text x="520" y="110" font-size="12.5" fill="var(--T)">never visited ⇒</text><text x="520" y="132" font-size="12.5" fill="var(--T)">ΔG = ∞, not "high"</text>`; }
    if(cur===1){ let d='M120,170 '; let x=0,y=0;
      for(let i=0;i<400;i++){ x+=R.gauss(rnd)*0.9; y+=R.gauss(rnd)*0.9; d+=`L${(400+x*3.2).toFixed(1)},${(170+y*1.9).toFixed(1)} `; }
      g+=`<path d="${d}" stroke="var(--mute)" stroke-width="0.8" fill="none" opacity=".75"/>`;
      g+=`<text x="120" y="252" font-size="12.5" fill="var(--T)">a pure random walk — project it on its own PCs and you get a two-basin "landscape"</text>`;
      g+=`<text x="120" y="276" font-size="12.5" fill="var(--mute)">gmx analyze -f proj.xvg -cc reports the cosine content; near 1 means exactly this</text>`; }
    if(cur===2){ let d1='',d2='';
      for(let i=0;i<=100;i++){ const a=i/100*6.283; d1+=(i?'L':'M')+(300+Math.cos(a)*120).toFixed(1)+','+(160+Math.sin(a)*52).toFixed(1); }
      g+=`<path d="${d1}" stroke="var(--line)" stroke-width="1.5" fill="none"/>`;
      g+=`<line x1="180" y1="212" x2="420" y2="108" stroke="var(--A)" stroke-width="2.5"/><text x="430" y="104" font-size="12" fill="var(--A)">PC1 (max variance)</text>`;
      g+=`<path d="M300,100 Q360,150 300,220" stroke="var(--T)" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/><text x="372" y="226" font-size="12" fill="var(--T)">the slow transition</text>`;
      g+=`<text x="120" y="268" font-size="12.5" fill="var(--mute)">the direction of largest motion and the direction of the slowest motion are different questions</text>`; }
    if(cur===3){ g+=grid(90,80,(u,v)=>Math.exp(-(((u-0.3)*4)**2+((v-0.5)*4)**2))+0.6*Math.exp(-(((u-0.8)*4)**2+((v-0.35)*4)**2)),11,9,24,13);
      g+=grid(430,80,(u,v)=>Math.exp(-(((u-0.35)*4)**2+((v-0.55)*4)**2))+0.12*Math.exp(-(((u-0.8)*4)**2+((v-0.35)*4)**2)),11,9,24,13);
      g+=`<text x="222" y="70" text-anchor="middle" font-size="12.5" fill="var(--mute)">first half</text><text x="562" y="70" text-anchor="middle" font-size="12.5" fill="var(--mute)">second half</text>`;
      g+=`<text x="90" y="236" font-size="12.5" fill="var(--T)">the second basin is barely present in one half — the landscape is not converged</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: umbrella sampling + WHAM ---- */
function umbrellaLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Windows <output></output></span><input type="range" id="uw" min="4" max="40" value="20"></label>
   <label><span>Umbrella force constant k (kJ/mol/nm²) <output></output></span><input type="range" id="uk" min="100" max="5000" step="50" value="1000"></label>
   <label><span>Samples per window <output></output></span><input type="range" id="un" min="50" max="20000" step="50" value="4000"></label>
   <label><span>Furthest window centre (nm) <output></output></span><input type="range" id="ur" min="0.8" max="2.2" step="0.05" value="2.0"></label>
   <label><span>Temperature (K) <output></output></span><input type="range" id="ut" min="280" max="340" step="5" value="310"></label>
   <button id="ub">Resample</button>
   <p class="note">A true potential of mean force is defined, windows are sampled from the exact biased distributions, and the PMF is reconstructed by iterative WHAM. Everything on the right is computed, not drawn.</p></div>
   <div><div class="fig" style="min-height:350px"><svg id="up"></svg></div><div class="stats" id="ust"></div><div class="verdict" id="uvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=2;
  const paint=()=>{ const NW=+R.$('#uw',el).value, k=+R.$('#uk',el).value, NS=+R.$('#un',el).value,
      rmax=+R.$('#ur',el).value, T=+R.$('#ut',el).value;
    const rnd=R.rng(seed*41);
    const kT=0.0083145*T, beta=1/kT;                    /* kJ/mol */
    const D=42, aM=2.6, r0=0.42;                        /* true Morse-like PMF */
    const Wtrue=r=>{ const e=1-Math.exp(-aM*(r-r0)); return D*e*e-D; };
    const RMIN=0.25, RMAX=2.3, NB=140;
    const grid=[], dr=(RMAX-RMIN)/(NB-1);
    for(let j=0;j<NB;j++) grid.push(RMIN+j*dr);
    const centres=[]; for(let i=0;i<NW;i++) centres.push(0.30+(rmax-0.30)*(NW===1?0:i/(NW-1)));
    /* sample each window from the exact biased distribution via inverse CDF */
    const hist=[], N=[];
    centres.forEach(c=>{ const w=grid.map(r=>Math.exp(-beta*(Wtrue(r)+0.5*k*(r-c)*(r-c))));
      const S=w.reduce((a,b)=>a+b,0); const cdf=[]; let acc=0;
      w.forEach(v=>{ acc+=v/S; cdf.push(acc); });
      const h=new Array(NB).fill(0);
      for(let s=0;s<NS;s++){ const u=rnd(); let lo=0,hi=NB-1;
        while(lo<hi){ const mid=(lo+hi)>>1; if(cdf[mid]<u) lo=mid+1; else hi=mid; }
        h[lo]++; }
      hist.push(h); N.push(NS); });
    /* WHAM */
    const bias=centres.map(c=>grid.map(r=>0.5*k*(r-c)*(r-c)));
    let F=new Array(NW).fill(0);
    const nTot=grid.map((_,j)=>hist.reduce((s,h)=>s+h[j],0));
    let P=new Array(NB).fill(0);
    for(let it=0;it<400;it++){
      for(let j=0;j<NB;j++){ let den=0;
        for(let i=0;i<NW;i++) den+=N[i]*Math.exp(beta*(F[i]-bias[i][j]));
        P[j]=den>0?nTot[j]/den:0; }
      const Fnew=[];
      for(let i=0;i<NW;i++){ let s=0; for(let j=0;j<NB;j++) s+=P[j]*Math.exp(-beta*bias[i][j]);
        Fnew.push(s>0?-kT*Math.log(s):0); }
      const shift=Fnew[0]; const Fs=Fnew.map(v=>v-shift);
      let diff=0; for(let i=0;i<NW;i++) diff=Math.max(diff,Math.abs(Fs[i]-F[i]));
      F=Fs; if(diff<1e-6) break; }
    /* PMF from P, aligned at the minimum of the true curve */
    const pmf=P.map(p=>p>0?-kT*Math.log(p):NaN);
    const jmin=grid.reduce((best,r,j)=>Wtrue(r)<Wtrue(grid[best])?j:best,0);
    const off=isFinite(pmf[jmin])?pmf[jmin]-Wtrue(grid[jmin]):0;
    const pmfA=pmf.map(v=>isFinite(v)?v-off:NaN);
    /* coverage: only judge where at least one window has data */
    const covered=nTot.map(v=>v>0);
    let se=0,nse=0, maxDev=0;
    grid.forEach((r,j)=>{ if(covered[j]&&isFinite(pmfA[j])&&r<=rmax){ const d=pmfA[j]-Wtrue(r); se+=d*d; nse++; maxDev=Math.max(maxDev,Math.abs(d)); } });
    const rms=nse?Math.sqrt(se/nse):NaN;
    /* overlap between adjacent windows */
    let minOv=1;
    for(let i=0;i<NW-1;i++){ let ov=0;
      for(let j=0;j<NB;j++) ov+=Math.min(hist[i][j]/N[i],hist[i+1][j]/N[i+1]);
      minOv=Math.min(minOv,ov); }
    /* depth estimate: PMF at plateau minus minimum */
    const jFar=grid.reduce((b,r,j)=>Math.abs(r-rmax)<Math.abs(grid[b]-rmax)?j:b,0);
    const depthEst=isFinite(pmfA[jFar])?pmfA[jFar]-Math.min(...pmfA.filter(isFinite)):NaN;
    const depthTrue=Wtrue(RMAX)-Wtrue(r0);   /* the full, asymptotic well depth */
    const svg=R.$('#up',el), W=svg.parentNode.clientWidth||520, H=352;
    const X=r=>58+(r-RMIN)/(RMAX-RMIN)*(W-84);
    const Yp=v=>196-(v+D-6)/(D+14)*150;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">PMF (kJ/mol): grey = truth · blue = WHAM reconstruction</text>`;
    let dt2=''; grid.forEach((r,j)=>dt2+=(j?'L':'M')+X(r).toFixed(1)+','+Yp(Wtrue(r)).toFixed(1));
    g+=`<path d="${dt2}" stroke="var(--mute)" stroke-width="3" fill="none" opacity=".55"/>`;
    let dr2=''; let started=false;
    grid.forEach((r,j)=>{ if(covered[j]&&isFinite(pmfA[j])&&nTot[j]>3){ dr2+=(started?'L':'M')+X(r).toFixed(1)+','+Yp(pmfA[j]).toFixed(1); started=true; } else started=false; });
    g+=`<path d="${dr2}" stroke="var(--C)" stroke-width="2.2" fill="none"/>`;
    g+=`<line x1="52" y1="196" x2="${W-20}" y2="196" stroke="var(--line)"/>`;
    [-40,-20,0].forEach(v=>g+=`<text x="50" y="${Yp(v)+4}" text-anchor="end" font-size="10.5" fill="var(--mute)">${v}</text>`);
    g+=`<text x="16" y="212" font-size="11.5" fill="var(--mute)">window histograms (each window\u2019s sampled distribution)</text>`;
    if(rmax<2.1) g+=`<rect x="${X(rmax)}" y="30" width="${X(RMAX)-X(rmax)}" height="166" fill="var(--T)" opacity=".10"/><text x="${(X(rmax)+X(RMAX))/2}" y="46" text-anchor="middle" font-size="11" fill="var(--T)">not sampled</text>`;
    /* histograms */
    const hy=306, hh=70;
    const mxh=Math.max(...hist.flat())||1;
    hist.forEach((h,i)=>{ let d=''; grid.forEach((r,j)=>d+=(j?'L':'M')+X(r).toFixed(1)+','+(hy-h[j]/mxh*hh).toFixed(1));
      g+=`<path d="${d}" stroke="${['var(--C)','var(--A)','var(--T)','var(--G)','#8b5cf6'][i%5]}" stroke-width="1.1" fill="none" opacity=".8"/>`; });
    g+=`<line x1="52" y1="${hy}" x2="${W-20}" y2="${hy}" stroke="var(--line)"/>`;
    [0.5,1.0,1.5,2.0].forEach(r=>g+=`<text x="${X(r)}" y="${hy+16}" text-anchor="middle" font-size="10.5" fill="var(--mute)">${r.toFixed(1)}</text>`);
    g+=`<text x="${W/2}" y="${hy+32}" text-anchor="middle" font-size="11.5" fill="var(--mute)">reaction coordinate (nm)</text>`;

    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ust',el).innerHTML=`<div class="stat"><b>${rms.toFixed(2)}</b><span>RMS error vs truth (kJ/mol)</span></div><div class="stat"><b>${(minOv*100).toFixed(0)}%</b><span>smallest overlap between neighbours</span></div><div class="stat"><b>${isFinite(depthEst)?depthEst.toFixed(1):'—'} / ${depthTrue.toFixed(1)}</b><span>recovered vs true well depth</span></div><div class="stat"><b>${(NW*NS/1000).toFixed(0)}k</b><span>total samples</span></div>`;
    let v='';
    if(minOv<0.03) v+=`<b>Adjacent windows barely overlap (${(minOv*100).toFixed(1)}%).</b> WHAM stitches windows together through the region they share; with a gap, the relative free energies of the two sides are not determined and the PMF is broken there. The fix is more windows, or a weaker force constant so each window samples a wider range — not more sampling within the existing windows. `;
    if(k>2500) v+=`<b>A very stiff restraint</b> (${k} kJ/mol/nm²) pins each window into a narrow sliver, which destroys overlap. Stiff springs are only needed where the PMF is steep; a sensible starting point is a spring whose thermal width √(kT/k) is comparable to the window spacing. `;
    if(k<300&&NW<12) v+='<b>A weak restraint with few windows</b> lets the system slide out of its window entirely, so the histograms pile up in the free-energy minimum and the barrier region is never sampled. ';
    if(rmax<1.6) v+=`<b>The furthest window is at ${rmax} nm, before the PMF has flattened.</b> The well depth is therefore underestimated (${isFinite(depthEst)?depthEst.toFixed(1):'—'} vs ${depthTrue.toFixed(1)} kJ/mol): you have measured part of the curve and called it the binding free energy. Pull until the profile is flat over at least a few tenths of a nanometre. `;
    if(NS<400) v+='<b>Few samples per window</b> makes every histogram noisy, and WHAM propagates that noise into the free-energy offsets between windows. Bootstrap the error rather than reporting a single curve. ';
    if(!v) v=`Good reconstruction: RMS error ${rms.toFixed(2)} kJ/mol with ${(minOv*100).toFixed(0)}% minimum overlap. Three things are still missing before this is a binding free energy: a <b>standard-state correction</b> for the restrained volume, <b>bootstrapped error bars</b> (gmx wham -nBootstrap), and a check that pulling in the reverse direction gives the same profile.`;
    R.$('#uvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,160);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#ub',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#up',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'freeenergy', title:'Free energy: FEL, umbrella sampling and FEP', short:'Free energy methods', track:'Molecular simulation', color:'var(--G)', level:'Advanced', time:'≈ 5 hours', hero:'feHero',
 tagline:'Turning trajectories into free energies: landscapes from PCA and their artefacts, potentials of mean force by umbrella sampling and WHAM, alchemical FEP and TI with BAR/MBAR, MM/PBSA, and the convergence checks each one needs.',
 overview:`<p>Structure and dynamics are interesting; free energy is what determines whether something binds, folds or changes state. A trajectory contains free-energy information, but extracting it requires either enough unbiased sampling to visit every relevant state — almost never available — or a method that deliberately biases the sampling and corrects for it afterwards.</p>
 <p>This module covers the three things people usually mean by "free energy" in a GROMACS context: a <b>free-energy landscape</b> from a plain trajectory, a <b>potential of mean force</b> along a chosen coordinate by umbrella sampling, and an <b>alchemical</b> free-energy difference from FEP or TI. They answer different questions, have different failure modes, and only the last two are free energies in the thermodynamic sense.</p>`,
 objectives:['Build a free-energy landscape and recognise when it is a sampling artefact','Design umbrella windows with adequate overlap','Run WHAM and bootstrap the uncertainty','Apply the standard-state correction to a binding PMF','Set up alchemical FEP/TI with soft-core potentials','Analyse with BAR/MBAR and check phase-space overlap','Know when MM/PBSA is and is not appropriate'],
 concepts:[
  {title:'Free-energy landscapes: what gmx sham gives you',anim:'felcaveat',caption:'Four things to know before publishing a landscape. The second one invalidates a surprising number of published figures.',html:`<p>The standard recipe: run a trajectory, do PCA on the Cα covariance matrix, project onto the first two principal components, histogram the projections, and convert with ΔG = −k<sub>B</sub>T ln[P/P<sub>max</sub>].</p>
  <ul><li><b>It is a histogram.</b> States the trajectory never visited have zero probability and therefore undefined — not high — free energy. The landscape describes where this run went.</li>
  <li><b>Random diffusion produces basins.</b> This is the critical caveat. Projecting an unconverged trajectory onto its own principal components yields smooth, multi-basin landscapes even for pure diffusion, because PCA finds the largest apparent motion whatever its origin. The diagnostic is the <b>cosine content</b> of each principal component: for a random walk the components approach cosines, and a cosine content near 1 means the component carries no information about barriers. <code>gmx analyze -f proj.xvg -cc</code> reports it, and it should be in the supplementary material of every FEL paper.</li>
  <li><b>Principal components are not reaction coordinates.</b> They maximise variance, not slowness. For the slow collective motions that matter, time-lagged independent component analysis (tICA) or Markov state models are the right tools.</li>
  <li><b>Barrier heights from a FEL are not activation free energies</b> unless the coordinate is a genuine reaction coordinate and the sampling is converged — which, if it were, would mean you did not need a biased method.</li>
  <li><b>Minimum convergence check</b>: build the landscape from each half of the trajectory, and from independent replicas. If they differ, say so.</li>
  <li>Used honestly — as a compact description of the conformational space a simulation explored, with the cosine content and a convergence check reported — it is a useful figure. Presented as <i>the</i> free-energy surface of the protein, it usually is not.</li></ul>`},
  {title:'Potential of mean force by umbrella sampling',html:`<p>When the process of interest is too slow for unbiased MD, restrain the system at a series of values of a chosen coordinate, sample each, and reconstruct the unbiased profile.</p>
  <ul><li><b>The coordinate</b> (distance, angle, dihedral, RMSD, coordination number) must distinguish the states and be sampled reversibly. A poor coordinate produces a smooth but wrong PMF, because orthogonal degrees of freedom do not have time to relax — <b>hysteresis</b> between pulling directions is the diagnostic.</li>
  <li><b>Generating starting configurations</b>: a steered-MD pull along the coordinate, then extract frames at the required spacings. Pull slowly — a fast pull produces strained conformations that each window then has to relax out of.</li>
  <li><b>Windows and force constant</b>: the thermal width of a harmonic restraint is √(k<sub>B</sub>T/k), and neighbouring histograms must overlap substantially. Use closer spacing or weaker restraints in flat regions, stiffer restraints where the PMF is steep. The lab lets you see overlap collapse.</li>
  <li><b>Sampling per window</b>: tens of nanoseconds each is routine; discard equilibration in <i>each</i> window and check that the restrained coordinate has stopped drifting.</li>
  <li><b>WHAM</b> (<code>gmx wham</code>) combines the biased histograms into one unbiased profile by solving self-consistently for the free-energy offset of each window. MBAR does the same job without binning and is generally preferred when per-sample energies are available.</li>
  <li><b>Errors</b>: bootstrap, ideally with the "b-hist" method that resamples complete histograms and so respects correlation within a window. A PMF without error bars is not a result.</li>
  <li><b>Standard-state correction</b>: for a binding PMF, the restraint confines the ligand to a volume that is not the 1 M standard state. Without the correction (and usually orientational restraints with their own analytic corrections, as in the Boresch scheme) the number is not a binding free energy.</li></ul>`},
  {title:'Alchemical free energy: FEP and TI',html:`<p>Instead of moving along a physical coordinate, change the Hamiltonian: make a ligand gradually disappear, or mutate one chemical group into another, through a series of λ states. The intermediate states are unphysical; only the end points matter, and the unphysical legs cancel in a thermodynamic cycle.</p>
  <ul><li><b>Absolute binding free energy</b>: decouple the ligand from the protein site and, separately, from water. ΔG<sub>bind</sub> = ΔG<sub>water</sub> − ΔG<sub>site</sub> (sign conventions vary — define yours). Requires restraints in the site, with the corresponding analytic correction.</li>
  <li><b>Relative binding free energy</b> (ΔΔG): mutate ligand A into ligand B in both legs. Much better converged than absolute, and the standard tool in lead optimisation.</li>
  <li><b>Soft-core potentials are mandatory.</b> Turning off van der Waals interactions linearly creates a singularity as atoms overlap at small λ; soft-core (Beutler form, with <code>sc-alpha</code>, <code>sc-power</code>, <code>sc-sigma</code>; newer GROMACS also offers the Gapsys form) removes it. Decouple <b>charges first, then van der Waals</b> — removing vdW while charges remain allows atoms to collapse onto each other.</li>
  <li><b>λ schedule</b>: typically 10–25 windows, spaced more finely where ∂H/∂λ changes fastest. Check the variance of ∂H/∂λ per window to decide where to add states.</li>
  <li><b>Estimators</b>: TI integrates ⟨∂H/∂λ⟩; BAR uses the energy differences between neighbouring states; MBAR uses all states at once and is the statistically optimal choice. <code>gmx bar</code> does BAR; <b>alchemlyb</b> and <b>pymbar</b> do MBAR and produce proper uncertainties.</li>
  <li><b>Overlap is the key diagnostic</b>: the MBAR overlap matrix should have substantial coupling between neighbouring states. Poor overlap means the λ spacing is too coarse, and no amount of sampling within those windows fixes it.</li>
  <li><b>Cycle closure</b>: in a network of relative calculations, the free energies around any closed cycle must sum to zero. The deviation is a direct, assumption-free error estimate — run networks, not single edges.</li>
  <li><b>What it cannot absorb</b>: force-field error, a wrong binding pose, a missed protonation or tautomer change on binding, buried waters that do not equilibrate, or a protein conformational change slower than the simulation. These are systematic and do not shrink with sampling.</li></ul>`},
  {title:'Endpoint methods: MM/PBSA and MM/GBSA',html:`<p>Compute the interaction energy from snapshots of the complex, add an implicit-solvent term, optionally add an entropy estimate. Cheap, popular, and frequently over-interpreted.</p>
  <ul><li><b>The single-trajectory approximation</b> (snapshots of the complex used for all three states) cancels intramolecular energies and is standard; it also assumes no conformational change on binding.</li>
  <li><b>Entropy</b> is usually omitted or estimated by normal-mode or quasi-harmonic analysis, both noisy and expensive. Values reported "without entropy" are not free energies.</li>
  <li><b>Absolute numbers are unreliable</b> — commonly off by tens of kJ/mol. The defensible use is <b>ranking within a congeneric series</b>, and even then the correlation with experiment varies greatly between systems.</li>
  <li><b>Highly sensitive</b> to the internal dielectric constant, the solvation model, salt treatment and the snapshot interval; reporting these is part of the method.</li>
  <li><b>Per-residue decomposition</b> is useful as a hypothesis generator about hotspots, not as a measurement.</li>
  <li><code>gmx_MMPBSA</code> is the maintained GROMACS-compatible implementation and reports the necessary diagnostics if you let it.</li></ul>
  <div class="key"><b>A ladder of cost and reliability:</b> docking score → MM/GBSA ranking → PMF or relative FEP → absolute FEP. Pick the cheapest rung that supports the claim you intend to make, and do not quote a number from a lower rung as though it came from a higher one.</div>`},
  {title:'Enhanced sampling beyond umbrella windows',html:`<ul><li><b>Metadynamics</b> (via PLUMED) deposits history-dependent bias along chosen collective variables, filling wells so the system escapes; well-tempered metadynamics converges to a defined limit and gives the free-energy surface directly. The CV choice is as critical as the umbrella coordinate.</li>
  <li><b>Replica exchange</b> (temperature REMD, Hamiltonian REMD, REST2) swaps configurations between replicas to cross barriers. REST2 scales only the solute's interactions, which makes it affordable for large solvated systems.</li>
  <li><b>Expanded ensemble and λ-REMD</b> let λ itself move or exchange, improving convergence of alchemical calculations substantially.</li>
  <li><b>Adaptive biasing force</b> and <b>steered MD with Jarzynski</b> are alternatives; Jarzynski's equality is exact but converges poorly from fast pulls, so the Crooks fluctuation theorem with bidirectional pulling is the better practical route.</li>
  <li><b>Markov state models</b> from many short unbiased trajectories give kinetics as well as thermodynamics, and the tICA coordinates they rely on are a far better low-dimensional projection than PCA.</li>
  <li><b>Choosing</b>: if you know the coordinate and want a profile along it, umbrella sampling. If you want a surface over two or three CVs, metadynamics. If you want a free-energy difference between two chemical species, alchemical. If you want kinetics, a Markov state model.</li></ul>`},
  {title:'Reporting a free energy honestly',html:`<ul><li><b>State the method, the estimator and the software version</b>: "MBAR via alchemlyb from 21 λ windows of 10 ns each, GROMACS 2024".</li>
  <li><b>Report uncertainty</b> from bootstrapping (PMF) or MBAR (alchemical), and separately report the <b>convergence check</b>: forward versus reverse, first half versus second half, or cycle closure.</li>
  <li><b>Report overlap</b>: histogram overlap for umbrella windows, the overlap matrix for MBAR.</li>
  <li><b>Say what is missing</b>: standard-state correction applied or not, entropy included or not, protonation assumed fixed, one binding pose assumed.</li>
  <li><b>Calibrate expectations</b>: relative binding free energies from well-executed FEP on a congeneric series reach roughly 4–6 kJ/mol RMS error against experiment under favourable conditions. Anything claiming much better on a diverse set deserves scrutiny; anything much worse was probably limited by sampling or by an unmodelled change on binding.</li>
  <li><b>Remember the exponential</b>: 5.7 kJ/mol is a factor of ten in affinity at 300 K. Precision that looks excessive in other fields is the minimum here.</li></ul>`}
 ],
 workflow:{title:'Three routes, from trajectory to free energy',steps:[
  {phase:'pre',name:'Decide which free energy you need',tools:'—',in:'Question',out:'Method choice',what:'A map of explored conformations → FEL. A profile along a coordinate → umbrella/PMF. A difference between two molecules → alchemical. A fast ranking → MM/GBSA.'},
  {phase:'core',name:'FEL: PCA and the landscape',tools:'gmx covar, anaeig, sham',in:'Equilibrated trajectory',out:'ΔG(PC1,PC2)',what:'Covariance on Cα after fitting, project, histogram, convert.',cmd:'echo -e "3\\n3" | gmx covar -s md.tpr -f md_fit.xtc -o eigenval.xvg -v eigenvec.trr\necho -e "3\\n3" | gmx anaeig -s md.tpr -f md_fit.xtc -v eigenvec.trr -first 1 -last 2 -2d proj_1_2.xvg\ngmx sham -f proj_1_2.xvg -ls gibbs.xpm -lsh enthalpy.xpm -notime -tsham 310'},
  {phase:'qc',name:'FEL: check it is not diffusion',tools:'gmx analyze -cc, split-half',in:'Projections',out:'Validity verdict',what:'Cosine content of PC1 and PC2; rebuild the landscape from each half.',cmd:'echo -e "3\\n3" | gmx anaeig -s md.tpr -f md_fit.xtc -v eigenvec.trr -first 1 -last 1 -proj pc1.xvg\ngmx analyze -f pc1.xvg -cc\n# cosine content near 1 => that component is random diffusion; do not interpret basins along it',qc:'Cosine content well below ~0.5; halves agree.'},
  {phase:'wet',name:'PMF: generate window starting points',tools:'steered MD (pull code)',in:'Equilibrated complex',out:'Frames along the coordinate',what:'Pull slowly along the coordinate and extract configurations at the window spacings.',cmd:'# pull.mdp additions\npull = yes\npull-ngroups = 2\npull-ncoords = 1\npull-group1-name = Protein\npull-group2-name = LIG\npull-coord1-type = umbrella\npull-coord1-geometry = distance\npull-coord1-dim = N N Y\npull-coord1-groups = 1 2\npull-coord1-start = yes\npull-coord1-rate = 0.005        ; nm/ps - slower is better\npull-coord1-k = 1000'},
  {phase:'core',name:'PMF: run the windows',tools:'gmx mdrun',in:'Window configurations',out:'pullf/pullx files',what:'Equilibrate then sample each window with the restraint on and rate zero.',cmd:'for i in $(seq 0 23); do\n  gmx grompp -f umbrella.mdp -c conf${i}.gro -r conf${i}.gro -p topol.top -n index.ndx -o umb${i}.tpr\n  gmx mdrun -deffnm umb${i} -pf pullf${i}.xvg -px pullx${i}.xvg\ndone'},
  {phase:'core',name:'PMF: WHAM with bootstrapping',tools:'gmx wham',in:'pullf files',out:'PMF + errors',what:'Discard equilibration per window, bootstrap complete histograms for the error.',cmd:'ls umb*.tpr > tpr.dat; ls pullf*.xvg > pullf.dat\ngmx wham -it tpr.dat -if pullf.dat -o pmf.xvg -hist histo.xvg -unit kJ \\\n  -b 5000 -bsres bsResult.xvg -bsprof bsProfs.xvg -nBootstrap 200 -bs-method b-hist'},
  {phase:'qc',name:'PMF: overlap, hysteresis, standard state',tools:'histo.xvg, reverse pull',in:'PMF',out:'Validated PMF',what:'Inspect histogram overlap, compare forward and reverse pulls, apply the standard-state correction.',qc:'No gaps between histograms; forward and reverse agree.'},
  {phase:'core',name:'FEP: build the λ ladder',tools:'mdp free-energy block',in:'Equilibrated complex and ligand in water',out:'λ window inputs',what:'Charges off first, then van der Waals with soft-core; same ladder in both legs.',cmd:'free-energy        = yes\ncouple-moltype     = LIG\ncouple-lambda0     = vdw-q\ncouple-lambda1     = none\ncouple-intramol    = no\ninit-lambda-state  = 0            ; set per window\ncoul-lambdas  = 0.0 0.25 0.5 0.75 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0\nvdw-lambdas   = 0.0 0.00 0.0 0.00 0.0 0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9 1.0\nsc-alpha = 0.5\nsc-power = 1\nsc-sigma = 0.3\nnstdhdl  = 10\ncalc-lambda-neighbors = -1        ; write all dH for MBAR'},
  {phase:'core',name:'FEP: run and analyse',tools:'gmx bar, alchemlyb/pymbar',in:'dhdl files',out:'ΔG + uncertainty',what:'BAR between neighbours or MBAR across all states; discard equilibration per window.',cmd:'gmx bar -f lambda_*/md.xvg -o bar.xvg -oi barint.xvg -b 2000\n# MBAR, with automatic equilibration detection and subsampling:\npython -m alchemlyb.workflows.abfe --help'},
  {phase:'qc',name:'FEP: overlap and cycle closure',tools:'MBAR overlap matrix, networks',in:'Results',out:'Error estimate',what:'Neighbouring states must overlap; closed cycles must sum to zero.',qc:'Cycle-closure deviation reported alongside the statistical error.'},
  {phase:'down',name:'Apply corrections and compare',tools:'standard-state and restraint corrections',in:'Raw ΔG',out:'Comparable ΔG',what:'Restraint release, standard state, symmetry numbers, net-charge corrections if the ligand is charged.'},
  {phase:'out',name:'Report',tools:'—',in:'Everything',out:'Report',what:'Method, estimator, window count and length, discard, overlap, uncertainty, convergence check, corrections applied, software versions.'}]},
 codeIntro:'The landscape with its validity check, a WHAM run with bootstrapping, and MBAR analysis of an alchemical calculation.',
 code:[
  {title:'Free-energy landscape, with the check that validates it',lang:'bash',code:'set -euo pipefail\n\n# PCA on C-alpha, after fitting (see the MD module for trjconv order)\necho -e "3\\n3" | gmx covar -s md.tpr -f md_fit.xtc -o eigenval.xvg -v eigenvec.trr -av average.pdb\necho -e "3\\n3" | gmx anaeig -s md.tpr -f md_fit.xtc -v eigenvec.trr -first 1 -last 2 -2d proj_1_2.xvg\n\n# the landscape\ngmx sham -f proj_1_2.xvg -ls gibbs.xpm -notime -tsham 310 -nlevels 40\npython -c "\nimport numpy as np\nrows=[l for l in open(\x27gibbs.xpm\x27) if l.startswith(\x27\\\"\x27)]\nprint(\x27xpm written; convert with gmx xpm2ps or parse as above\x27)\n"\n\n# THE CHECK: cosine content of each component\nfor pc in 1 2; do\n  echo -e "3\\n3" | gmx anaeig -s md.tpr -f md_fit.xtc -v eigenvec.trr \\\n    -first $pc -last $pc -proj pc${pc}.xvg >/dev/null 2>&1\n  printf "PC%s " $pc; gmx analyze -f pc${pc}.xvg -cc 2>/dev/null | grep -i cosine\ndone\n# cosine content near 1 means that component is indistinguishable from a random walk.\n# Any basins along it are an artefact of projection, not free-energy minima.\n\n# second check: does each half of the trajectory give the same landscape?\ngmx trjconv -f md_fit.xtc -s md.tpr -o half1.xtc -b 0     -e 50000 <<< 0\ngmx trjconv -f md_fit.xtc -s md.tpr -o half2.xtc -b 50000          <<< 0',note:'Report the cosine content. A landscape built on components with high cosine content is a picture of diffusion with contour lines on it.'},
  {title:'Umbrella sampling: windows, spacing and WHAM',lang:'bash',code:'# 1. slow steered-MD pull to generate starting configurations\ngmx grompp -f pull.mdp -c npt.gro -r npt.gro -t npt.cpt -p topol.top -n index.ndx -o pull.tpr\ngmx mdrun -deffnm pull -pf pullf.xvg -px pullx.xvg\n\n# 2. choose frames at ~0.1 nm spacing along the coordinate\npython - <<\x27PY\x27\nimport numpy as np\nd = np.loadtxt("pullx.xvg", comments=("#", "@"))\nt, x = d[:, 0], d[:, 1]\ntargets = np.arange(x.min(), x.max(), 0.10)\nwith open("frames.txt", "w") as fh:\n    for tg in targets:\n        fh.write(f"{t[np.abs(x - tg).argmin()]:.1f} {tg:.3f}\\n")\nprint(len(targets), "windows at 0.10 nm spacing")\nPY\n\nwhile read T C; do\n  gmx trjconv -s pull.tpr -f pull.xtc -o conf_${C}.gro -dump $T <<< 0\ndone < frames.txt\n\n# 3. sample each window (rate 0, restraint on)\nsed -e \x27s/^pull-coord1-rate.*/pull-coord1-rate = 0.0/\x27 pull.mdp > umbrella.mdp\nfor f in conf_*.gro; do\n  n=${f%.gro}; n=${n#conf_}\n  gmx grompp -f umbrella.mdp -c $f -r $f -p topol.top -n index.ndx -o umb_${n}.tpr -maxwarn 1\n  gmx mdrun -deffnm umb_${n} -pf pullf_${n}.xvg -px pullx_${n}.xvg\ndone\n\n# 4. WHAM with bootstrapped errors, discarding 5 ns per window\nls umb_*.tpr   > tpr.dat\nls pullf_*.xvg > pullf.dat\ngmx wham -it tpr.dat -if pullf.dat -o pmf.xvg -hist histo.xvg -unit kJ \\\n  -b 5000 -bsres bsResult.xvg -bsprof bsProfs.xvg -nBootstrap 200 -bs-method b-hist\n\n# 5. LOOK AT histo.xvg. Gaps between neighbouring histograms mean the PMF is\n#    undetermined there, and WHAM will still happily draw a curve through it.',note:'-bs-method b-hist resamples whole histograms, which respects correlation within a window. Resampling individual points pretends every frame is independent and gives error bars that are far too small.'},
  {title:'Check overlap and apply the standard-state correction',lang:'python',code:'import numpy as np, matplotlib\nmatplotlib.use("Agg"); import matplotlib.pyplot as plt\n\n# histogram overlap between neighbouring windows\nH = np.loadtxt("histo.xvg", comments=("#", "@"))\nx, h = H[:, 0], H[:, 1:]\nh = h / h.sum(0, keepdims=True)\nov = [np.minimum(h[:, i], h[:, i+1]).sum() for i in range(h.shape[1]-1)]\n\nfor i, o in enumerate(ov):\n    flag = "  <-- GAP" if o < 0.03 else ""\n    print(f"windows {i}-{i+1}: overlap {o:.3f}{flag}")\nprint(f"minimum overlap {min(ov):.3f} (aim for > 0.05, ideally ~0.1-0.3)")\n\n# standard-state correction for a distance restraint\nkB, T = 0.0083145, 310.0           # kJ/mol/K\nkT = kB * T\npmf = np.loadtxt("pmf.xvg", comments=("#", "@"))\nr, w = pmf[:, 0], pmf[:, 1]\nw = w - w[-20:].mean()             # zero the plateau, not the minimum\n\n# effective bound volume from the PMF well (spherical approximation)\nbound = r < 0.9                    # define the bound state explicitly\nV_bind = 4 * np.pi * np.trapz(r[bound]**2 * np.exp(-w[bound] / kT), r[bound])  # nm^3\nV0 = 1.661                         # nm^3 per molecule at 1 M standard state\ndG = -kT * np.log(V_bind / V0)\n\nprint(f"well depth (uncorrected)      {w[bound].min():.1f} kJ/mol")\nprint(f"standard-state binding free energy {dG:.1f} kJ/mol")\n# the two differ by several kJ/mol. Quoting the well depth as a binding free energy\n# is one of the most common errors in published PMF work.',note:'If orientational restraints were also applied, each needs its own analytic correction (the Boresch scheme) — otherwise the restraint free energy is left in the answer.'},
  {title:'Alchemical setup: the λ ladder that works',lang:'bash',code:'cat > fep_template.mdp <<\x27EOF\x27\n; ---- free energy ----\nfree-energy              = yes\ncouple-moltype           = LIG\ncouple-lambda0           = vdw-q      ; fully interacting at lambda = 0\ncouple-lambda1           = none       ; fully decoupled at lambda = 1\ncouple-intramol          = no         ; keep intramolecular terms on\ninit-lambda-state        = __STATE__\n\n; charges OFF FIRST, then van der Waals - never the other way round\ncoul-lambdas  = 0.0 0.2 0.4 0.6 0.8 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0 1.0\nvdw-lambdas   = 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9 0.95 1.0\nbonded-lambdas= 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.00 0.0\n\nsc-alpha                 = 0.5        ; soft-core removes the vdW singularity\nsc-power                 = 1\nsc-sigma                 = 0.3\nsc-coul                  = no\n\nnstdhdl                  = 10\ndhdl-print-energy        = potential\ncalc-lambda-neighbors    = -1         ; write dH to ALL states, so MBAR is possible\nseparate-dhdl-file       = yes\nEOF\n\nN=$(awk \x27/^vdw-lambdas/{print NF-2}\x27 fep_template.mdp)\nfor i in $(seq 0 $N); do\n  mkdir -p lambda_$i\n  sed "s/__STATE__/$i/" fep_template.mdp > lambda_$i/md.mdp\n  gmx grompp -f lambda_$i/md.mdp -c npt.gro -t npt.cpt -p topol.top -n index.ndx \\\n             -o lambda_$i/md.tpr -maxwarn 1\n  (cd lambda_$i && gmx mdrun -deffnm md)\ndone',note:'calc-lambda-neighbors = -1 costs disk space and buys MBAR, which is the better estimator. Setting it to 1 limits you to BAR between neighbours.'},
  {title:'MBAR analysis with equilibration detection',lang:'python',code:'from alchemlyb.parsing.gmx import extract_u_nk\nfrom alchemlyb.preprocessing import statistical_inefficiency, detect_equilibration\nfrom alchemlyb.estimators import MBAR, BAR\nimport pandas as pd, numpy as np, glob\n\nkT_kJ = 0.0083145 * 310.0\n\nu_nk = []\nfor f in sorted(glob.glob("lambda_*/md.xvg"), key=lambda s: int(s.split("_")[1].split("/")[0])):\n    d = extract_u_nk(f, T=310)\n    d = detect_equilibration(d)              # discard the transient per window\n    d = statistical_inefficiency(d, conservative=True)   # subsample to independent frames\n    u_nk.append(d)\nu_nk = pd.concat(u_nk)\n\nmbar = MBAR().fit(u_nk)\ndG   = mbar.delta_f_.iloc[0, -1] * kT_kJ\nerr  = mbar.d_delta_f_.iloc[0, -1] * kT_kJ\nprint(f"dG = {dG:7.2f} +/- {err:.2f} kJ/mol")\n\n# THE diagnostic: overlap between neighbouring lambda states\nO = mbar.overlap_matrix\nnn = np.array([O[i, i+1] for i in range(len(O)-1)])\nprint("nearest-neighbour overlap:", np.round(nn, 3))\nif nn.min() < 0.03:\n    bad = int(nn.argmin())\n    print(f"POOR OVERLAP between states {bad} and {bad+1} - add lambda windows there.")\n    print("More sampling in the existing windows will NOT fix this.")\n\n# BAR as a cross-check: the two should agree within their errors\nbar = BAR().fit(u_nk)\nprint(f"BAR  = {bar.delta_f_.iloc[0, -1] * kT_kJ:.2f} kJ/mol")',note:'detect_equilibration and statistical_inefficiency are not optional: without them the uncertainty is computed as though every 10 fs sample were independent.'},
  {title:'Convergence: forward, reverse and cycle closure',lang:'python',code:'import numpy as np, pandas as pd\n\n# 1. time-series convergence: dG from increasing fractions of the data\ndef running_dG(u_nk, fracs=(0.2, 0.4, 0.6, 0.8, 1.0)):\n    out = []\n    for f in fracs:\n        sub = u_nk.groupby("time").head(1)   # placeholder: slice per-window by time\n        n = int(len(u_nk) * f)\n        est = MBAR().fit(u_nk.iloc[:n])\n        out.append((f, est.delta_f_.iloc[0, -1] * kT_kJ))\n    return out\n\n# forward vs reverse: estimate from the first X% and from the last X%.\n# If they disagree by more than the error bars, it is not converged.\n\n# 2. cycle closure in a network of relative calculations\nedges = {("A", "B"): -4.1, ("B", "C"): 2.3, ("C", "A"): 1.1}   # kJ/mol\ncycle = sum(edges.values())\nprint(f"cycle closure error: {cycle:+.2f} kJ/mol")\n# a nonzero sum is an assumption-free lower bound on the error of those edges.\n# Run networks with redundant edges; the closure error is often larger than\n# the statistical uncertainty reported for any single edge.\n\n# 3. hysteresis for a PMF: pull out and pull back in\n# pmf_fwd and pmf_rev should superimpose within their bootstrap errors'}],
 sim:'umbrellaLab', simTitle:'Lab: umbrella windows, overlap and the PMF', simIntro:'Reduce the number of windows until the histograms stop overlapping and watch the reconstructed PMF break. Then put the windows back and move the furthest one inwards — the curve looks fine, and the well depth is wrong.',
 sims:{umbrellaLab}, anims:{feHero,felcaveat},
 pitfalls:[
  {t:'A FEL presented as the protein’s free-energy surface',d:'It is a histogram of one trajectory; unvisited states have undefined, not high, free energy.'},
  {t:'Not reporting cosine content',d:'Random diffusion produces convincing basins along principal components.'},
  {t:'Treating PCs as reaction coordinates',d:'They maximise variance, not slowness; use tICA or an MSM for slow motions.'},
  {t:'Umbrella windows without overlap',d:'WHAM still draws a curve; the relative free energies across the gap are undetermined.'},
  {t:'Stopping the PMF before it flattens',d:'The well depth, and therefore the binding free energy, is underestimated.'},
  {t:'No standard-state correction',d:'A PMF well depth is not a 1 M binding free energy.'},
  {t:'Bootstrapping individual samples',d:'Use whole-histogram bootstrapping; points within a window are correlated.'},
  {t:'Decoupling van der Waals before charges',d:'Atoms collapse onto each other; charges go off first.'},
  {t:'No soft-core potential',d:'Linear vdW scaling creates a singularity and the calculation diverges.'},
  {t:'Poor λ overlap',d:'Add windows; more sampling in the existing ones does not help.'},
  {t:'Single alchemical edges',d:'Run networks and report cycle-closure error.'},
  {t:'MM/PBSA absolute values',d:'Use it for ranking within a series, state the dielectric and solvation settings, and say whether entropy was included.'}],
 practice:{intro:'A free-energy number is easy to produce and hard to earn. The three methods here fail in different ways: landscapes fail by sampling, PMFs by overlap and coordinate choice, alchemical calculations by phase-space overlap and unmodelled changes on binding.',dos:['<b>Report the cosine content of every principal component used for a landscape</b>, and rebuild the landscape from each half of the trajectory.','<b>Check histogram overlap before running WHAM</b>, and add windows where it is thin rather than sampling longer in existing ones.','<b>Pull slowly when generating umbrella starting points</b>, and discard equilibration within each window.','<b>Bootstrap PMF errors with complete histograms</b> (<code>-bs-method b-hist</code>), not individual samples.','<b>Apply the standard-state correction</b> to any binding PMF, and the analytic restraint corrections if orientational restraints were used.','<b>Pull far enough that the PMF is flat</b> over a few tenths of a nanometre before calling it a plateau.','<b>Switch off charges before van der Waals</b> in alchemical calculations, and always use soft-core.','<b>Write dH to all λ states</b> (<code>calc-lambda-neighbors = -1</code>) so MBAR is possible, and inspect the overlap matrix.','<b>Run networks of relative calculations and report cycle-closure error</b>; it is an assumption-free error estimate.','<b>Check forward versus reverse and first half versus second half</b> for every free-energy estimate.'],donts:['<b>Don\'t present a FEL from an unconverged trajectory as the protein\'s free-energy surface.</b>','<b>Don\'t treat principal components as reaction coordinates</b>, or quote barrier heights along them.','<b>Don\'t run WHAM across a histogram gap</b> and report the resulting curve.','<b>Don\'t quote a PMF well depth as a binding free energy.</b>','<b>Don\'t decouple van der Waals while charges are still on.</b>','<b>Don\'t fix poor λ overlap by running longer.</b> Add windows.','<b>Don\'t report MM/PBSA absolute values</b> as binding free energies, and don\'t omit whether entropy was included.','<b>Don\'t change protonation implicitly between the two legs of a thermodynamic cycle.</b>','<b>Don\'t report a single alchemical edge</b> without a convergence check.','<b>Don\'t compare free energies computed with different force fields or water models.</b>'],recovery:[{s:'PMF has a step or discontinuity',c:'A histogram gap between adjacent windows.',f:'Plot the histograms; insert windows in the gap and re-run WHAM. No post-processing repairs it.'},{s:'Forward and reverse pulls give different PMFs',c:'Hysteresis — orthogonal degrees of freedom are not relaxing, so the coordinate is inadequate or the windows are too short.',f:'Lengthen the windows, improve the coordinate, or use a two-dimensional PMF including the slow orthogonal variable.'},{s:'MBAR overlap matrix has near-zero off-diagonal entries',c:'λ spacing too coarse, usually in the vdW decoupling region.',f:'Insert λ windows there; check that <code>sc-alpha</code> is set and the soft-core is active.'},{s:'Alchemical ΔG differs by tens of kJ/mol between runs',c:'A slow degree of freedom (buried water, side-chain flip, ligand pose) not equilibrating.',f:'Use λ-exchange or expanded ensemble, seed from multiple starting structures, and check for water occupancy changes in the site.'},{s:'Cycle closure error is large',c:'One or more edges is poorly converged, or a pose/protonation change is unmodelled.',f:'Identify the edge by adding redundant cycles; inspect the trajectories of the worst edge.'},{s:'Soft-core simulation crashes at intermediate λ',c:'Missing or inadequate soft-core parameters, or charges still on while vdW is being removed.',f:'Set <code>sc-alpha = 0.5</code>, <code>sc-power = 1</code>, <code>sc-sigma = 0.3</code>, and verify the λ schedule removes charges first.'},{s:'Landscape basins vanish when the trajectory is split in half',c:'The landscape was a sampling artefact.',f:'Report it as such, or move to an enhanced-sampling method that gives a converged surface.'}],rules:'<b>5.7 kJ/mol is a factor of ten in affinity.</b> Any free-energy result without an overlap diagnostic, a convergence check and an uncertainty is a number, not a measurement.'},
 quiz:[
  {q:'A free-energy landscape from gmx sham shows two deep basins. Before interpreting it you should check:',o:['The colour scale','The cosine content of the principal components and whether each half of the trajectory gives the same landscape','The box size','The thermostat'],a:1,why:'Random diffusion projected on its own PCs produces basins.'},
  {q:'What does a gap between neighbouring umbrella histograms mean?',o:['The sampling was too long','The relative free energy across the gap is undetermined, even though WHAM still outputs a curve','The force constant was too weak','The coordinate is wrong'],a:1,why:'WHAM joins windows through the region they share.'},
  {q:'A binding PMF reaches a well depth of −45 kJ/mol. The standard-state binding free energy is:',o:['−45 kJ/mol','Different: the restraint confines the ligand to a volume that is not the 1 M standard state, so a correction is required','Half of it','Not computable'],a:1,why:'The correction is usually several kJ/mol and sometimes more.'},
  {q:'In an alchemical calculation, why must charges be switched off before van der Waals?',o:['It converges faster','Removing vdW while charges remain lets opposite charges collapse onto each other','Soft-core requires it','GROMACS enforces it'],a:1,why:'The order is a physical requirement, not a convention.'},
  {q:'The MBAR overlap matrix shows almost no coupling between two neighbouring λ states. The fix is:',o:['Run those windows longer','Insert additional λ windows between them','Use BAR instead','Increase sc-alpha only'],a:1,why:'Poor overlap is a spacing problem; sampling does not bridge it.'},
  {q:'Cycle closure in a network of relative free-energy calculations provides:',o:['A faster estimate','An assumption-free error estimate, often larger than the reported statistical uncertainty','The absolute binding free energy','A convergence criterion for MD'],a:1,why:'The free energies around a closed cycle must sum to zero.'},
  {q:'MM/GBSA is most defensibly used for:',o:['Absolute binding free energies','Ranking within a congeneric series, with the dielectric and solvation settings reported','Replacing FEP','Kinetics'],a:1,why:'Absolute values are routinely off by tens of kJ/mol.'},
  {q:'Hysteresis between forward and reverse pulling in umbrella sampling indicates:',o:['A bug in WHAM','That orthogonal degrees of freedom are not relaxing — the coordinate or the sampling is inadequate','Too many windows','Incorrect temperature'],a:1,why:'It is the standard diagnostic for a poor reaction coordinate.'},
  {q:'How large is an error of 5.7 kJ/mol in affinity terms at body temperature?',o:['Negligible','About a factor of ten','About 1%','A factor of two'],a:1,why:'ΔG = −RT ln K, so free-energy methods need kJ/mol-level accuracy to be useful.'}],
 resources:[
  {t:'gmx wham documentation',u:'https://manual.gromacs.org/current/onlinehelp/gmx-wham.html',d:'WHAM options including bootstrapping methods'},
  {t:'GROMACS free energy how-to',u:'https://manual.gromacs.org/current/how-to/free-energy-calculations.html',d:'official alchemical setup guidance'},
  {t:'alchemlyb',u:'https://alchemlyb.readthedocs.io/',d:'MBAR/BAR analysis with equilibration detection and subsampling'},
  {t:'pymbar',u:'https://pymbar.readthedocs.io/',d:'the reference MBAR implementation'},
  {t:'PLUMED',u:'https://www.plumed.org/',d:'metadynamics, collective variables and free-energy methods'},
  {t:'gmx_MMPBSA',u:'https://valdes-tresanco-ms.github.io/gmx_MMPBSA/',d:'MM/PBSA and MM/GBSA for GROMACS trajectories'},
  {t:'Best practices for alchemical free energy calculations',u:'https://livecomsjournal.org/index.php/livecoms/article/view/v2i1e18378',d:'LiveCoMS community guide'},
  {t:'Lemkul umbrella sampling tutorial',u:'http://www.mdtutorials.com/gmx/umbrella/',d:'worked GROMACS PMF walkthrough'},
  {t:'OpenFE',u:'https://openfree.energy/',d:'automated relative free-energy networks with cycle closure'},
  {t:'PyEMMA / Deeptime',u:'https://deeptime-ml.github.io/',d:'tICA and Markov state models for slow coordinates'}]
});
})();
