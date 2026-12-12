/* Module: PTM crosstalk */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';
const MK=(x,y,t,s=10)=>{
  if(t==='p') return `<circle cx="${x}" cy="${y}" r="${s}" fill="var(--A)"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${s}" font-weight="700" fill="#fff">P</text>`;
  if(t==='ub')return `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" rx="3" fill="var(--T)"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${s*0.8}" font-weight="700" fill="#fff">Ub</text>`;
  if(t==='ac')return `<polygon points="${x},${y-s} ${x+s},${y+s*0.7} ${x-s},${y+s*0.7}" fill="var(--C)"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="${s*0.7}" font-weight="700" fill="#fff">Ac</text>`;
  if(t==='me')return `<polygon points="${x},${y-s} ${x+s},${y} ${x},${y+s} ${x-s},${y}" fill="var(--G)"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${s*0.65}" font-weight="700" fill="#fff">Me</text>`;
  if(t==='og')return `<circle cx="${x}" cy="${y}" r="${s}" fill="#8b5cf6"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${s*0.6}" font-weight="700" fill="#fff">OG</text>`;
  return ''; };

/* ---- hero: one protein, many marks ---- */
function xtHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['A protein is not modified once','Marks act together: one enables or blocks another','Writers, erasers and readers do the arithmetic','What you can detect depends on how you cut the protein'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    let d='M80,210 '; for(let i=0;i<=62;i++) d+=`L${80+i*10},${210+Math.sin(i*0.33)*14} `;
    g+=`<path d="${d}" stroke="var(--mute)" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>`;
    const sites=[[160,'p'],[230,'p'],[300,'ac'],[370,'ub'],[440,'p'],[520,'me'],[590,'og'],[660,'p']];
    const Y=x=>210+Math.sin((x-80)/10*0.33)*14;
    sites.forEach(([x,ty],i)=>{ if(ph===0&&i>3) return; g+=`<line x1="${x}" y1="${Y(x)}" x2="${x}" y2="${Y(x)-40}" stroke="var(--line)" stroke-width="1.6"/>`+MK(x,Y(x)-52,ty); });
    if(ph===1){ g+=`<path d="M160,${Y(160)-70} C200,${Y(160)-110} 190,${Y(230)-110} 230,${Y(230)-70}" stroke="var(--A)" stroke-width="2.5" fill="none" marker-end=""/><text x="195" y="${Y(195)-118}" text-anchor="middle" font-size="12" fill="var(--A)">primes</text>`;
      g+=`<path d="M300,${Y(300)-70} C340,${Y(300)-110} 330,${Y(370)-110} 370,${Y(370)-70}" stroke="var(--T)" stroke-width="2.5" fill="none"/><text x="335" y="${Y(335)-118}" text-anchor="middle" font-size="12" fill="var(--T)">blocks</text>`;
      g+=`<text x="80" y="310" font-size="12.5" fill="var(--mute)">positive crosstalk creates a site or a signal; negative crosstalk removes or occludes one</text>`; }
    if(ph===2){ [['writer','kinase, ligase, acetyltransferase','var(--A)'],['eraser','phosphatase, DUB, deacetylase','var(--T)'],['reader','SH2, bromodomain, chromodomain, UBA','var(--C)']].forEach(([n,ex,c],i)=>{
        const y=84+i*42; g+=`<rect x="110" y="${y}" width="120" height="30" rx="7" fill="${c}" opacity=".22" stroke="${c}"/><text x="170" y="${y+20}" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)">${n}</text><text x="248" y="${y+20}" font-size="12.5" fill="var(--mute)">${ex}</text>`; });
      g+=`<text x="110" y="312" font-size="12.5" fill="var(--mute)">writers and erasers often carry reader domains themselves — which is how one mark steers the next</text>`; }
    if(ph===3){ const cuts=[200,268,336,404,472,540,608];
      cuts.forEach(x=>g+=`<line x1="${x}" y1="${Y(x)-22}" x2="${x}" y2="${Y(x)+22}" stroke="var(--T)" stroke-width="2.5"/>`);
      g+=`<text x="80" y="300" font-size="12.5" fill="var(--T)">tryptic peptides are short: two marks 50 residues apart almost never arrive on the same peptide</text>`;
      g+=`<text x="80" y="326" font-size="12.5" fill="var(--mute)">middle-down and top-down keep them together — at a cost in throughput</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- modes of crosstalk ---- */
function modes(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Proximal sequence','Marks close together in sequence interact directly. A priming phosphorylation creates the recognition site for the next kinase (GSK3 prefers a site four residues from a primed one); phosphodegrons recruit E3 ligases; on histone H3 one mark can block a neighbouring one.'],
   ['Direct competition','Two modifications compete for the same residue, so they are mutually exclusive. O-GlcNAcylation and phosphorylation on the same serine or threonine is the classic reciprocal pair.'],
   ['Distal / structural','Residues far apart in sequence but adjacent in the folded structure, or coupled allosterically. Sequence distance tells you nothing here — only structure does.'],
   ['Modifications on modifiers','The modification itself is modified: ubiquitin can be phosphorylated or acetylated, which changes chain topology; poly-ADP-ribose branching is regulated; glycans are elaborated stepwise.'],
   ['Inter-protein','The mark is on one protein and its effect on another. Phosphorylating an E3 ligase changes what it ubiquitinates; activation-loop phosphorylation switches a kinase on, altering every substrate downstream.']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">${K[cur][0]}</text>`;
    const back=(y)=>{ let d=`M90,${y} `; for(let i=0;i<=60;i++) d+=`L${90+i*10},${y+Math.sin(i*0.3)*10} `; return `<path d="${d}" stroke="var(--mute)" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>`; };
    const Y=(x,y0)=>y0+Math.sin((x-90)/10*0.3)*10;
    if(cur===0){ g+=back(190);
      'SPTKSPAKS'.split('').forEach((a,i)=>{ const x=240+i*42; g+=`<rect x="${x-16}" y="${Y(x,190)-52}" width="32" height="30" rx="5" fill="var(--panel2)" stroke="var(--line)"/><text x="${x}" y="${Y(x,190)-31}" text-anchor="middle" font-family="${FM}" font-size="14" fill="var(--ink)">${a}</text>`; });
      g+=MK(240+8*42,Y(240+8*42,190)-82,'p')+`<text x="${240+8*42}" y="${Y(240+8*42,190)-100}" text-anchor="middle" font-size="11.5" fill="var(--A)">priming site</text>`;
      g+=MK(240+4*42,Y(240+4*42,190)-82,'p')+`<path d="M${240+8*42-14},${Y(240+8*42,190)-82} C${240+6*42},${Y(240+6*42,190)-130} ${240+6*42},${Y(240+6*42,190)-130} ${240+4*42+14},${Y(240+4*42,190)-82}" stroke="var(--A)" stroke-width="2" stroke-dasharray="4 3" fill="none"/>`;
      g+=`<text x="${240+6*42}" y="${Y(240+6*42,190)-136}" text-anchor="middle" font-size="11.5" fill="var(--A)">n − 4</text>`; }
    if(cur===1){ g+=back(200);
      const x=400; g+=`<rect x="${x-22}" y="${Y(x,200)-24}" width="44" height="44" rx="7" fill="var(--panel2)" stroke="var(--line)" stroke-width="2"/><text x="${x}" y="${Y(x,200)+6}" text-anchor="middle" font-family="${FM}" font-size="18" fill="var(--ink)">S</text>`;
      g+=MK(x-90,Y(x,200)-70,'p')+MK(x+90,Y(x,200)-70,'og');
      g+=`<path d="M${x-78},${Y(x,200)-58} L${x-14},${Y(x,200)-26}" stroke="var(--A)" stroke-width="2.5"/><path d="M${x+78},${Y(x,200)-58} L${x+14},${Y(x,200)-26}" stroke="#8b5cf6" stroke-width="2.5"/>`;
      g+=`<text x="${x}" y="${Y(x,200)-96}" text-anchor="middle" font-size="13" fill="var(--T)">only one can occupy the residue</text>`; }
    if(cur===2){ g+=`<path d="M160,230 C230,90 330,90 380,180 C430,270 530,270 600,140" stroke="var(--mute)" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>`;
      g+=MK(252,118,'ac')+MK(528,232,'p');
      g+=`<path d="M252,118 L528,232" stroke="var(--C)" stroke-width="2" stroke-dasharray="5 4"/><text x="390" y="168" text-anchor="middle" font-size="12" fill="var(--C)">close in 3D</text>`;
      g+=`<text x="252" y="96" text-anchor="middle" font-size="11.5" fill="var(--mute)">residue 112</text><text x="528" y="258" text-anchor="middle" font-size="11.5" fill="var(--mute)">residue 389</text>`;
      g+=`<text x="160" y="286" font-size="12.5" fill="var(--mute)">277 residues apart in sequence — no peptide will ever contain both</text>`; }
    if(cur===3){ g+=back(220);
      let x=400; g+=MK(x,Y(x,220)-48,'ub',12);
      g+=`<line x1="${x}" y1="${Y(x,220)-36}" x2="${x}" y2="${Y(x,220)-14}" stroke="var(--line)" stroke-width="2"/>`;
      g+=MK(x-26,Y(x,220)-96,'ub',12)+MK(x+26,Y(x,220)-96,'ub',12);
      g+=`<line x1="${x-6}" y1="${Y(x,220)-60}" x2="${x-22}" y2="${Y(x,220)-84}" stroke="var(--line)" stroke-width="2"/><line x1="${x+6}" y1="${Y(x,220)-60}" x2="${x+22}" y2="${Y(x,220)-84}" stroke="var(--line)" stroke-width="2"/>`;
      g+=MK(x+54,Y(x,220)-122,'p',8);
      g+=`<text x="${x+120}" y="${Y(x,220)-96}" font-size="12.5" fill="var(--A)">phosphorylated ubiquitin</text><text x="${x+120}" y="${Y(x,220)-76}" font-size="12.5" fill="var(--mute)">changes chain topology and fate</text>`; }
    if(cur===4){ g+=`<ellipse cx="220" cy="170" rx="72" ry="52" fill="var(--T)" opacity=".2" stroke="var(--T)"/><text x="220" y="175" text-anchor="middle" font-size="13" fill="var(--ink)">E3 ligase</text>`+MK(220,108,'p');
      g+=`<ellipse cx="560" cy="200" rx="72" ry="52" fill="var(--C)" opacity=".2" stroke="var(--C)"/><text x="560" y="205" text-anchor="middle" font-size="13" fill="var(--ink)">substrate</text>`+MK(560,138,'ub');
      g+=`<path d="M294,176 L486,196" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="390" y="176" text-anchor="middle" font-size="12" fill="var(--mute)">activity changed</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${K[cur][0]} crosstalk.</b> ${K[cur][1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: can one peptide carry both marks? ---- */
function reachLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Distance between the two sites (residues) <output></output></span><input type="range" id="xd" min="1" max="120" value="28"></label>
   <label><span>Missed cleavages allowed <output></output></span><input type="range" id="xm" min="0" max="3" value="2"></label>
   <label><span>Modifiable sites on the protein <output></output></span><input type="range" id="xs" min="2" max="40" value="14"></label>
   <label><span>Protein length (residues) <output></output></span><input type="range" id="xl" min="100" max="1500" step="50" value="600"></label>
   <label><span>Protease</span><select id="xp"><option value="0.114">Trypsin (after K/R)</option><option value="0.057">Lys-C (after K)</option><option value="0.056">Arg-C (after R)</option><option value="0.131">Glu-C (after D/E)</option><option value="0.183">Chymotrypsin (after F/W/Y/L/M)</option><option value="0.012">Middle-down (limited digestion)</option></select></label>
   <p class="note">Exact binomial arithmetic on amino-acid frequencies in the human proteome. The question is simply whether a cleavage site falls between the two modifications.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="xpl"></svg></div><div class="stats" id="xst"></div><div class="verdict" id="xvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const lfact=[0]; for(let i=1;i<=4000;i++) lfact.push(lfact[i-1]+Math.log(i));
  const binomCdf=(k,n,p)=>{ let s=0; for(let i=0;i<=Math.min(k,n);i++) s+=Math.exp(lfact[n]-lfact[i]-lfact[n-i]+i*Math.log(p)+(n-i)*Math.log(1-p)); return Math.min(1,s); };
  const paint=()=>{ const d=+R.$('#xd',el).value, mc=+R.$('#xm',el).value, nSites=+R.$('#xs',el).value, L=+R.$('#xl',el).value, p=+R.$('#xp',el).value;
    const between=Math.max(0,d-1);
    const P=binomCdf(mc,between,p);
    const meanLen=1/p;
    /* expected number of site pairs that could be observed together, assuming sites spread uniformly */
    let pairs=0, obs=0;
    for(let i=0;i<nSites;i++) for(let j=i+1;j<nSites;j++){ const sep=Math.round((j-i)*L/(nSites+1)); pairs++; obs+=binomCdf(mc,Math.max(0,sep-1),p); }
    const svg=R.$('#xpl',el), W=svg.parentNode.clientWidth||520, H=280;
    const X=v=>60+v/120*(W-90), Y=v=>205-v*170;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">probability both marks land on one peptide, vs distance between them</text>`;
    let path='';
    for(let x=1;x<=120;x++){ const pr=binomCdf(mc,Math.max(0,x-1),p); path+=(x===1?'M':'L')+X(x).toFixed(1)+','+Y(pr).toFixed(1); }
    g+=`<path d="${path}" stroke="var(--C)" stroke-width="2.5" fill="none"/>`;
    /* reference curves for other missed-cleavage settings */
    [0,1,2,3].filter(m=>m!==mc).forEach(m=>{ let q=''; for(let x=1;x<=120;x++){ const pr=binomCdf(m,Math.max(0,x-1),p); q+=(x===1?'M':'L')+X(x).toFixed(1)+','+Y(pr).toFixed(1); }
      g+=`<path d="${q}" stroke="var(--mute)" stroke-width="1" fill="none" opacity=".35"/>`; });
    g+=`<line x1="${X(d)}" y1="30" x2="${X(d)}" y2="208" stroke="var(--A)" stroke-width="2"/><circle cx="${X(d)}" cy="${Y(P)}" r="6" fill="var(--A)"/>`;
    g+=`<text x="${X(d)+(d>80?-10:10)}" y="${Y(P)-12}" text-anchor="${d>80?'end':'start'}" font-size="12.5" font-weight="700" fill="var(--A)">${(P*100).toFixed(1)}%</text>`;
    g+=`<line x1="54" y1="205" x2="${W-20}" y2="205" stroke="var(--line)"/><line x1="60" y1="30" x2="60" y2="209" stroke="var(--line)"/>`;
    [0,30,60,90,120].forEach(v=>g+=`<text x="${X(v)}" y="223" text-anchor="middle" font-size="10.5" fill="var(--mute)">${v}</text>`);
    [0,0.5,1].forEach(v=>g+=`<text x="54" y="${Y(v)+4}" text-anchor="end" font-size="10.5" fill="var(--mute)">${(v*100).toFixed(0)}%</text>`);
    g+=`<text x="${W/2}" y="243" text-anchor="middle" font-size="12" fill="var(--mute)">distance between the two modified residues (residues)</text>`;
    g+=`<text x="${W-24}" y="268" text-anchor="end" font-size="11" fill="var(--mute)">faint lines: 0–3 missed cleavages</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#xst',el).innerHTML=`<div class="stat"><b>${(P*100).toFixed(1)}%</b><span>chance both marks share a peptide</span></div><div class="stat"><b>${meanLen.toFixed(0)}</b><span>mean peptide length (residues)</span></div><div class="stat"><b>${(obs/pairs*100).toFixed(0)}%</b><span>of all site pairs reachable</span></div><div class="stat"><b>${Math.round(obs)}/${pairs}</b><span>observable pairs on this protein</span></div>`;
    let v='';
    if(p>0.1&&d>25&&P<0.2) v+=`<b>Bottom-up proteomics physically cannot see this pair.</b> With a mean peptide length of ${meanLen.toFixed(0)} residues, two marks ${d} residues apart share a peptide only ${(P*100).toFixed(1)}% of the time. No amount of enrichment or instrument time fixes that: the molecule was cut between them before it reached the mass spectrometer. This is the structural reason the field turns to middle-down and top-down for crosstalk. `;
    if(mc>=2&&p>0.1) v+='Allowing missed cleavages helps, but it also multiplies the search space and worsens the false-discovery rate — and the peptides it adds are the long, charge-dense ones that fragment poorly. ';
    if(p<0.02) v+=`<b>Limited (middle-down) digestion</b> gives peptides averaging ${meanLen.toFixed(0)} residues, which brings medium-range crosstalk into reach — the approach used for histone tails and ubiquitin chain topology. The costs are real: lower throughput, harder chromatography, charge-state complexity and protein-specific sample preparation. `;
    if(p>0.15) v+='A broader-specificity protease makes peptides shorter still, which is good for sequence coverage and bad for seeing two marks at once. ';
    if(P>0.7) v+=`At ${d} residues apart these sites are comfortably co-detectable; the remaining problem is analytical, not geometric — substoichiometric modified forms, and whether both marks survive enrichment chemistry designed for one of them. `;
    v+='<b>And co-detection is not crosstalk.</b> Seeing two marks on one peptide shows co-occurrence in some fraction of molecules; demonstrating that one regulates the other needs perturbation of the writer or eraser, an in-vitro reaction, or a reader that requires both.';
    R.$('#xvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,90);};
  R.$$('input,select',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  const ro=new ResizeObserver(paint); ro.observe(R.$('#xpl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'crosstalk', title:'PTM crosstalk', short:'PTM crosstalk', track:'Proteomics', color:'var(--T)', level:'Advanced', time:'≈ 3 hours', hero:'xtHero',
 tagline:'Modifications do not act alone: modes of interplay, why tryptic peptides hide most of it, middle-down and top-down strategies, multi-PTM search and its FDR problem, and how to move from co-occurrence to function.',
 overview:`<p>Mass spectrometry has catalogued hundreds of thousands of modification sites, almost all of them measured one at a time. But proteins carry several marks simultaneously, and those marks interact: one phosphorylation creates the recognition site for the next kinase, a methylation blocks a neighbouring one, ubiquitination and phosphorylation compete for the same fate. This interplay — <b>PTM crosstalk</b> — is a layer of regulation that site-by-site inventories cannot see.</p>
 <p>This module follows the framing of Leutert, Entwisle and Villén's review in <i>Molecular &amp; Cellular Proteomics</i> (2021): the modes of crosstalk, the proteomic methods that can detect it, and the approaches that establish whether a co-occurrence actually matters. The quantitative heart of the problem is simple and unforgiving — bottom-up proteomics cuts proteins into pieces too short to carry two distant marks, and the lab lets you see exactly where that limit falls.</p>`,
 objectives:['Distinguish intra- and inter-protein, positive and negative crosstalk','Explain why peptide length is the binding constraint on detection','Choose between bottom-up, middle-down and top-down strategies','Design co-enrichment and serial-enrichment experiments','Handle multi-PTM search space and its separate FDR problem','Move from co-occurrence to functional evidence'],
 concepts:[
  {title:'Modes of crosstalk',anim:'modes',caption:'Five arrangements. Only the first is reliably visible to standard bottom-up proteomics.',html:`<p>The useful axes are <b>where</b> the marks are and <b>what</b> they do to each other.</p>
  <ul><li><b>Intra-protein</b> (both marks on one protein) versus <b>inter-protein</b> (a mark on one protein changing modification of another — phosphorylating an E3 ligase, or an activation-loop phosphorylation switching a kinase on).</li>
  <li><b>Positive</b> crosstalk: one mark promotes another. Priming phosphorylation for GSK3, which prefers a site four residues from an already-phosphorylated one; phosphodegrons recruiting E3 ligases; phosphorylation-dependent SUMOylation and ADP-ribosylation.</li>
  <li><b>Negative</b> crosstalk: one mark blocks another. Histone H3R2 dimethylation interfering with H3K4 trimethylation is the textbook case.</li>
  <li><b>Direct competition</b> at the same residue — O-GlcNAcylation and phosphorylation on the same Ser/Thr are mutually exclusive, and the balance between them is itself regulated.</li>
  <li><b>Distal and structural</b>: residues far apart in sequence but adjacent in the fold, or coupled allosterically. Sequence proximity is irrelevant here, which matters because most prediction methods use it.</li>
  <li><b>Modifications on modifiers</b>: ubiquitin itself is phosphorylated and acetylated, changing chain topology and substrate fate; poly-ADP-ribose branching is regulated; glycans are built stepwise.</li></ul>
  <div class="key"><b>Writers, erasers and readers.</b> Kinases, ligases and acetyltransferases write; phosphatases, deubiquitinases and deacetylases erase; SH2, bromo-, chromo- and ubiquitin-binding domains read. Writers and erasers frequently contain reader domains themselves, which is the mechanism by which one mark directs the next. Some modifications are non-enzymatic — driven by reactive metabolites, pH or oxidative stress — and some are effectively irreversible.</div>`},
  {title:'Why most crosstalk is invisible',html:`<p>Trypsin cleaves after lysine and arginine, which together make up roughly 11% of residues in the human proteome. The mean tryptic peptide is therefore about nine residues long. Two modifications more than about 20–30 residues apart are almost never on the same peptide — so the measurement is not of a protein carrying two marks, but of two independent peptides, each carrying one.</p>
  <ul><li><b>Consequence</b>: the co-occurrence of two marks on the same molecule is unobservable for most site pairs, however deeply you sequence. The lab quantifies this exactly.</li>
  <li><b>Missed cleavages</b> extend reach a little, at the cost of search space and of peptides that fragment poorly.</li>
  <li><b>Alternative proteases</b> (Lys-C, Arg-C, Glu-C, chymotrypsin, and multi-protease strategies) shift which pairs are reachable rather than solving the problem — but using several proteases on the same sample genuinely widens coverage.</li>
  <li><b>Enrichment chemistry</b> is usually designed for one modification class. A peptide carrying both phosphorylation and acetylation may be lost by a protocol optimised for either.</li>
  <li><b>Substoichiometry</b> compounds everything: a doubly modified form is typically a small fraction of a small fraction.</li></ul>`},
  {title:'Strategies that reach further',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Approach</th><th>What it buys</th><th>What it costs</th></tr></thead><tbody>
  <tr><td>Parallel enrichment</td><td>Each PTM profiled separately; co-regulation inferred from correlated abundance across conditions</td><td>Co-occurrence on a molecule is never observed</td></tr>
  <tr><td>Co-enrichment</td><td>One enrichment that happens to retain a second mark — SUMO-enriched peptides revealing phosphorylation-dependent SUMOylation; cation exchange before diGly enrichment separating phospho-ubiquitinated peptides</td><td>Opportunistic; depends on chemistry</td></tr>
  <tr><td>Serial enrichment</td><td>Enrich ubiquitinated proteins, then phosphopeptides from those — a deliberate route to co-modified molecules</td><td>Compounding losses; needs a lot of input</td></tr>
  <tr><td>Middle-down (~25–100 residues)</td><td>Medium-range co-occurrence; the standard for histone tails and ubiquitin chain topology</td><td>Harder chromatography, high charge states, ETD required</td></tr>
  <tr><td>Top-down / native top-down</td><td>Intact proteoforms: all marks at once, in combination, regardless of sequence distance; native variants keep complexes together for inter-protein questions</td><td>Low throughput, limited to smaller proteins, protein-specific preparation</td></tr></tbody></table></div>
  <p>Serial enrichment makes the scale concrete: in yeast, a substantial minority of ubiquitinated proteins also carried phosphorylation, which is the kind of number you cannot obtain by analysing each modification separately.</p>`},
  {title:'Searching for multi-PTM peptides',html:`<p>Looking for peptides with several modifications is an open-search problem in disguise.</p>
  <ul><li><b>The space explodes.</b> Each additional variable modification multiplies candidate forms per peptide; a peptide with several Ser/Thr and two possible modification types has dozens of arrangements with similar masses.</li>
  <li><b>FDR must be estimated separately</b> for modified and unmodified populations. Modified peptides score differently, so a global 1% FDR does not deliver 1% error among the multi-PTM identifications — the subset you actually care about.</li>
  <li><b>Open or offset searches</b> (MSFragger-style, wide precursor windows) find far more modified forms than a closed search with a handful of variable modifications, and pair naturally with localisation and annotation tools.</li>
  <li><b>Site localisation</b> needs its own score (Ascore, ptmRS, PTM-Shepherd), and with two marks on one peptide the localisation problem is combinatorial rather than linear.</li>
  <li><b>Fragmentation</b>: labile marks (phospho, O-GlcNAc, ADP-ribose) are lost in collisional dissociation. EThcD or ETD retains them and localises both, at lower throughput.</li>
  <li><b>Quantify the combinations, not just the sites</b>: the interesting quantity is the relative abundance of the unmodified, singly and doubly modified forms of the same peptide — which requires them all to be measured in the same run.</li></ul>`},
  {title:'From co-occurrence to function',html:`<p>Two marks appearing together shows co-occurrence in some fraction of molecules. Establishing that one regulates the other takes more:</p>
  <ul><li><b>In vitro reconstruction</b>: take a substrate carrying (or lacking) the first mark and test whether the second enzyme acts on it. This is how GSK3's preference for a primed site four residues away was established, and how phosphorylation was shown to interfere with nearby O-GlcNAcylation. The caveat is that in-vitro reactions outside cellular context can be promiscuous.</li>
  <li><b>Writer and eraser perturbation</b>: overexpress or inhibit the enzyme for one mark and measure the other proteome-wide — for example manipulating O-GlcNAc transferase or O-GlcNAcase and profiling phosphorylation. Systematic deletion of kinases, phosphatases and acetyltransferases in a reduced-genome bacterium exposed interdependence between phosphorylation and acetylation at scale.</li>
  <li><b>Reader identification</b>: affinity purification with synthetic peptides carrying defined modification combinations finds proteins that require both marks. A combination of histone H3 Ser10 phosphorylation with Lys14 acetylation recruiting transcription machinery is a worked example.</li>
  <li><b>Correlation across many perturbations</b>: marks that are co-regulated across a large panel of conditions are candidates for shared control, which is a hypothesis generator rather than evidence of direct interplay.</li>
  <li><b>Structure and evolution</b>: co-conservation of two sites across species, and spatial proximity in a structure, generate plausible candidates. Both underpin the main prediction resources — and both are correlational.</li>
  <li><b>Complex-level profiling</b>: measuring PTMs on purified complexes can reveal marks that are co-dependent or mutually exclusive within an assembly.</li></ul>
  <div class="key">The field's central limitation is not detection but validation: experimentally confirmed crosstalk examples remain scarce relative to the number of sites catalogued, which starves predictive models of training data.</div>`},
  {title:'Resources',html:`<ul><li><b>PTMcode</b> — predicts intra- and inter-protein crosstalk from co-conservation and structural proximity, built over a very large set of experimentally reported sites.</li>
  <li><b>PTM-X</b> — crosstalk prediction integrating sequence, structure and coevolution features.</li>
  <li><b>dbPTM</b> — aggregated modification sites with functional annotation and neighbourhood analysis.</li>
  <li><b>CrosstalkDB</b> — histone combinatorial modification data, where middle-down measurement is most mature.</li>
  <li><b>PhosphoSitePlus, iPTMnet, UniProt</b> — site-level evidence and enzyme–substrate relationships that underpin interpretation.</li>
  <li>Treat all prediction resources as hypothesis generators; they are trained on the small validated set described above.</li></ul>`}
 ],
 workflow:{title:'Designing a crosstalk experiment',steps:[
  {phase:'pre',name:'Specify the pair',tools:'PTMcode, PhosphoSitePlus, structures',in:'Hypothesis',out:'Candidate site pair',what:'Which two marks, on which residues, and how far apart in sequence and in structure.'},
  {phase:'pre',name:'Check reachability',tools:'in-silico digestion',in:'Site pair',out:'Feasibility verdict',what:'Can any protease put both marks on one peptide? If not, plan middle-down, top-down or an inference strategy instead.',cmd:'python -c "\nfrom pyteomics import parser\nseq=open(\'protein.fasta\').read().split(chr(10),1)[1].replace(chr(10),\'\')\nfor n in (0,1,2):\n    peps=parser.cleave(seq, parser.expasy_rules[\'trypsin\'], missed_cleavages=n)\n    both=[p for p in peps if \'S123\' and len(p)>0]\n    print(n, len(peps))\n"'},
  {phase:'wet',name:'Enrich',tools:'serial or co-enrichment, multi-protease',in:'Lysate',out:'Modified peptides',what:'Serial enrichment for co-modified molecules; parallel enrichment if only correlation is needed.',qc:'Enrichment efficiency per modification; recovery of the second mark.'},
  {phase:'raw',name:'Acquire with retention of labile marks',tools:'EThcD/ETD, stepped energy',in:'Peptides',out:'Raw files',what:'Collisional dissociation alone loses phospho, O-GlcNAc and ADP-ribose before localisation.'},
  {phase:'pre',name:'Search for combinations',tools:'MSFragger open search, Byonic, Comet',in:'Raw files',out:'Multi-PTM PSMs',what:'Wide precursor window or explicit combinations; localisation scoring for both marks.',cmd:'# MSFragger open search essentials\nprecursor_mass_lower = -150\nprecursor_mass_upper = 500\nlocalize_delta_mass = 1\nvariable_mod_01 = 79.96633 STY 3\nvariable_mod_02 = 42.01057 K 2'},
  {phase:'qc',name:'Control FDR separately',tools:'group-specific FDR, PTM-Shepherd',in:'PSMs',out:'Filtered identifications',what:'Estimate error for the multi-PTM subset, not globally.',qc:'Report FDR for singly and multiply modified populations separately.'},
  {phase:'core',name:'Quantify the forms',tools:'LFQ/TMT on peptidoforms',in:'Identifications',out:'Form abundances',what:'Unmodified, singly and doubly modified abundances of the same peptide, in the same run.'},
  {phase:'core',name:'Extend range if needed',tools:'middle-down, top-down',in:'Protein',out:'Proteoform map',what:'For marks beyond peptide reach, or where combinations are the question.'},
  {phase:'down',name:'Perturb a writer or eraser',tools:'inhibitor, knockout, overexpression',in:'Cells',out:'Dependency evidence',what:'Does manipulating one modification change the other, and in which direction?'},
  {phase:'down',name:'Test function',tools:'in-vitro reactions, modified-peptide pulldowns',in:'Candidates',out:'Mechanism',what:'Does mark A change the enzymology of mark B? Does any reader require both?'},
  {phase:'out',name:'Report',tools:'—',in:'Results',out:'Report',what:'State which evidence is co-occurrence, which is correlation and which is causal; deposit raw data and search parameters.'}]},
 codeIntro:'Reachability arithmetic, an open search set up for combinations, and group-specific FDR for the multi-PTM subset.',
 code:[
  {title:'Which site pairs can bottom-up even see?',lang:'python',code:'from pyteomics import parser\nimport itertools, pandas as pd\n\nseq = "".join(open("protein.fasta").read().split("\\n")[1:])\nsites = {112: "phospho", 118: "phospho", 141: "acetyl", 389: "phospho", 402: "ubiquitin"}\n\ndef peptides_with_positions(seq, rule, missed):\n    """cleave and keep 1-based start/end coordinates"""\n    out, start = [], 0\n    cuts = [0] + [i+1 for i in range(len(seq)-1)\n                  if seq[i] in "KR" and seq[i+1] != "P"] + [len(seq)]\n    for i in range(len(cuts)-1):\n        for j in range(i+1, min(i+2+missed, len(cuts))):\n            out.append((cuts[i]+1, cuts[j], seq[cuts[i]:cuts[j]]))\n    return out\n\nfor mc in (0, 1, 2):\n    peps = peptides_with_positions(seq, "trypsin", mc)\n    seen = set()\n    for a, b in itertools.combinations(sorted(sites), 2):\n        if any(s <= a and b <= e for s, e, _ in peps):\n            seen.add((a, b))\n    total = len(list(itertools.combinations(sites, 2)))\n    print(f"{mc} missed cleavages: {len(seen)}/{total} site pairs co-detectable {sorted(seen)}")',note:'Run this before designing the experiment. If the pair you care about never appears, no amount of instrument time will produce it.'},
  {title:'Open search tuned for combinations',lang:'bash',code:'# MSFragger: wide precursor window finds unexpected mass offsets,\n# including second modifications you did not list\nmsfragger -Xmx64G open_crosstalk.params raw/*.mzML\n\n# then annotate and localise the offsets\nphilosopher workspace --init\nphilosopher peptideprophet --nonparam --expectscore --decoyprobs --masswidth 1000 *.pepXML\nphilosopher proteinprophet interact*.pep.xml\nphilosopher filter --psm 0.01 --ion 0.01 --pep 0.01 --tag rev_\nphilosopher report\n\n# PTM-Shepherd summarises the mass-shift landscape and localisation evidence\njava -jar ptmshepherd.jar config.txt',note:'The modification you did not expect is the one an open search finds; a closed search with two variable mods can only confirm what you already assumed.'},
  {title:'Group-specific FDR for the multi-PTM subset',lang:'python',code:'import pandas as pd, numpy as np\n\npsm = pd.read_csv("psm.tsv", sep="\\t")\npsm["n_mods"] = psm["Assigned Modifications"].fillna("").str.count(",") + \\\n                 psm["Assigned Modifications"].notna().astype(int)\npsm["is_decoy"] = psm["Protein"].str.startswith("rev_")\n\ndef group_fdr(df, score="Hyperscore", target=0.01):\n    """target-decoy FDR within one population, scored high-to-low"""\n    d = df.sort_values(score, ascending=False).reset_index(drop=True)\n    dec = d.is_decoy.cumsum(); tgt = (~d.is_decoy).cumsum()\n    fdr = dec / tgt.clip(lower=1)\n    fdr = fdr[::-1].cummin()[::-1]                      # monotone q-values\n    keep = fdr <= target\n    return d[keep & ~d.is_decoy], (float(fdr.min()) if keep.any() else np.nan)\n\nfor label, sub in [("unmodified", psm[psm.n_mods == 0]),\n                   ("single PTM", psm[psm.n_mods == 1]),\n                   ("multi PTM",  psm[psm.n_mods >= 2])]:\n    kept, _ = group_fdr(sub)\n    print(f"{label:12s} {len(sub):7d} PSMs -> {len(kept):6d} at 1% group FDR")\n\n# a global 1% FDR typically leaves the multi-PTM population at a much higher true error rate,\n# because those PSMs score differently from the unmodified majority that dominates the pool',note:'This is the single most important control in multi-PTM work, and the one most often skipped.'},
  {title:'Quantify the peptidoform ladder',lang:'r',code:'library(dplyr); library(tidyr)\n\npf <- read.delim("peptidoforms.tsv")   # peptide, modifications, sample, intensity\n\n# the informative quantity is the distribution across forms of ONE peptide\nforms <- pf |>\n  mutate(form = case_when(modifications == ""                      ~ "unmodified",\n                          grepl("Phospho", modifications) &\n                          grepl("Acetyl",  modifications)          ~ "phospho+acetyl",\n                          grepl("Phospho", modifications)          ~ "phospho",\n                          grepl("Acetyl",  modifications)          ~ "acetyl",\n                          TRUE                                     ~ "other")) |>\n  group_by(peptide, sample, form) |> summarise(i = sum(intensity), .groups = "drop") |>\n  group_by(peptide, sample) |> mutate(frac = i / sum(i)) |> ungroup()\n\n# does the doubly modified fraction change beyond what each mark does alone?\nforms |> filter(form == "phospho+acetyl") |>\n  group_by(peptide) |>\n  summarise(mean_frac = mean(frac), n = n()) |>\n  arrange(desc(mean_frac)) |> head(10)',note:'Reporting site occupancy separately for each mark cannot show interplay; the joint distribution over forms can.'},
  {title:'Perturb the writer, read the other mark',lang:'r',code:'library(limma)\n\n# phosphoproteome measured with and without an O-GlcNAcase inhibitor\nm   <- as.matrix(read.delim("phospho_sites.tsv", row.names = 1))   # log2\ngrp <- factor(c(rep("ctrl", 4), rep("OGA_inhibited", 4)))\n\nfit <- eBayes(lmFit(m, model.matrix(~ grp)))\nres <- topTable(fit, coef = 2, n = Inf)\n\n# are affected sites enriched near known O-GlcNAc sites? that is the crosstalk signal\nog <- read.delim("known_oglcnac_sites.tsv")     # protein, position\nres$protein  <- sub("_.*", "", rownames(res))\nres$position <- as.numeric(sub(".*_[STY]", "", rownames(res)))\n\nnear <- mapply(function(p, s) any(og$protein == p & abs(og$position - s) <= 10),\n               res$protein, res$position)\n\ncat("sites changed (FDR<0.05):", sum(res$adj.P.Val < 0.05), "\\n")\nprint(fisher.test(table(near, res$adj.P.Val < 0.05)))',note:'Direction matters: reciprocal (opposite-sign) responses near shared residues support competition, same-sign responses suggest shared upstream control instead.'}],
 sim:'reachLab', simTitle:'Lab: can one peptide carry both marks?', simIntro:'Set trypsin and two sites 40 residues apart. The probability that they arrive on the same peptide is small, and that is a property of the chemistry, not of the instrument. Then switch to limited digestion and watch the reachable range extend.',
 sims:{reachLab}, anims:{xtHero,modes},
 pitfalls:[
  {t:'Inferring crosstalk from separate enrichments',d:'Correlated abundance across conditions is co-regulation, not co-occurrence on a molecule.'},
  {t:'Global FDR for multi-PTM identifications',d:'The subset you care about has a different score distribution; estimate its error separately.'},
  {t:'Collisional dissociation for labile marks',d:'Phospho, O-GlcNAc and ADP-ribose are lost before localisation; use ETD/EThcD.'},
  {t:'Assuming a pair is detectable',d:'Check in-silico digestion first; most pairs are beyond peptide reach.'},
  {t:'One protease',d:'Multi-protease strategies shift which pairs are reachable and widen coverage.'},
  {t:'Reporting site occupancy per mark',d:'Interplay lives in the joint distribution over peptidoforms.'},
  {t:'In-vitro reactions as proof',d:'Outside cellular context enzymes can be promiscuous; corroborate in cells.'},
  {t:'Treating prediction resources as evidence',d:'They are trained on a small validated set and are hypothesis generators.'},
  {t:'Ignoring structural proximity',d:'Distant residues in sequence can be adjacent in the fold — and sequence-based predictors miss them.'}],
 practice:{intro:'Most PTM interplay is invisible to bottom-up proteomics for a geometric reason, and co-occurrence is not regulation.',dos:['<b>Check in-silico digestion first</b> — can any protease put both marks on one peptide?','<b>Use several proteases</b> to widen the reachable set.','<b>Control FDR separately for the multi-PTM subset.</b>','<b>Use ETD/EThcD for labile marks</b> and report localisation scores for both sites.','<b>Quantify the peptidoform ladder</b> (unmodified, singly, doubly modified) in the same run.','<b>Perturb a writer or eraser</b> to test dependency, and check the direction.','<b>Use middle-down or top-down</b> when the marks are beyond peptide reach.'],donts:['<b>Don\'t infer crosstalk from two separate enrichments</b> — that is co-regulation at best.','<b>Don\'t apply a global FDR to multi-PTM identifications.</b>','<b>Don\'t use collisional dissociation alone for phospho, O-GlcNAc or ADP-ribose.</b>','<b>Don\'t treat PTMcode/PTM-X predictions as evidence.</b>','<b>Don\'t report site occupancy per mark</b> and call it interplay.'],recovery:[{s:'The pair of interest never appears on one peptide',c:'They are too far apart for the protease used.',f:'Switch protease, use limited digestion, or move to top-down; no amount of instrument time fixes it.'},{s:'Multi-PTM identifications look implausible',c:'Search-space explosion with a global FDR.',f:'Re-estimate FDR within the multi-PTM population; expect a large reduction.'},{s:'Ambiguous localisation with two marks on one peptide',c:'Combinatorial localisation problem.',f:'Report site-groups rather than specific residues, and use ETD for backbone coverage.'},{s:'Writer perturbation changes the second mark in the same direction',c:'Shared upstream control rather than direct interplay.',f:'Reciprocal (opposite-sign) changes near shared residues support competition; same-sign changes suggest a common regulator.'}],rules:'<b>Reachability, group FDR, perturbation.</b> Co-detection is the start of the argument, not the end.'},
 quiz:[
  {q:'Why does bottom-up proteomics miss most intra-protein crosstalk?',o:['Instruments are not sensitive enough','Trypsin cuts proteins into peptides averaging about nine residues, so two distant marks rarely share a peptide','Modifications are unstable','Databases are incomplete'],a:1,why:'It is a geometric limit imposed before the sample reaches the instrument.'},
  {q:'GSK3 preferentially phosphorylates a site four residues from an already-phosphorylated one. This is:',o:['Negative crosstalk','Positive, proximal-sequence crosstalk — a priming modification','Direct competition','Inter-protein crosstalk'],a:1,why:'The first mark creates the recognition context for the second.'},
  {q:'O-GlcNAcylation and phosphorylation on the same serine represent:',o:['Distal crosstalk','Direct competition for one residue, so the forms are mutually exclusive','Modification of a modifier','Co-regulation only'],a:1,why:'Occupancy by one excludes the other at that residue.'},
  {q:'Why must FDR be estimated separately for multi-PTM peptides?',o:['They are rarer','Their score distribution differs from the unmodified majority, so a global threshold does not control their error rate','Decoys are unavailable','They have higher charge'],a:1,why:'Group-specific FDR is the correct control.'},
  {q:'Middle-down proteomics is defined by:',o:['Intact proteins','Longer peptides, roughly 25–100 residues, that keep medium-range mark combinations together','Native complexes','Shorter peptides'],a:1,why:'It is the standard approach for histone tails and ubiquitin chain topology.'},
  {q:'Phosphorylation of ubiquitin itself is an example of:',o:['Inter-protein crosstalk only','Modification of a modifier, altering chain topology and substrate fate','Direct competition','Non-enzymatic modification'],a:1,why:'The mark is on the modification rather than on the substrate.'},
  {q:'You observe two marks co-occurring on a peptide. What does this establish?',o:['That one regulates the other','That both are present on the same molecules in some fraction of the population','A causal pathway','A reader requirement'],a:1,why:'Function requires perturbation, reconstitution or reader evidence.'},
  {q:'Which experiment best tests whether one modification controls another in cells?',o:['Deeper phosphoproteomics','Perturb the writer or eraser of one mark and measure the other proteome-wide','A larger database search','More replicates'],a:1,why:'Direction and magnitude of the response is the dependency evidence.'}],
 resources:[
  {t:'Leutert, Entwisle & Villén (2021), Mol Cell Proteomics',u:'https://doi.org/10.1016/j.mcpro.2021.100129',d:'Decoding post-translational modification crosstalk with proteomics — the review this module follows'},
  {t:'PTMcode',u:'https://ptmcode.embl.de/',d:'predicted intra- and inter-protein PTM crosstalk'},
  {t:'dbPTM',u:'https://awi.cuhk.edu.cn/dbPTM/',d:'aggregated PTM sites with functional annotation'},
  {t:'PhosphoSitePlus',u:'https://www.phosphosite.org/',d:'curated modification sites and enzyme–substrate relations'},
  {t:'iPTMnet',u:'https://research.bioinformatics.udel.edu/iptmnet/',d:'integrated PTM network resource'},
  {t:'MSFragger / FragPipe',u:'https://fragpipe.nesvilab.org/',d:'open search and PTM-Shepherd mass-shift analysis'},
  {t:'TopPIC / ProSight',u:'https://www.toppic.org/',d:'top-down proteoform identification'},
  {t:'CrosstalkDB',u:'http://crosstalkdb.bmb.sdu.dk/',d:'histone combinatorial modification data'}]
});
})();
