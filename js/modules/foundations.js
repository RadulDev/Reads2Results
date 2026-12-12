/* Module: NGS foundations */
(function(){
const R=window.R2R, esc=R.esc;
const COL={A:'var(--A)',C:'var(--C)',G:'var(--G)',T:'var(--T)'};
const comp={A:'T',C:'G',G:'C',T:'A'};
const stage=(el,vb='0 0 800 360',h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- hero: platform landscape ---- */
function techmap(el){
  const svg=stage(el,'0 0 600 380',300); const plats=[
    ['Sanger',800,0.0001,'#9aa8ad',99.99,'l'],['Ion Torrent',400,15,'var(--C)',99,'u'],['MiSeq',600,15,'var(--C)',99.9,'d'],
    ['AVITI',300,300,'var(--C)',99.9],['NovaSeq X',300,16000,'var(--C)',99.9],['DNBSEQ-T7',300,6000,'var(--C)',99.9],
    ['PacBio HiFi',18000,90,'var(--A)',99.9],['ONT PromethION',30000,200,'var(--G)',99,'u']];
  const X=v=>60+(Math.log10(v)-2)/(5-2)*510, Y=v=>330-(Math.log10(v)+4)/(4.5+4)*300;
  let g=`<line x1="60" y1="330" x2="580" y2="330" stroke="var(--line)"/><line x1="60" y1="20" x2="60" y2="330" stroke="var(--line)"/>`;
  [100,1000,10000,100000].forEach(v=>g+=`<text x="${X(v)}" y="350" text-anchor="middle" fill="var(--mute)" font-size="13">${v>=1000?v/1000+' kb':v+' bp'}</text>`);
  [0.001,1,1000].forEach(v=>g+=`<text x="52" y="${Y(v)+4}" text-anchor="end" fill="var(--mute)" font-size="13">${v>=1000?v/1000+' Tb':v>=1?v+' Gb':'1 Mb'}</text>`);
  g+=`<text x="320" y="374" text-anchor="middle" fill="var(--mute)" font-size="13">Typical read length →</text><text x="14" y="175" transform="rotate(-90 14 175)" text-anchor="middle" fill="var(--mute)" font-size="13">Output per run →</text>`;
  plats.forEach(([n,l,o,c,_,pos],i)=>{ const x=X(l),y=Y(o); const lx=pos==='l'?x-13:pos==='u'||pos==='d'?x:x+13, ly=pos==='u'?y-14:pos==='d'?y+24:y+5, an=pos==='l'?'end':pos==='u'||pos==='d'?'middle':'start'; g+=`<g class="tm" style="animation-delay:${i*.15}s"><circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity=".9"/><text x="${lx}" y="${ly}" text-anchor="${an}" fill="var(--ink)" font-size="14" font-weight="600">${n}</text></g>`; });
  svg.innerHTML=`<style>.tm{opacity:0;animation:tmIn .6s forwards}@keyframes tmIn{to{opacity:1}}</style>`+g;
  el.insertAdjacentHTML('beforeend','<p class="tag" style="padding:0 10px 8px">Approximate figures as of 2025; vendors update them often. Blue = short-read, green = PacBio, amber = Nanopore.</p>');
}

/* ---- library prep ---- */
function libprep(el){
  const svg=stage(el,'0 0 800 330',280); const steps=[
   ['Genomic DNA','Long, intact molecules extracted from the sample. Quality is checked by fluorometry (Qubit) and fragment analysis.'],
   ['Fragmentation','Sonication, enzymes or Tn5 transposase (tagmentation) break DNA into 200–600 bp pieces.'],
   ['End repair & A-tailing','Ragged ends are filled in and phosphorylated, then a single A is added to each 3′ end.'],
   ['Adapter ligation','Y-shaped adapters with a T overhang ligate to both ends. They carry the P5/P7 flow-cell binding sites and sequencing primer sites.'],
   ['Index PCR','A few PCR cycles add sample indexes (barcodes) and enrich molecules that have adapters on both ends.'],
   ['Size selection & QC','Beads remove adapter dimers and very long fragments; the final library is quantified by qPCR before pooling.']];
  let k=0; const rnd=R.rng(3);
  const frags=Array.from({length:6},(_,i)=>({x:60+i*118,w:70+rnd()*30,y:130+(i%2)*60}));
  const draw=()=>{ let g=`<text x="20" y="34" font-size="20" font-weight="700" fill="var(--ink)" font-family="Space Grotesk, Inter, system-ui, sans-serif">${k+1}. ${steps[k][0]}</text>`;
    const dna=(x,y,w,ends)=>{ let s=`<rect x="${x}" y="${y}" width="${w}" height="7" rx="3" fill="var(--C)"/><rect x="${x}" y="${y+10}" width="${w}" height="7" rx="3" fill="var(--C)" opacity=".55"/>`;
      if(ends>=1) s+=`<text x="${x+w+3}" y="${y+8}" font-size="12" fill="var(--G)" font-weight="700">A</text><text x="${x-11}" y="${y+18}" font-size="12" fill="var(--G)" font-weight="700">A</text>`;
      if(ends>=2) s+=`<path d="M${x-36},${y-8} L${x},${y+3} M${x-36},${y+26} L${x},${y+14}" stroke="var(--T)" stroke-width="6" stroke-linecap="round"/><path d="M${x+w},${y+3} L${x+w+36},${y-8} M${x+w},${y+14} L${x+w+36},${y+26}" stroke="var(--A)" stroke-width="6" stroke-linecap="round"/>`;
      if(ends>=3) s+=`<rect x="${x-52}" y="${y-2}" width="14" height="20" rx="4" fill="var(--G)"/><rect x="${x+w+38}" y="${y-2}" width="14" height="20" rx="4" fill="var(--G)"/>`;
      return s; };
    if(k===0){ g+=`<path d="M40,170 C200,100 340,240 480,160 S700,140 770,190" fill="none" stroke="var(--C)" stroke-width="8"/><path d="M40,182 C200,112 340,252 480,172 S700,152 770,202" fill="none" stroke="var(--C)" stroke-width="8" opacity=".55"/>`; }
    else if(k===1){ frags.forEach(f=>g+=dna(f.x,f.y,f.w,0)); g+=`<text x="400" y="290" text-anchor="middle" fill="var(--mute)" font-size="14">✂ random breaks → fragments of a few hundred base pairs</text>`; }
    else if(k===2){ frags.forEach(f=>g+=dna(f.x,f.y,f.w,1)); }
    else if(k===3){ frags.slice(0,4).forEach((f,i)=>g+=dna(110+i*170,f.y,f.w*0.8,2)); g+=`<text x="400" y="290" text-anchor="middle" fill="var(--mute)" font-size="14"><tspan fill="var(--T)">■</tspan> P5 side   <tspan fill="var(--A)">■</tspan> P7 side</text>`; }
    else if(k===4){ for(let r=0;r<3;r++)for(let i=0;i<4;i++) g+=dna(110+i*170,80+r*62,60,3); g+=`<text x="400" y="290" text-anchor="middle" fill="var(--mute)" font-size="14"><tspan fill="var(--G)">■</tspan> sample index   — 4 to 12 PCR cycles</text>`; }
    else { g+=`<rect x="80" y="240" width="640" height="2" fill="var(--line)"/>`; [0.15,0.35,0.6,1,0.75,0.4,0.18,0.08].forEach((h,i)=>g+=`<rect x="${140+i*62}" y="${240-h*170}" width="46" height="${h*170}" rx="4" fill="var(--C)" opacity="${i>1&&i<6?.95:.3}"/>`);
      g+=`<text x="140" y="262" fill="var(--mute)" font-size="13">150 bp</text><text x="560" y="262" fill="var(--mute)" font-size="13">1000 bp</text><text x="400" y="290" text-anchor="middle" fill="var(--mute)" font-size="14">keep the target size window; remove adapter dimers (~120 bp)</text>`; }
    svg.innerHTML=g; info.innerHTML=`<b>${steps[k][0]}.</b> ${steps[k][1]}`; };
  const info=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(info);
  let acc=0; const st=R.controls(el,{step:()=>{k=(k+1)%steps.length;draw();},reset:()=>{k=0;draw();}});
  draw(); R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>3200){acc=0;k=(k+1)%steps.length;draw();} });
}

