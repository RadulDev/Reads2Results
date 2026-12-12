/* Module: Metabolic pathway analysis */
(function(){
const R=window.R2R, esc=R.esc;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };
const FH='Space Grotesk, Inter, system-ui, sans-serif';

/* ---- hero: layers of a metabolic readout ---- */
function layers(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); let t=0;
  const L=[['Transcript','what the cell could make','var(--C)',0.35],['Protein','what enzyme is present','var(--T)',0.55],['Metabolite','the pool size right now','var(--A)',0.8],['Flux','the rate through the step','var(--G)',1]];
  const draw=()=>{ const k=Math.min(1,(t%9000)/5000); let g=`<text x="20" y="30" font-size="17" font-weight="700" font-family="${FH}" fill="var(--ink)">A metabolite pool is not a flux</text>`;
    L.forEach((l,i)=>{ const show=k>i/5; const y=70+i*62;
      g+=`<rect x="60" y="${y}" width="${show?420:0}" height="44" rx="10" fill="${l[2]}" opacity=".25" stroke="${l[2]}"/>`;
      if(show){ g+=`<text x="76" y="${y+20}" font-size="14" font-weight="700" fill="var(--ink)">${l[0]}</text><text x="76" y="${y+37}" font-size="12.5" fill="var(--mute)">${l[1]}</text>`;
        g+=`<rect x="500" y="${y+12}" width="${l[3]*200}" height="20" rx="6" fill="${l[2]}" opacity=".8"/><text x="${508+l[3]*200}" y="${y+27}" font-size="12" fill="var(--mute)">correlation with flux</text>`; } });
    g+=`<text x="60" y="330" font-size="12.5" fill="var(--mute)">An unchanged metabolite level is compatible with a doubled flux: supply and demand can rise together.</text><text x="60" y="350" font-size="12.5" fill="var(--mute)">Pathway analysis of metabolomics therefore asks about coordinated change, and tracing or modelling asks about rates.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- isotope tracing ---- */
function tracing(el){
  const svg=stage(el,'0 0 800 320',280); let t=0;
  const draw=()=>{ const k=(t%8000)/8000; let g=`<text x="20" y="28" font-size="16.5" font-weight="700" font-family="${FH}" fill="var(--ink)">¹³C tracing: label flows along the routes that are actually carrying flux</text>`;
    const nodes=[['[U-¹³C]glucose',90,90],['pyruvate',250,90],['lactate',250,200],['acetyl-CoA',420,90],['citrate',560,90],['glutamate',700,160]];
    const edges=[[0,1,'glycolysis'],[1,2,'LDH'],[1,3,'PDH'],[3,4,'CS'],[4,5,'TCA']];
    const arrive=[0,0.12,0.22,0.3,0.45,0.62];
    edges.forEach(([a,b])=>{ const [,x1,y1]=nodes[a],[,x2,y2]=nodes[b]; g+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--line)" stroke-width="3"/>`; });
    nodes.forEach(([n,x,y],i)=>{ const lab=Math.max(0,Math.min(1,(k-arrive[i])*4));
      g+=`<circle cx="${x}" cy="${y}" r="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="26" fill="var(--T)" opacity="${lab*0.75}"/><text x="${x}" y="${y+40}" text-anchor="middle" font-size="12" fill="var(--ink)">${n}</text>`;
      if(lab>0.05) g+=`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" font-weight="700" fill="${lab>0.4?'#fff':'var(--ink)'}">${Math.round(lab*100)}%</text>`; });
    const mid=[0.35,0.25,0.18,0.12,0.07,0.03].map((v,i)=>v*(0.3+k));
    g+=`<text x="60" y="250" font-size="12.5" fill="var(--mute)">mass isotopologue distribution of citrate (m+0 … m+5), corrected for natural abundance</text>`;
    mid.forEach((v,i)=>g+=`<rect x="${60+i*42}" y="${300-v*120}" width="30" height="${v*120}" rx="3" fill="var(--A)"/><text x="${75+i*42}" y="${314}" text-anchor="middle" font-size="11.5" fill="var(--mute)">m+${i}</text>`);
    g+=`<text x="420" y="266" font-size="12.5" fill="var(--mute)">Labelling speed and pattern report the <b>rate</b> and the <b>route</b>,</text><text x="420" y="286" font-size="12.5" fill="var(--mute)">which steady-state pool sizes alone cannot.</text>`;
    svg.innerHTML=g; };
  draw(); if(!R.reduced) R.loop(el,dt=>{t+=dt;draw();});
}

