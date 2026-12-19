#!/usr/bin/env bash
# Uso: scripts/qa/medir.sh <rotulo>
# Build + preview (4173) + Lighthouse mobile e desktop; imprime metricas.
set -euo pipefail
ROTULO="${1:?uso: medir.sh <rotulo>}"
cd "$(dirname "$0")/../.."
OUT=docs/superpowers/perf
mkdir -p "$OUT"
npx vite build >/dev/null
npx vite preview --port 4173 --strictPort >/tmp/medir-preview.log 2>&1 &
PID=$!
trap 'kill "$PID" 2>/dev/null || true' EXIT
for _ in $(seq 1 30); do
  curl -sf http://127.0.0.1:4173/ >/dev/null && break
  sleep 1
done
URL=http://127.0.0.1:4173/
FLAGS='--headless=new --no-sandbox'
npx --yes lighthouse "$URL" --quiet --only-categories=performance --output=json \
  --output-path="$OUT/lh-$ROTULO-mobile.json" --chrome-flags="$FLAGS"
npx --yes lighthouse "$URL" --quiet --only-categories=performance --preset=desktop --output=json \
  --output-path="$OUT/lh-$ROTULO-desktop.json" --chrome-flags="$FLAGS"
node -e '
const fs=require("fs"),zlib=require("zlib");
const [out, r]=process.argv.slice(1);
const html=fs.readFileSync("dist/index.html","utf8");
let js=0;
for (const m of html.matchAll(/(?:src|href)="([^"]+\.js)"/g)) {
  const f="dist"+m[1].replace(/^\.?\//,"/");
  if (fs.existsSync(f)) js+=zlib.gzipSync(fs.readFileSync(f)).length;
}
for (const f of ["mobile","desktop"]) {
  const j=JSON.parse(fs.readFileSync(out+"/lh-"+r+"-"+f+".json"));
  const a=j.audits;
  console.log(r+" "+f+": perf="+Math.round(j.categories.performance.score*100)+
    " LCP="+Math.round(a["largest-contentful-paint"].numericValue)+"ms"+
    " TBT="+Math.round(a["total-blocking-time"].numericValue)+"ms"+
    " CLS="+a["cumulative-layout-shift"].numericValue.toFixed(3));
}
console.log(r+" JS inicial gzip="+(js/1024).toFixed(1)+" KB");
' "$OUT" "$ROTULO"
