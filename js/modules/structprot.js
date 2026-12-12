/* Module: Structural proteomics */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: methods by what they see ---- */
function structHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['A structure is a model that explains data','Different methods see different things','MS methods report on structure in solution','Prediction fills the gaps — with its own confidence'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ let d='M120,220 '; for(let i=0;i<=60;i++){ const x=120+i*9, y=220+Math.sin(i*0.5)*38*Math.exp(-Math.pow((i-30)/34,2))-Math.cos(i*0.23)*22; d+=`L${x},${y} `; }
      g+=`<path d="${d}" stroke="var(--C)" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`;
      g+=`<text x="120" y="300" font-size="13" fill="var(--mute)">coordinates are an interpretation of density, restraints or predictions — always with error</text>`; }
    if(ph===1){ const M=[['X-ray crystallography','atomic, crystal lattice','var(--C)',0.95],['Cryo-EM','atomic to near-atomic, vitrified','var(--T)',0.88],['Cryo-ET','in situ, lower resolution','var(--A)',0.45],['NMR','atomic, in solution, small proteins','var(--G)',0.8],['SAXS','shape in solution','var(--mute)',0.25]];
        M.forEach(([n,d,c,r],i)=>{ const y=78+i*50; g+=`<text x="230" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text><rect x="244" y="${y}" width="${r*380}" height="18" rx="5" fill="${c}"/><text x="${254+r*380}" y="${y+14}" font-size="11.5" fill="var(--mute)">${d}</text>`; }); }
    if(ph===2){ const M=[['HDX-MS','which regions are solvent-exposed or protected'],['XL-MS','which residues are within a crosslinker span'],['LiP-MS','which regions change conformation, proteome-wide'],['TPP / CETSA','what changes thermal stability — ligand binding in cells'],['Native MS','intact complex mass, stoichiometry, subunit exchange']];
        M.forEach(([n,d],i)=>{ const y=78+i*48; g+=`<rect x="110" y="${y}" width="150" height="32" rx="7" fill="var(--panel2)" stroke="var(--line)"/><text x="185" y="${y+21}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${n}</text><text x="280" y="${y+21}" font-size="12.5" fill="var(--mute)">${d}</text>`; }); }
    if(ph===3){ const rnd=R.rng(3);
      g+=`<text x="110" y="76" font-size="12.5" fill="var(--mute)">per-residue confidence (pLDDT)</text>`;
      for(let i=0;i<120;i++){ const v=(i<45||(i>62&&i<110))?82+rnd()*14:35+rnd()*20;
        const c=v>90?'#1d4ed8':v>70?'#38bdf8':v>50?'#facc15':'#f97316';
        g+=`<rect x="${110+i*4.8}" y="${190-v*1.1}" width="4" height="${v*1.1}" fill="${c}"/>`; }
      g+=`<text x="110" y="240" font-size="12.5" fill="var(--ink)">confident domains, low-confidence linker — usually flexible, not wrong</text>`;
      g+=`<text x="110" y="276" font-size="12.5" fill="var(--mute)">but high pLDDT in two domains says nothing about how they are arranged relative to one another:</text><text x="110" y="300" font-size="12.5" fill="var(--T)">that is what PAE is for.</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- MS structural methods ---- */
function msstruct(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['HDX-MS','Backbone amide hydrogens exchange with deuterium from solvent. Exposed, dynamic regions exchange fast; folded or bound regions are protected. Comparing apo and ligand-bound states maps binding interfaces and allostery without a crystal.','var(--C)'],
   ['XL-MS','A bifunctional crosslinker couples residues within a fixed span. After digestion, crosslinked peptide pairs give residue-level distance restraints — enough to place domains or validate a predicted interface.','var(--T)'],
   ['LiP-MS','Brief proteolysis under native conditions clips accessible loops. Structural changes alter which sites are cut, so comparing conditions finds conformational change across the whole proteome at once.','var(--A)'],
   ['TPP / CETSA','Heat cells, keep what stays soluble, quantify by MS. Ligand binding usually stabilises a protein, shifting its melting curve — target engagement measured in intact cells.','var(--G)'],
   ['Native MS','Ionise intact complexes gently. Measured mass gives subunit stoichiometry, bound ligand or lipid, and — with activation — the order in which subunits fall off.','#8b5cf6']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${k[2]}">${k[0]}</text>`;
    const rnd=R.rng(11+cur*7);
    if(cur===0){ ['apo','+ ligand'].forEach((lab,r)=>{ const y=100+r*95;
        g+=`<text x="100" y="${y+18}" text-anchor="end" font-size="12.5" fill="var(--ink)">${lab}</text>`;
        for(let i=0;i<48;i++){ const prot=(i>18&&i<30)?(r?0.85:0.2):0.25+0.2*Math.sin(i/4);
          const c=prot>0.6?'var(--C)':prot>0.35?'#93c5fd':'#fde68a';
          g+=`<rect x="${112+i*13}" y="${y}" width="11" height="26" fill="${c}"/>`; } });
      g+=`<text x="112" y="265" font-size="12.5" fill="var(--mute)">blue = protected from exchange · yellow = fast exchanging → the ligand protects residues ~19–30</text>`; }
    if(cur===1){ ['','' ].forEach(()=>{}); let d1='M120,140 ', d2='M120,230 ';
      for(let i=0;i<=56;i++){ d1+=`L${120+i*10},${140+Math.sin(i*0.42)*26} `; d2+=`L${120+i*10},${230+Math.cos(i*0.37)*22} `; }
      g+=`<path d="${d1}" stroke="var(--T)" stroke-width="5" fill="none"/><path d="${d2}" stroke="var(--C)" stroke-width="5" fill="none"/>`;
      [[18,34],[33,22],[46,47]].forEach(([a,b])=>{ const x1=120+a*10,y1=140+Math.sin(a*0.42)*26,x2=120+b*10,y2=230+Math.cos(b*0.37)*22;
        g+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${x1}" cy="${y1}" r="4.5" fill="var(--ink)"/><circle cx="${x2}" cy="${y2}" r="4.5" fill="var(--ink)"/>`; });
      g+=`<text x="120" y="285" font-size="12.5" fill="var(--mute)">each crosslink: "these two residues were within ~30 Å" — a restraint, not a structure</text>`; }
    if(cur===2){ ['condition A','condition B'].forEach((lab,r)=>{ const y=110+r*80;
        g+=`<text x="104" y="${y+16}" text-anchor="end" font-size="12.5" fill="var(--ink)">${lab}</text><rect x="116" y="${y}" width="600" height="24" rx="5" fill="var(--panel2)" stroke="var(--line)"/>`;
        const cuts=r?[90,210,350,430,560]:[90,210,350,560];
        cuts.forEach(c=>g+=`<line x1="${116+c}" y1="${y-8}" x2="${116+c}" y2="${y+32}" stroke="${(r&&c===430)?'var(--A)':'var(--mute)'}" stroke-width="${(r&&c===430)?3:2}"/>`); });
      g+=`<text x="116" y="255" font-size="12.5" fill="var(--A)">a new cut site in B = that region became accessible → conformational change</text>`; }
    if(cur===3){ g+=`<line x1="110" y1="250" x2="700" y2="250" stroke="var(--line)"/><text x="400" y="278" text-anchor="middle" font-size="12" fill="var(--mute)">temperature →</text>`;
      [['no drug',0,'var(--mute)'],['+ drug',6,'var(--G)']].forEach(([lab,sh,c])=>{ let d=''; for(let x=0;x<=580;x+=8){ const T=x/580*20+40; const y=250-180/(1+Math.exp((T-(52+sh))*0.9)); d+=(x?'L':'M')+(110+x)+','+y; }
        g+=`<path d="${d}" stroke="${c}" stroke-width="3" fill="none"/>`; });
      g+=`<text x="520" y="120" font-size="12.5" fill="var(--G)">+ drug: melting point shifted</text><text x="520" y="142" font-size="12.5" fill="var(--mute)">→ target engaged in cells</text>`; }
    if(cur===4){ g+=`<line x1="110" y1="250" x2="700" y2="250" stroke="var(--line)"/><text x="400" y="278" text-anchor="middle" font-size="12" fill="var(--mute)">m/z →</text>`;
      [[200,120,'monomer'],[330,180,'dimer'],[470,210,'tetramer'],[600,90,'+ lipid']].forEach(([x,h,lab])=>{ g+=`<rect x="${x}" y="${250-h}" width="16" height="${h}" fill="#8b5cf6"/><text x="${x+8}" y="${242-h}" text-anchor="middle" font-size="11.5" fill="var(--ink)">${lab}</text>`; });
      g+=`<text x="120" y="105" font-size="12.5" fill="var(--mute)">intact mass resolves which species are present and what they carry</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: read a PAE matrix ---- */
function paeLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Chain A length (residues) <output></output></span><input type="range" id="pa" min="60" max="400" step="10" value="180"></label>
   <label><span>Chain B length (residues) <output></output></span><input type="range" id="pb" min="0" max="400" step="10" value="140"></label>
   <label><span>Domains within chain A <output></output></span><input type="range" id="pd" min="1" max="4" value="2"></label>
   <label><span>Rigidity between A’s domains <output></output></span><input type="range" id="pr" min="0" max="100" value="25"></label>
   <label><span>Confidence of the A–B interface <output></output></span><input type="range" id="pi" min="0" max="100" value="60"></label>
   <label><span>Disordered fraction <output></output></span><input type="range" id="px" min="0" max="50" step="5" value="15"></label>
   <p class="note">A simulated prediction. Blue in the PAE matrix means "if we align on residue i, residue j is where we say it is"; the blocks are domains. Off-diagonal blocks are the only thing that tells you how parts are arranged relative to each other.</p></div>
   <div><div class="fig" style="min-height:330px"><svg id="ppl"></svg></div><div class="stats" id="pst"></div><div class="verdict" id="pvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+((i.id==='pr'||i.id==='pi'||i.id==='px')?'%':''); i.addEventListener('input',f); f();});
  const paint=()=>{ const LA=+R.$('#pa',el).value, LB=+R.$('#pb',el).value, nd=+R.$('#pd',el).value,
      rig=+R.$('#pr',el).value/100, iface=+R.$('#pi',el).value/100, dis=+R.$('#px',el).value/100;
    const L=LA+LB; const rnd=R.rng(77);
    /* block assignment */
    const blk=new Array(L); const dLen=Math.floor(LA*(1-dis)/nd);
    for(let i=0;i<L;i++){ if(i>=LA){ blk[i]=nd; continue; }
      const d=Math.min(nd-1,Math.floor(i/Math.max(1,Math.floor(LA/nd))));
      blk[i]=(i%Math.max(1,Math.floor(LA/nd)))>dLen?-1:d; }
    const plddt=new Array(L); for(let i=0;i<L;i++) plddt[i]=blk[i]<0?34+rnd()*24:80+rnd()*16;
    const pae=(i,j)=>{ const bi=blk[i],bj=blk[j];
      if(bi<0||bj<0) return 18+rnd()*12;
      if(bi===bj) return 1.5+Math.abs(i-j)/120*2.5+rnd()*1.2;
      const cross=(bi===nd)!==(bj===nd);
      const conf=cross?iface:rig;
      return (1-conf)*(20+rnd()*9)+conf*(3+rnd()*3); };
    const svg=R.$('#ppl',el), W=svg.parentNode.clientWidth||520, H=330;
    const S=Math.min(W-150,236); const px=S/L; const ox=56, oy=22;
    const col=v=>{ const t=Math.min(1,v/31); const c1=[13,59,140], c2=[255,255,255];
      const r=Math.round(c1[0]+(c2[0]-c1[0])*t), g2=Math.round(c1[1]+(c2[1]-c1[1])*t), b=Math.round(c1[2]+(c2[2]-c1[2])*t); return `rgb(${r},${g2},${b})`; };
    let g=`<text x="${ox}" y="14" font-size="11.5" fill="var(--mute)">PAE (Å) — dark = confident relative position</text>`;
    const step=Math.max(1,Math.round(L/60));
    for(let i=0;i<L;i+=step) for(let j=0;j<L;j+=step)
      g+=`<rect x="${(ox+j*px).toFixed(1)}" y="${(oy+i*px).toFixed(1)}" width="${(px*step+0.6).toFixed(1)}" height="${(px*step+0.6).toFixed(1)}" fill="${col(pae(i,j))}"/>`;
    g+=`<rect x="${ox}" y="${oy}" width="${S}" height="${S}" fill="none" stroke="var(--line)"/>`;
    if(LB>0){ g+=`<line x1="${ox+LA*px}" y1="${oy}" x2="${ox+LA*px}" y2="${oy+S}" stroke="var(--A)" stroke-width="1.6"/><line x1="${ox}" y1="${oy+LA*px}" x2="${ox+S}" y2="${oy+LA*px}" stroke="var(--A)" stroke-width="1.6"/>`;
      g+=`<text x="${ox+LA*px/2}" y="${oy+S+15}" text-anchor="middle" font-size="11.5" fill="var(--mute)">chain A</text><text x="${ox+LA*px+LB*px/2}" y="${oy+S+15}" text-anchor="middle" font-size="11.5" fill="var(--A)">chain B</text>`; }
    /* pLDDT track to the right */
    const tx=ox+S+28, tw=W-tx-16;
    g+=`<text x="${tx}" y="14" font-size="11.5" fill="var(--mute)">pLDDT</text>`;
    for(let i=0;i<L;i+=step){ const v=plddt[i]; const c=v>90?'#1d4ed8':v>70?'#38bdf8':v>50?'#facc15':'#f97316';
      g+=`<rect x="${tx}" y="${(oy+i*px).toFixed(1)}" width="${Math.max(4,v/100*tw).toFixed(1)}" height="${(px*step+0.6).toFixed(1)}" fill="${c}"/>`; }
    g+=`<line x1="${tx+70/100*tw}" y1="${oy}" x2="${tx+70/100*tw}" y2="${oy+S}" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="${tx+70/100*tw}" y="${oy+S+15}" text-anchor="middle" font-size="10.5" fill="var(--mute)">70</text>`;
    /* legend */
    for(let i=0;i<=30;i++) g+=`<rect x="${ox+i*6}" y="${oy+S+28}" width="6.4" height="10" fill="${col(i)}"/>`;
    g+=`<text x="${ox}" y="${oy+S+54}" font-size="10.5" fill="var(--mute)">0 Å</text><text x="${ox+186}" y="${oy+S+54}" font-size="10.5" fill="var(--mute)">30 Å</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    /* metrics */
    let sum=0,n=0; for(let i=0;i<LA;i+=2) for(let j=0;j<LA;j+=2){ if(blk[i]>=0&&blk[j]>=0&&blk[i]!==blk[j]){sum+=pae(i,j);n++;} }
    const interDom=n?sum/n:null;
    let s2=0,n2=0; for(let i=0;i<LA;i+=2) for(let j=LA;j<L;j+=2){ if(blk[i]>=0){s2+=pae(i,j);n2++;} }
    const interChain=n2?s2/n2:null;
    const meanP=plddt.reduce((a,b)=>a+b,0)/L;
    const iptm=LB>0?Math.max(0.05,Math.min(0.95,iface*0.85+0.08)):null;
    R.$('#pst',el).innerHTML=`<div class="stat"><b>${meanP.toFixed(0)}</b><span>mean pLDDT</span></div><div class="stat"><b>${interDom===null?'—':interDom.toFixed(1)+' Å'}</b><span>mean PAE between A's domains</span></div><div class="stat"><b>${interChain===null?'—':interChain.toFixed(1)+' Å'}</b><span>mean PAE across the interface</span></div><div class="stat"><b>${iptm===null?'—':iptm.toFixed(2)}</b><span>ipTM</span></div>`;
    let v='';
    if(meanP>80&&interDom!==null&&interDom>15) v+=`<b>High pLDDT, uninformative PAE.</b> Each domain is predicted confidently (mean pLDDT ${meanP.toFixed(0)}), but the mean PAE between them is ${interDom.toFixed(1)} Å — the model does not know how they sit relative to one another. Reporting this as "a confident structure" is the single most common misreading of a prediction. Treat the domains as correct and their arrangement as unknown. `;
    else if(interDom!==null&&interDom<8) v+=`The domains are confidently positioned relative to each other (PAE ${interDom.toFixed(1)} Å), so the overall architecture is a real prediction, not an arbitrary pose. `;
    if(dis>0.25) v+=`A large low-pLDDT fraction usually means <b>intrinsic disorder</b>, not failure. Low pLDDT is a reasonable disorder predictor — but it cannot distinguish "disordered" from "ordered only when bound to a partner that is not in the model". `;
    if(LB>0){ if(interChain>12||iface<0.4) v+=`<b>The interface is not supported:</b> PAE across chains is ${interChain.toFixed(1)} Å and ipTM ${iptm.toFixed(2)}. Treat this pair as a negative result rather than a weak positive. `;
      else v+=`The interface looks credible (PAE ${interChain.toFixed(1)} Å, ipTM ${iptm.toFixed(2)}) — worth testing experimentally, by crosslinking or mutagenesis of the predicted contacts. `; }
    v+='In all cases: a prediction is one static model of a molecule that moves, generated without ligands, membranes, modifications or partners unless you supplied them.';
    R.$('#pvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb));
  const ro=new ResizeObserver(paint); ro.observe(R.$('#ppl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'structprot', title:'Structural proteomics', short:'Structural proteomics', track:'Proteomics', color:'var(--T)', level:'Advanced', time:'≈ 4 hours', hero:'structHero',
 tagline:'Structure as data: experimental methods and what each resolves, MS-based structural probes (HDX, XL-MS, LiP-MS, thermal profiling, native MS), reading AlphaFold confidence properly, integrative modelling, and structure-based variant interpretation.',
 overview:`<p>Structural proteomics sits between structural biology and proteomics: methods that report on conformation, interfaces and stability at scale, and computational structures that now cover essentially every protein. The analysis question is rarely "what does it look like" and more often "what does this model support, and at what confidence".</p>
 <p>The practical skills are: knowing which method answers which question, reading prediction confidence correctly (the single most common error in the field), combining sparse experimental restraints with models, and using structure to interpret variants and ligand binding.</p>`,
 objectives:['Match structural questions to methods and their resolution limits','Design and interpret HDX-MS, XL-MS, LiP-MS and thermal profiling experiments','Read pLDDT, PAE and ipTM correctly and know what each cannot tell you','Build integrative models from sparse restraints','Use structure to interpret missense variants and binding sites','Work with PDB, AlphaFold DB and structure-aware tooling'],
 concepts:[
  {title:'Experimental methods and what they resolve',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Resolves</th><th>Limits</th></tr></thead><tbody>
  <tr><td>X-ray crystallography</td><td>Atomic coordinates, ligands, waters</td><td>Needs crystals; lattice contacts; one conformation</td></tr>
  <tr><td>Cryo-EM single particle</td><td>Atomic to near-atomic, large complexes, multiple states</td><td>Size and heterogeneity limits; preferred orientation</td></tr>
  <tr><td>Cryo-ET + subtomogram averaging</td><td>Structures <i>in situ</i>, cellular context</td><td>Lower resolution; demanding sample prep</td></tr>
  <tr><td>NMR</td><td>Atomic detail, dynamics, in solution</td><td>Size-limited; labelling required</td></tr>
  <tr><td>SAXS/SANS</td><td>Overall shape, oligomeric state, flexibility in solution</td><td>Low resolution; degenerate models</td></tr></tbody></table></div>
  <p>Key framing: <b>a deposited structure is a model fitted to data</b>. Check resolution, R-free (or map/model FSC), B-factors, occupancy and whether the region you care about is actually resolved. "The structure shows" is only true where the density does.</p>`},
  {title:'MS-based structural methods',anim:'msstruct',caption:'Five MS approaches. None gives coordinates; each constrains them, in solution or in cells.',html:`<ul><li><b>HDX-MS</b> measures backbone amide exchange with deuterium. Differential HDX (apo vs bound, wild-type vs mutant) maps interfaces and allosteric changes without any structure. Analysis compares deuterium uptake per peptide over time; results are peptide-resolution unless ETD-based fragmentation localises further. Back-exchange and peptide overlap handling matter — report them.</li>
  <li><b>XL-MS</b> gives residue-level distance restraints from crosslinked peptide pairs. The search space is quadratic in peptides, so FDR control must be crosslink-specific (decoy strategies in pLink, xiSEARCH, MeroX, Scout). MS-cleavable crosslinkers (DSSO, DSBU) simplify identification. Essential for integrative modelling and for testing predicted interfaces.</li>
  <li><b>LiP-MS</b> (limited proteolysis coupled to MS) detects conformational change proteome-wide: brief native proteolysis produces different peptides when accessibility changes. Used for drug-target deconvolution and for structural responses to metabolites.</li>
  <li><b>Thermal proteome profiling / CETSA</b> measures stability shifts on ligand binding across the proteome in cells. A melting-curve shift indicates engagement — though stabilisation is not universal, and downstream complexes can shift too.</li>
  <li><b>Native MS</b> preserves non-covalent complexes into the gas phase: stoichiometry, bound ligands and lipids, and subunit architecture from collision-induced dissociation.</li></ul>`},
  {title:'Reading predicted structures properly',html:`<p>Prediction (AlphaFold2/3, ESMFold, Boltz, Chai and successors) now covers nearly every protein. The metrics are where people go wrong:</p>
  <ul><li><b>pLDDT</b> is <i>per-residue local</i> confidence. Above ~90 is high, 70–90 confident backbone, 50–70 low, below 50 usually disorder rather than failure. pLDDT says nothing about global arrangement.</li>
  <li><b>PAE</b> (predicted aligned error) is the pairwise matrix that does: low PAE between two regions means their relative position is predicted confidently. Two beautifully predicted domains joined by a high-PAE block means the model does not know how they are arranged — as the lab demonstrates.</li>
  <li><b>pTM / ipTM</b> summarise global and interface accuracy for complexes; ipTM below ~0.5 should generally be read as a negative.</li>
  <li><b>What a prediction is not</b>: it is one static model, typically without ligands, metals, lipids, modifications or partners unless explicitly modelled; it does not report the bound conformation, the ensemble, or the effect of a mutation on stability. Predicted models are poor at ΔΔG for point mutations.</li>
  <li><b>Disorder</b>: low pLDDT correlates well with intrinsic disorder, but "disordered alone" and "folds on binding" look identical in a monomer prediction.</li></ul>`},
  {title:'Integrative modelling',html:`<p>When no single method solves the structure, combine them: cryo-EM maps at modest resolution, crosslink restraints, SAXS envelopes, predicted subunit structures, known stoichiometry, and symmetry. Frameworks score models against all restraints and sample the space of consistent architectures.</p>
  <ul><li><b>Tools</b>: Integrative Modeling Platform (IMP) and PMI, HADDOCK (information-driven docking), AlphaLink (crosslink-informed prediction), ColabFold for accessible prediction, ChimeraX and PyMOL for inspection, Foldseek for structure search.</li>
  <li><b>Report the ensemble</b>, not a single pose: integrative models have precision, and that precision should be stated and deposited (PDB-Dev / PDB-IHM).</li>
  <li><b>Validate out of sample</b>: restraints held back from modelling, or new mutagenesis of predicted contacts.</li></ul>`},
  {title:'Structure-guided variant and ligand interpretation',html:`<ul><li><b>Missense variants</b>: map to the structure and ask what changes — buried hydrophobic core (destabilising), interface residue (edgetic, breaking one interaction), active site, allosteric site, or surface (often tolerated). Structure-aware predictors (AlphaMissense, ESM-1v, EVE, FoldX, Rosetta ddG) complement sequence conservation.</li>
  <li><b>Interfaces matter</b>: a variant can remove one interaction while leaving the protein folded — invisible to stability predictors and to expression data.</li>
  <li><b>Pockets and druggability</b>: fpocket, SiteMap-style analyses and cryptic-pocket detection from MD; docking (AutoDock Vina, Glide, DiffDock) ranks poses but predicts affinity poorly — treat scores as triage.</li>
  <li><b>PTM context</b>: map phosphosites and other modifications onto the structure; surface-exposed, flexible regions are where most of them sit, which links directly to the PTM module.</li>
  <li><b>Connect to the rest of the data</b>: structure plus interaction data plus variant data is where mechanistic hypotheses come from.</li></ul>`}
 ],
 workflow:{title:'Structural proteomics in practice',steps:[
  {phase:'pre',name:'Frame the structural question',tools:'—',in:'Biological question',out:'Method choice',what:'Interface mapping, conformational change, stoichiometry, engagement or atomic detail — each points to a different method.'},
  {phase:'pre',name:'Collect existing structures',tools:'PDB, AlphaFold DB, PDBe-KB, Foldseek',in:'Sequence',out:'Models and experimental structures',what:'Check what is already solved, at what resolution, and in which state.',cmd:'curl -s "https://alphafold.ebi.ac.uk/files/AF-P04637-F1-model_v4.pdb" -o AF-P04637.pdb\nfoldseek easy-search AF-P04637.pdb pdb_db hits.tsv tmp --format-output "query,target,evalue,alntmscore"'},
  {phase:'qc',name:'Assess model confidence',tools:'pLDDT, PAE, ipTM; resolution and R-free',in:'Models',out:'Confidence verdict',what:'Decide which regions and which relative arrangements the data actually supports.'},
  {phase:'wet',name:'Probe in solution or in cells',tools:'HDX-MS, XL-MS, LiP-MS, TPP, native MS',in:'Protein or cells',out:'Restraints / difference maps',what:'Choose by whether you need residue-level restraints, conformational change, or engagement.'},
  {phase:'pre',name:'Search crosslinks correctly',tools:'pLink2, xiSEARCH, MeroX, Scout',in:'XL-MS raw',out:'Crosslink list',what:'Crosslink-specific FDR; separate intra- from inter-protein links.',cmd:'# xiSEARCH-style: restrict the database to plausible proteins, control FDR at the link level\nxisearch --fasta complex.fasta --crosslinker DSSO --ms1-tol 6ppm --ms2-tol 10ppm \\\n  --fdr 0.05 --fdr-level residue-pair raw/*.mzML -o crosslinks.csv'},
  {phase:'core',name:'Analyse differential HDX',tools:'HDExaminer, DynamX, HDX-MS R workflows',in:'Uptake data',out:'Protected/exposed regions',what:'Compare states per peptide and timepoint with replicate-based significance, not a fixed Δ cutoff.'},
  {phase:'core',name:'Model integratively',tools:'IMP/PMI, HADDOCK, AlphaLink',in:'Restraints + subunit models',out:'Model ensemble',what:'Sample architectures consistent with all restraints; report precision.'},
  {phase:'qc',name:'Validate',tools:'held-out restraints, mutagenesis',in:'Models',out:'Validated model',what:'Test predicted contacts experimentally; a satisfied training restraint is not validation.'},
  {phase:'down',name:'Interpret variants and sites',tools:'AlphaMissense, FoldX, fpocket, ChimeraX',in:'Structure + variants',out:'Mechanistic hypotheses',what:'Core vs interface vs active site; pockets; PTM positions.'},
  {phase:'out',name:'Deposit and report',tools:'PDB-IHM, PRIDE, figures',in:'Models + data',out:'Deposition',what:'Deposit models with restraints and MS data; state confidence metrics explicitly in the text.'}]},
 codeIntro:'Fetching and judging predicted models, analysing crosslinks against a structure, and mapping variants onto coordinates.',
 code:[
  {title:'Fetch a model and summarise confidence',lang:'python',code:'import requests, numpy as np, json\n\nacc = "P04637"\npdb = requests.get(f"https://alphafold.ebi.ac.uk/files/AF-{acc}-F1-model_v4.pdb", timeout=60).text\nopen(f"AF-{acc}.pdb", "w").write(pdb)\n\n# AlphaFold DB stores pLDDT in the B-factor column\nplddt = np.array([float(l[60:66]) for l in pdb.splitlines()\n                  if l.startswith("ATOM") and l[12:16].strip() == "CA"])\n\nprint(f"{len(plddt)} residues, mean pLDDT {plddt.mean():.1f}")\nfor lo, hi, lab in [(90,101,"very high"), (70,90,"confident"), (50,70,"low"), (0,50,"very low / disorder")]:\n    print(f"  {lab:22s} {((plddt>=lo)&(plddt<hi)).mean():6.1%}")\n\n# contiguous low-confidence stretches are usually disordered regions, not errors\nlow = plddt < 50\nruns, start = [], None\nfor i, v in enumerate(low):\n    if v and start is None: start = i\n    if not v and start is not None:\n        if i - start >= 20: runs.append((start + 1, i))\n        start = None\nprint("long low-confidence regions:", runs)'},
  {title:'Read the PAE matrix — the part people skip',lang:'python',code:'import requests, numpy as np\n\npae = requests.get(f"https://alphafold.ebi.ac.uk/files/AF-{acc}-F1-predicted_aligned_error_v4.json",\n                   timeout=60).json()[0]\nM = np.array(pae["predicted_aligned_error"], dtype=float)\n\ndef block_pae(M, a, b):\n    """mean PAE between two residue ranges, both directions (1-based, inclusive)"""\n    A = slice(a[0]-1, a[1]); B = slice(b[0]-1, b[1])\n    return float(np.concatenate([M[A, B].ravel(), M[B, A].ravel()]).mean())\n\ndom1, dom2 = (95, 290), (320, 360)\nprint(f"within domain 1 : {block_pae(M, dom1, dom1):5.1f} A")\nprint(f"within domain 2 : {block_pae(M, dom2, dom2):5.1f} A")\nprint(f"between domains : {block_pae(M, dom1, dom2):5.1f} A")\n# low within, high between => each domain is right, their arrangement is not predicted',note:'This three-line comparison is the difference between "we predicted the structure" and "we predicted two domains and guessed how they sit".'},
  {title:'Check crosslinks against a model',lang:'python',code:'import numpy as np\nfrom Bio.PDB import PDBParser\n\nst = PDBParser(QUIET=True).get_structure("m", "model.pdb")\nca = {(ch.id, r.id[1]): r["CA"].coord for ch in st[0] for r in ch if "CA" in r}\n\nMAXD = 30.0        # DSSO Ca-Ca upper bound commonly used\nviol = sat = 0\nfor line in open("crosslinks.csv").read().splitlines()[1:]:\n    c1, r1, c2, r2 = line.split(",")[:4]\n    p, q = ca.get((c1, int(r1))), ca.get((c2, int(r2)))\n    if p is None or q is None:\n        continue\n    d = float(np.linalg.norm(p - q))\n    sat, viol = (sat + 1, viol) if d <= MAXD else (sat, viol + 1)\n    if d > MAXD:\n        print(f"violated: {c1}{r1}-{c2}{r2}  {d:.1f} A")\n\nprint(f"{sat} satisfied, {viol} violated ({viol/(sat+viol):.0%})")\n# a high violation rate means the model, the crosslink IDs, or the assumed state is wrong',note:'Crosslinks are restraints on the conformation present in solution; systematic violations often reveal a second state rather than a bad model.'},
  {title:'Map variants onto structure',lang:'python',code:'from Bio.PDB import PDBParser, ShrakeRupley\nimport pandas as pd, numpy as np\n\nst = PDBParser(QUIET=True).get_structure("m", f"AF-{acc}.pdb")\nShrakeRupley().compute(st[0], level="R")\n\nres = {r.id[1]: r for ch in st[0] for r in ch}\nmaxasa = 180.0                                   # rough normalisation\n\nvar = pd.read_csv("missense.csv")                 # position, ref, alt, clinvar\nrows = []\nfor _, v in var.iterrows():\n    r = res.get(int(v.position))\n    if r is None:\n        continue\n    rsa = r.sasa / maxasa\n    rows.append(dict(pos=v.position, change=f"{v.ref}>{v.alt}", clinvar=v.clinvar,\n                     plddt=round(float(r["CA"].bfactor), 1), rsa=round(rsa, 2),\n                     context="buried core" if rsa < 0.1 else "partially buried" if rsa < 0.3 else "surface"))\n\nd = pd.DataFrame(rows)\nprint(d.groupby(["context", "clinvar"]).size().unstack(fill_value=0))\n# buried + pathogenic is the classic destabilising pattern;\n# surface + pathogenic points at an interface or active site, not at folding'}],
 sim:'paeLab', simTitle:'Lab: read a prediction honestly', simIntro:'Set two domains in chain A and drop the rigidity between them to zero. The pLDDT stays high and the model still looks like a structure — but the off-diagonal PAE block says the arrangement is unknown.',
 sims:{paeLab}, anims:{structHero,msstruct},
 pitfalls:[
  {t:'Quoting mean pLDDT as model quality',d:'It is per-residue local confidence and ignores how parts are arranged.'},
  {t:'Ignoring PAE for multi-domain models',d:'Confident domains with a high-PAE block between them have an arbitrary relative pose.'},
  {t:'Treating low pLDDT as failure',d:'It usually marks intrinsic disorder — or a region that folds only on binding.'},
  {t:'Predicting ΔΔG from a predicted model',d:'Prediction confidence does not transfer to mutation stability estimates.'},
  {t:'Crosslink FDR at the peptide level',d:'Crosslink searches need link-level decoy control; peptide FDR understates the error badly.'},
  {t:'Fixed Δ cutoffs in HDX',d:'Use replicate-based significance; uptake differences scale with peptide length and timepoint.'},
  {t:'Docking scores as affinities',d:'Pose ranking is useful; absolute affinity prediction is not reliable.'},
  {t:'Forgetting the model has no ligands or membrane',d:'Predicted apo models can be misleading for sites that only form when bound.'},
  {t:'Reading a crystal structure as the solution state',d:'Lattice contacts and cryo conditions select conformations.'}],
 practice:{intro:'The most common structural-proteomics error is not experimental — it is reading a predicted model\'s confidence metrics wrongly.',dos:['<b>Read PAE for anything multi-domain or multi-chain</b>, and ipTM for complexes.','<b>Treat low pLDDT as a disorder prediction</b>, not a failure.','<b>Use crosslink-level FDR</b> in XL-MS, with decoys appropriate to the quadratic search space.','<b>Use replicate-based significance in HDX</b>, not a fixed Δ cutoff.','<b>Check resolution, R-free and local density</b> before asserting that a deposited structure \'shows\' something.','<b>Validate predicted interfaces</b> with crosslinks, mutagenesis or conservation.','<b>Deposit integrative models with their restraints</b> (PDB-IHM) and report precision.'],donts:['<b>Don\'t quote mean pLDDT as model quality.</b>','<b>Don\'t compute ΔΔG for mutations from a predicted model</b> and present it as reliable.','<b>Don\'t treat an ipTM below ~0.5 as weak support</b> — read it as a negative.','<b>Don\'t dock and report the score as an affinity.</b>','<b>Don\'t assume a predicted apo model represents the ligand-bound state.</b>','<b>Don\'t forget that predictions usually lack ligands, metals, lipids and modifications.</b>'],recovery:[{s:'Two confident domains with high PAE between them',c:'Relative orientation not predicted.',f:'Report the domains as reliable and the arrangement as unknown; use XL-MS or SAXS to place them.'},{s:'Crosslinks systematically violate the model',c:'Either the model is wrong or the protein samples another state.',f:'Check the violation distances; a cluster of violations between two regions usually indicates a second conformation.'},{s:'HDX differences everywhere',c:'A global change in stability, or a back-exchange difference between conditions.',f:'Check the controls and the time course; normalise for back-exchange before comparing.'},{s:'High-scoring predicted complex that fails experimentally',c:'Proteome-scale screens produce many false positives, especially for small or disordered proteins.',f:'Require the interface PAE and an orthogonal line of evidence before pursuing.'}],rules:'<b>pLDDT is local, PAE is relational, ipTM is for interfaces.</b> Quote the one that matches the claim.'},
 quiz:[
  {q:'Two domains each have pLDDT above 90, but the PAE between them is 25 Å. What can you say?',o:['The whole structure is confident','Each domain is predicted well; their relative arrangement is not','The model is wrong','The protein is disordered'],a:1,why:'PAE is the only metric that speaks to relative positioning.'},
  {q:'A 60-residue stretch has pLDDT around 35. Most likely:',o:['A prediction failure','An intrinsically disordered region','A crystallographic artefact','A sequencing error'],a:1,why:'Low pLDDT correlates with disorder — though "folds on binding" looks the same here.'},
  {q:'What does HDX-MS report?',o:['Atomic coordinates','Solvent accessibility and dynamics of backbone amides, by peptide','Crosslink distances','Melting temperature'],a:1,why:'Differential HDX maps interfaces and allostery without a structure.'},
  {q:'Why must XL-MS use crosslink-level FDR?',o:['Crosslinkers are expensive','The search space scales with pairs of peptides, so peptide-level FDR badly understates the error','Spectra are larger','Decoys are unavailable'],a:1,why:'Quadratic search space, quadratic false-match opportunity.'},
  {q:'Thermal proteome profiling detects target engagement by:',o:['Measuring binding directly','Detecting shifts in protein melting curves in intact cells','Crosslinking the drug','Predicting the pocket'],a:1,why:'Ligand binding usually stabilises; downstream partners can shift too.'},
  {q:'LiP-MS is distinctive because it:',o:['Gives atomic structures','Detects conformational change proteome-wide under native conditions','Requires crystals','Measures mass of intact complexes'],a:1,why:'Accessibility to a brief protease treatment changes when conformation changes.'},
  {q:'An ipTM of 0.25 for a predicted complex should be treated as:',o:['Weak but real support','Essentially a negative result','Proof of interaction','Evidence of two conformations'],a:1,why:'Low interface confidence; report it as not supported rather than as a weak hit.'},
  {q:'A pathogenic missense variant sits on the surface with high relative accessibility. The most likely mechanism:',o:['Destabilises the fold','Disrupts an interface or functional site','Changes expression','Affects splicing only'],a:1,why:'Edgetic effects are invisible to stability-only reasoning.'}],
 resources:[
  {t:'RCSB PDB',u:'https://www.rcsb.org/',d:'experimental structures with validation reports'},
  {t:'AlphaFold Protein Structure Database',u:'https://alphafold.ebi.ac.uk/',d:'predicted models with pLDDT and PAE'},
  {t:'PDBe-KB',u:'https://www.ebi.ac.uk/pdbe/pdbe-kb/',d:'aggregated structural and functional annotation per protein'},
  {t:'Foldseek',u:'https://search.foldseek.com/',d:'fast structure similarity search'},
  {t:'ChimeraX',u:'https://www.cgl.ucsf.edu/chimerax/',d:'visualisation and structural analysis'},
  {t:'Integrative Modeling Platform',u:'https://integrativemodeling.org/',d:'modelling from heterogeneous restraints'},
  {t:'HADDOCK',u:'https://wenmr.science.uu.nl/haddock2.4/',d:'information-driven docking'},
  {t:'ColabFold',u:'https://github.com/sokrypton/ColabFold',d:'accessible structure and complex prediction'},
  {t:'PDB-IHM / PDB-Dev',u:'https://pdb-ihm.org/',d:'deposition of integrative structures'}]
});
})();