/* ---- lab: topology-aware pathway impact ---- */
const NODES=[{id:'Glc',x:60,y:40},{id:'G6P',x:60,y:110},{id:'F6P',x:60,y:180},{id:'FBP',x:60,y:250},{id:'G3P',x:60,y:320},
 {id:'3PG',x:170,y:320},{id:'PEP',x:280,y:320},{id:'Pyr',x:390,y:320},{id:'Lac',x:390,y:390},{id:'AcCoA',x:500,y:320},
 {id:'Cit',x:610,y:320},{id:'αKG',x:610,y:250},{id:'Glu',x:720,y:250},{id:'6PG',x:170,y:110},{id:'R5P',x:280,y:110},{id:'Ser',x:170,y:250}];
const EDGES=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[7,9],[9,10],[10,11],[11,12],[1,13],[13,14],[14,2],[5,15]];
function betweenness(n,edges){ const adj=Array.from({length:n},()=>[]); edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
  const C=new Array(n).fill(0);
  for(let s=0;s<n;s++){ const S=[],P=Array.from({length:n},()=>[]),sig=new Array(n).fill(0),d=new Array(n).fill(-1);
    sig[s]=1; d[s]=0; const Q=[s];
    while(Q.length){ const v=Q.shift(); S.push(v); adj[v].forEach(w=>{ if(d[w]<0){ d[w]=d[v]+1; Q.push(w); } if(d[w]===d[v]+1){ sig[w]+=sig[v]; P[w].push(v); } }); }
    const del=new Array(n).fill(0);
    while(S.length){ const w=S.pop(); P[w].forEach(v=>{ del[v]+=sig[v]/sig[w]*(1+del[w]); }); if(w!==s) C[w]+=del[w]; } }
  return C.map(v=>v/2); }
