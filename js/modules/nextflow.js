/* Module: Nextflow pipelines */
(function(){
const R=window.R2R, esc=R.esc;
const stage=(el,vb,h=320)=>{ el.insertAdjacentHTML('afterbegin',`<div class="stage" style="min-height:${h}px"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg></div>`); return R.$('svg',el); };

/* ---- hero: dataflow ---- */
function nfflow(el,opt){
  const svg=stage(el,'0 0 800 360',opt.hero?300:320); const samples=['S1','S2','S3','S4']; let t=0;
  const P=[{n:'FASTQC',x:250,y:90},{n:'SALMON_QUANT',x:250,y:230},{n:'MULTIQC',x:620,y:160}];
  const draw=()=>{ const k=(t/5200)%1; let g=`<text x="20" y="30" font-size="18" font-weight="700" font-family="Space Grotesk, Inter, system-ui, sans-serif" fill="var(--ink)">Channels carry data; each item spawns a task</text>`;
    g+=`<text x="30" y="70" font-size="12.5" fill="var(--mute)">channel.fromFilePairs()</text>`;
    samples.forEach((s,i)=>{ g+=`<rect x="30" y="${84+i*48}" width="86" height="32" rx="16" fill="var(--panel2)" stroke="var(--line)"/><text x="73" y="${105+i*48}" text-anchor="middle" font-size="13" font-family="JetBrains Mono, ui-monospace, monospace" fill="var(--ink)">[${s}, R1/R2]</text>`; });
    g+=`<path d="M120,160 C170,160 170,110 205,110 M120,160 C170,160 170,250 205,250" stroke="var(--line)" stroke-width="2.5" fill="none"/><path d="M415,110 C520,110 520,180 575,180 M415,250 C520,250 520,180 575,180" stroke="var(--line)" stroke-width="2.5" fill="none"/>`;
    P.forEach((p,pi)=>{ g+=`<rect x="${p.x-45}" y="${p.y-36}" width="${pi===2?150:210}" height="72" rx="12" fill="var(--bg)" stroke="var(--C)" stroke-width="2"/><text x="${p.x-35}" y="${p.y-14}" font-size="13" font-weight="700" fill="var(--ink)">process ${p.n}</text>`;
      if(pi<2) samples.forEach((s,i)=>{ const st=Math.max(0,Math.min(1,(k-0.12-i*0.07-pi*0.03)*5)); g+=`<rect x="${p.x-35+i*48}" y="${p.y+2}" width="42" height="22" rx="5" fill="${st>=1?'var(--A)':st>0?'var(--G)':'var(--panel2)'}"/><text x="${p.x-14+i*48}" y="${p.y+17}" text-anchor="middle" font-size="11" fill="${st>0?'#fff':'var(--mute)'}" font-family="JetBrains Mono, ui-monospace, monospace">${s}</text>`; });
      else { const st=k>0.72?1:0; g+=`<rect x="${p.x-35}" y="${p.y+2}" width="130" height="22" rx="5" fill="${st?'var(--A)':'var(--panel2)'}"/><text x="${p.x+30}" y="${p.y+17}" text-anchor="middle" font-size="11" fill="${st?'#fff':'var(--mute)'}">.collect() → 1 task</text>`; } });
    samples.forEach((s,i)=>{ const pk=Math.max(0,Math.min(1,(k-i*0.07)*6)); if(pk>0&&pk<1){ const x=120+pk*85, y=160+(i%2?1:-1)*pk*90*0.55; g+=`<circle cx="${x}" cy="${y}" r="7" fill="var(--C)"/>`; } });
    if(k>0.55&&k<0.72){ const pk=(k-0.55)/0.17; g+=`<circle cx="${415+pk*160}" cy="${110+pk*70}" r="7" fill="var(--A)"/><circle cx="${415+pk*160}" cy="${250-pk*70}" r="7" fill="var(--A)"/>`; }
    g+=`<text x="30" y="318" font-size="12.5" fill="var(--mute)">Green = finished task (cached in work/ by a hash of its inputs and script). Amber = running in parallel.</text><text x="30" y="340" font-size="12.5" fill="var(--mute)">With -resume, finished tasks are skipped when nothing about them changed.</text>`;
    svg.innerHTML=g; };
  const st=R.controls(el,{step:()=>{t+=500;draw();},reset:()=>{t=0;draw();}}); draw();
  R.loop(el,dt=>{ if(!st.playing)return; t+=dt; draw(); });
}

/* ---- lab: channel operators ---- */
const fmt=v=>Array.isArray(v)?'['+v.map(fmt).join(', ')+']':typeof v==='string'?`'${v}'`:String(v);
const OPS={
 map:{code:"reads_ch.map { id, files -> [ id, files.size() ] }",in:{reads_ch:[['S1',['S1_R1.fq','S1_R2.fq']],['S2',['S2_R1.fq','S2_R2.fq']],['S3',['S3_R1.fq','S3_R2.fq']]]},run:c=>c.reads_ch.map(([id,f])=>[id,f.length]),d:'Transform every item. The closure receives the tuple elements and returns the new item.'},
 filter:{code:"reads_ch.filter { id, files -> id != 'S2' }",in:{reads_ch:[['S1',['S1_R1.fq','S1_R2.fq']],['S2',['S2_R1.fq','S2_R2.fq']],['S3',['S3_R1.fq','S3_R2.fq']]]},run:c=>c.reads_ch.filter(([id])=>id!=='S2'),d:'Keep items for which the closure is true.'},
 flatten:{code:"reads_ch.map { id, files -> files }.flatten()",in:{reads_ch:[['S1',['S1_R1.fq','S1_R2.fq']],['S2',['S2_R1.fq','S2_R2.fq']]]},run:c=>c.reads_ch.flatMap(([,f])=>f),d:'Emit each element of nested lists as its own item.'},
 collect:{code:"qc_ch.collect()",in:{qc_ch:['S1_fastqc.zip','S2_fastqc.zip','S3_fastqc.zip']},run:c=>[c.qc_ch],d:'Wait for the channel to finish and emit everything as one list — e.g. all reports into one MultiQC task. The result is a value channel.'},
 groupTuple:{code:"lanes_ch.groupTuple()",in:{lanes_ch:[['S1','L001.fq'],['S2','L001.fq'],['S1','L002.fq'],['S2','L002.fq']]},run:c=>{const m=new Map(); c.lanes_ch.forEach(([k,v])=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);}); return [...m].map(([k,v])=>[k,v]);},d:'Group items by their first element (the key): merge lanes or replicates of one sample.'},
 join:{code:"quant_ch.join(meta_ch)",in:{quant_ch:[['S1','S1/quant.sf'],['S2','S2/quant.sf'],['S3','S3/quant.sf']],meta_ch:[['S3','treated'],['S1','control'],['S2','treated']]}, run:c=>c.quant_ch.map(([k,v])=>{const m=c.meta_ch.find(x=>x[0]===k);return m?[k,v,m[1]]:null;}).filter(Boolean),d:'Match items of two channels by key, whatever order they arrive in — the safe way to bring a sample\'s results back together.'},
 combine:{code:"reads_ch.combine(index_ch)",in:{reads_ch:[['S1','S1.fq'],['S2','S2.fq']],index_ch:['salmon_idx/']},run:c=>c.reads_ch.flatMap(r=>c.index_ch.map(i=>[...r,i])),d:'Cartesian product: pair every read set with every reference (or parameter value).'},
 mix:{code:"fastqc_ch.mix(salmon_ch)",in:{fastqc_ch:['S1_fastqc.zip','S2_fastqc.zip'],salmon_ch:['S1/quant','S2/quant']},run:c=>[c.fastqc_ch[0],c.salmon_ch[0],c.fastqc_ch[1],c.salmon_ch[1]],d:'Merge channels into one stream (order not guaranteed).'},
 branch:{code:"meta_ch.branch { id, cond ->\n    control: cond == 'control'\n    treated: cond == 'treated' }",in:{meta_ch:[['S1','control'],['S2','treated'],['S3','treated'],['S4','control']]},run:c=>({control:c.meta_ch.filter(x=>x[1]==='control'),treated:c.meta_ch.filter(x=>x[1]==='treated')}),d:'Route items to named output channels by condition (ch.control, ch.treated).'},
 splitCsv:{code:"channel.fromPath('samplesheet.csv')\n    .splitCsv(header: true)\n    .map { row -> [ row.sample, [ file(row.fastq_1), file(row.fastq_2) ] ] }",in:{'samplesheet.csv':['sample,fastq_1,fastq_2','S1,S1_R1.fq.gz,S1_R2.fq.gz','S2,S2_R1.fq.gz,S2_R2.fq.gz']},run:c=>c['samplesheet.csv'].slice(1).map(l=>{const [s,a,b]=l.split(',');return [s,[a,b]];}),d:'The nf-core way to start a pipeline: read a samplesheet into [id, files] tuples.'}
};
function opLab(el){
  el.innerHTML=`<div class="filters" id="opb">${Object.keys(OPS).map((k,i)=>`<button data-k="${k}" class="${i?'':'on'}">${k}</button>`).join('')}</div><div id="opv"></div>`;
  const show=k=>{ const o=OPS[k]; const out=o.run(o.in); const v=R.$('#opv',el);
    const chips=(arr,c)=>arr.map((x,i)=>`<span class="chip op-chip" style="animation-delay:${i*.18}s;border:1px solid ${c}">${esc(fmt(x))}</span>`).join(' ');
    const outHtml=Array.isArray(out)?`<div class="op-row">${chips(out,'var(--A)')}</div>`:Object.entries(out).map(([n,a])=>`<p class="note" style="margin:6px 0 2px">.${n}</p><div class="op-row">${chips(a,'var(--A)')}</div>`).join('');
    v.innerHTML=`<p>${o.d}</p><div class="op-grid"><div><h4>Input channel${Object.keys(o.in).length>1?'s':''}</h4>${Object.entries(o.in).map(([n,a])=>`<p class="note" style="margin:6px 0 2px">${esc(n)}</p><div class="op-row">${chips(a,'var(--C)')}</div>`).join('')}</div>
      <div>${R.codeBlock({title:'Operator',lang:'groovy',code:o.code})}</div><div><h4>Output</h4>${outHtml}</div></div>`; };
  R.$('#opb',el).onclick=e=>{const b=e.target.closest('button'); if(!b)return; R.$$('#opb button',el).forEach(x=>x.classList.toggle('on',x===b)); show(b.dataset.k);};
  show('map');
}

