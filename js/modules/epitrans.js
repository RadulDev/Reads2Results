/* Module: Epitranscriptomics & direct RNA modification */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: marks on RNA ---- */
function epiHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['RNA carries chemical marks beyond the four bases','Writers, erasers and readers — as for proteins and DNA','m6A is distributed non-randomly along a transcript','Reading the marks: antibodies, chemistry, or the raw nanopore signal'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    if(ph===0){ g+=`<rect x="80" y="180" width="640" height="16" rx="8" fill="var(--C)" opacity=".55"/>`;
      const M=[['m⁶A',160,'var(--A)'],['m⁵C',260,'var(--T)'],['Ψ',360,'var(--G)'],['m¹A',460,'var(--C)'],['Nm',560,'#8b5cf6'],['ac⁴C',650,'var(--mute)']];
      M.forEach(([n,x,c])=>{ g+=`<line x1="${x}" y1="180" x2="${x}" y2="140" stroke="var(--line)" stroke-width="1.6"/><circle cx="${x}" cy="126" r="16" fill="${c}"/><text x="${x}" y="131" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${n}</text>`; });
      g+=`<text x="80" y="250" font-size="12.5" fill="var(--mute)">over 170 modified nucleosides are catalogued across RNA classes; a handful are abundant in mRNA</text>`;
      g+=`<text x="80" y="276" font-size="12.5" fill="var(--mute)">m⁶A is the most abundant internal mRNA modification, typically a few sites per transcript</text>`; }
    if(ph===1){ [['writers','METTL3–METTL14–WTAP (m⁶A), NSUN2 (m⁵C), PUS enzymes (Ψ)','var(--A)'],['erasers','FTO, ALKBH5 — fewer and more contested than for proteins','var(--T)'],['readers','YTHDF1-3, YTHDC1-2, IGF2BPs — they decide the consequence','var(--C)']].forEach(([n,d,c],i)=>{
        const y=96+i*58; g+=`<rect x="110" y="${y}" width="140" height="38" rx="8" fill="${c}" opacity=".22" stroke="${c}"/><text x="180" y="${y+24}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${n}</text><text x="268" y="${y+24}" font-size="12.5" fill="var(--mute)">${d}</text>`; });
      g+=`<text x="110" y="300" font-size="12.5" fill="var(--mute)">the mark itself does little; the reader bound to it determines stability, translation or localisation</text>`; }
    if(ph===2){ g+=`<rect x="100" y="250" width="110" height="16" rx="4" fill="var(--mute)" opacity=".5"/><rect x="210" y="246" width="320" height="24" rx="4" fill="var(--C)" opacity=".6"/><rect x="530" y="250" width="180" height="16" rx="4" fill="var(--mute)" opacity=".5"/>`;
      g+=`<text x="155" y="288" text-anchor="middle" font-size="11.5" fill="var(--mute)">5′ UTR</text><text x="370" y="288" text-anchor="middle" font-size="11.5" fill="var(--mute)">CDS</text><text x="620" y="288" text-anchor="middle" font-size="11.5" fill="var(--mute)">3′ UTR</text>`;
      let d=''; for(let i=0;i<=120;i++){ const x=100+i*5.1; const p=i/120;
        const v=0.18*Math.exp(-Math.pow((p-0.06)/0.05,2))+0.95*Math.exp(-Math.pow((p-0.70)/0.055,2))+0.42*Math.exp(-Math.pow((p-0.82)/0.12,2))+0.08;
        d+=(i?'L':'M')+x.toFixed(1)+','+(228-v*120).toFixed(1); }
      g+=`<path d="${d}" stroke="var(--A)" stroke-width="2.6" fill="none"/>`;
      g+=`<line x1="${100+0.70*612}" y1="100" x2="${100+0.70*612}" y2="240" stroke="var(--T)" stroke-dasharray="4 3"/><text x="${100+0.70*612}" y="94" text-anchor="middle" font-size="12" fill="var(--T)">stop codon</text>`;
      g+=`<text x="100" y="320" font-size="12.5" fill="var(--mute)">the metagene profile — enrichment near the stop codon and in the 3′ UTR — is the first sanity check of any m⁶A dataset</text>`; }
    if(ph===3){ const M=[['antibody (MeRIP)','peaks, ~100–200 nt, no stoichiometry','var(--mute)'],['crosslink (miCLIP)','single base, from crosslink-induced signatures','var(--C)'],['chemical / enzymatic','single base with stoichiometry, no antibody','var(--A)'],['direct RNA nanopore','native molecule, marks read from the raw signal','var(--T)']];
      M.forEach(([n,d,c],i)=>{ const y=92+i*50; g+=`<rect x="110" y="${y}" width="190" height="36" rx="8" fill="${c}" opacity=".2" stroke="${c}"/><text x="205" y="${y+23}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${n}</text><text x="318" y="${y+23}" font-size="12.5" fill="var(--mute)">${d}</text>`; }); }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- detection methods ---- */
function methods(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['MeRIP-seq / m⁶A-seq','Fragment RNA, immunoprecipitate with an anti-m⁶A antibody, sequence IP and input. Cheap and widely used. Gives peaks of roughly 100–200 nt, no stoichiometry, and depends entirely on antibody specificity — which varies by lot and cross-reacts with m⁶Am and other marks.','var(--mute)'],
   ['miCLIP / m⁶A-CLIP','UV-crosslink the antibody to RNA; reverse transcription leaves a mutation or truncation at the crosslink site, giving single-nucleotide resolution. Still antibody-dependent, and efficiency is low.','var(--C)'],
   ['Chemical & enzymatic','GLORI deaminates unmethylated adenosines so m⁶A survives as A while the rest read as G — giving single-base calls with absolute stoichiometry. DART-seq, m⁶A-SAC-seq and eTAM-seq take analogous enzymatic routes. BID-seq does this for pseudouridine; RiboMeth-seq for 2′-O-methyl.','var(--A)'],
   ['Direct RNA nanopore','Sequence native RNA and read modifications from deviations in the ionic current or from basecalling models trained on modified bases. One molecule gives marks, poly(A) length and full-length isoform at once. Accuracy varies by modification, and many tools need a matched unmodified control.','var(--T)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['MeRIP','miCLIP','chemical','nanopore'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(7+cur*9);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    if(cur===0){ g+=`<rect x="80" y="170" width="640" height="12" rx="6" fill="var(--mute)" opacity=".4"/>`;
      for(let i=0;i<40;i++){ const x=86+i*16; g+=`<rect x="${x}" y="${196+(i%3)*16}" width="60" height="9" rx="4" fill="${c}" opacity="${(i>14&&i<24)?0.9:0.25}"/>`; }
      g+=`<path d="M${86+15*16},140 Q${86+19*16},108 ${86+23*16+60},140" stroke="${c}" stroke-width="2.5" fill="none"/><text x="${86+19*16+30}" y="102" text-anchor="middle" font-size="12" fill="var(--ink)">a peak, ~150 nt wide</text>`;
      g+=`<text x="80" y="268" font-size="12" fill="var(--mute)">the modified base is somewhere under the peak — exactly where is not determined</text>`; }
    if(cur===1){ g+=`<rect x="80" y="170" width="640" height="12" rx="6" fill="var(--mute)" opacity=".4"/>`;
      const site=400; g+=`<circle cx="${site}" cy="176" r="9" fill="var(--A)"/>`;
      for(let i=0;i<7;i++){ const y=198+i*13; const trunc=rnd()<0.5;
        g+=`<rect x="${trunc?site+2:site-120+rnd()*20}" y="${y}" width="${trunc?110:120}" height="8" rx="4" fill="${c}" opacity=".8"/>`;
        if(!trunc) g+=`<rect x="${site-2}" y="${y}" width="5" height="8" fill="var(--T)"/>`; }
      g+=`<text x="${site+140}" y="230" font-size="12" fill="var(--T)">C→T mutation at the crosslink</text><text x="${site+140}" y="250" font-size="12" fill="var(--mute)">or truncation one base before it</text>`; }
    if(cur===2){ ['unmodified A','m⁶A'].forEach((lab,r)=>{ const y=120+r*76;
        g+=`<text x="150" y="${y+22}" text-anchor="end" font-size="12.5" fill="var(--ink)">${lab}</text>`;
        'GGACU'.split('').forEach((a,i)=>{ const x=170+i*62; const isA=i===2;
          const shown=isA?(r?'A':'G'):a;
          g+=`<rect x="${x}" y="${y}" width="52" height="32" rx="6" fill="${isA?(r?'var(--A)':'var(--T)'):'var(--panel2)'}" stroke="var(--line)"/><text x="${x+26}" y="${y+22}" text-anchor="middle" font-family="${FM}" font-size="16" fill="${isA?'#fff':'var(--ink)'}">${shown}</text>`; }); });
      g+=`<text x="500" y="166" font-size="12.5" fill="var(--mute)">unmethylated A is deaminated and reads as G;</text><text x="500" y="188" font-size="12.5" fill="var(--A)">m⁶A is protected and still reads as A</text>`;
      g+=`<text x="150" y="258" font-size="12.5" fill="var(--ink)">the fraction of reads still showing A <b>is</b> the stoichiometry</text>`; }
    if(cur===3){ g+=`<path d="M80,230 L140,230" stroke="var(--line)" stroke-width="2"/>`;
      let d='M140,230 '; let x=140;
      for(let i=0;i<60;i++){ const mod=(i===26||i===27||i===28); const h=mod?48:12+rnd()*16;
        d+=`L${x},${230-h} L${x+5},${230-h} `; x+=5+rnd()*5; d+=`L${x},230 `; }
      g+=`<path d="${d}" stroke="${c}" stroke-width="2" fill="none"/>`;
      g+=`<rect x="266" y="150" width="42" height="90" fill="var(--A)" opacity=".18"/><text x="287" y="142" text-anchor="middle" font-size="12" fill="var(--A)">current deviates</text>`;
      g+=`<text x="80" y="276" font-size="12" fill="var(--mute)">the modification changes how the nucleotide passes the pore — a signal-level, not sequence-level, measurement</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: MeRIP without input ---- */
function meripLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Expression spread (log₂ SD) <output></output></span><input type="range" id="me" min="0" max="4" step="0.1" value="2.2"></label>
   <label><span>Truly methylated transcripts (%) <output></output></span><input type="range" id="mm" min="1" max="50" value="15"></label>
   <label><span>Antibody enrichment of methylated RNA <output></output></span><input type="range" id="mf" min="1.2" max="30" step="0.2" value="8"></label>
   <label><span>Non-specific background pulled down (%) <output></output></span><input type="range" id="mb" min="0" max="40" value="10"></label>
   <label><span>Sequencing depth (M reads per library) <output></output></span><input type="range" id="md" min="2" max="80" value="20"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="mi" style="min-height:0;width:18px;height:18px"> Normalise IP to the matched input</label>
   <button id="mr">Resample</button>
   <p class="note">2,000 transcripts. IP coverage is proportional to expression × (methylation × enrichment + background). Calling "methylated" from IP coverage alone is the most common error in MeRIP analysis.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="mp"></svg></div><div class="stats" id="mst"></div><div class="verdict" id="mvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='mm'||i.id==='mb'?'%':i.id==='mf'?'×':''); i.addEventListener('input',f); f();});
  let seed=4;
  const paint=()=>{ const sd=+R.$('#me',el).value, pm=+R.$('#mm',el).value/100, enr=+R.$('#mf',el).value, bg=+R.$('#mb',el).value/100, depth=+R.$('#md',el).value, useInput=R.$('#mi',el).checked;
    const rnd=R.rng(seed*29); const N=2000;
    const genes=[];
    for(let i=0;i<N;i++){ const expr=Math.pow(2,R.gauss(rnd)*sd+6); const meth=rnd()<pm;
      genes.push({expr,meth}); }
    const totExpr=genes.reduce((a,g)=>a+g.expr,0);
    const pois=lam=>{ if(lam>30) return Math.max(0,Math.round(lam+R.gauss(rnd)*Math.sqrt(lam))); let k=0,p=1,L=Math.exp(-lam); do{k++;p*=rnd();}while(p>L&&k<900); return k-1; };
    /* input library: proportional to expression. IP library: expression x pulldown efficiency */
    const ipWeights=genes.map(g=>g.expr*(g.meth?enr:bg*enr));
    const totIp=ipWeights.reduce((a,b)=>a+b,0);
    genes.forEach((g,i)=>{ g.input=pois(g.expr/totExpr*depth*1e6);
      g.ip=pois(ipWeights[i]/totIp*depth*1e6);
      g.score=useInput?(g.ip+1)/(g.input+1):g.ip; });
    const sorted=[...genes].sort((a,b)=>b.score-a.score);
    const nTrue=genes.filter(g=>g.meth).length;
    const topK=Math.round(nTrue);
    const called=sorted.slice(0,topK);
    const tp=called.filter(g=>g.meth).length;
    const prec=tp/Math.max(1,topK), sens=tp/Math.max(1,nTrue);
    /* correlation of score with expression - the diagnostic */
    const lx=genes.map(g=>Math.log2(g.expr+1)), ls=genes.map(g=>Math.log2(g.score+0.01));
    const mx=lx.reduce((a,b)=>a+b,0)/N, ms=ls.reduce((a,b)=>a+b,0)/N;
    let sn=0,sa=0,sb=0; for(let i=0;i<N;i++){ sn+=(lx[i]-mx)*(ls[i]-ms); sa+=(lx[i]-mx)**2; sb+=(ls[i]-ms)**2; }
    const r=sn/Math.sqrt(sa*sb||1e-12);
    const svg=R.$('#mp',el), W=svg.parentNode.clientWidth||520, H=280;
    const x0=Math.min(...lx), x1=Math.max(...lx), y0=Math.min(...ls), y1=Math.max(...ls);
    const X=v=>62+(v-x0)/((x1-x0)||1)*(W-92), Y=v=>215-(v-y0)/((y1-y0)||1)*185;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">${useInput?'IP / input ratio':'IP coverage'} vs expression · red = truly methylated</text>`;
    genes.forEach((gn,i)=>{ g+=`<circle cx="${X(lx[i]).toFixed(1)}" cy="${Y(ls[i]).toFixed(1)}" r="${gn.meth?2.6:1.8}" fill="${gn.meth?'var(--T)':'var(--mute)'}" opacity="${gn.meth?0.8:0.3}"/>`; });
    const thr=called.length?Math.log2(called[called.length-1].score+0.01):null;
    if(thr!==null) g+=`<line x1="56" y1="${Y(thr)}" x2="${W-20}" y2="${Y(thr)}" stroke="var(--A)" stroke-dasharray="5 4"/><text x="${W-24}" y="${Y(thr)-6}" text-anchor="end" font-size="11" fill="var(--A)">top ${topK} called</text>`;
    g+=`<line x1="56" y1="215" x2="${W-20}" y2="215" stroke="var(--line)"/><line x1="62" y1="26" x2="62" y2="219" stroke="var(--line)"/>`;
    g+=`<text x="${W/2}" y="236" text-anchor="middle" font-size="12" fill="var(--mute)">log₂ expression</text>`;
    g+=`<text x="16" y="258" font-size="12" fill="${Math.abs(r)>0.5?'var(--T)':'var(--A)'}">correlation of score with expression: r = ${r.toFixed(2)}</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#mst',el).innerHTML=`<div class="stat"><b>${(prec*100).toFixed(0)}%</b><span>precision of the top ${topK}</span></div><div class="stat"><b>${(sens*100).toFixed(0)}%</b><span>of true sites recovered</span></div><div class="stat"><b>${r.toFixed(2)}</b><span>score vs expression (r)</span></div><div class="stat"><b>${useInput?'IP/input':'IP only'}</b><span>scoring</span></div>`;
    let v='';
    if(!useInput) v+=`<b>Without input normalisation you are ranking transcripts by expression.</b> The correlation between score and expression is r = ${r.toFixed(2)}, and precision is ${(prec*100).toFixed(0)}%: abundant unmethylated transcripts contribute more IP reads than rare methylated ones. Every MeRIP experiment needs a matched input library from the same fragmented RNA, and every peak caller uses it. `;
    else v+=`<b>With input normalisation the expression confound largely disappears</b> (r = ${r.toFixed(2)}) and precision rises to ${(prec*100).toFixed(0)}%. `;
    if(bg>0.2) v+=`<b>High non-specific background</b> compresses the difference between methylated and unmethylated transcripts; antibody lot, blocking and wash stringency matter more than sequencing depth here. `;
    if(enr<3) v+='<b>Weak enrichment</b> means the IP is barely distinguishable from input — check the positive control (a known methylated transcript) before analysing anything genome-wide. ';
    if(sd<1) v+='With little variation in expression, the confound is invisible — which is exactly why it has survived in the literature: it only bites on real, heavy-tailed expression distributions. ';
    v+='<b>And none of this gives stoichiometry.</b> A peak says "modified in some molecules, somewhere in this ~150 nt window". Comparing peak heights between conditions also compares expression between conditions unless the input is modelled explicitly.';
    R.$('#mvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,110);};
  R.$$('input',el).forEach(i=>{i.addEventListener('input',deb);i.addEventListener('change',deb);});
  R.$('#mr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#mp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'epitrans', title:'Epitranscriptomics & direct RNA modification', short:'Epitranscriptomics', track:'Transcriptomics', color:'var(--C)', level:'Advanced', time:'≈ 4 hours', hero:'epiHero',
 tagline:'Chemical marks on RNA: m⁶A, m⁵C, pseudouridine and the rest; antibody, chemical and nanopore detection; peak calling against input; stoichiometry; and separating a real modification change from a change in expression.',
 overview:`<p>RNA is chemically decorated. More than 170 modified nucleosides have been catalogued across RNA classes, and a handful — N6-methyladenosine (m⁶A) above all — are abundant on mRNA and regulate stability, translation, splicing and localisation. The field is young enough that methods, and some conclusions, are still being revised.</p>
 <p>The analysis problems are specific and sharp: antibody-based maps give peaks rather than positions and no stoichiometry; comparisons between conditions confound modification with expression; and nanopore detection reads marks from an electrical signal rather than from sequence, so it depends on models that exist for some modifications and not others. This module is mostly about telling a real result from each of those artefacts.</p>`,
 objectives:['Name the major mRNA modifications and their writers, erasers and readers','Choose between antibody, chemical and nanopore detection','Call m⁶A peaks against a matched input and interpret the metagene profile','Explain why peak height is not stoichiometry','Design a differential-modification analysis that is not a differential-expression analysis','Interpret nanopore modification calls and their controls'],
 concepts:[
  {title:'The marks and the machinery',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Modification</th><th>Where</th><th>Machinery</th></tr></thead><tbody>
  <tr><td>m⁶A (N6-methyladenosine)</td><td>mRNA, in a DRACH-like consensus; enriched near stop codons and in 3′ UTRs</td><td>Writer METTL3–METTL14–WTAP; erasers FTO, ALKBH5 (both debated); readers YTHDF1-3, YTHDC1-2, IGF2BPs</td></tr>
  <tr><td>m⁶Am</td><td>First transcribed nucleotide after the cap</td><td>PCIF1; cross-reacts with m⁶A antibodies — a documented source of confusion</td></tr>
  <tr><td>m⁵C</td><td>mRNA and tRNA</td><td>NSUN family, DNMT2; reader ALYREF</td></tr>
  <tr><td>Pseudouridine (Ψ)</td><td>Abundant in rRNA/tRNA/snRNA, present in mRNA</td><td>PUS enzymes and snoRNA-guided DKC1</td></tr>
  <tr><td>2′-O-methyl (Nm)</td><td>Ribose, cap-adjacent and internal</td><td>FTSJ3, snoRNA-guided fibrillarin</td></tr>
  <tr><td>m¹A, ac⁴C, m⁷G</td><td>mRNA and structured RNAs</td><td>TRMT6/61A, NAT10, METTL1 — abundance in mRNA is contested for several of these</td></tr>
  <tr><td>Inosine (A-to-I)</td><td>Largely in Alu repeats</td><td>ADAR1/2 — covered in the ASE & RNA editing module</td></tr></tbody></table></div>
  <div class="key">The mark is rarely the mechanism. m⁶A does its work through <b>readers</b>: YTHDF proteins promoting decay, YTHDC1 affecting splicing and export, IGF2BPs stabilising targets. A dataset of sites without reader context says little about consequence.</div>`},
  {title:'How the marks are read',anim:'methods',caption:'Four generations of method. Resolution and stoichiometry improve from left to right; cost and difficulty follow.',html:`<ul><li><b>MeRIP-seq / m⁶A-seq</b>: fragment, immunoprecipitate, sequence IP and input. The workhorse. Peaks are ~100–200 nt, there is no stoichiometry, and results depend on antibody lot and specificity — including cross-reactivity with m⁶Am. Require at least three biological replicates; single-replicate MeRIP peak lists are not reliable.</li>
  <li><b>miCLIP / m⁶A-CLIP</b>: UV-crosslinking produces characteristic mutations or truncations at the modified site, giving single-nucleotide resolution — still antibody-dependent and inefficient.</li>
  <li><b>Antibody-free chemical and enzymatic methods</b> are the current standard where feasible. <b>GLORI</b> chemically deaminates unmethylated adenosines so they read as G while m⁶A reads as A, converting modification into a base change and therefore into a directly measurable stoichiometry. <b>DART-seq</b>, <b>m⁶A-SAC-seq</b> and <b>eTAM-seq</b> achieve similar ends enzymatically. <b>BID-seq</b> quantifies pseudouridine stoichiometry; <b>RiboMeth-seq</b> covers 2′-O-methyl; bisulfite sequencing detects m⁵C but has well-known false positives from RNA structure, so structure-aware controls and denaturation matter.</li>
  <li><b>Direct RNA nanopore sequencing</b> reads the native molecule: modifications perturb the ionic current, so marks, poly(A) length and full-length isoform come from the same read. Either basecalling models trained on modified bases, or comparison against an unmodified control.</li></ul>`},
  {title:'Peak calling and the expression confound',html:`<p>A MeRIP peak caller compares IP coverage against the matched input. That comparison is the entire method, and the lab shows what happens without it: IP coverage alone ranks transcripts by abundance, because an abundant unmethylated transcript contributes more IP reads than a rare methylated one.</p>
  <ul><li><b>Tools</b>: exomePeak2, MeTPeak, MACS2 adapted for RNA, RADAR and TRESS. Several model the IP/input relationship explicitly and account for GC and length bias.</li>
  <li><b>Work in transcript coordinates</b>, not genomic ones: a peak spanning an exon junction is split and distorted in genomic space.</li>
  <li><b>Sanity checks that take minutes</b>: is the DRACH motif enriched under the peaks? Does the metagene profile show the characteristic stop-codon and 3′ UTR enrichment? If not, the IP failed or the antibody did.</li>
  <li><b>Differential modification</b> between conditions is where most errors live. If a gene's expression changes, its IP coverage changes too. Use methods that model IP and input jointly as an interaction (<code>~ condition * IP</code>), such as RADAR, exomePeak2's differential mode or a DESeq2 interaction design — and report the expression change alongside every differential site.</li>
  <li><b>Peak height is not stoichiometry.</b> It reflects abundance, enrichment efficiency and fragment distribution. Claims about "increased methylation" from peak height alone are not supported; chemical methods or nanopore give the fraction.</li></ul>`},
  {title:'Nanopore direct RNA',html:`<p>Direct RNA sequencing is the only approach that observes the native molecule, so modification, isoform, poly(A) tail and (with care) stoichiometry come from the same read.</p>
  <ul><li><b>Two analysis strategies.</b> <i>Model-based</i>: basecallers with modification-aware models (Dorado/Remora, and tools such as m6Anet, CHEUI, Dena) call marks directly, which needs a trained model for that specific modification. <i>Comparison-based</i>: compare the signal against a matched unmodified control — typically in-vitro transcribed RNA — with Nanocompore, xPore, Tombo, ELIGOS or DRUMMER. The IVT control is doing a lot of work and should be from the same transcripts.</li>
  <li><b>Modification coverage is uneven.</b> m⁶A models are mature; pseudouridine and inosine are improving; many other marks have no usable model. Absence of a call usually means absence of a model.</li>
  <li><b>Context matters</b>: the current signal reflects a window of several nucleotides, so neighbouring modifications interfere and homopolymers are hard. Calls in low-complexity regions deserve scepticism.</li>
  <li><b>Coverage and chemistry</b>: direct RNA yields fewer reads than cDNA sequencing, 3′ bias is real, and the chemistry and basecaller version change results enough that both belong in the methods.</li>
  <li><b>Validation</b>: confirm a subset with an orthogonal method (SELECT, SCARLET, or a chemical assay) before building an argument on nanopore calls alone.</li></ul>`},
  {title:'Stoichiometry, and why it matters',html:`<ul><li>The biologically meaningful quantity is the <b>fraction of transcript molecules carrying the mark at a site</b>. A site modified in 5% of molecules and one modified in 80% have different consequences and may both appear as "a peak".</li>
  <li><b>Chemical methods give it directly</b>: GLORI, BID-seq and relatives convert modification into a base change, so the read fraction is the stoichiometry.</li>
  <li><b>Nanopore gives it per site</b> as the fraction of reads called modified — subject to the model's own accuracy, which should be reported.</li>
  <li><b>Published m⁶A stoichiometries vary widely between methods</b>, and reconciling them is an active problem. Treat absolute numbers as method-dependent and comparisons within one method as the safer currency.</li>
  <li><b>Normalisation across conditions</b>: if total m⁶A changes globally (knocking down METTL3, for instance), internal normalisation hides exactly the effect you are measuring. Spike-ins with known modification status are the defence.</li></ul>`},
  {title:'Biology and applications',html:`<ul><li><b>mRNA fate</b>: m⁶A-dependent decay through YTHDF readers, effects on translation efficiency, splicing and nuclear export, and regulation of phase-separated condensates.</li>
  <li><b>Development and stress</b>: m⁶A is central to maternal mRNA clearance, stem-cell differentiation and the heat-shock response.</li>
  <li><b>Cancer and therapeutics</b>: METTL3 and FTO inhibitors have entered clinical development, and the epitranscriptome is being explored as both target and biomarker.</li>
  <li><b>Immunity and infection</b>: modifications on viral RNA modulate innate sensing — and modified nucleosides in synthetic mRNA (notably N1-methylpseudouridine) are what make mRNA vaccines tolerable, a direct translational application of this chemistry.</li>
  <li><b>tRNA and rRNA modifications</b> are older, denser and functionally better understood than mRNA marks; MODOMICS is the reference resource.</li>
  <li><b>Databases</b>: REPIC, RMBase, m⁶A-Atlas and MODOMICS aggregate sites across studies — with the caveat that they inherit the method biases of their sources.</li></ul>`}
 ],
 workflow:{title:'An m⁶A experiment, end to end',steps:[
  {phase:'pre',name:'Choose the method for the claim',tools:'—',in:'Question',out:'Method choice',what:'Location only → MeRIP. Position → miCLIP. Stoichiometry → chemical or nanopore. Isoform-linked marks → direct RNA.'},
  {phase:'wet',name:'Prepare RNA',tools:'poly(A) selection or rRNA depletion',in:'Sample',out:'RNA',what:'Preserve integrity; record RIN. For nanopore, avoid fragmentation entirely.',qc:'RIN and poly(A) selection efficiency.'},
  {phase:'wet',name:'IP with matched input',tools:'anti-m⁶A antibody, spike-ins',in:'Fragmented RNA',out:'IP + input libraries',what:'Always keep an input aliquot from the same fragmentation; include modified and unmodified spike-ins.',qc:'Enrichment of a positive-control transcript measured by qPCR before sequencing.'},
  {phase:'raw',name:'Sequence',tools:'Illumina; or ONT direct RNA',in:'Libraries',out:'Reads',what:'Three or more biological replicates per condition for peak-based methods.'},
  {phase:'pre',name:'Align to the transcriptome',tools:'STAR/HISAT2, or minimap2 -ax splice -uf -k14 for ONT',in:'Reads',out:'BAM',what:'Transcript coordinates simplify peak handling across junctions.',cmd:'minimap2 -ax splice -uf -k14 --secondary=no ref_transcripts.fa reads.fq.gz \\\n | samtools sort -o dRNA.bam && samtools index dRNA.bam'},
  {phase:'core',name:'Call peaks against input',tools:'exomePeak2, MeTPeak, MACS2',in:'IP + input BAMs',out:'Peaks',what:'The input is not optional; it is what removes the expression confound.',cmd:'Rscript -e \'library(exomePeak2); exomePeak2(bam_ip=ip_bams, bam_input=input_bams, txdb=txdb, genome="hg38", paired_end=TRUE, save_dir="peaks")\''},
  {phase:'qc',name:'Sanity-check the map',tools:'HOMER/MEME, metagene plots',in:'Peaks',out:'QC verdict',what:'DRACH enrichment and the stop-codon metagene profile; replicate overlap.',qc:'If the motif is absent, stop and check the IP.'},
  {phase:'core',name:'Differential modification',tools:'RADAR, exomePeak2 diff, DESeq2 interaction',in:'Peaks + counts',out:'Differential sites',what:'Model IP and input jointly; report the expression change for every site.',cmd:'Rscript -e \'library(RADAR); radar <- countReads(samplenames, gtf="genes.gtf"); radar <- normalizeLibrary(radar); radar <- adjustExprLevel(radar); variable(radar) <- data.frame(group=groups); radar <- diffIP(radar); res <- results(radar)\''},
  {phase:'core',name:'Get stoichiometry where it matters',tools:'GLORI, BID-seq, nanopore',in:'Key sites',out:'Modification fractions',what:'Peaks do not give fractions; a claim about "more methylation" needs one.'},
  {phase:'down',name:'Link to consequence',tools:'RNA stability, ribosome profiling, reader CLIP',in:'Sites',out:'Mechanism',what:'Half-life measurement, translation efficiency, or reader binding — the mark alone explains nothing.'},
  {phase:'qc',name:'Validate',tools:'SELECT, SCARLET, site-specific assays',in:'Top sites',out:'Confirmed sites',what:'Orthogonal confirmation for sites the conclusions rest on.'},
  {phase:'out',name:'Report',tools:'—',in:'Results',out:'Report',what:'Antibody and lot, replicate count, peak caller and version, stoichiometry method, basecaller and model version for nanopore.'}]},
 codeIntro:'Peak calling against input, the two sanity checks that catch a failed IP, a differential design that separates modification from expression, and nanopore comparison-based calling.',
 code:[
  {title:'Peaks, with the input doing its job',lang:'r',code:'library(exomePeak2); library(TxDb.Hsapiens.UCSC.hg38.knownGene)\n\nip    <- c("ip_rep1.bam", "ip_rep2.bam", "ip_rep3.bam")\ninput <- c("in_rep1.bam", "in_rep2.bam", "in_rep3.bam")\n\nres <- exomePeak2(bam_ip = ip, bam_input = input,\n                  txdb = TxDb.Hsapiens.UCSC.hg38.knownGene,\n                  genome = "hg38", paired_end = TRUE,\n                  parallel = 8, save_dir = "peaks")\n\npk <- rtracklayer::import("peaks/peaks.bed")\ncat(length(pk), "peaks, median width", median(width(pk)), "nt\\n")\n\n# peaks per gene: m6A is sparse. Hundreds of peaks on one transcript means\n# the IP failed, or the input was not used properly\nhist(table(pk$name), breaks = 50, main = "peaks per gene", xlab = "")',note:'A median peak width far from ~100-200 nt, or a huge peak count, usually indicates a failed enrichment rather than unusual biology.'},
  {title:'The two checks that catch a bad IP',lang:'bash',code:'# 1. is the DRACH motif enriched under the peaks?\nbedtools getfasta -fi hg38.fa -bed peaks.bed -fo peaks.fa\nfindMotifs.pl peaks.fa fasta motifs_out/ -fasta background.fa -rna -len 5,6 -p 8\n# the top motif should look like DRACH (D=A/G/U, R=A/G, H=A/C/U) around GGACU\n\n# 2. metagene profile: enrichment near the stop codon and into the 3\x27 UTR\nRscript -e \x27\nlibrary(Guitar)\nGuitarPlot(stBedFiles = list("peaks.bed"), txdb = txdb,\n           headOrtail = TRUE, enableCI = FALSE, pltTxType = "mrna",\n           stGroupName = "m6A peaks")\x27\n# a flat profile, or 5\x27-biased enrichment, means the IP or the antibody failed'},
  {title:'Differential modification, not differential expression',lang:'r',code:'library(DESeq2)\n\ncnt <- as.matrix(read.delim("peak_counts.tsv", row.names = 1))   # peaks x libraries\ncol <- data.frame(row.names = colnames(cnt),\n                  assay     = factor(rep(c("input", "IP"), each = 6)),\n                  condition = factor(rep(rep(c("ctrl", "treat"), each = 3), 2)))\n\n# the interaction term is the modification effect: how the IP/input ratio\n# changes with condition, having already accounted for expression\ndds <- DESeqDataSetFromMatrix(cnt, col, ~ assay + condition + assay:condition)\ndds <- DESeq(dds)\nres <- results(dds, name = "assayIP.conditiontreat")\n\n# report the expression change alongside every differential site\nexpr <- results(DESeq(DESeqDataSetFromMatrix(cnt[, col$assay == "input"],\n                        col[col$assay == "input", ], ~ condition)))\n\nout <- data.frame(peak = rownames(res),\n                  meth_lfc = res$log2FoldChange, meth_padj = res$padj,\n                  expr_lfc = expr[rownames(res), "log2FoldChange"])\nsubset(out, meth_padj < 0.05)[order(subset(out, meth_padj < 0.05)$meth_lfc), ] |> head(15)',note:'Without the interaction term, every gene whose expression changed looks differentially methylated.'},
  {title:'Nanopore: comparison against an unmodified control',lang:'bash',code:'# modification-aware basecalling (model must exist for the modification)\ndorado basecaller rna004_130bps_sup@v5.1.0 pod5/ \\\n  --modified-bases m6A_DRACH --emit-moves > calls.bam\n\n# per-site modified fraction\nmodkit pileup calls.bam pileup.bed --ref transcripts.fa --filter-threshold 0.9\nawk \x27$10 >= 20 && $11 >= 10\x27 pileup.bed | head   # coverage and percent-modified columns\n\n# comparison-based alternative: native vs in-vitro transcribed (unmodified) RNA\nnanopolish eventalign --reads native.fq --bam native.bam --genome tx.fa \\\n  --scale-events --signal-index --summary native.summary > native.eventalign\nnanocompore sampcomp --file_list1 native.eventalign --file_list2 ivt.eventalign \\\n  --label1 native --label2 IVT --fasta tx.fa --outpath nanocompore_out --nthreads 8',note:'The IVT control carries the comparison: it must be made from the same transcripts, or differences in sequence context will be read as modifications.'},
  {title:'Stoichiometry from a chemical method',lang:'python',code:'import pysam, pandas as pd\n\n# GLORI-style: unmethylated A is deaminated and reads as G; m6A still reads as A.\n# the fraction of A reads at an A site IS the methylation level.\nbam = pysam.AlignmentFile("glori.bam")\nrows = []\nfor col in bam.pileup("chr1", 0, 0, truncate=False, min_base_quality=20):\n    bases = [b.upper() for b in col.get_query_sequences() if b]\n    n = len(bases)\n    if n < 20:\n        continue\n    a, gg = bases.count("A"), bases.count("G")\n    if a + gg < n * 0.9:        # site is not a converted A context\n        continue\n    rows.append(dict(pos=col.reference_pos + 1, cov=n, A=a, G=gg, level=a / (a + gg)))\n\nd = pd.DataFrame(rows)\nsites = d[(d.level > 0.05) & (d.cov >= 50)]\nprint(f"{len(sites)} sites above 5% methylation")\nprint(sites.level.describe())\n# most sites sit at low stoichiometry - which is exactly what a peak cannot tell you'}],
 sim:'meripLab', simTitle:'Lab: the peak that is really expression', simIntro:'Leave input normalisation off and look at the correlation between score and expression. You are ranking transcripts by abundance, not by methylation. Then switch the input on.',
 sims:{meripLab}, anims:{epiHero,methods},
 pitfalls:[
  {t:'No matched input',d:'IP coverage tracks expression; the input is what removes the confound.'},
  {t:'Peak height read as stoichiometry',d:'A peak means "modified in some molecules somewhere in ~150 nt".'},
  {t:'Differential modification without an interaction model',d:'Expression changes masquerade as modification changes.'},
  {t:'Single-replicate MeRIP',d:'Antibody-based peaks are noisy; three or more biological replicates are the minimum.'},
  {t:'Ignoring antibody cross-reactivity',d:'m⁶Am and other marks are pulled down too; record antibody and lot.'},
  {t:'Nanopore calls without a control or a stated model',d:'Comparison methods need matched IVT RNA; model-based calls need a model for that modification.'},
  {t:'Assuming absence means unmodified',d:'For nanopore, no call usually means no model for that mark.'},
  {t:'Internal normalisation when global levels change',d:'Knocking down a writer changes the total; spike-ins are the defence.'},
  {t:'m⁵C by bisulfite without structure controls',d:'RNA secondary structure produces well-documented false positives.'},
  {t:'Reporting sites without readers or consequence',d:'The mark acts through what binds it.'}],
 practice:{intro:'Everything in m⁶A analysis hinges on comparing the IP against the matched input, and on remembering that a peak is not a stoichiometry.',dos:['<b>Always sequence a matched input</b> from the same fragmented RNA.','<b>Use three or more biological replicates</b> for antibody-based methods.','<b>Check the metagene profile and DRACH motif enrichment</b> before analysing anything.','<b>Work in transcript coordinates</b>, not genomic.','<b>Model IP and input jointly with an interaction term</b> for differential methylation.','<b>Use a chemical or nanopore method</b> when stoichiometry is the claim.','<b>Record antibody and lot</b>, basecaller and model version for nanopore.','<b>Use spike-ins</b> when global modification levels may change.'],donts:['<b>Don\'t call peaks on IP coverage alone.</b>','<b>Don\'t read peak height as methylation level.</b>','<b>Don\'t run differential methylation as a simple IP-vs-IP comparison</b> — expression changes masquerade as modification changes.','<b>Don\'t assume an antibody is specific</b>; m⁶Am and other marks cross-react.','<b>Don\'t report nanopore modification absence as biological absence</b> when no model exists for that mark.','<b>Don\'t use internal normalisation when a writer or eraser is knocked down.</b>'],recovery:[{s:'Flat metagene profile with no stop-codon enrichment',c:'The IP failed or the antibody is not working.',f:'Check enrichment of a positive-control transcript by qPCR before sequencing the next batch; do not analyse the peaks.'},{s:'No DRACH enrichment under peaks',c:'Non-specific pulldown.',f:'Treat the dataset as failed; tighten washing and re-run.'},{s:'Differential peaks track differential expression exactly',c:'No interaction model.',f:'Fit <code>~ assay + condition + assay:condition</code> and report the expression change alongside each site.'},{s:'Huge numbers of peaks on a few transcripts',c:'Highly expressed transcripts dominating the IP.',f:'Confirm input normalisation is applied; check peak width and count per gene as QC.'},{s:'Nanopore calls disagree with MeRIP peaks',c:'Different resolution, different biases, and model-dependence.',f:'Treat them as complementary; validate the specific sites that matter with a site-specific chemical assay.'}],rules:'<b>Input normalisation, metagene profile, DRACH motif.</b> If those three are not right, the peak list is a list of highly expressed genes.'},
 quiz:[
  {q:'Why does MeRIP-seq require a matched input library?',o:['To estimate sequencing depth','Because IP coverage is proportional to expression as well as to methylation','For adapter trimming','To call splice junctions'],a:1,why:'Without it you rank transcripts by abundance.'},
  {q:'What does a MeRIP peak tell you?',o:['The exact modified nucleotide and its stoichiometry','That some molecules are modified somewhere within roughly 100–200 nt','The reader protein','The modification type unambiguously'],a:1,why:'Resolution and stoichiometry both require other methods.'},
  {q:'The characteristic m⁶A metagene profile shows enrichment:',o:['At the 5′ cap only','Near the stop codon and in the 3′ UTR','Uniformly across the transcript','In introns'],a:1,why:'It is the fastest sanity check that the IP worked.'},
  {q:'GLORI and similar chemical methods give stoichiometry because:',o:['They use better antibodies','They convert modification status into a base change, so the read fraction is the modified fraction','They sequence deeper','They use nanopore'],a:1,why:'Unmethylated A is deaminated and reads as G; m⁶A is protected.'},
  {q:'A comparison-based nanopore method needs:',o:['Only the native sample','A matched unmodified control, usually in-vitro transcribed RNA from the same transcripts','A reference genome only','An antibody'],a:1,why:'Otherwise sequence-context differences are read as modifications.'},
  {q:'You see no pseudouridine calls in a nanopore dataset. The most likely explanation is:',o:['There is no pseudouridine','No usable model exists for that modification in the basecaller you ran','Coverage was too high','The RNA was degraded'],a:1,why:'Model coverage, not biology, usually determines what is called.'},
  {q:'m⁶A exerts its effects mainly through:',o:['Changing base pairing directly','Reader proteins such as YTHDF and IGF2BP family members','Blocking reverse transcription','Altering the poly(A) tail'],a:1,why:'The mark recruits or repels effectors.'},
  {q:'After knocking down METTL3, total m⁶A falls. Internally normalised data will:',o:['Show the global decrease clearly','Hide it, because normalisation assumes the total is constant','Be unaffected','Overestimate it'],a:1,why:'Spike-ins with known modification status are needed to see global shifts.'}],
 resources:[
  {t:'MODOMICS',u:'https://genesilico.pl/modomics/',d:'database of RNA modifications and their pathways'},
  {t:'RMBase',u:'https://rna.sysu.edu.cn/rmbase/',d:'post-transcriptional modification sites across species'},
  {t:'REPIC',u:'https://repicmod.uchicago.edu/repic',d:'m⁶A-seq peak repository'},
  {t:'exomePeak2',u:'https://bioconductor.org/packages/exomePeak2/',d:'peak calling and differential methylation for MeRIP'},
  {t:'RADAR',u:'https://github.com/scottzijiezhang/RADAR',d:'differential m⁶A analysis accounting for expression'},
  {t:'Nanocompore',u:'https://nanocompore.rna.rocks/',d:'comparison-based modification detection from direct RNA'},
  {t:'m6Anet',u:'https://m6anet.readthedocs.io/',d:'m⁶A detection from nanopore direct RNA signal'},
  {t:'modkit',u:'https://github.com/nanoporetech/modkit',d:'summarising modified-base calls from nanopore BAMs'},
  {t:'Guitar',u:'https://bioconductor.org/packages/Guitar/',d:'transcriptomic metagene distribution plots'}]
});
})();