const LF=[0,0]; const lf=n=>{ for(let i=LF.length;i<=n;i++) LF[i]=LF[i-1]+Math.log(i); return n<2?0:LF[n]; };
const lchoose=(n,k)=>(k<0||k>n)?-Infinity:lf(n)-lf(k)-lf(n-k);
const hyperUpper=(k,K,n,N)=>{ let s=0; const top=Math.min(K,n); for(let i=k;i<=top;i++) s+=Math.exp(lchoose(K,i)+lchoose(N-K,n-i)-lchoose(N,n)); return Math.min(1,Math.max(1e-300,s)); };
function topoLab(el){
  el.innerHTML=`<div class="simgrid"><div class="knobs">
   <label><span>Background: metabolites measured in total <output></output></span><input type="range" id="tb" min="60" max="600" step="20" value="200"></label>
   <label><span>Significant metabolites in the whole study <output></output></span><input type="range" id="ts" min="5" max="80" value="25"></label>
   <div class="row"><button id="thub">Hit the hub nodes</button><button id="tleaf">Hit the leaf nodes</button><button id="tclr">Clear</button></div>
   <p class="note">Click a metabolite to mark it as significantly changed. The hypergeometric p-value counts how many; the impact score also asks <i>where</i> they sit, weighting by relative betweenness centrality — the logic behind MetaboAnalyst's pathway topology analysis.</p>
   <div class="stats" id="tst"></div></div>
   <div><div class="fig" style="min-height:330px"><svg id="tp"></svg></div><div class="verdict" id="tv"></div></div></div>`;
  const hits=new Set([7,9]);
  const C=betweenness(NODES.length,EDGES); const Ctot=C.reduce((a,b)=>a+b,0)||1;
  R.$$('input',el).forEach(i=>{const o=i.parentNode.querySelector('output'); const f=()=>o.textContent=i.value; i.addEventListener('input',f); f();});
  const paint=()=>{ const N=+R.$('#tb',el).value, nSig=+R.$('#ts',el).value; const K=NODES.length; const k=hits.size;
    const p=hyperUpper(k,K,Math.min(nSig,N),N);
    const impact=[...hits].reduce((a,i)=>a+C[i],0)/Ctot;
    const svg=R.$('#tp',el), W=svg.parentNode.clientWidth||560, sc=Math.min(1,W/800), H=430*sc;
    let g='';
    EDGES.forEach(([a,b])=>{ g+=`<line x1="${NODES[a].x*sc+20}" y1="${NODES[a].y*sc+20}" x2="${NODES[b].x*sc+20}" y2="${NODES[b].y*sc+20}" stroke="var(--line)" stroke-width="2"/>`; });
    NODES.forEach((n,i)=>{ const r=(9+C[i]/Math.max(...C)*11)*Math.max(0.75,sc); const on=hits.has(i);
      g+=`<circle class="tn" data-i="${i}" cx="${n.x*sc+20}" cy="${n.y*sc+20}" r="${r}" fill="${on?'var(--T)':'var(--panel2)'}" stroke="${on?'var(--T)':'var(--mute)'}" stroke-width="1.6" style="cursor:pointer"/>`;
      g+=`<text x="${n.x*sc+20}" y="${n.y*sc+20-r-5}" text-anchor="middle" font-size="${11.5*Math.max(0.85,sc)}" fill="var(--ink)" style="pointer-events:none">${n.id}</text>`; });
    g+=`<text x="10" y="${H-6}" font-size="12" fill="var(--mute)">node size = betweenness centrality · red = significantly changed</text>`;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.parentNode.style.minHeight=(H+6)+'px'; svg.innerHTML=g;
    R.$$('.tn',svg).forEach(c=>c.onclick=()=>{ const i=+c.dataset.i; hits.has(i)?hits.delete(i):hits.add(i); paint(); });
    R.$('#tst',el).innerHTML=`<div class="stat"><b>${k} / ${K}</b><span>pathway metabolites changed</span></div><div class="stat"><b>${p<1e-4?p.toExponential(1):p.toFixed(4)}</b><span>enrichment p-value</span></div><div class="stat"><b>${impact.toFixed(2)}</b><span>topology impact</span></div>`;
    let v='';
    if(k===0) v='Select some metabolites to see how position changes the interpretation.';
    else if(impact>0.35) v=`<b>High impact.</b> The changed metabolites sit at branch points where many routes converge, so a perturbation here constrains much of the pathway. Enrichment alone would not distinguish this from the same number of changes at the periphery.`;
    else if(impact<0.12) v=`<b>Low impact despite ${k} changed metabolites.</b> They are end products and dead ends, so the pathway's core may be untouched — a pattern often produced by changes in export or clearance rather than pathway activity.`;
    else v='A mixed pattern. Report both the enrichment statistic and the impact, and remember that topology scores depend entirely on which database drew the pathway.';
    R.$('#tv',el).innerHTML=v; };
  R.$('#thub',el).onclick=()=>{ hits.clear(); [...C.keys()].sort((a,b)=>C[b]-C[a]).slice(0,4).forEach(i=>hits.add(i)); paint(); };
  R.$('#tleaf',el).onclick=()=>{ hits.clear(); [...C.keys()].sort((a,b)=>C[a]-C[b]).slice(0,4).forEach(i=>hits.add(i)); paint(); };
  R.$('#tclr',el).onclick=()=>{ hits.clear(); paint(); };
  R.$$('input',el).forEach(i=>i.addEventListener('input',paint));
  let rt; const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(paint,140);}); ro.observe(R.$('#tp',el).parentNode); R.onCleanup(()=>ro.disconnect());
  paint();
}