R.register({
 id:'nextflow', title:'Building Nextflow pipelines', short:'Nextflow pipelines', track:'Pipelines & integration', color:'var(--ink)', level:'Intermediate', time:'≈ 6 hours', hero:'nfflow',
 tagline:'Turn the commands from every other module into reproducible, resumable, portable pipelines: processes, channels, operators, modules, configs, containers, nf-core and tests.',
 overview:`<p>Every module in this course ends in a chain of tools. Running them by hand for 3 samples is fine; for 300 samples, on a cluster, for a paper someone must reproduce, it is not. <b>Nextflow</b> is a workflow manager built on the <b>dataflow</b> model: you describe <i>processes</i> (a tool invocation with declared inputs and outputs) and connect them with <i>channels</i>; Nextflow works out what can run in parallel, submits tasks to your laptop, an HPC scheduler or the cloud, caches every result, and restarts only what changed.</p>
 <p><b>nf-core</b> is a community of more than 100 peer-reviewed Nextflow pipelines (rnaseq, sarek, atacseq, scrnaseq, quantms, methylseq, mag…) plus 1,000+ reusable modules. Learning Nextflow means you can run, read, modify and contribute to all of them — including proteomics and multi-omics integration pipelines.</p>`,
 objectives:['Write processes with inputs, outputs, scripts and directives','Create channels from files and samplesheets, and combine them with operators','Structure a DSL2 pipeline into modules and subworkflows','Configure profiles, resources, executors (Slurm, cloud) and containers','Use -resume, work directories, reports and nf-test','Run, customise and contribute to nf-core pipelines'],
 concepts:[
  {title:'Why a workflow manager',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Problem with shell scripts</th><th>What Nextflow does</th></tr></thead><tbody>
  <tr><td>One failure means rerunning everything</td><td>Every task is cached by a hash of its inputs and script; <code>-resume</code> reruns only what changed</td></tr>
  <tr><td>Parallelism is hand-written</td><td>Each item in a channel becomes an independent task, run in parallel automatically</td></tr>
  <tr><td>Different on laptop vs cluster vs cloud</td><td>Executors (local, Slurm, SGE, PBS, LSF, AWS Batch, Google Batch, Azure, Kubernetes) are a config change</td></tr>
  <tr><td>"Works on my machine"</td><td>Per-process containers (Docker, Singularity/Apptainer, Podman) or conda environments; Wave builds containers on the fly</td></tr>
  <tr><td>What did I run?</td><td>Execution reports, timelines, traces, the exact command in every <code>work/</code> directory, and version pinning with <code>-r</code></td></tr></tbody></table></div>
  <p>Snakemake (Python, file-based rules pulled backwards from targets), CWL/WDL (declarative standards) are alternatives; Nextflow's push-based channels and the size of nf-core make it the most common choice for omics core facilities.</p>`},
  {title:'Processes and channels',html:`<p>A <b>process</b> wraps one step. It declares <b>inputs</b> (what it needs from channels), <b>outputs</b> (files or values it emits) and a <b>script</b>. Each set of inputs creates a <b>task</b> run in its own directory under <code>work/</code>.</p>
  ${R.codeBlock({title:'A process',lang:'groovy',code:"process FASTQC {\n    tag \"$sample\"                      // label shown in the log\n    cpus 2\n    conda 'bioconda::fastqc=0.12.1'\n    publishDir \"${params.outdir}/fastqc\", mode: 'copy'\n\n    input:\n    tuple val(sample), path(reads)\n\n    output:\n    path \"*_fastqc.{zip,html}\", emit: zip\n\n    script:\n    \"\"\"\n    fastqc -t ${task.cpus} ${reads}\n    \"\"\"\n}"})}
  <p>A <b>channel</b> is an asynchronous queue of items. <b>Queue channels</b> are consumed item by item (one task per item). <b>Value channels</b> hold a single value that can be read any number of times — a reference index, for example. A process whose inputs are all values emits value channels; <code>collect()</code> also returns a value channel. Mixing them up is the most common beginner bug: a process fed one queue channel with one item runs exactly once.</p>`},
  {title:'Operators',html:`<p>Operators transform and connect channels: <code>map</code>, <code>filter</code>, <code>flatten</code>, <code>collect</code>, <code>groupTuple</code>, <code>join</code>, <code>combine</code>, <code>mix</code>, <code>branch</code>, <code>splitCsv</code>, <code>view</code> (print for debugging) and more. The interactive lab below runs ten of them on example data.</p>
  <p>The core convention in nf-core: every item is a tuple <code>[ meta, files ]</code>, where <code>meta</code> is a map such as <code>[id:'S1', single_end:false, condition:'treated']</code>. Metadata travels with the data, so joins and grouping stay correct however tasks are scheduled.</p>`},
  {title:'Modules, subworkflows and pipeline layout',html:`<p>DSL2 lets you put each process in its own file and <code>include</code> it. Group related processes into <b>subworkflows</b> with <code>take:</code>, <code>main:</code> and <code>emit:</code> blocks. A typical layout:</p>
  <pre class="readout" style="background:var(--codebg);padding:12px;border-radius:10px;font-size:13px;white-space:pre">my-pipeline/
├── main.nf                 entry workflow
├── nextflow.config         params, profiles, resources
├── modules/
│   ├── fastqc.nf
│   ├── salmon_index.nf
│   ├── salmon_quant.nf
│   └── multiqc.nf
├── subworkflows/quant.nf
├── assets/samplesheet.csv
├── conf/test.config        tiny test data profile
└── tests/                  nf-test files</pre>
  <p>nf-core modules (<code>nf-core modules install salmon/quant</code>) drop in ready-made, tested processes with containers, version reporting and stub runs.</p>`},
  {title:'Configuration, executors and containers',html:`${R.codeBlock({title:'nextflow.config',lang:'groovy',code:"params {\n    input       = 'samplesheet.csv'\n    transcripts = 'ref/transcripts.fa.gz'\n    outdir      = 'results'\n}\n\nprocess {\n    cpus   = 2\n    memory = 4.GB\n    withName: 'SALMON_.*' { cpus = 8; memory = 16.GB }\n    errorStrategy = { task.exitStatus in [137,140] ? 'retry' : 'terminate' }\n    maxRetries = 2\n}\n\nprofiles {\n    conda  { conda.enabled = true }\n    docker { docker.enabled = true; wave.enabled = true; wave.strategy = 'conda' }\n    apptainer { apptainer.enabled = true; apptainer.autoMounts = true }\n    slurm  { process.executor = 'slurm'; process.queue = 'standard' }\n    test   { params.input = \"${projectDir}/assets/test_samplesheet.csv\" }\n}\n\nreport.enabled   = true\ntimeline.enabled = true\ntrace.enabled    = true"})}
  <p>Combine profiles at run time: <code>-profile test,docker</code> on a laptop, <code>-profile apptainer,slurm</code> on HPC. Retrying with more memory on exit code 137 (out-of-memory kill) is a common pattern; <code>memory = { 4.GB * task.attempt }</code> grows it on each retry. Keep site-specific settings (queues, scratch, cache paths) in a separate config passed with <code>-c</code>, so the pipeline stays portable.</p>`},
  {title:'Testing, nf-core and good practice',html:`<ul><li><b>Small test data</b> and a <code>test</code> profile that runs in minutes; run it in CI (GitHub Actions) on every change.</li>
  <li><b>nf-test</b> for unit tests of processes, subworkflows and whole pipelines, with snapshots of outputs.</li>
  <li><b>Stub runs</b> (<code>-stub</code>) check the wiring of channels without running tools.</li>
  <li><b>Pin versions</b>: <code>nextflow run nf-core/rnaseq -r 3.14.0</code>; record container versions (nf-core pipelines write <code>software_versions.yml</code>).</li>
  <li><b>Validate inputs</b> with a JSON schema (nf-schema plugin) so a typo in the samplesheet fails fast.</li>
  <li><b>nf-core tools</b>: <code>nf-core pipelines create</code> scaffolds a pipeline from the template; <code>nf-core pipelines lint</code> checks it; <code>nf-core pipelines launch</code> builds a params file interactively.</li>
  <li><b>Seqera Platform</b> (free tier) monitors runs, manages compute environments and shares pipelines in a team.</li></ul>`},
  {title:'Pipelines for proteomics and multi-omics',html:`<div class="tbl"><table class="stack ref"><thead><tr><th>Need</th><th>nf-core pipeline</th></tr></thead><tbody>
  <tr><td>Germline/somatic variants</td><td>sarek</td></tr><tr><td>Bulk RNA-seq</td><td>rnaseq, differentialabundance</td></tr>
  <tr><td>ChIP / ATAC / CUT&amp;RUN</td><td>chipseq, atacseq, cutandrun</td></tr><tr><td>Single-cell</td><td>scrnaseq, scdownstream</td></tr>
  <tr><td>Spatial</td><td>spatialvi, molkart, mcmicro</td></tr><tr><td>Methylation</td><td>methylseq</td></tr>
  <tr><td>Metagenomics</td><td>ampliseq, taxprofiler, mag</td></tr><tr><td>Proteomics (DDA, TMT, DIA)</td><td>quantms; mhcquant for immunopeptidomics</td></tr>
  <tr><td>Metabolomics</td><td>metaboigniter</td></tr><tr><td>Long reads</td><td>nanoseq, pacvar</td></tr></tbody></table></div>
  <p><b>A multi-omics pattern.</b> Run one pipeline per data type (e.g. rnaseq and quantms) with a shared sample sheet of IDs, then a small integration pipeline of your own: a process that loads both result matrices, matches samples with <code>join</code> on <code>meta.id</code>, and runs MOFA+ or DIABLO in an R container. Keeping each layer's pipeline unchanged and versioned makes the integration step reproducible. For proteomics and PTM work, wrap DIA-NN in a process (licence permitting; it is available as a container), emit the report, and add your site-level statistics as downstream processes.</p>`}
 ],
 workflow:{title:'Building and shipping your own pipeline',steps:[
  {phase:'pre',name:'Prototype the commands',tools:'bash, conda',in:'Example data',out:'Working commands',what:'Run each tool by hand on one small sample. Decide inputs, outputs and parameters for every step.'},
  {phase:'pre',name:'Write processes',tools:'Nextflow DSL2',in:'Working commands',out:'modules/*.nf',what:'One process per step with tag, resources, conda/container and declared outputs (emit names).',lang:'groovy',cmd:'process SALMON_QUANT {\n    tag \"$sample\"\n    input:\n    path index\n    tuple val(sample), path(reads)\n    output:\n    path \"$sample\", emit: quant\n    script:\n    \"\"\"\n    salmon quant -i $index -l A -1 ${reads[0]} -2 ${reads[1]} -p $task.cpus -o $sample\n    \"\"\"\n}'},
  {phase:'core',name:'Create input channels',tools:'channel factories',in:'modules/*.nf',out:'Channels',what:'Read a samplesheet with splitCsv (or fromFilePairs for a quick start) into [sample, files] tuples.',lang:'groovy',cmd:"reads_ch = channel.fromPath(params.input)\n    .splitCsv(header: true)\n    .map { row -> [ row.sample, [ file(row.fastq_1), file(row.fastq_2) ] ] }"},
  {phase:'core',name:'Wire the workflow',tools:'workflow block, operators',in:'Channels',out:'main.nf',what:'Call processes like functions; connect outputs with operators; collect reports for MultiQC.',lang:'groovy',cmd:"workflow {\n    FASTQC(reads_ch)\n    SALMON_INDEX(file(params.transcripts))\n    SALMON_QUANT(SALMON_INDEX.out.index, reads_ch)\n    MULTIQC(FASTQC.out.zip.mix(SALMON_QUANT.out.quant).collect())\n}"},
  {phase:'core',name:'Configure & containerise',tools:'nextflow.config, profiles',in:'main.nf',out:'Portable pipeline',what:'Resources per process, profiles for conda/docker/apptainer/slurm, retry strategy, reports.'},
  {phase:'qc',name:'Test small, then resume',tools:'-profile test, -stub, -resume',in:'Portable pipeline',out:'Tested run',what:'Run on tiny data; fix; rerun with -resume so only changed steps execute.',cmd:'nextflow run main.nf -profile test,docker -resume\nnextflow run main.nf -stub -profile test'},
  {phase:'qc',name:'Write nf-tests',tools:'nf-test',in:'Tested run',out:'tests/*.nf.test',what:'Unit tests for processes and the full pipeline, with snapshots; run them in CI.',cmd:'nf-test generate process modules/salmon_quant.nf\nnf-test test --profile docker'},
  {phase:'down',name:'Scale out',tools:'Slurm, AWS/Google Batch',in:'tests/*.nf.test',out:'Production run',what:'Same pipeline, different executor profile; use a shared work directory or cloud bucket.',cmd:'nextflow run user/my-pipeline -r v1.0.0 \\\n  -profile apptainer,slurm --input samples.csv --outdir /scratch/results'},
  {phase:'out',name:'Release & share',tools:'GitHub, nf-core tools, Zenodo',in:'Production run',out:'Versioned pipeline',what:'Tag releases, write docs and a parameter schema, archive with a DOI; consider contributing modules or the whole pipeline to nf-core.'}]},
 codeIntro:'A complete, runnable mini RNA-seq pipeline in three files. Put FASTQs in <code>data/</code> and a transcriptome in <code>ref/</code>, then run <code>nextflow run main.nf -profile conda</code>.',
 code:[
  {title:'main.nf',lang:'groovy',code:"#!/usr/bin/env nextflow\n\nparams.input       = 'samplesheet.csv'\nparams.transcripts = 'ref/transcripts.fa.gz'\nparams.outdir      = 'results'\n\ninclude { FASTQC       } from './modules/fastqc'\ninclude { SALMON_INDEX } from './modules/salmon_index'\ninclude { SALMON_QUANT } from './modules/salmon_quant'\ninclude { MULTIQC      } from './modules/multiqc'\n\nworkflow {\n    reads_ch = channel.fromPath(params.input, checkIfExists: true)\n        .splitCsv(header: true)\n        .map { row -> [ row.sample, [ file(row.fastq_1), file(row.fastq_2) ] ] }\n\n    FASTQC(reads_ch)\n    SALMON_INDEX(file(params.transcripts))          // value input -> value output\n    SALMON_QUANT(SALMON_INDEX.out.index, reads_ch)   // index reused for every sample\n\n    MULTIQC(\n        FASTQC.out.zip.mix(SALMON_QUANT.out.quant).collect()\n    )\n}"},
  {title:'modules/salmon_index.nf, salmon_quant.nf, multiqc.nf',lang:'groovy',code:"process SALMON_INDEX {\n    cpus 8\n    conda 'bioconda::salmon=1.10.3'\n    input:\n    path transcripts\n    output:\n    path 'salmon_idx', emit: index\n    script:\n    \"\"\"\n    salmon index -t ${transcripts} -i salmon_idx -p ${task.cpus}\n    \"\"\"\n}\n\nprocess SALMON_QUANT {\n    tag \"$sample\"\n    cpus 8\n    conda 'bioconda::salmon=1.10.3'\n    publishDir \"${params.outdir}/salmon\", mode: 'copy'\n    input:\n    path index\n    tuple val(sample), path(reads)\n    output:\n    path \"${sample}\", emit: quant\n    script:\n    \"\"\"\n    salmon quant -i ${index} -l A -1 ${reads[0]} -2 ${reads[1]} \\\\\n        --validateMappings -p ${task.cpus} -o ${sample}\n    \"\"\"\n}\n\nprocess MULTIQC {\n    conda 'bioconda::multiqc=1.25'\n    publishDir \"${params.outdir}/multiqc\", mode: 'copy'\n    input:\n    path '*'\n    output:\n    path 'multiqc_report.html'\n    script:\n    \"\"\"\n    multiqc .\n    \"\"\"\n}"},
  {title:'Run, resume and inspect',lang:'bash',code:'nextflow run main.nf -profile conda\n# edit the MULTIQC process, then only it reruns:\nnextflow run main.nf -profile conda -resume\n\nnextflow log                              # past runs\nnextflow log <run_name> -f name,status,duration,workdir\ncat work/3f/9a1c2e*/.command.sh           # the exact command of one task\ncat work/3f/9a1c2e*/.command.log',out:'executor >  local (8)\n[a1/7c3e21] FASTQC (S1)       [100%] 3 of 3 ✔\n[5b/02f9d4] SALMON_INDEX      [100%] 1 of 1 ✔\n[3f/9a1c2e] SALMON_QUANT (S3) [100%] 3 of 3 ✔\n[c8/11ab70] MULTIQC           [100%] 1 of 1 ✔'},
  {title:'An nf-test for SALMON_QUANT',lang:'groovy',code:"nextflow_process {\n    name \"Test SALMON_QUANT\"\n    script \"modules/salmon_quant.nf\"\n    process \"SALMON_QUANT\"\n\n    test(\"quantifies a tiny paired-end sample\") {\n        when {\n            params { outdir = \"$outputDir\" }\n            process {\n                \"\"\"\n                input[0] = file('tests/data/salmon_idx', checkIfExists: true)\n                input[1] = [ 'test', [ file('tests/data/test_R1.fq.gz'), file('tests/data/test_R2.fq.gz') ] ]\n                \"\"\"\n            }\n        }\n        then {\n            assert process.success\n            assert path(\"${process.out.quant[0]}/quant.sf\").exists()\n        }\n    }\n}"},
  {title:'Working with nf-core',lang:'bash',code:'pip install nf-core\nnf-core pipelines list                       # browse pipelines\nnf-core pipelines launch nf-core/rnaseq      # build params interactively\nnextflow run nf-core/rnaseq -r 3.14.0 -profile test,docker --outdir test_out\n\nnf-core pipelines create                     # start your own from the template\nnf-core modules install fastqc               # add a community module\nnf-core pipelines lint'}],
 sim:'opLab', simTitle:'Lab: channel operator playground', simIntro:'Pick an operator to see its input channel(s), the Nextflow code, and the items it emits. These are the operators you will use in almost every pipeline.',
 sims:{opLab}, anims:{nfflow},
 pitfalls:[
  {t:'A process that runs only once',d:'It received a queue channel with one item where a value channel was meant (or vice versa). Check with <code>.view()</code> and use value inputs for references.'},
  {t:'Relying on channel order',d:'Tasks finish in any order. Never zip two channels by position; <code>join</code> on a key.'},
  {t:'Absolute paths in scripts',d:'Tasks run in isolated work directories; declare every file as an input so it is staged in.'},
  {t:'Hard-coded resources',d:'Put cpus/memory in config with <code>withName</code>/<code>withLabel</code>, not in scripts, so users can tune them.'},
  {t:'Filling up the work directory',d:'work/ keeps every intermediate. Clean old runs with <code>nextflow clean -f -before &lt;run&gt;</code> and use scratch space.'},
  {t:'Unpinned versions',d:'Always run pipelines with <code>-r</code> and pinned containers; "latest" is not reproducible.'}],
 quiz:[
  {q:'What does -resume do?',o:['Restarts the run from scratch','Reuses cached tasks whose inputs and script are unchanged, and runs only the rest','Resumes a paused cluster job','Reruns failed samples only after deleting work/'],a:1,why:'Task hashes over inputs, script and container decide what can be reused.'},
  {q:'Three samples flow into SALMON_QUANT together with SALMON_INDEX.out.index from a single index task. Why does it run three times, not once?',o:['Because of -resume','The index output is a value channel (all inputs of SALMON_INDEX were values), so it is reused for each sample','Nextflow always runs three tasks','The samplesheet has three columns'],a:1,why:'A value channel can be read any number of times; the queue channel of reads drives the number of tasks.'},
  {q:'Which operator safely pairs each sample\'s quantification with its metadata?',o:['mix','combine','join on the sample ID','flatten'],a:2,why:'join matches by key regardless of arrival order.'},
  {q:'How do you run the same pipeline on Slurm instead of locally?',o:['Rewrite each process','Select a profile/config that sets process.executor = "slurm"','Use a different Nextflow binary','Add sbatch to each script'],a:1,why:'Executors are configuration, not code.'},
  {q:'What is collect() typically used for?',o:['Splitting a samplesheet','Gathering all per-sample reports into one MultiQC task','Removing duplicates','Grouping lanes by sample'],a:1,why:'collect waits for all items and emits a single list.'},
  {q:'What does nf-core\'s [meta, files] convention give you?',o:['Smaller containers','Sample metadata travelling with the data through every step','Faster alignment','Automatic statistics'],a:1,why:'Grouping and joining by meta.id stays correct whatever order tasks finish.'}],
 resources:[
  {t:'Nextflow training (official)',u:'https://training.nextflow.io/',d:'Hello Nextflow → nf-core → advanced'},
  {t:'Nextflow documentation',u:'https://www.nextflow.io/docs/latest/',d:'processes, channels, operators, config'},
  {t:'nf-core',u:'https://nf-co.re/',d:'pipelines, modules, guidelines'},
  {t:'nf-core tutorials',u:'https://nf-co.re/docs/tutorials',d:'contributing modules and pipelines'},
  {t:'nf-test',u:'https://www.nf-test.com/',d:'testing framework'},
  {t:'Nextflow patterns',u:'https://nextflow-io.github.io/patterns/',d:'recipes for common problems'},
  {t:'Seqera community forum',u:'https://community.seqera.io/',d:'ask questions'}]
});
})();