/* ---- Illumina sequencing by synthesis with phasing ---- */
function sbs(el){
  const svg=stage(el,'0 0 800 380',330); const tmpl='TGCATGGACTTAGCCATGAC'; const N=tmpl.length;
  let cyc=0, ph=0, t=0; const PH=['Add labelled reversible-terminator nucleotides','Polymerase adds exactly one base','Laser excites; camera images the colour','Cleave the dye and the 3′ block'];
  const copies=Array.from({length:10},()=>({pos:0}));
  const rnd=R.rng(11); let pre=0.012, lag=0.018;
  const read=[]; const purity=[];
  const draw=()=>{ const bw=30,x0=40; let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">Cycle ${cyc} · ${PH[ph]}</text>`;
    g+=`<text x="${x0}" y="78" font-size="13" fill="var(--mute)">Template (on the flow cell surface) 3′→5′</text>`;
    for(let i=0;i<Math.min(N,14);i++){ const b=tmpl[i]; g+=`<rect x="${x0+i*bw}" y="88" width="${bw-3}" height="26" rx="5" fill="var(--panel2)"/><text x="${x0+i*bw+13}" y="106" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">${b}</text>`; }
    g+=`<text x="${x0}" y="146" font-size="13" fill="var(--mute)">Growing strand (what we read)</text>`;
    for(let i=0;i<Math.min(cyc,14);i++){ const b=comp[tmpl[i]]; const lit=(i===cyc-1&&ph>=1); g+=`<rect x="${x0+i*bw}" y="154" width="${bw-3}" height="26" rx="5" fill="${COL[b]}" opacity="${lit?1:.45}"/><text x="${x0+i*bw+13}" y="172" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${b}</text>`;
      if(i===cyc-1&&ph<3) g+=`<circle cx="${x0+i*bw+13}" cy="196" r="7" fill="${ph===2?'#fff':COL[b]}" stroke="${COL[b]}" stroke-width="3"><title>dye + 3′ block</title></circle>`; }
    if(ph===0){ for(let j=0;j<16;j++){ const b='ACGT'[j%4]; const x=x0+40+((j*53+t*0.06)%420), y=215+((j*29)%60); g+=`<circle cx="${x}" cy="${y}" r="6" fill="${COL[b]}" opacity=".85"/>`; } }
    if(ph===2) g+=`<path d="M${x0+(cyc-1)*bw+13},150 L${x0+(cyc-1)*bw-20},40" stroke="#fff" stroke-width="0"/><rect x="${x0+(cyc-1)*bw-4}" y="146" width="34" height="62" rx="8" fill="none" stroke="var(--G)" stroke-width="2" stroke-dasharray="4 3"/>`;
    /* cluster with phasing */
    const cx=520; g+=`<text x="${cx}" y="78" font-size="13" fill="var(--mute)">One cluster = ~1000 copies (10 shown)</text>`;
    copies.forEach((c,i)=>{ for(let p=0;p<12;p++){ const filled=p<c.pos; const b=comp[tmpl[p]]; g+=`<rect x="${cx+p*20}" y="${90+i*17}" width="17" height="12" rx="3" fill="${filled?COL[b]:'var(--panel2)'}" opacity="${filled?(c.pos===cyc?1:.35):1}"/>`; } });
    const pur=cyc?copies.filter(c=>c.pos===cyc).length/copies.length:1;
    g+=`<text x="${cx}" y="285" font-size="14" fill="var(--ink)">Copies in step: <tspan font-weight="700">${Math.round(pur*100)}%</tspan></text>`;
    const q=Math.max(2,Math.min(41,Math.round(-10*Math.log10(Math.max(1e-4,(1-pur)*0.75+0.0008)))));
    g+=`<text x="${cx}" y="306" font-size="14" fill="var(--ink)">Base quality this cycle ≈ <tspan font-weight="700">Q${q}</tspan></text>`;
    g+=`<text x="20" y="300" font-size="13" fill="var(--mute)">Base calls so far</text><text x="20" y="326" class="readout" font-family="JetBrains Mono, ui-monospace, monospace" font-size="17">${read.map((b,i)=>`<tspan fill="${COL[b]}">${b}</tspan>`).join('')}</text>`;
    g+=`<text x="20" y="352" font-size="12.5" fill="var(--mute)">Quality per cycle: ${purity.map(q=>'Q'+q).slice(-10).join(' ')}</text>`;
    svg.innerHTML=g; };
  const advance=()=>{ ph=(ph+1)%4; if(ph===1){ cyc++; if(cyc>12){cyc=1;read.length=0;purity.length=0;copies.forEach(c=>c.pos=0);} copies.forEach(c=>{ const r=rnd(); if(r<lag && c.pos>0) return; c.pos+= (r>1-pre)?2:1; c.pos=Math.min(c.pos,12); }); }
    if(ph===2){ read.push(comp[tmpl[cyc-1]]); const pur=copies.filter(c=>c.pos===cyc).length/copies.length; purity.push(Math.max(2,Math.min(41,Math.round(-10*Math.log10(Math.max(1e-4,(1-pur)*0.75+0.0008)))))); } draw(); };
  const knob=R.h(`<div class="ctl"><label>Phasing (lagging) <input type="range" min="0" max="0.2" step="0.01" value="${lag}"></label><label>Pre-phasing (running ahead) <input type="range" min="0" max="0.15" step="0.01" value="${pre}"></label></div>`);
  const [l1,l2]=R.$$('input',knob); l1.oninput=()=>lag=+l1.value; l2.oninput=()=>pre=+l2.value;
  let acc=0; const st=R.controls(el,{step:advance,reset:()=>{cyc=0;ph=0;read.length=0;purity.length=0;copies.forEach(c=>c.pos=0);draw();}}); el.appendChild(knob);
  draw(); R.loop(el,dt=>{ t+=dt; if(!st.playing)return; acc+=dt; if(ph===0) draw(); if(acc>1100){acc=0;advance();} });
}

