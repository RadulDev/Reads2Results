/* Module: Immunopeptidomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: the antigen presentation pathway ---- */
function hlaHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Proteins are degraded by the proteasome','Peptides are loaded onto MHC and displayed','Immunoaffinity purification strips the peptides off','MS identifies what was actually presented'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(17);
    if(ph===0){ g+=`<rect x="120" y="150" width="160" height="80" rx="12" fill="var(--T)" opacity=".3" stroke="var(--T)"/><text x="200" y="196" text-anchor="middle" font-size="13" fill="var(--ink)">proteasome</text>`;
      let d='M40,190 '; for(let i=0;i<=20;i++) d+=`L${40+i*4},${190+Math.sin(i)*12} `; g+=`<path d="${d}" stroke="var(--C)" stroke-width="5" fill="none"/>`;
      for(let i=0;i<9;i++) g+=`<rect x="${320+i*44}" y="${165+(i%3)*22}" width="34" height="11" rx="5" fill="var(--C)"/>`;
      g+=`<text x="500" y="266" text-anchor="middle" font-size="12.5" fill="var(--mute)">short peptides, mostly 8–11 residues for class I</text>`; }
    if(ph===1){ g+=`<path d="M80,250 H720" stroke="var(--line)" stroke-width="10"/><text x="80" y="280" font-size="12" fill="var(--mute)">cell surface</text>`;
      for(let i=0;i<7;i++){ const x=130+i*85; g+=`<path d="M${x},250 L${x-16},196 L${x+16},196 Z" fill="var(--A)" opacity=".75"/><rect x="${x-19}" y="182" width="38" height="11" rx="5" fill="var(--C)"/>`; }
      g+=`<text x="400" y="150" text-anchor="middle" font-size="13" fill="var(--ink)">each HLA molecule holds one peptide, displayed to T cells</text>`; }
    if(ph===2){ g+=`<rect x="300" y="110" width="200" height="180" rx="10" fill="var(--panel2)" stroke="var(--line)"/><text x="400" y="104" text-anchor="middle" font-size="12.5" fill="var(--mute)">anti-HLA antibody column (W6/32)</text>`;
      for(let i=0;i<10;i++){ const y=130+i*16; g+=`<circle cx="${340+((i*37)%120)}" cy="${y}" r="8" fill="var(--A)" opacity=".6"/>`; }
      for(let i=0;i<14;i++){ const p=(i/14+((t%3000)/3000))%1; g+=`<rect x="${392+Math.sin(p*3.1)*6}" y="${290+p*50}" width="26" height="8" rx="4" fill="var(--C)" opacity="${1-p}"/>`; }
      g+=`<text x="400" y="348" text-anchor="middle" font-size="12.5" fill="var(--C)">acid elution releases the peptides</text>`; }
    if(ph===3){ g+=`<text x="100" y="86" font-size="12.5" fill="var(--mute)">length distribution of identified peptides</text>`;
      const H=[3,8,62,94,46,22,11,7,6,5]; const labs=[7,8,9,10,11,12,13,14,15,16];
      H.forEach((h,i)=>{ const x=130+i*56; g+=`<rect x="${x}" y="${250-h*1.7}" width="42" height="${h*1.7}" rx="4" fill="${i===3?'var(--A)':'var(--C)'}" opacity=".9"/><text x="${x+21}" y="268" text-anchor="middle" font-size="11.5" fill="var(--mute)">${labs[i]}</text>`; });
      g+=`<text x="400" y="300" text-anchor="middle" font-size="12.5" fill="var(--ink)">a 9-mer-dominated length distribution is the first sign the experiment worked</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- class I vs II ---- */
function classes(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Class I (HLA-A, -B, -C)','Closed groove with anchored ends. Peptides 8–11 residues, mostly 9. Source: cytosolic and nuclear proteins via the proteasome and TAP. Presented to CD8 T cells. Expressed on nearly all nucleated cells.','var(--C)'],
   ['Class II (HLA-DR, -DQ, -DP)','Open groove: peptides hang out of both ends, 13–25 residues, nested length variants of one binding core. Source: endosomal/lysosomal degradation of extracellular and membrane proteins. Presented to CD4 T cells, largely on professional antigen-presenting cells.','var(--T)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0]} ${k[0].split(' ')[1]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; const c=k[2];
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    if(cur===0){ g+=`<path d="M220,200 Q400,110 580,200 L580,230 Q400,150 220,230 Z" fill="${c}" opacity=".3" stroke="${c}" stroke-width="2"/>`;
      g+=`<path d="M232,196 L232,150 M568,196 L568,150" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      'YLQPRTFLL'.split('').forEach((a,i)=>{ const x=250+i*34; g+=`<rect x="${x}" y="${152-Math.sin(i/8*3.1)*16}" width="28" height="26" rx="5" fill="${i===1||i===8?'var(--A)':'var(--panel2)'}" stroke="var(--line)"/><text x="${x+14}" y="${170-Math.sin(i/8*3.1)*16}" text-anchor="middle" font-family="${FM}" font-size="13" fill="var(--ink)">${a}</text>`; });
      g+=`<text x="264" y="128" text-anchor="middle" font-size="11" fill="var(--A)">P2</text><text x="502" y="128" text-anchor="middle" font-size="11" fill="var(--A)">P\u03a9</text>`;
      g+=`<text x="400" y="262" text-anchor="middle" font-size="12.5" fill="var(--mute)">anchor residues at P2 and the C-terminus fix the peptide in a closed groove</text>`; }
    else { g+=`<path d="M160,200 L640,200 L640,230 L160,230 Z" fill="${c}" opacity=".3" stroke="${c}" stroke-width="2"/>`;
      'AGFKGEQGPKGEPGP'.split('').forEach((a,i)=>{ const x=120+i*38; const core=i>=4&&i<13;
        g+=`<rect x="${x}" y="152" width="32" height="26" rx="5" fill="${core?'var(--A)':'var(--panel2)'}" opacity="${core?0.85:1}" stroke="var(--line)"/><text x="${x+16}" y="170" text-anchor="middle" font-family="${FM}" font-size="12.5" fill="${core?'#fff':'var(--ink)'}">${a}</text>`; });
      g+=`<text x="400" y="128" text-anchor="middle" font-size="11.5" fill="var(--A)">9-residue binding core</text>`;
      g+=`<text x="400" y="262" text-anchor="middle" font-size="12.5" fill="var(--mute)">peptide extends past both ends — identification must group nested length variants by their core</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: motif deconvolution + QC ---- */
function motifLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Peptides identified <output></output></span><input type="range" id="mn" min="200" max="20000" step="200" value="6000"></label>
   <label><span>Distinct HLA alleles expressed <output></output></span><input type="range" id="mk" min="1" max="6" value="3"></label>
   <label><span>Contaminant (non-HLA) fraction <output></output></span><input type="range" id="mc" min="0" max="60" step="5" value="15"></label>
   <label><span>Search FDR (%) <output></output></span><input type="range" id="mf" min="1" max="10" value="1"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="mw" style="min-height:0;width:18px;height:18px"> Use a wide open search (no enzyme, large space)</label>
   <button id="mr">Resample</button>
   <p class="note">Simulates a class I immunopeptidome: length distribution, how clean the per-allele motifs are after unsupervised deconvolution, and how many peptides remain after QC.</p></div>
   <div><div class="fig" style="min-height:300px"><svg id="mp"></svg></div><div class="stats" id="mst"></div><div class="verdict" id="mvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='mc'||i.id==='mf'?'%':''); i.addEventListener('input',f); f();});
  const AA='ACDEFGHIKLMNPQRSTVWY'.split('');
  const MOT=[{n:'A*02:01',anchors:{1:['L','M'],8:['V','L']},c:'var(--C)'},
   {n:'B*07:02',anchors:{1:['P'],8:['L']},c:'var(--T)'},
   {n:'A*24:02',anchors:{1:['Y','F'],8:['F','L','I']},c:'var(--A)'},
   {n:'B*44:03',anchors:{1:['E'],8:['F','Y']},c:'var(--G)'},
   {n:'A*03:01',anchors:{1:['L','V'],8:['K','Y']},c:'#8b5cf6'},
   {n:'B*08:01',anchors:{2:['K'],4:['K'],8:['L']},c:'var(--mute)'}];
  let seed=13;
  const paint=()=>{ const N=+R.$('#mn',el).value, K=+R.$('#mk',el).value, cont=+R.$('#mc',el).value/100, fdr=+R.$('#mf',el).value/100, open=R.$('#mw',el).checked;
    const rnd=R.rng(seed*43);
    /* length distribution: HLA peptides peak at 9; contaminants are longer and broader */
    const lens=new Array(13).fill(0);  // 7..19
    const nHLA=Math.round(N*(1-cont)), nCont=N-nHLA;
    const hlaLen=[0.02,0.08,0.52,0.20,0.09,0.04,0.02,0.015,0.01,0.005,0.005,0.0,0.0];
    const contLen=[0.01,0.02,0.04,0.06,0.08,0.10,0.12,0.13,0.12,0.11,0.09,0.07,0.05];
    hlaLen.forEach((p,i)=>lens[i]+=p*nHLA); contLen.forEach((p,i)=>lens[i]+=p*nCont);
    /* motif recovery: depends on peptides per allele after contamination and FDR noise */
    const perAllele=nHLA/K;
    const effFdr=open?Math.min(0.35,fdr*4):fdr;
    const noiseFrac=cont+effFdr;
    const clarity=Math.max(0,Math.min(1,(Math.log10(Math.max(perAllele,1))-1.7)/1.6))*(1-Math.min(1,noiseFrac*1.8));
    /* build a logo for each of up to 3 alleles */
    const svg=R.$('#mp',el), W=svg.parentNode.clientWidth||520, H=300;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">length distribution</text>`;
    const mx=Math.max(...lens); const bw=(W-80)/13;
    lens.forEach((v,i)=>{ const h=v/mx*72; const L9=i===2;
      g+=`<rect x="${56+i*bw}" y="${100-h}" width="${bw-4}" height="${h}" rx="3" fill="${L9?'var(--A)':'var(--C)'}" opacity=".85"/>`;
      if(i%2===0) g+=`<text x="${56+i*bw+bw/2-2}" y="114" text-anchor="middle" font-size="10.5" fill="var(--mute)">${7+i}</text>`; });
    g+=`<line x1="50" y1="100" x2="${W-18}" y2="100" stroke="var(--line)"/>`;
    const show=Math.min(K,3);
    g+=`<text x="16" y="140" font-size="12" fill="var(--mute)">deconvolved motifs (9-mers), ${show} of ${K} alleles shown</text>`;
    for(let a=0;a<show;a++){ const m=MOT[a]; const y=158+a*48;
      g+=`<text x="50" y="${y+22}" text-anchor="end" font-size="11.5" fill="${m.c}">${m.n}</text>`;
      for(let pos=0;pos<9;pos++){ const x=60+pos*((W-90)/9); const w=(W-90)/9-5;
        const anc=m.anchors[pos];
        if(anc){ const hgt=10+clarity*26; const letter=anc[0];
          g+=`<text x="${x+w/2}" y="${y+34}" text-anchor="middle" font-family="${FM}" font-size="${hgt}" fill="${m.c}" font-weight="700">${letter}</text>`;
          if(clarity<0.55){ const r=AA[Math.floor(rnd()*20)]; g+=`<text x="${x+w/2}" y="${y+34-hgt*0.85}" text-anchor="middle" font-family="${FM}" font-size="${(1-clarity)*18}" fill="var(--mute)" opacity=".7">${r}</text>`; } }
        else { const r=AA[Math.floor(rnd()*20)]; g+=`<text x="${x+w/2}" y="${y+34}" text-anchor="middle" font-family="${FM}" font-size="${8+(1-clarity)*5}" fill="var(--mute)" opacity=".55">${r}</text>`; }
        if(a===show-1) g+=`<text x="${x+w/2}" y="${y+48}" text-anchor="middle" font-size="10" fill="var(--mute)">P${pos+1}</text>`; }
    }
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const pct9=lens[2]/N*100;
    R.$('#mst',el).innerHTML=`<div class="stat"><b>${pct9.toFixed(0)}%</b><span>peptides that are 9-mers</span></div><div class="stat"><b>${Math.round(perAllele).toLocaleString()}</b><span>peptides per allele</span></div><div class="stat"><b>${(clarity*100).toFixed(0)}%</b><span>motif clarity</span></div><div class="stat"><b>${(effFdr*100).toFixed(1)}%</b><span>effective false-discovery rate</span></div>`;
    let v='';
    if(pct9<30) v+=`<b>The length distribution is wrong.</b> Only ${pct9.toFixed(0)}% of identifications are 9-mers, so a large share of this list is not HLA-bound peptide — co-purified protein, non-specific antibody binding or incorrect identifications. Length distribution is the fastest, cheapest QC in immunopeptidomics; check it before anything else. `;
    if(perAllele<400) v+=`<b>Too few peptides per allele</b> (${Math.round(perAllele)}). Unsupervised motif deconvolution (GibbsCluster, MixMHCp) needs on the order of a thousand peptides per allele to resolve clean motifs; below that, motifs blur together and allele assignment becomes unreliable. `;
    if(open) v+=`<b>A wide open search inflates the real error rate.</b> Non-enzymatic search space is enormous — every substring of every protein is a candidate — so a nominal 1% FDR can correspond to a far higher true error rate. Immunopeptidomics needs stricter thresholds, rescoring with retention time and predicted binding (MS<sup>2</sup>Rescore, Prosit, Percolator), and ideally a separate entrapment estimate. `;
    if(cont>0.3) v+='<b>Heavy contamination.</b> Tighten the immunoprecipitation, add a mild crosslink or an isotype control, and filter by length and predicted binding — but note that filtering by prediction biases you toward peptides the predictor already knew. ';
    if(!v) v=`A healthy immunopeptidome: 9-mer-dominated lengths, ~${Math.round(perAllele).toLocaleString()} peptides per allele and clean anchor motifs. The real question now is biological — which of these peptides are tumour-specific or pathogen-derived, and which are presented well enough to matter.`;
    R.$('#mvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#mr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#mp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'immunopep', title:'Immunopeptidomics', short:'Immunopeptidomics', track:'Proteomics', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'hlaHero',
 tagline:'Measuring what is actually presented: HLA immunoprecipitation and elution, non-enzymatic search and its FDR problem, rescoring, motif deconvolution, and finding neoantigens and non-canonical antigens in real data.',
 overview:`<p>Binding prediction says which peptides <i>could</i> be presented. Immunopeptidomics measures which ones <b>are</b> — by purifying MHC molecules from cells or tissue, eluting their cargo, and identifying it by mass spectrometry. It is the ground truth that epitope prediction is trained on and benchmarked against, and the only way to discover presented peptides that no predictor would have proposed.</p>
 <p>Analytically it is one of the hardest proteomics experiments: peptides are not tryptic, so the search space explodes; samples are low-input; the dynamic range is brutal; and the usual target-decoy assumptions strain. Most of this module is about getting the error rate right and reading the quality controls.</p>`,
 objectives:['Design an HLA immunoprecipitation with the right controls','Explain why non-enzymatic search breaks naive FDR estimates','Use rescoring with retention time and predicted spectra','Deconvolve per-allele motifs from a mixed immunopeptidome','Judge immunopeptidome quality from length and motif distributions','Search for neoantigens and non-canonical antigens responsibly'],
 concepts:[
  {title:'Class I and class II are different experiments',anim:'classes',caption:'A closed groove with anchored ends versus an open groove with nested length variants.',html:`<ul><li><b>Class I</b>: 8–11 residues, strongly 9-mer dominated, anchored at P2 and the C-terminus. Pan-class-I antibody W6/32, or allele-specific antibodies. Source proteins are cytosolic and nuclear.</li>
  <li><b>Class II</b>: 13–25 residues, nested sets sharing a 9-residue binding core. Antibodies per isotype (L243 for HLA-DR and similar). Analysis must group nested variants by core — counting peptides without doing so inflates everything.</li>
  <li><b>Yield scales with input and HLA expression.</b> Class I immunopeptidomics typically needs 1e8 cells or 100s of mg of tissue for deep coverage; sensitivity has improved substantially but low input remains the central constraint.</li>
  <li><b>Interferon-γ</b> raises MHC expression and shifts the proteasome to immunoproteasome, changing the repertoire — a treatment that alters the answer, not just the yield.</li></ul>`},
  {title:'The search problem',html:`<p>HLA peptides are generated by the proteasome, not by trypsin. Searching must therefore be <b>non-enzymatic</b>: every substring of every protein in the database is a candidate. The search space grows by orders of magnitude, and with it the opportunity for high-scoring false matches.</p>
  <ul><li><b>FDR is systematically optimistic.</b> A nominal 1% target-decoy FDR in a non-enzymatic search can correspond to a considerably higher true error rate, because decoys do not model the score distribution of the enormous near-match space well. Many groups use stricter thresholds, class-specific FDR, and <b>entrapment databases</b> (unrelated proteomes spiked into the search) to measure the real error.</li>
  <li><b>Rescoring is now standard</b>: Percolator-style semi-supervised rescoring using predicted retention time (DeepLC, Prosit-RT), predicted fragment spectra (Prosit, MS²PIP, AlphaPeptDeep) and predicted binding. MS²Rescore and similar pipelines routinely increase identifications substantially <i>at a controlled error rate</i>.</li>
  <li><b>Careful with circularity</b>: filtering or rescoring with binding prediction biases the result toward what predictors already know, which is exactly the thing immunopeptidomics is supposed to test. If predictions were used in identification, say so, and do not then present the data as independent validation of those predictions.</li>
  <li><b>Spectral-library and DIA approaches</b> improve reproducibility and sensitivity but inherit the library's biases.</li>
  <li><b>Chimeric spectra and co-isolation</b> are common at low input; narrow isolation windows and FAIMS help.</li></ul>`},
  {title:'Quality control you can read in one plot',html:`<ul><li><b>Length distribution</b>: class I should be sharply peaked at 9 residues. A flat or long-tailed distribution means contamination or bad identifications. This is the first plot to make.</li>
  <li><b>Motif enrichment</b>: anchor positions should show strong amino-acid preferences matching the donor's typed alleles. If they do not, something is wrong with the IP, the typing, or the identifications.</li>
  <li><b>Fraction assignable to an expressed allele</b>: a good class I dataset assigns most 8–11-mers to one of the donor's alleles.</li>
  <li><b>Source-protein properties</b>: presented peptides derive from expressed genes; a large fraction from unexpressed genes signals false identifications.</li>
  <li><b>Controls</b>: an isotype-matched antibody, an HLA-null cell line (e.g. a class-I-deficient line), and a beads-only pulldown define the background.</li></ul>`},
  {title:'Motif deconvolution and allele assignment',html:`<p>A pan-HLA pulldown mixes peptides from all expressed alleles. Unsupervised deconvolution clusters peptides by sequence motif and matches each cluster to an allele:</p>
  <ul><li><b>Tools</b>: GibbsCluster, MixMHCp, MoDec (class II, with core offset modelling), and NetMHCpan-based assignment.</li>
  <li><b>Data requirements</b>: roughly a thousand or more peptides per allele for clean motifs; the lab shows how motifs blur below that.</li>
  <li><b>Mono-allelic cell lines</b> transfected with a single HLA allele produce unambiguous training data, and this approach (MAPTAC and similar) has substantially improved presentation predictors.</li>
  <li><b>Class II</b> needs core-offset modelling because the binding core sits anywhere within a longer peptide.</li>
  <li>Deconvolution is also a QC: a cluster that matches no typed allele is either a contaminant motif or a typing error.</li></ul>`},
  {title:'Finding antigens that matter',html:`<ul><li><b>Neoantigens</b>: search a sample-specific database built from the tumour's own variants (plus the reference proteome). Detection rates are low — presented neoantigens are a small minority of predicted ones — so expect few hits and validate each with a synthetic peptide (matching retention time and fragment spectrum, ideally isotope-labelled).</li>
  <li><b>Non-canonical antigens</b> are a major and growing category: peptides from non-coding regions, alternative reading frames, retained introns, novel ORFs identified by Ribo-seq, and transposable elements. These require <b>proteogenomic</b> databases built from the sample's own RNA — and they inflate the search space further, so FDR must be controlled separately for canonical and non-canonical classes (a group-specific or class-specific FDR), or non-canonical hits will be dominated by false positives.</li>
  <li><b>Spliced peptides</b> (proteasome-generated, non-contiguous) are claimed and contested; the search space is vast and the evidence standards correspondingly high.</li>
  <li><b>Post-translationally modified epitopes</b> — phosphorylated, citrullinated, glycosylated — are presented and can be immunogenic; they need modification-aware search with the same FDR caution.</li>
  <li><b>Validation</b>: synthetic peptide comparison for identity; T-cell assays (multimer staining, ELISpot) for immunogenicity. Identification alone establishes presentation, not immunogenicity.</li></ul>`},
  {title:'Quantification and comparison',html:`<ul><li>Label-free or TMT quantification across conditions reveals treatment-induced changes (interferon, proteasome inhibitors, epigenetic drugs that de-repress non-canonical antigens).</li>
  <li>Normalisation is awkward: total presented peptide can genuinely change, so a constant-sum assumption may be wrong. Consider spike-in standards and report the normalisation explicitly.</li>
  <li>Missing values are frequent and informative — a peptide may be genuinely absent in a condition. Treat missingness carefully rather than imputing silently.</li>
  <li>Link presentation back to source-protein abundance and turnover: presentation correlates with synthesis and degradation rates more than with steady-state abundance.</li></ul>`}
 ],
 workflow:{title:'HLA peptides from cells to validated antigens',steps:[
  {phase:'wet',name:'Design and input',tools:'cell pellets or tissue, HLA typing',in:'Sample',out:'Plan',what:'Type HLA from DNA/RNA first; estimate input needed; decide class I vs II and whether to treat with IFN-γ.',qc:'Typing at two-field resolution.'},
  {phase:'wet',name:'Immunoprecipitate MHC',tools:'W6/32 (class I), L243 (class II), isotype control',in:'Lysate',out:'MHC-peptide complexes',what:'Mild detergent lysis, antibody column, extensive washing; run the controls in parallel.',qc:'Beads-only and isotype controls processed identically.'},
  {phase:'wet',name:'Elute and clean up',tools:'acid elution, C18/molecular weight cut-off',in:'Complexes',out:'Peptides',what:'Separate peptides from the heavy and light chains; minimise losses at low input.'},
  {phase:'raw',name:'LC-MS/MS',tools:'high-sensitivity LC, FAIMS, DDA or DIA',in:'Peptides',out:'Raw files',what:'Narrow isolation windows; sensitivity is the limiting factor.'},
  {phase:'pre',name:'Non-enzymatic search',tools:'Comet/MSFragger/PEAKS/Andromeda',in:'Raw files',out:'PSMs',what:'Unspecific digestion, peptide length 8–15 (class I) or 9–30 (class II), minimal variable mods.',cmd:'# MSFragger (closed, unspecific) essentials\nsearch_enzyme_name = nonspecific\nnum_enzyme_termini = 0\ndigest_min_length = 7\ndigest_max_length = 15\nprecursor_mass_tolerance = 20\nvariable_mod_01 = 15.9949 M 3'},
  {phase:'core',name:'Rescore',tools:'MS²Rescore, Prosit, DeepLC, Percolator',in:'PSMs',out:'Rescored PSMs',what:'Add predicted RT and spectra as features; state whether binding prediction was used.',cmd:'ms2rescore -p psms.pin -s raw/ -c config.json \\\n  --feature-generators basic,deeplc,ms2pip --ms2pip-model Immuno-HCD'},
  {phase:'qc',name:'Control the error rate',tools:'entrapment database, class-specific FDR',in:'Rescored PSMs',out:'Peptide list',what:'Separate FDR for canonical and non-canonical classes; estimate true error with entrapment.',qc:'Report entrapment-based error, not only nominal FDR.'},
  {phase:'qc',name:'Immunopeptidome QC',tools:'length plot, motif logos',in:'Peptide list',out:'QC verdict',what:'9-mer dominance, anchor motifs matching typed alleles, source genes expressed.'},
  {phase:'core',name:'Deconvolve motifs',tools:'GibbsCluster, MixMHCp, MoDec',in:'Peptide list',out:'Per-allele assignment',what:'Cluster by motif and match to typed alleles; unmatched clusters are a warning.',cmd:'gibbscluster -f peptides_9mer.txt -g 1-6 -T -j 2 -C -D 4 -I 1 -R results/'},
  {phase:'down',name:'Search for antigens of interest',tools:'sample-specific proteogenomic database',in:'RNA-seq + variants',out:'Candidate antigens',what:'Neoantigens and non-canonical peptides, with class-specific FDR.'},
  {phase:'down',name:'Validate',tools:'synthetic peptides, T-cell assays',in:'Candidates',out:'Confirmed antigens',what:'Spectrum and RT match for identity; immunogenicity needs T cells.'},
  {phase:'out',name:'Deposit and report',tools:'PRIDE, SysteMHC Atlas',in:'Results',out:'Report',what:'Raw data, search parameters, FDR strategy, typing, controls and whether prediction informed identification.'}]},
 codeIntro:'Non-enzymatic search settings, rescoring, QC plots that decide whether to continue, and motif deconvolution.',
 code:[
  {title:'Length distribution and binding QC',lang:'python',code:'import pandas as pd, numpy as np, matplotlib\nmatplotlib.use("Agg"); import matplotlib.pyplot as plt\n\npep = pd.read_csv("peptides.tsv", sep="\\t")\npep["len"] = pep.sequence.str.len()\ncls1 = pep[pep.len.between(8, 11)]\n\nfrac9 = (pep.len == 9).mean()\nprint(f"{len(pep)} peptides, {frac9:.1%} are 9-mers, {len(cls1)/len(pep):.1%} are 8-11-mers")\nif frac9 < 0.30:\n    print("WARNING: length distribution is not class-I-like - suspect contamination or bad IDs")\n\nax = pep.len.value_counts().sort_index().plot.bar(figsize=(6, 3))\nax.set_xlabel("peptide length"); ax.set_ylabel("count")\nplt.tight_layout(); plt.savefig("length_qc.png", dpi=150)',note:'If this plot is wrong, stop. No amount of downstream analysis repairs a contaminated immunopeptidome.'},
  {title:'Rescore to recover identifications honestly',lang:'bash',code:'# search non-enzymatically first (MSFragger params above), then rescore\nms2rescore \\\n  --psm_file psms.pin --psm_file_type percolator \\\n  --spectrum_path raw/ \\\n  --feature_generators basic,deeplc,ms2pip \\\n  --ms2pip_model Immuno-HCD \\\n  --fdr 0.01 --output_path rescored\n\n# entrapment check: fraction of accepted PSMs matching the spiked-in unrelated proteome\n# gives an empirical error estimate that target-decoy alone understates here\nawk -F\x27\\t\x27 \x27$1 !~ /^PSMId/ && $3 < 0.01 {n++; if ($5 ~ /ENTRAP/) e++} END {printf "entrapment rate %.2f%%\\n", 100*e/n}\x27 \\\n  rescored/rescored.psms.tsv'},
  {title:'Deconvolve per-allele motifs',lang:'python',code:'import subprocess, pandas as pd, collections\n\nnine = pep.query("len == 9").sequence.drop_duplicates()\nnine.to_csv("peptides_9mer.txt", index=False, header=False)\n\n# GibbsCluster: try 1..6 groups and take the best KLD solution\nsubprocess.run("gibbscluster -f peptides_9mer.txt -g 1-6 -T -j 2 -C -D 4 -I 1 -R gc_out",\n               shell=True, check=True)\n\n# rough position-weight summary for one cluster\ndef pwm(seqs, pos):\n    c = collections.Counter(s[pos] for s in seqs)\n    n = sum(c.values())\n    return sorted(((v / n, k) for k, v in c.items()), reverse=True)[:3]\n\nclust = [l.split()[3] for l in open("gc_out/cores/gibbs.3g.ds.core.1").read().splitlines()[1:]]\nfor p in (1, 8):          # P2 and the C-terminal anchor (0-based)\n    print(f"P{p+1}:", [(aa, f"{f:.0%}") for f, aa in pwm(clust, p)])\n\nprint(f"{len(nine)} unique 9-mers, ~{len(nine)//3} per allele for a 3-allele donor")',note:'A cluster whose anchors match none of the donor\'s typed alleles is a red flag for contamination or a typing error — not a discovery.'},
  {title:'Search for neoantigens in a sample-specific database',lang:'bash',code:'# 1. build the database: reference proteome + mutant peptides from this tumour\npython build_custom_db.py --vep annotated_somatic.vcf --rna rna_tpm.tsv \\\n  --reference UP000005640.fasta --flank 12 --min-tpm 1 --out tumour_db.fasta\n\n# 2. search non-enzymatically; keep canonical and variant entries distinguishable by header\nmsfragger -Xmx64G fragger_nonspecific.params raw/*.mzML\n\n# 3. class-specific FDR: control variant peptides separately from canonical ones,\n#    otherwise the large canonical population hides a high variant error rate\npython group_fdr.py --psms psms.tsv --groups canonical,variant --fdr 0.01 --out filtered.tsv\n\n# 4. anything surviving must be confirmed with a synthetic peptide\nawk -F\x27\\t\x27 \x27$0 ~ /variant/ {print $2}\x27 filtered.tsv | sort -u > order_synthetic_peptides.txt',note:'Expect very few. A long list of presented neoantigens from one sample is usually an FDR failure.'},
  {title:'Compare presentation between conditions',lang:'r',code:'library(limma)\n\nm <- as.matrix(read.delim("peptide_intensities.tsv", row.names = 1))   # log2\ngrp <- factor(c(rep("untreated", 3), rep("IFNg", 3)))\n\n# present in most replicates of at least one group - do not impute across groups\nok <- rowSums(!is.na(m[, grp == "IFNg"])) >= 2 | rowSums(!is.na(m[, grp == "untreated"])) >= 2\nm  <- m[ok, ]\n\nfit <- eBayes(lmFit(m, model.matrix(~ grp)))\nres <- topTable(fit, coef = 2, n = Inf)\n\n# peptides seen only after treatment are a separate, often more interesting category\nonly_ifng <- rownames(m)[rowSums(!is.na(m[, grp == "IFNg"])) >= 2 &\n                         rowSums(!is.na(m[, grp == "untreated"])) == 0]\ncat(sum(res$adj.P.Val < 0.05), "quantitatively changed;",\n    length(only_ifng), "detected only after IFNg\\n")',note:'Total presented peptide can genuinely change with treatment, so a constant-sum normalisation may itself be the assumption that fails.'}],
 sim:'motifLab', simTitle:'Lab: is this immunopeptidome real?', simIntro:'Raise the contaminant fraction and watch the 9-mer peak disappear. Then turn on the wide open search and see the effective error rate climb while the nominal FDR stays at 1%.',
 sims:{motifLab}, anims:{hlaHero,classes},
 pitfalls:[
  {t:'Trusting nominal FDR in a non-enzymatic search',d:'Target-decoy understates the error; use entrapment and stricter thresholds.'},
  {t:'Mixing canonical and non-canonical FDR',d:'Group-specific FDR is required or non-canonical hits are mostly false.'},
  {t:'Filtering by predicted binding then validating predictions',d:'Circular. Report whether prediction informed identification.'},
  {t:'Skipping the length plot',d:'It is the fastest diagnostic of a failed or contaminated IP.'},
  {t:'Counting class II peptides without grouping nested variants',d:'One core can appear as a dozen peptides.'},
  {t:'No isotype or HLA-null control',d:'Non-specific binding is substantial and sample-dependent.'},
  {t:'Calling a presented peptide immunogenic',d:'Presentation and T-cell recognition are different claims needing different assays.'},
  {t:'Too little input',d:'Depth is input-limited; underpowered runs give motif-free noise.'},
  {t:'Ignoring IFN-γ effects',d:'Treatment changes the repertoire, not just the yield.'}],
 practice:{intro:'Non-enzymatic search makes immunopeptidomics the one proteomics application where the standard FDR machinery is systematically optimistic.',dos:['<b>Plot the peptide-length distribution first</b> — class I should peak sharply at 9-mers.','<b>Use an entrapment database</b> to measure the real error rate, not only target-decoy.','<b>Rescore with predicted spectra and retention times</b>, and say whether binding prediction was used in identification.','<b>Control FDR separately for canonical and non-canonical classes.</b>','<b>Type HLA at two-field resolution</b> from DNA or RNA.','<b>Run isotype and HLA-null controls.</b>','<b>Group nested class II peptides by binding core</b> before counting.','<b>Confirm neoantigens with synthetic peptides</b> (retention time and fragment spectrum).'],donts:['<b>Don\'t report a nominal 1% FDR from an unspecific search as the error rate.</b>','<b>Don\'t filter by predicted binding and then validate the predictor on the result.</b>','<b>Don\'t report presentation as immunogenicity.</b>','<b>Don\'t count class II peptides without collapsing nested variants.</b>','<b>Don\'t attempt deep immunopeptidomics from insufficient input</b> and interpret the sparse result.','<b>Don\'t ignore that IFN-γ changes the repertoire</b>, not just the yield.'],recovery:[{s:'Length distribution is flat from 8 to 20',c:'Contamination or false identifications.',f:'Stop and check the IP; tighten washes and re-run the controls.'},{s:'Motifs from deconvolution match no typed allele',c:'Contamination, a typing error, or an unassigned cluster.',f:'Re-check HLA typing; investigate the cluster\'s source proteins before claiming a novel motif.'},{s:'Hundreds of neoantigens from one tumour',c:'FDR failure in the variant-peptide class.',f:'Apply group-specific FDR; expect very few genuine hits.'},{s:'Motifs blur together',c:'Too few peptides per allele.',f:'Increase input or use mono-allelic cell lines; below ~1,000 peptides per allele deconvolution is unreliable.'}],rules:'<b>Length distribution, entrapment FDR, class-specific error control.</b> Those three decide whether the peptide list is real.'},
 quiz:[
  {q:'Why does immunopeptidomics need non-enzymatic database search?',o:['Peptides are too short for trypsin','HLA peptides are produced by the proteasome, not by a sequence-specific protease','To find modifications','To save time'],a:1,why:'Every substring becomes a candidate, which is what inflates the search space.'},
  {q:'A class I dataset has a flat length distribution from 8 to 20 residues. Most likely:',o:['Unusual biology','Contamination or false identifications','Class II co-purification only','Good coverage'],a:1,why:'Class I should peak sharply at 9-mers.'},
  {q:'What does an entrapment database measure?',o:['Binding affinity','An empirical false-discovery rate using sequences that cannot be present','Retention time','Peptide length'],a:1,why:'Hits to the entrapment proteome are known errors.'},
  {q:'You use NetMHCpan scores to filter identifications, then report that the identified peptides are strong binders. The problem is:',o:['Nothing','Circularity — the filter guarantees the conclusion','FDR is too strict','Lengths are wrong'],a:1,why:'Disclose any use of prediction in identification.'},
  {q:'Roughly how many peptides per allele are needed for clean unsupervised motif deconvolution?',o:['~50','~1,000 or more','~10','~5 million'],a:1,why:'Below that, motifs blur and allele assignment is unreliable.'},
  {q:'Class II analysis must group nested peptides because:',o:['They are contaminants','Many length variants share one 9-residue binding core','Class II peptides are shorter','FDR requires it'],a:1,why:'Otherwise counts and motifs are both distorted.'},
  {q:'Non-canonical antigens (novel ORFs, retained introns, TEs) require:',o:['The standard proteome database','A sample-specific proteogenomic database with class-specific FDR','Only prediction','Shorter peptides'],a:1,why:'Both the database and the error control must change.'},
  {q:'Detecting a neoantigen by MS establishes:',o:['That it is immunogenic','That it was presented on MHC','That T cells recognise it','That the tumour will respond'],a:1,why:'Immunogenicity requires T-cell assays.'}],
 resources:[
  {t:'SysteMHC Atlas',u:'https://systemhc.sjtu.edu.cn/',d:'curated immunopeptidomics datasets'},
  {t:'IEDB',u:'https://www.iedb.org/',d:'experimentally determined epitopes and tools'},
  {t:'MS²Rescore',u:'https://ms2rescore.readthedocs.io/',d:'rescoring with predicted spectra and retention time'},
  {t:'Prosit',u:'https://www.proteomicsdb.org/prosit/',d:'predicted fragment spectra and retention times'},
  {t:'GibbsCluster',u:'https://services.healthtech.dtu.dk/services/GibbsCluster-2.0/',d:'unsupervised motif deconvolution'},
  {t:'MixMHCp / MixMHCpred',u:'https://github.com/GfellerLab/MixMHCp',d:'motif deconvolution and presentation prediction'},
  {t:'MSFragger / FragPipe',u:'https://fragpipe.nesvilab.org/',d:'fast non-enzymatic and open search'},
  {t:'PRIDE',u:'https://www.ebi.ac.uk/pride/',d:'proteomics data deposition'},
  {t:'HLA Ligand Atlas',u:'https://hla-ligand-atlas.org/',d:'benign tissue immunopeptidomes for subtraction'}]
});
})();
