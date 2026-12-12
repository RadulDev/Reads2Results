/* Module: WGS & variant calling */
(function(){
const R=window.R2R;
const COL={A:'var(--A)',C:'var(--C)',G:'var(--G)',T:'var(--T)'};
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- seed-and-extend alignment ---- */
function align(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320);
  const ref='CTAGGATCCAGTTACGGATCAAGCTTGCATGCGTAACGGTTCAGATCGATGCATCCGTAA';
  const start=24, read=ref.slice(start,start+22).split(''); read[9]=read[9]==='A'?'G':'A'; const rd=read.join('');
  const K=7; const seeds=[0,7,14].map(o=>({o,k:rd.slice(o,o+K)})).map(s=>({...s,hit:ref.indexOf(s.k)}));
  let ph=0, t=0;
  const PH=['1. Index the reference once (BWT / FM-index)','2. Look up exact seeds from the read','3. Seeds vote for a position on the reference','4. Extend with dynamic programming, allow the mismatch','5. Report position, CIGAR and mapping quality'];
  const draw=()=>{ const bw=12.6,x0=22; let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${PH[ph]}</text>`;
    g+=`<text x="${x0}" y="70" font-size="13" fill="var(--mute)">Reference (chr17, 60 bp shown of 3.1 Gb)</text>`;
    for(let i=0;i<ref.length;i++){ const inHit=ph>=2&&i>=start&&i<start+22; g+=`<rect x="${x0+i*bw}" y="78" width="${bw-1.5}" height="22" rx="3" fill="${inHit?'color-mix(in srgb,var(--A) 22%,var(--panel2))':'var(--panel2)'}"/><text x="${x0+i*bw+5.5}" y="94" text-anchor="middle" font-size="11" font-family="JetBrains Mono, ui-monospace, monospace" fill="var(--ink)">${ref[i]}</text>`; }
    const rx = ph>=3 ? x0+start*bw : 200; const ry = ph>=3 ? 112 : 200;
    g+=`<text x="${ph>=3?rx:200}" y="${ry-8}" font-size="13" fill="var(--mute)">Read (22 bp, one sequencing error)</text>`;
    for(let i=0;i<rd.length;i++){ const mm=i===9; const inSeed=ph>=1&&ph<3&&seeds.some(s=>i>=s.o&&i<s.o+K&&s.hit>=0); g+=`<rect x="${rx+i*bw}" y="${ry}" width="${bw-1.5}" height="22" rx="3" fill="${mm&&ph>=3?'var(--T)':inSeed?'var(--C)':'var(--panel2)'}" opacity="${inSeed||(mm&&ph>=3)?.9:1}"/><text x="${rx+i*bw+5.5}" y="${ry+16}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, ui-monospace, monospace" fill="${(mm&&ph>=3)||inSeed?'#fff':'var(--ink)'}">${rd[i]}</text>`; }
    if(ph===0){ g+=`<rect x="200" y="250" width="400" height="70" rx="12" fill="var(--bg)" stroke="var(--line)"/><text x="400" y="280" text-anchor="middle" font-size="14" fill="var(--ink)">bwa-mem2 index GRCh38.fa</text><text x="400" y="302" text-anchor="middle" font-size="13" fill="var(--mute)">suffix-array / FM-index: find any k-mer in O(k) time</text>`; }
    if(ph===1||ph===2){ seeds.forEach((s,j)=>{ const sx=200+s.o*bw+K*bw/2; const ok=s.hit>=0; g+=`<text x="${sx}" y="${250+j*0}" text-anchor="middle" font-size="12" font-family="JetBrains Mono, ui-monospace, monospace" fill="${ok?'var(--C)':'var(--T)'}">${s.k}</text><text x="${sx}" y="268" text-anchor="middle" font-size="12" fill="var(--mute)">${ok?'hit @'+s.hit:'no exact hit'}</text>`;
        if(ph===2&&ok){ g+=`<path d="M${sx},240 C${sx},170 ${x0+(s.hit+K/2)*bw},150 ${x0+(s.hit+K/2)*bw},104" fill="none" stroke="var(--C)" stroke-width="2" stroke-dasharray="5 4"/>`; } });
      if(ph===2) g+=`<text x="400" y="320" text-anchor="middle" font-size="14" fill="var(--ink)">Two seeds agree on position ${start}; the seed with the error finds nothing.</text>`; }
    if(ph>=3){ g+=`<text x="${rx+9*bw+5}" y="${ry+42}" text-anchor="middle" font-size="12" fill="var(--T)">mismatch (Q12)</text>`; }
    if(ph===4){ g+=`<rect x="120" y="215" width="560" height="110" rx="12" fill="var(--bg)" stroke="var(--line)"/>
      <text x="140" y="244" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" fill="var(--ink)">read_001  99  chr17  ${start+1}  60  22M  =  ${start+201}  ...</text>
      <text x="140" y="272" font-size="13" fill="var(--mute)">FLAG 99 = paired, proper pair, mate reverse, first in pair</text>
      <text x="140" y="294" font-size="13" fill="var(--mute)">MAPQ 60 = 1 in 10⁶ chance the position is wrong (unique)</text>
      <text x="140" y="316" font-size="13" fill="var(--mute)">CIGAR 22M = 22 aligned bases (match or mismatch); NM:i:1</text>`; }
    svg.innerHTML=g; };
  let acc=0; const st=R.controls(el,{step:()=>{ph=(ph+1)%5;draw();},reset:()=>{ph=0;draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>3000){acc=0;ph=(ph+1)%5;draw();} });
}

/* ---- coverage: Poisson ---- */
function coverage(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Mean coverage <output id="cvo">30×</output></span><input type="range" id="cv" min="2" max="80" value="30"></label>
  <label><span>Read length <output id="rlo">150 bp</output></span><input type="range" id="rl" min="50" max="300" step="50" value="150"></label>
  <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="cz">0</b><span>positions at 0×</span></div><div class="stat"><b id="c10">0</b><span>positions ≥10×</span></div><div class="stat"><b id="c20">0</b><span>positions ≥20×</span></div><div class="stat"><b id="cr">0</b><span>reads needed for 3.1 Gb</span></div></div>
  <p class="note">Lander–Waterman: if reads land at random, depth at a position is Poisson with mean C = N·L / G. Real data is wider than Poisson (GC bias, mappability), so aim higher than the maths says.</p></div>
  <div><div class="fig" style="min-height:300px"><svg id="cvp"></svg></div></div></div>`);
  const paint=()=>{ const C=+R.$('#cv',el).value, L=+R.$('#rl',el).value; R.$('#cvo',el).textContent=C+'×'; R.$('#rlo',el).textContent=L+' bp';
    const pois=k=>{let p=Math.exp(-C);for(let i=1;i<=k;i++)p*=C/i;return p;}; let cum=0; const pk=[]; for(let k=0;k<=Math.max(30,C*2);k++){pk.push(pois(k));}
    const ge=t=>1-pk.slice(0,t).reduce((a,b)=>a+b,0);
    R.$('#cz',el).textContent=(pk[0]*100).toExponential(1)+'%'; R.$('#c10',el).textContent=(ge(10)*100).toFixed(C>14?2:1)+'%'; R.$('#c20',el).textContent=(ge(20)*100).toFixed(1)+'%';
    R.$('#cr',el).textContent=(C*3.1e9/L/1e6).toFixed(0)+' M';
    const svg=R.$('#cvp',el), W=svg.parentNode.clientWidth||500, H=300, ml=40, mb=34; const mx=Math.max(...pk), n=pk.length; const bw=(W-ml-10)/n;
    let g=`<text x="${ml}" y="14" font-size="12.5" fill="var(--mute)">Fraction of the genome at each depth</text>`;
    pk.forEach((p,k)=>{ const h=p/mx*(H-mb-26); g+=`<rect x="${ml+k*bw}" y="${H-mb-h}" width="${Math.max(1,bw-1)}" height="${h}" fill="${k<10?'var(--T)':k<20?'var(--G)':'var(--A)'}" opacity=".85"/>`; });
    for(let k=0;k<n;k+=n>60?20:10) g+=`<text x="${ml+k*bw+bw/2}" y="${H-mb+16}" text-anchor="middle" font-size="12" fill="var(--mute)">${k}×</text>`;
    g+=`<text x="${W-10}" y="${H-4}" text-anchor="end" font-size="12" fill="var(--mute)">depth →  red &lt;10×, amber 10–19×, green ≥20×</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g; };
  R.$$('input',el).forEach(i=>i.oninput=paint); const ro=new ResizeObserver(paint); ro.observe(R.$('#cvp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- duplicates ---- */
function dupes(el){
  const svg=stage(el,'0 0 800 300',260); const rnd=R.rng(9); let marked=false;
  const reads=[]; for(let i=0;i<14;i++){ const s=Math.floor(rnd()*500)+60; reads.push({s,e:s+150,fam:i}); }
  [2,2,2,5,5,9].forEach(f=>reads.push({...reads[f],dup:true}));
  reads.sort((a,b)=>a.s-b.s||(a.dup?1:-1));
  const draw=()=>{ let g=`<text x="20" y="28" font-size="17" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${marked?'After MarkDuplicates: copies flagged 0x400, best-quality one kept':'Reads with identical start and end are probably PCR copies'}</text><rect x="40" y="48" width="720" height="8" rx="4" fill="var(--panel2)"/>`;
    const lanes=[]; reads.forEach(r=>{ let l=0; while(lanes[l]!==undefined&&lanes[l]>r.s-6) l++; lanes[l]=r.e; const y=70+l*20;
      const d=r.dup&&marked; g+=`<rect x="${40+r.s}" y="${y}" width="150" height="13" rx="6" fill="${d?'var(--line)':r.dup?'var(--G)':'var(--C)'}" opacity="${d?.8:.85}"/>${d?`<text x="${40+r.s+75}" y="${y+11}" text-anchor="middle" font-size="10" fill="var(--mute)">duplicate</text>`:''}`; });
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{marked=!marked;draw();},reset:()=>{marked=false;draw();}}); let acc=0; draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>2600){acc=0;marked=!marked;draw();} });
}

/* ---- structural variant signatures ---- */
function svtypes(el){
  const svg=stage(el,'0 0 800 330',280); const types={
    Deletion:{d:'Reads pairs span the gap with an insert much larger than expected; split reads jump across the breakpoint; depth drops in the deleted region.'},
    Duplication:{d:'Pairs point outward (reverse-forward) at the junction; depth rises across the duplicated segment.'},
    Inversion:{d:'Both reads of a pair map in the same orientation (++ or −−) across each breakpoint; depth is unchanged.'},
    Translocation:{d:'Mates map to different chromosomes; split reads join sequences from both. Depth is unchanged for a balanced event.'}};
  let cur='Deletion';
  const bar=R.h(`<div class="filters">${Object.keys(types).map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${k}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const arrow=(x,y,w,dir,c)=>`<path d="M${x},${y} h${w} ${dir>0?`l-7,-5 m7,5 l-7,5`:''}" stroke="${c}" stroke-width="3" fill="none"/>${dir<0?`<path d="M${x},${y} l7,-5 m-7,5 l7,5" stroke="${c}" stroke-width="3" fill="none"/>`:''}`;
  const draw=()=>{ let g=`<text x="20" y="28" font-size="17" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">${cur}: what the reads look like against the reference</text>`;
    g+=`<rect x="40" y="70" width="720" height="10" rx="5" fill="var(--panel2)"/>`;
    if(cur==='Deletion'){ g+=`<rect x="330" y="66" width="160" height="18" rx="4" fill="var(--T)" opacity=".25"/><text x="410" y="60" text-anchor="middle" font-size="13" fill="var(--T)">deleted in sample</text>`;
      for(let i=0;i<4;i++){ const y=110+i*22; g+=arrow(220+i*25,y,60,1,'var(--C)')+arrow(500+i*20,y,60,-1,'var(--C)')+`<path d="M${280+i*25},${y} L${500+i*20},${y}" stroke="var(--C)" stroke-dasharray="3 4"/>`; }
      g+=`<text x="410" y="210" text-anchor="middle" font-size="13" fill="var(--mute)">insert ≈ 600 bp instead of 350 → discordant pairs</text>`;
      let p='M40,300'; for(let x=40;x<=760;x+=10){ const d=x>330&&x<490?280:250+Math.sin(x/9)*6; p+=` L${x},${d}`; } g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2"/><text x="40" y="240" font-size="12.5" fill="var(--mute)">read depth</text>`; }
    if(cur==='Duplication'){ g+=`<rect x="330" y="66" width="160" height="18" rx="4" fill="var(--A)" opacity=".25"/><text x="410" y="60" text-anchor="middle" font-size="13" fill="var(--A)">copied twice in sample</text>`;
      for(let i=0;i<3;i++){ const y=110+i*22; g+=arrow(340+i*12,y,55,-1,'var(--G)')+arrow(420+i*12,y,55,1,'var(--G)'); }
      g+=`<text x="410" y="200" text-anchor="middle" font-size="13" fill="var(--mute)">outward-facing pairs at the tandem junction</text>`;
      let p='M40,300'; for(let x=40;x<=760;x+=10){ const d=x>330&&x<490?225:252+Math.sin(x/9)*6; p+=` L${x},${d}`; } g+=`<path d="${p}" fill="none" stroke="var(--A)" stroke-width="2"/><text x="40" y="240" font-size="12.5" fill="var(--mute)">read depth</text>`; }
    if(cur==='Inversion'){ g+=`<rect x="330" y="66" width="160" height="18" rx="4" fill="var(--G)" opacity=".3"/><text x="410" y="60" text-anchor="middle" font-size="13" fill="var(--G)">inverted in sample</text>`;
      for(let i=0;i<3;i++){ const y=110+i*22; g+=arrow(260+i*14,y,55,1,'var(--T)')+arrow(380+i*14,y,55,1,'var(--T)'); g+=arrow(420+i*12,y+80,55,-1,'var(--T)')+arrow(520+i*12,y+80,55,-1,'var(--T)'); }
      g+=`<text x="600" y="140" font-size="13" fill="var(--mute)">++ pairs at left breakpoint</text><text x="600" y="220" font-size="13" fill="var(--mute)">−− pairs at right breakpoint</text>`; }
    if(cur==='Translocation'){ g+=`<rect x="40" y="250" width="720" height="10" rx="5" fill="var(--panel2)"/><text x="40" y="62" font-size="13" fill="var(--mute)">chr9</text><text x="40" y="242" font-size="13" fill="var(--mute)">chr22</text>`;
      for(let i=0;i<4;i++){ g+=`<path d="M${300+i*20},90 C${320+i*20},160 ${470+i*15},180 ${480+i*15},245" stroke="var(--C)" stroke-width="2" fill="none" stroke-dasharray="4 3"/><rect x="${280+i*20}" y="86" width="40" height="7" rx="3" fill="var(--C)"/><rect x="${460+i*15}" y="244" width="40" height="7" rx="3" fill="var(--C)"/>`; }
      g+=`<text x="560" y="170" font-size="13" fill="var(--mute)">mates on different chromosomes</text><text x="560" y="190" font-size="13" fill="var(--mute)">(e.g. BCR–ABL1)</text>`; }
    svg.innerHTML=g; cap.innerHTML=`<b>${cur}.</b> ${types[cur].d}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=b.dataset.k; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: pileup → genotype likelihoods ---- */
function variantLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label>True genotype<select id="vg"><option value="0">0/0 homozygous reference</option><option value="1" selected>0/1 heterozygous</option><option value="2">1/1 homozygous alternate</option></select></label>
   <label><span>Read depth <output></output></span><input type="range" id="vd" min="2" max="60" value="12"></label>
   <label><span>Base quality (Phred) <output></output></span><input type="range" id="vq" min="8" max="40" value="30"></label>
   <label><span>Sample contamination <output></output></span><input type="range" id="vc" min="0" max="30" value="0"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="vs" style="min-height:0;width:18px;height:18px"> Alt allele only on forward strand (artefact)</label>
   <button id="vr">New random reads</button></div>
   <div><div class="fig" style="min-height:280px"><svg id="vp"></svg></div><div class="stats" id="vst"></div><pre class="readout" id="vvcf" style="background:var(--codebg);padding:10px 12px;border-radius:10px;font-size:12.5px;margin-top:10px;overflow-x:auto"></pre><div class="verdict" id="vv"></div></div></div>`;
  let seed=7; const REF='C', ALT='T';
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='vd'?'×':i.id==='vc'?'%':''); i.addEventListener('input',f); f();});
  const paint=()=>{ const G=+R.$('#vg',el).value, D=+R.$('#vd',el).value, Q=+R.$('#vq',el).value, cont=+R.$('#vc',el).value/100, sb=R.$('#vs',el).checked; const rnd=R.rng(seed); const e=Math.pow(10,-Q/10);
    const reads=[]; for(let i=0;i<D;i++){ let allele; if(rnd()<cont) allele=rnd()<0.5?ALT:REF; else allele=G===0?REF:G===2?ALT:(rnd()<0.5?ALT:REF);
      let fwd=rnd()<0.5; if(sb&&allele===ALT) fwd=true; let b=allele; if(rnd()<e) b='ACGT'.replace(allele,'')[Math.floor(rnd()*3)]; reads.push({b,fwd,off:Math.floor(rnd()*36)}); }
    if(sb&&G===0){ for(let i=0;i<Math.max(2,Math.round(D*0.3));i++) reads[i]&&(reads[i].b=ALT,reads[i].fwd=true); }
    const lik=g=>{ let ll=0; reads.forEach(r=>{ const p=a=>r.b===a?1-e:e/3; const pa = g===0?p(REF):g===2?p(ALT):0.5*p(REF)+0.5*p(ALT); ll+=Math.log10(pa); }); return ll; };
    const L=[0,1,2].map(lik); const prior=[Math.log10(0.9985),Math.log10(0.001),Math.log10(0.0005)]; const post=L.map((l,i)=>l+prior[i]); const mx=Math.max(...post); const pn=post.map(p=>Math.pow(10,p-mx)); const s=pn.reduce((a,b)=>a+b,0); const pp=pn.map(p=>p/s);
    const best=pp.indexOf(Math.max(...pp)); const gq=Math.min(99,Math.round(-10*Math.log10(Math.max(1e-10,1-pp[best])))); const PL=L.map(l=>Math.round(-10*(l-Math.max(...L))));
    const nAlt=reads.filter(r=>r.b===ALT).length, nRef=reads.filter(r=>r.b===REF).length, af=nAlt/Math.max(1,D);
    const altF=reads.filter(r=>r.b===ALT&&r.fwd).length, altR=nAlt-altF;
    /* draw pileup */
    const svg=R.$('#vp',el), W=svg.parentNode.clientWidth||520, rowH=Math.max(5,Math.min(14,240/Math.max(1,Math.ceil(D/2)))); const cx=W/2; const span=W-40;
    let g=`<text x="20" y="16" font-size="12.5" fill="var(--mute)">chr7:117,559,590 (ref C) — each bar is a read; the coloured square is its base at this position</text><line x1="${cx}" y1="24" x2="${cx}" y2="276" stroke="var(--line)" stroke-dasharray="3 3"/>`;
    reads.forEach((r,i)=>{ const col=i%2, row=Math.floor(i/2); const y=28+row*(rowH+2); const w=Math.min(span/2-20,110); const x=20+(col?span/2:0)+r.off/40*Math.max(0,span/2-w-10);
      const vx=Math.min(Math.max(cx-6,x),x+w-12); g+=`<rect x="${x}" y="${y}" width="${w}" height="${rowH}" rx="${rowH/2}" fill="${r.fwd?'color-mix(in srgb,var(--C) 30%,var(--panel2))':'color-mix(in srgb,var(--T) 25%,var(--panel2))'}"/>`;
      if(r.b!==REF) g+=`<rect x="${x+w/2-5}" y="${y}" width="10" height="${rowH}" fill="${COL[r.b]}"/>`; });
    g+=`<text x="20" y="${Math.min(276,28+Math.ceil(D/2)*(rowH+2)+14)}" font-size="12" fill="var(--mute)">blue = forward strand, pink = reverse strand; grey reads carry the reference base</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} 280`); svg.innerHTML=g;
    const gts=['0/0','0/1','1/1'];
    R.$('#vst',el).innerHTML=`<div class="stat"><b>${nRef} / ${nAlt}</b><span>ref / alt reads (AD)</span></div><div class="stat"><b>${(af*100).toFixed(0)}%</b><span>allele fraction</span></div><div class="stat"><b>${gts[best]}</b><span>called genotype</span></div><div class="stat"><b>${gq}</b><span>genotype quality (GQ)</span></div>`;
    R.$('#vvcf',el).textContent=`#CHROM POS       ID REF ALT QUAL FILTER INFO     FORMAT         SAMPLE\nchr7   117559590 .  C   T   ${Math.max(0,Math.round(-10*(L[0]-Math.max(L[1],L[2]))))}   ${gq<20||(nAlt>2&&(altF===0||altR===0))?'LowQual':'PASS'}   DP=${D}     GT:AD:DP:GQ:PL  ${gts[best]}:${nRef},${nAlt}:${D}:${gq}:${PL.join(',')}`;
    let v=''; if(best!==G) v=`<b>Wrong call.</b> The truth is ${gts[G]} but the reads support ${gts[best]}. `;
    if(D<8) v+='Low depth: a heterozygote can easily show 0 or 1 alt read by chance (binomial sampling). ';
    if(Q<15) v+='Low base quality: errors now look like real alleles, so the model needs more reads to be confident. ';
    if(cont>0.05) v+='Contamination pulls allele fractions away from 0, 50% and 100% — look for many hets at odd fractions (checked with tools like VerifyBamID). ';
    if(nAlt>2&&(altF===0||altR===0)) v+='All alt reads are on one strand — a classic artefact; GATK FisherStrand (FS) / StrandOddsRatio (SOR) would flag it. ';
    if(!v) v='<b>Confident call.</b> Enough depth and quality for the likelihoods to separate clearly. PL gives −10·log₁₀ likelihood of each genotype relative to the best (0).';
    R.$('#vv',el).innerHTML=v; };
  R.$$('input,select',el).forEach(i=>i.addEventListener('input',paint)); R.$('#vr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#vp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'wgs', title:'Whole-genome sequencing & variant calling', short:'WGS & variant calling', track:'Genomics', color:'var(--A)', level:'Beginner → intermediate', time:'≈ 5 hours', hero:'align',
 tagline:'Align billions of short reads to a reference genome, find where your sample differs, and decide which differences are real and which matter.',
 overview:`<p>Whole-genome sequencing (WGS) reads every part of the genome — coding and non-coding — at roughly uniform depth. Germline WGS at 30× is the standard for rare-disease diagnosis and population studies; tumour WGS at 60–100× paired with a 30× normal finds somatic mutations. Whole-exome (WES) and targeted panels follow the same pipeline with a capture step; they have their own module.</p>
 <p>The pipeline follows GATK Best Practices, which most other callers (DeepVariant, DRAGEN, Strelka2) also fit into: <b>map → mark duplicates → recalibrate → call → filter → annotate → interpret</b>. The core idea is statistical: at each position, which genotype best explains the pile of reads given their error rates?</p>`,
 objectives:['Plan sequencing depth with the Lander–Waterman model','Explain seed-and-extend alignment, MAPQ, FLAG and CIGAR','Describe why duplicates are marked and base qualities recalibrated','Compute genotype likelihoods and interpret GT, AD, GQ and PL in a VCF','Choose between hard filters and VQSR; annotate with VEP','Recognise SV and CNV signals in read data'],
 concepts:[
  {title:'Coverage: how deep is deep enough?',anim:'coverage',caption:'Change the mean coverage and see how much of the genome falls below 10× or 20×, where heterozygous calls become unreliable.',html:`<p><b>Depth</b> is how many reads cover a position; <b>coverage</b> often means the same thing or the fraction of the genome covered at least once. For a genome of size G with N reads of length L, mean depth C = N·L/G. A 30× human genome needs ~600 million 150 bp reads (300 M pairs) — about 90 Gb.</p>
  <p>Depth matters because heterozygous variants are sampled from two alleles. At 10× depth, the chance that a true het shows only 0–2 alt reads is several percent — enough to miss many of the ~3.5 million SNVs in a genome. Clinical WGS usually requires ≥ 95% of the genome at ≥ 15–20×.</p>`},
  {title:'Read alignment',html:`<p>Aligners such as <b>BWA-MEM2</b> (short reads) and <b>minimap2</b> (long reads) build an index of the reference once, then for every read: find exact <i>seeds</i>, cluster seeds that agree on a location, and <i>extend</i> with Smith–Waterman-style dynamic programming that tolerates mismatches and small indels. The output is SAM/BAM/CRAM.</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>SAM field</th><th>Meaning</th></tr></thead><tbody>
  <tr><td>FLAG</td><td>Bit flags: paired (1), proper pair (2), unmapped (4), reverse strand (16), read 1/2 (64/128), secondary (256), duplicate (1024), supplementary (2048). <a href="https://broadinstitute.github.io/picard/explain-flags.html" target="_blank" rel="noopener">Decode a flag</a></td></tr>
  <tr><td>MAPQ</td><td>Phred-scaled probability the position is wrong. 0 = multi-mapped (repeats), 60 = unique for BWA.</td></tr>
  <tr><td>CIGAR</td><td>How the read aligns: M aligned, I insertion, D deletion, S soft-clip, N skipped (RNA introns).</td></tr>
  <tr><td>RG tag</td><td>Read group: sample, library, flow cell lane. GATK requires it.</td></tr></tbody></table></div>
  <p><b>Which reference?</b> Use GRCh38 with ALT contigs handled (BWA's alt-aware mode) or the analysis set without them; T2T-CHM13 adds ~200 Mb of previously unresolved sequence and improves calling in difficult regions. Never mix references between samples you will compare.</p>`},
  {title:'Duplicates and base-quality recalibration',anim:'dupes',caption:'Pairs that start and end at identical positions are most likely copies of one original molecule. Marking keeps one and flags the rest.',html:`<p><b>Duplicates.</b> PCR copies of the same molecule (and <i>optical</i> duplicates — one cluster read as two nearby clusters) are not independent evidence. If one copy carries a PCR error, ten copies of it look like a variant. <code>samtools markdup</code>, Picard MarkDuplicates or GATK MarkDuplicatesSpark flag them so callers ignore them. Typical WGS duplication is 5–15%; much higher means low library complexity.</p>
  <p><b>BQSR.</b> Instrument quality scores are systematically off depending on cycle, sequence context and machine. GATK BaseRecalibrator learns the true error rate at positions that are <i>not</i> known variants (dbSNP, Mills indels) and rewrites the scores. Callers weigh evidence by base quality, so better-calibrated scores mean better likelihoods. DeepVariant and DRAGEN make BQSR unnecessary.</p>`},
  {title:'From pileup to genotype',html:`<p>At each candidate position the caller asks: <i>given these reads and their error rates, how likely are genotypes 0/0, 0/1 and 1/1?</i> For a base b with error e, P(b | allele a) = 1−e if b = a, else e/3. A diploid genotype averages its two alleles, and the likelihood of all reads is the product over reads. Combined with a prior (heterozygosity ≈ 0.001 in humans), this gives a posterior; <b>GQ</b> is its Phred-scaled confidence.</p>
  <p><b>HaplotypeCaller</b> goes further: in "active regions" it locally re-assembles reads into candidate haplotypes (a de Bruijn graph), then uses a pair-HMM to score each read against each haplotype. This handles indels far better than column-by-column pileups. <b>DeepVariant</b> turns the pileup into an image and lets a convolutional network classify the genotype.</p>
  <p><b>Cohorts.</b> Call each sample to a <b>gVCF</b> (a record for every position, including reference blocks), combine (GenomicsDBImport), then joint-genotype. Joint calling recovers variants weakly supported in one sample and gives every sample a genotype at every site, so "missing" and "reference" are distinguished.</p>`},
  {title:'Filtering, annotation and interpretation',html:`<p><b>Filtering.</b> Raw call sets contain artefacts from mapping errors, strand-specific errors and paralogs. For large cohorts GATK <b>VQSR</b> trains a model on annotations (QD, MQ, FS, SOR, ReadPosRankSum) using truth sets; for single samples or small cohorts use <b>hard filters</b>, e.g. SNPs: QD &lt; 2, FS &gt; 60, MQ &lt; 40, SOR &gt; 3. DeepVariant output usually needs only a GQ/QUAL threshold. Benchmark your pipeline against Genome in a Bottle truth sets with <code>hap.py</code>.</p>
  <p><b>Annotation.</b> <b>Ensembl VEP</b>, snpEff or ANNOVAR add the gene, transcript, consequence (missense, stop-gained, splice-region…), population frequency (gnomAD), predictions (CADD, REVEL, SpliceAI, AlphaMissense) and clinical assertions (ClinVar).</p>
  <p><b>Interpretation.</b> A genome has ~4–5 million variants; a diagnosis usually rests on one or two. Filter by inheritance model (trio analysis), frequency (&lt; 0.1% for dominant rare disease), consequence and phenotype match (HPO terms, Exomiser), then classify with ACMG/AMP criteria as pathogenic, likely pathogenic, VUS, likely benign or benign.</p>`},
  {title:'Structural and copy-number variants',anim:'svtypes',caption:'Pick an SV type to see the read signals callers look for.',html:`<p>Variants ≥ 50 bp — deletions, duplications, inversions, insertions, translocations — affect more bases than all SNVs combined. Short-read callers combine three signals: <b>discordant read pairs</b> (wrong distance or orientation), <b>split reads</b> (one read crosses the breakpoint), and <b>read depth</b>. Common tools: Manta, DELLY, LUMPY/smoove, GRIDSS for SVs; CNVnator, GATK gCNV, CNVkit for copy number. Long reads (Sniffles2, pbsv, cuteSV) find far more SVs, especially insertions and those in repeats.</p>`},
  {title:'File formats you will meet',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Format</th><th>What it holds</th><th>Tools</th></tr></thead><tbody>
  <tr><td>FASTA / .fai / .dict</td><td>Reference sequence and its indexes</td><td>samtools faidx, gatk CreateSequenceDictionary</td></tr>
  <tr><td>SAM / BAM / CRAM</td><td>Alignments (text / binary / reference-compressed)</td><td>samtools, picard, IGV</td></tr>
  <tr><td>VCF / BCF / gVCF</td><td>Variant calls with per-sample genotype fields</td><td>bcftools, GATK, tabix</td></tr>
  <tr><td>BED</td><td>Genomic intervals (0-based, half-open)</td><td>bedtools, mosdepth</td></tr>
  <tr><td>GFF3 / GTF</td><td>Gene and transcript annotation</td><td>VEP, featureCounts</td></tr></tbody></table></div>
  <div class="key">BED is 0-based half-open; VCF and SAM are 1-based. Off-by-one errors between them are the most common bug in genomics scripts.</div>`}
 ],
 workflow:{title:'Germline WGS: GATK Best Practices',steps:[
  {phase:'raw',name:'Paired FASTQ',tools:'fastp, FastQC',in:'R1/R2 FASTQ',out:'FASTQ (QC-passed)',what:'Check read quality and adapters. For WGS, aligners soft-clip adapters, so trimming is optional; QC still matters.',qc:'≥ 85% bases ≥ Q30, expected yield per sample.'},
  {phase:'pre',name:'Align to GRCh38',tools:'bwa-mem2',in:'FASTQ (QC-passed)',out:'SAM',what:'Map reads with read-group information so every read knows its sample and lane. Pipe straight into sorting to avoid huge intermediate files.',cmd:'bwa-mem2 mem -t 16 \\\n  -R "@RG\\tID:S1.L1\\tSM:S1\\tLB:lib1\\tPL:ILLUMINA" \\\n  GRCh38.fa S1_R1.fq.gz S1_R2.fq.gz \\\n  | samtools sort -@8 -o S1.sorted.bam -',qc:'> 99% reads mapped; > 95% properly paired.'},
  {phase:'pre',name:'Mark duplicates',tools:'samtools markdup, Picard',in:'SAM',out:'BAM (dups flagged)',what:'Flag PCR and optical duplicates so callers count each original molecule once.',cmd:'samtools collate -@8 -O -u S1.sorted.bam \\\n | samtools fixmate -@8 -m -u - - \\\n | samtools sort -@8 -u - \\\n | samtools markdup -@8 -s - S1.md.bam\nsamtools index S1.md.bam',qc:'Duplication 5–15% for PCR-based WGS.'},
  {phase:'pre',name:'Recalibrate base qualities',tools:'GATK BQSR',in:'BAM (dups flagged)',out:'Recalibrated BAM',what:'Model systematic quality-score errors at non-variant sites and correct them.',cmd:'gatk BaseRecalibrator -I S1.md.bam -R GRCh38.fa \\\n  --known-sites dbsnp.vcf.gz --known-sites mills.vcf.gz \\\n  -O S1.recal.table\ngatk ApplyBQSR -I S1.md.bam -R GRCh38.fa \\\n  --bqsr-recal-file S1.recal.table -O S1.bqsr.bam'},
  {phase:'qc',name:'Coverage & sample QC',tools:'mosdepth, VerifyBamID, somalier',in:'Recalibrated BAM',out:'Coverage summary',what:'Measure depth distribution, check sex and relatedness against expectations, and estimate contamination.',cmd:'mosdepth -t 8 -n --fast-mode --by 1000 S1 S1.bqsr.bam',qc:'Mean ≥ 30×; ≥ 95% of genome ≥ 15×; contamination < 2%.'},
  {phase:'core',name:'Call variants per sample',tools:'GATK HaplotypeCaller, DeepVariant',in:'Recalibrated BAM',out:'gVCF',what:'Local re-assembly into haplotypes, pair-HMM likelihoods, gVCF output for later joint genotyping.',cmd:'gatk HaplotypeCaller -R GRCh38.fa -I S1.bqsr.bam \\\n  -O S1.g.vcf.gz -ERC GVCF',qc:'Ti/Tv ≈ 2.0–2.1 genome-wide; ~3.5–4.5 M SNVs per genome.'},
  {phase:'core',name:'Joint genotyping',tools:'GenomicsDBImport, GenotypeGVCFs',in:'gVCF',out:'Cohort VCF',what:'Combine all samples and genotype every site in every sample.',cmd:'gatk GenomicsDBImport --genomicsdb-workspace-path gdb \\\n  -V S1.g.vcf.gz -V S2.g.vcf.gz -L chr20\ngatk GenotypeGVCFs -R GRCh38.fa -V gendb://gdb -O cohort.vcf.gz'},
  {phase:'core',name:'Filter calls',tools:'VQSR or hard filters',in:'Cohort VCF',out:'Filtered VCF',what:'Remove artefacts with VQSR (large cohorts) or annotation thresholds (small studies).',cmd:'gatk VariantFiltration -V snps.vcf.gz -O snps.filt.vcf.gz \\\n  --filter-expression "QD < 2.0" --filter-name QD2 \\\n  --filter-expression "FS > 60.0" --filter-name FS60 \\\n  --filter-expression "MQ < 40.0" --filter-name MQ40 \\\n  --filter-expression "SOR > 3.0" --filter-name SOR3',qc:'Benchmark vs GIAB with hap.py: SNV F1 > 0.99.'},
  {phase:'down',name:'Annotate',tools:'Ensembl VEP, snpEff',in:'Filtered VCF',out:'Annotated VCF',what:'Add consequences, gene names, gnomAD frequencies, ClinVar, CADD, SpliceAI.',cmd:'vep -i cohort.filt.vcf.gz --cache --offline --assembly GRCh38 \\\n  --everything --vcf --compress_output bgzip -o cohort.vep.vcf.gz'},
  {phase:'down',name:'SV & CNV calling',tools:'Manta, CNVkit, GATK gCNV',in:'Recalibrated BAM',out:'SV VCF',what:'Call structural and copy-number variants from discordant pairs, split reads and depth.'},
  {phase:'out',name:'Prioritise & report',tools:'Exomiser, ACMG',in:'Annotated VCF',out:'Clinical report',what:'Filter by inheritance, frequency, consequence and phenotype; classify with ACMG/AMP; confirm key findings orthogonally.'}]},
 codeIntro:'These run on a laptop for one chromosome (e.g. chr20 of a GIAB sample) and on a cluster for whole genomes. The Nextflow module shows how to wrap them; <a href="https://nf-co.re/sarek" target="_blank" rel="noopener">nf-core/sarek</a> is a production version.',
 code:[
  {title:'Prepare the reference once',lang:'bash',code:'samtools faidx GRCh38.fa\nbwa-mem2 index GRCh38.fa                 # ~1 h, ~64 GB RAM for human\ngatk CreateSequenceDictionary -R GRCh38.fa'},
  {title:'Inspect alignments',lang:'bash',code:'samtools flagstat S1.md.bam\nsamtools view -c -f 1024 S1.md.bam          # count duplicates\nsamtools view S1.md.bam chr7:117559500-117559700 | head -3\nsamtools depth -a -r chr7:117559590-117559590 S1.md.bam',out:'612,384,221 + 0 in total (QC-passed reads + QC-failed reads)\n609,912,003 + 0 mapped (99.60% : N/A)\n598,331,712 + 0 properly paired (98.21% : N/A)\n 51,204,331 + 0 duplicates'},
  {title:'Call with DeepVariant instead of GATK',lang:'bash',code:'docker run -v "$PWD":/data google/deepvariant:1.6.1 \\\n  /opt/deepvariant/bin/run_deepvariant \\\n  --model_type=WGS --ref=/data/GRCh38.fa \\\n  --reads=/data/S1.md.bam --regions=chr20 \\\n  --output_vcf=/data/S1.dv.vcf.gz \\\n  --output_gvcf=/data/S1.dv.g.vcf.gz --num_shards=16',note:'DeepVariant needs no BQSR. Pin the container version you used in your methods section.'},
  {title:'Query a VCF with bcftools',lang:'bash',code:'bcftools stats S1.vcf.gz | grep -E "^SN|TSTV"\n# PASS heterozygous missense variants with gnomAD AF < 0.1%\nbcftools view -f PASS -i \'GT="het"\' cohort.vep.vcf.gz \\\n | bcftools +split-vep -f \'%CHROM\\t%POS\\t%SYMBOL\\t%Consequence\\t%gnomADg_AF\\n\' \\\n   -i \'Consequence~"missense" && (gnomADg_AF<0.001 || gnomADg_AF=".")\' | head'},
  {title:'Genotype likelihood by hand (Python)',lang:'python',code:'import math\nreads = ["C"]*6 + ["T"]*5          # 11 reads at one site\nq = 30; e = 10 ** (-q / 10)\n\ndef p(base, allele):\n    return 1 - e if base == allele else e / 3\n\ndef loglik(a1, a2):\n    return sum(math.log10(0.5 * p(b, a1) + 0.5 * p(b, a2)) for b in reads)\n\nL = {"0/0": loglik("C","C"), "0/1": loglik("C","T"), "1/1": loglik("T","T")}\nbest = max(L.values())\nprint({g: round(-10 * (l - best)) for g, l in L.items()})   # PL',out:"{'0/0': 141, '0/1': 0, '1/1': 176}"}],
 sim:'variantLab', simTitle:'Lab: call a genotype from a pileup', simIntro:'A single site with reads drawn at random from a sample whose true genotype you choose. Lower the depth or base quality, add contamination or a strand artefact, and watch the genotype, GQ and the VCF record change.',
 sims:{variantLab}, anims:{align,coverage,dupes,svtypes},
 pitfalls:[
  {t:'Reference mismatch',d:'Mixing GRCh37 and GRCh38 (or "chr1" vs "1" naming) silently ruins comparisons. Record the exact FASTA and its checksum.'},
  {t:'Low-complexity & segmental duplications',d:'MAPQ 0 regions yield false positives and negatives. Use GIAB stratifications or the T2T reference for difficult regions.'},
  {t:'Ignoring sex chromosomes',d:'Males are haploid on X/Y outside the PARs. Set ploidy correctly, or "heterozygous" chrX calls in males flag errors.'},
  {t:'Filtering by depth alone',d:'High-depth sites are often collapsed duplications, not confident calls. Use QD (quality by depth), not QUAL.'},
  {t:'Contamination and sample swaps',d:'Check relatedness with somalier and contamination with VerifyBamID2 before interpreting anything.'},
  {t:'Over-trusting predictions',d:'In-silico scores (CADD, REVEL) are supporting evidence only under ACMG; functional and segregation data carry more weight.'}],
 practice:{intro:'Germline variant calling is the most standardised workflow in genomics, which makes it easy to run and easy to run wrongly: the pipeline completes, produces a VCF, and says nothing about whether the regions you care about were callable.',dos:['<b>Pick one reference build and stay on it</b>, with the full decoy/alt contigs (GRCh38 with ALT-aware alignment, or T2T-CHM13 if your tools support it). Mixing builds between samples or between a sample and a resource silently corrupts everything.','<b>Mark duplicates, don\'t remove them</b> — callers use the flag and the base qualities of duplicates informatively.','<b>Use a joint-calling or gVCF workflow for cohorts</b> (GATK GenotypeGVCFs, GLnexus with DeepVariant). Single-sample VCFs merged after the fact cannot distinguish \'reference\' from \'not called\'.','<b>Produce a callable-regions BED</b> alongside the VCF, and use it. A variant absent from a VCF may be absent from the genome or absent from the data.','<b>Filter with VQSR on large cohorts or hard filters on small ones</b>, and state which; using GATK hard-filter thresholds on a deep WGS cohort throws away real variants.','<b>Check sex chromosomes and ploidy explicitly</b>, and call them with the right ploidy model.','<b>Verify identity and relatedness</b> with <code>somalier</code>, <code>peddy</code> or <code>KING</code> before interpretation — sample swaps and unexpected relatedness are common and invalidate everything.','<b>Benchmark your pipeline once</b> against GIAB (HG002 and friends) with <code>hap.py</code>/<code>vcfeval</code> inside the high-confidence regions, and keep that number.','<b>Normalise and left-align indels</b> (<code>bcftools norm -m -any -f ref.fa</code>) before any comparison or annotation — the same indel has many valid representations.','<b>Record depth, coverage uniformity and the fraction of the genome above 10× and 20×</b> per sample as release criteria.'],donts:['<b>Don\'t interpret absence of a variant as reference</b> without checking coverage at that position.','<b>Don\'t compare VCFs by string matching.</b> Use <code>bcftools isec</code> or <code>vcfeval</code> after normalisation; otherwise identical variants written differently look discordant.','<b>Don\'t call indels in homopolymers and low-complexity regions without scepticism</b> — these are where short-read error concentrates.','<b>Don\'t apply population allele frequencies from a mismatched ancestry</b> as a filter; gnomAD subpopulation frequencies matter and using the global frequency can discard the causal variant in an under-represented population.','<b>Don\'t BQSR on a small non-model organism without a known-variant set</b> — it will recalibrate real variation away.','<b>Don\'t trust a variant seen only on one strand or only at read ends.</b> Look at it in IGV before it enters a report.','<b>Don\'t ignore the gap between \'variant found\' and \'variant explains the phenotype\'</b>: the former is bioinformatics, the latter needs segregation, frequency, functional evidence and ACMG-style classification.','<b>Don\'t assume CNVs and structural variants came out of the SNV pipeline.</b> They did not; those need their own callers and their own validation.','<b>Don\'t annotate with whatever transcript set is default.</b> Choose MANE Select or a defined transcript per gene and record the annotation tool and database version — consequences differ between transcripts.'],recovery:[{s:'Ti/Tv ratio far from ~2.0–2.1 (WGS) or ~3.0–3.3 (exome)',c:'Too many false-positive SNVs, usually from inadequate filtering or a contamination problem.',f:'Tighten filters and check contamination (<code>VerifyBamID2</code>). Ti/Tv is the cheapest global sanity check there is.'},{s:'Excess heterozygosity, or many sites with unexpected allele balance',c:'Sample contamination or a collapsed paralogous region in the reference.',f:'Run contamination estimation; mask known segmental duplications or restrict interpretation to high-mappability regions.'},{s:'A pathogenic-looking variant that disappears when you look in IGV',c:'Mapping artefact, usually a paralogue or a region of poor mappability.',f:'Check mappability tracks, re-align with an ALT-aware pipeline, and confirm orthogonally (Sanger, long reads) before reporting.'},{s:'Two pipelines give very different variant counts',c:'Different filtering, different callable regions, or different representation of the same variants.',f:'Normalise both, intersect within a shared callable BED with <code>vcfeval</code>, and look at the discordant set — it is usually filtering, not calling.'},{s:'A sample is an outlier on every QC metric',c:'Degraded input, contamination, or a swap.',f:'Check genotype concordance against any other data from that individual before re-sequencing; a swap is cheaper to find than to miss.'},{s:'Expected trio inheritance is violated at many sites',c:'A sample swap, or over-called de novo variants from low coverage.',f:'Run relatedness checks first. Real de novo SNVs number in the tens per genome; hundreds means an artefact.'},{s:'Coverage is fine overall but a clinically relevant exon has none',c:'A GC-extreme or repetitive region, or a region removed by the capture design.',f:'Report it as not callable and fill the gap with a targeted assay. Never let a silent gap become an implied negative.'}],rules:'<b>Every germline report needs three things, not one:</b> the variants called, the regions that were callable, and the benchmark performance of the pipeline that produced them.'},
 quiz:[
  {q:'You sequence a 3.1 Gb genome with 600 M reads of 150 bp. What is the mean depth?',o:['≈ 10×','≈ 29×','≈ 60×','≈ 150×'],a:1,why:'C = N·L/G = 600e6 × 150 / 3.1e9 ≈ 29×.'},
  {q:'A read has MAPQ 0. What does that usually mean?',o:['It failed QC','It aligns equally well to several places','It is a duplicate','It is unmapped'],a:1,why:'MAPQ is the Phred-scaled probability the placement is wrong; 0 means the aligner could not choose between equally good positions.'},
  {q:'Why mark PCR duplicates before calling?',o:['They have lower base quality','They are not independent evidence — one PCR error copied many times looks like a variant','They map to the wrong strand','GATK cannot read them'],a:1,why:'Duplicates over-count a single original molecule, inflating confidence in errors.'},
  {q:'In "GT:AD:DP:GQ:PL 0/1:7,6:13:99:140,0,170", what does PL 0 for 0/1 mean?',o:['The het genotype has zero likelihood','The het genotype is the most likely; others are 140 and 170 Phred units worse','No reads support it','The site failed filters'],a:1,why:'PLs are normalised so the best genotype is 0.'},
  {q:'All 9 alt-supporting reads at a site are on the forward strand. Which annotation flags this?',o:['QD','MQ','FS / SOR','DP'],a:2,why:'FisherStrand and StrandOddsRatio test for strand bias, a common artefact signature.'},
  {q:'Which signal pattern suggests a deletion?',o:['Pairs with the expected insert size and higher depth','Pairs with a much larger insert size, split reads at breakpoints and lower depth','Mates on different chromosomes','Pairs in the same orientation'],a:1,why:'Missing sequence stretches the apparent insert size and removes coverage.'}],
 resources:[
  {t:'GATK Best Practices — germline short variants',u:'https://gatk.broadinstitute.org/hc/en-us/articles/360035535932-Germline-short-variant-discovery-SNPs-Indels-',d:'the reference workflow'},
  {t:'WCS NGS course: read alignment, IGV, variant calling',u:'https://github.com/WCSCourses/NGS_Bioinformatics_2025',d:'practicals with solutions'},
  {t:'HBC variant calling lessons (alignment, snpEff, GEMINI)',u:'https://github.com/hbctraining/In-depth-NGS-Data-Analysis-Course/tree/master/sessionVI',d:'archived but clear'},
  {t:'nf-core/sarek',u:'https://nf-co.re/sarek',d:'production germline + somatic pipeline'},
  {t:'Genome in a Bottle',u:'https://www.nist.gov/programs-projects/genome-bottle',d:'truth sets for benchmarking'},
  {t:'Explain SAM flags',u:'https://broadinstitute.github.io/picard/explain-flags.html',d:'decode any FLAG value'},
  {t:'Computational Genomics Tutorial (Schmeier)',u:'https://genomics.sschmeier.com/index.html',d:'mapping and variant calling on the command line'}]
});
})();