/* ---- Nanopore squiggle ---- */
function nanopore(el){
  const svg=stage(el,'0 0 800 360',320); const seq='GATTACACGGTTAACGTCAGGCTAATCGGATCCAGT'; const rnd=R.rng(5);
  const level=k=>{let h=0;for(const c of k)h=(h*7+'ACGT'.indexOf(c)+3)%97;return 60+h/97*90;};
  let pos=0, sub=0, trace=[], called='';
  const draw=()=>{ let g=`<rect x="0" y="150" width="380" height="34" fill="var(--panel2)"/><rect x="160" y="146" width="60" height="42" rx="10" fill="var(--G)" opacity=".85"/><text x="20" y="172" font-size="13" fill="var(--mute)">membrane</text><text x="232" y="140" font-size="13" fill="var(--ink)">motor protein</text>`;
    g+=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">A strand ratchets through a protein pore</text>`;
    for(let i=0;i<14;i++){ const j=pos+i-7; if(j<0||j>=seq.length) continue; const y=167+(i-7)*22-sub*22; const inPore=Math.abs(y-167)<40; g+=`<circle cx="190" cy="${y}" r="10" fill="${COL[seq[j]]}" opacity="${inPore?1:.55}"/><text x="190" y="${y+4.5}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${seq[j]}</text>`; }
    g+=`<text x="40" y="80" font-size="13" fill="var(--mute)">cis (−)</text><text x="40" y="250" font-size="13" fill="var(--mute)">trans (+)</text><text x="40" y="300" font-size="13" fill="var(--mute)">ions flow through the pore; the bases inside it block the current</text>`;
    const X0=410,W=370; g+=`<rect x="${X0}" y="50" width="${W}" height="200" rx="10" fill="var(--bg)" stroke="var(--line)"/><text x="${X0+10}" y="72" font-size="13" fill="var(--mute)">Ionic current (pA) over time — the "squiggle"</text>`;
    const pts=trace.slice(-W/2); g+=`<polyline fill="none" stroke="var(--C)" stroke-width="1.6" points="${pts.map((v,i)=>`${X0+i*2},${240-v}`).join(' ')}"/>`;
    g+=`<text x="${X0}" y="290" font-size="13" fill="var(--mute)">Basecaller output (neural network on the squiggle)</text><text x="${X0}" y="318" font-family="JetBrains Mono, ui-monospace, monospace" font-size="17">${[...called.slice(-26)].map(b=>`<tspan fill="${COL[b]}">${b}</tspan>`).join('')}</text>`;
    svg.innerHTML=g; };
  let acc=0; const step=()=>{ sub+=0.25; const k=seq.slice(Math.max(0,pos-2),pos+3); const lv=level(k); for(let i=0;i<4;i++) trace.push(lv+R.gauss(rnd)*4);
    if(sub>=1){ sub=0; pos++; called+= rnd()<0.97?seq[pos-1]:'ACGT'[Math.floor(rnd()*4)]; if(pos>=seq.length){pos=0;called='';} } draw(); };
  const st=R.controls(el,{step,reset:()=>{pos=0;sub=0;trace=[];called='';draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; acc+=dt; if(acc>110){acc=0;step();} });
}

/* ---- Phred explorer ---- */
function phred(el){
  el.insertAdjacentHTML('afterbegin',`<div class="simgrid"><div class="knobs"><label><span>Phred score Q <output id="pq">30</output></span><input type="range" min="2" max="45" value="30" id="pr"></label>
   <div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b id="pe">0.001</b><span>P(error)</span></div><div class="stat"><b id="pn">1 in 1,000</b><span>bases wrong</span></div><div class="stat"><b id="pa">?</b><span>FASTQ character</span></div><div class="stat"><b id="pc">99.9%</b><span>accuracy</span></div></div>
   <p class="note">Q = −10·log₁₀(P). Each +10 is ten times fewer errors. The FASTQ character is chr(Q + 33).</p></div>
   <div><div class="fig" style="min-height:260px"><svg id="pg"></svg></div><p class="cap">2,000 simulated base calls at this quality; red squares are errors.</p></div></div>`);
  const r=R.$('#pr',el), g=R.$('#pg',el); let seed=1;
  const paint=()=>{ const q=+r.value, p=Math.pow(10,-q/10); R.$('#pq',el).textContent=q; R.$('#pe',el).textContent=p<0.001?p.toExponential(1):p.toFixed(q<10?2:3);
    R.$('#pn',el).textContent='1 in '+Math.round(1/p).toLocaleString(); R.$('#pa',el).textContent=String.fromCharCode(q+33); R.$('#pc',el).textContent=(100*(1-p)).toFixed(q>=40?3:q>=20?2:1)+'%';
    const W=g.parentNode.clientWidth||500, cols=Math.floor(W/7.2), rows=Math.ceil(2000/cols); const rnd=R.rng(seed); let s='';
    for(let i=0;i<2000;i++){ const x=(i%cols)*7.2, y=Math.floor(i/cols)*7.2; const e=rnd()<p; s+=`<rect x="${x}" y="${y}" width="6" height="6" rx="1" fill="${e?'var(--T)':'var(--line)'}"/>`; }
    g.setAttribute('viewBox',`0 0 ${W} ${rows*7.2}`); g.innerHTML=s; };
  r.oninput=paint; const ro=new ResizeObserver(paint); ro.observe(g.parentNode); R.onCleanup(()=>ro.disconnect());
}

/* ---- lab: FASTQ QC & trimming ---- */
function fastqLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Run quality <output></output></span><input type="range" id="fq0" min="28" max="40" value="36"></label>
   <label><span>Quality decay along the read <output></output></span><input type="range" id="fqd" min="0" max="20" value="8"></label>
   <label><span>Adapter read-through (% reads) <output></output></span><input type="range" id="fqa" min="0" max="40" value="10"></label>
   <label><span>Poly-G tails, 2-colour chemistry (% reads) <output></output></span><input type="range" id="fqg" min="0" max="20" value="4"></label>
   <hr style="border:0;border-top:1px solid var(--line);width:100%">
   <label><span>Trim: sliding-window min Q <output></output></span><input type="range" id="tq" min="0" max="30" value="20"></label>
   <label><span>Discard reads shorter than <output></output></span><input type="range" id="tl" min="20" max="100" value="36"></label>
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="tad" checked style="min-height:0;width:18px;height:18px"> Remove adapters & poly-G</label>
   <div class="row"><button class="pri" id="tv">Show after trimming</button></div></div>
   <div><div class="fig" style="min-height:300px"><svg id="fqp"></svg></div><div class="stats" id="fqs"></div><div class="verdict" id="fqv"></div>
   <details class="out" style="margin-top:10px;border:1px solid var(--line);border-radius:10px"><summary>Peek at 3 reads (FASTQ)</summary><pre id="fqr" style="font-size:12px"></pre></details></div></div>`;
  const L=100, NR=400, ADP='AGATCGGAAGAGCACACGTCTGAACTCCAGTCAC'; let after=false;
  const ins=R.$$('input[type=range]',el); ins.forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='tl'?' bp':i.id==='fqa'||i.id==='fqg'?'%':''); i.addEventListener('input',f); f();});
  const gen=()=>{ const rnd=R.rng(42), q0=+R.$('#fq0',el).value, dec=+R.$('#fqd',el).value, ad=+R.$('#fqa',el).value/100, pg=+R.$('#fqg',el).value/100; const reads=[];
    for(let r=0;r<NR;r++){ let s='',q=[]; const insert=rnd()<ad?Math.floor(40+rnd()*55):999; const polyg=rnd()<pg?Math.floor(55+rnd()*40):999;
      for(let i=0;i<L;i++){ let b='ACGT'[Math.floor(rnd()*4)], qq=q0-dec*Math.pow(i/L,2)-(i<3?3:0)+R.gauss(rnd)*2.2;
        if(i>=insert){ b=ADP[(i-insert)%ADP.length]; } if(i>=polyg){ b='G'; qq=Math.min(qq,10+rnd()*20); }
        qq=Math.max(2,Math.min(41,Math.round(qq))); s+=b; q.push(qq); }
      reads.push({s,q,insert,polyg}); } return reads; };
  const trim=(reads)=>{ const wq=+R.$('#tq',el).value, ml=+R.$('#tl',el).value, ad=R.$('#tad',el).checked; const out=[];
    reads.forEach(r=>{ let end=r.s.length; if(ad){ const k=r.s.indexOf(ADP.slice(0,12)); if(k>=0) end=Math.min(end,k); const m=r.s.match(/G{8,}$/); if(m) end=Math.min(end,m.index); }
      if(wq>0){ for(let i=0;i+4<=end;i++){ const avg=(r.q[i]+r.q[i+1]+r.q[i+2]+r.q[i+3])/4; if(avg<wq){ end=i; break; } } }
      if(end>=ml) out.push({s:r.s.slice(0,end),q:r.q.slice(0,end)}); }); return out; };
  const paint=()=>{ const raw=gen(); const reads=after?trim(raw):raw; const svg=R.$('#fqp',el), W=svg.parentNode.clientWidth||600, H=300, ml=46, mb=30;
    const x=i=>ml+i/(L)*(W-ml-10), y=q=>H-mb-(q/42)*(H-mb-12); let g='';
    [[0,20,'var(--T)'],[20,28,'var(--G)'],[28,42,'var(--A)']].forEach(([a,b,c])=>g+=`<rect x="${ml}" y="${y(b)}" width="${W-ml-10}" height="${y(a)-y(b)}" fill="${c}" opacity=".09"/>`);
    [0,10,20,30,40].forEach(q=>g+=`<text x="${ml-8}" y="${y(q)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${q}</text>`);
    const step=W<520?20:10; for(let i=0;i<=L;i+=step) g+=`<text x="${x(i)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${i||1}</text>`;
    g+=`<text x="${ml}" y="12" font-size="12.5" fill="var(--mute)">Per-position quality (box = 25–75%, line = median)</text>`;
    const bw=Math.max(2,(W-ml-10)/L*0.7);
    for(let i=0;i<L;i+=1){ const v=reads.filter(r=>r.q.length>i).map(r=>r.q[i]).sort((a,b)=>a-b); if(v.length<5) continue; const p=f=>v[Math.floor(f*(v.length-1))];
      g+=`<line x1="${x(i)}" x2="${x(i)}" y1="${y(p(.1))}" y2="${y(p(.9))}" stroke="var(--mute)" stroke-width="1"/><rect x="${x(i)-bw/2}" y="${y(p(.75))}" width="${bw}" height="${Math.max(1,y(p(.25))-y(p(.75)))}" fill="var(--C)" opacity=".75"/><line x1="${x(i)-bw/2}" x2="${x(i)+bw/2}" y1="${y(p(.5))}" y2="${y(p(.5))}" stroke="var(--ink)" stroke-width="1.5"/>`; }
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const bases=reads.reduce((a,r)=>a+r.s.length,0), meanQ=reads.reduce((a,r)=>a+r.q.reduce((x,y)=>x+y,0),0)/Math.max(1,bases), q30=reads.reduce((a,r)=>a+r.q.filter(q=>q>=30).length,0)/Math.max(1,bases);
    const adRaw=raw.filter(r=>r.s.includes(ADP.slice(0,12))).length/NR, adNow=reads.filter(r=>r.s.includes(ADP.slice(0,12))).length/Math.max(1,reads.length);
    R.$('#fqs',el).innerHTML=`<div class="stat"><b>${reads.length}</b><span>reads ${after?'kept':'raw'} of ${NR}</span></div><div class="stat"><b>${(bases/Math.max(1,reads.length)).toFixed(0)} bp</b><span>mean length</span></div><div class="stat"><b>${(q30*100).toFixed(1)}%</b><span>bases ≥ Q30</span></div><div class="stat"><b>${(adNow*100).toFixed(1)}%</b><span>reads with adapter</span></div>`;
    const v=R.$('#fqv',el); if(!after) v.innerHTML=q30<0.8?'<b>Raw data:</b> under 80% of bases are ≥Q30 — typical Illumina specs promise ≥75–85% for 2×150. Trimming will help, but check the run metrics too.':adRaw>0.05?`<b>Raw data:</b> ${(adRaw*100).toFixed(0)}% of reads run into the adapter (insert shorter than the read). Aligners will soft-clip it, but trimming is cleaner.`:'<b>Raw data:</b> looks healthy. Light trimming is enough.';
    else v.innerHTML=reads.length<NR*0.7?'<b>Too aggressive:</b> you are throwing away over 30% of reads. Lower the window quality or the minimum length.':'<b>Good balance:</b> adapters gone, low-quality tails removed and most reads kept.';
    R.$('#fqr',el).textContent=reads.slice(0,3).map((r,i)=>`@READ_${i+1} 1:N:0:ACGTACGT\n${r.s}\n+\n${r.q.map(q=>String.fromCharCode(q+33)).join('')}`).join('\n'); };
  R.$('#tv',el).onclick=e=>{after=!after; e.target.textContent=after?'Show raw reads':'Show after trimming'; paint();};
  ins.forEach(i=>i.addEventListener('input',paint)); R.$('#tad',el).onchange=paint;
  const ro=new ResizeObserver(paint); ro.observe(R.$('#fqp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'foundations', title:'NGS foundations', short:'NGS foundations', track:'Foundations', color:'var(--C)', level:'Beginner', time:'≈ 3 hours', hero:'techmap',
 tagline:'How sequencers turn DNA into reads, what is in a FASTQ file, and how to tell a good run from a bad one before you analyse anything.',
 overview:`<p>Every omics analysis in this course starts the same way: a biological molecule is converted into a <b>library</b>, read by an instrument, and written to disk as <b>reads with quality scores</b>. Decisions made here — read length, paired-end or single-end, depth, which platform — limit everything downstream. A variant caller cannot rescue a sample swap, and a perfect DESeq2 model cannot rescue a degraded library.</p>
 <p>This module walks the path from sample tube to clean FASTQ. The later modules (WGS, RNA-seq, ChIP/ATAC, single-cell) assume you are comfortable with it.</p>
 <div class="key"><b>Three numbers to know for any run:</b> read length (e.g. 2×150 bp), number of reads or bases (e.g. 400 M read pairs = 120 Gb), and the fraction of bases ≥ Q30 (e.g. 90%).</div>`,
 objectives:['Explain how first-, second- and third-generation sequencing differ and when to choose each','Describe each library-prep step and what goes wrong at it','Explain sequencing-by-synthesis and why quality drops along an Illumina read','Read a FASTQ record and convert Phred scores to error probabilities','Run FastQC, fastp and MultiQC and interpret the plots'],
 concepts:[
  {title:'Generations of sequencing',html:`<p><b>First generation — Sanger (1977).</b> Chain-terminating dideoxynucleotides stop DNA synthesis at every position; fragments are separated by capillary electrophoresis and the fluorescent terminator at each length gives the base. Reads are 700–1000 bp and extremely accurate, but one reaction reads one molecule population. It is still the gold standard to <i>confirm</i> a variant or check a plasmid.</p>
  <p><b>Second generation — massively parallel short reads.</b> Millions to billions of clonally amplified clusters are read at once. Illumina (sequencing-by-synthesis with reversible terminators) dominates; Ion Torrent detects the H⁺ released on incorporation; MGI/Complete Genomics DNBSEQ uses DNA nanoballs; Element AVITI uses avidity sequencing. Historical platforms were Roche 454 (pyrosequencing) and SOLiD (ligation). Reads are 50–300 bp and very accurate (≥ 99.9%) and cheap per base.</p>
  <p><b>Third generation — single molecules, long reads.</b> PacBio SMRT sequencing watches one polymerase in a zero-mode waveguide; circular consensus (HiFi) gives 15–25 kb reads at ≥ 99.9% accuracy. Oxford Nanopore threads DNA or RNA through a protein pore and decodes changes in ionic current; reads can exceed 100 kb, accuracy is ~99% with current chemistry, and base modifications (5mC, 6mA) are read directly.</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Need</th><th>Good choice</th><th>Why</th></tr></thead><tbody>
  <tr><td>Germline SNVs/indels, many samples</td><td>Illumina / DNBSEQ short reads</td><td>Lowest cost per accurate base</td></tr>
  <tr><td>Structural variants, repeats, phasing</td><td>PacBio HiFi or ONT</td><td>Reads span the repeat or breakpoint</td></tr>
  <tr><td>De novo genome assembly</td><td>HiFi (+ ONT ultra-long + Hi-C)</td><td>Contiguity from long reads, scaffolding from Hi-C</td></tr>
  <tr><td>Full-length transcript isoforms</td><td>PacBio Kinnex/Iso-Seq or ONT direct RNA</td><td>One read = one transcript</td></tr>
  <tr><td>Fast field or clinical turnaround</td><td>ONT MinION</td><td>Data stream in real time</td></tr>
  <tr><td>Confirm one variant</td><td>Sanger</td><td>Cheap, decisive, orthogonal</td></tr></tbody></table></div>`},
  {title:'Library preparation',anim:'libprep',caption:'Step through a typical DNA library prep. Press Step to move on yourself.',html:`<p>A library is a collection of DNA fragments wearing the right "adapters" for the instrument. For Illumina, each molecule needs <b>P5 and P7</b> sequences that hybridise to the flow-cell oligos, <b>sequencing primer sites</b> for read 1 and read 2, and <b>index</b> sequences that identify the sample once many libraries are pooled.</p>
  <ul><li><b>Insert size</b> is the length of genomic DNA between the adapters. If it is shorter than the read length, the read runs into the adapter ("read-through") — you'll see this in the lab below.</li>
  <li><b>PCR cycles</b> add bias toward GC-neutral, short fragments and create duplicates. PCR-free WGS libraries avoid this when enough input DNA is available.</li>
  <li><b>Unique dual indexes (UDIs)</b> — a unique i7 <i>and</i> i5 per sample — let you discard reads whose index combination is impossible, which protects against <i>index hopping</i> on patterned flow cells.</li>
  <li>Assay-specific preps add a capture or enrichment step: hybrid capture (exomes), immunoprecipitation (ChIP), Tn5 on native chromatin (ATAC), poly-A selection or rRNA depletion (RNA-seq), droplet barcoding (single-cell).</li></ul>`},
  {title:'Illumina sequencing-by-synthesis',anim:'sbs',caption:'Each cycle adds one fluorescent, reversibly-blocked nucleotide to every strand of every cluster. Drag the phasing sliders up and watch the cluster lose synchrony and the base quality fall.',html:`<p><b>Cluster generation.</b> Library molecules bind to the flow cell and are copied in place (bridge amplification, or exclusion amplification on patterned flow cells) into clusters of ~1000 identical copies, so the signal is bright enough to image.</p>
  <p><b>Sequencing.</b> Each cycle floods in all four nucleotides, each carrying a different dye and a 3′ block. The polymerase adds exactly one; the camera images; the dye and block are cleaved; repeat. Read 1 is followed by index reads and, for paired-end runs, a turnaround and read 2 from the other end of the same fragment.</p>
  <p><b>Why quality drops along a read.</b> In each cycle a few strands fail to extend (<i>phasing</i>) or extend twice (<i>pre-phasing</i>). The cluster's copies drift out of step, the colour becomes a mix, and the basecaller's confidence — the Phred score — decreases. That is why the last 20–30 bases of a 150 bp read often look worse, and why trimming the 3′ end helps.</p>
  <p><b>Two-colour chemistry</b> (NextSeq, NovaSeq): instead of four dyes, A = both channels, C and T one each, G = <i>dark</i>. A cluster that stops producing signal is called G — so failed reads end in long <b>poly-G</b> tails that you need to trim.</p>`},
  {title:'Long reads: PacBio HiFi and Nanopore',anim:'nanopore',caption:'A motor protein ratchets DNA through the pore one base at a time; the ~5 bases inside the pore set the current. A basecaller turns the squiggle back into sequence.',html:`<p><b>Oxford Nanopore.</b> The current through the pore depends on the few bases inside it (a k-mer), so each position gives a characteristic level. Neural-network basecallers (Dorado) translate the raw signal into bases and can call modified bases (5mC, 5hmC, 6mA) directly from the same signal. Errors are concentrated in homopolymers. Flow cells range from Flongle to MinION to PromethION.</p>
  <p><b>PacBio HiFi.</b> A circularised ("SMRTbell") molecule is read many times by one polymerase inside a zero-mode waveguide. The circular consensus of those passes is a HiFi read: 15–25 kb at Q30 or better. Kinetics of the polymerase also reveal 5mC in CpG context.</p>
  <h4>What changes in the analysis</h4><ul><li>Aligner: <code>minimap2</code> or <code>pbmm2</code> instead of BWA.</li><li>QC: read-length N50 and yield with <code>NanoPlot</code>/<code>pycoQC</code> rather than per-position quality.</li><li>New possibilities: haplotype phasing, SV calling (Sniffles2, pbsv), telomere-to-telomere assembly (hifiasm, Verkko), isoform discovery.</li></ul>`},
  {title:'FASTQ files and Phred quality',anim:'phred',caption:'Slide the quality score to see how many errors it implies.',html:`<p>A FASTQ record is four lines: an <b>@header</b>, the <b>sequence</b>, a <b>+</b> separator, and one <b>quality character per base</b>.</p>
  <pre class="readout" style="background:var(--codebg);padding:12px;border-radius:10px;font-size:13px">@A00123:45:HXXXXDSXY:1:1101:12345:1000 1:N:0:ACGTACGT+TGCATGCA
GATTACAGATTACAGGCATCTAGCATCGACTAGCTAGCATCGATCGA
+
FFFFFFFFFF:FFFFFF,FFFFFFFFFFFF:FFFFF:FFF:FFFFF,</pre>
  <p>The header encodes instrument, run, flow cell, lane, tile and x/y position, then read number (1 or 2), whether the read failed filter (Y/N), and the index sequence(s). Quality characters are Phred+33: <code>F</code> = 37, <code>:</code> = 25, <code>,</code> = 11. Modern Illumina instruments <i>bin</i> qualities into a few values to save space.</p>
  <p>Paired-end runs give two files, <code>_R1.fastq.gz</code> and <code>_R2.fastq.gz</code>, whose records are in the same order — never sort or filter one without the other.</p>`},
  {title:'Run metrics and demultiplexing',html:`<p>Before you look at reads, look at the run. The instrument software (Illumina SAV/BaseSpace, or <code>interop</code> on the command line) reports:</p>
  <div class="tbl"><table class="stack ref"><thead><tr><th>Metric</th><th>Healthy range</th><th>If it's off</th></tr></thead><tbody>
  <tr><td>% ≥ Q30</td><td>≥ 75–90% depending on read length</td><td>Chemistry, overloading, bubble or fluidics problem</td></tr>
  <tr><td>Cluster density / % occupied</td><td>Within platform spec</td><td>Over: mixed signals; under: wasted output</td></tr>
  <tr><td>% passing filter (PF)</td><td>≥ 70–80%</td><td>Overclustering, poor library</td></tr>
  <tr><td>Phasing / pre-phasing</td><td>&lt; 0.2% per cycle</td><td>Reagent or temperature issues</td></tr>
  <tr><td>% undetermined reads</td><td>&lt; 5–10%</td><td>Wrong index in samplesheet, i5 orientation</td></tr>
  <tr><td>% PhiX aligned</td><td>Matches spike-in</td><td>Low-diversity libraries (amplicons) need more PhiX</td></tr></tbody></table></div>
  <p><b>Demultiplexing</b> (<code>bcl-convert</code> or <code>bcl2fastq</code>) converts raw base calls (BCL) to per-sample FASTQ using the samplesheet's index sequences, typically allowing one mismatch. The most common real-world failure is a samplesheet error: swapped wells, the i5 index entered in the wrong orientation for the instrument, or a missing sample — showing up as a large "Undetermined" file.</p>`}
 ],
 workflow:{title:'From tube to analysis-ready FASTQ',steps:[
  {phase:'wet',name:'Sample & nucleic-acid QC',tools:'Qubit, TapeStation',in:'Tissue, cells, blood',out:'DNA (ng, DIN)',what:'Extract DNA or RNA and measure quantity (fluorometric, not just A260) and integrity (DIN for DNA, RIN for RNA). Degraded input gives short inserts and uneven coverage.',qc:'DIN ≥ 7 for WGS; RIN ≥ 7 for poly-A RNA-seq; A260/280 ≈ 1.8.'},
  {phase:'wet',name:'Library preparation',tools:'Illumina DNA Prep, NEBNext',in:'DNA (ng, DIN)',out:'Library',what:'Fragment, end-repair, A-tail, ligate adapters, add unique dual indexes by PCR, size-select.',qc:'Fragment size peak in target window; no adapter-dimer peak at ~120 bp.'},
  {phase:'wet',name:'Quantify, normalise & pool',tools:'qPCR (KAPA), TapeStation',in:'Library',out:'Pool (nM)',what:'qPCR counts only molecules with both adapters. Libraries are normalised to equal molarity and pooled so every sample gets its share of reads.',qc:'Pool molarity; expected reads per sample = total reads × fraction.'},
  {phase:'raw',name:'Sequence the run',tools:'NovaSeq X, NextSeq, MiSeq',in:'Pool (nM)',out:'BCL files',what:'Cluster generation then cycles of sequencing-by-synthesis. Real-time analysis writes base calls (BCL) and quality per cycle.',qc:'% ≥ Q30, % PF, cluster density, phasing.'},
  {phase:'raw',name:'Demultiplex',tools:'bcl-convert',in:'BCL files',out:'FASTQ per sample',what:'Assign reads to samples by their index sequences and write gzipped FASTQ files for R1, R2 (and index reads if needed, e.g. UMIs).',cmd:'bcl-convert --bcl-input-directory run/ \\\n  --output-directory fastq/ --sample-sheet SampleSheet.csv',qc:'% undetermined reads low; expected read count per sample.'},
  {phase:'qc',name:'Read QC report',tools:'FastQC, seqkit',in:'FASTQ per sample',out:'HTML QC reports',what:'Per-base quality, GC content, adapter content, overrepresented sequences and duplication for each file.',cmd:'fastqc -t 8 -o qc/ fastq/*.fastq.gz',qc:'Flags are guides: "fail" on duplication is normal for RNA-seq and amplicons.'},
  {phase:'pre',name:'Trim adapters & low quality',tools:'fastp, Cutadapt, Trimmomatic',in:'FASTQ per sample',out:'Trimmed FASTQ',what:'Remove adapter read-through, poly-G tails and low-quality 3′ ends; drop reads that become too short. fastp detects adapters automatically from paired-end overlap.',cmd:'fastp -i S1_R1.fq.gz -I S1_R2.fq.gz \\\n  -o S1_R1.trim.fq.gz -O S1_R2.trim.fq.gz \\\n  --detect_adapter_for_pe --trim_poly_g \\\n  --cut_right --cut_right_mean_quality 20 \\\n  --length_required 36 -w 8 \\\n  -j S1.fastp.json -h S1.fastp.html',qc:'Retain most reads (typically > 90%).'},
  {phase:'out',name:'Aggregate QC',tools:'MultiQC',in:'Trimmed FASTQ',out:'multiqc_report.html',what:'MultiQC collects FastQC, fastp (and later aligner, counting) logs from all samples into one interactive report so outliers stand out.',cmd:'multiqc qc/ trimmed/ -o multiqc/',qc:'Look for the one sample that looks different from the rest.'}]},
 codeIntro:'A minimal command-line QC session. Install the tools with <code>mamba create -n ngsqc -c bioconda -c conda-forge fastqc fastp multiqc seqkit</code>.',
 code:[
  {title:'Look inside a FASTQ file',lang:'bash',code:'# first two records (4 lines each)\nzcat S1_R1.fastq.gz | head -n 8\n\n# count reads: lines / 4\necho $(( $(zcat S1_R1.fastq.gz | wc -l) / 4 ))\n\n# fast summary for many files\nseqkit stats -a -T fastq/*.fastq.gz > read_stats.tsv',out:'file              format type num_seqs   sum_len       min_len avg_len max_len Q30(%)\nS1_R1.fastq.gz    FASTQ  DNA  24,512,330 3,701,361,830 35      151     151     91.2'},
  {title:'Run FastQC and fastp on every sample',lang:'bash',code:'mkdir -p qc trimmed\nfastqc -t 8 -o qc fastq/*.fastq.gz\n\nfor r1 in fastq/*_R1.fastq.gz; do\n  s=$(basename "$r1" _R1.fastq.gz)\n  fastp -i "$r1" -I "fastq/${s}_R2.fastq.gz" \\\n    -o "trimmed/${s}_R1.fq.gz" -O "trimmed/${s}_R2.fq.gz" \\\n    --detect_adapter_for_pe --trim_poly_g \\\n    --cut_right --cut_right_mean_quality 20 --length_required 36 \\\n    -w 8 -j "trimmed/${s}.fastp.json" -h "trimmed/${s}.fastp.html"\ndone\n\nmultiqc qc trimmed -o multiqc',note:'fastp\'s JSON is what MultiQC reads. Keep the reports: reviewers and core facilities ask for them.'},
  {title:'Read a quality string in Python',lang:'python',code:'qual = "FFFFFFFFFF:FFFFFF,FFFF"\nphred = [ord(c) - 33 for c in qual]\nerr = [10 ** (-q / 10) for q in phred]\nprint(phred[:12])\nprint(f"expected errors in read: {sum(err):.3f}")',out:'[37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 25, 37]\nexpected errors in read: 0.087'},
  {title:'Long-read QC',lang:'bash',code:'# Nanopore: basecall with Dorado, then summarise\ndorado basecaller sup pod5/ > calls.bam\nsamtools fastq calls.bam | gzip > reads.fastq.gz\nNanoPlot --fastq reads.fastq.gz -t 8 -o nanoplot/\n# report: read length N50, yield, mean Q'}],
 sim:'fastqLab', simTitle:'Lab: QC and trim a simulated run', simIntro:'These 400 simulated 100 bp reads behave like a real run. Make the run worse with the top sliders, then tune the trimming and switch to the "after" view. Aim to remove adapters and bad tails while keeping most reads.',
 sims:{fastqLab}, anims:{techmap,libprep,sbs,nanopore,phred},
 pitfalls:[
  {t:'Index hopping',d:'On patterned flow cells a small fraction of reads get the wrong index. Use unique dual indexes so impossible combinations are discarded — crucial for low-frequency variants and single-cell.'},
  {t:'Poly-G tails',d:'On two-colour instruments "no signal" reads as G. Trim with <code>--trim_poly_g</code>, or you will see spurious G-rich overrepresented sequences.'},
  {t:'Adapter read-through',d:'Inserts shorter than the read length put adapter sequence in the 3′ end. It inflates mismatches and breaks k-mer methods.'},
  {t:'Low-diversity libraries',d:'Amplicons and some single-cell index reads have the same base at every cluster, confusing the imaging. Spike in more PhiX or use dark-cycle-tolerant settings.'},
  {t:'Over-trimming',d:'Hard quality cut-offs (Q30 windows) throw away usable data. Aligners and variant callers already weigh base quality.'},
  {t:'Sample swaps',d:'Check sex (chrY reads), known SNP genotypes between related assays, and the samplesheet. Errors here are silent and fatal.'}],
 practice:{intro:'Sequencing is the one step you cannot redo cheaply once the sample is consumed. Almost every disaster downstream traces back to a decision taken before the flow cell was loaded, or to a QC plot nobody opened.',dos:['<b>Write the analysis plan before the library prep.</b> Decide the comparison, the number of biological replicates and the statistical test first; read depth and read length then follow from it rather than from a price list.','<b>Randomise samples across lanes, flow cells, extraction batches and days</b>, and record every one of those as a column in your sample sheet. A batch you did not record is a batch you cannot correct for.','<b>Use unique dual indexes (UDI) for anything where a low-frequency signal matters</b> — somatic variants, ctDNA, immunopeptidomics, metagenomic pathogen detection. Combinatorial indexes allow index hopping on patterned flow cells.','<b>Open the FastQC/MultiQC report for every sample, not the summary.</b> One failing library hiding in a 96-sample MultiQC overview is easy to miss and will show up later as an outlier you cannot explain.','<b>Keep the raw, untrimmed FASTQ</b> and the checksums. Everything else can be regenerated; this cannot.','<b>Record the exact instrument, chemistry, read length and kit version</b> in the metadata. Two-colour and four-colour Illumina chemistries differ in how they call G, and that shows up as a quality artefact.','<b>Check adapter content and over-represented sequences</b> before deciding whether to trim at all — modern aligners soft-clip, and aggressive trimming loses real signal.','<b>Estimate library complexity from a shallow run</b> before committing to deep sequencing. A low-complexity library sequenced deeply just buys duplicate reads.','<b>Include a positive and a negative control in every batch</b> — a known sample and a no-template blank — and sequence them, not just the experimental samples.','<b>Match the depth to the question</b>: ~30× for germline WGS, 100×+ for exomes, 500–1000× for somatic panels, 20–30 M read pairs for a bulk RNA-seq DE study. State the target depth and the achieved depth separately.'],donts:['<b>Don\'t trim on quality by default.</b> Hard quality trimming biases coverage toward high-quality regions, shortens reads unevenly, and for RNA-seq can distort quantification. Trim adapters; leave base quality to the aligner and variant caller.','<b>Don\'t use technical replicates as if they were biological replicates.</b> Re-sequencing the same library measures the sequencer, not the biology, and inflates degrees of freedom.','<b>Don\'t pool all of one condition on one lane.</b> Lane becomes condition, and no statistical method can separate them afterwards.','<b>Don\'t judge a run by the mean quality score alone.</b> Per-tile, per-position and per-sample patterns matter far more than a single number.','<b>Don\'t remove duplicates for amplicon, 16S or targeted panels</b> without thinking — in those protocols identical reads are expected, and deduplication destroys the signal. Use UMIs if you need to distinguish PCR from biological duplicates.','<b>Don\'t accept the default read length because it is on the quote.</b> Paired-end 150 is wasteful for small RNA and inadequate for de novo assembly or phasing.','<b>Don\'t let the core facility choose your reference genome, annotation version or aligner silently.</b> Ask, record it, and keep it fixed across a project.','<b>Don\'t ignore the undetermined-reads fraction.</b> A large one means an index problem, and the reads that got assigned may be wrong too.','<b>Don\'t re-use sample names that differ only by case or punctuation.</b> Half the pipelines in existence will silently treat <code>Sample_1</code> and <code>sample-1</code> as different, and the other half will collide them.','<b>Don\'t start the real analysis on a subset and then forget to re-run on the full data</b> — or worse, mix results from both.'],recovery:[{s:'Quality collapses after a fixed cycle number, in all samples',c:'A run-level problem: reagent exhaustion, a bubble, or over-clustering. It is the machine, not the library.',f:'Trim or exclude the affected cycles; if the drop is early, ask the facility to re-run. Document it — a truncated read length changes mappability and insert-size estimates.'},{s:'One tile or a patch of the flow cell is bad in the per-tile quality plot',c:'A bubble, debris or a fluidics problem.',f:'Filter reads from the affected tiles (<code>filterbytile.sh</code> in BBTools) rather than discarding the sample.'},{s:'High adapter content and a very short insert peak',c:'Over-fragmentation or too little input DNA, so the adapters read through into each other.',f:'Trim adapters with <code>fastp</code>/<code>cutadapt</code>, then check whether the remaining insert is long enough to be informative. If the modal insert is below the read length, the library is largely wasted.'},{s:'Duplicate rate above 30–40% in a WGS or RNA-seq library',c:'Low-complexity library: too little input material, over-amplification, or too many PCR cycles.',f:'Deduplicate and report the complexity-corrected depth. Do not sequence deeper on the same library — re-prep with more input and fewer cycles.'},{s:'GC bias: coverage drops in GC-rich and GC-poor regions',c:'PCR amplification bias during library prep, worse with some polymerases.',f:'Use a PCR-free protocol if input allows; otherwise apply GC bias correction in the coverage model and avoid interpreting coverage differences in extreme-GC regions.'},{s:'Over-represented sequences dominated by one sequence',c:'rRNA carry-over, an adapter dimer, a contaminating organism, or a highly expressed transcript (legitimate in RNA-seq).',f:'BLAST the sequence before acting. rRNA → improve depletion; adapter dimer → size-select; contaminant → check the whole batch for cross-contamination.'},{s:'A sample clusters with the wrong group in the first PCA',c:'A sample swap, a mislabelled tube, or a genuine outlier.',f:'Check genetic identity (common SNP genotypes from the reads, or <code>somalier</code>/<code>NGSCheckMate</code>) and sex-chromosome coverage before assuming biology. Swaps are more common than people expect.'},{s:'Undetermined reads are a large fraction of the run',c:'Wrong index sequences in the sample sheet, a reverse-complement convention mismatch, or index hopping.',f:'Re-demultiplex with the corrected sample sheet; check whether your instrument needs the i5 index reverse-complemented.'}],rules:'<b>The one rule that prevents most of this:</b> every sample sheet should carry sample ID, condition, biological replicate, extraction batch, library batch, lane and flow cell — recorded at the bench, not reconstructed later from file names.'},
 quiz:[
  {q:'A base has Phred quality 30. What is the probability it is wrong?',o:['1 in 30','1 in 100','1 in 1,000','1 in 10,000'],a:2,why:'P = 10^(−Q/10) = 10^−3, i.e. 1 in 1,000 (99.9% accuracy).'},
  {q:'Why does Illumina base quality usually fall toward the end of a read?',o:['The flow cell dries out','Strands in a cluster fall out of step (phasing and pre-phasing)','The polymerase runs out of nucleotides','The adapter blocks the camera'],a:1,why:'Each cycle a few copies lag or run ahead. The cluster becomes a mixture, and the colour call becomes less certain.'},
  {q:'Your 2×150 bp library has a median insert of 110 bp. What will you see in FastQC?',o:['Low GC content','Adapter content rising at the 3′ end of reads','More undetermined reads','Higher Q30'],a:1,why:'Reads longer than the insert run into the adapter on the far end; trim it before alignment.'},
  {q:'Which platform would you choose to resolve a 6 kb tandem repeat expansion?',o:['Sanger','Illumina 2×150','PacBio HiFi or Nanopore','Ion Torrent'],a:2,why:'Only reads longer than the repeat can span it with unique flanking sequence on both sides.'},
  {q:'On a NovaSeq, failed clusters often end in long runs of which base?',o:['A','C','G','T'],a:2,why:'Two-colour chemistry encodes G as no signal, so a dark cluster is called G.'},
  {q:'What does a large "Undetermined" FASTQ after demultiplexing most often indicate?',o:['Contamination with bacteria','An error in the samplesheet indexes (e.g. i5 orientation)','Too many PCR cycles','Low Q30'],a:1,why:'Reads whose indexes do not match any sample go to Undetermined; a mis-specified index is the usual cause.'}],
 resources:[
  {t:'Satam et al. 2023 — NGS technology review',u:'https://doi.org/10.3390/biology12070997',d:'sequencing generations and tools by analysis step'},
  {t:'WCS NGS course: data formats & QC, Unix',u:'https://github.com/WCSCourses/NGS_Bioinformatics_2025',d:'slides and practicals with solutions'},
  {t:'JHU computational genomics notebooks',u:'https://github.com/BenLangmead/comp-genomics-class',d:'how indexing and assembly algorithms work'},
  {t:'fastp documentation',u:'https://github.com/OpenGene/fastp',d:'all trimming and filtering options'},
  {t:'MultiQC',u:'https://docs.seqera.io/multiqc',d:'aggregate reports for 150+ tools'},
  {t:'Galaxy: quality control tutorial',u:'https://training.galaxyproject.org/training-material/topics/sequence-analysis/tutorials/quality-control/tutorial.html',d:'no installation needed'}]
});
})();
