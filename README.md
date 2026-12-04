# Reads to Results — NGS & omics learning app

Static web app (HTML/CSS/JS, no build step). Phase 1 modules: NGS foundations, WGS & variant calling,
bulk RNA-seq, ChIP/ATAC-seq, single-cell RNA-seq, LC-MS proteomics & PTMs, Nextflow pipelines.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000

## Host on GitHub Pages
Push this folder to a repository and turn on Settings -> Pages (deploy from branch, root).
When the app is hosted here (outside claude.ai), the "Progress & sync" page can commit
progress.json straight to a repository using a fine-grained token with
"Contents: read and write" on that repository only.

## Add a module
Copy any file in js/modules/, change the id, and add a <script> tag in index.html.
Its id must match an item id in js/catalog.js for it to appear on the course map.
