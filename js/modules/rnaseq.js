/* Module: Bulk RNA-seq */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- spliced alignment / sashimi ---- */
function splice(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const ex=[[60,170],[300,390],[520,600],[690,760]]; const rnd=R.rng(4);
  let reads=[], t=0; const junc={};
  const exonOf=x=>ex.findIndex(e=>x>=e[0]&&x<=e[1]);
  const spawn=()=>{ const iso=rnd()<0.7?[0,1,2,3]:[0,2,3]; const L=iso.reduce((a,i)=>a+ex[i][1]-ex[i][0],0); let p=rnd()*(L-60); const segs=[]; let left=60;
    for(const i of iso){ const len=ex[i][1]-ex[i][0]; if(p<len){ const a=ex[i][0]+p, b=Math.min(ex[i][1],a+left); segs.push([a,b,i]); left-=b-a; p=0; if(left<=0)break; } else p-=len; }
    reads.push({segs,y:-20,ty:150+(reads.length%9)*14}); if(segs.length>1){ for(let k=0;k<segs.length-1;k++){ const key=segs[k][2]+'-'+segs[k+1][2]; junc[key]=(junc[key]||0)+1; } } if(reads.length>40) reads.shift(); };
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">RNA reads split across introns</text>`;
    g+=`<line x1="40" y1="96" x2="780" y2="96" stroke="var(--mute)" stroke-width="2"/>`; ex.forEach((e,i)=>g+=`<rect x="${e[0]}" y="84" width="${e[1]-e[0]}" height="24" rx="4" fill="var(--C)"/><text x="${(e[0]+e[1])/2}" y="101" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">exon ${i+1}</text>`);
    Object.entries(junc).forEach(([k,n])=>{ const [a,b]=k.split('-').map(Number); const x1=ex[a][1], x2=ex[b][0], mx=(x1+x2)/2, h=Math.min(46,14+Math.log2(n+1)*7); g+=`<path d="M${x1},82 Q${mx},${82-h*1.6} ${x2},82" fill="none" stroke="${b-a>1?'var(--T)':'var(--G)'}" stroke-width="${Math.min(6,1+Math.log2(n+1))}"/><text x="${mx}" y="${80-h*0.8-4}" text-anchor="middle" font-size="12" fill="var(--ink)" font-weight="600">${n}</text>`; });
    reads.forEach(r=>{ r.segs.forEach((s,k)=>{ g+=`<rect x="${s[0]}" y="${r.y}" width="${Math.max(2,s[1]-s[0])}" height="9" rx="4" fill="var(--A)" opacity=".85"/>`; if(k<r.segs.length-1) g+=`<line x1="${s[1]}" y1="${r.y+4.5}" x2="${r.segs[k+1][0]}" y2="${r.y+4.5}" stroke="var(--A)" stroke-width="1" stroke-dasharray="3 3"/>`; }); });
    g+=`<text x="20" y="300" font-size="13" fill="var(--mute)">Arcs = reads joining two exons (junction counts). The red arc skips exon 2: a second isoform.</text><text x="20" y="322" font-size="13" fill="var(--mute)">A genome aligner such as STAR must allow huge gaps (N in the CIGAR) inside one read.</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{spawn();reads.forEach(r=>r.y=r.ty);draw();},reset:()=>{reads=[];for(const k in junc)delete junc[k];draw();}});
  let acc=0; draw(); R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>320){acc=0;spawn();} reads.forEach(r=>{ r.y+= (r.ty-r.y)*0.12; }); draw(); });
}

/* ---- pseudo-alignment ---- */
function pseudo(el){
  const svg=stage(el,'0 0 800 340',300); let ph=0;
  const T=[{n:'T1',c:'var(--C)',ex:[1,1,1,1]},{n:'T2',c:'var(--G)',ex:[1,0,1,1]},{n:'T3',c:'var(--T)',ex:[0,0,1,1]}];
  const kmers=[{e:2,set:[0,1,2]},{e:2,set:[0,1,2]},{e:3,set:[0,1,2]},{e:0,set:[0,1]}];
  const PH=['Index: every k-mer (k=31) in every transcript, in a de Bruijn graph','Read k-mers are looked up — no base-by-base alignment','Intersect the transcript sets → equivalence class {T1, T2}','EM shares reads between transcripts using their abundance'];
  const draw=()=>{ let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${PH[ph]}</text>`;
    T.forEach((t,i)=>{ const y=70+i*44; g+=`<text x="20" y="${y+16}" font-size="14" font-weight="700" fill="${t.c}">${t.n}</text>`; t.ex.forEach((on,j)=>{ if(on) g+=`<rect x="${60+j*110}" y="${y}" width="100" height="22" rx="5" fill="${t.c}" opacity="${ph>=1?.35:.8}"/>`; }); });
    if(ph>=1){ const ry=220; g+=`<text x="20" y="${ry-10}" font-size="13" fill="var(--mute)">Read (spans exon 4 → exon 1 junction in the transcript coordinates)</text>`; kmers.forEach((k,i)=>{ const x=60+i*70; g+=`<rect x="${x}" y="${ry}" width="62" height="20" rx="5" fill="var(--panel2)" stroke="var(--line)"/><text x="${x+31}" y="${ry+14}" text-anchor="middle" font-size="12" fill="var(--ink)">k-mer ${i+1}</text>`;
        g+=`<text x="${x+31}" y="${ry+40}" text-anchor="middle" font-size="12" fill="var(--mute)">{${k.set.map(s=>T[s].n).join(',')}}</text>`; }); }
    if(ph>=2){ g+=`<rect x="380" y="208" width="190" height="52" rx="10" fill="var(--bg)" stroke="var(--A)" stroke-width="2"/><text x="475" y="230" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">EC = {T1, T2}</text><text x="475" y="250" text-anchor="middle" font-size="12" fill="var(--mute)">T3 lacks exon 1</text>`; }
    if(ph>=3){ const ab=[0.7,0.3,0]; g+=`<text x="600" y="80" font-size="13" fill="var(--mute)">Estimated abundance</text>`; T.forEach((t,i)=>{ g+=`<rect x="600" y="${92+i*34}" width="${ab[i]*170}" height="20" rx="4" fill="${t.c}"/><text x="${606+ab[i]*170}" y="${107+i*34}" font-size="13" fill="var(--ink)">${t.n} ${Math.round(ab[i]*100)}%</text>`; });
      g+=`<text x="380" y="300" font-size="13" fill="var(--mute)">This read counts 0.7 to T1 and 0.3 to T2. Salmon/kallisto: minutes per sample, no BAM.</text>`; }
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{ph=(ph+1)%4;draw();},reset:()=>{ph=0;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>3200){acc=0;ph=(ph+1)%4;draw();} });
}

