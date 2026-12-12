/* Module: Glycomics & glycoproteomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';
/* SNFG-style shapes */
const SH=(x,y,t,s=11)=>{
  if(t==='Hex') return `<circle cx="${x}" cy="${y}" r="${s}" fill="#22c55e" stroke="#065f46"/>`;                 // mannose/galactose drawn generically
  if(t==='Gal') return `<circle cx="${x}" cy="${y}" r="${s}" fill="#facc15" stroke="#854d0e"/>`;
  if(t==='HexNAc') return `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" fill="#3b82f6" stroke="#1e3a8a"/>`;
  if(t==='GalNAc') return `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" fill="#facc15" stroke="#854d0e"/>`;
  if(t==='Fuc') return `<polygon points="${x-s},${y+s*0.8} ${x+s},${y+s*0.8} ${x},${y-s}" fill="#ef4444" stroke="#7f1d1d"/>`;
  if(t==='NeuAc') return `<polygon points="${x},${y-s} ${x+s},${y} ${x},${y+s} ${x-s},${y}" fill="#a855f7" stroke="#581c87"/>`;
  return '';
};

/* ---- hero: non-templated microheterogeneity ---- */
function glyHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Most secreted and surface proteins are glycosylated','Glycans are built by enzymes, not copied from a template','So one site carries many structures at once','Analysis must report site, composition and — if possible — structure'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ let d='M80,250 '; for(let i=0;i<=56;i++) d+=`L${80+i*11},${250+Math.sin(i*0.4)*16} `;
      g+=`<path d="${d}" stroke="var(--C)" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      [160,320,480,620].forEach((x,i)=>{ const y=250+Math.sin((x-80)/11*0.4)*16;
        g+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-56}" stroke="var(--line)" stroke-width="2"/>`+SH(x,y-70,i%2?'HexNAc':'Hex')+`<text x="${x}" y="${y-92}" text-anchor="middle" font-size="11" fill="var(--mute)">${i%2?'N-linked':'O-linked'}</text>`; });
      g+=`<text x="80" y="330" font-size="12.5" fill="var(--mute)">more than half the human proteome is thought to be glycosylated; nearly all therapeutic proteins are</text>`; }
    if(ph===1){ const E=['GlcNAc transferases','mannosidases','galactosyl transferases','sialyl transferases','fucosyl transferases'];
      E.forEach((n,i)=>{ const y=84+i*46; g+=`<rect x="120" y="${y}" width="210" height="32" rx="7" fill="var(--panel2)" stroke="var(--line)"/><text x="225" y="${y+21}" text-anchor="middle" font-size="12.5" fill="var(--ink)">${n}</text><text x="348" y="${y+21}" font-size="12.5" fill="var(--mute)">competing for the same substrate</text>`; });
      g+=`<text x="120" y="330" font-size="12.5" fill="var(--T)">no template, no proofreading — the product is a distribution, not a sequence</text>`; }
    if(ph>=2){ g+=`<rect x="90" y="150" width="200" height="26" rx="6" fill="var(--C)"/><text x="190" y="168" text-anchor="middle" font-size="12.5" fill="#fff">peptide ...N-X-S/T...</text>`;
      const comps=[[['HexNAc',2],['Hex',5]],[['HexNAc',4],['Hex',5],['NeuAc',1]],[['HexNAc',4],['Hex',5],['Fuc',1],['NeuAc',2]],[['HexNAc',3],['Hex',6]]];
      comps.forEach((c,i)=>{ const y=86+i*62; let x=340; const pct=[42,27,19,12][i];
        c.forEach(([type,n])=>{ for(let k=0;k<n;k++){ g+=SH(x,y,type,8); x+=19; } });
        g+=`<text x="${x+10}" y="${y+5}" font-size="12" fill="var(--mute)">${pct}% of this site</text>`;
        if(ph===3&&i===0) g+=`<text x="340" y="${y-18}" font-size="11.5" fill="var(--A)">site + composition is usually the deliverable; full structure needs more work</text>`; });
      g+=`<line x1="292" y1="163" x2="332" y2="110" stroke="var(--line)"/><line x1="292" y1="163" x2="332" y2="172" stroke="var(--line)"/><line x1="292" y1="163" x2="332" y2="234" stroke="var(--line)"/><line x1="292" y1="163" x2="332" y2="296" stroke="var(--line)"/>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- fragmentation ---- */
function glyfrag(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['HCD — glycan falls apart','Collision energy breaks the labile glycosidic bonds first. You get strong oxonium ions (204.087 HexNAc, 366.140 HexHexNAc, 274/292 NeuAc) that prove a glycopeptide is present, and Y-ions showing the glycan is lost stepwise — but often little peptide backbone sequence.','var(--C)'],
   ['ETD/EThcD — peptide sequenced, glycan intact','Electron-transfer cleaves the backbone while leaving the glycan attached, giving c/z ions that localise the site unambiguously. Lower efficiency and slower; usually triggered only when oxonium ions are detected.','var(--T)'],
   ['Stepped collision energy','One spectrum combining low energy (glycan information) and high energy (peptide information). The pragmatic default on modern instruments for large-scale glycoproteomics.','var(--A)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${k[2]}">${k[0]}</text>`;
    g+=`<line x1="80" y1="240" x2="740" y2="240" stroke="var(--line)"/><text x="410" y="266" text-anchor="middle" font-size="12" fill="var(--mute)">m/z →</text>`;
    const peaks=cur===0?[[204,95,'204 HexNAc'],[274,45,''],[292,52,'292 NeuAc'],[366,78,'366 HexHexNAc'],[657,30,'Y1'],[860,42,'Y0 peptide+HexNAc'],[1020,24,''],[1240,18,'']]
      :cur===1?[[204,18,''],[320,46,'c2'],[460,52,'c4'],[590,44,'z3'],[720,58,'c6'],[880,40,'z5'],[1010,50,'c8'],[1180,36,'z7']]
      :[[204,80,'204'],[366,62,'366'],[460,40,'b/y'],[620,46,''],[780,52,'b/y'],[940,38,''],[1100,44,'b/y'],[1290,28,'Y0']];
    peaks.forEach(([mz,h,lab])=>{ const x=80+mz/1400*640; g+=`<line x1="${x}" y1="240" x2="${x}" y2="${240-h*1.6}" stroke="${k[2]}" stroke-width="2.5"/>`;
      if(lab) g+=`<text x="${x}" y="${232-h*1.6}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${lab}</text>`; });
    g+=`<text x="80" y="76" font-size="12.5" fill="var(--mute)">${cur===0?'glycan-rich, peptide-poor':cur===1?'peptide-rich, site localised':'both, from one spectrum'}</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: composition ambiguity from mass alone ---- */
function compLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Observed glycan residue mass (Da)</span><input type="number" id="gm" min="500" max="5000" step="0.0001" value="2204.7724"></label>
   <label><span>Mass accuracy (ppm) <output></output></span><input type="range" id="gp" min="1" max="50" value="10"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="gn" checked style="min-height:0;width:18px;height:18px"> Apply N-glycan biosynthetic constraints</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="gg" style="min-height:0;width:18px;height:18px"> Allow NeuGc (non-human sialic acid)</label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="gs" style="min-height:0;width:18px;height:18px"> Allow sulfate / phosphate</label>
   <button id="gq">Jump to a common glycan</button>
   <p class="note">Real monoisotopic residue masses: Hex 162.0528, HexNAc 203.0794, dHex 146.0579, NeuAc 291.0954, NeuGc 307.0903. All compositions within tolerance are enumerated exactly.</p></div>
   <div><div class="fig" style="min-height:300px;overflow:auto" id="gfig"></div><div class="stats" id="gst"></div><div class="verdict" id="gvv"></div></div></div>`;
  const M={Hex:162.0528,HexNAc:203.0794,dHex:146.0579,NeuAc:291.0954,NeuGc:307.0903,S:79.9568,P:79.9663};
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); if(!o)return; const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const COMMON=[[1216.4228,'Man5'],[1864.6340,'Man9'],[1444.5339,'FA2'],[1622.5816,'A2G2'],[2059.7349,'FA2G2S1'],[2204.7724,'A2G2S2'],[2861.0000,'A3G3S3']];
  let ci=0;
  const paint=()=>{ const target=+R.$('#gm',el).value, ppm=+R.$('#gp',el).value, nglyc=R.$('#gn',el).checked, gc=R.$('#gg',el).checked, sulf=R.$('#gs',el).checked;
    const tol=target*ppm/1e6;
    const hits=[];
    for(let hn=0;hn<=10;hn++) for(let h=0;h<=14;h++) for(let f=0;f<=5;f++) for(let s=0;s<=6;s++) for(let sg=0;sg<=(gc?4:0);sg++) for(let x=0;x<=(sulf?2:0);x++){
      const m=hn*M.HexNAc+h*M.Hex+f*M.dHex+s*M.NeuAc+sg*M.NeuGc+x*M.S;
      if(Math.abs(m-target)>tol) continue;
      if(hn+h+f+s+sg===0) continue;
      if(nglyc){ if(hn<2||h<3) continue;                       // core GlcNAc2Man3
        if(f>hn) continue;                                      // fucose needs a HexNAc to sit on
        if(s+sg>Math.max(0,hn-2)) continue;                     // sialic acid caps antennae
        if(h>hn*2+3) continue; }
      hits.push({hn,h,f,s,sg,x,m,err:(m-target)/target*1e6}); }
    hits.sort((a,b)=>Math.abs(a.err)-Math.abs(b.err));
    const fig=R.$('#gfig',el);
    let html=`<table class="cov" style="font-size:12px"><thead><tr><th style="text-align:left">composition</th><th>mass</th><th>ppm</th><th style="text-align:left">cartoon</th></tr></thead><tbody>`;
    hits.slice(0,12).forEach(c=>{ const parts=[];
      if(c.hn)parts.push(`HexNAc<sub>${c.hn}</sub>`); if(c.h)parts.push(`Hex<sub>${c.h}</sub>`); if(c.f)parts.push(`dHex<sub>${c.f}</sub>`);
      if(c.s)parts.push(`NeuAc<sub>${c.s}</sub>`); if(c.sg)parts.push(`NeuGc<sub>${c.sg}</sub>`); if(c.x)parts.push(`SO<sub>3</sub><sub>${c.x}</sub>`);
      let cart=''; let px=10; const push=(type,n)=>{ for(let k=0;k<n;k++){ cart+=SH(px,14,type,7); px+=16; } };
      push('HexNAc',Math.min(c.hn,8)); push('Hex',Math.min(c.h,10)); push('Fuc',c.f); push('NeuAc',c.s); push('NeuAc',c.sg);
      html+=`<tr><th class="pep" style="font-weight:500">${parts.join(' ')}</th><td style="text-align:right;font-family:${FM};padding-right:8px">${c.m.toFixed(4)}</td><td style="text-align:right;font-family:${FM};padding-right:8px;color:var(--mute)">${c.err.toFixed(1)}</td><td><svg width="${px+6}" height="28" style="vertical-align:middle">${cart}</svg></td></tr>`; });
    html+='</tbody></table>';
    if(!hits.length) html='<p class="cap" style="padding:14px">No composition within tolerance. Glycan masses are not continuous — most values in this range correspond to no combination of monosaccharides at all, which is itself a useful constraint.</p>';
    fig.innerHTML=html;
    R.$('#gst',el).innerHTML=`<div class="stat"><b>${hits.length}</b><span>compositions within ${ppm} ppm</span></div><div class="stat"><b>${(tol*1000).toFixed(1)} mDa</b><span>mass window</span></div><div class="stat"><b>${hits.length?Math.abs(hits[0].err).toFixed(1):'—'}</b><span>best match error (ppm)</span></div><div class="stat"><b>≫ ${hits.length}</b><span>possible structures per composition</span></div>`;
    let v='';
    if(hits.length>1) v+=`<b>${hits.length} compositions fit this mass.</b> Accurate mass alone does not identify a glycan. Oxonium ions tell you which monosaccharide classes are present, Y-ion ladders reveal the order of losses, and retention time on porous graphitised carbon or HILIC separates isomers — but even then you usually report a <i>composition</i>. `;
    if(!nglyc) v+='<b>Without biosynthetic constraints</b> the list includes compositions no enzyme pathway could build. Constraining to the N-glycan core (at least two HexNAc and three Hex, fucose and sialic acid in plausible positions) is how real search tools keep the space tractable — at the cost of being unable to find anything unusual. ';
    if(ppm>20) v+='A wide mass window multiplies candidates quickly; high-resolution MS1 is worth more here than in peptide-only proteomics. ';
    if(gc) v+='<b>NeuGc</b> differs from NeuAc by a single oxygen (15.995 Da) and humans do not synthesise it — its appearance usually means animal-derived material, which matters for biotherapeutic safety. ';
    if(sulf) v+='<b>Sulfate (79.9568) and phosphate (79.9663) differ by 9.5 mDa</b> — distinguishable only at high resolving power, and routinely confused at low. ';
    v+='<b>And composition is not structure:</b> the same composition covers many linkage and branching isomers with completely different biology. Separating those needs exoglycosidase sequencing, ion mobility, or dedicated isomer-resolving chromatography.';
    R.$('#gvv',el).innerHTML=v; };
  R.$('#gq',el).onclick=()=>{ const c=COMMON[ci%COMMON.length]; ci++; const s=R.$('#gm',el); s.value=c[0].toFixed(4); R.$('#gq',el).textContent='Next common glycan (showing '+c[1]+')'; paint(); };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,90);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$$('input[type=checkbox]',el).forEach(i=>i.addEventListener('change',deb));
  paint(); R.onCleanup(()=>clearTimeout(dbt));
}