R.register({
 id:'metapath', title:'Metabolic pathway analysis', short:'Metabolic pathways', track:'Networks, modelling & interpretation', color:'var(--G)', level:'Intermediate', time:'≈ 3 hours', hero:'layers',
 tagline:'Interpret metabolite and gene data as pathway activity: metabolite set enrichment, topology-aware impact, joint gene–metabolite analysis, isotope tracing, and how to avoid reading flux into a pool size.',
 overview:`<p>Metabolomics gives concentrations; biology happens at rates. A metabolite pool can stay perfectly constant while the flux through it doubles, because production and consumption rise together. <b>Metabolic pathway analysis</b> is the set of methods that get from measured pools — and the genes and proteins around them — to statements about pathway activity that are actually supportable.</p>
 <p>This module sits between the metabolomics modules (how to measure) and the flux-balance module (how to model). It covers enrichment adapted to metabolites, topology-aware impact scores, joint analysis with transcriptomics, and isotope tracing, which is the direct experimental answer to the flux question.</p>`,
 objectives:['Map measured compounds to pathway databases and handle identifier chaos','Run metabolite set enrichment and read its assumptions','Explain topology-based impact scores and their dependence on the pathway map','Combine gene and metabolite evidence in joint pathway analysis','Interpret ¹³C labelling patterns qualitatively and know when MFA is needed','State conclusions about activity that the data actually support'],
 concepts:[
  {title:'Identifiers and coverage come first',html:`<p>Metabolite analysis fails at the mapping step more often than at the statistics. Compounds arrive as names, and names are not identifiers.</p>
  <ul><li>Map to <b>InChIKey</b> where possible, then HMDB, KEGG, ChEBI and PubChem CIDs. Tools: MetaboAnalyst's name map, CTS, RefMet (which also normalises lipid names).</li>
  <li><b>Coverage</b> is low: a typical untargeted study annotates a few hundred compounds, and pathway databases contain thousands. Statements about an unmeasured pathway are not supported.</li>
  <li>The <b>background</b> for enrichment is the set of compounds you could have detected on your platform — not the whole database (the same rule as in the gene-enrichment module).</li>
  <li>Isomers (glucose/fructose, leucine/isoleucine) often cannot be resolved; decide how to handle them and say so.</li></ul>`},
  {title:'Metabolite set enrichment',html:`<p>The gene methods transfer with little change:</p>
  <ul><li><b>ORA</b> on significantly changed compounds against the detected background (MetaboAnalyst MSEA, hypergeometric).</li>
  <li><b>Quantitative enrichment (QEA)</b> uses the full ranked list — the GSEA analogue, better when many compounds shift slightly.</li>
  <li><b>Set libraries</b>: SMPDB pathways, KEGG pathways, chemical classes (ClassyFire), disease and tissue signatures. Chemical-class enrichment is often more robust than pathway enrichment given low coverage.</li>
  <li>For untargeted data where annotation is uncertain, <b>mummichog</b> and PIUMet work from m/z features directly, using the collective plausibility of pathway matches instead of committing to one annotation per feature.</li></ul>`},
  {title:'Topology: where in the pathway?',anim:'tracing',caption:'Tracing answers the rate question that pool sizes cannot.',html:`<p>Enrichment counts hits; it ignores structure. A change at a branch point constrains more of the network than the same number of changes at dead ends. <b>Pathway topology analysis</b> weights each measured compound by its position — usually relative betweenness or degree centrality — and reports an <b>impact</b> score alongside the p-value. The lab lets you move the changes around and watch impact move while the count stays the same.</p>
  <p>Two cautions. The score depends entirely on how the database drew the pathway, including which cofactors are nodes: if ATP and NAD⁺ are included, they become hubs and dominate every score, which is why most implementations exclude currency metabolites. And impact is descriptive, not causal — it ranks hypotheses.</p>`},
  {title:'Joint gene–metabolite analysis',html:`<ul><li><b>Joint pathway analysis</b> (MetaboAnalyst) tests genes and metabolites against the same pathway definitions, combining evidence either by pooling p-values or by weighting the two layers.</li>
  <li><b>Direction matters</b>: an enzyme up with its substrate down and product up is a coherent story; an enzyme up with everything unchanged is not.</li>
  <li><b>Reaction-level mapping</b> (Recon3D, Human-GEM, Rhea) links transcripts to the reactions they catalyse so that gene and metabolite evidence meet at the step rather than at the pathway label.</li>
  <li><b>Activity inference</b>: tools such as decoupleR or metabolic-network approaches (COSMOS) propagate signals across the network to nominate the steps that explain the pattern — see the multi-omics integration module.</li></ul>`},
  {title:'Isotope tracing and flux',html:`<p>To measure a rate, label it. Feed a tracer — [U-¹³C]glucose, [1,2-¹³C]glucose, ¹³C or ¹⁵N glutamine — and follow the label into downstream metabolites.</p>
  <ul><li><b>Mass isotopologue distributions (MIDs)</b>: the fraction of each pool with 0, 1, 2… labelled carbons, corrected for natural abundance (IsoCor, AccuCor). The pattern reveals which route carried the carbon.</li>
  <li><b>Classic read-outs</b>: m+2 citrate from [U-¹³C]glucose means PDH; m+5 citrate from ¹³C-glutamine indicates reductive carboxylation; m+3 lactate indicates glycolytic flux.</li>
  <li><b>Kinetic flux profiling</b> follows labelling over time to estimate rates; <b>¹³C-MFA</b> fits a full flux map to MIDs and is the quantitative version (INCA, Metran, OpenFlux).</li>
  <li>Combine with constraint-based models: tracing constrains the flux solution space that FBA otherwise leaves wide open.</li></ul>`},
  {title:'What you can honestly conclude',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Observation</th><th>Supports</th><th>Does not support</th></tr></thead><tbody>
  <tr><td>Metabolite pool up</td><td>A change in the balance of supply and demand</td><td>"Pathway activated"</td></tr>
  <tr><td>Several metabolites of one pathway changed coherently</td><td>A coordinated perturbation of that region</td><td>Direction of flux change</td></tr>
  <tr><td>Enzyme transcript up + substrate down + product up</td><td>Plausible increased flux through that step</td><td>Quantitative flux</td></tr>
  <tr><td>Faster ¹³C labelling of a downstream pool</td><td>Increased flux through the labelled route</td><td>Which enzyme is rate-limiting</td></tr>
  <tr><td>¹³C-MFA fit</td><td>Quantitative flux map within the model's assumptions</td><td>Fluxes outside the modelled network</td></tr></tbody></table></div>`}
 ],
 workflow:{title:'From a metabolite table to pathway statements',steps:[
  {phase:'pre',name:'Annotate and map identifiers',tools:'RefMet, MetaboAnalyst name map, CTS',in:'Annotated features',out:'Mapped compounds',what:'Resolve names to InChIKey/HMDB/KEGG; record MSI confidence levels and unresolved isomers.',qc:'Mapping rate reported; ambiguous names listed.'},
  {phase:'pre',name:'Define the background',tools:'platform coverage',in:'Mapped compounds',out:'Detectable set',what:'The compounds your assay could have measured — the universe for enrichment.'},
  {phase:'core',name:'Differential analysis',tools:'limma, MetaboAnalyst',in:'Detectable set',out:'Statistics per compound',what:'Group comparisons on normalised, transformed data with FDR control (see the LC-MS module).'},
  {phase:'core',name:'Metabolite set enrichment',tools:'MSEA/QEA, FELLA',in:'Statistics per compound',out:'Enriched sets',what:'ORA on significant compounds and a rank-based test on the full list; chemical classes as well as pathways.'},
  {phase:'core',name:'Topology impact',tools:'MetaboAnalyst pathway analysis',in:'Enriched sets',out:'Impact scores',what:'Weight hits by centrality within each pathway; record the database and whether cofactors were excluded.'},
  {phase:'down',name:'Joint with transcripts or proteins',tools:'joint pathway analysis, Recon3D mapping',in:'Impact scores',out:'Integrated pathways',what:'Map genes to reactions and test both layers; check directional coherence.'},
  {phase:'down',name:'Tracing experiment',tools:'¹³C tracer, IsoCor',in:'Integrated pathways',out:'MIDs',what:'Design a tracer that distinguishes the competing routes; correct for natural abundance.'},
  {phase:'core',name:'Flux estimation',tools:'¹³C-MFA (INCA), FBA with constraints',in:'MIDs',out:'Flux map',what:'Fit fluxes to labelling data, or constrain a genome-scale model with measured exchanges.'},
  {phase:'out',name:'Report',tools:'figures, deposition',in:'Flux map',out:'Conclusions',what:'State pathway claims at the level the evidence supports; deposit data in MetaboLights or Metabolomics Workbench.'}]},
 codeIntro:'R with MetaboAnalystR and FELLA; Python with mummichog/pymummichog and pathway libraries.',
 code:[
  {title:'Enrichment and topology with MetaboAnalystR',lang:'r',code:'library(MetaboAnalystR)\nmSet <- InitDataObjects("conc", "pathora", FALSE)\nmSet <- Setup.MapData(mSet, sig_compounds)              # HMDB or KEGG IDs\nmSet <- CrossReferencing(mSet, "hmdb")\nmSet <- CreateMappingResultTable(mSet)\n\n# reference metabolome = what the platform can detect (not the whole database)\nmSet <- Setup.MapData(mSet, detected_compounds)\nmSet <- SetMetabolomeFilter(mSet, TRUE)\n\nmSet <- SetKEGG.PathLib(mSet, "hsa", "current")\nmSet <- CalculateOraScore(mSet, "rbc", "hyperg")        # rbc = relative betweenness centrality\nhead(mSet$analSet$ora.mat[, c("Hits", "Raw p", "FDR", "Impact")])',note:'The <code>Impact</code> column is the topology score; without <code>SetMetabolomeFilter</code> the p-values are inflated.'},
  {title:'Network-based enrichment with FELLA',lang:'r',code:'library(FELLA)\ngraph <- buildGraphFromKEGGREST(organism = "hsa")\nbuildDataFromGraph(graph, databaseDir = "fella_hsa", internalDir = FALSE)\nfella <- loadKEGGdata("fella_hsa", internalDir = FALSE)\n\nanalysis <- defineCompounds(compounds = sig_kegg_ids, data = fella)\nanalysis <- runDiffusion(analysis, data = fella, approx = "normality")\ntab <- generateResultsTable(object = analysis, data = fella, method = "diffusion", nlimit = 150)\nhead(tab)       # enzymes, reactions, modules and pathways near the changed compounds'},
  {title:'Pathway activity from features: mummichog',lang:'bash',code:'pip install mummichog\nmummichog -f features.txt -o mummichog_out -m positive -u 5 -n human_mfn\n# features.txt: m/z, retention time, p-value, statistic\n# works without committing to a single annotation per feature'},
  {title:'Natural-abundance correction for ¹³C tracing',lang:'python',code:'# measured isotopologue intensities for a 6-carbon metabolite\nimport numpy as np\nraw = np.array([1000, 180, 640, 40, 20, 5, 2], dtype=float)   # m+0 .. m+6\n\n# IsoCor does this properly; the principle: deconvolve the natural-abundance\n# contribution of all other atoms before interpreting the 13C pattern\nfrom isocor import mscorrectors\ncorr = mscorrectors.MetaboliteCorrectorFactory(\n    formula="C6H12O6", tracer="13C", resolution=70000,\n    mz_of_resolution=200, charge=1, data_isotopes=None, derivative_formula="")\ncorrected, _, _, _ = corr.correct(raw)\nprint(np.round(corrected / corrected.sum(), 3))',note:'Uncorrected MIDs overstate labelling: roughly 1.1% of carbon is naturally ¹³C, which compounds across six carbons.'}],
 sim:'topoLab', simTitle:'Lab: does position in the pathway matter?', simIntro:'Click metabolites to mark them as significantly changed. The enrichment p-value only counts them; the impact score asks where they sit. Use the buttons to compare four hub hits with four leaf hits.',
 sims:{topoLab}, anims:{layers,tracing},
 pitfalls:[
  {t:'Reading flux from pool size',d:'Concentrations reflect the balance of supply and demand. Use tracing or modelling for rate claims.'},
  {t:'Whole-database background',d:'Enrichment against all KEGG compounds when only 200 were measured inflates everything.'},
  {t:'Cofactors as hubs',d:'If ATP, NAD⁺ and water are nodes, every topology score is dominated by them. Check whether they are excluded.'},
  {t:'Unresolved isomers',d:'Glucose and fructose, or leucine and isoleucine, may map to different pathways. State the ambiguity.'},
  {t:'Uncorrected isotopologues',d:'Natural ¹³C abundance inflates apparent labelling; correct before interpreting.'},
  {t:'Pathway boundaries as biology',d:'Database pathways are curated conveniences with arbitrary edges; a "significant pathway" is a label, not a mechanism.'}],
 practice:{intro:'Pathway databases are incomplete, overlapping and unevenly annotated, and that unevenness produces most of the results people find exciting.',dos:['<b>Declare the database and version</b> — Reactome, KEGG, WikiPathways and GO give different answers.','<b>Use the measurable background</b>, not the whole genome.','<b>Prefer rank-based or competitive methods</b> (GSEA, fgsea, CAMERA) when you have a full ranking.','<b>Collapse redundant terms</b> before presenting (leading-edge overlap, clustering, or a tool like Metascape).','<b>Report gene-set size and the overlapping genes</b> for every term claimed.','<b>Account for gene-length and expression bias</b> where the method requires it (GOseq for RNA-seq).','<b>Interpret direction carefully</b> — many pathway definitions mix activators and inhibitors.'],donts:['<b>Don\'t use the whole genome as background</b> when only part was measured.','<b>Don\'t report \'metabolism\' or \'signal transduction\' as a finding</b> — large sets are significant with almost any input list.','<b>Don\'t count the same gene\'s evidence twice</b> across nested GO terms and present it as independent support.','<b>Don\'t use a threshold-based test and then describe it as GSEA.</b>','<b>Don\'t infer pathway activity from mean expression</b> of the member genes without acknowledging what that assumes.','<b>Don\'t claim a metabolic flux change from transcript-level pathway enrichment.</b>'],recovery:[{s:'Everything is enriched',c:'Wrong background, or a very long input list.',f:'Use the measured background and tighten the input list; consider a rank-based method instead.'},{s:'Top terms are huge and generic',c:'Set-size bias.',f:'Report set sizes and restrict to a sensible range (e.g. 15–300 genes); emphasise specific terms.'},{s:'Dozens of near-identical terms',c:'Database redundancy.',f:'Cluster by gene overlap and report representatives with the cluster size.'},{s:'Different databases give different stories',c:'Different curation scope.',f:'Report the agreement and the disagreement; do not pick the database that agrees with the hypothesis.'},{s:'Enrichment disappears with a different method',c:'Threshold sensitivity.',f:'Prefer the rank-based result; a finding that depends on the cutoff is weak.'}],rules:'<b>Background, set size, redundancy.</b> Fix all three before interpreting a pathway list.'},
 quiz:[
  {q:'A metabolite pool is unchanged between conditions. What can you conclude about its flux?',o:['Flux is unchanged','Little: supply and demand may both have changed','Flux increased','Flux is zero'],a:1,why:'Steady pools are consistent with many different rates.'},
  {q:'What does a pathway "impact" score add to an enrichment p-value?',o:['Multiple-testing correction','Weighting by where the changed metabolites sit in the pathway structure','Flux estimates','Better identification'],a:1,why:'Topology methods use centrality so that branch-point changes count more.'},
  {q:'Why exclude currency metabolites such as ATP and NAD⁺ from topology analysis?',o:['They are not real metabolites','They connect to nearly everything and would dominate centrality','They are unmeasurable','They have no KEGG ID'],a:1,why:'Hub cofactors swamp the structural signal.'},
  {q:'From [U-¹³C]glucose, m+2 citrate indicates carbon entering via…',o:['Reductive carboxylation','Pyruvate dehydrogenase into acetyl-CoA','Glutaminolysis','The pentose phosphate pathway'],a:1,why:'Two labelled carbons arrive with acetyl-CoA through PDH.'},
  {q:'Which background should metabolite enrichment use?',o:['All compounds in HMDB','The compounds detectable on your platform','Only the significant ones','All KEGG pathways'],a:1,why:'The universe must be what could have been detected.'},
  {q:'Which method quantifies fluxes from labelling data?',o:['MSEA','¹³C metabolic flux analysis','ORA','PCA'],a:1,why:'MFA fits a flux map to measured mass isotopologue distributions.'}],
 resources:[
  {t:'MetaboAnalyst',u:'https://www.metaboanalyst.ca/',d:'enrichment, topology and joint pathway analysis'},
  {t:'FELLA',u:'https://bioconductor.org/packages/FELLA/',d:'network diffusion over KEGG'},
  {t:'mummichog',u:'https://github.com/shuzhao-li/mummichog',d:'pathway activity from m/z features'},
  {t:'RefMet',u:'https://www.metabolomicsworkbench.org/databases/refmet/',d:'metabolite name standardisation'},
  {t:'IsoCor',u:'https://isocor.readthedocs.io/',d:'natural-abundance correction for tracing'},
  {t:'INCA',u:'https://mfa.vueinnovations.com/',d:'¹³C metabolic flux analysis'},
  {t:'SMPDB',u:'https://smpdb.ca/',d:'small molecule pathway database'}]
});
})();
