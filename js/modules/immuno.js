/* Module: Immunoinformatics — antigen/epitope prediction & cell-therapy product analysis */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: genome to epitope shortlist ---- */
function epiHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%14000)/2800);
    const L=['Start from sequence: a pathogen genome or a tumour exome','Translate and tile into candidate peptides','Predict processing, HLA binding and presentation','Filter: conservation, coverage, similarity to self','A ranked shortlist for experimental testing'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ g+=`<rect x="60" y="100" width="680" height="30" rx="6" fill="var(--C)" opacity=".25" stroke="var(--C)"/>`;
      ['ORF1','S','E','M','N'].forEach((n,i)=>{ const x=70+i*134; g+=`<rect x="${x}" y="104" width="124" height="22" rx="4" fill="var(--C)" opacity=".8"/><text x="${x+62}" y="120" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">${n}</text>`; });
      g+=`<text x="60" y="180" font-size="13" fill="var(--mute)">annotated proteins — or, for a tumour, the variants called in the exome and the peptides they create</text>`; }
    if(ph===1){ const pep='MFVFLVLLPLVSSQCVNLTTRTQ'.split(''); for(let r=0;r<5;r++){ const y=90+r*44; for(let i=0;i<9;i++){ g+=`<rect x="${120+i*44}" y="${y}" width="40" height="30" rx="5" fill="var(--panel2)" stroke="var(--line)"/><text x="${140+i*44}" y="${y+21}" text-anchor="middle" font-family="${FM}" font-size="14" fill="var(--ink)">${pep[(r+i)%pep.length]}</text>`; }
      g+=`<text x="104" y="${y+21}" text-anchor="end" font-size="12" fill="var(--mute)">${r+1}</text>`; }
      g+=`<text x="560" y="200" font-size="12.5" fill="var(--mute)">sliding 8–11-mers for class I,</text><text x="560" y="222" font-size="12.5" fill="var(--mute)">13–25-mers for class II</text>`; }
    if(ph===2){ const rows=[['NetChop / proteasome','cleavage after the C-terminus'],['TAP transport','peptide reaches the ER'],['NetMHCpan','binding affinity / %rank per allele'],['MHCflurry / MixMHCpred','binding and presentation'],['NetMHCpanEL / BigMHC','eluted-ligand likelihood']];
      rows.forEach(([a,b],i)=>{ const y=84+i*46; g+=`<rect x="60" y="${y}" width="250" height="34" rx="7" fill="var(--panel2)" stroke="var(--line)"/><text x="76" y="${y+22}" font-size="13" font-weight="600" fill="var(--ink)">${a}</text><text x="330" y="${y+22}" font-size="12.5" fill="var(--mute)">${b}</text>`; }); }
    if(ph===3){ const F=[['conserved across strains / clonal in the tumour','var(--A)'],['covers common HLA alleles in the target population','var(--A)'],['not similar to human self-peptides','var(--T)'],['not a known allergen; no problematic glycosylation','var(--T)'],['expressed and actually presented (MS immunopeptidomics)','var(--G)']];
      F.forEach(([f,c],i)=>{ const y=84+i*44; g+=`<circle cx="80" cy="${y+10}" r="7" fill="${c}"/><text x="102" y="${y+15}" font-size="13.5" fill="var(--ink)">${f}</text>`; }); }
    if(ph===4){ const E=[['KIADYNYKL','A*02:01','0.08',0.93],['YLQPRTFLL','A*02:01','0.12',0.88],['NYNYLYRLF','A*24:02','0.31',0.71],['QYIKWPWYI','A*24:02','0.44',0.66],['TPSGTWLTY','B*35:01','0.52',0.58]];
      g+=`<text x="70" y="78" font-size="12.5" fill="var(--mute)">peptide</text><text x="300" y="78" font-size="12.5" fill="var(--mute)">allele</text><text x="440" y="78" font-size="12.5" fill="var(--mute)">%rank</text><text x="540" y="78" font-size="12.5" fill="var(--mute)">score</text>`;
      E.forEach(([p,a,r,s],i)=>{ const y=96+i*42; g+=`<text x="70" y="${y+18}" font-family="${FM}" font-size="15" fill="var(--ink)">${p}</text><text x="300" y="${y+18}" font-size="13" fill="var(--mute)">HLA-${a}</text><text x="440" y="${y+18}" font-family="${FM}" font-size="13" fill="var(--ink)">${r}</text><rect x="540" y="${y+5}" width="${s*180}" height="16" rx="4" fill="var(--A)" opacity=".85"/>`; }); }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- CAR-T product phenotype ---- */
