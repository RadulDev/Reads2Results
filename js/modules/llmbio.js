/* Module: Foundation models & LLMs in biology */
(function(){
const R=window.R2R;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif', FM='JetBrains Mono, ui-monospace, monospace';

/* ---- hero: three families of model ---- */
function fmHero(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const draw=()=>{ const ph=Math.floor((t%12000)/3000);
    const L=['Pretrain on unlabelled biological data at scale','Sequence-centric: DNA, RNA and protein as token streams','Cell-centric: a cell’s expression profile as the input','Adapt to a task — probe the embeddings, or fine-tune'];
    let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">${L[ph]}</text>`;
    const rnd=R.rng(31);
    if(ph===0){ const srcs=[['UniProt / BFD','~10⁹ protein sequences'],['genomes','~10¹² bases'],['single-cell atlases','~10⁸ cells'],['literature','~10⁷ papers']];
      srcs.forEach(([n,d],i)=>{ const y=88+i*52; g+=`<rect x="100" y="${y}" width="200" height="38" rx="9" fill="var(--panel2)" stroke="var(--line)"/><text x="200" y="${y+24}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${n}</text><text x="320" y="${y+24}" font-size="12.5" fill="var(--mute)">${d}</text>`;
        g+=`<path d="M300,${y+19} L${560-i*0},${y+19}" stroke="var(--line)" stroke-dasharray="3 3"/>`; });
      g+=`<rect x="560" y="120" width="150" height="130" rx="14" fill="var(--A)" opacity=".25" stroke="var(--A)"/><text x="635" y="180" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">pretrained</text><text x="635" y="202" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">model</text>`;
      g+=`<text x="100" y="330" font-size="12.5" fill="var(--mute)">self-supervised objectives: masked tokens, next token, or contrastive alignment — no labels required</text>`; }
    if(ph===1){ 'MKTAYIAKQR'.split('').forEach((a,i)=>{ const x=120+i*56; g+=`<rect x="${x}" y="120" width="46" height="40" rx="7" fill="var(--C)" opacity=".75"/><text x="${x+23}" y="${147}" text-anchor="middle" font-family="${FM}" font-size="17" fill="#fff">${a}</text>`;
        g+=`<line x1="${x+23}" y1="160" x2="${x+23}" y2="196" stroke="var(--line)"/>`;
        for(let k=0;k<5;k++) g+=`<rect x="${x+6}" y="${200+k*12}" width="34" height="8" rx="3" fill="var(--A)" opacity="${0.25+rnd()*0.7}"/>`; });
      g+=`<text x="120" y="296" font-size="12.5" fill="var(--mute)">tokens → contextual embeddings. Tokenisation varies: single nucleotides, k-mers, byte-pair encoding, codons</text>`;
      g+=`<text x="120" y="320" font-size="12.5" fill="var(--mute)">architectures: transformer encoders and decoders, state-space models (Mamba), long-convolution models (Hyena)</text>`; }
    if(ph===2){ for(let i=0;i<9;i++){ const x=130+i*40; const h=20+rnd()*90; g+=`<rect x="${x}" y="${210-h}" width="28" height="${h}" rx="4" fill="var(--T)" opacity=".8"/>`; }
      g+=`<text x="130" y="236" font-size="12" fill="var(--mute)">one cell's expression vector</text>`;
      g+=`<path d="M510,180 L560,180" stroke="var(--line)" stroke-width="2"/>`;
      g+=`<rect x="560" y="130" width="150" height="100" rx="14" fill="var(--T)" opacity=".2" stroke="var(--T)"/><text x="635" y="176" text-anchor="middle" font-size="13" fill="var(--ink)">cell embedding</text><text x="635" y="198" text-anchor="middle" font-size="12" fill="var(--mute)">rank- or value-encoded</text>`;
      g+=`<text x="130" y="296" font-size="12.5" fill="var(--mute)">genes as tokens, cells as sequences — ordering by expression rank is a common encoding</text>`; }
    if(ph===3){ const opts=[['frozen embeddings + linear probe','cheap, strong baseline, no forgetting','var(--C)'],['LoRA / adapters','few trainable parameters, fits on one GPU','var(--A)'],['full fine-tuning','most capacity, most data and compute needed','var(--T)'],['prompting / in-context','no training; works for text, rarely for sequence tasks','var(--mute)']];
      opts.forEach(([n,d,c],i)=>{ const y=88+i*54; g+=`<rect x="110" y="${y}" width="250" height="40" rx="9" fill="${c}" opacity=".2" stroke="${c}"/><text x="235" y="${y+25}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink)">${n}</text><text x="380" y="${y+25}" font-size="12.5" fill="var(--mute)">${d}</text>`; }); }
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- model landscape ---- */
function landscape(el){
  const svg=stage(el,'0 0 800 300',260); let cur=0;
  const K=[['Protein language models','Trained on hundreds of millions of protein sequences with masked-token objectives. Embeddings capture structure and function well enough for zero-shot variant-effect prediction, remote homology detection and function transfer. Examples: the ESM family, ProtT5/ProtTrans, ProGen for generation, and structure-aware variants.','var(--C)'],
   ['DNA / genome models','Trained on genomes, with the long-context problem front and centre: regulatory relationships span tens of kilobases. Transformers (DNABERT-2, Nucleotide Transformer), long-convolution and state-space models (HyenaDNA, Evo, Caduceus) and supervised regulatory models (Enformer, Borzoi) occupy different points on that trade-off.','var(--A)'],
   ['RNA models','Smaller field: structure and function prediction from RNA sequence (RNA-FM, RiNALMo), plus specialised models for splicing (SpliceAI) and translation. Reference data is scarcer than for proteins.','var(--G)'],
   ['Single-cell / cell models','Pretrained on tens of millions of cells: Geneformer, scGPT, scFoundation, UCE and successors. Used for cell-type annotation, batch integration, gene-network inference and perturbation prediction. Independent benchmarks have repeatedly found simpler, well-tuned methods competitive on several of these tasks — treat headline claims as hypotheses to test on your own data.','var(--T)'],
   ['Multi-omics & multimodal','Models that align layers — expression with chromatin, sequence with structure, images with transcriptomes — using contrastive alignment or cross-modal attention, often to impute a missing modality.','#8b5cf6'],
   ['Text LLMs and agents','General-purpose models applied to literature synthesis, code generation, data extraction and tool-using agents. Useful and fluent; they also fabricate citations and results, so outputs need provenance and verification like any other untrusted source.','var(--mute)']];
  const bar=R.h(`<div class="filters">${K.map((k,i)=>`<button data-i="${i}" class="${i?'':'on'}">${['protein','DNA','RNA','single-cell','multimodal','text'][i]}</button>`).join('')}</div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const draw=()=>{ const k=K[cur], c=k[2]; const rnd=R.rng(3+cur*13);
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="${c}">${k[0]}</text>`;
    const tasks=[['zero-shot prediction',[0.8,0.55,0.4,0.3,0.35,0.15]],['annotation / classification',[0.85,0.7,0.5,0.75,0.6,0.4]],['generation / design',[0.75,0.4,0.3,0.2,0.3,0.8]],['imputation across modalities',[0.2,0.3,0.25,0.6,0.85,0.1]],['literature & code',[0.05,0.05,0.05,0.05,0.1,0.95]]];
    tasks.forEach(([n,vals],i)=>{ const y=78+i*40; const v=vals[cur];
      g+=`<text x="300" y="${y+14}" text-anchor="end" font-size="12.5" fill="var(--ink)">${n}</text>`;
      g+=`<rect x="312" y="${y}" width="340" height="18" rx="5" fill="var(--panel2)"/><rect x="312" y="${y}" width="${v*340}" height="18" rx="5" fill="${c}" opacity=".85"/>`; });
    g+=`<text x="312" y="292" font-size="11.5" fill="var(--mute)">illustrative suitability by task — not benchmark numbers</text>`;
    svg.innerHTML=g; cap.innerHTML=`<b>${k[0]}.</b> ${k[1]}`; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; cur=+b.dataset.i; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: homology-aware splitting ---- */
function splitLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Sequences <output></output></span><input type="range" id="ln" min="200" max="3000" step="100" value="1200"></label>
   <label><span>Homologous families <output></output></span><input type="range" id="lf" min="4" max="120" step="2" value="30"></label>
   <label><span>How much of the label is family identity <output></output></span><input type="range" id="lb" min="0" max="100" value="70"></label>
   <label><span>Genuinely generalisable signal <output></output></span><input type="range" id="lg" min="0" max="100" value="35"></label>
   <label><span>Label noise <output></output></span><input type="range" id="lz" min="0" max="40" value="10"></label>
   <button id="lr">Resample</button>
   <p class="note">An embedding model that encodes family identity strongly (as real sequence models do) plus a weaker generalisable feature. The same model and data, evaluated two ways.</p></div>
   <div><div class="fig" style="min-height:280px"><svg id="lp"></svg></div><div class="stats" id="lst"></div><div class="verdict" id="lvv"></div></div></div>`;
  R.$$('input[type=range]',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value+(i.id==='lb'||i.id==='lg'||i.id==='lz'?'%':''); i.addEventListener('input',f); f();});
  let seed=5;
  const paint=()=>{ const N=+R.$('#ln',el).value, F=+R.$('#lf',el).value, famW=+R.$('#lb',el).value/100, sigW=+R.$('#lg',el).value/100, noise=+R.$('#lz',el).value/100;
    const rnd=R.rng(seed*73);
    const famEffect=[]; for(let f=0;f<F;f++) famEffect.push(R.gauss(rnd));
    const seqs=[];
    for(let i=0;i<N;i++){ const f=Math.floor(rnd()*F); const x=R.gauss(rnd);
      const logit=famW*2.2*famEffect[f]+sigW*2.2*x+R.gauss(rnd)*noise*3;
      seqs.push({f,x,fam:famEffect[f],y:logit>0?1:0,
        /* embedding: family coordinate dominates, plus a noisy view of x */
        e:[famEffect[f]*3+R.gauss(rnd)*0.25, x+R.gauss(rnd)*0.35]}); }
    const knn=(train,test,k=15)=>{ let correct=0;
      test.forEach(q=>{ const ds=train.map(t=>({d:(t.e[0]-q.e[0])**2+(t.e[1]-q.e[1])**2,y:t.y}));
        ds.sort((a,b)=>a.d-b.d); let s=0; for(let i=0;i<Math.min(k,ds.length);i++) s+=ds[i].y;
        const pred=s/Math.min(k,ds.length)>0.5?1:0; if(pred===q.y) correct++; });
      return test.length?correct/test.length:0; };
    /* random split */
    const idx=seqs.map((_,i)=>i); for(let i=idx.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [idx[i],idx[j]]=[idx[j],idx[i]]; }
    const cut=Math.floor(N*0.7);
    const trR=idx.slice(0,cut).map(i=>seqs[i]), teR=idx.slice(cut).map(i=>seqs[i]);
    const accRandom=knn(trR,teR);
    /* clustered split: whole families held out */
    const fams=[...Array(F).keys()]; for(let i=fams.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [fams[i],fams[j]]=[fams[j],fams[i]]; }
    const testFams=new Set(fams.slice(0,Math.max(1,Math.round(F*0.3))));
    const trC=seqs.filter(s=>!testFams.has(s.f)), teC=seqs.filter(s=>testFams.has(s.f));
    const accCluster=teC.length?knn(trC,teC):NaN;
    /* majority-class and single-feature baselines on the clustered split */
    const maj=Math.max(teC.filter(s=>s.y===1).length,teC.filter(s=>s.y===0).length)/Math.max(1,teC.length);
    const thrAcc=(()=>{ let best=0; for(let t=-3;t<=3;t+=0.1){ let c=0; teC.forEach(s=>{ if((s.x>t?1:0)===s.y) c++; }); best=Math.max(best,c/Math.max(1,teC.length)); } return best; })();
    const svg=R.$('#lp',el), W=svg.parentNode.clientWidth||520, H=280;
    const xs=seqs.map(s=>s.e[0]), ys=seqs.map(s=>s.e[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const X=v=>56+(v-x0)/((x1-x0)||1)*(W*0.52), Y=v=>180-(v-y0)/((y1-y0)||1)*150;
    let g=`<text x="16" y="14" font-size="12" fill="var(--mute)">embedding space · colour = label · outlined = held-out family</text>`;
    seqs.forEach(s=>{ const held=testFams.has(s.f);
      g+=`<circle cx="${X(s.e[0]).toFixed(1)}" cy="${Y(s.e[1]).toFixed(1)}" r="${held?3:2.2}" fill="${s.y?'var(--A)':'var(--C)'}" opacity="${held?0.95:0.35}" ${held?'stroke="var(--ink)" stroke-width="0.7"':''}/>`; });
    g+=`<text x="56" y="202" font-size="11.5" fill="var(--mute)">family coordinate →</text>`;
    const bx=W*0.52+96, bw=W-bx-30;
    g+=`<text x="${bx}" y="34" font-size="12" fill="var(--mute)">test accuracy</text>`;
    [['random split',accRandom,'var(--T)'],['held-out families',accCluster,'var(--A)'],['single-feature baseline',thrAcc,'var(--mute)'],['majority class',maj,'var(--line)']].forEach(([n,v,c],i)=>{ const y=58+i*46;
      g+=`<text x="${bx}" y="${y}" font-size="11.5" fill="var(--ink)">${n}</text><rect x="${bx}" y="${y+6}" width="${Math.max(2,(v-0.4)/0.6*bw)}" height="16" rx="4" fill="${c}"/><text x="${bx+Math.max(2,(v-0.4)/0.6*bw)+8}" y="${y+19}" font-size="12" font-weight="700" fill="${c}">${(v*100).toFixed(0)}%</text>`; });
    g+=`<text x="${bx}" y="252" font-size="11" fill="var(--mute)">bars start at 50% (chance)</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    R.$('#lst',el).innerHTML=`<div class="stat"><b>${(accRandom*100).toFixed(0)}%</b><span>random split</span></div><div class="stat"><b>${(accCluster*100).toFixed(0)}%</b><span>held-out families</span></div><div class="stat"><b>${((accRandom-accCluster)*100).toFixed(0)} pp</b><span>inflation from leakage</span></div><div class="stat"><b>${(thrAcc*100).toFixed(0)}%</b><span>one-feature baseline</span></div>`;
    let v='';
    if(accRandom-accCluster>0.08) v+=`<b>The random split overstates performance by ${((accRandom-accCluster)*100).toFixed(0)} percentage points.</b> Homologues of every test sequence sit in the training set, so the model can retrieve the answer from family identity rather than learning anything that transfers. This is the dominant evaluation error in biological sequence machine learning, and it is why serious benchmarks split by sequence identity (CD-HIT or MMseqs2 clustering at 30% or less), by structural family, or by time. `;
    if(accCluster<=thrAcc+0.02) v+=`<b>And on the honest split the model does not beat a single hand-chosen feature</b> (${(thrAcc*100).toFixed(0)}%). Always run that comparison: a strong simple baseline is the cheapest way to find out whether a foundation model is adding anything on your task. `;
    if(famW<0.3) v+='With little family-driven label structure there is little to leak, and the two splits agree — which is also why some tasks genuinely are easy and some benchmarks look deceptively healthy. ';
    if(noise>0.25) v+='High label noise caps both numbers; no model can exceed the information in the labels. ';
    v+='<b>Related leaks to check for:</b> test sequences homologous to the <i>pretraining</i> corpus (not just the fine-tuning set), structures already in the PDB, variants already in ClinVar used to train the predictor you are benchmarking against, and cells from the same donor or batch split across train and test.';
    R.$('#lvv',el).innerHTML=v; };
  let dbt; const deb=()=>{clearTimeout(dbt);dbt=setTimeout(paint,140);};
  R.$$('input',el).forEach(i=>i.addEventListener('input',deb)); R.$('#lr',el).onclick=()=>{seed++;paint();};
  const ro=new ResizeObserver(paint); ro.observe(R.$('#lp',el).parentNode); R.onCleanup(()=>{ro.disconnect();clearTimeout(dbt);});
}

R.register({
 id:'llmbio', title:'Foundation models & LLMs in biology', short:'Foundation models', track:'AI & modelling', color:'var(--C)', level:'Advanced', time:'≈ 4 hours', hero:'fmHero',
 tagline:'What pretrained models can and cannot do for biology: sequence-centric, cell-centric and multimodal paradigms; tokenisation and architectures; embeddings, probing, LoRA and full fine-tuning; honest evaluation; and where text LLMs fit.',
 overview:`<p>A foundation model is pretrained with self-supervision on a large unlabelled corpus and then adapted to many downstream tasks. In biology the corpora are protein sequences, genomes, single-cell atlases and the literature, and the surveys of the field organise it into three paradigms: <b>sequence-centric</b>, <b>cell-centric</b> and <b>multi-omics</b>. The appeal is concrete — labelled biological data is scarce and expensive, unlabelled data is abundant.</p>
 <p>This module covers how these models are built, how to adapt them, and — at greater length than most introductions — how to evaluate them. The recurring result across independent benchmarks is that performance depends enormously on how data is split and on whether a well-tuned simple baseline was tried. The lab makes that failure mode impossible to miss.</p>`,
 objectives:['Distinguish sequence-centric, cell-centric and multimodal models','Explain tokenisation, architecture and context-length trade-offs','Choose between frozen embeddings, LoRA and full fine-tuning','Design homology- or batch-aware evaluation splits','Compare any model against a strong simple baseline','Use text LLMs and agents with provenance and verification'],
 concepts:[
  {title:'Three paradigms',anim:'landscape',caption:'Six families of model and the tasks each is actually good at. The bars are orientation, not benchmark results.',html:`<ul><li><b>Sequence-centric</b> — DNA, RNA and protein as token streams. Pretraining is masked-token or next-token prediction over very large sequence corpora. Downstream: variant effect, function annotation, structure, regulatory activity, design.</li>
  <li><b>Cell-centric</b> — a cell's expression profile as the input, genes as tokens. Encodings are <i>rank-based</i> (order genes by expression, as Geneformer does) or <i>value-based</i> (binned or continuous expression). Downstream: cell-type annotation, integration, gene-network inference, perturbation response.</li>
  <li><b>Multi-omics and multimodal</b> — align layers in a shared representation space (contrastive alignment) or predict across them (cross-modal attention), typically to impute a missing modality or to transfer labels between assays.</li>
  <li><b>Text LLMs</b> sit outside this taxonomy: general models applied to literature, code, data extraction and agentic workflows.</li></ul>`},
  {title:'Tokenisation, architecture and context',html:`<ul><li><b>Tokenisation</b> determines what the model can represent. Options include single nucleotides or amino acids, overlapping or non-overlapping <b>k-mers</b>, <b>byte-pair encoding</b> learned from the corpus, and <b>codons</b> for coding sequence. Each trades resolution against sequence length: single-base tokens keep resolution and blow up context length; k-mers compress but blur positions, and overlapping k-mers leak information between adjacent tokens.</li>
  <li><b>Architecture</b>: encoder-only transformers for representation and classification; decoder-only for generation; <b>state-space models</b> (Mamba) and <b>long-convolution</b> architectures (Hyena) because attention is quadratic in sequence length and genomes are long. Supervised long-range models such as Enformer and Borzoi take a different route — large receptive fields trained directly on regulatory read-outs.</li>
  <li><b>Context length is the central genomics constraint</b>: enhancers act over tens to hundreds of kilobases, so a model with a two-kilobase window cannot represent the regulatory relationship you care about, however well it is trained.</li>
  <li><b>Pretraining objectives</b>: masked-language modelling, causal language modelling, span corruption, contrastive learning across modalities, and structure-aware objectives for proteins.</li>
  <li><b>Scale is not free</b>: the practical constraints are GPU memory, inference cost at genome scale, and the fact that the best model for a task is frequently not the largest.</li></ul>`},
  {title:'Adapting a model to your task',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Method</th><th>Trains</th><th>Use when</th></tr></thead><tbody>
  <tr><td>Frozen embeddings + linear probe</td><td>A classifier head only</td><td>Always try this first. Cheap, reproducible, no forgetting, and a fair test of what the representation contains</td></tr>
  <tr><td>LoRA / QLoRA</td><td>Low-rank adapters, a small fraction of parameters</td><td>Limited compute; several tasks sharing one base model; the practical default for fine-tuning</td></tr>
  <tr><td>Adapters / prefix tuning</td><td>Small inserted modules</td><td>Multi-task settings where you want to swap task modules</td></tr>
  <tr><td>Full fine-tuning</td><td>Everything</td><td>Plenty of labelled data and compute; expect catastrophic forgetting and version sprawl</td></tr>
  <tr><td>In-context / prompting</td><td>Nothing</td><td>Text models; rarely effective for sequence or expression tasks</td></tr></tbody></table></div>
  <ul><li><b>Practical notes</b>: freeze early layers first; use a lower learning rate for pretrained weights than for a new head; watch for overfitting within a single epoch on small labelled sets; and keep a fixed random seed plus a logged environment, because these results are notoriously sensitive to both.</li>
  <li><b>Class imbalance</b> is endemic in biology (pathogenic variants, active compounds, rare cell types). Handle it in the loss or the sampling, and report metrics that survive imbalance — precision–recall AUC, MCC — not accuracy.</li>
  <li><b>Embeddings as features</b> in a classical model (gradient boosting, logistic regression) is often the strongest cost-adjusted option, and the easiest to interrogate.</li></ul>`},
  {title:'Evaluation is where most claims fail',html:`<p>The single most consequential choice is how the data is split.</p>
  <ul><li><b>Homology leakage</b>: a random split puts homologues of every test sequence into training, so the model can retrieve rather than generalise. Proper splits cluster by sequence identity (MMseqs2 or CD-HIT at ≤30%), by structural family (CATH/Pfam), or by time. The lab quantifies the inflation.</li>
  <li><b>Pretraining contamination</b>: your test sequences may be in the pretraining corpus. For a model trained on UniProt or the PDB, almost any natural sequence is. This cannot always be fixed, but it must be stated — and it makes "zero-shot" claims on well-studied proteins hard to interpret.</li>
  <li><b>Label circularity</b>: benchmarks of variant-effect predictors against ClinVar are confounded when the predictor, or its training data, contributed to those annotations.</li>
  <li><b>Batch and donor leakage</b> in single-cell work: splitting cells randomly puts cells from the same donor and the same 10x run on both sides. Split by donor or sample.</li>
  <li><b>Baselines, always</b>: a BLAST nearest-neighbour transfer for protein function, a position-weight matrix for motifs, a logistic regression on k-mer counts, a well-tuned gradient boosting model on engineered features, or scVI/Harmony for single-cell integration. Independent benchmarks of single-cell foundation models have repeatedly found such baselines competitive or better on several standard tasks.</li>
  <li><b>Report variance</b>: several seeds, confidence intervals, and the same split protocol for every method compared.</li>
  <li><b>Benchmarks to use rather than invent</b>: ProteinGym for variant effects, CASP/CAMEO for structure, BEND and the Genomics Benchmarks for DNA models, scEval and the Open Problems framework for single-cell tasks.</li></ul>
  <div class="key">If a model cannot beat a tuned baseline on a leakage-free split, it has not been shown to help on your task — whatever it achieves on a public leaderboard.</div>`},
  {title:'What these models are genuinely good at',html:`<ul><li><b>Zero-shot variant effect from protein language models</b>: the likelihood a model assigns to a mutated sequence correlates with fitness effects, without task-specific training. This is a real, repeatedly validated capability — and it measures evolutionary constraint, which is not the same as clinical pathogenicity or molecular mechanism.</li>
  <li><b>Remote homology and function transfer</b> where sequence identity is too low for alignment-based search; structure search (Foldseek) is complementary.</li>
  <li><b>Representation for small-data tasks</b>: when you have a few hundred labelled examples, a frozen embedding plus a simple head routinely beats training from scratch.</li>
  <li><b>Generation and design</b>: protein sequence generation conditioned on family or function; combined with structure-based design tools for binders and enzymes. Generated sequences need experimental validation — in-silico metrics are weak proxies.</li>
  <li><b>Regulatory prediction</b> from supervised long-range models, with the caveat that these models predict assay read-outs and transfer imperfectly to unseen cell types or to the effect of individual variants.</li>
  <li><b>Where evidence is weaker</b>: perturbation response prediction (see the virtual-cell module), cross-cell-type generalisation, and anything requiring causal rather than correlational structure.</li></ul>`},
  {title:'Text LLMs and agents in a research workflow',html:`<ul><li><b>Useful</b>: drafting and refactoring analysis code, extracting structured data from papers and reports, summarising a literature set you have already selected, explaining unfamiliar methods, and orchestrating tool calls in an agentic pipeline.</li>
  <li><b>Fabrication is the central risk.</b> Models produce plausible citations, statistics and gene–disease relationships that do not exist. Every factual claim needs a retrievable source, and retrieval-augmented setups should expose the retrieved passage, not just the answer.</li>
  <li><b>Code is easier to verify than prose</b>: it either runs and reproduces a known result, or it does not. Treat generated analysis code as you would a collaborator's — read it, test it on data with a known answer.</li>
  <li><b>Reproducibility</b>: pin model versions and record prompts. Model behaviour changes between releases, so an undated "we used an LLM" is not a method.</li>
  <li><b>Data governance</b>: patient data, unpublished results and controlled-access genomic data should not be pasted into third-party services without an agreement that permits it.</li>
  <li><b>Benchmarks for scientific reasoning</b> are young and improving; be sceptical of both strong claims and blanket dismissals.</li></ul>`}
 ],
 workflow:{title:'Using a foundation model responsibly',steps:[
  {phase:'pre',name:'Define the task and the baseline',tools:'—',in:'Question',out:'Task spec + baseline',what:'Write down the baseline you must beat before touching a model. BLAST transfer, a PWM, logistic regression on k-mers, scVI.'},
  {phase:'pre',name:'Build a leakage-free split',tools:'MMseqs2, CD-HIT, donor/time splits',in:'Labelled data',out:'Train/val/test',what:'Cluster by identity, hold out whole families, donors or time periods — then never touch the test set again.',cmd:'mmseqs easy-cluster seqs.fasta clu tmp --min-seq-id 0.3 -c 0.8 --cov-mode 1\n# assign whole clusters to train/val/test so no homologue crosses the split'},
  {phase:'pre',name:'Check pretraining contamination',tools:'corpus search, release dates',in:'Test set',out:'Contamination statement',what:'Are test sequences, structures or cells plausibly in the pretraining corpus? Say so explicitly.'},
  {phase:'core',name:'Extract embeddings first',tools:'ESM, Geneformer, scGPT, HF transformers',in:'Sequences/cells',out:'Embeddings',what:'Frozen representation plus a linear probe is the cheapest honest test of what the model knows.',cmd:'python -c "\nimport torch, esm\nmodel, alphabet = esm.pretrained.esm2_t33_650M_UR50D()\nmodel.eval()\nbc = alphabet.get_batch_converter()\n_, _, toks = bc([(\'p1\', \'MKTAYIAKQRQISFVKSHFSRQ\')])\nwith torch.no_grad():\n    out = model(toks, repr_layers=[33])\nemb = out[\'representations\'][33].mean(1)\nprint(emb.shape)\n"'},
  {phase:'core',name:'Probe, then adapt if justified',tools:'scikit-learn, PEFT/LoRA',in:'Embeddings',out:'Model',what:'Linear probe → LoRA → full fine-tuning, stopping as soon as the gain stops justifying the cost.',cmd:'python -c "\nfrom peft import LoraConfig, get_peft_model\ncfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05, target_modules=[\'query\',\'value\'])\n# model = get_peft_model(base_model, cfg); model.print_trainable_parameters()\n"'},
  {phase:'qc',name:'Compare on identical splits',tools:'the same CV protocol for everything',in:'All methods',out:'Comparison',what:'Baseline, probe and fine-tuned model on the same folds, several seeds, with intervals.'},
  {phase:'qc',name:'Stress-test generalisation',tools:'out-of-distribution sets, ablations',in:'Model',out:'Robustness report',what:'Distant homologues, a different organism, a new donor or batch, shuffled-label controls.'},
  {phase:'down',name:'Interpret cautiously',tools:'attention/attribution with scepticism, probing tasks',in:'Model',out:'Interpretation',what:'Attention maps are not explanations; prefer designed probing tasks and in-silico mutagenesis with proper controls.'},
  {phase:'out',name:'Report and release',tools:'model cards, pinned versions',in:'Results',out:'Publication',what:'Model and checkpoint versions, split protocol, contamination statement, baselines, seeds, compute used, and code.'}]},
 codeIntro:'Clustered splits, frozen-embedding probes, LoRA fine-tuning, and the zero-shot scoring that protein language models do well.',
 code:[
  {title:'Split by homology, not at random',lang:'bash',code:'# cluster at 30% identity so no homologue crosses the split\nmmseqs easy-cluster proteins.fasta clu tmp --min-seq-id 0.3 -c 0.8 --cov-mode 1\n\npython - <<\x27PY\x27\nimport pandas as pd, numpy as np\nclu = pd.read_csv("clu_cluster.tsv", sep="\\t", names=["rep", "member"])\nreps = clu.rep.unique()\nrng = np.random.default_rng(0); rng.shuffle(reps)\nn = len(reps); train, val, test = np.split(reps, [int(.7*n), int(.85*n)])\nsplit = {m: ("train" if r in set(train) else "val" if r in set(val) else "test")\n         for r, m in clu.itertuples(index=False)}\npd.Series(split, name="split").to_csv("splits.csv")\nprint(pd.Series(split).value_counts())\nPY\n\n# sanity check: maximum identity between any test and any train sequence\nmmseqs easy-search test.fasta train.fasta ident.tsv tmp --format-output "query,target,fident"\nawk \x27{if ($3 > m) m = $3} END {print "max test-train identity:", m}\x27 ident.tsv',note:'Run that last check and put the number in the paper. It is the single most informative line about whether a result will generalise.'},
  {title:'Frozen embeddings and a linear probe',lang:'python',code:'import torch, esm, numpy as np, pandas as pd\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import roc_auc_score, average_precision_score\n\nmodel, alphabet = esm.pretrained.esm2_t33_650M_UR50D()\nmodel.eval().cuda()\nbatch_converter = alphabet.get_batch_converter()\n\ndef embed(seqs, bs=8):\n    out = []\n    for i in range(0, len(seqs), bs):\n        _, _, toks = batch_converter([(f"s{j}", s[:1022]) for j, s in enumerate(seqs[i:i+bs])])\n        with torch.no_grad():\n            r = model(toks.cuda(), repr_layers=[33])["representations"][33]\n        mask = (toks != alphabet.padding_idx).unsqueeze(-1).cuda()\n        out.append(((r * mask).sum(1) / mask.sum(1)).cpu().numpy())\n    return np.vstack(out)\n\nd = pd.read_csv("data.csv").merge(pd.read_csv("splits.csv", names=["id", "split"]), on="id")\nX = {s: embed(d.query("split == @s").sequence.tolist()) for s in ("train", "test")}\ny = {s: d.query("split == @s").label.values for s in ("train", "test")}\n\nclf = LogisticRegression(max_iter=5000, C=1.0).fit(X["train"], y["train"])\np = clf.predict_proba(X["test"])[:, 1]\nprint(f"probe  AUROC {roc_auc_score(y[\'test\'], p):.3f}  AUPRC {average_precision_score(y[\'test\'], p):.3f}")\n\n# the baseline that decides whether any of this was worth it\nfrom sklearn.feature_extraction.text import CountVectorizer\nfrom sklearn.pipeline import make_pipeline\nkmer = make_pipeline(CountVectorizer(analyzer="char", ngram_range=(3, 3)),\n                     LogisticRegression(max_iter=5000))\nkmer.fit(d.query("split == \'train\'").sequence, y["train"])\npb = kmer.predict_proba(d.query("split == \'test\'").sequence)[:, 1]\nprint(f"3-mer  AUROC {roc_auc_score(y[\'test\'], pb):.3f}")',note:'If the k-mer baseline is within noise of the 650M-parameter model, report both and let the reader draw the conclusion.'},
  {title:'Zero-shot variant effect',lang:'python',code:'import torch, esm\n\nmodel, alphabet = esm.pretrained.esm2_t33_650M_UR50D()\nmodel.eval().cuda()\nbc = alphabet.get_batch_converter()\n\ndef masked_marginals(seq, variants):\n    """score mutations by log p(mut) - log p(wt) at the masked position"""\n    _, _, toks = bc([("wt", seq)])\n    toks = toks.cuda()\n    scores = {}\n    for v in variants:                       # e.g. "A123V"\n        wt, pos, mt = v[0], int(v[1:-1]), v[-1]\n        assert seq[pos-1] == wt, f"{v} does not match the sequence"\n        masked = toks.clone(); masked[0, pos] = alphabet.mask_idx\n        with torch.no_grad():\n            lg = torch.log_softmax(model(masked)["logits"], dim=-1)\n        scores[v] = float(lg[0, pos, alphabet.get_idx(mt)] - lg[0, pos, alphabet.get_idx(wt)])\n    return scores\n\ns = open("p53.fasta").read().split("\\n", 1)[1].replace("\\n", "")\nprint(masked_marginals(s, ["R175H", "R248Q", "P72R"]))\n# more negative = more constrained. This measures evolutionary constraint,\n# which correlates with but is not the same as clinical pathogenicity.',note:'Benchmark such scores on ProteinGym deep-mutational-scanning data rather than on ClinVar, where circularity with existing predictors is hard to exclude.'},
  {title:'LoRA fine-tuning when the probe is not enough',lang:'python',code:'from transformers import AutoModelForSequenceClassification, AutoTokenizer, TrainingArguments, Trainer\nfrom peft import LoraConfig, get_peft_model, TaskType\nimport numpy as np, evaluate\n\nname = "facebook/esm2_t12_35M_UR50D"\ntok = AutoTokenizer.from_pretrained(name)\nbase = AutoModelForSequenceClassification.from_pretrained(name, num_labels=2)\n\ncfg = LoraConfig(task_type=TaskType.SEQ_CLS, r=16, lora_alpha=32,\n                 lora_dropout=0.05, target_modules=["query", "value"])\nmodel = get_peft_model(base, cfg)\nmodel.print_trainable_parameters()      # typically well under 1% of parameters\n\nmetric = evaluate.load("matthews_correlation")\ndef compute_metrics(p):\n    return metric.compute(predictions=np.argmax(p.predictions, 1), references=p.label_ids)\n\nargs = TrainingArguments("out", learning_rate=1e-3, per_device_train_batch_size=16,\n                         num_train_epochs=5, eval_strategy="epoch",\n                         load_best_model_at_end=True, metric_for_best_model="matthews_correlation",\n                         seed=0, report_to="none")\n# Trainer(model, args, train_dataset=ds["train"], eval_dataset=ds["val"],\n#         compute_metrics=compute_metrics).train()\n\n# run this across several seeds and report the spread, not the best run',note:'MCC rather than accuracy: biological label sets are usually imbalanced, and accuracy hides that.'},
  {title:'Single-cell: check the baseline before the foundation model',lang:'python',code:'import scanpy as sc, numpy as np\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import f1_score\n\nad = sc.read_h5ad("atlas.h5ad")           # obs: cell_type, donor, batch\n\n# split by DONOR, not by cell - otherwise the same donor appears on both sides\ndonors = ad.obs.donor.unique()\nrng = np.random.default_rng(0); rng.shuffle(donors)\ntest_d = set(donors[: max(1, len(donors) // 4)])\ntr = ad[~ad.obs.donor.isin(test_d)].copy()\nte = ad[ad.obs.donor.isin(test_d)].copy()\n\nfor a in (tr, te):\n    sc.pp.normalize_total(a, target_sum=1e4); sc.pp.log1p(a)\nsc.pp.highly_variable_genes(tr, n_top_genes=2000)\nhvg = tr.var_names[tr.var.highly_variable]\n\nclf = LogisticRegression(max_iter=2000, n_jobs=-1)\nclf.fit(tr[:, hvg].X, tr.obs.cell_type)\npred = clf.predict(te[:, hvg].X)\nprint(f"logistic regression on 2000 HVGs: macro F1 = {f1_score(te.obs.cell_type, pred, average=\'macro\'):.3f}")\n\n# now run the foundation model on exactly this split and compare.\n# published benchmarks have repeatedly found this baseline hard to beat\n# for cell-type annotation.'}],
 sim:'splitLab', simTitle:'Lab: the split decides the result', simIntro:'Raise the share of the label explained by family identity. The random split keeps looking excellent while the held-out-family split collapses — and the gap is the leakage.',
 sims:{splitLab}, anims:{fmHero,landscape},
 pitfalls:[
  {t:'Random splits on homologous sequences',d:'Homologues leak the answer; cluster at low identity and hold out whole clusters.'},
  {t:'Ignoring pretraining contamination',d:'Test data may be in the pretraining corpus; state it even when you cannot fix it.'},
  {t:'No simple baseline',d:'k-mer logistic regression, BLAST transfer and scVI are often competitive and cost almost nothing.'},
  {t:'Splitting single-cell data by cell',d:'Split by donor or sample; cells from one run are not independent.'},
  {t:'Accuracy on imbalanced labels',d:'Report AUPRC or MCC.'},
  {t:'Benchmarking variant predictors on ClinVar',d:'Circularity with the annotations is hard to exclude; use deep-mutational-scanning benchmarks.'},
  {t:'Attention maps as explanations',d:'They are not faithful attributions; use designed probing tasks instead.'},
  {t:'Unpinned model versions',d:'Behaviour changes between releases; record checkpoints and prompts.'},
  {t:'Trusting generated citations',d:'LLMs fabricate plausible references; require retrievable sources.'},
  {t:'Confusing constraint with pathogenicity',d:'Language-model likelihood measures evolutionary constraint, not clinical effect.'}],
 quiz:[
  {q:'Why does a random train/test split inflate performance for protein sequence models?',o:['Test sets are too small','Homologues of test sequences appear in training, so the model can retrieve rather than generalise','Labels are noisy','Embeddings are high-dimensional'],a:1,why:'Clustered splits at low identity are the fix.'},
  {q:'What does a protein language model\'s zero-shot variant score most directly measure?',o:['Clinical pathogenicity','Evolutionary constraint at that position, which correlates with but is not identical to pathogenicity','Protein stability in kcal/mol','Expression level'],a:1,why:'It is the model\'s likelihood of the sequence, learned from evolution.'},
  {q:'Why do genomics foundation models use state-space or long-convolution architectures?',o:['They are easier to train','Attention is quadratic in length, and regulatory relationships span tens of kilobases','They need less data','They are more interpretable'],a:1,why:'Context length is the binding constraint in genomics.'},
  {q:'Which adaptation strategy should you try first?',o:['Full fine-tuning','Frozen embeddings with a linear probe','Prompting','Training from scratch'],a:1,why:'Cheapest, reproducible, and a fair test of what the representation contains.'},
  {q:'In single-cell work, splitting cells randomly between train and test:',o:['Is standard and fine','Leaks donor and batch information; split by donor or sample instead','Reduces power only','Requires more cells'],a:1,why:'Cells from one donor and one run are not independent observations.'},
  {q:'Independent benchmarks of single-cell foundation models have generally found:',o:['They dominate every task','Well-tuned simple methods remain competitive on several standard tasks','They cannot annotate cell types','They need no evaluation'],a:1,why:'Which is why the baseline comparison is mandatory.'},
  {q:'Overlapping k-mer tokenisation has which drawback?',o:['It loses all positional information','Adjacent tokens share sequence, leaking information between them','It cannot represent proteins','It is too slow'],a:1,why:'Which can make masked-token pretraining trivially easy in places.'},
  {q:'A generated protein sequence scores well on in-silico metrics. This means:',o:['It will fold and function','It is a candidate for experimental testing; in-silico metrics are weak proxies','It is novel','It is safe to publish as a design'],a:1,why:'Validation is wet-lab work.'}],
 resources:[
  {t:'Foundation models in omics research (Brief Bioinform, 2026)',u:'https://doi.org/10.1093/bib/bbag439',d:'survey organising the field into sequence-, cell- and multi-omics-centric paradigms'},
  {t:'ESM / ESM Atlas',u:'https://github.com/facebookresearch/esm',d:'protein language models and embeddings'},
  {t:'ProteinGym',u:'https://proteingym.org/',d:'benchmark of variant-effect prediction against deep mutational scans'},
  {t:'Hugging Face Transformers / PEFT',u:'https://huggingface.co/docs/peft',d:'fine-tuning and parameter-efficient adaptation'},
  {t:'MMseqs2',u:'https://github.com/soedinglab/MMseqs2',d:'clustering for homology-aware data splits'},
  {t:'BEND',u:'https://github.com/frederikkemarin/BEND',d:'benchmark for DNA language models'},
  {t:'Open Problems in single-cell analysis',u:'https://openproblems.bio/',d:'community benchmarks with strong baselines'},
  {t:'Geneformer',u:'https://huggingface.co/ctheodoris/Geneformer',d:'rank-encoded single-cell foundation model'},
  {t:'Enformer / Borzoi',u:'https://github.com/calico/borzoi',d:'long-range supervised regulatory models'},
  {t:'Foldseek',u:'https://search.foldseek.com/',d:'structure-based search, complementary to sequence models'}]
});
})();