R.register({
 id:'glycomics', title:'Glycomics & glycoproteomics', short:'Glycomics', track:'Proteomics', color:'var(--T)', level:'Advanced', time:'≈ 3 hours', hero:'glyHero',
 tagline:'Sugars without a template: released-glycan and intact-glycopeptide workflows, oxonium ions and EThcD site localisation, composition versus structure, search engines and FDR, and why glycosylation decides half of biologic drug development.',
 overview:`<p>Glycans are the third major biopolymer and the only one not copied from a template. They are assembled by competing enzymes in the ER and Golgi, so a single site carries a <b>distribution</b> of structures — microheterogeneity — that changes with cell state, nutrient supply, disease and manufacturing conditions. Glycans govern protein folding and half-life, cell–cell recognition, pathogen entry and immune activation, and they are the dominant quality attribute of therapeutic antibodies.</p>
 <p>The analysis has two branches: <b>glycomics</b> (release the glycans, profile the structures) and <b>glycoproteomics</b> (keep them attached, identify peptide + glycan + site). The second is harder and more informative, and it is where most method development now sits.</p>`,
 objectives:['Describe N- and O-glycan classes and the SNFG notation','Choose between released-glycan and intact-glycopeptide workflows','Interpret oxonium ions and choose fragmentation accordingly','Explain why mass alone gives composition, not structure','Run and critically assess a glycoproteomics search and its FDR','Apply glycan analysis to biologics and biomarker questions'],
 concepts:[
  {title:'What is attached, and where',html:`<ul><li><b>N-glycans</b> attach to asparagine in the sequon N-X-S/T (X ≠ P). All share a core of two HexNAc and three Hex, then branch into high-mannose, hybrid and complex classes; core fucosylation and terminal sialylation are common and functionally decisive.</li>
  <li><b>O-glycans</b> attach to serine/threonine with no consensus sequon, start with GalNAc (mucin-type) among several core types, and are short and dense on mucins. Site localisation is harder precisely because there is no sequon to anchor the search.</li>
  <li><b>Other classes</b>: O-GlcNAc (single sugar, nucleocytoplasmic, signalling — closer in spirit to phosphorylation), GPI anchors, C-mannosylation, and glycosaminoglycans (heparan/chondroitin sulfate), which need entirely separate methods.</li>
  <li><b>SNFG</b> (Symbol Nomenclature for Glycans) is the standard cartoon vocabulary: green circle mannose, yellow circle galactose, blue square GlcNAc, yellow square GalNAc, red triangle fucose, purple diamond NeuAc. Use it; prose descriptions of glycans are unreadable.</li>
  <li><b>Microheterogeneity vs macroheterogeneity</b>: which structures occupy a site, versus whether the site is occupied at all. Both are measurable and both matter.</li></ul>`},
  {title:'Released glycans or intact glycopeptides?',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Approach</th><th>Gives</th><th>Loses</th></tr></thead><tbody>
  <tr><td>Released N-glycans (PNGase F), labelled (2-AB, procainamide, RapiFluor) and run by HILIC-FLD-MS</td><td>Excellent structural profiling, quantitative, isomer separation</td><td>All site and protein information</td></tr>
  <tr><td>Permethylated glycans by MALDI or LC-MS</td><td>Improved ionisation, linkage information from fragmentation</td><td>Site information; extra chemistry</td></tr>
  <tr><td>Porous graphitised carbon LC-MS of native glycans</td><td>Isomer separation, including O-glycans after reductive release</td><td>Site information; demanding chromatography</td></tr>
  <tr><td>Intact glycopeptides (glycoproteomics)</td><td>Peptide, site and glycan composition together</td><td>Structural detail; much harder search and FDR</td></tr>
  <tr><td>Lectin or antibody arrays / lectin blots</td><td>Fast, cheap screening of motifs</td><td>Low specificity; no structure</td></tr>
  <tr><td>Glycan microarrays</td><td>Binding specificity of a lectin, antibody or pathogen</td><td>Measures recognition, not the sample's glycome</td></tr></tbody></table></div>
  <p><b>Enrichment</b> for glycopeptides: HILIC, lectin affinity (ConA, WGA for broad classes), hydrazide capture (loses the glycan), or boronic acid. Enrichment is biased by design — report it, because the bias shapes the glycan classes you can see.</p>`},
  {title:'Fragmentation and site localisation',anim:'glyfrag',caption:'Glycosidic bonds break first. Getting peptide sequence and glycan in the same experiment is the whole trick.',html:`<ul><li><b>Oxonium ions</b> are the diagnostic that a spectrum contains a glycopeptide at all: m/z 204.087 (HexNAc), 366.140 (Hex-HexNAc), 274.092/292.103 (NeuAc), 138.055/168.066 (HexNAc fragments). Instruments can use them to trigger a second scan.</li>
  <li><b>HCD</b> strips the glycan and gives little backbone; <b>ETD/EThcD</b> keeps the glycan attached and sequences the peptide, which is what localises the site; <b>stepped collision energy</b> is the pragmatic compromise and the common default.</li>
  <li><b>Site localisation</b> needs c/z (or b/y) ions bracketing the modified residue. For peptides with several S/T residues — routine in O-glycoproteomics — report localisation confidence, not just a site.</li>
  <li><b>Charge state matters</b>: ETD efficiency rises with charge, so glycopeptides often need 3+ or higher.</li></ul>`},
  {title:'Search, scoring and FDR',html:`<p>Glycoproteomic search multiplies the peptide space by a glycan database, so the same error-rate problems appear as in open search:</p>
  <ul><li><b>Tools</b>: pGlyco3, MSFragger-Glyco (glyco mode in FragPipe), Byonic, GlycReSoft, O-Pair Search (MetaMorpheus) for O-glycopeptides, GlycoDecipher.</li>
  <li><b>Two FDRs</b>: peptide identification and glycan assignment are separate problems. Good tools report both and a combined estimate — a 1% peptide FDR says nothing about whether the glycan is right.</li>
  <li><b>Glycan databases</b> constrain the space using biosynthetic rules. That makes search tractable and systematically blinds you to unusual glycans, which is a real trade-off in non-human or engineered systems.</li>
  <li><b>Decoy glycans</b> (mass-shifted or shuffled compositions) are the standard way to estimate glycan-level error.</li>
  <li><b>Quantification</b>: label-free or TMT per glycopeptide; report <b>site occupancy</b> and <b>relative glycoform distribution per site</b> separately, since a change in one looks like a change in the other if you only measure totals.</li></ul>`},
  {title:'Composition is not structure',html:`<p>A measured mass gives a composition — so many Hex, HexNAc, dHex, NeuAc. It does not give linkage, branching or anomericity, and the same composition can correspond to many structures with different biology. The lab makes the scale of this ambiguity concrete.</p>
  <ul><li><b>α2,3 vs α2,6 sialic acid</b> determines influenza receptor preference and antibody effector behaviour; the masses are identical.</li>
  <li><b>Core versus antennary fucose</b> on IgG changes ADCC by an order of magnitude; the composition is the same.</li>
  <li><b>Resolving isomers</b>: exoglycosidase sequencing (sequential digestion with linkage-specific enzymes), PGC chromatography, ion mobility (including cyclic IMS), and MS<sup>n</sup> on permethylated glycans.</li>
  <li><b>NeuGc vs NeuAc</b> differ by one oxygen; humans do not make NeuGc, so detecting it indicates animal-derived material — a safety-relevant finding in biologics.</li>
  <li><b>Sulfate and phosphate</b> differ by 9.5 mDa — resolvable only at high resolving power.</li></ul>`},
  {title:'Where it is used',html:`<ul><li><b>Biotherapeutics</b>: glycosylation is a critical quality attribute. Afucosylated IgG1 has strongly enhanced ADCC; high mannose shortens serum half-life; terminal α-Gal and NeuGc are immunogenicity risks; sialylation affects anti-inflammatory activity. Biosimilar comparability is largely a glycan argument.</li>
  <li><b>Biomarkers</b>: IgG glycosylation shifts with age and inflammation; altered sialylation and branching accompany many cancers; <b>congenital disorders of glycosylation</b> are diagnosed from transferrin glycoform patterns.</li>
  <li><b>Infection and immunity</b>: glycan receptors determine tropism (sialic acid linkage for influenza), and heavily glycosylated viral spikes shield epitopes — a direct input to vaccine design.</li>
  <li><b>Cell-surface biology</b>: glycan-binding receptors (siglecs, galectins, selectins) mediate immune regulation and trafficking; the glycocalyx is increasingly treated as a druggable layer.</li>
  <li><b>Databases</b>: GlyGen, GlyTouCan (structure accessions), GlyConnect, UniCarbKB, and the SNFG standard for depiction.</li></ul>`}
 ],
 workflow:{title:'Glycoproteomics and glycan profiling',steps:[
  {phase:'pre',name:'Decide the question',tools:'—',in:'Biological question',out:'Workflow choice',what:'Structure profiling → released glycans. Site-specific occupancy → intact glycopeptides. Both, if the question needs both.'},
  {phase:'wet',name:'Release or digest',tools:'PNGase F; trypsin/chymotrypsin/OpeRATOR',in:'Protein',out:'Glycans or glycopeptides',what:'PNGase F releases N-glycans (and converts N→D, a useful 0.984 Da marker of former occupancy). O-glycopeptides need specific proteases.'},
  {phase:'wet',name:'Label or enrich',tools:'2-AB/RapiFluor; HILIC, lectin, boronate',in:'Glycans/glycopeptides',out:'Prepared sample',what:'Labelling improves fluorescence and ionisation; enrichment is biased — record which you used.'},
  {phase:'raw',name:'LC-MS/MS',tools:'HILIC-FLD-MS or RP with stepped CE / EThcD',in:'Prepared sample',out:'Raw files',what:'Trigger ETD on oxonium ions for site localisation; PGC when isomers matter.'},
  {phase:'pre',name:'Search',tools:'pGlyco3, FragPipe-Glyco, Byonic, O-Pair',in:'Raw files',out:'Glycopeptide IDs',what:'Peptide database plus glycan database; stepped CE spectra; report both FDRs.',cmd:'# FragPipe glyco workflow (command-line equivalent of the Glyco-N-HCD workflow)\nphilosopher workspace --init\nmsfragger -Xmx64G fragger_glyco.params raw/*.mzML\nphilosopher peptideprophet --nonparam --expectscore --decoyprobs --masswidth 4000 *.pepXML\nphilosopher filter --psm 0.01 --ion 0.01 --pep 0.01 --tag rev_\nphilosopher report'},
  {phase:'qc',name:'Assess identifications',tools:'oxonium check, decoy glycans',in:'IDs',out:'Filtered IDs',what:'Spectra without oxonium ions are not glycopeptides; estimate glycan-level FDR with decoy glycans.',qc:'Glycan FDR reported separately from peptide FDR.'},
  {phase:'core',name:'Localise sites',tools:'EThcD c/z ions, localisation scores',in:'Filtered IDs',out:'Site assignments',what:'Report localisation confidence, especially for O-glycopeptides with multiple S/T.'},
  {phase:'core',name:'Quantify',tools:'LFQ or TMT; FLD peak areas',in:'Site assignments',out:'Glycoform table',what:'Separate site occupancy from the relative distribution of glycoforms at that site.'},
  {phase:'down',name:'Resolve isomers where it matters',tools:'exoglycosidases, PGC, ion mobility',in:'Key glycoforms',out:'Structures',what:'Only for the structures the conclusion depends on — it is slow work.'},
  {phase:'out',name:'Report in standard form',tools:'SNFG, GlyTouCan accessions, MIRAGE',in:'Results',out:'Report',what:'SNFG cartoons, composition notation, accessions where structures are assigned, and the MIRAGE reporting guidelines.'}]},
 codeIntro:'Composition arithmetic, oxonium-ion screening of raw spectra, and summarising site-specific glycoform distributions.',
 code:[
  {title:'Enumerate compositions for a mass',lang:'python',code:'from itertools import product\n\nRES = {"HexNAc": 203.0794, "Hex": 162.0528, "dHex": 146.0579,\n       "NeuAc": 291.0954, "NeuGc": 307.0903}\n\ndef compositions(target, ppm=10, n_glycan=True, allow_neugc=False):\n    tol = target * ppm / 1e6\n    out = []\n    rng = dict(HexNAc=range(0, 11), Hex=range(0, 15), dHex=range(0, 6),\n               NeuAc=range(0, 7), NeuGc=range(0, 5 if allow_neugc else 1))\n    for hn, h, f, s, sg in product(*rng.values()):\n        m = hn*RES["HexNAc"] + h*RES["Hex"] + f*RES["dHex"] + s*RES["NeuAc"] + sg*RES["NeuGc"]\n        if abs(m - target) > tol:\n            continue\n        if n_glycan and (hn < 2 or h < 3 or f > hn or s + sg > max(0, hn - 2)):\n            continue                       # core GlcNAc2Man3 and plausible capping\n        out.append(dict(HexNAc=hn, Hex=h, dHex=f, NeuAc=s, NeuGc=sg,\n                        mass=round(m, 4), ppm=round((m - target)/target*1e6, 1)))\n    return sorted(out, key=lambda c: abs(c["ppm"]))\n\nfor c in compositions(2204.7724):\n    print(c)\nprint("unconstrained:", len(compositions(2204.7724, n_glycan=False)), "candidates")',note:'Run it without constraints to see how much of the answer is the biosynthetic prior rather than the measurement.'},
  {title:'Screen spectra for oxonium ions',lang:'python',code:'from pyteomics import mzml\nimport numpy as np\n\nOX = [138.0550, 168.0655, 186.0761, 204.0867, 274.0921, 292.1027, 366.1395]\nTOL = 0.01\n\ndef has_oxonium(mz, inten, need=3, min_frac=0.02):\n    if len(mz) == 0:\n        return False\n    base = inten.max()\n    hits = sum(1 for o in OX\n               if ((np.abs(mz - o) < TOL) & (inten > base * min_frac)).any())\n    return hits >= need\n\nn = g = 0\nwith mzml.read("run.mzML") as reader:\n    for spec in reader:\n        if spec.get("ms level") != 2:\n            continue\n        n += 1\n        if has_oxonium(spec["m/z array"], spec["intensity array"]):\n            g += 1\nprint(f"{g}/{n} MS2 spectra ({g/n:.1%}) look glycopeptide-derived")\n# low percentage after HILIC enrichment means the enrichment failed, not the biology',note:'This is the cheapest QC in glycoproteomics and it runs before any search.'},
  {title:'Site occupancy versus glycoform distribution',lang:'r',code:'library(dplyr); library(tidyr)\n\ngp <- read.delim("glycopeptides.tsv")   # protein, site, glycan, sample, intensity\nnaked <- read.delim("nonglyco_peptides.tsv")  # same peptide, unmodified\n\n# 1. macroheterogeneity: is the site occupied at all?\nocc <- gp |> group_by(protein, site, sample) |> summarise(gly = sum(intensity), .groups = "drop") |>\n  left_join(naked, by = c("protein", "site", "sample")) |>\n  mutate(occupancy = gly / (gly + intensity))\n\n# 2. microheterogeneity: given occupancy, which glycoforms?\ndist <- gp |> group_by(protein, site, sample) |>\n  mutate(rel = intensity / sum(intensity)) |> ungroup()\n\n# these answer different questions and can move in opposite directions\nocc |> filter(protein == "IGHG1") |> select(site, sample, occupancy) |> head()\ndist |> filter(protein == "IGHG1") |> group_by(glycan) |>\n  summarise(mean_rel = mean(rel)) |> arrange(desc(mean_rel)) |> head(8)',note:'Reporting only summed glycopeptide intensity conflates "less protein at that site" with "different sugars at that site".'},
  {title:'IgG glycoform summary — the biologics view',lang:'python',code:'import pandas as pd\n\ng = pd.read_csv("igg_fc_glycoforms.csv")      # glycan, rel_abundance (sums to 1 per sample)\n\ndef frac(mask): return g.loc[mask, "rel_abundance"].sum()\n\nafuc   = frac(~g.glycan.str.contains("F"))                 # fucose absent -> higher ADCC\nhighman= frac(g.glycan.str.match(r"Man[5-9]"))             # faster clearance\nsial   = frac(g.glycan.str.contains("S"))\ngal0   = frac(g.glycan.str.contains("G0"))\n\nfor name, v, note in [("afucosylated", afuc, "ADCC"), ("high mannose", highman, "clearance"),\n                      ("sialylated", sial, "anti-inflammatory"), ("G0", gal0, "inflammation marker")]:\n    print(f"{name:14s} {v:6.1%}   ({note})")\n\nif g.glycan.str.contains("NeuGc|aGal").any():\n    print("WARNING: non-human epitope detected - immunogenicity risk")'}],
 sim:'compLab', simTitle:'Lab: what glycan is that mass?', simIntro:'Press "jump to a common glycan", then widen the mass tolerance and switch off the biosynthetic constraints. Watch one measured mass turn into a list of candidates — and remember each candidate covers many structures.',
 sims:{compLab}, anims:{glyHero,glyfrag},
 pitfalls:[
  {t:'Reporting composition as structure',d:'Linkage and branching isomers share a mass and differ in biology.'},
  {t:'One FDR for peptide and glycan',d:'They are separate problems; a correct peptide can carry the wrong glycan.'},
  {t:'HCD only',d:'Strips the glycan and leaves the site unlocalised; use EThcD or stepped energy.'},
  {t:'Ignoring enrichment bias',d:'HILIC, lectins and hydrazide each select different glycan classes.'},
  {t:'Confusing occupancy with glycoform change',d:'Report macro- and microheterogeneity separately.'},
  {t:'Glycan database as ground truth',d:'Biosynthetic constraints make search feasible and hide unusual glycans.'},
  {t:'Sulfate/phosphate confusion',d:'9.5 mDa apart — needs high resolving power.'},
  {t:'Prose instead of SNFG',d:'Use the standard cartoons and accessions; glycan names in text are ambiguous.'},
  {t:'Forgetting PNGase F leaves a mark',d:'N→D conversion (+0.984 Da) is evidence of former occupancy, and a source of false deamidation calls.'}],
 practice:{intro:'Glycan analysis has two persistent confusions: composition reported as structure, and peptide FDR reported as if it covered the glycan.',dos:['<b>Use SNFG cartoons and shorthand notation</b> at the level you actually established.','<b>Report peptide-level and glycan-level FDR separately</b>, with decoy glycans for the latter.','<b>Use EThcD or stepped energy</b> so the site is localised and the glycan retained.','<b>Screen spectra for oxonium ions</b> as a first QC.','<b>Report site occupancy and glycoform distribution separately.</b>','<b>Record the enrichment method</b> — HILIC, lectin and hydrazide each select different classes.','<b>Resolve isomers only where the conclusion needs it</b>, with exoglycosidases, PGC or ion mobility.'],donts:['<b>Don\'t write a slash (sn-style site assignment) or a structure when you have only a composition.</b>','<b>Don\'t rely on a single global FDR.</b>','<b>Don\'t interpret α2,3 vs α2,6 or core vs antennary fucose from mass.</b>','<b>Don\'t ignore that the glycan database constrains what can be found.</b>','<b>Don\'t confuse sulfate and phosphate</b> (9.5 mDa apart) at low resolving power.','<b>Don\'t report NeuGc in a human sample without considering animal-derived material.</b>'],recovery:[{s:'Many glycopeptide IDs but few oxonium ions',c:'False identifications.',f:'Filter on oxonium-ion presence; re-estimate FDR with decoy glycans.'},{s:'One composition matches several plausible structures',c:'Normal — mass gives composition only.',f:'Report the composition; add isomer-resolving chromatography or ion mobility if structure is the claim.'},{s:'Apparent change in glycosylation that tracks protein abundance',c:'Occupancy and abundance conflated.',f:'Normalise glycopeptide intensity to the unmodified peptide from the same protein.'},{s:'Unexpected glycan compositions dominate',c:'Database too permissive, or non-human expression system.',f:'Constrain by biosynthetic rules appropriate to the organism; check for plant/insect-type glycans if relevant.'}],rules:'<b>Composition is not structure, and peptide FDR is not glycan FDR.</b> State both levels explicitly.'},
 quiz:[
  {q:'Why is glycosylation inherently heterogeneous?',o:['Mass spectrometry is imprecise','Glycans are built by competing enzymes with no template or proofreading','Glycans degrade during prep','Sequons are ambiguous'],a:1,why:'The product of a branched enzymatic pathway is a distribution.'},
  {q:'An MS2 spectrum shows a strong peak at m/z 204.087. This indicates:',o:['A tryptic peptide','A HexNAc oxonium ion — the spectrum is probably from a glycopeptide','A phosphopeptide','A contaminant'],a:1,why:'Oxonium ions are the diagnostic signature and can trigger ETD.'},
  {q:'Which fragmentation localises the glycosylation site?',o:['HCD at high energy','ETD/EThcD, which cleaves the backbone while retaining the glycan','CID of released glycans','MALDI'],a:1,why:'c/z ions bracketing the residue give the site.'},
  {q:'Two samples have identical glycan compositions but different influenza receptor binding. The likely difference:',o:['Sample preparation','Sialic acid linkage (α2,3 vs α2,6), which is isomeric','Mass calibration','Protein abundance'],a:1,why:'Isomers are mass-identical and biologically distinct.'},
  {q:'Detecting NeuGc on a biotherapeutic matters because:',o:['It increases potency','Humans do not synthesise it, so it indicates animal-derived material and immunogenicity risk','It is a contaminant of the instrument','It changes the peptide sequence'],a:1,why:'A safety-relevant quality attribute.'},
  {q:'Released-glycan workflows (PNGase F + HILIC-FLD) give excellent structural profiles but lose:',o:['Quantification','Site and protein information','Isomer separation','Sensitivity'],a:1,why:'Which is exactly why intact glycopeptide analysis exists.'},
  {q:'Afucosylated IgG1 is of interest because:',o:['It is easier to purify','It shows markedly enhanced antibody-dependent cellular cytotoxicity','It has no glycan','It is non-immunogenic'],a:1,why:'Core fucose strongly modulates FcγRIIIa binding.'},
  {q:'After PNGase F treatment, formerly glycosylated asparagines appear as:',o:['Unchanged','Aspartate, +0.984 Da — useful evidence and a source of false deamidation calls','Glutamine','Missing residues'],a:1,why:'The enzyme deamidates the asparagine when releasing the glycan.'}],
 resources:[
  {t:'GlyGen',u:'https://www.glygen.org/',d:'integrated glycan and glycoprotein data'},
  {t:'GlyTouCan',u:'https://glytoucan.org/',d:'glycan structure accession registry'},
  {t:'GlyConnect',u:'https://glyconnect.expasy.org/',d:'site-specific glycosylation data'},
  {t:'SNFG',u:'https://www.ncbi.nlm.nih.gov/glycans/snfg.html',d:'symbol nomenclature for glycans'},
  {t:'pGlyco3',u:'https://github.com/pFindStudio/pGlyco3',d:'glycopeptide search with glycan-level FDR'},
  {t:'FragPipe glyco workflows',u:'https://fragpipe.nesvilab.org/docs/tutorial_glyco.html',d:'MSFragger-Glyco N- and O-glycoproteomics'},
  {t:'O-Pair Search (MetaMorpheus)',u:'https://github.com/smith-chem-wisc/MetaMorpheus',d:'O-glycopeptide localisation'},
  {t:'MIRAGE guidelines',u:'https://www.beilstein-institut.de/en/projects/mirage/',d:'minimum reporting for glycomics experiments'},
  {t:'Essentials of Glycobiology',u:'https://www.ncbi.nlm.nih.gov/books/NBK579918/',d:'the standard open textbook'}]
});
})();
