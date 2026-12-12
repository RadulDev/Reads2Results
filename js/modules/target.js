/* Module: Target identification & prioritisation */
(function(){
const R=window.R2R, esc=R.esc;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: evidence funnel ---- */
function funnel(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const L=[['Genes in the genome','~20,000','var(--mute)'],['Associated with the disease','~500','var(--C)'],['Causal evidence (genetics, perturbation)','~60','var(--A)'],['Expressed in the right cells, specific enough','~25','var(--G)'],['Tractable: small molecule, antibody or modality','~10','var(--T)'],['Acceptable safety and competitive position','2–3','#8e6bd8']];
  const draw=()=>{ const k=Math.min(1,(t%9000)/5500); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">Target selection is a funnel of independent evidence</text>`;
    L.forEach((l,i)=>{ const show=k>i/7; const w=(620-i*92), x=60+i*46, y=56+i*48;
      g+=`<path d="M${x},${y} h${show?w:0} l-30,38 h${show?w-60:0} z" fill="${l[2]}" opacity=".3" stroke="${l[2]}"/>`;
      if(show) g+=`<text x="${x+16}" y="${y+25}" font-size="13" font-weight="600" fill="var(--ink)">${l[0]}</text><text x="${x+w-16}" y="${y+25}" text-anchor="end" font-size="13" font-weight="700" fill="${l[2]}">${l[1]}</text>`; });
    g+=`<text x="20" y="348" font-size="12.5" fill="var(--mute)">Illustrative numbers. Drugs with human genetic support for the target are repeatedly reported to succeed in trials more often than those without.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- dependency vs expression ---- */
function depmap(el){
  const svg=stage(el,'0 0 800 320',280); let mode='select';
  const bar=R.h(`<div class="filters"><button class="on" data-m="select">Selective dependency</button><button data-m="common">Common essential</button><button data-m="none">Not a dependency</button></div>`); el.prepend(bar);
  const cap=R.h('<p class="cap" style="margin:6px 4px"></p>'); el.appendChild(cap);
  const rnd=R.rng(17); const cells=Array.from({length:300},(_,i)=>({i,mut:i%7===0}));
  const draw=()=>{ const vals=cells.map(c=>{ if(mode==='common') return -1.1+R.gauss(rnd)*0.12;
      if(mode==='none') return 0+R.gauss(rnd)*0.15; return (c.mut?-1.0:-0.03)+R.gauss(rnd)*0.16; });
    const X=v=>420+v*280, Y=i=>50+ (i%30)*8.5;
    let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">CRISPR knockout fitness effect across cancer cell lines</text>`;
    g+=`<line x1="${X(0)}" x2="${X(0)}" y1="44" y2="300" stroke="var(--line)"/><text x="${X(0)}" y="316" text-anchor="middle" font-size="12" fill="var(--mute)">0 = no effect</text>`;
    g+=`<line x1="${X(-1)}" x2="${X(-1)}" y1="44" y2="300" stroke="var(--line)" stroke-dasharray="4 3"/><text x="${X(-1)}" y="316" text-anchor="middle" font-size="12" fill="var(--mute)">−1 = median essential gene</text>`;
    cells.forEach((c,i)=>{ const col=Math.floor(i/30); g+=`<circle cx="${X(vals[i])}" cy="${Y(i)}" r="3" fill="${mode==='select'&&c.mut?'var(--T)':'var(--C)'}" opacity="${mode==='select'&&c.mut?0.95:0.4}"/>`; });
    const txt={select:['A selective dependency: only lines with the relevant alteration die.','This is the pattern that makes a target — a biomarker comes with it.'],
               common:['A common essential: every cell line needs it.','Usually a poor target — the therapeutic window is likely to be narrow.'],
               none:['No fitness effect anywhere in this panel.','Loss-of-function screens cannot support this target; other evidence must carry it.']}[mode];
    cap.innerHTML=`<b>${txt[0]}</b> ${txt[1]}`; svg.innerHTML=g; };
  bar.onclick=e=>{const b=e.target.closest('button'); if(!b)return; mode=b.dataset.m; R.$$('button',bar).forEach(x=>x.classList.toggle('on',x===b)); draw();}; draw();
}

/* ---- lab: weighted prioritisation ---- */
const CAND=[
 {g:'Target A',note:'strong human genetics, well-characterised enzyme',e:{gen:0.95,expr:0.6,dep:0.35,trac:0.9,safe:0.8,nov:0.15}},
 {g:'Target B',note:'selective dependency in the relevant subtype',e:{gen:0.35,expr:0.8,dep:0.95,trac:0.6,safe:0.6,nov:0.6}},
 {g:'Target C',note:'cell-surface, highly tissue-specific',e:{gen:0.3,expr:0.95,dep:0.4,trac:0.85,safe:0.7,nov:0.5}},
 {g:'Target D',note:'intracellular protein–protein interaction',e:{gen:0.8,expr:0.5,dep:0.7,trac:0.2,safe:0.5,nov:0.85}},
 {g:'Target E',note:'broadly expressed essential gene',e:{gen:0.5,expr:0.2,dep:0.9,trac:0.7,safe:0.2,nov:0.4}},
 {g:'Target F',note:'kinase with existing chemical matter',e:{gen:0.45,expr:0.55,dep:0.6,trac:0.95,safe:0.55,nov:0.1}},
 {g:'Target G',note:'secreted factor, novel biology',e:{gen:0.6,expr:0.7,dep:0.25,trac:0.75,safe:0.75,nov:0.9}},
 {g:'Target H',note:'transcription factor, strong disease association',e:{gen:0.85,expr:0.65,dep:0.75,trac:0.15,safe:0.6,nov:0.7}}];
const DIM=[['gen','Human genetics'],['expr','Expression & specificity'],['dep','Functional dependency'],['trac','Tractability'],['safe','Predicted safety'],['nov','Novelty / competition']];
function targetLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   ${DIM.map(([k,n])=>`<label><span>${n} weight <output></output></span><input type="range" data-k="${k}" min="0" max="3" step="0.1" value="1"></label>`).join('')}
   <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="tv" checked style="min-height:0;width:18px;height:18px"> Veto: drop anything with tractability below 0.3</label>
   <p class="note">Eight illustrative candidates with made-up evidence profiles, to show how weighting changes a shortlist. Real projects pull these axes from Open Targets, DepMap, GTEx/HPA and structural databases.</p></div>
   <div><div class="fig" style="min-height:330px"><svg id="tp"></svg></div><div class="verdict" id="tv2"></div></div></div>`;
  const W0={}; DIM.forEach(([k])=>W0[k]=1);
  const paint=()=>{ R.$$('input[data-k]',el).forEach(i=>{ W0[i.dataset.k]=+i.value; i.parentNode.querySelector('output').textContent=(+i.value).toFixed(1); });
    const veto=R.$('#tv',el).checked; const tot=Object.values(W0).reduce((a,b)=>a+b,0)||1;
    const scored=CAND.map(c=>{ let s=0; DIM.forEach(([k])=>s+=W0[k]*c.e[k]); return {...c,score:s/tot,out:veto&&c.e.trac<0.3}; }).sort((a,b)=>(a.out-b.out)||b.score-a.score);
    const svg=R.$('#tp',el), W=svg.parentNode.clientWidth||520, H=330; const rowH=(H-28)/CAND.length; const x0=112, bw=W-x0-70;
    let g=`<text x="0" y="14" font-size="12.5" fill="var(--mute)">Weighted score (segments show each evidence type's contribution)</text>`;
    scored.forEach((c,i)=>{ const y=24+i*rowH; let x=x0;
      g+=`<text x="${x0-8}" y="${y+rowH/2+4}" text-anchor="end" font-size="13" font-weight="${i<3&&!c.out?700:400}" fill="${c.out?'var(--mute)':'var(--ink)'}">${esc(c.g)}</text>`;
      if(c.out){ g+=`<text x="${x0+6}" y="${y+rowH/2+4}" font-size="12.5" fill="var(--mute)">vetoed: not tractable with current modalities</text>`; return; }
      DIM.forEach(([k],j)=>{ const w=W0[k]*c.e[k]/tot*bw; if(w<=0.5) return;
        g+=`<rect x="${x}" y="${y+4}" width="${w}" height="${rowH-10}" fill="${['var(--C)','var(--A)','var(--G)','var(--T)','#8e6bd8','#1aa7a0'][j]}" opacity=".85"><title>${DIM[j][1]}</title></rect>`; x+=w; });
      g+=`<text x="${x+8}" y="${y+rowH/2+4}" font-size="12.5" font-weight="600" fill="var(--ink)">${c.score.toFixed(2)}</text>`; });
    g+=`<g font-size="11.5">${DIM.map(([k,n],j)=>`<rect x="${j*(W/6)}" y="${H-12}" width="9" height="9" fill="${['var(--C)','var(--A)','var(--G)','var(--T)','#8e6bd8','#1aa7a0'][j]}"/><text x="${j*(W/6)+13}" y="${H-4}" fill="var(--ink)">${n.split(' ')[0]}</text>`).join('')}</g>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=g;
    const top=scored.filter(c=>!c.out)[0];
    const maxW=DIM.reduce((a,[k,n])=>W0[k]>W0[a[0]]?[k,n]:a,DIM[0]);
    R.$('#tv2',el).innerHTML=`<b>Top candidate: ${esc(top.g)}</b> — ${esc(top.note)}. Your weights emphasise <b>${maxW[1].toLowerCase()}</b>. Change the weights and the shortlist changes, which is the real lesson: a prioritisation score encodes a strategy (fast follower, novel biology, biomarker-defined population), and that strategy should be written down before the scoring, not discovered afterwards.`; };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint)); const ro=new ResizeObserver(paint); ro.observe(R.$('#tp',el).parentNode); R.onCleanup(()=>ro.disconnect());
}

R.register({
 id:'target', title:'Target identification & prioritisation', short:'Target identification', track:'Translational & screens', color:'var(--T)', level:'Intermediate → advanced', time:'≈ 4 hours', hero:'funnel',
 tagline:'Decide which gene to work on: genetic evidence and Mendelian randomisation, perturbation screens and dependencies, expression specificity, tractability and modality, safety signals, and how to combine them without fooling yourself.',
 overview:`<p>Picking the wrong target is the most expensive mistake in drug discovery, and most failures are failures of efficacy — the biology was never right. Omics can propose hundreds of candidates; <b>target prioritisation</b> is the discipline of asking, for each one, what would have to be true for it to work, and what evidence exists for that.</p>
 <p>The evidence falls into a few independent axes: is there <b>causal human evidence</b> that changing this gene changes the disease; does <b>perturbing it</b> in a relevant model do what you want; is it <b>expressed where you need it</b> and not where you don't; can it be <b>drugged</b> by some modality; and what does its biology predict about <b>safety</b>. Differential expression alone addresses none of these.</p>`,
 objectives:['Distinguish association from causal evidence for a target','Use human genetics, including Mendelian randomisation and loss-of-function carriers','Read CRISPR dependency data and recognise selective versus common-essential genes','Assess expression specificity and the therapeutic window','Judge tractability across modalities and safety from genetics and expression','Combine axes into a transparent, weighted shortlist'],
 concepts:[
  {title:'Association is not enough',html:`<p>A gene differentially expressed in disease may be a cause, a consequence, a marker of changed cell composition, or a bystander. Target discovery needs evidence of <b>direction and causality</b>:</p>
  <ul><li><b>Human genetics</b>: common variants (GWAS, fine-mapped to a gene via colocalisation with eQTL/pQTL), rare loss-of-function variants and their carriers, Mendelian disease genes.</li>
  <li><b>Mendelian randomisation</b>: use genetic variants as instruments to ask whether lifelong modulation of the gene product changes disease risk — the closest thing to a natural randomised trial, and the strongest evidence that a target direction will work.</li>
  <li><b>Perturbation</b>: CRISPR knockout/knockdown or chemical inhibition in relevant cells or animals, with a phenotype that matters.</li>
  <li><b>Clinical precedent</b>: existing drugs against the target or pathway, including failures and the reasons for them.</li></ul>
  <div class="key">Human genetic support for a target is repeatedly reported to roughly double the probability of clinical success. It is the single most informative axis, and it is free to check.</div>`},
  {title:'Perturbation screens and dependencies',anim:'depmap',caption:'The shape of a dependency profile across cell lines tells you whether a target has a window.',html:`<p>Genome-wide CRISPR screens (DepMap, Project Score) report a fitness effect per gene per cell line. The patterns matter more than the magnitude:</p>
  <ul><li><b>Selective dependency</b>: strong effect in lines with a defining alteration, little elsewhere. The best starting point — and it hands you a patient-selection biomarker.</li>
  <li><b>Common essential</b>: every line needs it. Usually too toxic, unless delivery or scheduling creates a window.</li>
  <li><b>Synthetic lethality</b>: dependency created by a mutation elsewhere (the PARP–BRCA paradigm). Look for dependency correlating with a genotype.</li>
  <li><b>Context</b>: 2-D cell lines misrepresent immune, stromal and metabolic context. Confirm in organoids, co-cultures or in vivo.</li></ul>
  <p>Screen modality shapes the answer: knockout tests gene loss, CRISPRi partial knockdown, degraders test protein removal, and small molecules test inhibition of one function — results can legitimately differ. The CRISPR screens module covers the analysis in detail.</p>`},
  {title:'Expression, specificity and the window',html:`<ul><li><b>Where is it expressed?</b> GTEx and the Human Protein Atlas for tissues; single-cell atlases for cell types; your own data for the disease state. A target expressed in heart and brain carries risk that a tumour-restricted one does not.</li>
  <li><b>Cell-surface or intracellular?</b> Surface and secreted proteins open antibodies, ADCs, CAR-T and bispecifics; intracellular targets need small molecules, degraders or nucleic-acid approaches.</li>
  <li><b>Specificity for CAR-T and ADCs</b> is unusually demanding: even low expression in a vital tissue can be dangerous, because the effector mechanism is so potent (see the immunoinformatics module).</li>
  <li><b>Isoforms and PTMs</b>: the druggable entity may be one isoform or one modified form, not the gene.</li></ul>`},
  {title:'Tractability and modality',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Modality</th><th>Needs</th><th>Typical evidence to check</th></tr></thead><tbody>
  <tr><td>Small molecule</td><td>A pocket; ideally a known ligandable family</td><td>Structures (PDB, AlphaFold), pocket prediction, chemical probes, ChEMBL activity</td></tr>
  <tr><td>Antibody / ADC / bispecific</td><td>Extracellular epitope, internalisation for ADCs</td><td>Topology, surfaceome data, expression in normal tissue</td></tr>
  <tr><td>Degrader (PROTAC, molecular glue)</td><td>Any ligandable surface plus an accessible lysine; E3 expression</td><td>Ligand existence, protein turnover, E3 co-expression</td></tr>
  <tr><td>siRNA / ASO</td><td>Delivery to the right tissue (liver, CNS intrathecal)</td><td>Tissue of action, expression in deliverable organs</td></tr>
  <tr><td>Cell therapy / vaccine</td><td>Presented antigen or surface marker with tight specificity</td><td>HLA presentation, normal-tissue expression</td></tr></tbody></table></div>
  <p>Open Targets provides tractability "buckets" per modality; use them to rule out, not to rule in. "Undruggable" has been wrong before — KRAS G12C and transcription-factor degraders are reminders — but betting on a new modality is a programme decision, not a scoring tweak.</p>`},
  {title:'Safety from the start',html:`<ul><li><b>Genetic knockouts in humans</b>: are there loss-of-function carriers, and are they healthy? gnomAD constraint scores (pLI, LOEUF) say whether loss is tolerated.</li>
  <li><b>Mouse and model phenotypes</b> (IMPC, MGI) for essentiality and organ effects.</li>
  <li><b>Expression in vital tissues</b>: heart, brain, liver, kidney, haematopoietic cells.</li>
  <li><b>Paralogues and family selectivity</b>: can a drug hit the intended member only?</li>
  <li><b>Mendelian randomisation for side effects</b>: the same instruments that support efficacy can flag risks across many traits (phenome-wide MR).</li></ul>`},
  {title:'Scoring without self-deception',html:`<p>Weighted scores are useful for making a strategy explicit and comparing candidates consistently — and dangerous when the weights are chosen after seeing the ranking. Practical rules:</p>
  <ul><li>Write the weights and any hard vetoes (no tractable modality, unacceptable expression) <i>before</i> scoring.</li>
  <li>Keep axes as independent as possible; literature count is not evidence, it is popularity, and it correlates with everything.</li>
  <li>Record the evidence, not only the number: a score of 0.8 built from one paper is not the same as one built from genetics plus screens.</li>
  <li>Run sensitivity analysis — if the top target changes when one weight moves, say so.</li>
  <li>Finish with falsifiable experiments: what result would kill this target, and can you run it cheaply first?</li></ul>`}
 ],
 workflow:{title:'From omics hits to a target dossier',steps:[
  {phase:'pre',name:'Define the therapeutic hypothesis',tools:'target product profile',in:'Disease question',out:'Hypothesis',what:'Which patients, which mechanism, which direction (inhibit or activate), what would success look like.'},
  {phase:'core',name:'Assemble candidates',tools:'DE results, GWAS, screens',in:'Hypothesis',out:'Candidate list',what:'Combine your own omics hits with public association data; map everything to stable gene identifiers.'},
  {phase:'core',name:'Human genetic evidence',tools:'Open Targets Genetics, gnomAD, MR',in:'Candidate list',out:'Genetics scores',what:'Colocalisation with eQTL/pQTL, rare-variant burden, constraint, Mendelian randomisation where instruments exist.'},
  {phase:'core',name:'Functional dependency',tools:'DepMap, Project Score, own screens',in:'Candidate list',out:'Dependency profile',what:'Is knockout or knockdown effective in the right context, and selectively?'},
  {phase:'core',name:'Expression & specificity',tools:'GTEx, HPA, single-cell atlases',in:'Candidate list',out:'Expression profile',what:'Disease tissue versus vital tissues; cell type; surface topology.'},
  {phase:'core',name:'Tractability',tools:'Open Targets, PDB, AlphaFold, ChEMBL',in:'Candidate list',out:'Modality options',what:'Existing ligands, structures, pockets, antibody accessibility, degrader feasibility.'},
  {phase:'qc',name:'Safety review',tools:'gnomAD LOEUF, IMPC, PheWAS',in:'Modality options',out:'Risk assessment',what:'Tolerated loss of function, model phenotypes, on-target toxicity expectations.'},
  {phase:'down',name:'Score and shortlist',tools:'weighted scheme, vetoes',in:'Risk assessment',out:'Ranked shortlist',what:'Pre-specified weights; sensitivity analysis; evidence recorded per axis.'},
  {phase:'down',name:'Design the killer experiment',tools:'organoids, in vivo, chemical probe',in:'Ranked shortlist',out:'Validation plan',what:'The cheapest experiment that could falsify the hypothesis, run before committing resources.'},
  {phase:'out',name:'Target dossier',tools:'written report',in:'Validation plan',out:'Dossier',what:'Evidence per axis with sources and dates, risks, proposed modality, biomarker strategy and competitive landscape.'}]},
 codeIntro:'The practical work is mostly querying public resources and joining them. Open Targets exposes a GraphQL API and bulk downloads; DepMap and gnomAD provide files and APIs.',
 code:[
  {title:'Query Open Targets for association and tractability',lang:'python',code:'import requests\n\nQ = """\nquery Target($ensemblId: String!, $efoId: String!) {\n  target(ensemblId: $ensemblId) {\n    approvedSymbol\n    tractability { label modality value }\n    constraint { constraintType upperBin }\n  }\n  disease(efoId: $efoId) {\n    name\n    associatedTargets(page: {index: 0, size: 5}) {\n      rows { target { approvedSymbol } score\n             datatypeScores { id score } }\n    }\n  }\n}\n"""\nr = requests.post("https://api.platform.opentargets.org/api/v4/graphql",\n                  json={"query": Q, "variables": {"ensemblId": "ENSG00000169174",\n                                                  "efoId": "EFO_0004611"}}, timeout=30)\ndata = r.json()["data"]\nprint(data["target"]["approvedSymbol"],\n      [t for t in data["target"]["tractability"] if t["value"]][:5])',note:'Record the Open Targets release with your results: scores change between releases as evidence accumulates.'},
  {title:'Selective dependencies from DepMap',lang:'python',code:'import pandas as pd\n\ncrispr = pd.read_csv("CRISPRGeneEffect.csv", index_col=0)      # cell lines x genes\nmodel  = pd.read_csv("Model.csv", index_col=0)\nlineage = model["OncotreeLineage"]\n\ngene = "SHOC2 (8036)"\nx = crispr[gene].dropna()\nselective = (x < -0.6).mean()                                   # fraction of lines dependent\nprint(f"dependent in {selective:.0%} of lines; median effect {x.median():.2f}")\n\n# which lineage is most dependent?\nprint(x.groupby(lineage.reindex(x.index)).median().sort_values().head())',note:'A gene dependent in nearly all lines is a common essential; one dependent in 5–20% with a shared genotype is the interesting case.'},
  {title:'Tolerance to loss of function from gnomAD',lang:'python',code:'import requests\nQ = """{ gene(gene_symbol: "PCSK9", reference_genome: GRCh38) {\n  gene_id symbol\n  gnomad_constraint { pLI oe_lof oe_lof_upper exp_lof obs_lof } } }"""\nr = requests.post("https://gnomad.broadinstitute.org/api", json={"query": Q}, timeout=30)\nc = r.json()["data"]["gene"]["gnomad_constraint"]\nprint(f"LOEUF {c[\'oe_lof_upper\']:.2f}  pLI {c[\'pLI\']:.2f}  observed LoF {c[\'obs_lof\']}")',note:'A high LOEUF (loss tolerated) with healthy carriers is reassuring for an inhibitor; a very low LOEUF suggests on-target risk.'},
  {title:'A transparent scoring table in R',lang:'r',code:'library(dplyr)\nweights <- c(genetics = 3, dependency = 2, specificity = 2, tractability = 2, safety = 1.5)\n\nranked <- evidence |>                       # one row per target, columns scored 0-1\n  mutate(across(names(weights), ~ pmin(pmax(.x, 0), 1))) |>\n  filter(tractability >= 0.3) |>            # hard veto, pre-specified\n  mutate(score = as.matrix(pick(names(weights))) %*% weights / sum(weights)) |>\n  arrange(desc(score))\n\n# sensitivity: does the top target survive dropping each axis in turn?\nsapply(names(weights), function(drop) {\n  w <- weights; w[drop] <- 0\n  evidence |> mutate(s = as.matrix(pick(names(w))) %*% w / sum(w)) |>\n    slice_max(s, n = 1) |> pull(target)\n})'}],
 sim:'targetLab', simTitle:'Lab: weighting changes the shortlist', simIntro:'Eight candidates with different evidence profiles. Move the weights to express a strategy — genetics-led, dependency-led, or fastest to a molecule — and watch the ranking reorder. The veto rule shows what a hard constraint does.',
 sims:{targetLab}, anims:{funnel,depmap},
 pitfalls:[
  {t:'Differential expression treated as causal',d:'Most expression changes are consequences. Require causal evidence before committing.'},
  {t:'Dependency without context',d:'2-D cell lines lack immune and stromal biology; confirm in a model that contains the relevant context.'},
  {t:'Literature count as evidence',d:'Popularity correlates with everything and rewards crowded targets; keep novelty as a separate, explicit axis.'},
  {t:'Weights chosen after seeing the ranking',d:'That is fitting a story. Pre-specify weights and vetoes, then run sensitivity analysis.'},
  {t:'Ignoring direction',d:'Genetics may support loss of function while your programme plans activation — the evidence does not transfer.'},
  {t:'Tractability as a yes/no',d:'It is modality-specific and changes with technology; record which modality the assessment refers to.'}],
 practice:{intro:'Most computationally nominated targets fail for reasons that were visible before the experiments: no causal evidence, no tractability, or a safety signal in existing human genetics.',dos:['<b>Look for human genetic evidence</b> — Mendelian, GWAS with colocalisation, or rare-variant burden. It roughly doubles clinical success rates.','<b>Check direction of effect</b>; loss-of-function evidence supports inhibition, gain-of-function does not.','<b>Assess tractability</b> — structure, binding pocket, precedented modality, antibody accessibility for surface targets.','<b>Check expression across normal tissues</b> (GTEx, HPA) for the safety window.','<b>Use essentiality data with the right comparison</b> (DepMap selective dependency, not pan-essential).','<b>Check the constitutive-knockout phenotype</b> in human (gnomAD pLI, homozygous LoF carriers) and mouse (IMPC).','<b>Validate with an orthogonal perturbation</b> — different modality, different cell model.','<b>Define the patient population and biomarker</b> at nomination, not later.'],donts:['<b>Don\'t nominate a pan-essential gene</b> as a selective target.','<b>Don\'t use differential expression alone</b> as causal evidence.','<b>Don\'t ignore paralogue redundancy</b> — a single knockout may be buffered.','<b>Don\'t propose inhibition of a gene whose disease variants are loss-of-function.</b>','<b>Don\'t treat a GWAS lead SNP\'s nearest gene as the target</b> without colocalisation or functional follow-up.','<b>Don\'t skip the tissue-expression check</b> and then discover the toxicity in vivo.'],recovery:[{s:'Strong CRISPR dependency across all cell lines',c:'Pan-essential — a toxicity liability, not a target.',f:'Use selectivity metrics; require dependency restricted to the disease context.'},{s:'Expression-based target with no genetic support',c:'Correlation with disease state, possibly downstream.',f:'Look for eQTL/pQTL Mendelian randomisation evidence; otherwise treat as a hypothesis requiring causal work.'},{s:'High expression in heart, liver or neurons',c:'Narrow safety window.',f:'Consider tissue-restricted delivery or a different target; document the risk at nomination.'},{s:'Knockout phenotype is embryonic lethal',c:'Essential developmental role; adult inhibition may still be tolerable.',f:'Look for conditional/adult knockout data and human heterozygote carriers.'},{s:'Paralogue compensates in validation experiments',c:'Redundancy.',f:'Test double perturbation; consider targeting the shared function or the pathway node.'}],rules:'<b>Causality, tractability, safety window.</b> A target missing any of the three is a project risk you have chosen.'},
 quiz:[
  {q:'Which evidence most directly supports that modulating a target changes disease risk in humans?',o:['Differential expression in patient tissue','Mendelian randomisation using genetic instruments','Co-expression module membership','Pathway enrichment'],a:1,why:'Genetic instruments approximate lifelong randomised exposure to the target.'},
  {q:'A gene is essential in 98% of DepMap cell lines. What does that suggest?',o:['An excellent selective target','A common essential, with a likely narrow therapeutic window','Synthetic lethality','No dependency'],a:1,why:'Broad essentiality usually means toxicity to normal cells too.'},
  {q:'Why is expression specificity especially critical for CAR-T and ADC targets?',o:['Those drugs are cheap','The effector mechanism is potent, so even low expression in vital tissue can cause serious toxicity','They cannot reach tumours','Specificity does not matter'],a:1,why:'On-target off-tumour toxicity is the main risk for potent cell-killing modalities.'},
  {q:'What does a high LOEUF (loss-of-function observed/expected upper bound) indicate?',o:['The gene is intolerant to loss','Loss of function appears tolerated in the population','The gene is not expressed','The gene is a kinase'],a:1,why:'High LOEUF means observed LoF variants are close to expectation.'},
  {q:'You score candidates and the top one changes when you reduce the genetics weight from 3 to 2. What should you report?',o:['Only the original ranking','The sensitivity: the ranking is not robust to the weighting choice','A higher weight to fix it','Nothing, scores are arbitrary'],a:1,why:'Reporting sensitivity is what makes a scoring scheme honest.'},
  {q:'Which modality is plausible for an intracellular protein with no known binding pocket?',o:['Monoclonal antibody','Antibody–drug conjugate','Targeted degrader or nucleic-acid approach','CAR-T'],a:2,why:'Degraders need only a ligandable surface; antibodies and CAR-T require an extracellular target.'}],
 resources:[
  {t:'Open Targets Platform',u:'https://platform.opentargets.org/',d:'association, tractability and safety evidence'},
  {t:'Open Targets Genetics',u:'https://genetics.opentargets.org/',d:'variant-to-gene mapping and colocalisation'},
  {t:'DepMap',u:'https://depmap.org/portal/',d:'CRISPR dependency across cell lines'},
  {t:'gnomAD',u:'https://gnomad.broadinstitute.org/',d:'population variation and constraint'},
  {t:'Human Protein Atlas',u:'https://www.proteinatlas.org/',d:'tissue and cell-type expression, subcellular location'},
  {t:'ChEMBL',u:'https://www.ebi.ac.uk/chembl/',d:'bioactivity and chemical matter'},
  {t:'IMPC',u:'https://www.mousephenotype.org/',d:'knockout mouse phenotypes'}]
});
})();
