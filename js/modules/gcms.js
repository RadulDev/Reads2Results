/* Module: GC-MS metabolomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: GC-EI-MS ---- */
function gcHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0; const rnd=R.rng(9);
  const draw=()=>{ const k=(t%10000)/10000; const temp=Math.round(70+k*250); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Volatile (derivatised) metabolites separate in a heated capillary, then shatter at 70 eV</text>`;
    g+=`<rect x="30" y="60" width="300" height="230" rx="16" fill="color-mix(in srgb,var(--T) ${Math.round(5+k*20)}%,var(--bg))" stroke="var(--line)"/><text x="180" y="82" text-anchor="middle" font-size="13" fill="var(--ink)" font-weight="700">GC oven ${temp} °C</text>`;
    g+=`<path d="M60,270 C120,270 240,260 300,250 S80,230 60,215 S240,195 300,185 S80,165 60,150 S240,130 300,120 S100,105 70,100" fill="none" stroke="var(--mute)" stroke-width="3"/>`;
    [0.15,0.4,0.65,0.85].forEach((d,i)=>{ const pos=Math.min(1,Math.max(0,(k-d*0.6)*1.6)); if(pos<=0||pos>=1) return; const y=270-pos*170, x=pos*2%1<0.5?60+((pos*2)%1)*480:300-((pos*2)%1-0.5)*480; g+=`<circle cx="${Math.max(60,Math.min(300,x))}" cy="${y}" r="6" fill="${['var(--C)','var(--A)','var(--G)','var(--T)'][i]}"/>`; });
    g+=`<path d="M330,175 H380" stroke="var(--mute)" stroke-width="3"/><rect x="380" y="140" width="90" height="70" rx="10" fill="var(--bg)" stroke="var(--G)" stroke-width="2"/><text x="425" y="170" text-anchor="middle" font-size="12" fill="var(--ink)" font-weight="700">EI source</text><text x="425" y="188" text-anchor="middle" font-size="11.5" fill="var(--mute)">70 eV electrons</text>`;
    for(let i=0;i<5;i++){ const a=rnd()*6.28, r=8+((t/40+i*20)%30); g+=`<circle cx="${425+Math.cos(a)*r}" cy="${175+Math.sin(a)*r}" r="2.5" fill="var(--G)"/>`; }
    g+=`<path d="M470,175 H520" stroke="var(--mute)" stroke-width="3"/><rect x="520" y="140" width="80" height="70" rx="10" fill="var(--bg)" stroke="var(--line)"/><text x="560" y="180" text-anchor="middle" font-size="12" fill="var(--ink)">quadrupole</text>`;
    g+=`<line x1="620" x2="780" y1="290" y2="290" stroke="var(--line)"/>`; [[73,1],[147,0.45],[103,0.3],[117,0.2],[204,0.55],[217,0.5],[319,0.15]].forEach(([mz,h],i)=>{ const x=620+(mz-50)/300*160; g+=`<rect x="${x}" y="${290-h*120*Math.min(1,k*3)}" width="4" height="${h*120*Math.min(1,k*3)}" fill="var(--C)"/>`; if(h>0.4) g+=`<text x="${x+2}" y="${284-h*120*Math.min(1,k*3)}" text-anchor="middle" font-size="11" fill="var(--ink)">${mz}</text>`; });
    g+=`<text x="620" y="312" font-size="12" fill="var(--mute)">reproducible EI spectrum (m/z 73 = TMS)</text><text x="380" y="248" font-size="12.5" fill="var(--mute)">EI spectra are near-identical across instruments,</text><text x="380" y="266" font-size="12.5" fill="var(--mute)">so large libraries (NIST, Golm) work well.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- derivatisation ---- */
function derivat(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label>Metabolite<select id="dm"><option value="glc">Glucose (C6H12O6): 1 carbonyl, 5 OH</option><option value="ala">Alanine (C3H7NO2): 1 COOH, 1 NH2</option><option value="lac">Lactic acid (C3H6O3): 1 COOH, 1 OH</option><option value="cit">Citric acid (C6H8O7): 3 COOH, 1 OH</option></select></label>
   <label><span>TMS groups added <output id="dno"></output></span><input type="range" id="dn" min="0" max="5" value="5"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dx" checked style="min-height:0;width:18px;height:18px"> Methoximation of carbonyls first</label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="d0">0</b><span>underivatised mass</span></div><div class="stat"><b id="d1">0</b><span>derivative mass</span></div></div>
   <p class="note">Polar metabolites are not volatile. Methoxyamine converts C=O to C=N–OCH3 (+29.0266 Da), preventing ring forms; MSTFA replaces active hydrogens (–OH, –COOH, –NH, –SH) with trimethylsilyl groups (+72.0395 Da each). Incomplete silylation gives several peaks per metabolite.</p></div>
   <div><div class="fig" style="min-height:200px"><svg id="dp"></svg></div></div></div>`);
  const M={glc:[180.06339,5,1],ala:[89.04768,2,0],lac:[90.03169,2,0],cit:[192.02700,4,0]};
  const paint=()=>{ const k=R.$('#dm',el).value, [m,maxT,co]=M[k]; const s=R.$('#dn',el); s.max=maxT; if(+s.value>maxT) s.value=maxT; const n=+s.value, mox=R.$('#dx',el).checked&&co;
    R.$('#dno',el).textContent=n+' of '+maxT; const dm=m+n*72.03953+(mox?29.02655:0); R.$('#d0',el).textContent=m.toFixed(4); R.$('#d1',el).textContent=dm.toFixed(4);
    const svg=R.$('#dp',el), W=svg.parentNode.clientWidth||480, H=200; let g=`<text x="10" y="16" font-size="12.5" fill="var(--mute)">Active hydrogens replaced by TMS</text>`;
    for(let i=0;i<maxT;i++){ const x=30+i*((W-60)/Math.max(1,maxT)); const done=i<n; g+=`<rect x="${x}" y="40" width="${(W-80)/Math.max(1,maxT)}" height="46" rx="10" fill="${done?'var(--A)':'var(--panel2)'}" opacity="${done?.85:1}"/><text x="${x+(W-80)/Math.max(1,maxT)/2}" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="${done?'#fff':'var(--ink)'}">${done?'O–TMS':'O–H'}</text>`; }
    if(co) g+=`<rect x="30" y="110" width="160" height="40" rx="10" fill="${mox?'var(--G)':'var(--panel2)'}"/><text x="110" y="135" text-anchor="middle" font-size="13" font-weight="700" fill="${mox?'#fff':'var(--ink)'}">${mox?'C=N–OCH3':'C=O (rings, anomers)'}</text>`;
    g+=`<text x="10" y="${H-14}" font-size="12.5" fill="var(--ink)">${n<maxT?`Partially derivatised: another peak (${(m+maxT*72.03953+(mox?29.02655:0)).toFixed(2)} Da form) will also appear.`:'Fully derivatised: one main peak (two for sugars: syn/anti oximes).'}</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$$('input,select',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#dp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: retention index + deconvolution ---- */
function gcLab(el){
  el.innerHTML=`<div class="filters" id="gt"><button class="on" data-t="ri">1 · Retention index</button><button data-t="dec">2 · Co-elution & deconvolution</button></div><div id="gb"></div>`;
  let tab='ri';
  const alk=[]; for(let c=10;c<=34;c+=2) alk.push({c,rt:4.2+(c-10)*1.05+0.012*(c-10)**2});
  const ri=()=>{ const box=R.$('#gb',el); box.innerHTML=`<div class="simgrid"><div class="knobs"><label><span>Unknown peak retention time <output></output></span><input type="range" id="ru" min="4.3" max="35" step="0.01" value="12.10"></label>
      <label><span>Column ageing shift (min) <output></output></span><input type="range" id="rs" min="-1" max="1" step="0.05" value="0"></label>
      <div class="stats" id="rst"></div>
      <p class="note">Retention times drift between runs, columns and labs; retention <b>indices</b> do not. Inject an alkane (or FAME) ladder and interpolate: RI = 100·[n + (t − tₙ)/(tₙ₊₁ − tₙ)] for temperature-programmed runs. Ageing shifts every peak including the alkanes, so the RI stays put.</p></div>
      <div><div class="fig" style="min-height:240px"><svg id="rp"></svg></div></div></div>`;
    const paint=()=>{ const tu=+R.$('#ru',box).value, sh=+R.$('#rs',box).value; R.$('#ru',box).parentNode.querySelector('output').textContent=(tu+sh).toFixed(2)+' min'; R.$('#rs',box).parentNode.querySelector('output').textContent=sh.toFixed(2);
      const L=alk.map(a=>({c:a.c,rt:a.rt+sh*(a.rt/20)})); const t=tu+sh*(tu/20); let i=L.findIndex((a,j)=>j<L.length-1&&t>=a.rt&&t<L[j+1].rt); let RI=null, lo, hi;
      if(i>=0){ lo=L[i]; hi=L[i+1]; const n=lo.c, N=hi.c; RI=100*(n+(N-n)*(t-lo.rt)/(hi.rt-lo.rt)); }
      R.$('#rst',box).innerHTML=`<div class="stat"><b>${RI?RI.toFixed(0):'—'}</b><span>retention index</span></div><div class="stat"><b>${lo?'C'+lo.c+'–C'+hi.c:'—'}</b><span>bracketing alkanes</span></div>`;
      const svg=R.$('#rp',box), W=svg.parentNode.clientWidth||520, H=240; const X=v=>20+(v-3)/34*(W-40);
      let g=`<line x1="20" x2="${W-20}" y1="${H-40}" y2="${H-40}" stroke="var(--line)"/>`;
      L.forEach(a=>g+=`<path d="M${X(a.rt-0.15)},${H-40} Q${X(a.rt)},${H-150} ${X(a.rt+0.15)},${H-40}" fill="var(--mute)" opacity=".5"/><text x="${X(a.rt)}" y="${H-158}" text-anchor="middle" font-size="11.5" fill="var(--mute)">C${a.c}</text>`);
      g+=`<path d="M${X(t-0.15)},${H-40} Q${X(t)},${H-210} ${X(t+0.15)},${H-40}" fill="var(--T)"/><text x="${X(t)}" y="${H-214}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--T)">${RI?'RI '+RI.toFixed(0):'?'}</text>`;
      [5,10,15,20,25,30,35].forEach(v=>g+=`<text x="${X(v)}" y="${H-20}" text-anchor="middle" font-size="12" fill="var(--mute)">${v} min</text>`);
      svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
    R.$$('input',box).forEach(i=>i.oninput=paint); paint(); };
  const dec=()=>{ const box=R.$('#gb',el); box.innerHTML=`<div class="simgrid"><div class="knobs"><label><span>Retention time difference <output></output></span><input type="range" id="dd" min="0" max="12" step="0.2" value="2.4"></label>
      <label><span>Peak width (FWHM, s) <output></output></span><input type="range" id="dw" min="1" max="8" step="0.2" value="3"></label>
      <label><span>Relative amount of B <output></output></span><input type="range" id="da" min="0.05" max="2" step="0.05" value="0.6"></label>
      <p class="note">Compound A has a unique ion at m/z 217, compound B at m/z 204; both share m/z 73 (TMS). Deconvolution (AMDIS, MS-DIAL, eRah, PARAFAC) separates co-eluting compounds by finding ions whose chromatographic profiles peak at different times.</p><div class="stats" id="dst"></div></div>
      <div><div class="fig" style="min-height:260px"><svg id="dpp"></svg></div><div class="verdict" id="dv"></div></div></div>`;
    const paint=()=>{ const d=+R.$('#dd',box).value, w=+R.$('#dw',box).value, amt=+R.$('#da',box).value; R.$('#dd',box).parentNode.querySelector('output').textContent=d.toFixed(1)+' s'; R.$('#dw',box).parentNode.querySelector('output').textContent=w.toFixed(1)+' s'; R.$('#da',box).parentNode.querySelector('output').textContent=amt.toFixed(2)+'×';
      const s=w/2.355, gss=(t,mu)=>Math.exp(-((t-mu)**2)/(2*s*s)); const tA=20, tB=20+d; const T=[]; for(let t=8;t<=36;t+=0.1) T.push(t);
      const A217=T.map(t=>gss(t,tA)*0.6), B204=T.map(t=>amt*gss(t,tB)*0.7), I73=T.map(t=>gss(t,tA)+amt*gss(t,tB)), tic=T.map((t,i)=>I73[i]*1.6+A217[i]+B204[i]);
      const svg=R.$('#dpp',box), W=svg.parentNode.clientWidth||520, H=260; const mx=Math.max(...tic); const X=t=>20+(t-8)/28*(W-40), Y=v=>H-30-v/mx*(H-60); const path=a=>a.map((v,i)=>(i?'L':'M')+X(T[i])+','+Y(v)).join(' ');
      let g=`<path d="${path(tic)}" fill="var(--mute)" opacity=".15" stroke="var(--mute)"/><path d="${path(A217)}" fill="none" stroke="var(--C)" stroke-width="2.5"/><path d="${path(B204)}" fill="none" stroke="var(--T)" stroke-width="2.5"/>`;
      g+=`<text x="${W-20}" y="30" text-anchor="end" font-size="12" fill="var(--mute)">TIC (grey)</text><text x="${W-20}" y="48" text-anchor="end" font-size="12" fill="var(--C)">m/z 217 (A only)</text><text x="${W-20}" y="66" text-anchor="end" font-size="12" fill="var(--T)">m/z 204 (B only)</text>`;
      svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
      const peaksTIC=(()=>{ let c=0; for(let i=1;i<tic.length-1;i++) if(tic[i]>tic[i-1]&&tic[i]>=tic[i+1]&&tic[i]>mx*0.05) c++; return c; })();
      R.$('#dst',box).innerHTML=`<div class="stat"><b>${(1.18*d/(2*w)).toFixed(2)}</b><span>chromatographic resolution Rs</span></div><div class="stat"><b>${peaksTIC}</b><span>maxima visible in the TIC</span></div>`;
      const sep=d/s; R.$('#dv',box).innerHTML=d<0.3?'<b>Perfect co-elution:</b> unique-ion profiles peak at the same time, so deconvolution cannot separate them by shape. Use a different column, a slower ramp, or GC×GC.':peaksTIC<2&&sep>0.6?'<b>One TIC peak, two compounds.</b> The unique ions peak at different times, so model-based deconvolution can still extract clean spectra for both — the routine situation in complex biological samples.':peaksTIC<2?'Heavy overlap: deconvolution becomes unstable and the minor compound may be missed or its spectrum contaminated.':'<b>Resolved.</b> Rs ≥ 1.5 is baseline separation; quantify each compound on its unique ion.'; };
    R.$$('input',box).forEach(i=>i.oninput=paint); paint(); };
  const paint=()=>tab==='ri'?ri():dec();
  R.$('#gt',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; tab=b.dataset.t; R.$$('#gt button',el).forEach(x=>x.classList.toggle('on',x===b)); paint();}; paint();
}

R.register({
 id:'gcms', title:'GC-MS metabolomics', short:'GC-MS metabolomics', track:'Proteomics & metabolomics', color:'var(--T)', level:'Intermediate', time:'≈ 3 hours', hero:'gcHero',
 tagline:'Gas chromatography–mass spectrometry of primary metabolites: derivatisation, electron-ionisation spectra, retention indices, deconvolution, library matching and quantification — the robust workhorse of central-carbon metabolism.',
 overview:`<p>GC-MS separates volatile compounds in a heated capillary column and ionises them by <b>electron ionisation (EI, 70 eV)</b>, which fragments molecules in a highly reproducible way. The same compound gives nearly the same spectrum on any instrument, so large libraries (NIST, Wiley, Golm Metabolome Database, FiehnLib) make annotation far more reliable than in LC-MS. Combined with <b>retention indices</b>, GC-MS routinely annotates sugars, amino acids, organic acids, fatty acids and sterols.</p>
 <p>Most primary metabolites are not volatile, so they are chemically <b>derivatised</b> first (methoximation + silylation). GC-MS is also the standard for <sup>13</sup>C isotope tracing of central carbon metabolism, plant and microbial metabolomics, and volatile compounds (headspace, SPME) such as fragrances and breath biomarkers.</p>`,
 objectives:['Explain why and how polar metabolites are derivatised (MeOx + MSTFA)','Describe GC separation, temperature programmes and EI fragmentation','Compute retention indices from an alkane ladder','Deconvolve co-eluting peaks and match spectra to libraries','Quantify with unique ions and internal standards','Recognise derivatisation artefacts and multiple peaks per metabolite'],
 concepts:[
  {title:'Derivatisation',anim:'derivat',caption:'Each derivatisation step adds a known mass; incomplete reactions produce extra peaks.',html:`<ol><li><b>Dry</b> the extract completely — water destroys silylation reagents.</li><li><b>Methoximation</b> (methoxyamine in pyridine, ~90 min at 30–37 °C) locks carbonyl groups, reducing sugar ring forms to two oxime peaks (syn/anti).</li><li><b>Silylation</b> with MSTFA (or BSTFA; MTBSTFA for TBDMS derivatives) replaces active hydrogens with TMS groups.</li><li>Add retention-index standards (alkanes or FAMEs) and internal standards (e.g. ribitol, isotope-labelled compounds).</li></ol>
  <p>Derivatives are moisture-sensitive and degrade over hours: automated just-in-time derivatisation keeps time-to-injection constant across samples.</p>`},
  {title:'Separation and EI spectra',html:`<ul><li><b>Column</b>: typically 30 m × 0.25 mm, 5% phenyl (DB-5MS type). Oven programme e.g. 70 °C → 320 °C at 5–10 °C/min. Compounds elute roughly by boiling point and polarity.</li>
  <li><b>EI at 70 eV</b> gives a molecular ion (often weak) and characteristic fragments. TMS derivatives show m/z 73 [Si(CH₃)₃]⁺ and 147; sugars m/z 217/204/319; amino acids lose COOTMS (M−117).</li>
  <li><b>Chemical ionisation</b> (CI) is softer and keeps the molecular ion, useful for unknowns.</li>
  <li><b>Analysers</b>: single quadrupole (robust, scan or SIM), TOF (fast spectra, good for deconvolution and GC×GC), high-resolution Orbitrap-GC.</li></ul>`},
  {title:'Retention indices',html:`<p>Absolute retention times shift as columns are trimmed and age. The <b>Kováts/van den Dool–Kratz retention index</b> interpolates each compound between bracketing n-alkanes (C10, C12 … C34) injected in the same sequence, giving values comparable across laboratories. Libraries store RI for each derivative; requiring both a spectral match and an RI within a window (e.g. ± 10–20 units) eliminates most false annotations. Try it in the lab.</p>`},
  {title:'Deconvolution, annotation and quantification',html:`<ul><li><b>Deconvolution</b> (AMDIS, MS-DIAL, eRah, MetaboliteDetector, PARADISe/PARAFAC2) extracts a clean spectrum for each compound from overlapping peaks using ion profile shapes.</li>
  <li><b>Library matching</b>: forward/reverse match factors (NIST MS Search; ≥ 800/1000 is a common threshold) plus RI. Report MSI levels as for LC-MS; a standard gives level 1.</li>
  <li><b>Quantification</b> on a unique, abundant, interference-free ion per compound, normalised to internal standard and sample amount; calibrate with standard curves for absolute concentrations.</li>
  <li><b>Isotope tracing</b>: <sup>13</sup>C mass-isotopologue distributions of fragments, corrected for natural abundance (IsoCor, AccuCor), feed metabolic flux analysis.</li></ul>`},
  {title:'Typical artefacts',html:`<ul><li>Several peaks per metabolite: sugar oxime isomers, partially silylated forms (e.g. 2TMS vs 3TMS amino acids).</li><li>Conversion products: glutamine and glutamate cyclise to pyroglutamate; arginine converts to ornithine.</li><li>Column bleed (siloxanes m/z 207, 281) and septum peaks; plasticisers (phthalates) from tubes.</li><li>Reagent artefacts and moisture-related loss: include reagent blanks and QC samples.</li></ul>`}
 ],
 workflow:{title:'GC-MS metabolite profiling',steps:[
  {phase:'wet',name:'Extract & dry',tools:'MeOH/CHCl3/H2O, speed-vac',in:'Cells / tissue / biofluid',out:'Dried polar extract',what:'Quench, extract, add internal standard (e.g. ribitol), dry completely.'},
  {phase:'wet',name:'Derivatise',tools:'methoxyamine, MSTFA',in:'Dried polar extract',out:'TMS derivatives',what:'Methoximation then silylation; add alkane RI standards; inject within a fixed time.',qc:'Reagent blanks; derivatisation-time consistency.'},
  {phase:'raw',name:'GC-EI-MS run',tools:'GC-Q / GC-TOF',in:'TMS derivatives',out:'Raw chromatograms',what:'Temperature-programmed separation, EI 70 eV, full scan m/z 50–600; QC and blanks interleaved.'},
  {phase:'pre',name:'Convert & deconvolve',tools:'AMDIS, MS-DIAL, eRah',in:'Raw chromatograms',out:'Deconvolved spectra',what:'Extract pure component spectra and peak areas.'},
  {phase:'pre',name:'Retention indices',tools:'alkane ladder',in:'Deconvolved spectra',out:'RI per component',what:'Interpolate each component between bracketing alkanes.'},
  {phase:'core',name:'Library matching',tools:'NIST, Golm (GMD), FiehnLib',in:'RI per component',out:'Annotations',what:'Spectral match factor + RI window; assign MSI levels.',qc:'Match ≥ 800 and |ΔRI| within library tolerance.'},
  {phase:'core',name:'Align & quantify',tools:'MS-DIAL, unique ions',in:'Annotations',out:'Peak table',what:'Align across samples; integrate unique quantifier ions; combine multiple derivative peaks of one metabolite.'},
  {phase:'qc',name:'Normalise & QC',tools:'internal standard, QC samples',in:'Peak table',out:'Clean matrix',what:'Normalise to IS and sample amount; filter by QC RSD; correct drift.'},
  {phase:'down',name:'Statistics & pathways',tools:'MetaboAnalyst, limma',in:'Clean matrix',out:'Results',what:'Group comparisons, multivariate analysis, pathway enrichment.'},
  {phase:'out',name:'Isotope tracing (optional)',tools:'IsoCor, INCA',in:'Clean matrix',out:'Fluxes',what:'Natural-abundance correction of isotopologues; flux estimation.'}]},
 codeIntro:'R with eRah for deconvolution and library matching against the Golm Metabolome Database; MS-DIAL offers the same in a GUI.',
 code:[
  {title:'Deconvolution and alignment with eRah',lang:'r',code:'library(erah)\ncreateInstrumentalTable(type = 1, path = "gcms_data/")      # one folder per class\ncreatePhenoTable(type = 1, path = "gcms_data/")\nex <- newExp(instrumental = "gcms_data/inst.csv", phenotype = "gcms_data/pheno.csv")\nex <- deconvolveComp(ex, setDecPar(min.peak.width = 1, avoid.processing.mz = c(73:75, 147:149)))\nex <- alignComp(ex, alParameters = setAlPar(min.spectra.cor = 0.90, max.time.dist = 3))\nex <- recMissComp(ex, min.samples = 6)\nex <- identifyComp(ex)                                   # Golm library bundled with erah\nid <- idList(ex); head(id)\nalignList(ex, by.area = TRUE)[1:5, 1:6]'},
  {title:'Retention index by hand (Python)',lang:'python',code:'alkanes = {10: 4.20, 12: 6.35, 14: 8.60, 16: 10.95, 18: 13.39, 20: 15.94}   # carbon: RT (min)\ndef retention_index(rt):\n    cs = sorted(alkanes)\n    for n, N in zip(cs, cs[1:]):\n        if alkanes[n] <= rt < alkanes[N]:\n            return 100 * (n + (N - n) * (rt - alkanes[n]) / (alkanes[N] - alkanes[n]))\nprint(round(retention_index(12.10)))',out:'1694'},
  {title:'Unique-ion quantification with internal standard',lang:'r',code:'# areas: rows = metabolites (quantifier ion), cols = samples; ribitol as IS\nis <- areas["Ribitol", ]\nnorm <- sweep(areas[rownames(areas) != "Ribitol", ], 2, is, "/")\nnorm <- sweep(norm, 2, meta$tissue_mg, "/")               # per mg tissue\nqc <- meta$type == "QC"\nrsd <- apply(norm[, qc], 1, function(x) sd(x) / mean(x))\nnorm <- norm[rsd < 0.25, ]\nlog_norm <- log2(norm)'}],
 sim:'gcLab', simTitle:'Lab: retention indices and co-elution', simIntro:'Tab 1: move an unknown peak along the chromatogram and compute its retention index from the alkane ladder; then age the column and see the RI stay stable. Tab 2: make two derivatised metabolites co-elute and see when deconvolution by unique ions still works.',
 sims:{gcLab}, anims:{gcHero,derivat},
 pitfalls:[
  {t:'Residual water',d:'Moisture destroys MSTFA and yields partial derivatives; dry thoroughly and keep reagents sealed.'},
  {t:'Variable derivatisation time',d:'Derivatives degrade; injecting the last samples hours later biases results. Automate just-in-time derivatisation.'},
  {t:'Counting one metabolite twice',d:'Oxime isomers and partial derivatives of one metabolite must be summed or one chosen consistently.'},
  {t:'Spectral match without RI',d:'Many TMS derivatives share fragments (73, 147); RI is needed to avoid misannotation.'},
  {t:'Artefactual conversions',d:'Glutamine/glutamate → pyroglutamate and arginine → ornithine distort biology; interpret those metabolites carefully.'},
  {t:'Column bleed and contaminants',d:'Siloxanes and phthalates appear in every run; use blanks to flag them.'}],
 practice:{intro:'GC-MS is the most reproducible metabolomics platform and the one where chemistry — derivatisation — is most firmly part of the measurement.',dos:['<b>Standardise derivatisation time and temperature</b>; methoximation and silylation yields are time-dependent.','<b>Run a retention-index standard series</b> (alkanes or FAMEs) in every batch and report RI, not raw retention time.','<b>Match against a library with RI</b> (NIST, GOLM, FiehnLib) and report both spectral match and RI deviation.','<b>Use deconvolution</b> (AMDIS, MS-DIAL) before library matching; co-eluting peaks otherwise corrupt the spectrum.','<b>Include internal standards</b> added before extraction and before derivatisation.','<b>Report derivative form</b> (TMS, TBDMS, number of groups) with the compound.','<b>Check for and report degradation of thermally labile compounds.</b>'],donts:['<b>Don\'t match on spectrum alone</b> — EI spectra of isomers and homologues are very similar.','<b>Don\'t compare retention times across columns or instruments.</b>','<b>Don\'t ignore multiple derivatives of one metabolite</b> (e.g. 1TMS and 2TMS forms) and count them as separate compounds.','<b>Don\'t let samples sit after derivatisation</b>; silyl derivatives hydrolyse.','<b>Don\'t inject without checking the liner and column</b> — active sites cause peak tailing and apparent loss of polar metabolites.'],recovery:[{s:'Peak tailing and loss of polar metabolites',c:'Active sites in the liner or column, or moisture in the derivatisation.',f:'Replace the liner, trim the column, ensure samples are fully dry before derivatisation.'},{s:'Retention times drift across a batch',c:'Column ageing or carrier-gas flow change.',f:'Use retention indices rather than retention times; they are robust to this.'},{s:'Several peaks match the same compound',c:'Multiple derivative forms or isomers.',f:'Sum the derivative forms deliberately and document the rule.'},{s:'Spectral match score is high but RI is far off',c:'A wrong identification from a similar spectrum.',f:'Reject it; RI is the orthogonal dimension that makes GC-MS identification reliable.'}],rules:'<b>Spectrum plus retention index, and a declared derivatisation protocol.</b> Any one of the three missing and the identification is provisional.'},
 quiz:[
  {q:'Why are amino acids and sugars derivatised before GC-MS?',o:['To increase their mass','To make them volatile and thermally stable by replacing active hydrogens','To ionise them','To remove isotopes'],a:1,why:'Silylation removes hydrogen-bonding groups so compounds evaporate without decomposing.'},
  {q:'Why are EI libraries so useful?',o:['EI keeps the molecular ion intact','70 eV EI fragmentation is highly reproducible across instruments','They contain LC retention times','They are free'],a:1,why:'Reproducible fragmentation makes spectra transferable.'},
  {q:'An unknown elutes at 12.10 min between C16 (10.95) and C18 (13.39). Its RI is about…',o:['1600','1694','1800','1210'],a:1,why:'100 × [16 + 2 × (12.10 − 10.95)/(13.39 − 10.95)] ≈ 1694.'},
  {q:'What does methoximation prevent?',o:['Silylation','Multiple ring/open-chain forms of sugars and keto acids','Ionisation','Column bleed'],a:1,why:'Locking the carbonyl reduces many tautomers to two oxime isomers.'},
  {q:'Two compounds co-elute but have different unique ions. What can separate them?',o:['Nothing','Spectral deconvolution using ion profile shapes','Higher oven temperature only','Negative mode'],a:1,why:'Unique ions peaking at slightly different times reveal two components.'},
  {q:'Which ion is typical of TMS derivatives?',o:['m/z 18','m/z 73','m/z 500','m/z 1'],a:1,why:'[Si(CH3)3]+ at m/z 73.'}],
 resources:[
  {t:'Golm Metabolome Database',u:'http://gmd.mpimp-golm.mpg.de/',d:'GC-MS spectra and retention indices'},
  {t:'eRah',u:'https://cran.r-project.org/package=erah',d:'GC-MS deconvolution in R'},
  {t:'MS-DIAL',u:'https://systemsomicslab.github.io/compms/msdial/main.html',d:'GC-MS and LC-MS processing'},
  {t:'AMDIS (NIST)',u:'https://chemdata.nist.gov/dokuwiki/doku.php?id=chemdata:amdis',d:'deconvolution and identification'},
  {t:'MetaboAnalyst',u:'https://www.metaboanalyst.ca/',d:'statistics and pathways'},
  {t:'Galaxy metabolomics training',u:'https://training.galaxyproject.org/training-material/topics/metabolomics/',d:'GC-MS workflows'}]
});
})();