/* ---- normalisation ---- */
function normviz(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Gene X induced in sample B <output id="nxo">20×</output></span><input type="range" id="nx" min="1" max="60" value="20"></label>
  <label><span>Sample B sequenced deeper <output id="nlo">1.5×</output></span><input type="range" id="nl" min="0.5" max="3" step="0.1" value="1.5"></label>
  <p class="note">Ten genes. Only gene X truly changes. A good normalisation keeps the other nine at a ratio of 1.</p></div>
  <div><div class="fig" style="min-height:280px"><svg id="nvp"></svg></div><div class="stats" id="nvs"></div></div></div>`);
  const base=[400,800,250,1200,600,900,300,700,500,200]; const XI=0; const raw0=[3000,...base];
  const paint=()=>{ const fx=+R.$('#nx',el).value, lib=+R.$('#nl',el).value; R.$('#nxo',el).textContent=fx+'×'; R.$('#nlo',el).textContent=lib.toFixed(1)+'×';
    const A=raw0.slice(), Bt=raw0.map((v,i)=>i===XI?v*fx:v); const sB=Bt.reduce((a,b)=>a+b,0), sA=A.reduce((a,b)=>a+b,0); const B=Bt.map(v=>v/sB*sA*lib);
    const cpmA=A.map(v=>v/A.reduce((a,b)=>a+b,0)*1e6), cpmB=B.map(v=>v/B.reduce((a,b)=>a+b,0)*1e6);
    const gm=A.map((a,i)=>Math.sqrt(a*B[i])); const med=arr=>{const s=arr.slice().sort((a,b)=>a-b);return s[Math.floor(s.length/2)];}; const sfA=med(A.map((a,i)=>a/gm[i])), sfB=med(B.map((b,i)=>b/gm[i]));
    const rawR=A.map((a,i)=>B[i]/a), cpmR=cpmA.map((a,i)=>cpmB[i]/a), deR=A.map((a,i)=>(B[i]/sfB)/(a/sfA));
    const svg=R.$('#nvp',el), W=svg.parentNode.clientWidth||520, H=280, ml=96; const y0=v=>Math.log2(v);
    const X=v=>ml+(Math.max(-3,Math.min(6,y0(v)))+3)/9*(W-ml-14);
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">B / A ratio for the nine unchanged genes (log scale; 1 = correct)</text><line x1="${X(1)}" y1="22" x2="${X(1)}" y2="${H-24}" stroke="var(--A)" stroke-width="2"/>`;
    [0.25,0.5,1,2,4,8,16,32].forEach(v=>g+=`<text x="${X(v)}" y="${H-6}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`);
    [['Raw counts',rawR,'var(--T)'],['CPM (total-count)',cpmR,'var(--G)'],['DESeq2 median-of-ratios',deR,'var(--C)']].forEach(([n,arr,c],k)=>{ const y=50+k*72; g+=`<text x="${ml-10}" y="${y+5}" text-anchor="end" font-size="13" fill="var(--ink)" font-weight="600">${n.split(' ')[0]}</text><text x="${ml-10}" y="${y+21}" text-anchor="end" font-size="11" fill="var(--mute)">${n.split(' ').slice(1).join(' ')}</text>`;
      arr.forEach((v,i)=>{ if(i===XI) return; g+=`<circle cx="${X(v)+(i%3-1)*3}" cy="${y+(i%3-1)*6}" r="6" fill="${c}" opacity=".75"/>`; }); g+=`<text x="${X(arr[XI])}" y="${y-10}" text-anchor="middle" font-size="11" fill="var(--mute)">X</text><circle cx="${X(arr[XI])}" cy="${y}" r="7" fill="none" stroke="var(--ink)" stroke-width="2"/>`; });
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const off=arr=>Math.abs(Math.log2(arr[1])); R.$('#nvs',el).innerHTML=`<div class="stat"><b>${cpmR[1].toFixed(2)}</b><span>CPM ratio, unchanged gene</span></div><div class="stat"><b>${deR[1].toFixed(2)}</b><span>DESeq2 ratio, unchanged gene</span></div><div class="stat"><b>${(sfB/sfA).toFixed(2)}</b><span>size factor B / A</span></div>`; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#nvp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- stats helpers ---- */
function betacf(a,b,x){ let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap; if(Math.abs(d)<1e-30)d=1e-30; d=1/d; let h=d;
  for(let m=1;m<=200;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<1e-30)d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; d=1/d; h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<1e-30)d=1e-30; c=1+aa/c; if(Math.abs(c)<1e-30)c=1e-30; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<3e-7)break; } return h; }
