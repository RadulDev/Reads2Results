/* Module: LC-MS proteomics & PTMs */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- instrument ---- */
function msinst(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(31); let ions=[], t=0, mode=0;
  const parts=[['LC column',40,'peptides separate by hydrophobicity over 60–120 min'],['ESI source',175,'spray turns peptides into charged ions [M+zH]ᶻ⁺'],['Quadrupole',305,'filters one precursor m/z window'],['Collision cell',445,'HCD breaks peptide bonds → b and y ions'],['Orbitrap / TOF',590,'measures m/z of every ion at high resolution']];
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">From peptide mixture to spectra</text>`;
    g+=`<rect x="40" y="130" width="110" height="26" rx="13" fill="var(--panel2)" stroke="var(--line)"/><path d="M150,143 L182,143" stroke="var(--line)" stroke-width="4"/><path d="M182,130 L200,143 L182,156 Z" fill="var(--mute)"/>`;
    g+=`<rect x="300" y="112" width="110" height="62" rx="8" fill="var(--bg)" stroke="var(--line)"/>${[0,1,2,3].map(i=>`<rect x="${310+(i%2)*60}" y="${118+Math.floor(i/2)*36}" width="30" height="14" rx="7" fill="var(--C)" opacity=".6"/>`).join('')}`;
    g+=`<rect x="440" y="112" width="110" height="62" rx="8" fill="color-mix(in srgb,var(--T) 10%,var(--bg))" stroke="var(--line)"/>`;
    g+=`<ellipse cx="660" cy="143" rx="72" ry="40" fill="none" stroke="var(--G)" stroke-width="3"/><line x1="588" y1="143" x2="732" y2="143" stroke="var(--G)" stroke-width="6"/>`;
    parts.forEach(([n,x,d],i)=>{ g+=`<text x="${x+50}" y="${96}" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">${n}</text><foreignObject x="${x-6}" y="196" width="128" height="70"><div xmlns="http://www.w3.org/1999/xhtml" style="font:12.5px/1.35 Inter,sans-serif;color:var(--mute);text-align:center">${d}</div></foreignObject>`; });
    ions.forEach(io=>{ if(io.x<300){ g+=`<circle cx="${io.x}" cy="${io.y}" r="${io.frag?3:5}" fill="${io.c}"/>`; } else if(io.x<440){ if(io.sel) g+=`<circle cx="${io.x}" cy="${io.y}" r="5" fill="${io.c}"/>`; } else { g+=`<circle cx="${io.x}" cy="${io.y}" r="${io.frag?3:5}" fill="${io.c}"/>`; } });
    const spec=[0.3,0.8,0.2,1,0.5,0.35,0.7,0.15,0.6,0.25]; g+=`<line x1="590" y1="330" x2="780" y2="330" stroke="var(--line)"/>`; spec.forEach((h,i)=>g+=`<rect x="${595+i*18}" y="${330-h*50*Math.min(1,t/3000)}" width="5" height="${h*50*Math.min(1,t/3000)}" fill="${i%2?'var(--T)':'var(--C)'}"/>`);
    g+=`<text x="590" y="352" font-size="12" fill="var(--mute)">MS2 spectrum: b ions (blue), y ions (red)</text>`;
    svg.innerHTML=g; };
  const cols=['var(--C)','var(--A)','var(--G)','var(--T)'];
  const st=R.controls(el,{step:()=>{},reset:()=>{ions=[];t=0;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; t+=dt; acc+=dt; if(acc>160){acc=0; const c=cols[Math.floor(rnd()*4)]; ions.push({x:60,y:143+R.gauss(rnd)*3,c,sel:c==='var(--A)'});}
    const add=[]; ions.forEach(io=>{ io.x+=dt*0.16; if(io.x>200&&io.x<300) io.y+=R.gauss(rnd)*1.4; if(io.x>=300&&!io.sel) io.dead=true; if(io.x>440&&!io.frag&&!io.split){ io.split=true; for(let k=0;k<3;k++) add.push({x:io.x,y:io.y+R.gauss(rnd)*6,c:k%2?'var(--T)':'var(--C)',frag:true,sel:true}); io.dead=true; } if(io.x>590) io.dead=true; });
    ions=ions.filter(i=>!i.dead).concat(add); draw(); });
}