function cartqc(el){
  const svg=stage(el,'0 0 800 320',280); let cur=0;
  const K=[['Memory-rich product','High naive/stem-cell-memory fraction (TCF7, LEF1, SELL, IL7R), low exhaustion. Associated in published analyses with better expansion and persistence.',[0.34,0.30,0.22,0.09,0.05]],
   ['Effector-skewed product','Predominantly effector memory and effector cells; strong cytotoxic programme, typically less long-term persistence.',[0.08,0.14,0.44,0.26,0.08]],
   ['Exhaustion-marked product','Elevated co-inhibitory and exhaustion programme (PDCD1, HAVCR2, LAG3, TOX, ENTPD1) often reflecting prior therapy and in vitro expansion.',[0.05,0.10,0.24,0.33,0.28]],
   ['Post-infusion expansion',' scRNA/TCR of blood over time: clonal expansion of a subset of CAR clones, then transition toward memory in persisting cells.',[0.18,0.34,0.28,0.14,0.06]]];
  const NAMES=['Tscm / naive','Tcm','Tem','Teff','Exhausted'], COLS=['var(--A)','var(--C)','var(--G)','var(--T)','var(--mute)'];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${k[0]}</text>`;
    let x=60; const W=680;
    k[2].forEach((f,i)=>{ g+=`<rect x="${x}" y="60" width="${W*f}" height="46" fill="${COLS[i]}"/>${W*f>54?`<text x="${x+W*f/2}" y="89" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${Math.round(f*100)}%</text>`:''}`; x+=W*f; });
    NAMES.forEach((n,i)=>{ const y=140+i*32; g+=`<rect x="60" y="${y}" width="14" height="14" rx="3" fill="${COLS[i]}"/><text x="84" y="${y+12}" font-size="12.5" fill="var(--ink)">${n}</text><rect x="240" y="${y+2}" width="${k[2][i]*420}" height="10" rx="5" fill="${COLS[i]}" opacity=".75"/><text x="${248+k[2][i]*420}" y="${y+12}" font-size="11.5" fill="var(--mute)">${Math.round(k[2][i]*100)}%</text>`; });
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]} <i>Illustrative proportions for teaching, not reference values.</i>`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: population coverage ---- */
function covLab(el){
  /* illustrative allele frequencies for teaching; use the Allele Frequency Net Database for real values */
  const ALLELES=[['A*02:01',0.27],['A*01:01',0.16],['A*03:01',0.14],['A*24:02',0.09],['A*11:01',0.06],['B*07:02',0.13],['B*08:01',0.11],['B*35:01',0.07]];
  const PEP=[['KIADYNYKL',[1,0,0,0,0,0,0,0]],['YLQPRTFLL',[1,0,0,0,0,0,0,0]],['QYIKWPWYI',[0,0,0,1,0,0,0,0]],['RLQSLQTYV',[1,0,1,0,0,0,0,0]],['TPSGTWLTY',[0,0,0,0,0,0,0,1]],['LPFNDGVYF',[0,0,0,0,0,1,1,0]],['KTFPPTEPK',[0,0,1,0,1,0,0,0]],['NYNYLYRLF',[0,1,0,1,0,0,0,0]]];
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <p class="note" style="margin-top:0">Click cells to toggle which peptides are predicted binders for which HLA allele, then read the population coverage. Frequencies are illustrative teaching values — use the Allele Frequency Net Database for a real population.</p>
   <label><span>Peptides included in the construct <output id="cn"></output></span></label>
   <button id="cselA">Select the A*02:01 binders only</button>
   <button id="cselB">Select a balanced set</button>
   <button id="cclr">Clear all</button>
   </div>
   <div><div id="cgrid" class="fig" style="min-height:260px;overflow:auto"></div><div class="stats" id="cst"></div><div class="verdict" id="cvv"></div></div></div>`;
  let M=PEP.map(p=>p[1].slice()); let on=PEP.map(()=>true);
  const render=()=>{
    let h=`<table class="cov"><thead><tr><th></th>${ALLELES.map(a=>`<th>HLA-${a[0]}<br><span>${(a[1]*100).toFixed(0)}%</span></th>`).join('')}</tr></thead><tbody>`;
    PEP.forEach((p,i)=>{ h+=`<tr><th class="pep"><label><input type="checkbox" data-row="${i}" ${on[i]?'checked':''}> <code>${p[0]}</code></label></th>`;
      ALLELES.forEach((a,j)=>{ h+=`<td><button data-i="${i}" data-j="${j}" class="cell ${M[i][j]?'hit':''} ${on[i]?'':'off'}">${M[i][j]?'✓':''}</button></td>`; }); h+='</tr>'; });
    h+='</tbody></table>';
    R.$('#cgrid',el).innerHTML=h;
    /* coverage: an individual responds if they carry at least one allele that presents at least one included peptide */
    const binders=ALLELES.map((a,j)=>PEP.some((p,i)=>on[i]&&M[i][j]));
    let noResp=1; ALLELES.forEach((a,j)=>{ if(binders[j]) noResp*=Math.pow(1-a[1],2); });
    const cov=1-noResp;
    const nPep=on.filter(Boolean).length;
    const hits=ALLELES.reduce((s,a,j)=>s+(binders[j]?PEP.filter((p,i)=>on[i]&&M[i][j]).length*a[1]:0),0);
    const covered=ALLELES.filter((a,j)=>binders[j]).length;
    R.$('#cn',el).textContent=nPep;
    R.$('#cst',el).innerHTML=`<div class="stat"><b>${(cov*100).toFixed(1)}%</b><span>approximate population coverage</span></div><div class="stat"><b>${covered}/${ALLELES.length}</b><span>alleles with ≥1 binder</span></div><div class="stat"><b>${nPep}</b><span>peptides included</span></div><div class="stat"><b>${hits.toFixed(2)}</b><span>expected epitope hits per individual</span></div>`;
    let v='';
    if(nPep===0) v='Nothing selected — coverage is zero. ';
    else if(cov<0.5) v=`<b>Half the population is not covered.</b> Concentrating on one or two common alleles gives high coverage in some groups and none in others. Multi-epitope designs deliberately spread across HLA supertypes, and coverage must be computed for each target population separately — allele frequencies differ substantially between ancestries, which is a recognised equity problem in epitope-based design. `;
    else if(cov<0.85) v=`Reasonable but incomplete coverage (${(cov*100).toFixed(1)}%). Adding a peptide that binds an allele currently uncovered raises coverage far more than adding another binder for an allele already covered. `;
    else v=`<b>Broad coverage (${(cov*100).toFixed(1)}%).</b> Note what this number does and does not mean: it is the fraction of individuals predicted to carry at least one allele able to present at least one peptide, assuming independence between loci. It says nothing about whether those peptides are actually processed, presented, immunogenic, or protective. `;
    v+='Coverage is a design metric computed from predictions and allele frequencies; immunogenicity has to be measured experimentally.';
    R.$('#cvv',el).innerHTML=v;
  };
  R.$('#cgrid',el).addEventListener('click',e=>{ const b=e.target.closest('button.cell'); if(!b)return; const i=+b.dataset.i,j=+b.dataset.j; M[i][j]=M[i][j]?0:1; render(); });
  R.$('#cgrid',el).addEventListener('change',e=>{ const c=e.target.closest('input[data-row]'); if(!c)return; on[+c.dataset.row]=c.checked; render(); });
  R.$('#cselA',el).onclick=()=>{ on=PEP.map((p,i)=>M[i][0]===1); render(); };
  R.$('#cselB',el).onclick=()=>{ on=PEP.map(()=>true); render(); };
  R.$('#cclr',el).onclick=()=>{ on=PEP.map(()=>false); render(); };
  render();
}

R.register({
 id:'immuno', title:'Immunoinformatics: epitope prediction & cell-therapy analysis', short:'Immunoinformatics', track:'Translational & screens', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'epiHero',
 tagline:'Computational immunology pipelines: HLA typing from sequence, class I and II binding and presentation prediction, neoantigen calling, population coverage, and single-cell plus repertoire analysis of engineered T-cell products.',
 overview:`<p>This module is about <b>analysis and prediction</b>: the bioinformatics that turns sequence into immunological hypotheses, and the data analysis that characterises an engineered T-cell product. It does not cover laboratory construction, manufacturing or clinical protocols — those belong to regulated settings with their own expertise and oversight.</p>
 <p>Two threads run through it. The first is <b>antigen and epitope prediction</b>: typing HLA from sequencing data, predicting which peptides a given allele can present, ranking candidates by conservation, coverage and self-similarity, and validating with immunopeptidomics. The second is <b>product and response analysis</b>: using scRNA-seq, TCR/BCR repertoire sequencing and integration-site data to describe what a cell product contains and how it behaves after infusion.</p>
 <div class="key">Every prediction here is a hypothesis-generating score. Binding prediction is good; immunogenicity prediction is weak; protection cannot be predicted at all. Results go to experiments, not to conclusions.</div>`,
 objectives:['Type HLA from WES/WGS/RNA-seq data','Run class I and class II binding and presentation predictors correctly','Interpret %rank, eluted-ligand and immunogenicity scores and their limits','Call and prioritise neoantigens from paired tumour/normal data','Compute population coverage across HLA alleles and understand its equity implications','Analyse an engineered T-cell product with scRNA-seq and TCR repertoire data','Interpret integration-site and clonality analyses'],
 concepts:[
  {title:'HLA typing from sequence',html:`<p>Every downstream prediction depends on the alleles. Typing from short reads is now routine:</p>
  <ul><li><b>From WES/WGS</b>: OptiType (class I, very accurate), HLA-HD, HLA*LA (graph-based, class I and II), xHLA, Polysolver.</li>
  <li><b>From RNA-seq</b>: arcasHLA, seq2HLA — expression-weighted, so coverage of class II can be limited.</li>
  <li><b>Resolution</b>: predictors need at least 4-digit (two-field) resolution; 2-digit is not enough because binding differs within a serotype.</li>
  <li><b>Validate</b> against clinical typing when available; concordance for class I is typically high, class II lower, and class II DRB3/4/5, DQA/DQB pairing is error-prone.</li>
  <li><b>Loss of heterozygosity at HLA</b> is a real immune-escape mechanism in tumours (LOHHLA, DASH); an allele lost in the tumour cannot present anything, so neoantigen predictions against it are void.</li></ul>`},
  {title:'Class I prediction: what the tools actually model',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Stage</th><th>Tools</th><th>Notes</th></tr></thead><tbody>
  <tr><td>Proteasomal cleavage</td><td>NetChop, NetCTLpan</td><td>Modest added value over binding alone</td></tr>
  <tr><td>Binding affinity</td><td>NetMHCpan-BA, MHCflurry, MixMHCpred, TransPHLA</td><td>Pan-specific: trained across alleles, so rare alleles are supported</td></tr>
  <tr><td>Presentation / eluted ligand</td><td>NetMHCpan-EL, MHCflurry presentation, BigMHC, HLAthena</td><td>Trained on mass-spec immunopeptidomes; generally better than affinity alone at ranking real ligands</td></tr>
  <tr><td>Immunogenicity</td><td>DeepImmuno, PRIME, IEDB immunogenicity, NetTCR / TCR-specificity models</td><td>Weak performance; treat as a tiebreaker, never a gate</td></tr>
  <tr><td>Structure-aware</td><td>AlphaFold-based pMHC modelling, docking</td><td>Useful for mechanism; not yet a reliable ranking improvement</td></tr></tbody></table></div>
  <p><b>Use %rank, not raw affinity.</b> Alleles differ in their score distributions, so an IC₅₀ of 200 nM means different things for different alleles. Conventional thresholds: %rank &lt; 0.5 strong binder, &lt; 2 weak binder — but these are conventions, and a rank threshold is a trade-off, not a truth. Peptide lengths 8–11 for class I, with 9-mers dominating.</p>`},
  {title:'Class II and antibody-directed prediction',html:`<ul><li><b>Class II</b> (NetMHCIIpan, MixMHC2pred) is harder: the binding groove is open, peptides are 13–25 residues, the core register must be inferred, and allele pairing (DRB1, DQA1/DQB1, DPA1/DPB1) multiplies the search space. Predictions are noticeably less accurate than class I — important, because CD4 help matters for durable responses.</li>
  <li><b>B-cell epitopes</b>: linear predictors (BepiPred) perform modestly; conformational epitope prediction from structure (DiscoTope, ElliPro, SEMA) is better but still coarse. Surface accessibility, glycan shielding and conformational state dominate reality.</li>
  <li><b>Antibody-antigen modelling</b> with AlphaFold-Multimer and related tools supports interpretation but does not replace experiment.</li></ul>`},
  {title:'Neoantigen prediction from tumour data',html:`<p>The canonical pipeline chains several modules you have already met:</p>
  <ol><li>Somatic variant calling on tumour/normal pairs (see the somatic module), with careful filtering — a false variant produces a false neoantigen.</li>
  <li>Phasing of nearby variants so the peptide sequence is correct, and inclusion of frameshifts, fusions and splice-derived neo-ORFs, which often yield more distinct peptides than missense variants.</li>
  <li>HLA typing plus HLA LOH assessment.</li>
  <li>Expression from RNA-seq: the variant allele must be transcribed. Variant-level expression, not just gene-level.</li>
  <li>Binding/presentation prediction, agretopicity (mutant versus wild-type rank ratio), and self-similarity filtering.</li>
  <li>Clonality from copy-number and variant allele fraction — subclonal neoantigens are present in only part of the tumour.</li>
  <li>Validation by immunopeptidomics (mass-spec identification of the peptide on the cell surface) and T-cell assays.</li></ol>
  <p>Frameworks: <b>pVACtools</b>, <b>neoantigen pipelines in nf-core (epitopeprediction)</b>, OpenVax, NeoPredPipe, antigen.garnish. Honest expectation: a minority of predicted neoantigens are presented, and a minority of those are immunogenic. Published validation rates are low, which is why ranking and experimental triage both matter.</p>`},
  {title:'Population coverage and equity',html:`<p>A single epitope covers only the individuals carrying a presenting allele. Multi-epitope designs therefore aim for coverage across HLA supertypes and across populations. Two things to get right:</p>
  <ul><li><b>Allele frequencies are population-specific.</b> A set optimised on European-ancestry frequencies can leave large coverage gaps in other populations. This is a well-documented inequity in epitope-based design, and computing coverage per population is the minimum response.</li>
  <li><b>Coverage is not efficacy.</b> It is a combinatorial statistic over predictions. The lab computes it so you can see how the number behaves — and how easily it is inflated by stacking binders for one common allele.</li></ul>
  <p>Resources: the <b>Allele Frequency Net Database</b> for frequencies, the <b>IEDB population coverage tool</b> for the standard calculation, and IEDB itself for experimentally validated epitopes — always check whether a candidate is already characterised.</p>`},
  {title:'Analysing engineered T-cell products',anim:'cartqc',caption:'Composition read-outs from scRNA-seq of a product and of post-infusion blood. Proportions shown are illustrative.',html:`<p>Cell-therapy bioinformatics is mostly single-cell and repertoire analysis applied to a defined clinical question. Common analyses:</p>
  <ul><li><b>Product composition</b>: scRNA-seq of the infusion product, annotated into naive/stem-cell-memory, central memory, effector memory, effector and exhausted-programme cells. Memory-rich products have been associated with better expansion in published cohorts; this is an association in specific settings, not a universal rule.</li>
  <li><b>Transgene detection</b>: the construct is not in the reference, so add the vector/CAR sequence to the reference or use targeted capture; otherwise transduced cells cannot be identified from expression data. Report the fraction of cells with detectable transgene and remember detection sensitivity is limited.</li>
  <li><b>TCR repertoire</b>: paired single-cell TCR plus bulk repertoire sequencing gives clonality (Shannon/Simpson diversity, clonal fraction), tracking of individual clones over time, and linkage of clonal expansion to phenotype. Tools: Cell Ranger multi / TRUST4 / MiXCR for assembly, scirpy, Dandelion, immcantation and immunarch for analysis.</li>
  <li><b>Exhaustion and differentiation programmes</b>: score-based (PDCD1, HAVCR2, LAG3, TOX, ENTPD1 for exhaustion; TCF7, LEF1, SELL, IL7R for stemness) with the usual caveat that single markers are ambiguous and activation overlaps exhaustion. Trajectory and regulon analyses (see the single-cell module) add structure.</li>
  <li><b>Post-infusion kinetics</b>: quantify transgene-positive cells over time (qPCR/ddPCR or sequencing), model expansion and persistence, and relate to clinical course.</li>
  <li><b>Toxicity correlates</b>: transcriptional and cytokine signatures associated with cytokine-release syndrome and neurotoxicity have been described (myeloid activation, IL-6/IL-1 programmes, endothelial signatures). These are analysed as correlates in cohorts; prediction for an individual patient is not established.</li>
  <li><b>Antigen escape</b>: RNA-seq/scRNA-seq of relapse samples to detect loss or splice-variant alteration of the target antigen, and lineage switch.</li></ul>`},
  {title:'Integration sites and clonal safety analysis',html:`<p>For integrating vectors, where the construct landed is a safety question answered bioinformatically:</p>
  <ul><li><b>Integration-site sequencing</b> (LAM-PCR, LM-PCR, S-EPTS/LM-PCR) followed by mapping of vector-genome junctions; pipelines include INSPIIRED, VISPA2, and genomic-based approaches from long reads.</li>
  <li><b>Read-outs</b>: number of unique integration sites, distribution relative to genes and oncogenes, and <b>clonal abundance</b> measured by sonication-fragment-length diversity rather than read count.</li>
  <li><b>Monitoring</b>: a single clone rising to dominate over time is the signal of concern; oligoclonality metrics and longitudinal tracking are standard in gene-therapy follow-up.</li>
  <li><b>Off-target editing assessment</b> for gene-edited products: computational candidate prediction (CRISPRitz, Cas-OFFinder) plus empirical assays, then targeted deep sequencing of candidate sites; also translocation detection between intended cut sites.</li></ul>`}
 ],
 workflow:{title:'Prediction and product-analysis pipelines',steps:[
  {phase:'pre',name:'Type HLA',tools:'OptiType, HLA-HD, arcasHLA',in:'WES/WGS/RNA FASTQ',out:'4-digit HLA types',what:'Class I and II at two-field resolution; check concordance between data types.',cmd:'OptiTypePipeline.py -i sample_1.fq.gz sample_2.fq.gz --dna -o optitype_out\narcasHLA genotype -g A,B,C,DPB1,DQB1,DRB1 -o arcas_out --threads 8 sample.bam'},
  {phase:'pre',name:'Assess HLA LOH (tumours)',tools:'LOHHLA, DASH',in:'Tumour/normal + HLA types',out:'Allele-specific HLA status',what:'An allele lost in the tumour cannot present neoantigens.'},
  {phase:'core',name:'Generate candidate peptides',tools:'proteome tiling, or variant-derived peptides',in:'Proteins / variants',out:'Peptide set',what:'Tile 8–11-mers (class I) and 13–25-mers (class II), or build mutant peptides with correct phasing.'},
  {phase:'core',name:'Predict presentation',tools:'NetMHCpan, MHCflurry, NetMHCIIpan',in:'Peptides + HLA types',out:'Ranked binders',what:'Use %rank; prefer eluted-ligand/presentation models; record tool versions.',cmd:'mhcflurry-predict-scan --sequences proteome.fasta --alleles HLA-A*02:01 HLA-B*07:02 \\\n  --results-all --out scan.csv\n# or: netMHCpan -f peptides.txt -p -a HLA-A02:01,HLA-B07:02 -BA -xls -xlsfile out.xls'},
  {phase:'qc',name:'Filter candidates',tools:'conservation, self-similarity, expression',in:'Ranked binders',out:'Shortlist',what:'Conserved/clonal, expressed, dissimilar to self, not a known allergen, not already failed in IEDB.'},
  {phase:'down',name:'Population coverage',tools:'IEDB population coverage, AFND',in:'Shortlist',out:'Coverage per population',what:'Compute per target population; seek breadth across supertypes, not depth on one allele.'},
  {phase:'down',name:'Experimental triage',tools:'immunopeptidomics MS, T-cell assays',in:'Shortlist',out:'Validated epitopes',what:'Presentation by MS and T-cell reactivity are the only real evidence; predictions are the funnel.'},
  {phase:'pre',name:'Product scRNA/TCR processing',tools:'Cell Ranger multi (custom reference with transgene)',in:'Product sample',out:'Count + VDJ matrices',what:'Add the construct sequence to the reference so transduced cells are identifiable.'},
  {phase:'core',name:'Characterise the product',tools:'scanpy/Seurat, scirpy, Dandelion',in:'Matrices',out:'Composition & repertoire',what:'Memory/effector/exhaustion composition, transgene-positive fraction, clonality metrics.'},
  {phase:'down',name:'Longitudinal analysis',tools:'clone tracking, ddPCR kinetics',in:'Serial samples',out:'Persistence & dynamics',what:'Track clones and phenotype over time; relate to clinical course as correlates.'},
  {phase:'qc',name:'Integration & off-target analysis',tools:'INSPIIRED/VISPA2, Cas-OFFinder + targeted seq',in:'Vector junctions / edited cells',out:'Safety read-outs',what:'Site distribution, clonal abundance over time, candidate off-target verification.'},
  {phase:'out',name:'Report',tools:'versioned pipelines',in:'All results',out:'Report',what:'State tools and versions, thresholds, HLA types, and the limits of every prediction.'}]},
 codeIntro:'HLA typing, batch binding prediction with %rank filtering, population coverage arithmetic, and single-cell product analysis with paired TCR data.',
 code:[
  {title:'Scan a proteome for class I binders',lang:'python',code:'import pandas as pd\nfrom mhcflurry import Class1PresentationPredictor\nfrom Bio import SeqIO\n\npredictor = Class1PresentationPredictor.load()\nalleles = ["HLA-A*02:01", "HLA-A*24:02", "HLA-B*07:02", "HLA-B*35:01"]\n\nseqs = {r.id: str(r.seq) for r in SeqIO.parse("pathogen_proteins.fasta", "fasta")}\nres = predictor.predict_sequences(sequences=seqs, alleles=alleles,\n                                  peptide_lengths=[8, 9, 10, 11],\n                                  result="all", verbose=0)\n\n# rank percentile is the comparable quantity across alleles\nstrong = res[res.presentation_percentile <= 0.5].copy()\nprint(f"{len(strong)} strong candidates from {len(res)} peptide-allele pairs")\n\n# breadth matters more than depth: how many distinct alleles are covered?\nprint(strong.groupby("best_allele").peptide.nunique())\nstrong.sort_values("presentation_percentile").head(15)[\n    ["peptide", "best_allele", "presentation_percentile", "sequence_name"]]',note:'presentation_percentile is comparable across alleles; raw affinity is not.'},
  {title:'Population coverage',lang:'python',code:'import numpy as np, itertools\n\n# allele frequencies for the target population (Allele Frequency Net Database)\nfreq = {"A*02:01": 0.27, "A*01:01": 0.16, "A*03:01": 0.14, "A*24:02": 0.09,\n        "B*07:02": 0.13, "B*08:01": 0.11, "B*35:01": 0.07}\n\n# predicted binders per allele, from the scan above\nbinders = {"A*02:01": ["KIADYNYKL", "YLQPRTFLL"], "A*24:02": ["QYIKWPWYI"],\n           "B*07:02": ["LPFNDGVYF"], "B*35:01": ["TPSGTWLTY"]}\n\ndef coverage(selected):\n    """fraction of individuals carrying >=1 allele presenting >=1 selected peptide"""\n    p_none = 1.0\n    for a, f in freq.items():\n        if any(p in selected for p in binders.get(a, [])):\n            p_none *= (1 - f) ** 2        # diploid, Hardy-Weinberg approximation\n    return 1 - p_none\n\nall_pep = sorted({p for v in binders.values() for p in v})\nprint(f"all peptides: {coverage(all_pep):.1%}")\n\n# greedy selection: which peptide adds the most coverage next?\nsel, cur = [], 0.0\nwhile len(sel) < 4:\n    best = max((p for p in all_pep if p not in sel), key=lambda p: coverage(sel + [p]))\n    sel.append(best); new = coverage(sel)\n    print(f"+ {best:<12} coverage {new:.1%} (+{new - cur:.1%})"); cur = new',note:'The greedy gain falls off sharply once a common allele is covered — that is the argument for breadth across supertypes.'},
  {title:'Neoantigen candidates with pVACtools',lang:'bash',code:'# somatic VCF annotated with VEP, including frameshift and splice consequences,\n# plus tumour RNA expression and the typed HLA alleles\npvacseq run annotated.vcf TUMOUR \\\n  HLA-A*02:01,HLA-B*07:02,HLA-C*07:02,HLA-DRB1*15:01 \\\n  MHCflurry NetMHCpan NetMHCIIpan \\\n  pvacseq_out -e1 8,9,10,11 -e2 15 \\\n  --binding-threshold 500 --percentile-threshold 2 \\\n  --expn-val 1.0 --normal-vaf 0.02 --tdna-vaf 0.1 \\\n  --maximum-transcript-support-level 1 --iedb-install-directory /opt/iedb\n\n# aggregated report ranks by binding, expression, clonality and agretopicity\ncolumn -t pvacseq_out/MHC_Class_I/TUMOUR.all_epitopes.aggregated.tsv | head -20'},
  {title:'Product scRNA-seq with the transgene in the reference',lang:'bash',code:'# add the construct as an extra "chromosome" so transduced cells are detectable\ncat GRCh38.fa construct.fa > GRCh38_plus_construct.fa\ncat gencode.gtf construct.gtf >> combined.gtf\n\ncellranger mkref --genome=GRCh38_construct --fasta=GRCh38_plus_construct.fa --genes=combined.gtf\n\ncellranger multi --id=product --csv=multi_config.csv --localcores=16\n# multi_config.csv declares the gene-expression and VDJ-T libraries together'},
  {title:'Composition, exhaustion score and clonality',lang:'python',code:'import scanpy as sc, scirpy as ir, numpy as np\n\nad = sc.read_10x_h5("product/outs/per_sample_outs/product/count/sample_filtered_feature_bc_matrix.h5")\nad.var_names_make_unique()\nsc.pp.filter_cells(ad, min_genes=200)\nad = ad[ad.obs.pct_counts_mt < 10] if "pct_counts_mt" in ad.obs else ad\nsc.pp.normalize_total(ad, target_sum=1e4); sc.pp.log1p(ad)\n\n# transgene-positive cells (construct added to the reference above)\nad.obs["transgene"] = np.asarray(ad[:, "CAR_construct"].X.todense()).ravel() > 0\nprint(f"transgene-detected: {ad.obs.transgene.mean():.1%} of cells")\n\nsc.tl.score_genes(ad, ["TCF7", "LEF1", "SELL", "IL7R", "CCR7"], score_name="stemness")\nsc.tl.score_genes(ad, ["PDCD1", "HAVCR2", "LAG3", "TOX", "ENTPD1", "CTLA4"], score_name="exhaustion")\nsc.tl.score_genes(ad, ["GZMB", "PRF1", "NKG7", "KLRG1"], score_name="cytotoxic")\n\n# paired TCR data: clonality of the product\nvdj = ir.io.read_10x_vdj("product/outs/per_sample_outs/product/vdj_t/filtered_contig_annotations.csv")\nir.pp.merge_with_ir(ad, vdj)\nir.tl.chain_qc(ad)\nir.tl.define_clonotypes(ad, receptor_arms="all", dual_ir="primary_only")\nir.tl.clonal_expansion(ad)\n\nsizes = ad.obs.clone_id.value_counts()\nn = sizes.sum(); p = sizes / n\nshannon = float(-(p * np.log(p)).sum())\nprint(f"{len(sizes)} clonotypes, top clone {sizes.iloc[0]/n:.1%}, Shannon {shannon:.2f}, "\n      f"normalised {shannon/np.log(len(sizes)):.2f}")',note:'Report normalised diversity alongside the raw index: Shannon entropy depends on how many cells you sampled.'},
  {title:'Track clones across timepoints',lang:'python',code:'import pandas as pd\n\n# bulk TCRb repertoires (MiXCR/immunoSEQ style) from product and follow-up blood\nframes = {t: pd.read_csv(f"{t}_clones.tsv", sep="\\t") for t in ["product", "d7", "d28", "m6"]}\nwide = None\nfor t, df in frames.items():\n    s = (df.assign(key=df.cdr3aa + "|" + df.v_call.str.split("*").str[0])\n            .groupby("key").clone_fraction.sum().rename(t))\n    wide = s.to_frame() if wide is None else wide.join(s, how="outer")\nwide = wide.fillna(0)\n\ntop = wide.sort_values("d28", ascending=False).head(10)\nprint((top * 100).round(2))\n\nexpanded = wide[(wide.d28 > 5 * wide["product"]) & (wide.d28 > 0.005)]\npersist  = wide[(wide["m6"] > 0.001) & (wide["product"] > 0)]\nprint(f"{len(expanded)} clones expanded by day 28; {len(persist)} detectable at 6 months")'}],
 sim:'covLab', simTitle:'Lab: population coverage of an epitope set', simIntro:'Toggle which peptides are predicted binders for which allele, and which peptides you include. Try "A*02:01 binders only" first, then add one peptide that covers a different allele — the gain is much larger than adding a third A*02:01 binder.',
 sims:{covLab}, anims:{epiHero,cartqc},
 pitfalls:[
  {t:'Low-resolution HLA types',d:'Two-digit types are not sufficient; binding differs within a serotype.'},
  {t:'Raw affinity instead of %rank',d:'Score distributions differ by allele, so IC₅₀ thresholds are not comparable.'},
  {t:'Treating immunogenicity predictions as decisions',d:'They perform poorly. Use them to break ties, never to gate.'},
  {t:'Ignoring expression and clonality for neoantigens',d:'An unexpressed or subclonal variant is a poor candidate however well it binds.'},
  {t:'Coverage optimised on one population',d:'Allele frequencies differ by ancestry; compute coverage per target population.'},
  {t:'Transgene missing from the reference',d:'Transduced cells cannot be identified in scRNA-seq unless the construct is in the reference.'},
  {t:'Single markers for exhaustion',d:'Activation and exhaustion programmes overlap; use scores plus trajectory context.'},
  {t:'Clonal abundance from read counts',d:'In integration-site analysis, use fragment-length diversity, not read depth.'},
  {t:'Skipping class II',d:'CD4 help matters, and class II prediction is weaker — plan more experimental validation, not less.'}],
 quiz:[
  {q:'Why use %rank rather than predicted IC₅₀ when comparing peptides across HLA alleles?',o:['It is faster to compute','Score distributions differ by allele, so ranks are comparable and raw affinities are not','IC₅₀ is deprecated','Ranks account for expression'],a:1,why:'Pan-allele comparison requires allele-specific normalisation.'},
  {q:'A predicted neoantigen binds strongly but the variant is not expressed in the tumour RNA. Assessment?',o:['Still a top candidate','Deprioritise: an unexpressed variant yields no peptide to present','Binding overrides expression','Only matters for class II'],a:1,why:'Expression (at the variant allele) is a required filter.'},
  {q:'What does HLA loss of heterozygosity in a tumour imply for neoantigen prediction?',o:['Nothing','Predictions against the lost allele are void, because the tumour cannot present via it','All predictions improve','Only class II is affected'],a:1,why:'Which is why LOHHLA-type analysis belongs in the pipeline.'},
  {q:'Population coverage of an epitope set is 92%. What does that mean?',o:['92% of people will be protected','92% are predicted to carry at least one allele able to present at least one peptide','92% of peptides are immunogenic','The vaccine is 92% effective'],a:1,why:'It is a combinatorial statistic over predictions and allele frequencies — not efficacy.'},
  {q:'Why must the construct sequence be added to the reference for scRNA-seq of an engineered product?',o:['To improve alignment speed','Otherwise transgene reads do not map and transduced cells cannot be identified','To correct ambient RNA','For VDJ assembly'],a:1,why:'Reads from sequence absent from the reference are simply lost.'},
  {q:'In integration-site analysis, clonal abundance should be estimated from:',o:['Raw read counts','Diversity of sonication fragment lengths at each site','Mapping quality','Vector copy number alone'],a:1,why:'Read counts reflect PCR amplification, not the number of cells.'},
  {q:'Class II binding prediction compared with class I is:',o:['More accurate','Less accurate, because of the open groove, variable peptide length, register inference and allele pairing','Identical','Not possible'],a:1,why:'Plan for more experimental validation on class II candidates.'},
  {q:'Which pairing of marker set and interpretation is correct?',o:['TCF7/LEF1/SELL → exhaustion','PDCD1/HAVCR2/LAG3/TOX → exhaustion programme, with activation overlap as a caveat','GZMB/PRF1 → stemness','IL7R → cytotoxicity'],a:1,why:'And single markers alone are ambiguous — scores and context are needed.'}],
 resources:[
  {t:'IEDB Analysis Resource',u:'https://www.iedb.org/',d:'experimental epitopes plus prediction and population-coverage tools'},
  {t:'NetMHCpan / NetMHCIIpan',u:'https://services.healthtech.dtu.dk/',d:'class I and II binding and eluted-ligand prediction'},
  {t:'MHCflurry',u:'https://openvax.github.io/mhcflurry/',d:'open-source class I affinity and presentation predictor'},
  {t:'pVACtools',u:'https://pvactools.readthedocs.io/',d:'neoantigen identification and prioritisation'},
  {t:'OptiType',u:'https://github.com/FRED-2/OptiType',d:'HLA class I typing from sequencing data'},
  {t:'arcasHLA',u:'https://github.com/RabadanLab/arcasHLA',d:'HLA typing from RNA-seq'},
  {t:'Allele Frequency Net Database',u:'http://www.allelefrequencies.net/',d:'HLA allele frequencies by population'},
  {t:'nf-core/epitopeprediction',u:'https://nf-co.re/epitopeprediction',d:'reproducible epitope prediction pipeline'},
  {t:'scirpy',u:'https://scverse.org/scirpy/',d:'single-cell immune-repertoire analysis'},
  {t:'immcantation',u:'https://immcantation.readthedocs.io/',d:'B- and T-cell repertoire analysis framework'},
  {t:'Dandelion',u:'https://sc-dandelion.readthedocs.io/',d:'single-cell VDJ analysis integrated with scanpy'}]
});
})();
