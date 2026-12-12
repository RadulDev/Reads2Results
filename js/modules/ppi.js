/* Module: Protein-protein interaction networks */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: pulldown to network ---- */
function ppiHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Tag one protein and pull it down','Everything that came with it is identified by MS','Most of it is background — controls tell you which','Confident edges become a network'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(21);
    if(ph===0){ g+=`<circle cx="300" cy="180" r="38" fill="var(--T)"/><text x="300" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">bait</text>`;
      g+=`<rect x="248" y="130" width="26" height="14" rx="4" fill="var(--A)"/><text x="261" y="124" text-anchor="middle" font-size="11" fill="var(--A)">tag</text>`;
      [[420,130],[430,210],[390,260],[200,120],[170,230]].forEach(([x,y],i)=>{ g+=`<circle cx="${x}" cy="${y}" r="${22-i*1.5}" fill="${i<3?'var(--C)':'var(--mute)'}" opacity=".8"/>`; if(i<3) g+=`<line x1="300" y1="180" x2="${x}" y2="${y}" stroke="var(--C)" stroke-width="2.5"/>`; });
      g+=`<text x="520" y="186" font-size="13" fill="var(--mute)">affinity resin captures the bait</text><text x="520" y="208" font-size="13" fill="var(--mute)">and whatever is bound to it</text>`; }
    if(ph===1){ for(let i=0;i<40;i++){ const x=80+rnd()*640, y=100+rnd()*180, r=3+rnd()*12; const real=i<6;
        g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${real?'var(--C)':'var(--mute)'}" opacity="${real?0.85:0.35}"/>`; }
      g+=`<text x="80" y="320" font-size="13" fill="var(--mute)">a few hundred proteins identified: true partners, indirect partners, and a great deal of sticky background</text>`; }
    if(ph===2){ const names=['真',''];
      ['bait','partner A','partner B','HSPA8','TUBB','keratin','ribosomal'].forEach((n,i)=>{ const y=80+i*34; const bg=i>=3;
        g+=`<text x="210" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text>`;
        const b=[1,.85,.7,.6,.5,.45,.4][i], c=[0,.03,.05,.58,.52,.47,.42][i];
        g+=`<rect x="220" y="${y}" width="${b*220}" height="12" rx="4" fill="var(--C)"/><rect x="220" y="${y+15}" width="${c*220}" height="12" rx="4" fill="var(--mute)" opacity=".7"/>`;
        g+=`<text x="${460}" y="${y+18}" font-size="12" fill="${bg?'var(--mute)':'var(--A)'}">${bg?'present in controls → background':'enriched over controls → candidate'}</text>`; });
      g+=`<text x="220" y="70" font-size="11.5" fill="var(--C)">bait sample</text><text x="300" y="70" font-size="11.5" fill="var(--mute)">control</text>`; }
    if(ph===3){ const N=[[400,170,'bait','var(--T)',26],[300,100,'A','var(--C)',18],[500,110,'B','var(--C)',18],[520,230,'C','var(--C)',16],[300,240,'D','var(--C)',16],[200,170,'E','var(--A)',14],[600,170,'F','var(--A)',14],[420,290,'G','var(--A)',13]];
      const E=[[0,1],[0,2],[0,3],[0,4],[1,2],[3,2],[4,5],[2,6],[3,7],[4,7]];
      E.forEach(([a,b])=>g+=`<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="var(--line)" stroke-width="2"/>`);
      N.forEach(([x,y,n,c,r])=>g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text>`);
      g+=`<text x="60" y="330" font-size="12.5" fill="var(--mute)">an edge is a claim about evidence, not a photograph of two proteins touching</text>`; }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- evidence types ---- */
function evidence(el){
  const svg=stage(el,'0 0 800 320',280); let cur=0;
  const K=[['Yeast two-hybrid','Binary, direct','Two proteins reconstitute a transcription factor in the nucleus. Reports <b>direct</b> binary contact, but out of native context: false negatives for membrane proteins and anything needing a partner or a modification.','var(--C)'],
   ['AP-MS / co-IP','Co-complex','Pull down a tagged bait and identify everything that comes with it. Reports <b>co-complex membership</b>, not direct contact — an edge may be two steps away. Needs controls to remove sticky background.','var(--T)'],
   ['Proximity labelling (BioID, TurboID, APEX)','Neighbourhood','An enzyme fused to the bait biotinylates anything within ~10–30 nm in living cells. Captures weak and transient contacts and works in membranes — but "nearby" is not "bound".','var(--A)'],
   ['Co-fractionation / CF-MS','Co-elution','Separate native lysate and look for proteins whose abundance profiles co-elute across fractions. Untagged and unbiased, but resolution is limited and co-elution is circumstantial.','var(--G)'],
   ['Crosslinking MS (XL-MS)','Residue-level','Chemical crosslinks captured by MS give distance restraints between specific residues — the strongest MS evidence for direct contact, and input for structural modelling.','var(--C)'],
   ['Prediction','Inferred','Co-evolution, structure prediction (AlphaFold-Multimer) and text mining. Powerful for hypotheses; not experimental evidence, and must be labelled as such in any network you publish.','var(--mute)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${k[0].split(' ')[0].replace('/','')}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur]; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${k[3]}">${k[0]}</text><text x="20" y="52" font-size="13" fill="var(--mute)">reports: ${k[1]}</text>`;
    const cx=400, cy=190;
    if(cur===0){ g+=`<circle cx="310" cy="190" r="34" fill="${k[3]}"/><circle cx="470" cy="190" r="34" fill="${k[3]}"/><line x1="344" y1="190" x2="436" y2="190" stroke="var(--ink)" stroke-width="4"/><text x="390" y="150" text-anchor="middle" font-size="12.5" fill="var(--ink)">direct contact</text><rect x="250" y="250" width="300" height="20" rx="5" fill="var(--panel2)" stroke="var(--line)"/><text x="400" y="265" text-anchor="middle" font-size="11.5" fill="var(--mute)">reporter gene switched on</text>`; }
    if(cur===1){ g+=`<circle cx="330" cy="190" r="30" fill="${k[3]}"/><circle cx="420" cy="160" r="26" fill="var(--C)"/><circle cx="440" cy="235" r="24" fill="var(--C)"/><circle cx="520" cy="190" r="22" fill="var(--C)" opacity=".6"/><line x1="356" y1="183" x2="396" y2="166" stroke="var(--ink)" stroke-width="3"/><line x1="440" y1="186" x2="440" y2="211" stroke="var(--ink)" stroke-width="3"/><line x1="462" y1="222" x2="500" y2="200" stroke="var(--ink)" stroke-width="3"/><path d="M330,230 Q430,310 520,215" stroke="${k[3]}" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="430" y="300" text-anchor="middle" font-size="12.5" fill="${k[3]}">reported edge — but two steps apart</text>`; }
    if(cur===2){ g+=`<circle cx="${cx}" cy="${cy}" r="90" fill="${k[3]}" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="90" fill="none" stroke="${k[3]}" stroke-dasharray="4 4"/><circle cx="${cx}" cy="${cy}" r="26" fill="${k[3]}"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">bait</text>`;
      const rnd=R.rng(7); for(let i=0;i<9;i++){ const a=i/9*6.283, r=45+rnd()*42; g+=`<circle cx="${cx+Math.cos(a)*r}" cy="${cy+Math.sin(a)*r}" r="12" fill="var(--C)" opacity=".8"/>`; }
      g+=`<text x="${cx}" y="${cy+112}" text-anchor="middle" font-size="12.5" fill="${k[3]}">labelling radius ≈ 10–30 nm</text>`; }
    if(cur===3){ g+=`<line x1="80" y1="260" x2="740" y2="260" stroke="var(--line)"/><text x="410" y="285" text-anchor="middle" font-size="12" fill="var(--mute)">fraction number</text>`;
      [[0,'var(--G)'],[0,'var(--C)'],[1,'var(--mute)']].forEach(([shift,c],j)=>{ let d=''; for(let x=0;x<=660;x+=10){ const m=j<2?300:480; const y=260-Math.exp(-Math.pow((x+80-m)/70,2))*130; d+=(x?'L':'M')+(80+x)+','+y; } g+=`<path d="${d}" stroke="${c}" stroke-width="2.5" fill="none" opacity="${j<2?1:0.6}"/>`; });
      g+=`<text x="300" y="110" font-size="12.5" fill="var(--G)">two proteins co-eluting → candidate complex</text>`; }
    if(cur===4){ g+=`<path d="M250,150 C290,120 330,200 370,170 C410,140 440,210 480,180" stroke="${k[3]}" stroke-width="5" fill="none"/><path d="M270,260 C310,230 350,290 390,255 C430,225 470,285 510,255" stroke="var(--T)" stroke-width="5" fill="none"/>`;
      [[330,185,350,268],[440,186,470,268]].forEach(([x1,y1,x2,y2])=>g+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 3"/><circle cx="${x1}" cy="${y1}" r="5" fill="var(--ink)"/><circle cx="${x2}" cy="${y2}" r="5" fill="var(--ink)"/>`);
      g+=`<text x="560" y="220" font-size="12.5" fill="var(--ink)">crosslink → distance restraint</text><text x="560" y="242" font-size="12.5" fill="var(--mute)">between named residues</text>`; }
    if(cur===5){ g+=`<rect x="200" y="120" width="400" height="140" rx="10" fill="var(--panel2)" stroke="var(--line)"/><text x="400" y="170" text-anchor="middle" font-size="14" fill="var(--ink)">predicted interface</text><text x="400" y="200" text-anchor="middle" font-size="13" fill="var(--mute)">ipTM 0.82 · PAE low across the interface</text><text x="400" y="232" text-anchor="middle" font-size="12.5" fill="var(--T)">a hypothesis to test, not a measurement</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]} — ${k[1]}.</b> ${k[2]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: AP-MS interactor calling ---- */
function apmsLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>True interactors of the bait <output></output></span><input type="range" id="an" min="2" max="40" value="12"></label>
   <label><span>Background proteins that stick <output></output></span><input type="range" id="ab" min="20" max="600" step="20" value="300"></label>
   <label><span>Bait replicates <output></output></span><input type="range" id="ar" min="1" max="6" value="3"></label>
   <label><span>Control runs <output></output></span><input type="range" id="ac" min="0" max="12" value="3"></label>
   <label><span>Enrichment of true partners (fold) <output></output></span><input type="range" id="af" min="1.5" max="30" step="0.5" value="8"></label>
   <label><span>Fold-change threshold to call an edge <output></output></span><input type="range" id="at" min="1" max="12" step="0.5" value="4"></label>
   <button id="aq">Resample</button>
   <p class="note">Spectral counts are drawn from a negative binomial. Background proteins appear in both bait and control at similar levels; true partners are enriched. The call requires the fold change <i>and</i> consistency across replicates.</p></div>
   <div><div class="fig" style="min-height:270px"><svg id="apl"></svg></div><div class="stats" id="ast"></div><div class="verdict" id="avv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='af'||i.id==='at'?'×':''); i.addEventListener('input',f); f();});
  let seed=5;
  const paint=()=>{ const nTrue=+R.$('#an',el).value, nBg=+R.$('#ab',el).value, nRep=+R.$('#ar',el).value, nCtl=+R.$('#ac',el).value, fold=+R.$('#af',el).value, thr=+R.$('#at',el).value;
    const rnd=R.rng(seed*83);
    const nb=(mu,disp)=>{ /* gamma-poisson */ const shape=1/disp; let g=0; const k=Math.max(1,Math.round(shape));
      for(let i=0;i<k;i++) g+=-Math.log(Math.max(rnd(),1e-12)); const lam=mu*g/k;
      if(lam>30) return Math.max(0,Math.round(lam+R.gauss(rnd)*Math.sqrt(lam)));
      let n=0,p=1,L=Math.exp(-lam); do{n++;p*=rnd();}while(p>L&&n<600); return n-1; };
    const prots=[];
    for(let i=0;i<nTrue+nBg;i++){ const isTrue=i<nTrue;
      const base=isTrue?2+rnd()*8:1+rnd()*14;           // control-level abundance
      const baitMu=isTrue?base*fold:base;
      const b=[],c=[];
      for(let r=0;r<nRep;r++) b.push(nb(baitMu,0.35));
      for(let r=0;r<nCtl;r++) c.push(nb(base,0.35));
      const mb=b.reduce((a,x)=>a+x,0)/nRep;
      const mc=nCtl?c.reduce((a,x)=>a+x,0)/nCtl:0;
      const fc=(mb+1)/(mc+1);
      const detected=b.filter(x=>x>0).length;
      prots.push({isTrue,mb,mc,fc,detected}); }
    /* calling rule: fold change over controls AND seen in a majority of bait replicates */
    const need=Math.ceil(nRep*0.67);
    const called=prots.filter(p=>p.fc>=thr&&p.detected>=need&&p.mb>=2);
    const tp=called.filter(p=>p.isTrue).length, fp=called.length-tp;
    const sens=tp/nTrue, prec=called.length?tp/called.length:0;
    const svg=R.$('#apl',el), W=svg.parentNode.clientWidth||520, H=270;
    const maxB=Math.max(10,...prots.map(p=>p.mb)), maxC=Math.max(10,...prots.map(p=>p.mc),1);
    const X=v=>60+Math.log10(1+v)/Math.log10(1+maxC)*(W-100);
    const Y=v=>220-Math.log10(1+v)/Math.log10(1+maxB)*185;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">bait (y) vs control (x) spectral counts, log scale · red = true partners</text>`;
    prots.forEach(p=>{ const hit=p.fc>=thr&&p.detected>=need&&p.mb>=2;
      g+=`<circle cx="${X(p.mc).toFixed(1)}" cy="${Y(p.mb).toFixed(1)}" r="${p.isTrue?3.6:2.4}" fill="${p.isTrue?'var(--T)':'var(--mute)'}" opacity="${p.isTrue?0.9:0.4}" ${hit?'stroke="var(--A)" stroke-width="1.6"':''}/>`; });
    /* threshold line: mb = thr*(mc+1)-1 */
    let d=''; for(let mc=0;mc<=maxC;mc+=maxC/60){ const mb=thr*(mc+1)-1; if(mb<=maxB) d+=(d?'L':'M')+X(mc).toFixed(1)+','+Y(mb).toFixed(1); }
    g+=`<path d="${d}" stroke="var(--A)" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`;
    g+=`<line x1="60" y1="220" x2="${W-20}" y2="220" stroke="var(--line)"/><line x1="60" y1="30" x2="60" y2="224" stroke="var(--line)"/>`;
    g+=`<text x="${W-24}" y="240" text-anchor="end" font-size="11.5" fill="var(--mute)">control counts →</text><text x="20" y="40" font-size="11.5" fill="var(--mute)">bait ↑</text>`;
    g+=`<circle cx="${W-120}" cy="46" r="5" fill="none" stroke="var(--A)" stroke-width="1.6"/><text x="${W-108}" y="50" font-size="11.5" fill="var(--mute)">called</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#ast',el).innerHTML=`<div class="stat"><b>${called.length}</b><span>edges called</span></div><div class="stat"><b>${(sens*100).toFixed(0)}%</b><span>of true partners found</span></div><div class="stat"><b>${(prec*100).toFixed(0)}%</b><span>precision</span></div><div class="stat"><b>${fp}</b><span>false edges</span></div>`;
    let v='';
    if(nCtl===0) v+='<b>No controls.</b> Every abundant sticky protein — chaperones, tubulin, ribosomal subunits, keratins — looks like a partner, because there is nothing to divide by. Controls (untagged cells, an irrelevant bait, or a repository such as the CRAPome) are what turn a protein list into an interaction list. ';
    else if(nCtl<3) v+='<b>Too few controls.</b> With one or two control runs the background estimate is itself noisy, so sticky proteins pass by chance. ';
    if(fold<3) v+='<b>Weak enrichment.</b> Transient or low-stoichiometry partners barely rise above background in AP-MS; proximity labelling or crosslinking is the better tool for those. ';
    if(thr>8) v+='A very strict threshold buys precision and loses most of the genuine partners — note how sensitivity falls. ';
    if(nRep<2) v+='<b>One replicate</b> gives no reproducibility filter, which in practice removes as much background as the fold change does. ';
    if(!v) v=`${(sens*100).toFixed(0)}% of true partners recovered at ${(prec*100).toFixed(0)}% precision. Real scoring tools (SAINTexpress, CompPASS, MiST) do this properly — modelling counts, reproducibility and bait specificity together rather than with a single fold-change cut.`;
    R.$('#avv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#aq',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#apl',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'ppi', title:'Protein–protein interaction networks', short:'PPI networks', track:'Networks, modelling & interpretation', color:'var(--T)', level:'Intermediate', time:'≈ 3 hours', hero:'ppiHero',
 tagline:'What an edge actually means: Y2H, AP-MS, proximity labelling, co-fractionation and crosslinking; scoring interactors against controls; databases and their biases; topology, complexes and network propagation.',
 overview:`<p>A protein interaction network is a graph in which the nodes are easy and the edges are hard. Each edge is a summary of an experiment, and different experiments mean different things: direct binary contact, membership of the same complex, proximity in a living cell, or a prediction from sequence and structure. Treating them as interchangeable is the commonest error in network biology.</p>
 <p>This module covers how interactions are measured, how candidate interactors are separated from the sticky background that contaminates every pulldown, what the public databases contain and how their biases distort analysis, and what you can legitimately conclude from network structure.</p>`,
 objectives:['Distinguish binary, co-complex, proximity and predicted edges','Score AP-MS data against controls with SAINT-style logic','Use interaction databases while accounting for study bias','Detect complexes and modules in a network','Apply network propagation to prioritise candidates','Judge AlphaFold-Multimer interface predictions critically'],
 concepts:[
  {title:'What kind of edge is it?',anim:'evidence',caption:'Six assays, six different claims. The method determines what the edge can support.',html:`<p>Before any analysis, ask what each edge means. A network mixing Y2H, AP-MS and text-mined edges with one confidence score is a network whose "hubs" may simply be well-studied proteins.</p>
  <ul><li><b>Binary</b> (Y2H, MAPPIT, split-luciferase) — direct contact, often out of native context.</li>
  <li><b>Co-complex</b> (AP-MS, co-IP) — same assembly, possibly indirect.</li>
  <li><b>Proximity</b> (BioID, TurboID, APEX2) — within a labelling radius in living cells; excellent for membranes, condensates and transient contacts.</li>
  <li><b>Co-elution</b> (CF-MS, thermal proximity co-aggregation) — circumstantial but untagged and proteome-wide.</li>
  <li><b>Residue-level</b> (XL-MS) — the strongest MS evidence of direct contact, and structural restraints as a bonus.</li>
  <li><b>Predicted</b> (co-evolution, AlphaFold-Multimer, text mining) — hypotheses that must be labelled as such.</li></ul>`},
  {title:'Scoring: the background is the experiment',html:`<p>Every pulldown recovers hundreds of proteins. Abundant, sticky, and promiscuous proteins — chaperones (HSPA8, HSP90), cytoskeleton (tubulin, actin), ribosomal subunits, keratins, and anything that binds the resin or the tag — appear in nearly every experiment. Separating signal from this background is the analysis.</p>
  <ul><li><b>Controls</b>: untagged cells, an unrelated bait, or a tag-only construct, run in the same batch. Several controls, not one.</li>
  <li><b>Repositories of background</b>: the CRAPome catalogues frequent contaminants across thousands of experiments, usable as a virtual control set.</li>
  <li><b>Scoring tools</b>: <b>SAINT/SAINTexpress</b> (probabilistic model of spectral counts against controls), <b>CompPASS</b> (bait specificity across a whole set of baits), <b>MiST</b> (abundance, reproducibility, specificity), and label-free quantification with limma/MSstats on intensities.</li>
  <li><b>Reproducibility across replicates</b> removes as much background as fold change does — and both together are far better than either.</li>
  <li><b>Reciprocal pulldowns</b>: if B is a partner of A, tagging B should recover A. Reciprocity is strong evidence.</li>
  <li><b>Stoichiometry</b>: intensity-based absolute quantification distinguishes core stoichiometric subunits from sub-stoichiometric or transient associations — a biologically meaningful distinction that a binary edge erases.</li></ul>`},
  {title:'Databases and their biases',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Resource</th><th>Contents</th><th>Caveat</th></tr></thead><tbody>
  <tr><td>BioGRID</td><td>Curated physical and genetic interactions from the literature</td><td>Mixes evidence types; heavy literature bias</td></tr>
  <tr><td>IntAct / MINT (IMEx)</td><td>Curated to IMEx standards with detailed method annotation</td><td>Use the method and confidence fields, not just the edge</td></tr>
  <tr><td>STRING</td><td>Integrated: experiments, databases, co-expression, text mining, co-occurrence</td><td>Many edges are <i>functional associations</i>, not physical. Filter to "experiments" if you need physical edges</td></tr>
  <tr><td>CORUM / Complex Portal</td><td>Manually curated protein complexes</td><td>The right reference for complex-level questions</td></tr>
  <tr><td>HuRI / Lit-BM</td><td>Systematic unbiased binary interactome maps</td><td>Deliberately avoids literature bias — valuable as a control for it</td></tr>
  <tr><td>BioPlex, OpenCell, hu.MAP</td><td>Large-scale AP-MS and imaging-coupled interactomes</td><td>Cell-line specific; edges reflect that context</td></tr></tbody></table></div>
  <div class="key"><b>Study bias is the big one.</b> Well-studied proteins have more edges because they have been tested more often, not because they interact more. Degree correlates with publication count. Any analysis that interprets hub status biologically must address this — by using systematically generated maps, by degree-matched null models, or by restricting to a single unbiased dataset.</div>`},
  {title:'Topology: what it can and cannot tell you',html:`<ul><li><b>Degree distributions</b> in PPI networks are broad, but claims that they are strictly scale-free have been seriously challenged, and sampling plus study bias can manufacture the appearance. Treat power-law claims cautiously.</li>
  <li><b>Hubs</b> and essentiality are correlated, but weakly once bias is controlled; the correlation is not a mechanism.</li>
  <li><b>Modules and complexes</b>: community detection (Louvain, Leiden, MCL, ClusterONE) recovers complexes reasonably well when applied to high-quality co-complex data. Benchmark against CORUM.</li>
  <li><b>Network propagation / diffusion</b>: spread a signal from seed genes (GWAS hits, screen hits, mutated genes) across the network to rank neighbours. Methods: random-walk-with-restart, HotNet2, DIAMOnD, network-based stratification. Always compare against a <b>degree-preserving null</b>, because propagation naturally favours hubs.</li>
  <li><b>Interface-aware networks</b>: structural data lets you ask whether two partners can bind simultaneously or compete for the same surface — "edgetic" effects, where a mutation removes one edge rather than the whole protein.</li></ul>`},
  {title:'Prediction and structure',html:`<p><b>AlphaFold-Multimer</b> and successors predict complex structures directly, and their interface confidence metrics are increasingly used to screen candidate pairs at scale.</p>
  <ul><li>Judge a predicted complex by <b>ipTM</b> and the <b>PAE matrix across the interface</b>, not by the overall pLDDT, which can be high for two confidently folded proteins placed arbitrarily.</li>
  <li>Proteome-scale screens produce many high-scoring pairs; false positives are common for small or disordered proteins, and homodimer/antibody-like folds can be scored generously.</li>
  <li>Predictions complement XL-MS beautifully: crosslink restraints can validate or discriminate between predicted poses.</li>
  <li>A prediction is a hypothesis. Mark predicted edges distinctly in any network you release.</li></ul>`},
  {title:'Analysis and visualisation practice',html:`<ul><li><b>Keep provenance on every edge</b>: method, publication, score, direction of the pulldown.</li>
  <li><b>Threshold explicitly</b> and report what the threshold cost in sensitivity — the lab makes that trade-off visible.</li>
  <li><b>Hairballs communicate nothing.</b> Show the subnetwork relevant to the claim, lay it out by module, and annotate nodes with the data that motivated the figure (expression change, mutation status).</li>
  <li><b>Tools</b>: Cytoscape (with stringApp, clusterMaker2, EnrichmentMap), igraph and NetworkX for programmatic work, Gephi for large layouts, py4cytoscape to script Cytoscape from Python.</li>
  <li><b>Integrate with other layers</b>: overlay expression, dependency (DepMap) or mutation data so the network answers a question rather than decorating one.</li></ul>`}
 ],
 workflow:{title:'From pulldown to network',steps:[
  {phase:'wet',name:'Design baits and controls',tools:'tagged constructs, BioID fusions',in:'Question',out:'Experiment plan',what:'Several baits, several controls, replicates, and reciprocal pulldowns where possible.',qc:'Tag does not disrupt function; expression near endogenous.'},
  {phase:'wet',name:'Affinity purification or labelling',tools:'AP-MS, BioID/TurboID, XL-MS',in:'Cells',out:'Peptides',what:'Choose the assay by what you need the edge to mean.'},
  {phase:'raw',name:'LC-MS/MS',tools:'DDA or DIA',in:'Peptides',out:'Raw files',what:'Same acquisition for baits and controls, randomised order.'},
  {phase:'pre',name:'Identify and quantify',tools:'MaxQuant, FragPipe, DIA-NN',in:'Raw files',out:'Protein matrix',what:'Spectral counts or intensities per protein per run; FDR control as in the proteomics module.'},
  {phase:'qc',name:'Bait and batch QC',tools:'bait coverage, correlation',in:'Protein matrix',out:'QC verdict',what:'Is the bait strongly enriched? Do replicates correlate? Any run dominated by contaminants?'},
  {phase:'core',name:'Score interactors',tools:'SAINTexpress, CompPASS, MiST, limma',in:'Protein matrix + controls',out:'Scored edges',what:'Model counts/intensities against controls with reproducibility and specificity.',cmd:'SAINTexpress-spc inter.txt prey.txt bait.txt\n# inter.txt: run, bait, prey, spectral_count ; bait.txt marks C (control) vs T (test)'},
  {phase:'qc',name:'Filter background',tools:'CRAPome, frequency filters',in:'Scored edges',out:'Candidate edges',what:'Remove frequent contaminants and anything indistinguishable from controls.'},
  {phase:'core',name:'Assemble the network',tools:'igraph, Cytoscape',in:'Candidate edges + databases',out:'Network',what:'Keep provenance; mark predicted and database edges distinctly from your own.'},
  {phase:'down',name:'Find modules',tools:'MCL, Leiden, ClusterONE',in:'Network',out:'Complexes/modules',what:'Benchmark recovered modules against CORUM.'},
  {phase:'down',name:'Propagate and interpret',tools:'random walk with restart, HotNet2',in:'Network + seeds',out:'Ranked candidates',what:'Prioritise neighbours of seed genes; compare against a degree-preserving null.'},
  {phase:'out',name:'Report',tools:'IMEx-style annotation',in:'Results',out:'Figures + table',what:'Edge table with method, score and evidence; figures showing the relevant subnetwork, not a hairball.'}]},
 codeIntro:'Scoring interactors from spectral counts, assembling and analysing the network in Python, and querying STRING with the right evidence filter.',
 code:[
  {title:'Prepare SAINT input and score',lang:'bash',code:'# inter.txt — one row per run/prey: IP name, bait name, prey, spectral count\n# bait.txt  — IP name, bait name, T (test) or C (control)\n# prey.txt  — prey id, protein length, gene name\n\nSAINTexpress-spc inter.txt prey.txt bait.txt\n\n# list.txt holds BFDR per bait-prey pair; 0.01 is a common cut for high confidence\nawk -F\x27\\t\x27 \x27NR==1 || $16 <= 0.01\x27 list.txt | cut -f1,2,4,7,9,16 | head -20',note:'BFDR is a Bayesian FDR across bait-prey pairs, not a per-protein identification FDR — they control different things.'},
  {title:'Label-free scoring with limma',lang:'r',code:'library(limma)\n\nint <- as.matrix(read.delim("proteinGroups_LFQ.tsv", row.names = 1))  # log2 LFQ\ngrp <- factor(c(rep("bait", 3), rep("ctrl", 3)))\n\n# proteins must be seen in most bait runs; impute the control side from the low end\nkeep <- rowSums(!is.na(int[, grp == "bait"])) >= 2\nint  <- int[keep, ]\nset.seed(1)\nint[is.na(int)] <- rnorm(sum(is.na(int)),\n                         mean = min(int, na.rm = TRUE) - 1.8, sd = 0.3)\n\nfit <- eBayes(lmFit(int, model.matrix(~ grp)))\nres <- topTable(fit, coef = 2, n = Inf)\nhits <- subset(res, adj.P.Val < 0.01 & logFC < -2)   # enriched in bait\ncat(nrow(hits), "candidate interactors\\n")',note:'Left-censored imputation is a strong assumption: a protein absent from controls and present in the bait is exactly the case you care about and exactly the case imputation fabricates. State the method used.'},
  {title:'Build, cluster and propagate',lang:'python',code:'import networkx as nx, pandas as pd, numpy as np\n\nedges = pd.read_csv("scored_edges.tsv", sep="\\t")        # bait, prey, score, method\nG = nx.Graph()\nfor _, r in edges.iterrows():\n    G.add_edge(r.bait, r.prey, weight=float(r.score), method=r.method)\nprint(G)\n\n# modules\nimport networkx.algorithms.community as nxc\ncomms = nxc.louvain_communities(G, weight="weight", seed=0)\nprint(f"{len(comms)} modules, largest {max(len(c) for c in comms)} proteins")\n\n# random walk with restart from seed proteins\ndef rwr(G, seeds, restart=0.3, iters=200):\n    nodes = list(G); idx = {n: i for i, n in enumerate(nodes)}\n    A = nx.to_numpy_array(G, nodelist=nodes, weight="weight")\n    A = A / np.maximum(A.sum(0, keepdims=True), 1e-12)        # column-normalise\n    p0 = np.zeros(len(nodes))\n    for s in seeds:\n        if s in idx: p0[idx[s]] = 1\n    p0 /= max(p0.sum(), 1e-12); p = p0.copy()\n    for _ in range(iters):\n        p = (1 - restart) * A @ p + restart * p0\n    return pd.Series(p, index=nodes).sort_values(ascending=False)\n\nseeds = ["TP53", "ATM", "CHEK2"]\nscore = rwr(G, seeds)\n\n# degree-matched null: propagation favours hubs, so permute the seed labels\nnull = np.array([rwr(G, list(np.random.choice(list(G), len(seeds), replace=False))).reindex(score.index).values\n                 for _ in range(100)])\nz = (score.values - null.mean(0)) / np.maximum(null.std(0), 1e-12)\nout = pd.DataFrame({"score": score.values, "z": z}, index=score.index)\nprint(out.drop(index=[s for s in seeds if s in out.index]).sort_values("z", ascending=False).head(15))',note:'Without the null, the top of a propagation ranking is mostly a list of the network\'s hubs.'},
  {title:'Query STRING for physical edges only',lang:'python',code:'import requests, pandas as pd, io\n\ngenes = ["TP53", "MDM2", "ATM", "CHEK2", "CDKN1A"]\nr = requests.post("https://string-db.org/api/tsv/network",\n                  data={"identifiers": "%0d".join(genes), "species": 9606,\n                        "network_type": "physical",      # NOT functional\n                        "required_score": 700,\n                        "caller_identity": "course_demo"}, timeout=60)\nnet = pd.read_csv(io.StringIO(r.text), sep="\\t")\nprint(net[["preferredName_A", "preferredName_B", "score", "escore", "dscore"]])\n# escore = experimental evidence, dscore = curated databases;\n# a high combined score built mostly from text mining is not experimental support',note:'network_type="physical" matters: STRING\'s default functional network includes co-expression and text-mined associations that are not interactions.'},
  {title:'Judge a predicted complex',lang:'python',code:'import json, numpy as np\n\nm = json.load(open("ranked_0_scores.json"))     # AlphaFold-Multimer output\npae = np.array(m["pae"]); plddt = np.array(m["plddt"])\nL1 = 214                                        # length of chain A\n\ninter = np.concatenate([pae[:L1, L1:].ravel(), pae[L1:, :L1].ravel()])\nprint(f"ipTM {m.get(\x27iptm\x27):.2f}  pTM {m.get(\x27ptm\x27):.2f}")\nprint(f"mean interface PAE {inter.mean():.1f} A, fraction < 10 A: {(inter < 10).mean():.2%}")\nprint(f"mean pLDDT {plddt.mean():.1f}")\n\nif m.get("iptm", 0) < 0.5 or (inter < 10).mean() < 0.05:\n    print("weak interface prediction - treat as negative")',note:'Two confidently folded chains with a meaningless relative placement give high pLDDT and high PAE across the interface. The interface PAE is the number that matters.'}],
 sim:'apmsLab', simTitle:'Lab: call interactors from a pulldown', simIntro:'Set controls to zero and watch precision collapse — every abundant sticky protein becomes a "partner". Then add controls back, and separately try lowering the enrichment to 2× to see why transient interactions need a different assay.',
 sims:{apmsLab}, anims:{ppiHero,evidence},
 pitfalls:[
  {t:'Mixing evidence types silently',d:'Binary, co-complex, proximity and text-mined edges mean different things; keep the method on the edge.'},
  {t:'No or too few controls',d:'Background is the dominant signal in any pulldown.'},
  {t:'Interpreting hubs biologically',d:'Degree tracks how much a protein has been studied. Use unbiased maps or degree-matched nulls.'},
  {t:'STRING default network as "interactions"',d:'The default is functional association including text mining; request the physical network.'},
  {t:'Propagation without a null',d:'Diffusion rankings are dominated by hubs unless compared against permuted seeds.'},
  {t:'pLDDT as interface confidence',d:'Use ipTM and the interface PAE; pLDDT describes each chain, not their arrangement.'},
  {t:'Imputing then claiming enrichment',d:'Left-censored imputation manufactures exactly the pattern an interactor shows. Say what you imputed.'},
  {t:'Hairball figures',d:'Show the relevant subnetwork with annotation, not every edge you have.'}],
 practice:{intro:'An interaction edge is a claim about an experiment, and the experiments mean different things. Background is the dominant signal in every pulldown.',dos:['<b>Keep the method on every edge</b> — binary, co-complex, proximity, co-elution or predicted.','<b>Run several controls</b>, not one, and score against them (SAINTexpress, CompPASS, MiST).','<b>Use CRAPome or a local background set</b> for frequent contaminants.','<b>Require reproducibility across replicates</b> as well as fold change.','<b>Do reciprocal pulldowns</b> for important edges.','<b>Request STRING\'s physical subnetwork</b> when you mean interactions.','<b>Compare propagation results against a degree-preserving null.</b>','<b>Judge predicted complexes by ipTM and interface PAE.</b>'],donts:['<b>Don\'t run a pulldown without controls.</b>','<b>Don\'t interpret hub status biologically</b> without addressing study bias — degree tracks publication count.','<b>Don\'t mix evidence types under one confidence score.</b>','<b>Don\'t use the default STRING network as physical interactions.</b>','<b>Don\'t impute missing values and then claim enrichment</b> without saying so.','<b>Don\'t publish a hairball.</b>'],recovery:[{s:'Hit list dominated by chaperones, tubulin, ribosomal proteins and keratins',c:'Sticky background.',f:'Score against controls; if no controls exist, use CRAPome frequency as a virtual control and report the limitation.'},{s:'Very few interactors recovered',c:'Tag disrupting function, low expression, or stringent washes removing real partners.',f:'Check bait recovery and expression; consider proximity labelling for transient interactions.'},{s:'Propagation ranks only hubs',c:'No null model.',f:'Compare against permuted seeds with preserved degree; report z-scores rather than raw diffusion scores.'},{s:'A predicted interface with high pLDDT but high interface PAE',c:'Two confidently folded chains placed arbitrarily.',f:'Treat as a negative; ipTM and interface PAE are the relevant metrics.'}],rules:'<b>Controls define the result.</b> Without them, a pulldown is an abundance measurement with a bait attached.'},
 quiz:[
  {q:'An AP-MS experiment reports an edge between A and C. What does it support?',o:['A and C touch directly','A and C are in the same complex, possibly via other proteins','A regulates C','A and C are co-expressed'],a:1,why:'Co-complex membership; direct contact needs Y2H, XL-MS or structure.'},
  {q:'Why do chaperones and ribosomal proteins appear in nearly every pulldown?',o:['They interact with everything functionally','They are abundant and sticky — background that controls are designed to remove','They are mis-identified','They bind the mass spectrometer'],a:1,why:'Hence controls and resources like the CRAPome.'},
  {q:'A protein has 300 interaction partners in BioGRID. The most likely explanation?',o:['It is a genuine super-hub','It has been studied far more than average','It is essential','It is a membrane protein'],a:1,why:'Literature bias: degree tracks publication count.'},
  {q:'Which assay best captures weak, transient interactions in living cells?',o:['Y2H','Proximity labelling (BioID/TurboID/APEX)','Co-IP under stringent wash','Co-fractionation'],a:1,why:'Labelling is covalent and happens in situ, so the interaction need not survive lysis.'},
  {q:'You query STRING and get many high-scoring edges. Before calling them interactions you should:',o:['Raise the score threshold only','Request the physical network and check the experimental evidence subscore','Add more genes','Use a different species'],a:1,why:'The default combined score includes text mining and co-expression.'},
  {q:'In an AlphaFold-Multimer prediction, which metric most directly assesses the interface?',o:['Mean pLDDT','ipTM and the PAE between the two chains','Sequence identity','Number of contacts'],a:1,why:'pLDDT is per-chain confidence and can be high for an arbitrary arrangement.'},
  {q:'Network propagation from GWAS seeds ranks mostly well-connected proteins. The fix is:',o:['Use fewer seeds','Compare against permuted seeds in a degree-preserving null','Increase the restart probability to 1','Remove hubs entirely'],a:1,why:'The null tells you which high ranks exceed what connectivity alone predicts.'},
  {q:'Reciprocal pulldown means:',o:['Running the experiment twice','Tagging the putative partner and recovering the original bait','Using two controls','Swapping replicates'],a:1,why:'Reciprocity is strong independent evidence for an edge.'}],
 resources:[
  {t:'IntAct',u:'https://www.ebi.ac.uk/intact/',d:'IMEx-curated interactions with detailed method annotation'},
  {t:'BioGRID',u:'https://thebiogrid.org/',d:'curated physical and genetic interactions'},
  {t:'STRING',u:'https://string-db.org/',d:'integrated networks; use the physical subnetwork for interactions'},
  {t:'CORUM',u:'https://mips.helmholtz-muenchen.de/corum/',d:'manually curated mammalian protein complexes'},
  {t:'Complex Portal',u:'https://www.ebi.ac.uk/complexportal/',d:'curated macromolecular complexes'},
  {t:'CRAPome',u:'https://reprint-apms.org/',d:'repository of common AP-MS contaminants'},
  {t:'SAINTexpress',u:'https://saint-apms.sourceforge.net/',d:'probabilistic scoring of AP-MS interactions'},
  {t:'BioPlex',u:'https://bioplex.hms.harvard.edu/',d:'large-scale human AP-MS interactome'},
  {t:'HuRI',u:'http://www.interactome-atlas.org/',d:'systematic binary interactome map'},
  {t:'Cytoscape',u:'https://cytoscape.org/',d:'network analysis and visualisation with stringApp and clusterMaker2'}]
});
})();
