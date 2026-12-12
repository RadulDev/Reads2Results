/* Module: Lipidomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: levels of structural detail ---- */
function lipHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['PC 34:1 — species level, from accurate mass alone','PC 16:0_18:1 — the two acyl chains, from MS/MS','PC 16:0/18:1 — which chain is at sn-1, from specific fragments','PC 16:0/18:1(9Z) — double-bond position and geometry'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    /* glycerophospholipid cartoon */
    g+=`<rect x="110" y="150" width="20" height="90" rx="5" fill="var(--mute)" opacity=".45"/><text x="120" y="262" text-anchor="middle" font-size="11" fill="var(--mute)">glycerol</text>`;
    g+=`<circle cx="120" cy="120" r="19" fill="var(--A)"/><text x="120" y="125" text-anchor="middle" font-size="11" fill="#fff">PC</text>`;
    const chain=(y,len,db,lab,col)=>{ let d=`M140,${y} `; for(let i=0;i<len;i++) d+=`L${140+(i+1)*13},${y+(i%2?6:-6)} `;
      let out=`<path d="${d}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      if(db) out+=`<circle cx="${140+9*13}" cy="${y+(9%2?6:-6)}" r="6.5" fill="none" stroke="var(--T)" stroke-width="3"/>`;
      if(ph>=1) out+=`<text x="${150+len*13}" y="${y+4}" font-size="12.5" fill="${col}">${lab}</text>`;
      return out; };
    const sn1=ph>=2?'16:0 at sn-1':'16:0';
    const sn2=ph>=2?'18:1 at sn-2':'18:1';
    g+=chain(170,16,0,sn1,'var(--C)');
    g+=chain(220,18,1,ph>=3?'18:1(9Z)':sn2,'var(--G)');
    if(ph===0) g+=`<text x="150" y="196" font-size="12.5" fill="var(--mute)">accurate mass gives total carbons and total double bonds only</text>`;
    if(ph===3) g+=`<text x="140" y="300" font-size="12.5" fill="var(--T)">double-bond position needs OzID, Paternò–Büchi derivatisation, EAD or ion mobility</text>`;
    g+=`<text x="110" y="336" font-size="12.5" fill="var(--mute)">each level is a different experiment — report the one you actually achieved</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- classes ---- */
function lipclasses(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Glycerophospholipids','PC, PE, PS, PI, PG, PA and their lyso forms. The membrane bilayer. Head group defines class and ionisation polarity; PC and SM ionise strongly in positive mode and can suppress everything else.','var(--C)'],
   ['Sphingolipids','Ceramides, sphingomyelin, glycosphingolipids, sphingosine-1-phosphate. Signalling and membrane microdomains; ceramide species differ by both sphingoid base and N-acyl chain.','var(--T)'],
   ['Glycerolipids','Mono-, di- and triacylglycerols. Storage in lipid droplets; TGs dominate plasma and adipose profiles and have enormous isomeric complexity.','var(--A)'],
   ['Sterols','Cholesterol, esters, oxysterols, bile acids, steroid hormones. Often need derivatisation or targeted assays; ionise poorly without it.','var(--G)'],
   ['Fatty acyls & oxylipins','Free fatty acids, acyl-carnitines, eicosanoids (prostaglandins, leukotrienes), endocannabinoids. Low abundance, potent, chemically unstable — targeted methods and careful sample handling.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0].replace('&','')}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const chain=(x,y,len,col)=>{ let d=`M${x},${y} `; for(let i=0;i<len;i++) d+=`L${x+(i+1)*10},${y+(i%2?5:-5)} `; return `<path d="${d}" stroke="${col}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`; };
    if(cur===0){ g+=`<circle cx="220" cy="110" r="22" fill="${c}"/><rect x="246" y="100" width="16" height="80" rx="4" fill="var(--mute)" opacity=".4"/>`+chain(266,130,14,c)+chain(266,170,16,c);
      g+=`<text x="420" y="230" font-size="12.5" fill="var(--mute)">head group + glycerol + two acyl chains</text>`; }
    if(cur===1){ g+=`<circle cx="220" cy="110" r="20" fill="${c}"/>`+chain(244,120,16,c)+`<path d="M244,160 L300,160" stroke="${c}" stroke-width="4"/>`+chain(300,160,14,c);
      g+=`<text x="244" y="226" font-size="12.5" fill="var(--mute)">sphingoid base + N-acyl chain — both vary independently</text>`; }
    if(cur===2){ g+=`<rect x="200" y="96" width="16" height="110" rx="4" fill="var(--mute)" opacity=".4"/>`+chain(220,112,16,c)+chain(220,152,18,c)+chain(220,192,14,c);
      g+=`<text x="220" y="246" font-size="12.5" fill="var(--mute)">three chains → combinatorial isomers; TG 52:2 has dozens of possibilities</text>`; }
    if(cur===3){ g+=`<g transform="translate(260,110)"><polygon points="0,0 36,0 54,30 36,60 0,60 -18,30" fill="none" stroke="${c}" stroke-width="4"/><polygon points="36,0 72,0 90,30 54,30" fill="none" stroke="${c}" stroke-width="4"/><polygon points="72,0 108,6 110,40 90,30" fill="none" stroke="${c}" stroke-width="4"/><polygon points="108,6 140,-10 150,18 110,40" fill="none" stroke="${c}" stroke-width="4"/></g>`;
      g+=`<text x="240" y="240" font-size="12.5" fill="var(--mute)">fused ring system; poor ionisation without derivatisation</text>`; }
    if(cur===4){ g+=chain(200,140,20,c); g+=`<circle cx="${200+9*10}" cy="${140-5}" r="7" fill="none" stroke="var(--T)" stroke-width="3"/><circle cx="${200+13*10}" cy="${140+5}" r="7" fill="none" stroke="var(--T)" stroke-width="3"/><circle cx="${200+16*10}" cy="${140-5}" r="7" fill="none" stroke="var(--T)" stroke-width="3"/>`;
      g+=`<text x="200" y="210" font-size="12.5" fill="var(--mute)">polyunsaturated and oxidised species: picomolar, unstable, and the hardest to measure well</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: isotopic overlap between double-bond species ---- */
function isoLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>m/z of the species <output></output></span><input type="range" id="im" min="300" max="1000" step="10" value="760"></label>
   <label><span>Resolving power at m/z 200 (FWHM) <output></output></span><input type="range" id="ir" min="5" max="240" step="5" value="30"></label>
   <label><span>Carbons in the molecule <output></output></span><input type="range" id="ic" min="20" max="60" value="42"></label>
   <label><span>Abundance of the ${'X:1'} species, relative to ${'X:0'} <output></output></span><input type="range" id="ia" min="1" max="100" value="40"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="ix" style="min-height:0;width:18px;height:18px"> Apply type-II isotope correction</label>
   <p class="note">The M+2 isotope of a species with one more double bond lands 8.94 mDa below the monoisotopic peak of the more saturated species. Orbitrap resolving power scales as 1/√(m/z), which is why the number you set at m/z 200 is not the number you get at m/z 760.</p></div>
   <div><div class="fig" style="min-height:270px"><svg id="ipl"></svg></div><div class="stats" id="ist"></div><div class="verdict" id="ivv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.id==='ir'?i.value+'k':i.id==='ia'?i.value+'%':i.value; i.addEventListener('input',f); f();});
  const DH=2*1.0078250319, DC=2*1.0033548, DELTA=DH-DC;  /* 0.0089405 Da */
  const paint=()=>{ const mz=+R.$('#im',el).value, R200=+R.$('#ir',el).value*1000, nC=+R.$('#ic',el).value, relRaw=+R.$('#ia',el).value/100, corr=R.$('#ix',el).checked;
    const Rm=R200*Math.sqrt(200/mz);                      // Orbitrap scaling
    const fwhm=mz/Rm;
    const resolved=fwhm<DELTA;                            // peaks apart by DELTA
    /* M+2 fraction of the unsaturated species from 13C2 (dominant term) */
    const p=0.01109; const m2frac=nC*(nC-1)/2*p*p*Math.pow(1-p,nC-2)/Math.pow(1-p,nC);
    /* intensities: saturated species = 1 (monoisotopic); unsaturated species abundance relRaw */
    const sat=1, unsatM2=relRaw*m2frac;
    const measured=resolved?sat:sat+unsatM2;
    const corrected=corr?sat:measured;
    const errPct=(measured-sat)/sat*100, errAfter=(corrected-sat)/sat*100;
    const svg=R.$('#ipl',el), W=svg.parentNode.clientWidth||520, H=270;
    const span=0.045, cx=W/2;                              // Da window
    const X=d=>cx+d/span*(W-120);
    const peak=(d,h,c,lab)=>{ let out=''; const sd=fwhm/2.355||1e-6;
      let dd=''; for(let x=-span/2;x<=span/2;x+=span/420){ const y=200-h*150*Math.exp(-0.5*Math.pow((x-d)/sd,2)); dd+=(dd?'L':'M')+X(x).toFixed(1)+','+y.toFixed(1); }
      out+=`<path d="${dd}" stroke="${c}" stroke-width="2" fill="none" opacity=".85"/>`;
      if(lab) out+=`<text x="${X(d)}" y="${192-h*150}" text-anchor="middle" font-size="11" fill="${c}">${lab}</text>`;
      return out; };
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">simulated peak shape at ${(mz).toFixed(0)} m/z — the two species are ${DELTA.toFixed(5)} Da apart</text>`;
    g+=peak(-DELTA/2,unsatM2/Math.max(sat,unsatM2),'var(--T)','M+2 of X:1');
    g+=peak(DELTA/2,sat/Math.max(sat,unsatM2),'var(--C)','X:0 monoisotopic');
    /* observed sum */
    { const sd=fwhm/2.355||1e-6; let dd='';
      for(let x=-span/2;x<=span/2;x+=span/420){ const v=sat*Math.exp(-0.5*Math.pow((x-DELTA/2)/sd,2))+unsatM2*Math.exp(-0.5*Math.pow((x+DELTA/2)/sd,2));
        const y=200-v/Math.max(sat,unsatM2)*150; dd+=(dd?'L':'M')+X(x).toFixed(1)+','+y.toFixed(1); }
      g+=`<path d="${dd}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 4" fill="none"/>`; }
    g+=`<line x1="40" y1="200" x2="${W-24}" y2="200" stroke="var(--line)"/>`;
    g+=`<text x="40" y="226" font-size="11.5" fill="var(--mute)">peak width (FWHM) at this m/z: ${(fwhm*1000).toFixed(1)} mDa · separation needed: ${(DELTA*1000).toFixed(1)} mDa</text>`;
    g+=`<text x="40" y="248" font-size="11.5" fill="var(--ink)">dashed = what the detector records</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ist',el).innerHTML=`<div class="stat"><b>${Math.round(Rm/1000)}k</b><span>resolving power at this m/z</span></div><div class="stat"><b>${resolved?'yes':'no'}</b><span>peaks resolved</span></div><div class="stat"><b>${(m2frac*100).toFixed(1)}%</b><span>M+2 isotope of the X:1 species</span></div><div class="stat"><b>${errAfter.toFixed(1)}%</b><span>error in the X:0 measurement</span></div>`;
    let v='';
    if(!resolved&&!corr) v+=`<b>The X:0 species is overestimated by ${errPct.toFixed(1)}%.</b> At ${Math.round(Rm/1000)}k resolving power the peaks merge, so the M+2 isotope of the more unsaturated species is counted as saturated species. This is <i>type-II isotope overlap</i>, and it is specific to lipidomics because species differing by one double bond are everywhere in every class. `;
    else if(!resolved&&corr) v+=`<b>Correction rescues the measurement</b> even though the peaks are not physically resolved: the M+2 contribution is calculable from the elemental formula, so it can be subtracted. Lipid software (LipidXplorer, LipidSearch, MS-DIAL, Lipid Data Analyzer) does this — but only if you give it the right formula and tell it the data are not resolved. `;
    else v+=`<b>Resolved.</b> At ${Math.round(Rm/1000)}k the two peaks separate, so each can be integrated directly. `;
    if(Rm<50000&&mz>700) v+='Note how resolving power falls with m/z on an Orbitrap: a setting that looks ample at m/z 200 can be inadequate in the phospholipid region. ';
    if(relRaw>0.6) v+='When the unsaturated species is abundant, the overlap error grows proportionally — this is why it bites hardest in samples rich in polyunsaturated lipids. ';
    v+='<b>Type-I overlap</b> — the natural isotopes of the species itself inflating its own M+1 and M+2 — must be corrected as well, and both corrections are needed before any ratio is reported.';
    R.$('#ivv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,90);};
  R.$$('input',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  const ro=new ResizeObserver(paint); ro.observe(R.$('#ipl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'lipidomics', title:'Lipidomics', short:'Lipidomics', track:'Metabolomics & small molecules', color:'var(--G)', level:'Advanced', time:'≈ 3 hours', hero:'lipHero',
 tagline:'Lipids at scale: classes and shorthand nomenclature, shotgun versus LC-MS versus DIA, isotope overlap and in-source artefacts, class-specific internal standards, double-bond localisation, and reporting identification confidence honestly.',
 overview:`<p>Lipids are structurally diverse in a way that breaks naive small-molecule workflows: tens of thousands of species built combinatorially from head groups and acyl chains, spanning six orders of magnitude in abundance, with isomers that share a formula and differ in biology. The analytical questions are therefore unusual — not "what is this peak" so much as "how much structural detail have I actually established, and did isotopes from a neighbouring species leak into my measurement".</p>
 <p>This module covers the lipidomics-specific parts: nomenclature and identification levels, the acquisition choices, the two isotope-overlap problems, quantification with class-matched standards, and the methods that localise double bonds. The general LC-MS and GC-MS material lives in the metabolomics modules.</p>`,
 objectives:['Use LIPID MAPS classification and shorthand nomenclature correctly','Choose between shotgun, LC-MS and DIA acquisition','Correct type-I and type-II isotope overlap','Quantify with class-specific internal standards and know the limits','Recognise in-source fragmentation and adduct artefacts','Report identification at the level actually achieved'],
 concepts:[
  {title:'Classes and nomenclature',anim:'lipclasses',caption:'Five of the eight LIPID MAPS categories. Each behaves differently in extraction, ionisation and fragmentation.',html:`<p><b>LIPID MAPS</b> defines eight categories (fatty acyls, glycerolipids, glycerophospholipids, sphingolipids, sterol lipids, prenol lipids, saccharolipids, polyketides) with a hierarchical classification and LM identifiers.</p>
  <p><b>Shorthand notation</b> (the Liebisch nomenclature) encodes exactly how much you know, and using it loosely is the commonest reporting error:</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Written as</th><th>Means</th><th>Evidence needed</th></tr></thead><tbody>
  <tr><td><code>PC 34:1</code></td><td>Species level: 34 carbons, 1 double bond in total</td><td>Accurate mass (+ class from head-group fragment)</td></tr>
  <tr><td><code>PC 16:0_18:1</code></td><td>Both acyl chains known, positions not assigned (underscore)</td><td>MS/MS acyl fragments</td></tr>
  <tr><td><code>PC 16:0/18:1</code></td><td>sn-positions assigned (slash)</td><td>Position-specific fragments or chromatography</td></tr>
  <tr><td><code>PC 16:0/18:1(9Z)</code></td><td>Double-bond position and geometry</td><td>OzID, Paternò–Büchi, EAD, or standards</td></tr></tbody></table></div>
  <p>Writing a slash when you only have an underscore claims information you do not have. Tools such as <b>Goslin</b> parse and normalise these names across software outputs — worth using, because every vendor writes them differently.</p>`},
  {title:'Acquisition strategies',html:`<ul><li><b>Shotgun lipidomics</b>: direct infusion, no chromatography, often with specific precursor/neutral-loss scans per class. Fast, every species sees the same ion suppression environment (which helps quantification), but isomers are unresolved and dynamic range is limited.</li>
  <li><b>LC-MS</b>: reversed phase separates by chain length and saturation (useful, because retention time becomes an identification criterion); HILIC separates by class, which concentrates each class into one region and simplifies internal standardisation.</li>
  <li><b>DIA</b> (MS<sup>E</sup>, SWATH, and lipid-specific implementations) gives fragment data for everything and supports retrospective reanalysis; MS-DIAL and similar handle lipid DIA well.</li>
  <li><b>Ion mobility</b> adds collision cross-section as an orthogonal identification axis and separates some isomers that chromatography cannot.</li>
  <li><b>Targeted assays</b> (MRM) remain the method of choice for low-abundance signalling lipids — oxylipins, endocannabinoids, sphingosine-1-phosphate.</li>
  <li><b>Polarity</b>: positive mode favours PC, SM, TG, DG; negative favours PE, PI, PS, PG, PA and free fatty acids. Most studies need both.</li></ul>`},
  {title:'Two isotope problems',html:`<p>Lipidomics has an isotope issue that general metabolomics mostly escapes, because species differing by one double bond are ubiquitous within every class.</p>
  <ul><li><b>Type I</b>: the natural isotopes of a species inflate its own M+1 and M+2 peaks. Standard, and corrected from the elemental formula.</li>
  <li><b>Type II</b>: the M+2 isotope of a species with one <i>more</i> double bond falls almost on top of the monoisotopic peak of the more saturated species — 8.94 mDa away, because losing two hydrogens (2.01565) and adding two ¹³C (2.00671) differ by that much. Unless resolved or corrected, the saturated species is overestimated. The lab quantifies exactly how much.</li>
  <li><b>Resolving power falls with m/z</b> on Orbitrap instruments (roughly as 1/√(m/z)), so a setting that resolves this at m/z 200 may not at m/z 760 where phospholipids sit.</li>
  <li>Both corrections must be applied before ratios are reported. All serious lipid software does it; make sure it is switched on and given the right formula.</li></ul>`},
  {title:'Quantification',html:`<ul><li><b>Class-specific internal standards</b> are essential: ionisation efficiency differs enormously between classes, so one standard cannot normalise the whole lipidome. Commercial mixes (SPLASH LIPIDOMIX and similar) or non-endogenous odd-chain / deuterated species per class.</li>
  <li><b>Within a class</b>, response still varies with chain length and unsaturation. One standard per class gives semi-quantitative numbers; report them as such unless you have built response curves.</li>
  <li><b>Ion suppression</b> is severe — PC and SM can suppress everything co-eluting. Shotgun approaches at least apply the same suppression to everything; LC-based approaches need standards that co-elute with their analytes.</li>
  <li><b>In-source fragmentation</b> creates ghosts: TG loses a fatty acyl to look like a DG, PC can lose its head group, and plasmalogens fragment readily. A "DG" with the retention time of a TG is an artefact.</li>
  <li><b>Adducts</b>: [M+H]⁺, [M+Na]⁺, [M+NH₄]⁺, [M+HCOO]⁻, [M+CH₃COO]⁻ — adduct choice changes fragmentation and must be consistent between samples and standards. Sodium adducts in particular behave differently and vary with glassware and buffers.</li>
  <li><b>Extraction</b> (Folch, Bligh-Dyer, MTBE, BUME) has class-dependent recovery; the method is part of the result.</li></ul>`},
  {title:'Identification confidence',html:`<p>Report what you established, not what the software printed:</p>
  <ul><li><b>Accurate mass + class fragment</b> → species level (<code>PC 34:1</code>).</li>
  <li><b>+ acyl chain fragments</b> → molecular species with underscore (<code>PC 16:0_18:1</code>).</li>
  <li><b>+ sn-position evidence</b> → slash notation. Relative fragment intensities can suggest sn-position but are not definitive on all instruments.</li>
  <li><b>+ double-bond localisation</b> → OzID (ozone-induced dissociation), Paternò–Büchi photochemical derivatisation, electron-activated dissociation (EAD/EIEIO), or authentic standards.</li>
  <li><b>Retention time or CCS matching an authentic standard</b> raises confidence a level in every case.</li>
  <li>Follow the lipidomics reporting checklists and the Lipidomics Standards Initiative recommendations; deposit raw data in MetaboLights or Metabolomics Workbench.</li></ul>
  <div class="key">Double-bond position is biologically decisive — n-3 versus n-6 polyunsaturated fatty acids have opposite signalling consequences and identical formulas. Most published lipidomics never establishes it. Say so.</div>`},
  {title:'Analysis and biology',html:`<ul><li><b>Data processing</b>: MS-DIAL, LipidSearch, Lipostar, LipidXplorer, Lipid Data Analyzer, MZmine with lipid modules; Goslin for name normalisation; lipidr and LipidSuite for downstream statistics.</li>
  <li><b>Summarise at several levels</b>: individual species, class totals, and chain-level properties (average chain length, unsaturation index, ether-lipid fraction). Class totals are often more reproducible and more interpretable than individual species.</li>
  <li><b>Normalisation</b>: to internal standards first, then to cell number, protein or tissue mass; total-lipid normalisation hides real changes in total lipid.</li>
  <li><b>Biology</b>: membrane composition and biophysics, lipid droplets and storage, lipid signalling (sphingosine-1-phosphate, eicosanoids, endocannabinoids), ferroptosis (peroxidised polyunsaturated phospholipids), cardiovascular and metabolic disease, neurodegeneration (very-long-chain and ether lipids), and lipid-based diagnostics such as ceramide risk scores.</li>
  <li><b>Integration</b>: lipid changes often reflect enzyme-level regulation (desaturases, elongases) that transcriptomics can corroborate — see the multi-omics module.</li></ul>`}
 ],
 workflow:{title:'Lipidomics workflow',steps:[
  {phase:'wet',name:'Collect and quench',tools:'cold solvents, antioxidants',in:'Sample',out:'Quenched sample',what:'Lipids oxidise; add BHT where oxidised species matter, avoid plastics that leach, and standardise handling.',qc:'Record time to freezing; oxidation markers.'},
  {phase:'wet',name:'Extract with internal standards',tools:'MTBE/Folch/BUME + SPLASH-type mix',in:'Quenched sample',out:'Lipid extract',what:'Add class-specific standards before extraction so they track recovery.',qc:'Standard recovery consistent across samples.'},
  {phase:'raw',name:'Acquire',tools:'LC-MS/MS or shotgun, both polarities, DIA',in:'Extract',out:'Raw files',what:'Randomise injection order; interleave pooled QC samples.',qc:'QC injections every 8–10 samples.'},
  {phase:'pre',name:'Process and annotate',tools:'MS-DIAL, LipidSearch, MZmine',in:'Raw files',out:'Feature table with lipid names',what:'Peak picking, alignment, MS/MS matching against lipid libraries.',cmd:'# MS-DIAL console (Linux/macOS)\nMsdialConsoleApp lcmsdda -i ./raw -o ./out -m param_lipid.txt -p'},
  {phase:'qc',name:'Correct isotope overlap',tools:'software isotope correction',in:'Feature table',out:'Corrected table',what:'Type I and type II; confirm the setting matches your resolving power.',qc:'Check a saturated/unsaturated pair by hand once per project.'},
  {phase:'qc',name:'Remove artefacts',tools:'RT consistency, blank subtraction',in:'Corrected table',out:'Clean table',what:'In-source fragments, adduct duplicates, contaminants and blank features.',qc:'A "DG" eluting with TGs is in-source fragmentation.'},
  {phase:'core',name:'Normalise and quantify',tools:'class standards, lipidr',in:'Clean table',out:'Quantified lipids',what:'Normalise per class to its standard, then to protein/cell number.',cmd:'Rscript -e \'library(lipidr); d <- as_lipidomics_experiment(read.csv("lipids.csv")); d <- normalize_istd(d, measure="Area", exclude="blank"); d <- summarize_transitions(d, method="max"); plot_samples(d, type="tic")\''},
  {phase:'qc',name:'QC the batch',tools:'pooled QC CVs, PCA, drift plots',in:'Quantified lipids',out:'QC verdict',what:'Drop features with high QC CV; correct drift if present.',qc:'Report median QC CV per class.'},
  {phase:'down',name:'Analyse',tools:'lipidr, limma, class summaries',in:'Quantified lipids',out:'Results',what:'Species-level tests plus class and chain-property summaries; lipid set enrichment.'},
  {phase:'down',name:'Localise double bonds if it matters',tools:'OzID, Paternò–Büchi, EAD',in:'Key species',out:'Structural detail',what:'Only for the species the conclusion depends on.'},
  {phase:'out',name:'Report and deposit',tools:'LSI checklists, MetaboLights',in:'Results',out:'Report',what:'Shorthand notation at the achieved level, standards used, corrections applied, raw data deposited.'}]},
 codeIntro:'The isotope arithmetic worked explicitly, artefact detection, and class-aware normalisation.',
 code:[
  {title:'Type-II overlap: how big is it?',lang:'python',code:'from math import comb\n\nH, C13_C12 = 1.0078250319, 1.0033548\nDELTA = 2*H - 2*C13_C12                      # 0.0089405 Da\nP13 = 0.01109\n\ndef m2_fraction(n_carbon):\n    """fraction of a molecule\x27s signal appearing at M+2 from two 13C"""\n    return comb(n_carbon, 2) * P13**2 * (1-P13)**(n_carbon-2) / (1-P13)**n_carbon\n\ndef required_resolution(mz):\n    return mz / DELTA\n\nfor mz, nC, rel in [(760.5, 42, 0.4), (806.5, 46, 0.8), (500.3, 28, 0.2)]:\n    m2 = m2_fraction(nC)\n    print(f"m/z {mz}: need R = {required_resolution(mz):,.0f}; "\n          f"X:1 at {rel:.0%} contributes {rel*m2:.2%} to the X:0 peak "\n          f"-> {rel*m2*100:.1f}% overestimate if uncorrected")\n\n# Orbitrap resolving power falls as 1/sqrt(m/z)\nfor setting in (30_000, 60_000, 120_000, 240_000):\n    r760 = setting * (200/760.5)**0.5\n    print(f"{setting:>7,} at m/z 200 -> {r760:>7,.0f} at m/z 760 "\n          f"({\x27resolves\x27 if 760.5/r760 < DELTA else \x27does NOT resolve\x27})")',note:'Run this once for your own instrument settings and lipid class; the answer decides whether correction is optional or mandatory.'},
  {title:'Flag in-source fragments and adduct duplicates',lang:'python',code:'import pandas as pd, numpy as np\n\nft = pd.read_csv("features_annotated.csv")    # mz, rt, intensity, lipid, adduct\n\n# 1. a DG co-eluting with a TG of matching composition is almost always in-source loss\ndef parse(name):\n    import re\n    m = re.match(r"([A-Z]+)\\s+(\\d+):(\\d+)", str(name))\n    return (m.group(1), int(m.group(2)), int(m.group(3))) if m else (None, None, None)\n\nft[["cls", "c", "db"]] = ft.lipid.apply(lambda s: pd.Series(parse(s)))\ntg = ft[ft.cls == "TG"]\nsuspect = []\nfor _, d in ft[ft.cls == "DG"].iterrows():\n    near = tg[(tg.rt - d.rt).abs() < 0.1]\n    if len(near) and (near.c > d.c).any():\n        suspect.append(d.lipid)\nprint("possible in-source DG from TG:", sorted(set(suspect))[:10])\n\n# 2. the same lipid detected as several adducts should be merged, not counted twice\ndup = ft.groupby(["lipid", ft.rt.round(1)]).adduct.nunique()\nprint("features with multiple adducts at the same RT:", (dup > 1).sum())'},
  {title:'Class-aware normalisation and QC',lang:'r',code:'library(lipidr); library(dplyr)\n\nd <- read_skyline("transitions.csv")          # or as_lipidomics_experiment(matrix)\nd <- add_sample_annotation(d, "samples.csv")  # Sample, Group, BatchID, QC\n\n# normalise each class to its own internal standard\nd <- normalize_istd(d, measure = "Area", exclude = "blank", log = TRUE)\n\n# QC: coefficient of variation per class in the pooled QC injections\nqc <- assay(d, "Area")[, colData(d)$Group == "QC"]\ncv <- apply(qc, 1, function(x) sd(x, na.rm = TRUE) / mean(x, na.rm = TRUE))\nclass_cv <- tapply(cv, rowData(d)$Class, median, na.rm = TRUE)\nprint(round(sort(class_cv), 3))\n\nkeep <- cv < 0.30                              # a common threshold; state yours\nd <- d[keep, ]\ncat(sum(!keep), "features dropped for QC CV > 30%\\n")\n\nplot_samples(d, type = "tic", measure = "Area")\nplot_lipidclass(d, "boxplot")'},
  {title:'Summarise at class and chain level',lang:'r',code:'library(dplyr); library(tidyr); library(stringr)\n\nlip <- read.csv("normalized_lipids.csv")       # sample, lipid, value, group\n\nparsed <- lip |>\n  mutate(class = str_extract(lipid, "^[A-Za-z]+"),\n         carbons = as.numeric(str_match(lipid, "(\\\\d+):")[, 2]),\n         db      = as.numeric(str_match(lipid, ":(\\\\d+)")[, 2]))\n\n# class totals are usually more reproducible than individual species\nclass_tot <- parsed |> group_by(sample, group, class) |>\n  summarise(total = sum(value, na.rm = TRUE), .groups = "drop")\n\n# chain-level properties: weighted means over the whole lipidome\nprops <- parsed |> group_by(sample, group) |>\n  summarise(mean_chain = weighted.mean(carbons, value, na.rm = TRUE),\n            unsat_index = weighted.mean(db, value, na.rm = TRUE), .groups = "drop")\n\nprops |> group_by(group) |>\n  summarise(across(c(mean_chain, unsat_index), list(mean = mean, sd = sd)))',note:'Desaturase and elongase activity shows up in these two summary numbers more clearly than in any single species.'}],
 sim:'isoLab', simTitle:'Lab: the peak that is not yours', simIntro:'Set the resolving power to 30k and the m/z to 760 — typical phospholipid conditions. The M+2 isotope of the more unsaturated species merges into the saturated one, and your saturated lipid is overestimated. Then switch on the correction.',
 sims:{isoLab}, anims:{lipHero,lipclasses},
 pitfalls:[
  {t:'Slash notation without sn evidence',d:'Use an underscore unless position was actually established.'},
  {t:'Ignoring type-II isotope overlap',d:'Species differing by one double bond overlap by 8.94 mDa and inflate the saturated one.'},
  {t:'Assuming constant resolving power',d:'It falls with m/z — check at the mass your lipids actually have.'},
  {t:'One internal standard for the whole lipidome',d:'Ionisation efficiency differs by orders of magnitude between classes.'},
  {t:'In-source fragments counted as real species',d:'A DG eluting with TGs is an artefact; check retention time consistency.'},
  {t:'Adduct duplicates',d:'The same lipid as [M+H]⁺ and [M+NH₄]⁺ is one lipid, not two.'},
  {t:'Total-lipid normalisation',d:'It hides genuine changes in total lipid content.'},
  {t:'Over-interpreting n-3 vs n-6',d:'Double-bond position is rarely established in untargeted workflows.'},
  {t:'Oxidised lipids from sample handling',d:'Without antioxidants and cold handling you measure your own workflow.'}],
 practice:{intro:'Lipidomics has two problems no other omics shares in the same form: isomers that are mass-identical and biologically opposite, and isotope overlap between species differing by one double bond.',dos:['<b>Use shorthand notation at the level established</b> — underscore for unassigned sn-positions, slash only with evidence.','<b>Apply both type-I and type-II isotope correction</b>, with the resolving power you actually used.','<b>Use class-specific internal standards</b> added before extraction.','<b>Run both polarities</b>; classes ionise very differently.','<b>Interleave pooled QC and report per-class CV.</b>','<b>Check retention-time consistency</b> to catch in-source fragments (a DG eluting with TGs).','<b>Merge adduct duplicates</b> before counting species.','<b>Report the extraction protocol</b> — recovery is class-dependent.'],donts:['<b>Don\'t report sn-position or double-bond position from accurate mass and MS/MS acyl fragments alone.</b>','<b>Don\'t normalise to total lipid</b> — it hides real changes in total lipid.','<b>Don\'t use one internal standard for the whole lipidome.</b>','<b>Don\'t assume constant resolving power across the m/z range</b> on an Orbitrap.','<b>Don\'t ignore oxidation introduced during handling</b>; add antioxidants if oxidised species matter.','<b>Don\'t compare lipid species counts across platforms or software.</b>'],recovery:[{s:'Saturated species appear elevated relative to expectation',c:'Type-II isotope overlap from the species with one more double bond.',f:'Enable isotope correction with the correct formula and resolving power; verify on a known pair by hand once.'},{s:'A DG species elutes at the retention time of TGs',c:'In-source fragmentation.',f:'Flag by RT consistency and remove; report the rule used.'},{s:'Ion suppression varies across the run',c:'PC and SM co-eluting with low-abundance species.',f:'Improve chromatography or use shotgun infusion so suppression is uniform; use co-eluting internal standards.'},{s:'Species counts differ twofold between software packages',c:'Different libraries, adduct handling and isomer collapsing.',f:'Harmonise names with Goslin and compare at the class level before comparing species.'}],rules:'<b>Composition, isotope overlap and class-specific standards.</b> Those three decide whether a lipidomics number means anything.'},
 quiz:[
  {q:'What does PC 34:1 tell you?',o:['The exact structure','Total acyl carbons and total double bonds, with the class — nothing about which chains','sn-positions','Double-bond geometry'],a:1,why:'Species level only; acyl identity needs MS/MS.'},
  {q:'The difference between PC 16:0_18:1 and PC 16:0/18:1 is:',o:['Nothing','The slash claims sn-position assignment, the underscore does not','Different masses','Different classes'],a:1,why:'Nomenclature encodes the evidence level.'},
  {q:'Type-II isotope overlap in lipidomics arises because:',o:['Lipids are large','The M+2 isotope of a species with one more double bond lies 8.94 mDa from the monoisotopic peak of the saturated one','Adducts form','Ionisation is poor'],a:1,why:'Losing 2 H and gaining 2 ¹³C differ by 8.94 mDa.'},
  {q:'Orbitrap resolving power at m/z 760 compared with m/z 200 is:',o:['Higher','Lower, scaling roughly as 1/√(m/z)','Identical','Independent of mass'],a:1,why:'So a nominal setting can be inadequate in the phospholipid region.'},
  {q:'Why are class-specific internal standards necessary?',o:['Regulatory requirement','Ionisation efficiency varies enormously between lipid classes','They are cheaper','To fix retention times'],a:1,why:'One standard cannot normalise the whole lipidome.'},
  {q:'A "DG 34:1" elutes at the retention time of TG species. Most likely:',o:['A genuine DG','In-source fragmentation of a TG','An adduct','Contamination'],a:1,why:'Retention-time consistency is the test for in-source artefacts.'},
  {q:'Establishing that a fatty acid is n-3 rather than n-6 requires:',o:['Accurate mass','Double-bond localisation (OzID, Paternò–Büchi, EAD) or an authentic standard','MS/MS acyl fragments','Retention time alone'],a:1,why:'They are isomers with identical formulas and identical acyl-chain fragments.'},
  {q:'Shotgun lipidomics compared with LC-MS:',o:['Resolves more isomers','Applies the same ion-suppression environment to everything, helping quantification, but cannot separate isomers','Is more sensitive for oxylipins','Needs no standards'],a:1,why:'The trade-off is uniform suppression versus chromatographic resolution.'}],
 resources:[
  {t:'LIPID MAPS',u:'https://www.lipidmaps.org/',d:'classification, structure database and tools'},
  {t:'Lipidomics Standards Initiative',u:'https://lipidomics-standards-initiative.org/',d:'reporting and quality recommendations'},
  {t:'MS-DIAL',u:'https://systemsomicslab.github.io/compms/msdial/main.html',d:'untargeted lipid identification including DIA'},
  {t:'Goslin',u:'https://github.com/lifs-tools/goslin',d:'parsing and normalising lipid shorthand names'},
  {t:'lipidr',u:'https://bioconductor.org/packages/lipidr/',d:'lipidomics data analysis in R'},
  {t:'LipidXplorer',u:'https://lifs-tools.org/lipidxplorer.html',d:'shotgun lipidomics identification'},
  {t:'Metabolomics Workbench',u:'https://www.metabolomicsworkbench.org/',d:'data repository including lipidomics'},
  {t:'SPLASH LIPIDOMIX',u:'https://avantiresearch.com/',d:'class-specific internal standard mixtures'}]
});
})();
