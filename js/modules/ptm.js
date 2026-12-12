/* Module: PTM proteomics in depth */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';
const erf=x=>{ const s=Math.sign(x); x=Math.abs(x); const t=1/(1+0.3275911*x); const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x); return s*y; };
const p2=z=>1-erf(Math.abs(z)/Math.SQRT2);

/* ---- hero: IMAC enrichment ---- */
function imac(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const rnd=R.rng(17); let t=0;
  const peps=Array.from({length:60},(_,i)=>({x:40+rnd()*300,y:70+rnd()*230,ph:i%10===0,cap:false,vx:(rnd()-.5)*0.05,vy:(rnd()-.5)*0.05}));
  const beads=[[520,130],[600,200],[520,270],[680,120],[690,280]];
  const draw=()=>{ const ph=(t%9000)/9000; let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${ph<0.45?'Fewer than 1 in 100 peptides is phosphorylated':ph<0.8?'Fe³⁺-IMAC / TiO₂ beads bind the phosphate group':'Wash away the rest, elute: > 90% phosphopeptides'}</text>`;
    g+=`<rect x="30" y="55" width="330" height="260" rx="14" fill="var(--panel2)" stroke="var(--line)"/><text x="195" y="335" text-anchor="middle" font-size="12.5" fill="var(--mute)">tryptic digest</text>`;
    beads.forEach(([x,y])=>{ g+=`<circle cx="${x}" cy="${y}" r="34" fill="color-mix(in srgb,var(--G) 25%,var(--bg))" stroke="var(--G)" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" fill="var(--ink)" font-weight="700">Fe³⁺</text>`; });
    peps.forEach((p,i)=>{ if(p.ph&&ph>0.45){ const b=beads[(i/10)%beads.length]; const k=Math.min(1,(ph-0.45)*4); const a=i*0.9; const tx=b[0]+Math.cos(a)*44, ty=b[1]+Math.sin(a)*44; p.dx=p.x+(tx-p.x)*k; p.dy=p.y+(ty-p.y)*k; }
      else { p.x+=p.vx*16; p.y+=p.vy*16; if(p.x<40||p.x>340)p.vx*=-1; if(p.y<65||p.y>305)p.vy*=-1; p.dx=p.x; p.dy=p.y; }
      if(!p.ph&&ph>0.8) return; g+=`<rect x="${p.dx}" y="${p.dy}" width="22" height="7" rx="3.5" fill="${p.ph?'var(--T)':'var(--C)'}" opacity="${p.ph?1:.5}"/>${p.ph?`<circle cx="${p.dx+22}" cy="${p.dy+3.5}" r="5" fill="var(--T)"/><text x="${p.dx+22}" y="${p.dy+7}" text-anchor="middle" font-size="7.5" fill="#fff" font-weight="700">P</text>`:''}`; });
    g+=`<text x="430" y="340" font-size="12.5" fill="var(--mute)">anti-K-ε-GG (ubiquitin) and anti-acetyl-K antibodies work the same way</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- site localisation score ---- */
function locscore(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs">
   <label><span>Site-determining ions possible <output id="lno"></output></span><input type="range" id="ln" min="1" max="12" value="6"></label>
   <label><span>Matched for site A (S5) <output id="lao"></output></span><input type="range" id="la" min="0" max="12" value="5"></label>
   <label><span>Matched for site B (T8) <output id="lbo"></output></span><input type="range" id="lb" min="0" max="12" value="1"></label>
   <label><span>Chance of a random match per ion <output id="lpo"></output></span><input type="range" id="lp" min="0.02" max="0.3" step="0.01" value="0.08"></label>
   <p class="note">Like Ascore/ptmRS: each candidate site predicts its own site-determining ions. Score = −10·log₁₀ P(matching this many by chance); probabilities come from normalising the scores across candidates.</p></div>
   <div><div class="fig" style="min-height:220px"><svg id="lp2"></svg></div><div class="verdict" id="lv"></div></div></div>`);
  const binTail=(n,k,p)=>{ let s=0; for(let i=k;i<=n;i++){ let c=1; for(let j=0;j<i;j++) c=c*(n-j)/(j+1); s+=c*Math.pow(p,i)*Math.pow(1-p,n-i); } return Math.max(1e-30,s); };
  const paint=()=>{ const n=+R.$('#ln',el).value; let a=Math.min(n,+R.$('#la',el).value), b=Math.min(n,+R.$('#lb',el).value); const p=+R.$('#lp',el).value;
    R.$('#lno',el).textContent=n; R.$('#lao',el).textContent=a; R.$('#lbo',el).textContent=b; R.$('#lpo',el).textContent=Math.round(p*100)+'%';
    const sA=-10*Math.log10(binTail(n,a,p)), sB=-10*Math.log10(binTail(n,b,p)); const eA=Math.pow(10,sA/10), eB=Math.pow(10,sB/10); const pA=eA/(eA+eB), pB=1-pA;
    const svg=R.$('#lp2',el), W=svg.parentNode.clientWidth||500, H=220; const bw=(W-200);
    let g=`<text x="10" y="18" font-size="12.5" fill="var(--mute)">Localisation probability</text>`;
    [['Site A · S5',pA,sA,'var(--A)'],['Site B · T8',pB,sB,'var(--G)']].forEach(([n2,pp,s,c],i)=>{ const y=50+i*70; g+=`<text x="10" y="${y+18}" font-size="14" font-weight="600" fill="var(--ink)">${n2}</text><rect x="110" y="${y}" width="${bw}" height="28" rx="6" fill="var(--panel2)"/><rect x="110" y="${y}" width="${bw*pp}" height="28" rx="6" fill="${c}"/><text x="${118+bw}" y="${y+19}" font-size="14" font-weight="700" fill="var(--ink)">${(pp*100).toFixed(pp>0.999?2:1)}%</text><text x="110" y="${y+46}" font-size="12" fill="var(--mute)">score ${s.toFixed(1)}</text>`; });
    g+=`<line x1="${110+bw*0.75}" x2="${110+bw*0.75}" y1="40" y2="190" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${110+bw*0.75}" y="206" text-anchor="middle" font-size="12" fill="var(--ink)">class I ≥ 0.75</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#lv',el).innerHTML=Math.max(pA,pB)>=0.75?`<b>Localised to ${pA>pB?'S5':'T8'}</b> (class I). Report the site with its probability.`:`<b>Ambiguous.</b> Report the phosphopeptide with "S5 or T8", not a specific site. Too few distinguishing ions were observed — common when candidate sites are adjacent.`; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#lp2',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: kinase activity (KSEA) ---- */
const KIN=['ERK1/2','AKT1','mTOR','CDK1','CK2','PKA','ATM/ATR','AURKA'];
const SCEN={none:{n:'No treatment (noise only)',fx:{}},mek:{n:'MEK inhibitor (trametinib)',fx:{'ERK1/2':-1.6}},pi3k:{n:'PI3K inhibitor',fx:{AKT1:-1.4,mTOR:-1.0}},mit:{n:'Mitotic arrest (nocodazole)',fx:{CDK1:1.5,AURKA:1.2}},dna:{n:'DNA damage (etoposide)',fx:{'ATM/ATR':1.4}},camp:{n:'Forskolin (cAMP up)',fx:{PKA:1.5}}};
function kseaLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label>Experiment<select id="ks">${Object.entries(SCEN).map(([k,s])=>`<option value="${k}" ${k==='mek'?'selected':''}>${s.n}</option>`).join('')}</select></label>
   <label><span>Measurement noise (SD of log2FC) <output></output></span><input type="range" id="kn" min="0.2" max="1.5" step="0.05" value="0.5"></label>
   <label><span>Minimum substrates per kinase <output></output></span><input type="range" id="km" min="1" max="15" value="5"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="kp" checked style="min-height:0;width:18px;height:18px"> Normalise sites to protein abundance</label>
   <button id="kr">New replicate data</button>
   <p class="note">3,000 phosphosites; ~250 have a known upstream kinase (as in PhosphoSitePlus). In this experiment the treatment also raises the abundance of CK2's substrate proteins — watch CK2 when normalisation is off. KSEA z = (mean substrate FC − mean of all) × √m / SD(all).</p></div>
   <div><div class="fig" style="min-height:320px"><svg id="kp2"></svg></div><div class="verdict" id="kv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  let seed=2;
  const paint=()=>{ const sc=SCEN[R.$('#ks',el).value], sd=+R.$('#kn',el).value, minS=+R.$('#km',el).value, norm=R.$('#kp',el).checked; const rnd=R.rng(seed*13+7);
    const sizes={'ERK1/2':40,AKT1:30,mTOR:18,CDK1:45,CK2:50,PKA:28,'ATM/ATR':22,AURKA:9};
    const sites=[]; KIN.forEach(k=>{ for(let i=0;i<sizes[k];i++) sites.push({k,eff:sc.fx[k]||0,prot:k==='CK2'&&R.$('#ks',el).value!=='none'?0.9:0}); }); while(sites.length<3000) sites.push({k:null,eff:0,prot:0});
    sites.forEach(s=>{ const protFC=s.prot+R.gauss(rnd)*0.15; const siteFC=s.eff*(0.6+rnd()*0.6)+protFC+R.gauss(rnd)*sd; s.fc=norm?siteFC-protFC:siteFC; });
    const all=sites.map(s=>s.fc); const mu=all.reduce((a,b)=>a+b,0)/all.length; const sdA=Math.sqrt(all.reduce((a,b)=>a+(b-mu)**2,0)/all.length);
    const res=KIN.map(k=>{ const sub=sites.filter(s=>s.k===k).map(s=>s.fc); const m=sub.length; const z=(sub.reduce((a,b)=>a+b,0)/m-mu)*Math.sqrt(m)/sdA; return {k,m,z,p:p2(z)}; }).filter(r=>r.m>=minS);
    const q=R.bh(res.map(r=>r.p)); res.forEach((r,i)=>r.q=q[i]);
    const svg=R.$('#kp2',el), W=svg.parentNode.clientWidth||520, H=320, ml=80, mid=ml+(W-ml-20)/2; const zx=Math.max(6,...res.map(r=>Math.abs(r.z))); const X=z=>mid+z/zx*(W-ml-20)/2;
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Kinase activity z-score (← inhibited · activated →)</text><line x1="${mid}" x2="${mid}" y1="24" y2="${H-22}" stroke="var(--line)"/>`;
    [-1.96,1.96].forEach(z=>g+=`<line x1="${X(z)}" x2="${X(z)}" y1="24" y2="${H-22}" stroke="var(--line)" stroke-dasharray="3 3"/>`);
    const bh=(H-50)/Math.max(1,res.length);
    res.forEach((r,i)=>{ const y=28+i*bh; const sig=r.q<0.05; g+=`<text x="${ml-8}" y="${y+bh/2+4}" text-anchor="end" font-size="13" fill="var(--ink)" font-weight="${sig?700:400}">${r.k}</text><rect x="${Math.min(X(0),X(r.z))}" y="${y+4}" width="${Math.abs(X(r.z)-X(0))}" height="${bh-10}" rx="4" fill="${!sig?'var(--line)':r.z>0?'var(--T)':'var(--C)'}"/><text x="${r.z>=0?X(0)-6:X(0)+6}" y="${y+bh/2+4}" text-anchor="${r.z>=0?'end':'start'}" font-size="11.5" fill="var(--mute)">m=${r.m}${sig?' · q='+(r.q<0.001?'<0.001':r.q.toFixed(3)):''}</text>`; });
    g+=`<text x="${W-20}" y="${H-6}" text-anchor="end" font-size="12" fill="var(--mute)">dashed: |z| = 1.96; coloured bars: FDR &lt; 5%</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const sig=res.filter(r=>r.q<0.05).map(r=>r.k); const truth=Object.keys(sc.fx); const ck2=res.find(r=>r.k==='CK2');
    let v=`Significant: ${sig.length?sig.join(', '):'none'}. Expected from biology: ${truth.length?truth.join(', '):'none'}. `;
    if(!norm&&ck2&&ck2.q<0.05) v+='<b>CK2 is a false call:</b> its substrate proteins went up in abundance, so their phosphosites rose without any change in kinase activity. Normalising to the proteome removes it. ';
    if(sd>1.0) v+='With noisy data only kinases with many substrates reach significance — the √m term rewards substrate count. ';
    if(res.length<KIN.length) v+='Kinases with fewer substrates than your minimum are not tested at all; small substrate sets give unstable scores.';
    R.$('#kv',el).innerHTML=v; };
  R.$$('input,select',el).forEach(i=>i.addEventListener('input',paint)); R.$('#kr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#kp2',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'ptm', title:'PTM proteomics in depth', short:'PTM proteomics', track:'Proteomics & metabolomics', color:'var(--T)', level:'Advanced', time:'≈ 5 hours', hero:'imac',
 tagline:'Phosphorylation, ubiquitination, acetylation and glycosylation by mass spectrometry: enrichment, site localisation, site-level statistics normalised to protein, and inferring which kinases are active.',
 overview:`<p>Post-translational modifications switch proteins on and off within seconds, far faster than transcription. A phosphoproteome reports <b>signalling activity</b>: which kinases are firing after a drug, which pathways drive resistance. Modern workflows quantify 20,000–50,000 phosphosites per sample.</p>
 <p>This module assumes the LC-MS proteomics module (digestion, DDA/DIA, FDR, b/y ions). It adds what is specific to PTMs: enrichment chemistry, the localisation problem, site-centric data structures, normalisation against protein abundance, and kinase-activity inference — relevant, for example, to drug-response studies such as antifungal treatment in <i>Candida auris</i>.</p>`,
 objectives:['Choose an enrichment strategy for phospho, ubiquitin, acetyl and glyco PTMs','Search data with variable modifications without exploding the search space','Explain site localisation scores and class I sites','Build a site-level matrix and normalise sites to protein abundance','Infer kinase activity with KSEA and related methods','Interpret motifs, stoichiometry and multiply-phosphorylated peptides'],
 concepts:[
  {title:'Which PTM, which enrichment',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>PTM</th><th>Mass shift</th><th>Enrichment</th><th>Typical depth</th></tr></thead><tbody>
  <tr><td>Phosphorylation (S/T/Y)</td><td>+79.966 Da</td><td>Fe³⁺-IMAC, TiO₂, Zr-IMAC; anti-pY antibodies for tyrosine</td><td>20–50k sites</td></tr>
  <tr><td>Ubiquitination (K)</td><td>+114.043 (GlyGly remnant)</td><td>Anti-K-ε-GG antibody</td><td>10–30k sites</td></tr>
  <tr><td>Acetylation (K)</td><td>+42.011</td><td>Anti-acetyl-lysine antibody</td><td>5–15k sites</td></tr>
  <tr><td>N-glycosylation (N-x-S/T)</td><td>Glycan-dependent</td><td>HILIC, lectins; deglycosylation with PNGase F (N→D, +0.984)</td><td>Thousands of glycopeptides</td></tr>
  <tr><td>Methylation, citrullination, SUMO, lipidation…</td><td>Various</td><td>Antibodies, chemical probes</td><td>Hundreds to thousands</td></tr></tbody></table></div>
  <p>Start from 0.2–2 mg protein for phospho (much less with automated micro-IMAC). Lyse with phosphatase/deubiquitinase inhibitors and keep an unenriched aliquot for the proteome — you will need it for normalisation. Beware chemical artefacts: iodoacetamide over-alkylation creates a +114 Da shift on lysine that mimics GlyGly; use chloroacetamide for ubiquitin work.</p>`},
  {title:'Searching for modifications',html:`<p>Each variable modification multiplies the candidate peptidoforms. A peptide with five S/T/Y and up to three phosphates has dozens of isoforms; adding oxidation and N-terminal acetylation multiplies again. Keep the search focused: phospho(STY) + oxidation(M) + protein N-term acetyl, ≤ 3 variable mods per peptide.</p>
  <ul><li><b>DDA</b>: MaxQuant (site tables in <code>Phospho (STY)Sites.txt</code>), FragPipe/MSFragger with PTMProphet, Sage.</li>
  <li><b>DIA</b>: DIA-NN with <code>--var-mod UniMod:21,79.966331,STY --peptidoforms</code> and a predicted library; Spectronaut PTM workflow. DIA gives far more complete site quantification across samples.</li>
  <li><b>Diagnostic features</b>: neutral loss of H₃PO₄ (−98 Da) dominates CID spectra of pS/pT; HCD keeps more backbone fragments; EThcD helps labile PTMs and glycopeptides.</li></ul>`},
  {title:'Site localisation',anim:'locscore',caption:'Two candidate sites compete. Only ions that differ between them count; move the sliders to see when a site becomes class I.',html:`<p>Identification answers "which peptide, how many phosphates"; <b>localisation</b> answers "on which residue". Algorithms (Ascore, ptmRS/phosphoRS, PTMProphet, MaxQuant PTM score, DIA-NN's PTM q-values and site confidence) score each candidate placement by its unique fragment ions and convert scores to probabilities. Conventions:</p>
  <ul><li><b>Class I</b> sites: localisation probability ≥ 0.75 (and score difference ≥ 5 in MaxQuant). Many studies analyse only these.</li>
  <li>Report ambiguous cases as a peptide-level or "site group" result, not as a specific residue.</li>
  <li>Try the fragment-ion lab in the LC-MS module to see which ions are site-determining for a real peptide.</li></ul>`},
  {title:'Site-level data and normalisation',html:`<p>Data structures change: a <b>site</b> (protein + residue + multiplicity) may be measured by several peptides (missed cleavages, other modifications, single vs double phosphorylation). Collapse peptides to sites (e.g. PhosR, the <code>sitereport</code> in recent DIA-NN, MaxQuant's ___1/___2/___3 multiplicity columns), keeping multiplicity in mind.</p>
  <p><b>Normalise to protein.</b> If a protein doubles and its site doubles, the fraction phosphorylated (stoichiometry) is unchanged. Fit site log-intensity with the protein log-intensity as a covariate, or subtract protein log2FC from site log2FC. The KSEA lab shows how skipping this invents kinase activity.</p>
  <p>Then the statistics follow the proteomics module: filter sites quantified in enough samples, impute carefully (missingness is high for low-stoichiometry sites), and test with limma with BH correction.</p>`},
  {title:'From sites to signalling',html:`<ul><li><b>Kinase–substrate enrichment (KSEA)</b>: average fold change of a kinase's known substrates (PhosphoSitePlus, SIGNOR) compared with all sites → z-score of inferred activity. The lab implements it.</li>
  <li><b>Motif-based inference</b>: the Kinase Library (sequence specificity of ~300 Ser/Thr and ~90 Tyr kinases) scores every site, not only annotated ones — most sites have no known kinase.</li>
  <li><b>Alternatives</b>: PhosR kinase–substrate scoring, RoKAI (network-refined KSEA), PTM-SEA (signature sets), decoupler with kinase networks.</li>
  <li><b>Motif discovery</b>: enriched linear motifs (e.g. R-x-x-pS for basophilic kinases, pS-P for proline-directed CDKs/MAPKs) with MoMo or rmotifx.</li>
  <li><b>Function</b>: PhosphoSitePlus and functional-score resources prioritise sites known to regulate activity, localisation or interactions; map sites onto structures (AlphaFold) and domains to reason about mechanism.</li></ul>`}
 ],
 workflow:{title:'Phosphoproteomics: lysate to kinase activity',steps:[
  {phase:'wet',name:'Lyse with inhibitors',tools:'SDC/urea + phosphatase inhibitors',in:'Cells / tissue',out:'Lysate',what:'Fast, denaturing lysis that freezes the PTM state; record time after treatment precisely.'},
  {phase:'wet',name:'Digest',tools:'Trypsin/Lys-C',in:'Lysate',out:'Peptides',what:'Reduce, alkylate (chloroacetamide), digest; desalt. Keep ~5% for the proteome.'},
  {phase:'wet',name:'Enrich PTM peptides',tools:'Fe-IMAC, TiO₂, K-ε-GG',in:'Peptides',out:'Phosphopeptides',what:'Bind, wash, elute modified peptides; optionally TMT-label before enrichment.',qc:'Enrichment specificity > 80–90% (fraction of identified peptides that are phosphorylated).'},
  {phase:'raw',name:'LC-MS/MS (DIA)',tools:'Orbitrap Astral, timsTOF',in:'Phosphopeptides',out:'Raw files',what:'Acquire phospho and proteome samples with matched methods.'},
  {phase:'core',name:'Search with PTMs',tools:'DIA-NN, Spectronaut, FragPipe',in:'Raw files',out:'Precursor report',what:'Variable phospho(STY), peptidoform scoring, 1% FDR, site localisation.',cmd:'diann --f *.raw --fasta human.fasta --fasta-search --predictor --gen-spec-lib \\\n  --cut K*,R* --missed-cleavages 1 --unimod4 --var-mods 3 \\\n  --var-mod UniMod:35,15.994915,M --var-mod UniMod:21,79.966331,STY \\\n  --peptidoforms --qvalue 0.01 --threads 16 --out phospho_report.tsv'},
  {phase:'qc',name:'Localisation filter',tools:'site probability',in:'Precursor report',out:'Class I sites',what:'Keep site assignments with probability ≥ 0.75; flag ambiguous groups.'},
  {phase:'pre',name:'Collapse to sites',tools:'PhosR, DIA-NN site report',in:'Class I sites',out:'Site × sample matrix',what:'Combine peptidoforms into sites with multiplicity; log2 transform and normalise.'},
  {phase:'pre',name:'Normalise to protein',tools:'proteome data, limma covariate',in:'Site × sample matrix',out:'Stoichiometry-aware matrix',what:'Correct site changes for protein abundance changes.'},
  {phase:'core',name:'Differential sites',tools:'limma, MSstatsPTM',in:'Stoichiometry-aware matrix',out:'Site results',what:'Moderated tests per site; BH correction.'},
  {phase:'down',name:'Kinase activity',tools:'KSEA, Kinase Library, PhosR',in:'Site results',out:'Kinase z-scores',what:'Infer activated and inhibited kinases from substrate changes or motifs.'},
  {phase:'out',name:'Pathways & mechanism',tools:'PhosphoSitePlus, STRING, AlphaFold',in:'Kinase z-scores',out:'Signalling model',what:'Connect kinases and regulated sites into pathways; prioritise functional sites; validate (Western, inhibitors, mutants).'}]},
 codeIntro:'R for site-level analysis. MSstatsPTM implements protein-adjusted site models; the snippets below show the logic with limma.',
 code:[
  {title:'Site matrix from a MaxQuant Phospho (STY) table',lang:'r',code:'library(dplyr); library(tidyr); library(limma)\nst <- read.delim("Phospho (STY)Sites.txt") |>\n  filter(Localization.prob >= 0.75, Reverse != "+", Potential.contaminant != "+")\n# expand multiplicity columns ___1, ___2, ___3 into separate rows\ncols <- grep("^Intensity\\\\..*___[123]$", names(st), value = TRUE)\nlong <- st |> select(id, Proteins, Amino.acid, Position, all_of(cols)) |>\n  pivot_longer(all_of(cols), names_to = c("sample", "mult"), names_pattern = "Intensity\\\\.(.*)___(\\\\d)") |>\n  filter(value > 0) |>\n  mutate(site = paste0(Proteins, "_", Amino.acid, Position, "_", mult))\nmat <- long |> select(site, sample, value) |> pivot_wider(names_from = sample, values_from = value)\nM <- log2(as.matrix(mat[, -1])); rownames(M) <- mat$site'},
  {title:'Normalise to protein and test',lang:'r',code:'# prot: protein log2 matrix with the same samples; map each site to its protein\nprot_of_site <- sub("_.*", "", rownames(M))\nP <- prot[prot_of_site, colnames(M)]\nM_adj <- M - P                         # site relative to its protein (stoichiometry proxy)\n\ndesign <- model.matrix(~ 0 + group, meta); colnames(design) <- levels(meta$group)\nfit <- eBayes(contrasts.fit(lmFit(M_adj, design), makeContrasts(drug - ctrl, levels = design)))\nsites <- topTable(fit, number = Inf, adjust.method = "BH")'},
  {title:'KSEA by hand in R',lang:'r',code:'# ks: data frame of kinase, substrate_site (from PhosphoSitePlus)\nfc <- setNames(sites$logFC, rownames(sites))\nmu <- mean(fc); s <- sd(fc)\nksea <- ks |> filter(substrate_site %in% names(fc)) |>\n  group_by(kinase) |>\n  summarise(m = n(), mean_fc = mean(fc[substrate_site])) |>\n  filter(m >= 5) |>\n  mutate(z = (mean_fc - mu) * sqrt(m) / s,\n         p = 2 * pnorm(-abs(z)), q = p.adjust(p, "BH")) |>\n  arrange(z)\nksea'},
  {title:'Motif-centred sequence windows in Python',lang:'python',code:'from Bio import SeqIO\nprot = {r.id.split("|")[1]: str(r.seq) for r in SeqIO.parse("human.fasta", "fasta")}\n\ndef window(acc, pos, flank=7):\n    s = prot[acc]; i = pos - 1\n    left = s[max(0, i - flank):i].rjust(flank, "_")\n    right = s[i + 1:i + 1 + flank].ljust(flank, "_")\n    return left + s[i].lower() + right\n\nprint(window("P28482", 187))   # ERK2 Y187 in the TEY activation loop'}],
 sim:'kseaLab', simTitle:'Lab: infer kinase activity from a phosphoproteome', simIntro:'Pick a drug treatment. The app simulates 3,000 phosphosites, of which some are known substrates of eight kinases, and computes KSEA z-scores with FDR. Increase the noise, change the minimum substrate count, and switch off protein normalisation to see a false kinase appear.',
 sims:{kseaLab}, anims:{imac,locscore},
 pitfalls:[
  {t:'No proteome measured',d:'Without protein abundance you cannot separate stoichiometry from expression changes.'},
  {t:'Reporting unlocalised sites',d:'Filter on localisation probability and present ambiguous cases honestly.'},
  {t:'Phosphatase activity during lysis',d:'Seconds at room temperature change the phosphoproteome. Lyse hot or with inhibitors, immediately.'},
  {t:'Kinase annotations are sparse and biased',d:'Most sites have no known kinase, and well-studied kinases dominate databases. Complement KSEA with motif-based methods.'},
  {t:'Multiplicity confusion',d:'Singly and doubly phosphorylated forms of a peptide are different species; do not sum them blindly.'},
  {t:'Alkylation artefacts',d:'Iodoacetamide can create GlyGly-like +114 Da shifts on lysine; use chloroacetamide for ubiquitin studies.'}],
 practice:{intro:'Modification analysis adds two problems to proteomics: the site must be localised within the peptide, and the measurement must be separated from the change in the underlying protein.',dos:['<b>Always normalise modified peptide abundance to the protein abundance</b> measured in a parallel unenriched run. A doubled phosphopeptide on a doubled protein is not a signalling event.','<b>Report a localisation score</b> (Ascore, ptmRS, PTM-Shepherd) for every site, and state the threshold used.','<b>Use fragmentation that retains labile modifications</b> — EThcD or stepped collision energy for phospho, O-GlcNAc and ADP-ribose.','<b>Enrich appropriately and report the method</b>: IMAC/TiO₂ for phospho, diGly antibody for ubiquitin, pan-acetyl antibodies for acetylation. Each has its own bias.','<b>Quantify at the site level, not the peptide level</b>, and aggregate peptidoforms of the same site explicitly.','<b>Use kinase-substrate or enzyme-substrate enrichment (KSEA, KEA3) as a hypothesis generator</b>, and state that the underlying databases are heavily biased toward well-studied kinases.','<b>Include phosphatase inhibitors</b> and quench rapidly; phosphorylation changes within seconds of lysis.','<b>Check motif enrichment</b> under your regulated sites as a sanity check that the biology is coherent.'],donts:['<b>Don\'t report a site without localisation evidence.</b> \'S/T-containing peptide is phosphorylated\' is a different claim from \'Ser473 is phosphorylated\'.','<b>Don\'t interpret a phosphosite change without the protein-level measurement.</b>','<b>Don\'t assume occupancy.</b> Enrichment-based methods give relative abundance; stoichiometry needs a dedicated approach.','<b>Don\'t attribute a site to a kinase from a motif alone</b> — motifs are shared across kinase families.','<b>Don\'t use CID/HCD alone</b> and then report confident localisation of labile marks.','<b>Don\'t ignore that most annotated sites have no known function</b>; the databases are a record of detection, not of regulation.','<b>Don\'t compare phosphoproteomes processed with different enrichment chemistries</b> as if the coverage were the same.'],recovery:[{s:'Phosphosite changes mirror protein-level changes exactly',c:'You are measuring protein abundance, not phosphorylation.',f:'Normalise to the protein; report the residual. Often the regulated set shrinks dramatically, which is the honest result.'},{s:'Low localisation confidence for most sites',c:'Insufficient fragment-ion coverage, typically from HCD on labile marks.',f:'Add EThcD or stepped energy; report ambiguous sites as site-groups rather than assigning one residue.'},{s:'Very few phosphopeptides recovered',c:'Enrichment failure, insufficient starting material, or phosphatase activity during lysis.',f:'Check enrichment specificity (should be >80–90% phosphopeptides); add inhibitors and snap-freeze.'},{s:'KSEA points to a kinase with no biological plausibility',c:'Database bias toward heavily studied kinases plus shared motifs.',f:'Check how many substrates drove the call and whether the kinase is expressed; validate with an inhibitor or a kinase-dead mutant.'},{s:'Serine-rich regions dominate the site list',c:'Normal — S is the most common phosphoacceptor — but also a sign of ambiguous localisation in low-complexity regions.',f:'Check the localisation score distribution by residue type and by sequence complexity.'}],rules:'<b>A PTM result has three parts:</b> the site (with a localisation score), the change relative to the protein, and the enzyme hypothesis — in that order of reliability.'},
 quiz:[
  {q:'Why is enrichment necessary for phosphoproteomics?',o:['Phosphopeptides do not ionise','Phosphopeptides are a tiny fraction of the digest and are masked by unmodified peptides','Trypsin cannot cut them','DIA cannot detect them'],a:1,why:'Often < 1% of peptides; enrichment raises them to > 80–90%.'},
  {q:'What does a localisation probability of 0.55 for S5 mean?',o:['The peptide is 55% phosphorylated','The phosphate is probably, but not confidently, on S5 — report as ambiguous','55% of samples contain it','The FDR is 45%'],a:1,why:'Class I requires ≥ 0.75; ambiguous sites should not be reported as specific residues.'},
  {q:'A site rises 2-fold and its protein rises 2-fold. What changed?',o:['Kinase activity doubled','Probably protein abundance, not phosphorylation stoichiometry','The site was mis-localised','Nothing was measured'],a:1,why:'Normalise to protein to estimate occupancy changes.'},
  {q:'What does the √m term in KSEA do?',o:['Penalises large kinases','Converts a mean difference into a z-score that grows with the number of substrates measured','Normalises to protein','Corrects for FDR'],a:1,why:'The standard error of a mean shrinks with √m.'},
  {q:'Which mass shift marks a ubiquitination site after tryptic digestion?',o:['+79.966 Da on S','+114.043 Da on K (GlyGly)','+42.011 Da on K','+15.995 Da on M'],a:1,why:'Trypsin leaves the C-terminal Gly-Gly of ubiquitin on the modified lysine.'},
  {q:'Most phosphosites have no annotated kinase. How can you still infer kinases?',o:['Ignore them','Score each site\'s sequence motif against kinase specificity profiles (e.g. the Kinase Library)','Use RNA-seq','Count peptides'],a:1,why:'Motif-based methods use the sequence window around every site.'}],
 resources:[
  {t:'PhosphoSitePlus',u:'https://www.phosphosite.org/',d:'curated sites and kinase–substrate links'},
  {t:'The Kinase Library',u:'https://kinase-library.phosphosite.org/',d:'motif-based kinase prediction'},
  {t:'PhosR',u:'https://bioconductor.org/packages/PhosR/',d:'site-level processing and kinase analysis in R'},
  {t:'MSstatsPTM',u:'https://bioconductor.org/packages/MSstatsPTM/',d:'protein-adjusted PTM statistics'},
  {t:'KSEA App',u:'https://casecpb.shinyapps.io/ksea/',d:'web KSEA'},
  {t:'DIA-NN documentation (PTMs)',u:'https://github.com/vdemichev/DiaNN',d:'peptidoforms and site reports'},
  {t:'Galaxy proteomics training',u:'https://training.galaxyproject.org/training-material/topics/proteomics/',d:'includes PTM tutorials'}]
});
})();
