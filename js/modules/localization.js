/* Module: Subcellular localisation & secretomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';
const ORG=[['Nucleus','var(--C)',[.05,.12,.42,.78,.95,.62,.22,.08]],
 ['Mitochondria','var(--T)',[.08,.35,.85,.95,.52,.18,.06,.03]],
 ['ER','var(--A)',[.22,.68,.95,.72,.34,.12,.05,.02]],
 ['Golgi','var(--G)',[.45,.88,.95,.55,.22,.10,.05,.02]],
 ['Cytosol','var(--mute)',[.95,.72,.30,.12,.06,.04,.03,.02]],
 ['Plasma membrane','#8b5cf6',[.30,.55,.72,.90,.95,.70,.35,.12]]];

/* ---- hero: sorting signals ---- */
function locHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Where a protein is determines what it can do','Sequence carries sorting signals','Fractionate the cell and every protein gets a profile','Profiles cluster by compartment'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ g+=`<ellipse cx="400" cy="195" rx="300" ry="135" fill="var(--panel2)" stroke="var(--line)"/>`;
      g+=`<circle cx="400" cy="185" r="62" fill="var(--C)" opacity=".3" stroke="var(--C)"/><text x="400" y="190" text-anchor="middle" font-size="13" fill="var(--ink)">nucleus</text>`;
      [[250,150,34,18,'var(--T)','mito'],[560,160,36,19,'var(--T)','mito'],[520,245,40,16,'var(--A)','ER'],[260,250,32,14,'var(--G)','Golgi']].forEach(([x,y,rx,ry,c,n])=>g+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".45"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="var(--ink)">${n}</text>`);
      g+=`<text x="400" y="345" text-anchor="middle" font-size="12.5" fill="var(--mute)">the same protein can be harmless in one compartment and pathological in another</text>`; }
    if(ph===1){ const rows=[['N-terminal signal peptide','secretory pathway → ER','var(--A)',0,22],['Mitochondrial targeting presequence','mitochondrial matrix','var(--T)',0,26],['NLS (basic cluster)','nucleus','var(--C)',46,12],['KDEL / C-terminal retention','ER retention','var(--A)',88,4],['GPI anchor signal','outer leaflet of the membrane','#8b5cf6',84,8]];
      rows.forEach(([n,d,c,st,len],i)=>{ const y=80+i*50;
        g+=`<rect x="200" y="${y}" width="380" height="18" rx="4" fill="var(--panel2)" stroke="var(--line)"/><rect x="${200+st*3.8}" y="${y}" width="${len*3.8}" height="18" rx="4" fill="${c}"/>`;
        g+=`<text x="192" y="${y+14}" text-anchor="end" font-size="12" fill="var(--ink)">${n}</text><text x="594" y="${y+14}" font-size="12" fill="var(--mute)">${d}</text>`; }); }
    if(ph>=2){ g+=`<text x="70" y="70" font-size="12.5" fill="var(--mute)">abundance across density-gradient fractions</text>`;
      const X=(i)=>110+i*78, Y=(v)=>300-v*190;
      g+=`<line x1="95" y1="300" x2="700" y2="300" stroke="var(--line)"/>`;
      for(let i=0;i<8;i++) g+=`<text x="${X(i)}" y="320" text-anchor="middle" font-size="11" fill="var(--mute)">${i+1}</text>`;
      const show=ph===2?ORG.slice(0,2):ORG;
      show.forEach(([n,c,p])=>{ let d=''; p.forEach((v,i)=>d+=(i?'L':'M')+X(i)+','+Y(v)); g+=`<path d="${d}" stroke="${c}" stroke-width="2.6" fill="none"/>`;
        const mi=p.indexOf(Math.max(...p)); g+=`<text x="${X(mi)}" y="${Y(p[mi])-8}" text-anchor="middle" font-size="11.5" fill="${c}">${n}</text>`; }); }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- secretome sources ---- */
function secsource(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Classical secretion','Signal peptide → ER → Golgi → vesicle → outside. Predictable from sequence with SignalP; the easy case.','var(--A)'],
   ['Unconventional secretion','No signal peptide, yet extracellular: FGF2, IL-1β, galectins, HMGB1. Sequence predictors call these negative, so a secretomics experiment finds proteins prediction cannot.','var(--G)'],
   ['Extracellular vesicles','Exosomes and microvesicles carry cytosolic and membrane proteins out of the cell. Markers: CD9, CD63, CD81, TSG101, ALIX. Separate EV cargo from free soluble protein, or you cannot say which you measured.','var(--T)'],
   ['Lysis contamination','Dead cells release the whole cytosol into the medium. Abundant cytosolic and nuclear proteins (GAPDH, histones, ribosomal subunits) in a secretome are the signature. Measure viability and report it.','var(--mute)'],
   ['Serum carry-over','Medium containing serum swamps the sample with albumin and bovine proteins. Serum-free conditioning or chemically defined media, plus searching against the serum species, is essential.','var(--mute)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${k[2]}">${k[0]}</text>`;
    g+=`<path d="M60,230 Q400,120 740,230" stroke="var(--line)" stroke-width="2" fill="none"/><text x="70" y="255" font-size="12" fill="var(--mute)">cell</text><text x="700" y="110" font-size="12" fill="var(--mute)">medium</text>`;
    g+=`<ellipse cx="240" cy="235" rx="150" ry="60" fill="var(--panel2)" stroke="var(--line)"/>`;
    const rnd=R.rng(31+cur*5);
    if(cur===0){ g+=`<rect x="190" y="215" width="60" height="14" rx="4" fill="var(--A)" opacity=".5"/><text x="220" y="208" text-anchor="middle" font-size="10.5" fill="var(--mute)">ER</text>`;
      for(let i=0;i<7;i++){ const p=i/7; g+=`<circle cx="${250+p*330}" cy="${230-Math.sin(p*3.1)*95}" r="7" fill="var(--A)"/>`; } }
    if(cur===1){ for(let i=0;i<6;i++){ const p=i/6; g+=`<circle cx="${280+p*300}" cy="${228-Math.sin(p*3.1)*90}" r="7" fill="var(--G)"/>`; }
      g+=`<text x="430" y="275" text-anchor="middle" font-size="12" fill="var(--G)">no signal peptide — predictors miss it</text>`; }
    if(cur===2){ for(let i=0;i<5;i++){ const x=320+i*80, y=190-i*14; g+=`<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="var(--T)" stroke-width="2.5"/><circle cx="${x-4}" cy="${y+3}" r="4" fill="var(--T)"/><circle cx="${x+5}" cy="${y-4}" r="3.5" fill="var(--T)"/>`; }
      g+=`<text x="470" y="270" text-anchor="middle" font-size="12" fill="var(--T)">cargo is inside a vesicle, not free in solution</text>`; }
    if(cur===3){ g+=`<ellipse cx="240" cy="235" rx="150" ry="60" fill="none" stroke="var(--T)" stroke-width="2" stroke-dasharray="6 5"/>`;
      for(let i=0;i<24;i++) g+=`<circle cx="${300+rnd()*420}" cy="${120+rnd()*150}" r="${3+rnd()*5}" fill="var(--mute)" opacity=".6"/>`;
      g+=`<text x="520" y="280" text-anchor="middle" font-size="12" fill="var(--mute)">whole cytosol spilled into the medium</text>`; }
    if(cur===4){ for(let i=0;i<40;i++) g+=`<circle cx="${260+rnd()*470}" cy="${100+rnd()*180}" r="${6+rnd()*14}" fill="var(--mute)" opacity=".28"/>`;
      g+=`<text x="500" y="285" text-anchor="middle" font-size="12" fill="var(--mute)">albumin and other serum proteins dominate the MS signal</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: organelle assignment from gradient profiles ---- */
function lopitLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Gradient fractions <output></output></span><input type="range" id="lf" min="3" max="8" value="8"></label>
   <label><span>Markers per organelle <output></output></span><input type="range" id="lm" min="2" max="40" value="15"></label>
   <label><span>Measurement noise <output></output></span><input type="range" id="ln" min="0.01" max="0.4" step="0.01" value="0.08"></label>
   <label><span>Proteins with dual localisation (%) <output></output></span><input type="range" id="ld" min="0" max="50" step="5" value="20"></label>
   <label><span>Assignment confidence required <output></output></span><input type="range" id="lc" min="0" max="0.95" step="0.05" value="0.5"></label>
   <button id="lr">Resample</button>
   <p class="note">400 unknown proteins are classified against organelle marker profiles by correlation, with a confidence cut. Dual-localised proteins sit between two organelles — the case a hard classifier handles worst.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="lp"></svg></div><div class="stats" id="lst"></div><div class="verdict" id="lvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='ld'?'%':''); i.addEventListener('input',f); f();});
  let seed=9;
  const paint=()=>{ const nf=+R.$('#lf',el).value, nm=+R.$('#lm',el).value, noise=+R.$('#ln',el).value, dual=+R.$('#ld',el).value/100, conf=+R.$('#lc',el).value;
    const rnd=R.rng(seed*59); const K=ORG.length;
    const prof=k=>{ const full=ORG[k][2]; const out=[]; for(let i=0;i<nf;i++) out.push(full[Math.round(i*(full.length-1)/(nf-1))]); return out; };
    const norm=v=>{ const s=v.reduce((a,b)=>a+b,0)||1; return v.map(x=>x/s); };
    const base=[]; for(let k=0;k<K;k++) base.push(norm(prof(k)));
    /* marker means estimated from noisy markers */
    const mean=[];
    for(let k=0;k<K;k++){ const acc=new Array(nf).fill(0);
      for(let m=0;m<nm;m++){ const v=base[k].map(x=>Math.max(0,x+R.gauss(rnd)*noise/nf)); const n=norm(v); n.forEach((x,i)=>acc[i]+=x); }
      mean.push(acc.map(x=>x/nm)); }
    const cos=(a,b)=>{ let s=0,sa=0,sb=0; for(let i=0;i<a.length;i++){s+=a[i]*b[i];sa+=a[i]*a[i];sb+=b[i]*b[i];} return s/Math.sqrt(sa*sb||1e-12); };
    const N=400; const pts=[]; let correct=0, assigned=0, dualAssigned=0, dualCount=0;
    for(let i=0;i<N;i++){ const k=Math.floor(rnd()*K); const isDual=rnd()<dual;
      let k2=k; if(isDual){ do{k2=Math.floor(rnd()*K);}while(k2===k); dualCount++; }
      const w=isDual?0.35+rnd()*0.3:0;
      const v=base[k].map((x,j)=>Math.max(0,(1-w)*x+w*base[k2][j]+R.gauss(rnd)*noise/nf));
      const n=norm(v);
      const sims=mean.map(m=>cos(n,m));
      const srt=sims.map((s,j)=>[s,j]).sort((a,b)=>b[0]-a[0]);
      /* softmax-style confidence: margin between best and second */
      const margin=(srt[0][0]-srt[1][0])/Math.max(1e-9,1-srt[1][0]);
      const call=margin>=conf?srt[0][1]:-1;
      if(call>=0){ assigned++; if(call===k&&!isDual) correct++; if(isDual) dualAssigned++; }
      pts.push({n,k,isDual,call,margin}); }
    const singles=pts.filter(p=>!p.isDual);
    const singleAssigned=singles.filter(p=>p.call>=0).length;
    const acc=singleAssigned?correct/singleAssigned:0;
    /* projection for display: first two fractions-weighted coordinates */
    const svg=R.$('#lp',el), W=svg.parentNode.clientWidth||520, H=280;
    const ang=j=>j/nf*6.283; const PX=p=>{ let x=0,y=0; p.forEach((v,j)=>{x+=v*Math.cos(ang(j));y+=v*Math.sin(ang(j));}); return [x,y]; };
    const all=pts.map(p=>PX(p.n)); const xs=all.map(a=>a[0]), ys=all.map(a=>a[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const SX=v=>70+(v-x0)/((x1-x0)||1)*(W-120), SY=v=>30+(v-y0)/((y1-y0)||1)*200;
    let g=`<text x="16" y="16" font-size="12" fill="var(--mute)">profiles projected to 2D · hollow = unassigned · diamond = dual-localised</text>`;
    pts.forEach((p,i)=>{ const [x,y]=all[i]; const c=p.call>=0?ORG[p.call][1]:'var(--mute)';
      if(p.isDual) g+=`<rect x="${(SX(x)-3.4).toFixed(1)}" y="${(SY(y)-3.4).toFixed(1)}" width="6.8" height="6.8" transform="rotate(45 ${SX(x).toFixed(1)} ${SY(y).toFixed(1)})" fill="${p.call>=0?c:'none'}" stroke="${c}" stroke-width="1.2" opacity=".85"/>`;
      else g+=`<circle cx="${SX(x).toFixed(1)}" cy="${SY(y).toFixed(1)}" r="3" fill="${p.call>=0?c:'none'}" stroke="${c}" stroke-width="1" opacity=".75"/>`; });
    ORG.forEach(([n,c],k)=>{ const [x,y]=PX(mean[k]); g+=`<circle cx="${SX(x)}" cy="${SY(y)}" r="7" fill="${c}" stroke="var(--panel)" stroke-width="2"/>`; });
    let lx=70; ORG.forEach(([n,c])=>{ g+=`<rect x="${lx}" y="252" width="11" height="11" rx="2" fill="${c}"/><text x="${lx+16}" y="262" font-size="11" fill="var(--mute)">${n}</text>`; lx+=Math.min(130,(W-90)/ORG.length); });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#lst',el).innerHTML=`<div class="stat"><b>${(assigned/N*100).toFixed(0)}%</b><span>proteins assigned</span></div><div class="stat"><b>${(acc*100).toFixed(0)}%</b><span>accuracy on single-localised</span></div><div class="stat"><b>${dualCount?(dualAssigned/dualCount*100).toFixed(0):0}%</b><span>of dual-localised forced into one class</span></div><div class="stat"><b>${nf}</b><span>fractions</span></div>`;
    let v='';
    if(nf<5) v+=`<b>Too few fractions.</b> With ${nf} fractions, organelles with similar density become indistinguishable — resolution comes from the number and spacing of fractions, not from deeper MS. `;
    if(nm<5) v+='<b>Too few markers.</b> The organelle reference profile is estimated from the markers; with a handful it is noisy, and every unknown inherits that noise. ';
    if(dualAssigned/Math.max(1,dualCount)>0.5&&dual>0) v+=`<b>${(dualAssigned/dualCount*100).toFixed(0)}% of dual-localised proteins were forced into a single compartment.</b> This is the central weakness of hard classification, and why Bayesian methods (TAGM, BANDLE) model mixtures and an "unknown" class explicitly rather than assigning every protein. `;
    if(conf>0.8) v+='A strict confidence cut leaves most proteins unassigned — honest, but check that the unassigned set is not systematically the biology you care about. ';
    if(!v) v=`${(acc*100).toFixed(0)}% accuracy on cleanly localised proteins. Remember the assignment is to a <i>profile</i>, not to a picture: validate key calls by imaging, and treat steady-state localisation as distinct from the trafficking route that produced it.`;
    R.$('#lvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#lr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#lp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'localization', title:'Subcellular localisation & secretomics', short:'Localisation & secretome', track:'Proteomics', color:'var(--T)', level:'Intermediate', time:'≈ 3 hours', hero:'locHero',
 tagline:'Where proteins are and where they go: sequence-based prediction, spatial proteomics by fractionation (LOPIT, organellar maps), proximity labelling, translocation analysis, and the secretome including unconventional secretion and extracellular vesicles.',
 overview:`<p>Function is positional. A protease in a lysosome is housekeeping; the same protease in the cytosol is a death signal. Cytochrome c in mitochondria runs respiration; released into the cytosol it triggers apoptosis. Expression data says how much of a protein there is; localisation data says where it can act — and <b>re</b>localisation is often the regulatory event itself.</p>
 <p>Two complementary approaches: predict from sequence, which is fast, genome-wide and systematically blind to anything without a canonical signal; or measure, by imaging, by fractionation profiling, or by proximity labelling. The secretome — what a cell releases — is the extracellular special case, with its own contamination problems.</p>`,
 objectives:['Predict signal peptides, targeting sequences and membrane topology','Interpret spatial proteomics profiles and organelle assignments','Choose between fractionation, proximity labelling and imaging','Detect translocation between conditions','Design a secretomics experiment that is not dominated by serum and lysis','Separate EV cargo from free secreted protein'],
 concepts:[
  {title:'Prediction from sequence',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Signal</th><th>Destination</th><th>Tools</th></tr></thead><tbody>
  <tr><td>N-terminal signal peptide</td><td>Secretory pathway (ER → Golgi → out)</td><td>SignalP 6, DeepSig, Phobius</td></tr>
  <tr><td>Mitochondrial presequence / chloroplast transit peptide</td><td>Mitochondria, plastid</td><td>TargetP 2, MitoFates, DeepLoc 2</td></tr>
  <tr><td>Transmembrane helices</td><td>Membrane topology, in/out orientation</td><td>DeepTMHMM, Phobius, TOPCONS</td></tr>
  <tr><td>NLS / NES</td><td>Nuclear import and export</td><td>NLStradamus, cNLS Mapper, NetNES</td></tr>
  <tr><td>C-terminal retention / anchors</td><td>KDEL (ER), PTS1 (peroxisome), GPI anchor</td><td>PredGPI, PTS1 predictor, pattern search</td></tr>
  <tr><td>Whole-sequence models</td><td>Multi-compartment prediction</td><td>DeepLoc 2.1, BUSCA, protein-language-model classifiers</td></tr></tbody></table></div>
  <ul><li>Predictors disagree on the <b>N-terminal region</b> most of all: signal peptides, transit peptides and transmembrane helices look alike. Run more than one and look at the disagreement.</li>
  <li><b>Isoforms matter</b>: alternative first exons or start codons change targeting entirely. Predict on the isoform you actually detect, not on the canonical UniProt entry.</li>
  <li>Prediction is <b>blind to unconventional secretion, dual localisation, condition-dependent trafficking and moonlighting</b>. It gives a prior, not a measurement.</li></ul>`},
  {title:'Spatial proteomics by fractionation',html:`<p>Gently lyse cells, separate organelles on a density gradient (or by differential centrifugation), quantify every protein across all fractions, and assign each protein to the compartment whose <b>profile</b> it matches. This is the LOPIT / hyperLOPIT / Dynamic Organellar Maps family.</p>
  <ul><li><b>Markers</b> — proteins of known single localisation — define each organelle's reference profile. The quality of the marker set largely determines the result.</li>
  <li><b>Classification</b>: supervised (SVM, k-NN) assigns every protein to a class; Bayesian mixture models (<b>TAGM-MAP/MCMC</b> in pRoloc, <b>BANDLE</b> for differential localisation) also model an "unknown" class and mixed localisation, which is the honest treatment for proteins in two places.</li>
  <li><b>Resolution comes from fractions.</b> Organelles with similar density co-sediment; more and better-spaced fractions separate them, as the lab shows. Deeper MS does not fix poor separation.</li>
  <li><b>What it measures</b> is steady-state distribution across a gradient, which is not the same as a microscope image and says nothing about the route taken.</li>
  <li><b>Differential localisation</b>: run the gradient in two conditions and ask which proteins moved. BANDLE and related methods give uncertainty on the movement, which matters because a shift in profile can also come from a change in organelle composition.</li></ul>`},
  {title:'Proximity labelling and imaging',html:`<ul><li><b>Proximity labelling</b> (BioID/TurboID/APEX2 targeted to a compartment) biotinylates the local proteome in living cells. Excellent for compartments that do not survive fractionation — nuclear bodies, condensates, membrane contact sites, the cytoplasmic face of an organelle — and it gives <i>sidedness</i>, which gradients do not. Needs the same control discipline as AP-MS.</li>
  <li><b>Imaging</b>: the Human Protein Atlas subcellular section provides antibody-based localisation for a large share of the proteome, with reliability scores that should be read before use. Fluorescent tagging at the endogenous locus (OpenCell and similar) avoids overexpression artefacts, which routinely mislocalise proteins.</li>
  <li><b>Cross-validate.</b> Fractionation, labelling and imaging each fail differently; agreement across two of them is much stronger than a confident score from one.</li>
  <li><b>Spatial proteomics in tissue</b> (imaging mass cytometry, Deep Visual Proteomics) answers a different question — which cells, not which compartment — and is covered in the spatial proteomics module.</li></ul>`},
  {title:'The secretome',anim:'secsource',caption:'Five things that put protein in your conditioned medium. Only two of them are secretion.',html:`<p>The secretome drives signalling, matrix remodelling and immune communication, and is the natural source of circulating biomarkers. Measuring it is mostly a contamination problem.</p>
  <ul><li><b>Serum</b> must go. Albumin and bovine serum proteins otherwise dominate; use serum-free or chemically defined conditioning, wash thoroughly, and search against the serum species so carry-over is identified rather than mis-assigned.</li>
  <li><b>Lysis</b> must be measured. Conditioning stresses cells; dead cells release the cytosol. Report viability, and flag samples where abundant cytosolic/nuclear proteins (GAPDH, histones, ribosomal subunits) rise together — that pattern is lysis, not secretion.</li>
  <li><b>Unconventional secretion</b> is real and common: FGF2, IL-1β, HMGB1, galectins and others reach the outside without a signal peptide. A secretome list filtered to SignalP-positive proteins throws these away; report both the predicted-classical and the unpredicted fractions.</li>
  <li><b>Extracellular vesicles</b>: separate EVs (ultracentrifugation, size-exclusion chromatography, density gradients) from free protein if you want to say which compartment the cargo was in. Report method and markers against the MISEV guidelines; co-isolated lipoproteins and protein aggregates are the usual confounders in plasma.</li>
  <li><b>Depth</b>: secretomes are low-input and wide-dynamic-range. Concentration, StageTip clean-up and DIA acquisition help; so does longer conditioning, at the cost of more lysis — a trade-off to measure, not assume.</li></ul>`},
  {title:'Translocation as a readout',html:`<p>Many signalling events are movements, not changes in amount: NF-κB and NFAT entering the nucleus, GLUT4 reaching the plasma membrane, cytochrome c leaving mitochondria, condensate formation and dissolution. Total-proteome measurement is blind to all of it.</p>
  <ul><li>Design with <b>paired conditions and the same fractionation</b>, and analyse movement rather than abundance.</li>
  <li>Normalise within fraction and within protein; a change in total abundance can masquerade as a shift.</li>
  <li>Use methods that give <b>uncertainty on movement</b> (BANDLE, differential profile tests with permutation), and validate the top hits by imaging.</li>
  <li>Remember an organelle can itself change — mitochondrial mass, ER expansion — shifting many profiles at once. Check whether the "translocating" set is simply that organelle's marker set.</li></ul>`}
 ],
 workflow:{title:'Localisation and secretome analysis',steps:[
  {phase:'pre',name:'Predict from sequence',tools:'SignalP 6, TargetP 2, DeepTMHMM, DeepLoc 2',in:'Proteome FASTA (right isoforms)',out:'Predicted compartments',what:'Run several predictors; record disagreements as uncertainty rather than hiding them.',cmd:'signalp6 --fastafile proteome.fasta --organism eukarya --format txt --output_dir sp_out\ndeeptmhmm --fasta proteome.fasta\n# DeepLoc for whole-sequence multi-compartment prediction'},
  {phase:'wet',name:'Fractionate or label',tools:'density gradient, differential centrifugation, BioID/APEX',in:'Cells',out:'Fractions / labelled proteomes',what:'More, well-spaced fractions give resolution; proximity labelling reaches compartments gradients cannot.',qc:'Marker proteins separate as expected on a western or by MS.'},
  {phase:'raw',name:'Quantify every fraction',tools:'TMT or DIA',in:'Fractions',out:'Protein × fraction matrix',what:'TMT multiplexing keeps all fractions in one run; DIA avoids ratio compression.'},
  {phase:'pre',name:'Normalise profiles',tools:'sum-normalisation per protein',in:'Matrix',out:'Profiles',what:'Scale each protein to sum to one across fractions so shape, not abundance, is compared.'},
  {phase:'qc',name:'Check markers',tools:'marker lists (pRolocdata, HPA)',in:'Profiles',out:'QC verdict',what:'Do marker sets form tight, separated clusters? If not, the fractionation failed.'},
  {phase:'core',name:'Assign compartments',tools:'pRoloc (TAGM), BANDLE, SVM/k-NN',in:'Profiles + markers',out:'Assignments with uncertainty',what:'Prefer models with an unknown class and mixture support over forced hard calls.',cmd:'Rscript -e \'library(pRoloc); library(pRolocdata); tagm <- tagmMapTrain(msnset); res <- tagmMapPredict(msnset, tagm); fData(res)$tagm.map.allocation[1:10]\''},
  {phase:'down',name:'Differential localisation',tools:'BANDLE, permutation tests',in:'Two conditions',out:'Translocating proteins',what:'Test movement with uncertainty; check it is not an organelle-wide change.'},
  {phase:'wet',name:'Secretome conditioning',tools:'serum-free medium, viability assay',in:'Cells',out:'Conditioned medium',what:'Wash out serum, condition for a defined time, record viability at harvest.',qc:'Viability > 90%; cytosolic marker level flagged.'},
  {phase:'core',name:'Separate EVs if needed',tools:'SEC, density gradient, ultracentrifugation',in:'Conditioned medium',out:'EV and soluble fractions',what:'Report method and EV markers per MISEV; check for lipoprotein co-isolation in plasma.'},
  {phase:'down',name:'Annotate the secretome',tools:'SignalP, UniProt, Vesiclepedia/ExoCarta',in:'Protein list',out:'Annotated secretome',what:'Split classical, unconventional and likely-lysis sets; never silently discard SignalP-negative proteins.'},
  {phase:'out',name:'Validate & report',tools:'imaging, HPA, western of fractions',in:'Key calls',out:'Report',what:'Orthogonal validation for headline claims; state method, markers, uncertainty and contamination controls.'}]},
 codeIntro:'Prediction parsing, profile classification in R with pRoloc, and a secretome contamination check that should run before any biology.',
 code:[
  {title:'Combine sequence predictors',lang:'python',code:'import pandas as pd\n\nsp  = pd.read_csv("sp_out/prediction_results.txt", sep="\\t", comment="#",\n                  names=["ID","Prediction","OTHER","SP","LIPO","TAT","TATLIPO","PILIN","CS"])\ntm  = pd.read_csv("deeptmhmm_results.tsv", sep="\\t")        # ID, n_helices\ndl  = pd.read_csv("deeploc_results.csv")                      # Protein_ID, Localizations, ...\n\nm = (sp[["ID","Prediction","SP"]].rename(columns={"Prediction":"signalp"})\n       .merge(tm, on="ID", how="outer")\n       .merge(dl.rename(columns={"Protein_ID":"ID"})[["ID","Localizations"]], on="ID", how="outer"))\n\n# the informative rows are the disagreements\nm["classical_secreted"] = (m.signalp == "SP") & (m.n_helices.fillna(0) == 0)\nconflict = m[(m.classical_secreted) & (~m.Localizations.fillna("").str.contains("Extracellular"))]\nprint(f"{m.classical_secreted.sum()} predicted classically secreted; "\n      f"{len(conflict)} of them disputed by DeepLoc - inspect these by hand")',note:'Predict on the isoforms you detect: an alternative first exon can remove the signal peptide entirely.'},
  {title:'Organelle assignment with pRoloc',lang:'r',code:'library(pRoloc); library(pRolocdata); library(MSnbase)\n\nmsn <- readMSnSet2("protein_by_fraction.csv", ecol = 2:11, fnames = 1)\nmsn <- normalise(msn, method = "sum")            # compare shape, not abundance\n\n# attach markers (known single-localisation proteins)\nfData(msn)$markers <- "unknown"\nmk <- read.csv("markers.csv")                    # accession, organelle\nidx <- match(mk$accession, featureNames(msn))\nfData(msn)$markers[idx[!is.na(idx)]] <- mk$organelle[!is.na(idx)]\n\nplot2D(msn, fcol = "markers"); addLegend(msn, fcol = "markers", cex = .7)\n\n# Bayesian mixture model: gives a posterior and an outlier (unknown) class\nparams <- tagmMcmcTrain(msn, numIter = 1000, burnin = 200, thin = 5)\nres    <- tagmMcmcProcess(params)\nmsn    <- tagmPredict(msn, params = res, probJoint = TRUE)\n\nout <- data.frame(protein = featureNames(msn),\n                  call = fData(msn)$tagm.mcmc.allocation,\n                  prob = fData(msn)$tagm.mcmc.probability,\n                  outlier = fData(msn)$tagm.mcmc.outlier)\nhead(out[order(-out$prob), ], 10)\ncat(sum(out$prob > 0.95 & out$outlier < 0.5), "confident assignments\\n")',note:'Report the posterior, not just the label. A 0.51 assignment and a 0.99 assignment should not appear the same in a results table.'},
  {title:'Secretome contamination check',lang:'r',code:'library(dplyr)\n\nsec <- read.delim("secretome_lfq.tsv")           # protein, gene, log2 LFQ per sample\n\ncyto <- c("GAPDH","ACTB","TUBB","HIST1H1C","RPL13A","RPS3","LDHA","ENO1")\nserum<- c("ALB","FETUB","APOA1","TF","SERPINA1")\n\nscore <- sec |>\n  tidyr::pivot_longer(-c(protein, gene), names_to = "sample", values_to = "lfq") |>\n  group_by(sample) |>\n  summarise(total      = sum(2^lfq, na.rm = TRUE),\n            lysis_pct  = 100 * sum(2^lfq[gene %in% cyto],  na.rm = TRUE) / total,\n            serum_pct  = 100 * sum(2^lfq[gene %in% serum], na.rm = TRUE) / total)\n\nprint(score)\nstopifnot(all(score$lysis_pct < 15))             # fail loudly, before interpreting anything',note:'Run this first. A secretome with a high cytosolic fraction is a lysate, and every downstream conclusion inherits that.'},
  {title:'Split classical from unconventional secretion',lang:'python',code:'import pandas as pd\n\nsec = pd.read_csv("secretome_hits.csv")          # gene, logFC, adj_p\nsp  = pd.read_csv("signalp_calls.csv")           # gene, signalp (SP/OTHER)\ntm  = pd.read_csv("tm_calls.csv")                # gene, n_helices\nev  = set(open("vesiclepedia_top.txt").read().split())\n\nd = sec.merge(sp, on="gene", how="left").merge(tm, on="gene", how="left")\nd["route"] = "unassigned"\nd.loc[d.signalp == "SP", "route"] = "classical"\nd.loc[(d.signalp != "SP") & (d.n_helices.fillna(0) > 0), "route"] = "membrane/shed"\nd.loc[(d.signalp != "SP") & (d.n_helices.fillna(0) == 0) & d.gene.isin(ev), "route"] = "EV-associated"\nd.loc[(d.route == "unassigned"), "route"] = "unconventional or lysis - inspect"\n\nprint(d.query("adj_p < 0.05").route.value_counts())',note:'The "unconventional or lysis" bucket is the interesting one and the dangerous one; viability data decides which.'}],
 sim:'lopitLab', simTitle:'Lab: assign proteins to compartments', simIntro:'Drop the number of fractions to three and watch distinct organelles collapse into one another — then raise the dual-localisation slider and see how many proteins a hard classifier forces into a single compartment.',
 sims:{lopitLab}, anims:{locHero,secsource},
 pitfalls:[
  {t:'Prediction treated as measurement',d:'Sequence predictors miss unconventional secretion, dual localisation and condition-dependent trafficking.'},
  {t:'Predicting on the canonical isoform',d:'Alternative starts and first exons change targeting completely.'},
  {t:'Too few gradient fractions',d:'Resolution comes from separation, not from deeper MS.'},
  {t:'Forced hard assignment',d:'Proteins in two compartments are assigned to one, with no sign of the problem in the output.'},
  {t:'Overexpression tagging',d:'Mislocalisation is common; endogenous tagging or antibody validation is safer.'},
  {t:'Secretome without viability data',d:'Lysis is indistinguishable from secretion in the protein list alone.'},
  {t:'Serum carry-over',d:'Albumin and bovine proteins swamp low-abundance secreted signals.'},
  {t:'Filtering the secretome to SignalP-positive',d:'That discards genuinely unconventionally secreted proteins by construction.'},
  {t:'EV cargo reported as soluble secretome',d:'Separate the fractions or state that you did not.'}],
 practice:{intro:'Localisation is either predicted (fast, systematically blind) or measured (slow, bias-prone). The secretome adds a contamination problem on top.',dos:['<b>Predict on the isoform you detect</b>, not the canonical entry.','<b>Run several predictors and treat disagreement as uncertainty.</b>','<b>Use enough, well-spaced gradient fractions</b> — resolution comes from separation, not depth.','<b>Prefer Bayesian assignment with an unknown class</b> (TAGM, BANDLE) over forced labels, and report the posterior.','<b>Measure viability at secretome harvest</b> and report it with the data.','<b>Use serum-free conditioning</b> and search against the serum species.','<b>Separate EV from soluble fractions</b> if the compartment matters, and report per MISEV.','<b>Cross-validate with imaging</b> for headline claims.'],donts:['<b>Don\'t filter a secretome to SignalP-positive proteins</b>; unconventional secretion is real and common.','<b>Don\'t present prediction as measurement.</b>','<b>Don\'t interpret a differential-localisation hit list dominated by one organelle\'s markers</b> as protein-specific translocation.','<b>Don\'t over-express a tagged construct and report its localisation as endogenous.</b>','<b>Don\'t forget that PNGase F converts N to D</b> (+0.984 Da) — a source of false deamidation calls.'],recovery:[{s:'Secretome rich in GAPDH, histones and ribosomal proteins',c:'Lysis during conditioning.',f:'Report viability; shorten conditioning or improve culture conditions. The dataset is a lysate until shown otherwise.'},{s:'Organelles do not separate in the gradient',c:'Too few fractions or inadequate separation.',f:'Add fractions and check marker profiles before running the full MS experiment.'},{s:'Most proteins assigned with low posterior probability',c:'Honest uncertainty, often from poor separation or few markers.',f:'Report the unassigned set as a result; add markers and fractions rather than lowering the threshold.'},{s:'Albumin dominates the secretome',c:'Serum carry-over.',f:'Wash thoroughly, condition in serum-free medium, and search against the serum species so it is identified rather than mis-assigned.'}],rules:'<b>Viability for secretomes, fraction count for gradients, posterior probability for assignments.</b>'},
 quiz:[
  {q:'What does a LOPIT-style experiment actually measure?',o:['A microscope image of each protein','Each protein’s steady-state distribution across gradient fractions, matched to marker profiles','The trafficking route taken','Protein half-life'],a:1,why:'It is a profile-matching assignment, not an image, and says nothing about route.'},
  {q:'Increasing MS depth does not improve organelle resolution because:',o:['MS is too slow','Resolution comes from how well the fractionation separates compartments','Markers are limiting','Normalisation removes it'],a:1,why:'Co-sedimenting organelles have indistinguishable profiles however deeply you sequence them.'},
  {q:'FGF2 and IL-1β are extracellular but SignalP-negative. This is:',o:['A prediction error','Unconventional (non-classical) secretion','Lysis contamination','An EV artefact'],a:1,why:'Which is why filtering a secretome to SignalP-positive proteins is wrong.'},
  {q:'A conditioned-medium sample is rich in GAPDH, histones and ribosomal proteins. Most likely:',o:['Active secretion of those proteins','Cell lysis during conditioning','EV cargo','Serum carry-over'],a:1,why:'That co-rising pattern is the signature of lysis; viability data confirms it.'},
  {q:'Why do Bayesian methods like TAGM and BANDLE include an outlier/unknown class?',o:['To speed up fitting','Because many proteins are dual-localised or fit no marker profile, and forcing them into a class is misleading','To handle missing values','To correct batch effects'],a:1,why:'Honest uncertainty beats a confident wrong label.'},
  {q:'Which approach best reaches a condensate or a membrane contact site?',o:['Density gradient fractionation','Proximity labelling in living cells','Signal peptide prediction','Serum-free conditioning'],a:1,why:'Those structures do not survive fractionation as discrete particles.'},
  {q:'Many proteins "translocate" between conditions, and they are mostly mitochondrial markers. First thing to check?',o:['Publish the list','Whether mitochondrial mass or gradient behaviour changed, shifting the whole organelle','Increase replicates','Lower the FDR'],a:1,why:'An organelle-wide shift is not protein-specific translocation.'},
  {q:'Reporting EV data should follow:',o:['MIAME','MISEV guidelines with markers and isolation method stated','MIQE','FAIR only'],a:1,why:'MISEV sets the minimum reporting requirements for EV experiments.'}],
 resources:[
  {t:'SignalP 6 / DTU Health Tech services',u:'https://services.healthtech.dtu.dk/',d:'signal peptide, targeting and topology prediction'},
  {t:'DeepLoc 2',u:'https://services.healthtech.dtu.dk/services/DeepLoc-2.0/',d:'multi-compartment localisation prediction'},
  {t:'pRoloc / pRolocGUI',u:'https://bioconductor.org/packages/pRoloc/',d:'spatial proteomics classification including TAGM'},
  {t:'BANDLE',u:'https://bioconductor.org/packages/bandle/',d:'Bayesian differential localisation between conditions'},
  {t:'Human Protein Atlas — subcellular',u:'https://www.proteinatlas.org/humanproteome/subcellular',d:'imaging-based localisation with reliability scores'},
  {t:'OpenCell',u:'https://opencell.czbiohub.org/',d:'endogenous tagging, imaging and interactions'},
  {t:'MISEV guidelines',u:'https://www.isev.org/misev',d:'minimal information for studies of extracellular vesicles'},
  {t:'Vesiclepedia / ExoCarta',u:'http://www.microvesicles.org/',d:'EV cargo databases'},
  {t:'UniProt subcellular location',u:'https://www.uniprot.org/',d:'curated localisation evidence per protein'}]
});
})();