/* ---- DDA vs DIA ---- */
function ddadia(el){
  const svg=stage(el,'0 0 800 340',300); let mode='DDA', t=0;
  const bar=R.h(`<div class="filters" style="margin:0 0 6px"><button class="on" data-m="DDA">DDA (top-N)</button><button data-m="DIA">DIA (windows)</button></div>`); el.prepend(bar);
  const rnd=R.rng(5); const peps=Array.from({length:60},()=>({rt:rnd(),mz:400+rnd()*800,int:Math.pow(rnd(),2.5)}));
  const draw=()=>{ const X=rt=>60+rt*700, Y=mz=>300-(mz-400)/800*250; const cyc=(t/1500)%1; const nowX=X(cyc);
    let g=`<text x="20" y="28" font-size="17" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${mode==='DDA'?'DDA: pick the most intense precursors, fragment each one':'DIA: fragment everything in wide m/z windows, cycle repeatedly'}</text>`;
    g+=`<line x1="60" y1="300" x2="760" y2="300" stroke="var(--line)"/><line x1="60" y1="40" x2="60" y2="300" stroke="var(--line)"/><text x="410" y="326" text-anchor="middle" font-size="12.5" fill="var(--mute)">retention time →</text><text x="26" y="170" transform="rotate(-90 26 170)" text-anchor="middle" font-size="12.5" fill="var(--mute)">precursor m/z</text>`;
    if(mode==='DIA'){ for(let w=0;w<8;w++){ const active=Math.floor((t/180)%8)===w; g+=`<rect x="60" y="${Y(400+(w+1)*100)}" width="700" height="${Y(400)-Y(500)}" fill="${active?'var(--G)':'none'}" opacity="${active?.15:1}" stroke="var(--line)" stroke-dasharray="3 4"/>`; } }
    peps.forEach(p=>{ const vis=Math.abs(p.rt-cyc)<0.05; const top=mode==='DDA'&&vis&&p.int>0.25; const sampled=mode==='DIA'?p.rt<cyc:p.done; if(top) p.done=true;
      g+=`<circle cx="${X(p.rt)}" cy="${Y(p.mz)}" r="${2+p.int*7}" fill="${sampled?'var(--A)':'var(--mute)'}" opacity="${vis?1:.45}" ${top?'stroke="var(--T)" stroke-width="3"':''}/>`; });
    g+=`<line x1="${nowX}" y1="40" x2="${nowX}" y2="300" stroke="var(--C)" stroke-width="2"/>`;
    const n=peps.filter(p=>mode==='DIA'?p.rt<cyc:p.done).length; g+=`<text x="760" y="56" text-anchor="end" font-size="13" fill="var(--ink)">precursors fragmented: <tspan font-weight="700">${n}/${peps.length}</tspan></text>`;
    g+=`<text x="760" y="76" text-anchor="end" font-size="12" fill="var(--mute)">${mode==='DDA'?'faint peptides are often never picked → missing values':'complete, reproducible, but spectra are mixtures to deconvolve'}</text>`;
    svg.innerHTML=g; if(cyc<0.01) peps.forEach(p=>p.done=false); };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); t=0; peps.forEach(p=>p.done=false); draw();};
  const st=R.controls(el,{step:()=>{t+=150;draw();},reset:()=>{t=0;peps.forEach(p=>p.done=false);draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; t+=dt*0.12; draw(); });
}