function lgamma(z){ const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let x=z,y=z,t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for(const k of c) s+=k/++y; return -t+Math.log(2.5066282746310005*s/x); }
function ibeta(x,a,b){ if(x<=0)return 0; if(x>=1)return 1; const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x)); return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b; }
R.tPval=(t,df)=>ibeta(df/(df+t*t),df/2,0.5);
R.bh=(p)=>{ const n=p.length, idx=p.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]); const q=new Array(n); let m=1; for(let k=n-1;k>=0;k--){ m=Math.min(m,idx[k][0]*n/(k+1)); q[idx[k][1]]=m; } return q; };

/* ---- lab: differential expression ---- */
function deLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Replicates per group <output></output></span><input type="range" id="dn" min="2" max="12" value="3"></label>
   <label><span>Biological variability (CV) <output></output></span><input type="range" id="dcv" min="0.05" max="0.8" step="0.05" value="0.3"></label>
   <label><span>Genes truly changing <output></output></span><input type="range" id="dp" min="0" max="30" value="10"></label>
   <label><span>True effect size |log2FC| <output></output></span><input type="range" id="dfc" min="0.3" max="3" step="0.1" value="1"></label>
   <hr style="border:0;border-top:1px solid var(--line);width:100%">
   <label><span>Adjusted p-value cut-off <output></output></span><input type="range" id="da" min="0.01" max="0.2" step="0.01" value="0.05"></label>
   <label><span>Minimum |log2FC| <output></output></span><input type="range" id="dl" min="0" max="2" step="0.1" value="0"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="draw" style="min-height:0;width:18px;height:18px"> Use raw p-values (no multiple-testing correction)</label>
   <button id="dre">New experiment</button></div>
   <div><div class="fig" style="min-height:330px"><svg id="dvp"></svg></div><div class="stats" id="dst"></div><div class="verdict" id="dv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='dp'?'%':''); i.addEventListener('input',f); f();});
  let seed=3; const G=1500;
  const paint=()=>{ const n=+R.$('#dn',el).value, cv=+R.$('#dcv',el).value, pde=+R.$('#dp',el).value/100, fc=+R.$('#dfc',el).value, alpha=+R.$('#da',el).value, lmin=+R.$('#dl',el).value, raw=R.$('#draw',el).checked;
    const rnd=R.rng(seed); const genes=[];
    for(let g=0;g<G;g++){ const mu=Math.exp(2+rnd()*7); const de=rnd()<pde; const lfc=de?(rnd()<0.5?-1:1)*fc*(0.7+rnd()*0.6):0;
      const sample=(m)=>{ const bio=m*Math.exp(R.gauss(rnd)*cv-cv*cv/2); const lam=bio; return Math.max(0,Math.round(lam+R.gauss(rnd)*Math.sqrt(lam))); };
      const a=[],b=[]; for(let i=0;i<n;i++){ a.push(sample(mu)); b.push(sample(mu*Math.pow(2,lfc))); }
      const la=a.map(v=>Math.log2(v+1)), lb=b.map(v=>Math.log2(v+1)); const m1=la.reduce((x,y)=>x+y,0)/n, m2=lb.reduce((x,y)=>x+y,0)/n;
      const v1=la.reduce((s,x)=>s+(x-m1)**2,0)/(n-1), v2=lb.reduce((s,x)=>s+(x-m2)**2,0)/(n-1);
      genes.push({de,lfc,est:m2-m1,s2:(v1+v2)/2,mean:(m1+m2)/2}); }
    const s0=genes.reduce((a,g)=>a+g.s2,0)/G, d0=4, df=2*n-2;
    genes.forEach(g=>{ const s2=(d0*s0+df*g.s2)/(d0+df); const t=g.est/Math.sqrt(s2*(2/n)); g.p=Math.max(1e-300,R.tPval(Math.abs(t),df+d0)); });
    const q=R.bh(genes.map(g=>g.p)); genes.forEach((g,i)=>{ g.q=q[i]; g.sig=(raw?g.p:g.q)<alpha&&Math.abs(g.est)>=lmin; });
    const TP=genes.filter(g=>g.sig&&g.de).length, FP=genes.filter(g=>g.sig&&!g.de).length, FN=genes.filter(g=>!g.sig&&g.de).length, nDE=genes.filter(g=>g.de).length;
    const svg=R.$('#dvp',el), W=svg.parentNode.clientWidth||520, H=330, ml=44, mb=34; const xm=Math.max(3,fc*1.8);
    const X=v=>ml+(Math.max(-xm,Math.min(xm,v))+xm)/(2*xm)*(W-ml-12), Y=p=>H-mb-Math.min(1,(-Math.log10(p))/16)*(H-mb-24);
    let gg=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Volcano plot: each dot is a gene</text>`;
    [-2,-1,0,1,2].map(v=>v*Math.ceil(xm/2)).forEach(v=>gg+=`<text x="${X(v)}" y="${H-12}" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>`);
    gg+=`<text x="${W-12}" y="${H-12}" text-anchor="end" font-size="12" fill="var(--mute)">log2 fold change</text>`;
    [0,4,8,12,16].forEach(v=>gg+=`<text x="${ml-6}" y="${Y(Math.pow(10,-v))+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v}</text>`);
    gg+=`<text x="12" y="${H/2}" transform="rotate(-90 12 ${H/2})" text-anchor="middle" font-size="12" fill="var(--mute)">−log10 p</text>`;
    if(lmin>0) gg+=`<line x1="${X(-lmin)}" x2="${X(-lmin)}" y1="22" y2="${H-mb}" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="${X(lmin)}" x2="${X(lmin)}" y1="22" y2="${H-mb}" stroke="var(--line)" stroke-dasharray="4 3"/>`;
    genes.forEach(g=>{ const c=g.sig&&g.de?'var(--A)':g.sig?'var(--T)':g.de?'var(--G)':'var(--mute)'; gg+=`<circle cx="${X(g.est)}" cy="${Y(g.p)}" r="${g.de||g.sig?3.2:2}" fill="${c}" opacity="${g.de||g.sig?.9:.28}"/>`; });
    gg+=`<g font-size="12"><circle cx="${ml+8}" cy="34" r="4" fill="var(--A)"/><text x="${ml+16}" y="38" fill="var(--ink)">true hit</text><circle cx="${ml+80}" cy="34" r="4" fill="var(--T)"/><text x="${ml+88}" y="38" fill="var(--ink)">false positive</text><circle cx="${ml+188}" cy="34" r="4" fill="var(--G)"/><text x="${ml+196}" y="38" fill="var(--ink)">missed</text></g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=gg;
    const fdr=(TP+FP)?FP/(TP+FP):0, pow=nDE?TP/nDE:0;
    R.$('#dst',el).innerHTML=`<div class="stat"><b>${TP+FP}</b><span>genes called significant</span></div><div class="stat"><b>${(pow*100).toFixed(0)}%</b><span>power (true hits found)</span></div><div class="stat"><b>${(fdr*100).toFixed(0)}%</b><span>observed false discoveries</span></div><div class="stat"><b>${FP}</b><span>false positives</span></div>`;
    let v=''; if(raw&&FP>5) v+=`<b>${FP} false positives:</b> testing ${G} genes at p&lt;${alpha} without correction expects ~${Math.round(G*(1-pde)*alpha)} false hits. Benjamini–Hochberg controls the false discovery rate instead. `;
    if(n<=3&&pow<0.5&&nDE) v+='<b>Under-powered:</b> with 3 replicates and this much biological variation most true changes are missed. More replicates beat more depth. ';
    if(lmin>0) v+='A fold-change cut-off after testing removes small but real effects and does not control error; DESeq2\'s <code>lfcThreshold</code> tests against the threshold properly. ';
    if(!v) v=`At FDR ${alpha}, about ${Math.round(alpha*100)}% of the calls are expected to be false; here it is ${(fdr*100).toFixed(0)}%.`;
    R.$('#dv',el).innerHTML=v; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); R.$('#dre',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#dvp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'rnaseq', title:'Bulk RNA-seq', short:'Bulk RNA-seq', track:'Transcriptomics', color:'var(--C)', level:'Beginner → intermediate', time:'≈ 5 hours', hero:'splice',
 tagline:'Measure gene expression across conditions: from library choice and alignment to a DESeq2 model, a volcano plot and pathways you can defend.',
 overview:`<p>RNA-seq counts transcripts by sequencing cDNA. With a good design it tells you which genes change between conditions, by how much, and with what confidence — and, with enough depth, which isoforms and splice junctions are used.</p>
 <p>Bulk RNA-seq averages over every cell in the sample. That is its strength (sensitive, cheap, well-understood statistics) and its limit (a change in cell-type composition looks like a change in expression). The single-cell module picks up where this one ends.</p>
 <div class="key"><b>The most important decision is made before sequencing:</b> enough biological replicates (≥ 3, ideally 4–6 per group), randomised batches, and a clear question that maps to a design formula.</div>`,
 objectives:['Design an RNA-seq experiment: replicates, depth, strandedness, batches','Choose between poly-A and rRNA depletion, full-length and 3′ tag','Explain spliced alignment (STAR) vs pseudo-alignment (Salmon, kallisto)','Explain why CPM fails under composition change and how median-of-ratios fixes it','Fit and interpret a DESeq2 model with a design formula, contrasts and LFC shrinkage','Run and interpret over-representation and GSEA enrichment'],
 concepts:[
  {title:'Experimental design',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Decision</th><th>Typical choice</th><th>Why it matters</th></tr></thead><tbody>
  <tr><td>Biological replicates</td><td>≥ 3, better 4–6 per group</td><td>Variance between individuals is what statistical tests need; technical replicates add little.</td></tr>
  <tr><td>Depth</td><td>20–30 M reads for gene-level DE; 50–100 M for isoforms</td><td>Beyond ~20 M, more replicates gain more power than more reads.</td></tr>
  <tr><td>Read layout</td><td>2×100–150 bp paired-end (or 1×75 for counting only)</td><td>Pairs help with isoforms and fusion detection.</td></tr>
  <tr><td>Strandedness</td><td>Stranded (dUTP) libraries</td><td>Resolves overlapping antisense genes; set it correctly in the counter.</td></tr>
  <tr><td>Batches</td><td>Balanced across conditions</td><td>If all controls were extracted on Monday, "condition" and "Monday" cannot be separated.</td></tr>
  <tr><td>Spike-ins</td><td>ERCC when total RNA per cell may change</td><td>Global shifts are invisible to standard normalisation.</td></tr></tbody></table></div>`},
  {title:'Library types',html:`<ul><li><b>Poly-A selection</b> captures mature mRNA. Needs good RNA (RIN ≥ 7). Cleanest for protein-coding genes.</li>
  <li><b>rRNA depletion</b> (Ribo-Zero, RNase H) keeps non-polyadenylated RNA — histone mRNAs, many lncRNAs, intronic pre-mRNA — and works on degraded RNA (FFPE).</li>
  <li><b>3′ tag-seq</b> (QuantSeq, BRB-seq) sequences only transcript ends: cheap and robust for counting many samples, no isoform information.</li>
  <li><b>Small RNA</b> and <b>long-read</b> (Iso-Seq/Kinnex, ONT direct RNA) libraries answer different questions — see the small-RNA module.</li></ul>`},
  {title:'Spliced alignment',anim:'splice',caption:'Reads from mature mRNA jump from one exon to the next. Junction counts reveal which isoforms are present.',html:`<p><b>STAR</b> aligns to the genome using maximal mappable prefixes and stitches pieces across introns, discovering junctions de novo; providing the GTF annotation (<code>--sjdbGTFfile</code>) improves accuracy at known junctions. HISAT2 is a lighter alternative. Genome alignment gives you BAM files for visual inspection in IGV, novel junctions, variant calling and QC (RSeQC, Qualimap, gene-body coverage).</p>
  <p>After alignment, <b>featureCounts</b> or HTSeq count reads per gene from the GTF. Reads overlapping two genes, or mapping to several places, are dropped by default — one reason gene-level counts from aligners and from pseudo-aligners differ slightly.</p>`},
  {title:'Pseudo-alignment and quantification',anim:'pseudo',caption:'Salmon and kallisto ask only which transcripts a read is compatible with, then use expectation–maximisation to share ambiguous reads.',html:`<p><b>Salmon</b> (selective alignment) and <b>kallisto</b> (pseudo-alignment) skip base-level alignment and model which transcripts could have produced each read, correcting for fragment-length, GC and sequence bias. They are fast and handle multi-mapping reads probabilistically rather than discarding them.</p>
  <p>Their output is transcript-level estimated counts and TPM. <b>tximport</b> sums them to genes while keeping track of changing transcript length, ready for DESeq2 or edgeR. Build the Salmon index with the genome as <i>decoys</i> to avoid false assignment of intronic and intergenic reads.</p>
  <div class="key">TPM is for comparing genes <i>within</i> a sample. For differential expression between samples, give DESeq2/edgeR the counts, never TPM or FPKM.</div>`},
  {title:'Normalisation',anim:'normviz',caption:'Make gene X explode in sample B. Total-count normalisation (CPM) drags every other gene down; DESeq2\'s median-of-ratios does not.',html:`<p>Raw counts depend on sequencing depth and on <b>RNA composition</b>: if a few genes take a large share of reads in one sample, everything else looks lower. Library-size methods (CPM) correct depth only.</p>
  <p><b>DESeq2 median-of-ratios</b>: for each gene compute the geometric mean across samples (a pseudo-reference); for each sample, the size factor is the median of its ratios to that reference. Because most genes do not change, the median is robust to a few big movers. edgeR's <b>TMM</b> uses a trimmed mean of log ratios for the same reason.</p>
  <p>For visualisation and clustering (PCA, heatmaps) use the variance-stabilising transformation (<code>vst</code>) or <code>rlog</code>, which tame the extra variance of low counts on the log scale.</p>`},
  {title:'Differential expression with DESeq2',html:`<p>DESeq2 models the count of gene g in sample j as <b>negative binomial</b> with mean = size factor × expression, and a gene-specific <b>dispersion</b> describing biological variability beyond Poisson noise. With few replicates each gene's dispersion is noisy, so DESeq2 <b>shrinks</b> it toward a trend fitted across all genes with similar mean — borrowing strength, the same idea as limma's moderated variance used in the lab below.</p>
  <ul><li><b>Design formula.</b> <code>~ batch + condition</code> estimates the condition effect while accounting for batch. The last term is the default for results; use <code>contrast=</code> to choose comparisons. Interactions (<code>~ genotype + treatment + genotype:treatment</code>) ask whether the treatment effect differs between genotypes.</li>
  <li><b>Tests.</b> Wald test for a single coefficient; likelihood-ratio test (LRT) to compare a full and a reduced model, e.g. any change across a time course.</li>
  <li><b>Multiple testing.</b> 20,000 tests at p &lt; 0.05 would give ~1,000 false hits. DESeq2 reports Benjamini–Hochberg adjusted p-values (<code>padj</code>), controlling the false-discovery rate, after independent filtering of low-count genes.</li>
  <li><b>Fold-change shrinkage</b> (<code>lfcShrink</code>, apeglm) gives stable effect sizes for ranking and plotting; low-count genes no longer show huge, noisy fold changes.</li></ul>`},
  {title:'From gene lists to biology',html:`<p><b>Over-representation analysis (ORA)</b> asks whether a pathway is over-represented in your significant genes compared with a background (the genes you could detect — not the whole genome). <b>GSEA</b> uses the whole ranked list (e.g. by shrunken log2FC or the Wald statistic) and asks whether a gene set's members sit toward the top or bottom; no arbitrary cut-off is needed.</p>
  <p>Gene sets come from GO, KEGG, Reactome and MSigDB hallmarks. Tools: clusterProfiler, fgsea, g:Profiler, Enrichr. Report the database version: annotations change every release. Gene-set results are hypotheses about mechanisms, not proof.</p>`}
 ],
 workflow:{title:'Bulk RNA-seq end to end',steps:[
  {phase:'wet',name:'RNA extraction & QC',tools:'TapeStation, Qubit',in:'Tissue / cells',out:'Total RNA (RIN)',what:'Extract RNA quickly and keep RNases away; DNase-treat. Check integrity.',qc:'RIN ≥ 7 for poly-A libraries; use rRNA depletion for degraded samples.'},
  {phase:'wet',name:'Stranded library prep',tools:'Illumina Stranded mRNA, NEBNext',in:'Total RNA (RIN)',out:'cDNA library',what:'Select poly-A or deplete rRNA, fragment, reverse-transcribe with dUTP second strand to keep strand information, add adapters and indexes.'},
  {phase:'raw',name:'Sequence & demultiplex',tools:'NovaSeq, bcl-convert',in:'cDNA library',out:'FASTQ',what:'Typically 20–40 M read pairs per sample.'},
  {phase:'qc',name:'Read QC & trimming',tools:'FastQC, fastp',in:'FASTQ',out:'Trimmed FASTQ',what:'Check quality and adapters. High duplication is normal in RNA-seq (highly expressed genes).'},
  {phase:'pre',name:'Quantify transcripts',tools:'Salmon / STAR',in:'Trimmed FASTQ',out:'quant.sf / BAM',what:'Either selective-align with Salmon against a decoy-aware transcriptome index, or align with STAR to the genome and count with featureCounts.',cmd:'salmon quant -i salmon_idx -l A \\\n  -1 S1_R1.fq.gz -2 S1_R2.fq.gz \\\n  --validateMappings --gcBias --seqBias \\\n  -p 8 -o quant/S1',qc:'Mapping rate 70–95%; library type detected as expected (e.g. ISR).'},
  {phase:'qc',name:'Alignment QC',tools:'RSeQC, Qualimap, MultiQC',in:'quant.sf / BAM',out:'QC report',what:'Gene-body coverage (3′ bias = degradation), rRNA fraction, strandedness, exonic vs intronic rate, sex markers (XIST, RPS4Y1).',qc:'Even gene-body coverage; exonic rate > 60% for poly-A.'},
  {phase:'core',name:'Import gene counts',tools:'tximport, featureCounts',in:'QC report',out:'Count matrix',what:'Summarise transcript estimates to genes, keeping average transcript length as an offset.',lang:'r',cmd:'txi <- tximport(files, type = "salmon", tx2gene = tx2gene)\ndds <- DESeqDataSetFromTximport(txi, colData = coldata,\n                                design = ~ batch + condition)'},
  {phase:'qc',name:'Sample-level QC',tools:'DESeq2 vst, PCA',in:'Count matrix',out:'PCA, heatmap',what:'Do replicates cluster together? Is PC1 your condition or a batch? Spot outliers and swapped samples before testing.',lang:'r',cmd:'vsd <- vst(dds, blind = TRUE)\nplotPCA(vsd, intgroup = c("condition", "batch"))'},
  {phase:'core',name:'Fit model & test',tools:'DESeq2 / edgeR / limma-voom',in:'Count matrix',out:'Results table',what:'Estimate size factors and dispersions, fit the negative-binomial GLM, test the contrast, adjust p-values.',lang:'r',cmd:'dds <- DESeq(dds)\nres <- results(dds, contrast = c("condition", "treated", "control"),\n               alpha = 0.05)\nsummary(res)'},
  {phase:'down',name:'Shrink fold changes',tools:'apeglm, ashr',in:'Results table',out:'Shrunken LFCs',what:'Stabilise effect sizes for ranking and plotting.',lang:'r',cmd:'res_s <- lfcShrink(dds, coef = "condition_treated_vs_control",\n                   type = "apeglm")'},
  {phase:'down',name:'Enrichment',tools:'clusterProfiler, fgsea',in:'Shrunken LFCs',out:'Pathways',what:'GSEA on the ranked list, or ORA of significant genes against the expressed background.'},
  {phase:'out',name:'Figures & report',tools:'ggplot2, EnhancedVolcano, pheatmap',in:'Pathways',out:'Report',what:'Volcano and MA plots, heatmaps of top genes, pathway plots, and a methods section with every version number.'}]},
 codeIntro:'An end-to-end path with Salmon and DESeq2 in R. For production runs, <code>nextflow run nf-core/rnaseq</code> does everything up to the count matrix with full QC.',
 code:[
  {title:'Build a decoy-aware Salmon index',lang:'bash',code:'grep "^>" GRCh38.primary.fa | cut -d " " -f1 | sed "s/>//" > decoys.txt\ncat gencode.v46.transcripts.fa GRCh38.primary.fa | gzip > gentrome.fa.gz\nsalmon index -t gentrome.fa.gz -d decoys.txt -k 31 -p 16 -i salmon_idx --gencode'},
  {title:'Or align with STAR and count',lang:'bash',code:'STAR --runMode genomeGenerate --genomeDir star_idx \\\n  --genomeFastaFiles GRCh38.fa --sjdbGTFfile gencode.v46.gtf \\\n  --sjdbOverhang 149 --runThreadN 16\n\nSTAR --genomeDir star_idx --readFilesIn S1_R1.fq.gz S1_R2.fq.gz \\\n  --readFilesCommand zcat --outSAMtype BAM SortedByCoordinate \\\n  --quantMode GeneCounts --runThreadN 16 --outFileNamePrefix star/S1_\n\nfeatureCounts -p --countReadPairs -s 2 -T 8 \\\n  -a gencode.v46.gtf -o counts.txt star/*_Aligned.sortedByCoord.out.bam',note:'<code>-s 2</code> = reverse-stranded (dUTP). Check with RSeQC <code>infer_experiment.py</code> or the STAR ReadsPerGene columns — a wrong setting silently loses most of your reads.'},
  {title:'DESeq2 analysis in R',lang:'r',code:'library(tximport); library(DESeq2); library(apeglm)\n\ncoldata <- read.csv("samples.csv")          # sample, condition, batch\ncoldata$condition <- relevel(factor(coldata$condition), ref = "control")\nfiles <- file.path("quant", coldata$sample, "quant.sf")\nnames(files) <- coldata$sample\ntxi <- tximport(files, type = "salmon", tx2gene = tx2gene)\n\ndds <- DESeqDataSetFromTximport(txi, coldata, ~ batch + condition)\ndds <- dds[rowSums(counts(dds) >= 10) >= 3, ]   # pre-filter\ndds <- DESeq(dds)\n\nres  <- results(dds, name = "condition_treated_vs_control", alpha = 0.05)\nresS <- lfcShrink(dds, coef = "condition_treated_vs_control", type = "apeglm")\nsummary(res)\nwrite.csv(as.data.frame(resS[order(res$padj), ]), "de_results.csv")',out:'out of 18842 with nonzero total read count\nadjusted p-value < 0.05\nLFC > 0 (up)       : 1204, 6.4%\nLFC < 0 (down)     : 1131, 6%\noutliers [1]       : 3, 0.016%\nlow counts [2]     : 2190, 12%'},
  {title:'PCA, volcano and GSEA',lang:'r',code:'library(ggplot2); library(clusterProfiler); library(org.Hs.eg.db)\n\nvsd <- vst(dds)\nplotPCA(vsd, intgroup = "condition") + theme_minimal()\n\ndf <- as.data.frame(resS); df$sig <- !is.na(res$padj) & res$padj < 0.05\nggplot(df, aes(log2FoldChange, -log10(pvalue), colour = sig)) +\n  geom_point(size = 0.8) + scale_colour_manual(values = c("grey70", "firebrick"))\n\nranks <- sort(setNames(res$stat, rownames(res)), decreasing = TRUE)\nranks <- ranks[!is.na(ranks)]\ngsea <- gseGO(ranks, OrgDb = org.Hs.eg.db, keyType = "ENSEMBL", ont = "BP")\ndotplot(gsea, showCategory = 15)'},
  {title:'Run the whole thing with nf-core',lang:'bash',code:'nextflow run nf-core/rnaseq -r 3.14.0 -profile docker \\\n  --input samplesheet.csv --outdir results \\\n  --genome GRCh38 --aligner star_salmon'}],
 sim:'deLab', simTitle:'Lab: how many replicates do you need?', simIntro:'1,500 simulated genes measured in two groups. Some truly change. Adjust the replicates, the biological variability and the effect size, then see how many real changes you find and how many false ones creep in. The test here is a moderated t-test on log counts (limma-style), which behaves much like DESeq2.',
 sims:{deLab}, anims:{splice,pseudo,normviz},
 pitfalls:[
  {t:'Confounded batch',d:'If batch and condition are perfectly aligned, no model can separate them. Fix it at the design stage — it cannot be fixed later.'},
  {t:'Wrong strandedness',d:'Counting a reverse-stranded library as forward loses most reads. Infer it from the data before counting.'},
  {t:'Using TPM/FPKM for DE',d:'Cross-sample tests need raw counts with a proper count model. Use TPM for within-sample description only.'},
  {t:'Filtering on fold change after testing',d:'It does not control the error rate. Use <code>lfcThreshold</code> in <code>results()</code> to test against a minimum effect.'},
  {t:'Wrong enrichment background',d:'ORA against the whole genome inflates significance; use the genes that passed expression filtering.'},
  {t:'Composition change mistaken for regulation',d:'If the treated tissue has more immune cells, immune genes go "up". Check marker genes or deconvolve (CIBERSORTx, MuSiC).'}],
 practice:{intro:'Bulk RNA-seq is mature enough that the pipeline is rarely the problem. The failures are in design, in normalisation assumptions, and in the step from a gene list to a claim.',dos:['<b>Use at least three biological replicates per group, and prefer more replicates over more depth</b> — power for differential expression comes from replicates.','<b>Target ~20–30 M read pairs per sample</b> for standard DE; more only if you need low-abundance transcripts or isoforms.','<b>Quantify with a transcript-aware method</b> (salmon, kallisto) and import with tximport, or align with STAR and count with featureCounts — but keep one choice for the whole project.','<b>Pin the annotation version</b> (GENCODE/Ensembl release) and record it; gene models change between releases and so do counts.','<b>Filter low-count genes before testing</b> (e.g. <code>filterByExpr</code>) — it increases power by reducing the testing burden without bias.','<b>Inspect the PCA coloured by every metadata column</b> before testing, and put real structure into the design matrix.','<b>Use shrunken log fold changes</b> for ranking and plotting (<code>lfcShrink</code>, apeglm) rather than raw ratios.','<b>Report both FDR and an effect-size threshold</b>, and state them in the methods.','<b>Check library composition</b> with an MA plot — a global shift means the normalisation assumption is being violated.','<b>Deposit raw FASTQ plus the count matrix and sample metadata</b>; a count matrix without metadata is not reusable.'],donts:['<b>Don\'t use FPKM/RPKM/TPM for differential expression.</b> They are within-sample normalisations; DE needs between-sample normalisation (median-of-ratios, TMM).','<b>Don\'t run DE on two samples</b> and report p-values. Without replication, dispersion cannot be estimated.','<b>Don\'t batch-correct the matrix and then test it</b> — include batch as a covariate instead, or the standard errors are wrong.','<b>Don\'t use a fold-change cutoff alone</b> without a significance test; low-expressed genes give large, meaningless ratios.','<b>Don\'t interpret a significant gene list as \'the pathway is activated\'</b> — see the enrichment module for what that inference requires.','<b>Don\'t ignore 3\' bias in degraded or FFPE RNA</b>; check the transcript-integrity metrics and consider a 3\'-targeted protocol instead.','<b>Don\'t mix single-end and paired-end, or different read lengths, within a comparison.</b>','<b>Don\'t assume globin or rRNA depletion worked</b> — check the fraction of reads assigned to them per sample.','<b>Don\'t compare TPM values between experiments</b> processed with different annotations or pipelines.'],recovery:[{s:'A sample has a much lower fraction of reads assigned to genes',c:'rRNA or globin carry-over, DNA contamination, or degradation.',f:'Check rRNA percentage, intronic fraction and 5\'–3\' coverage bias. DNA contamination shows as elevated intergenic signal — DNase-treat the RNA.'},{s:'PCA separates samples by RIN or by processing date, not by condition',c:'Degradation or batch dominating the signal.',f:'Include RIN/batch as a covariate; if the nuisance variable is confounded with condition, the experiment cannot answer the question.'},{s:'MA plot is tilted — most genes appear down-regulated',c:'Composition bias: a few genes take most of the library in one group.',f:'TMM or median-of-ratios normalisation handles moderate cases. For a true global shift (e.g. MYC amplification, global transcriptional amplification), use spike-ins or absolute quantification.'},{s:'Thousands of DE genes with tiny fold changes',c:'Large n with a small real effect, or pseudoreplication.',f:'Report effect sizes, apply a fold-change threshold with <code>lfcThreshold</code> (which tests against it properly), and confirm the experimental unit was correct.'},{s:'Zero DE genes despite an expected biological effect',c:'Underpowered, high within-group variance, or the wrong comparison.',f:'Check dispersion estimates and PCA; consider whether the effect is in a cell subpopulation that bulk averages away.'},{s:'Different pipelines give different DE gene lists',c:'Annotation version, quantification method and filtering all shift marginal genes.',f:'Compare the ranked lists rather than the thresholded sets; the top of the ranking should agree. If it does not, something is wrong beyond method choice.'}],rules:'<b>Replicates buy power; depth buys dynamic range.</b> For almost every differential-expression question, the replicate is the better purchase.'},
 quiz:[
  {q:'You have budget for 120 M reads. Which design gives more power for gene-level DE?',o:['2 vs 2 at 30 M each','4 vs 4 at 15 M each','1 vs 1 at 60 M each','It makes no difference'],a:1,why:'Beyond ~10–20 M reads, power is limited by biological replicates, not depth.'},
  {q:'Why does DESeq2 use median-of-ratios rather than total counts to normalise?',o:['It is faster','It is robust when a few genes take a large share of reads','It removes batch effects','It converts counts to TPM'],a:1,why:'Composition changes bias total-count scaling; the median ratio over many unchanged genes is robust.'},
  {q:'What does Salmon\'s equivalence class represent?',o:['A group of samples','The set of transcripts compatible with a read\'s k-mers','A gene family','A batch'],a:1,why:'Reads sharing the same compatible transcript set are grouped and resolved by EM.'},
  {q:'Your PCA shows PC1 separating samples by extraction date, not treatment. First step?',o:['Remove PC1 and continue','Include batch in the design (~ batch + condition) if batches are balanced across conditions','Switch to edgeR','Increase sequencing depth'],a:1,why:'Model the batch. If it is perfectly confounded with treatment, the experiment needs redesign.'},
  {q:'Testing 20,000 genes at raw p < 0.05 with no true changes would give about how many hits?',o:['0','50','1,000','20,000'],a:2,why:'5% of 20,000 = 1,000 false positives; this is why padj (BH FDR) is reported.'},
  {q:'What is GSEA\'s main advantage over over-representation analysis?',o:['It needs no gene sets','It uses the full ranked list without an arbitrary significance cut-off','It is a type of normalisation','It corrects batch effects'],a:1,why:'GSEA detects coordinated modest shifts in many genes of a set.'}],
 resources:[
  {t:'DESeq2 vignette',u:'https://bioconductor.org/packages/release/bioc/vignettes/DESeq2/inst/doc/DESeq2.html',d:'the definitive guide'},
  {t:'HBC DGE workshop (Salmon + DESeq2)',u:'https://hbctraining.github.io/DGE_workshop_salmon_online/schedule/links-to-lessons.html',d:'step-by-step lessons'},
  {t:'QuaDBio bulk RNA-seq tutorial',u:'https://github.com/quadbio/RNAseq_tutorial',d:'SRA download → STAR/kallisto → comparison in R'},
  {t:'RNA-seq is easy as 1-2-3 (limma/edgeR)',u:'https://f1000research.com/articles/5-1408/v3',d:'alternative count workflow'},
  {t:'nf-core/rnaseq',u:'https://nf-co.re/rnaseq',d:'production pipeline with extensive QC'},
  {t:'Sydney Informatics Hub RNA-seq workshop',u:'https://sydney-informatics-hub.github.io/rnaseq-workshop-2023/',d:'nf-core → DESeq2 → enrichment'},
  {t:'Design matrices guide',u:'https://bioconductor.org/packages/release/workflows/vignettes/RNAseq123/inst/doc/designmatrices.html',d:'encode any experiment correctly'}]
});
})();