/* ---- target-decoy ---- */
function tdfdr(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Score threshold <output id="tdo"></output></span><input type="range" id="tdt" min="0" max="60" value="28"></label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="tdT">0</b><span>target PSMs above</span></div><div class="stat"><b id="tdD">0</b><span>decoy PSMs above</span></div><div class="stat"><b id="tdF">0</b><span>estimated FDR</span></div></div>
   <p class="note">Search spectra against real (target) and reversed (decoy) sequences. Decoy hits are certainly wrong, so their count above a score estimates how many target hits are wrong too: FDR ≈ decoys / targets.</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="tdp"></svg></div></div></div>`);
  const rnd=R.rng(17); const dec=[], tgt=[]; for(let i=0;i<3000;i++){ const s=12+R.gauss(rnd)*6; dec.push(s); tgt.push(rnd()<0.55?34+R.gauss(rnd)*9:12+R.gauss(rnd)*6); }
  const paint=()=>{ const th=+R.$('#tdt',el).value; R.$('#tdo',el).textContent=th; const T=tgt.filter(s=>s>=th).length, D=dec.filter(s=>s>=th).length;
    R.$('#tdT',el).textContent=T; R.$('#tdD',el).textContent=D; R.$('#tdF',el).textContent=(T?D/T*100:0).toFixed(2)+'%';
    const svg=R.$('#tdp',el), W=svg.parentNode.clientWidth||500, H=260; const bins=40, lo=-10, hi=70; const h=arr=>{const b=new Array(bins).fill(0); arr.forEach(s=>{const i=Math.floor((s-lo)/(hi-lo)*bins); if(i>=0&&i<bins)b[i]++;}); return b;};
    const ht=h(tgt), hd=h(dec), mx=Math.max(...ht,...hd); const X=s=>30+(s-lo)/(hi-lo)*(W-40), bw=(W-40)/bins;
    let g=`<text x="30" y="14" font-size="12.5" fill="var(--mute)">Search-engine score distribution</text>`;
    ht.forEach((c,i)=>g+=`<rect x="${30+i*bw}" y="${H-30-c/mx*200}" width="${bw-1}" height="${c/mx*200}" fill="var(--C)" opacity=".55"/>`);
    hd.forEach((c,i)=>g+=`<rect x="${30+i*bw+bw*0.25}" y="${H-30-c/mx*200}" width="${bw*0.5}" height="${c/mx*200}" fill="var(--T)" opacity=".8"/>`);
    g+=`<line x1="${X(th)}" x2="${X(th)}" y1="20" y2="${H-30}" stroke="var(--ink)" stroke-width="2"/><text x="${X(th)+6}" y="34" font-size="12" fill="var(--ink)">accept →</text>`;
    g+=`<text x="30" y="${H-8}" font-size="12" fill="var(--mute)"><tspan fill="var(--C)">■</tspan> targets (correct + incorrect)  <tspan fill="var(--T)">■</tspan> decoys (incorrect only)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$('#tdt',el).oninput=paint; const ro=new ResizeObserver(paint); ro.observe(R.$('#tdp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: fragment ions and PTM localisation ---- */
const AA={G:57.02146,A:71.03711,S:87.03203,P:97.05276,V:99.06841,T:101.04768,C:103.00919,L:113.08406,I:113.08406,N:114.04293,D:115.02694,Q:128.05858,K:128.09496,E:129.04259,M:131.04049,H:137.05891,F:147.06841,R:156.10111,Y:163.06333,W:186.07931};
const MODS={none:{n:'none',d:0,on:''},ph:{n:'Phospho (+79.966)',d:79.96633,on:'STY'},ox:{n:'Oxidation (+15.995)',d:15.99491,on:'M'},ac:{n:'Acetyl (+42.011)',d:42.01057,on:'K'},gg:{n:'GlyGly / ubiquitin remnant (+114.043)',d:114.04293,on:'K'}};
const PROTON=1.007276, H2O=18.010565;
function fragLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label>Peptide sequence<input type="text" id="fs" value="SLSDHSPEMSR" spellcheck="false" style="font-family:var(--fm);text-transform:uppercase"></label>
   <label>Modification<select id="fm">${Object.entries(MODS).map(([k,m])=>`<option value="${k}" ${k==='ph'?'selected':''}>${m.n}</option>`).join('')}</select></label>
   <label><span>Precursor charge <output></output></span><input type="range" id="fz" min="1" max="4" value="2"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="fc" checked style="min-height:0;width:18px;height:18px"> Carbamidomethyl C (fixed, +57.021)</label>
   <p class="note">Click a residue in the peptide map to move the modification. Then pick an alternative site to see which fragment ions tell the two apart.</p>
   <div class="stats" id="fst"></div></div>
   <div><div id="fseq" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px"></div><div class="fig" style="min-height:300px"><svg id="fsp"></svg></div>
   <div class="tbl"><table class="stack" id="ftab" style="font-size:13.5px"></table></div><div class="verdict" id="fv"></div></div></div>`;
  let site=-1, alt=-1; const z=R.$('#fz',el); z.oninput=()=>{z.parentNode.querySelector('output').textContent=z.value+'+';paint();}; z.parentNode.querySelector('output').textContent=z.value+'+';
  const masses=(seq,mod,pos,cam)=>seq.split('').map((a,i)=>(AA[a]||0)+(cam&&a==='C'?57.02146:0)+(i===pos?MODS[mod].d:0));
  const ions=(m)=>{ const n=m.length, b=[], y=[]; let s=0; for(let i=0;i<n-1;i++){ s+=m[i]; b.push(s+PROTON); } s=0; for(let i=n-1;i>0;i--){ s+=m[i]; y.push(s+H2O+PROTON); } return {b,y}; };
  const paint=()=>{ const seq=R.$('#fs',el).value.toUpperCase().replace(/[^ACDEFGHIKLMNPQRSTVWY]/g,''); const mod=R.$('#fm',el).value, cam=R.$('#fc',el).checked, Z=+z.value;
    const allowed=seq.split('').map((a,i)=>MODS[mod].on.includes(a)?i:-1).filter(i=>i>=0);
    if(mod==='none'){site=-1;alt=-1;} else { if(!allowed.includes(site)) site=allowed[0]??-1; if(!allowed.includes(alt)||alt===site) alt=allowed.find(i=>i!==site)??-1; }
    R.$('#fseq',el).innerHTML=seq.split('').map((a,i)=>`<button data-i="${i}" style="min-height:40px;width:40px;padding:0;justify-content:center;font-family:var(--fm);${i===site?'background:var(--T);color:#fff;border-color:var(--T)':i===alt?'border:2px dashed var(--T)':''}" ${allowed.includes(i)?'':'disabled'} title="${allowed.includes(i)?'Click: set site; Shift-click: alternative site':''}">${a}</button>`).join('');
    R.$$('#fseq button',el).forEach(b=>b.onclick=e=>{const i=+b.dataset.i; if(e.shiftKey||i===alt&&false){alt=i;} else if(site===i){ } else { if(alt===i) alt=site; site=i; } paint();});
    if(seq.length<2){ R.$('#fv',el).textContent='Enter at least two amino acids.'; return; }
    const m=masses(seq,mod,site,cam); const {b,y}=ions(m); const M=m.reduce((a,c)=>a+c,0)+H2O; const mz=(M+Z*PROTON)/Z;
    let diag=new Set(); if(alt>=0&&site>=0){ const m2=masses(seq,mod,alt,cam), i2=ions(m2); b.forEach((v,i)=>{ if(Math.abs(v-i2.b[i])>0.01) diag.add('b'+(i+1)); }); y.forEach((v,i)=>{ if(Math.abs(v-i2.y[i])>0.01) diag.add('y'+(i+1)); }); }
    R.$('#fst',el).innerHTML=`<div class="stat"><b>${M.toFixed(4)}</b><span>monoisotopic mass (Da)</span></div><div class="stat"><b>${mz.toFixed(4)}</b><span>precursor m/z (${Z}+)</span></div>`;
    const svg=R.$('#fsp',el), W=svg.parentNode.clientWidth||520, H=300; const all=[...b.map((v,i)=>({k:'b'+(i+1),v,c:'var(--C)'})),...y.map((v,i)=>({k:'y'+(i+1),v,c:'var(--T)'}))]; const mx=Math.max(...all.map(a=>a.v))*1.05;
    const X=v=>40+v/mx*(W-60); const rnd=R.rng(seq.length*7+site); let g=`<line x1="40" y1="${H-30}" x2="${W-14}" y2="${H-30}" stroke="var(--line)"/><text x="40" y="14" font-size="12.5" fill="var(--mute)">Simulated HCD MS2 spectrum (intensities illustrative)</text>`;
    for(let v=0;v<mx*0.9;v+=mx>1500?500:200) g+=`<text x="${X(v)}" y="${H-12}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`;
    all.forEach(a=>{ const n=+a.k.slice(1); const inten=(a.k[0]==='y'?0.55+rnd()*0.45:0.25+rnd()*0.4)*(n<2?0.3:1)*(seq[seq.length-n]==='P'&&a.k[0]==='y'?1.6:1); const h=Math.min(1,inten)*(H-80); const d=diag.has(a.k);
      g+=`<line x1="${X(a.v)}" x2="${X(a.v)}" y1="${H-30}" y2="${H-30-h}" stroke="${a.c}" stroke-width="${d?3.5:2}"/>`; if(h>(H-80)*0.45||d) g+=`<text x="${X(a.v)}" y="${H-36-h}" text-anchor="middle" font-size="11.5" font-weight="${d?700:500}" fill="${a.c}">${a.k}${d?'*':''}</text>`; });
    g+=`<text x="${W-14}" y="${H-12}" text-anchor="end" font-size="12" fill="var(--mute)">m/z (1+)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const n=seq.length; let rows=`<thead><tr><th>#</th><th>b ion</th><th>Residue</th><th>y ion</th><th>#</th></tr></thead><tbody>`;
    for(let i=0;i<n;i++){ rows+=`<tr><td>${i<n-1?i+1:''}</td><td style="font-family:var(--fm);${diag.has('b'+(i+1))?'color:var(--T);font-weight:700':''}">${i<n-1?b[i].toFixed(4):''}</td><td style="font-family:var(--fm)"><b>${seq[i]}</b>${i===site?' <span class="chip">'+MODS[mod].n.split(' ')[0]+'</span>':''}</td><td style="font-family:var(--fm);${diag.has('y'+(n-i))?'color:var(--T);font-weight:700':''}">${i>0?y[n-i-1].toFixed(4):''}</td><td>${i>0?n-i:''}</td></tr>`; }
    R.$('#ftab',el).innerHTML=rows+'</tbody>';
    R.$('#fv',el).innerHTML = site<0 ? (mod==='none'?'Unmodified peptide. b ions grow from the N-terminus, y ions from the C-terminus; consecutive ions differ by one residue mass, which is how the sequence is read.':'No residue in this peptide can carry that modification.')
      : alt<0 ? `Only one possible ${MODS[mod].on.split('').join('/')} site, so localisation is unambiguous once the peptide is identified.`
      : `<b>${diag.size} site-determining ions</b> (marked * and red) distinguish ${seq[site]}${site+1} from ${seq[alt]}${alt+1}: the fragments that contain one candidate site but not the other. Localisation scores (Ascore, ptmRS, phosphoRS, MaxQuant site probability, DIA-NN PTM q-values) are built on how many of these are observed. Shift-click a residue to choose another alternative.`;
  };
  R.$$('#fs,#fm,#fc',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#fsp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'proteomics', title:'LC-MS proteomics & PTMs', short:'LC-MS proteomics & PTMs', track:'Proteomics & metabolomics', color:'var(--T)', level:'Intermediate', time:'≈ 6 hours', hero:'msinst',
 tagline:'Identify and quantify thousands of proteins and their modifications by mass spectrometry: digestion, chromatography, DDA and DIA, database search with FDR, quantification, and localising phosphosites.',
 overview:`<p>Proteins do the work in cells, and their abundance often tracks mRNA only loosely. Bottom-up ("shotgun") proteomics digests proteins into peptides, separates them by liquid chromatography (LC), ionises them, and measures their mass-to-charge ratio (m/z) and fragment spectra in a mass spectrometer. Software then works backwards: which peptides explain these spectra, which proteins do they come from, and how much is there?</p>
 <p>There is no amplification as in sequencing, so <b>dynamic range</b> and <b>missing values</b> are the central difficulties. Modern data-independent acquisition (DIA) with DIA-NN or Spectronaut quantifies 6,000–10,000 human proteins per run, and post-translational modifications (PTMs) such as phosphorylation reveal signalling activity no transcriptome can show.</p>`,
 objectives:['Describe sample prep: lysis, reduction/alkylation, trypsin digestion, clean-up','Explain LC-ESI-MS/MS: MS1, precursor selection, HCD fragmentation, b/y ions','Contrast DDA and DIA and their software (MaxQuant, FragPipe, DIA-NN, Spectronaut)','Explain target-decoy FDR at PSM, peptide and protein level and protein inference','Choose label-free, TMT or DIA quantification; handle normalisation and missing values','Enrich and localise PTMs and interpret site-level results'],
 concepts:[
  {title:'Sample preparation',html:`<ol><li><b>Lysis</b> in a denaturing buffer (SDS, urea, GuHCl) with protease and phosphatase inhibitors.</li>
  <li><b>Reduction</b> (DTT/TCEP) and <b>alkylation</b> (iodoacetamide, chloroacetamide) of cysteines — that is the fixed +57.021 Da carbamidomethyl modification set in every search.</li>
  <li><b>Digestion</b> with trypsin, which cleaves after K and R (not before P), giving peptides of ~7–25 residues with a basic C-terminus that fragment predictably. Lys-C is often added for completeness.</li>
  <li><b>Clean-up</b> (S-Trap, SP3, C18 desalting) to remove detergents and salts that ruin electrospray.</li>
  <li>Optional: <b>TMT labelling</b> for multiplexing (up to 18 or 35 samples), <b>fractionation</b> for depth, or <b>PTM enrichment</b> (TiO₂/Fe-IMAC for phosphopeptides; anti-K-ε-GG antibodies for ubiquitin remnants).</li></ol>
  <p>Plasma is special: 22 proteins make up ~99% of the mass. Depletion or nanoparticle enrichment is needed to see beyond albumin.</p>`},
  {title:'Acquisition: DDA versus DIA',anim:'ddadia',caption:'DDA picks the most intense precursors in each cycle; DIA fragments everything in consecutive m/z windows.',html:`<p>Each cycle the instrument records an <b>MS1</b> survey scan of intact peptide ions, then <b>MS2</b> fragment scans. Peptides elute over ~10–30 s, so each is seen in several cycles — an extracted-ion chromatogram whose area is used for quantification.</p>
  <ul><li><b>DDA (data-dependent)</b> isolates the top-N most intense precursors one at a time and fragments each. Spectra are clean and easy to search, but which peptides get picked is stochastic: low-abundance peptides are missed in some runs, causing missing values.</li>
  <li><b>DIA (data-independent)</b> steps through wide isolation windows (e.g. 8–25 m/z, or variable widths) covering the whole range every cycle. Every peptide is fragmented in every run, giving far more complete and reproducible quantification, at the cost of multiplexed spectra that need spectral libraries or library-free deep-learning search (DIA-NN, Spectronaut directDIA).</li>
  <li><b>Targeted</b> (PRM, SRM/MRM) monitors a predefined list for maximal sensitivity — used for validation and clinical assays.</li></ul>
  <p>Timsdata (Bruker timsTOF) adds <b>ion mobility</b> as a fourth dimension (diaPASEF), separating co-eluting peptides by shape.</p>`},
  {title:'Identification and FDR',anim:'tdfdr',caption:'Move the score threshold and watch the estimated false-discovery rate. Typical practice: 1% FDR at PSM/precursor, peptide and protein levels.',html:`<p>A search engine (Andromeda in MaxQuant, MSFragger in FragPipe, Sage, Comet; DIA-NN and Spectronaut for DIA) compares each spectrum with theoretical spectra of all peptides from a <b>FASTA</b> database (UniProt reference proteome + contaminants) within the precursor mass tolerance (e.g. ±10 ppm), considering enzyme rules, missed cleavages, and fixed and variable modifications. Each match is a <b>PSM</b>.</p>
  <p><b>Target-decoy.</b> Searching reversed or shuffled sequences alongside the real ones gives matches known to be false; their score distribution estimates the false ones among targets. Semi-supervised rescoring (Percolator, MS²Rescore with predicted fragment intensities and retention times) separates them further.</p>
  <p><b>Protein inference.</b> Peptides shared between proteins (isoforms, paralogs) make the protein list ambiguous; tools report <b>protein groups</b> by parsimony. Protein-level FDR needs its own control — 1% PSM FDR can mean far more false proteins in big data sets.</p>`},
  {title:'Quantification',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Strategy</th><th>How</th><th>Strengths</th><th>Watch out for</th></tr></thead><tbody>
  <tr><td>Label-free DDA (LFQ)</td><td>MS1 peak areas, match-between-runs, MaxLFQ</td><td>Any number of samples, simple prep</td><td>Missing values, run-to-run variation</td></tr>
  <tr><td>DIA</td><td>Fragment-ion chromatograms per precursor</td><td>Most complete and reproducible label-free data</td><td>Library choice, interference in wide windows</td></tr>
  <tr><td>TMT / iTRAQ</td><td>Isobaric tags, reporter ions in MS2/MS3</td><td>Up to 18–35 samples in one run, few missing values</td><td>Ratio compression from co-isolation; bridge channels across plexes</td></tr>
  <tr><td>SILAC</td><td>Heavy amino acids in culture</td><td>Mix early, very precise</td><td>Cell culture only</td></tr></tbody></table></div>
  <p><b>Downstream statistics.</b> Log2-transform intensities; normalise (median centring, or rely on MaxLFQ/DIA-NN normalisation); filter proteins quantified in too few samples; decide how to treat missing values — many are <i>missing not at random</i> (below detection), so left-censored imputation (MinProb, Perseus-style down-shifted normal) differs from kNN imputation for random dropouts. Then test with limma (moderated t), MSstats (mixed models at feature level) or DEqMS (accounts for the number of peptides per protein), with BH correction.</p>`},
  {title:'Post-translational modifications',html:`<p>A PTM changes a residue's mass: phosphorylation +79.966 Da on S/T/Y, acetylation +42.011 on K, ubiquitination leaves a GlyGly remnant +114.043 on K after trypsin, oxidation +15.995 on M (usually an artefact), N-glycans add hundreds to thousands of Da.</p>
  <ul><li><b>Enrichment</b> is essential: phosphopeptides are &lt; 1% of a digest. Fe-IMAC or TiO₂ yield 20–40k phosphosites from one sample; pY needs antibodies.</li>
  <li><b>Localisation.</b> Identifying the peptide is not enough: a peptide with three S/T residues and one phosphate has three candidate sites. Only fragment ions that contain one candidate but not another (site-determining ions) can decide. Report site localisation probability (class I sites: &gt; 0.75) — try it in the lab below.</li>
  <li><b>Normalise to protein.</b> A site that goes up 2× on a protein that went up 2× has not changed stoichiometry. Measure the proteome in parallel and model site-level changes against it.</li>
  <li><b>Interpretation.</b> Kinase–substrate enrichment (KSEA, PhosR, the Kinase Library) infers which kinases are active; PhosphoSitePlus documents known sites and functions.</li></ul>`},
  {title:'Beyond bulk proteomics',html:`<ul><li><b>Single-cell proteomics</b> (SCoPE2 with a TMT carrier channel; label-free or plexDIA on timsTOF/Astral) now measures 1,000–3,000 proteins per cell. Missing values and batch effects are severe. Its own module covers it.</li>
  <li><b>Spatial proteomics</b>: multiplexed imaging (CODEX/PhenoCycler, IMC, MIBI) with 40–100 antibodies, or laser-microdissection + MS (Deep Visual Proteomics).</li>
  <li><b>Structural proteomics</b>: cross-linking MS, limited proteolysis (LiP-MS), thermal proteome profiling for drug targets.</li>
  <li><b>Metabolomics</b> uses the same instruments (LC-MS, GC-MS) with very different identification problems: there is no genome to predict the molecules.</li>
  <li><b>Data sharing</b>: deposit raw files and results in PRIDE via ProteomeXchange — and reuse public data the same way (e.g. a PXD accession).</li></ul>`}
 ],
 workflow:{title:'DIA proteomics from lysate to biology',steps:[
  {phase:'wet',name:'Lysis, reduction, alkylation',tools:'SDS/urea, TCEP, CAA',in:'Cells / tissue',out:'Denatured proteins',what:'Solubilise all proteins, break disulfide bonds and cap cysteines.',qc:'Protein assay (BCA); equal input per sample.'},
  {phase:'wet',name:'Digest & clean up',tools:'Trypsin/Lys-C, S-Trap, SP3',in:'Denatured proteins',out:'Peptides',what:'Digest overnight (or rapid protocols), desalt peptides.',qc:'Peptide yield; missed-cleavage rate later in the search (< 20%).'},
  {phase:'wet',name:'Optional PTM enrichment',tools:'Fe-IMAC, TiO₂, K-ε-GG',in:'Peptides',out:'Enriched peptides',what:'Enrich modified peptides from a larger aliquot; keep an unenriched aliquot for the proteome.'},
  {phase:'raw',name:'LC-MS/MS acquisition',tools:'Orbitrap Astral/Exploris, timsTOF',in:'Peptides',out:'.raw / .d files',what:'nanoLC gradient into ESI; DIA method with variable windows. Inject QC standards (HeLa digest) between batches.',qc:'Peptide/protein IDs of QC standard, retention-time stability, TIC traces.'},
  {phase:'pre',name:'Convert & inspect',tools:'MSConvert, rawrr',in:'.raw / .d files',out:'mzML (optional)',what:'Open formats for open tools; check chromatograms and MS1 intensity distributions per run.'},
  {phase:'core',name:'Library-free DIA search',tools:'DIA-NN, Spectronaut',in:'.raw / .d files',out:'report.parquet / .tsv',what:'Predict a spectral library from the FASTA with deep learning, search all runs, control FDR at precursor and protein-group level, quantify with MaxLFQ.',cmd:'diann --f run01.raw --f run02.raw --lib "" --predictor \\\n  --fasta uniprot_human.fasta --fasta-search --gen-spec-lib \\\n  --cut K*,R* --missed-cleavages 1 --unimod4 \\\n  --var-mods 1 --var-mod UniMod:35,15.994915,M \\\n  --qvalue 0.01 --matrices --threads 16 --out report.tsv',qc:'Precursors and protein groups per run; data completeness.'},
  {phase:'qc',name:'Quality control',tools:'pmultiqc, R/Python',in:'report.parquet / .tsv',out:'QC report',what:'IDs per run, CVs across replicates, missingness pattern, PCA, intensity distributions, contaminants (keratins, trypsin).',qc:'Median CV < 20% for technical replicates.'},
  {phase:'core',name:'Normalise, filter, impute',tools:'limma, MSstats, DEP, Perseus',in:'QC report',out:'Protein matrix',what:'Log2, normalise, keep proteins quantified in ≥ 70% of a group, impute with a method matched to the missingness mechanism.'},
  {phase:'core',name:'Differential abundance',tools:'limma, MSstats, DEqMS',in:'Protein matrix',out:'Results table',what:'Moderated tests with BH adjustment; include batch in the model.',lang:'r',cmd:'design <- model.matrix(~ 0 + group + batch, meta)\nfit <- lmFit(log2_mat, design)\nfit2 <- eBayes(contrasts.fit(fit, makeContrasts(groupAmB - groupCtrl, levels = design)))\ntopTable(fit2, number = Inf, adjust.method = "BH")'},
  {phase:'down',name:'PTM site analysis',tools:'DIA-NN site report, PhosR',in:'Results table',out:'Site table',what:'Collapse to localised sites (probability > 0.75), normalise to protein abundance, test, infer kinase activity.'},
  {phase:'down',name:'Pathways & networks',tools:'clusterProfiler, STRING, KSEA',in:'Site table',out:'Pathways',what:'GO/Reactome enrichment with the detected proteome as background; protein-interaction networks; kinase–substrate enrichment.'},
  {phase:'out',name:'Deposit & report',tools:'PRIDE / ProteomeXchange',in:'Pathways',out:'PXD accession',what:'Share raw files, FASTA, search settings and results; report software versions and FDR thresholds.'}]},
 codeIntro:'DIA-NN for the search, then R for statistics. <a href="https://nf-co.re/quantms" target="_blank" rel="noopener">nf-core/quantms</a> runs DDA-LFQ, TMT and DIA end to end with QC.',
 code:[
  {title:'Read a DIA-NN report and build a protein matrix (R)',lang:'r',code:'library(arrow); library(dplyr); library(tidyr); library(limma)\nrep <- read_parquet("report.parquet") |>\n  filter(Q.Value <= 0.01, PG.Q.Value <= 0.01, Lib.PG.Q.Value <= 0.01)\n\npg <- rep |> distinct(Run, Protein.Group, PG.MaxLFQ) |>\n  pivot_wider(names_from = Run, values_from = PG.MaxLFQ)\nmat <- log2(as.matrix(pg[, -1])); rownames(mat) <- pg$Protein.Group\n\n# keep proteins seen in >= 70% of samples, median-normalise\nmat <- mat[rowMeans(!is.na(mat)) >= 0.7, ]\nmat <- sweep(mat, 2, apply(mat, 2, median, na.rm = TRUE))\nboxplot(mat, las = 2, main = "Normalised log2 intensities")'},
  {title:'Impute and test with limma',lang:'r',code:'# left-censored imputation: draw from a down-shifted normal per sample\nimpute_minprob <- function(x, shift = 1.8, width = 0.3) {\n  for (j in seq_len(ncol(x))) {\n    m <- is.na(x[, j]); s <- sd(x[, j], na.rm = TRUE)\n    x[m, j] <- rnorm(sum(m), mean(x[, j], na.rm = TRUE) - shift * s, width * s)\n  }\n  x\n}\nset.seed(1); imp <- impute_minprob(mat)\n\nmeta <- data.frame(run = colnames(imp), group = factor(c(rep("Ctrl",4), rep("AmB",4))))\ndesign <- model.matrix(~ 0 + group, meta); colnames(design) <- levels(meta$group)\nfit <- eBayes(contrasts.fit(lmFit(imp, design), makeContrasts(AmB - Ctrl, levels = design)))\nres <- topTable(fit, number = Inf, adjust.method = "BH")\nhead(res)',note:'Run the analysis with and without imputation: conclusions that only appear after imputing deserve suspicion.'},
  {title:'Fragment ions in Python',lang:'python',code:'AA = {"G":57.02146,"A":71.03711,"S":87.03203,"P":97.05276,"V":99.06841,"T":101.04768,\n      "C":103.00919,"L":113.08406,"I":113.08406,"N":114.04293,"D":115.02694,"Q":128.05858,\n      "K":128.09496,"E":129.04259,"M":131.04049,"H":137.05891,"F":147.06841,"R":156.10111,\n      "Y":163.06333,"W":186.07931}\nPROTON, H2O, PHOS = 1.007276, 18.010565, 79.96633\n\ndef ions(seq, mods={}):\n    m = [AA[a] + mods.get(i, 0) for i, a in enumerate(seq)]\n    b = [sum(m[:i]) + PROTON for i in range(1, len(m))]\n    y = [sum(m[-i:]) + H2O + PROTON for i in range(1, len(m))]\n    return b, y, (sum(m) + H2O + 2 * PROTON) / 2\n\nb, y, mz2 = ions("SLSDHSPEMSR", {2: PHOS})   # phospho on S3\nprint(f"[M+2H]2+ = {mz2:.4f}")\nprint("b3 =", round(b[2], 4), " y3 =", round(y[2], 4))',out:'[M+2H]2+ = 663.2632\nb3 = 368.1217  y3 = 393.1915'},
  {title:'Run quantms with Nextflow',lang:'bash',code:'nextflow run nf-core/quantms -r 1.3.0 -profile docker \\\n  --input experimental_design.sdrf.tsv \\\n  --database uniprot_human_with_decoys.fasta \\\n  --acquisition_method dia --outdir results'}],
 sim:'fragLab', simTitle:'Lab: fragment a peptide and localise a phosphosite', simIntro:'Type any tryptic peptide and choose a modification. The app computes real monoisotopic b and y ion masses, the precursor m/z, and which fragment ions distinguish the selected site from an alternative one. Try putting the phosphate on S1 vs S3 of SLSDHSPEMSR, then on S6 vs S10.',
 sims:{fragLab}, anims:{msinst,ddadia,tdfdr},
 pitfalls:[
  {t:'Unequal input or batch-confounded runs',d:'Randomise run order and include batch in the model; LC columns and sprays drift over days.'},
  {t:'FDR only at PSM level',d:'Protein-level FDR must be controlled separately, especially across large cohorts.'},
  {t:'Imputation driving the result',d:'Heavy imputation of missing-not-at-random values can create significant differences from nothing. Report missingness.'},
  {t:'Ratio compression in TMT',d:'Co-isolated peptides flatten fold changes. Use MS3/SPS or narrow isolation and interpret magnitudes cautiously.'},
  {t:'Site-level claims without localisation',d:'A phosphopeptide is not a phosphosite. Filter on localisation probability and say which residue is ambiguous.'},
  {t:'Wrong FASTA or missing contaminants',d:'Use the proteome of the organism actually studied (plus a contaminant list); isoforms and strain differences matter, e.g. for Candida auris clades.'}],
 quiz:[
  {q:'Trypsin cleaves after which residues?',o:['D and E','K and R (not before P)','F, W and Y','S and T'],a:1,why:'This gives peptides with a basic C-terminus that fragment into strong y-ion series.'},
  {q:'What is the main advantage of DIA over DDA?',o:['Simpler spectra','Every precursor is fragmented in every run, giving more complete, reproducible quantification','No need for LC','It identifies PTMs only'],a:1,why:'DDA\'s stochastic top-N selection causes missing values; DIA systematically covers all m/z windows.'},
  {q:'How does the target-decoy approach estimate FDR?',o:['By counting contaminants','Matches to decoy sequences are known false, so their number above a threshold estimates false target matches','By replicate agreement','By retention-time prediction'],a:1,why:'FDR ≈ decoy hits / target hits above the score threshold.'},
  {q:'A phosphopeptide has phosphates possible on S3 and S6. Which ions can localise it?',o:['Only the precursor','Fragment ions that contain one candidate site but not the other','Any b ion','Only y1'],a:1,why:'Site-determining ions differ in mass by 79.966 Da between the two isoforms.'},
  {q:'Missing values in DDA label-free data are often…',o:['Missing completely at random','Missing not at random — the peptide was below the detection limit','Caused by the FASTA','Decoys'],a:1,why:'Low-abundance features are missed more often, so imputation should reflect left-censoring.'},
  {q:'Why measure the unenriched proteome alongside a phosphoproteome?',o:['To calibrate mass accuracy','To tell site-stoichiometry changes apart from changes in protein abundance','To reduce cost','To find decoys'],a:1,why:'A site can rise only because its protein rose.'}],
 resources:[
  {t:'DIA-NN',u:'https://github.com/vdemichev/DiaNN',d:'documentation and the user guide for DIA search'},
  {t:'MaxQuant & Perseus',u:'https://www.maxquant.org/',d:'DDA/LFQ/TMT search plus statistics'},
  {t:'FragPipe',u:'https://fragpipe.nesvilab.org/',d:'MSFragger-based workflows incl. PTMs and DIA'},
  {t:'Galaxy proteomics training',u:'https://training.galaxyproject.org/training-material/topics/proteomics/',d:'hands-on, in the browser'},
  {t:'nf-core/quantms',u:'https://nf-co.re/quantms',d:'Nextflow proteomics pipeline'},
  {t:'MSstats',u:'https://msstats.org/',d:'statistics for quantitative proteomics'},
  {t:'PRIDE Archive',u:'https://www.ebi.ac.uk/pride/',d:'public proteomics data'},
  {t:'PhosphoSitePlus',u:'https://www.phosphosite.org/',d:'curated PTM sites and kinases'}]
});
})();
