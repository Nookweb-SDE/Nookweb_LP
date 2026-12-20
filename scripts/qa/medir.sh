#!/usr/bin/env bash
# Uso: scripts/qa/medir.sh <rotulo> [rodadas]   (rodadas: padrao 3; imprime a mediana)
# Build + vite preview (4173) + Lighthouse 12.8.2 mobile e desktop.
# Logs e JSONs de cada rodada ficam em $MEDIR_TMP (padrao /tmp/medir-<rotulo>);
# so o JSON da rodada mediana (por performance) vai para docs/superpowers/perf.
set -euo pipefail
ROTULO="${1:?uso: medir.sh <rotulo> [rodadas]}"
RODADAS="${2:-3}"
cd "$(dirname "$0")/../.."
OUT=docs/superpowers/perf
TMP="${MEDIR_TMP:-/tmp/medir-$ROTULO}"
mkdir -p "$OUT" "$TMP"
LH="npx --yes lighthouse@12.8.2"
node_modules/.bin/vite build >"$TMP/build.log" 2>&1
# o servidor e o proprio node do vite (nao o npx), para o kill pegar o PID certo
node_modules/.bin/vite preview --port 4173 --strictPort >"$TMP/preview.log" 2>&1 &
PID=$!
trap 'kill "$PID" 2>/dev/null || true' EXIT
for _ in $(seq 1 30); do
  curl -sf http://127.0.0.1:4173/ >/dev/null && break
  sleep 1
done
URL=http://127.0.0.1:4173/
FLAGS='--headless=new --no-sandbox'
for i in $(seq 1 "$RODADAS"); do
  $LH "$URL" --quiet --only-categories=performance --output=json \
    --output-path="$TMP/lh-mobile-$i.json" --chrome-flags="$FLAGS" >>"$TMP/lh.log" 2>&1
  $LH "$URL" --quiet --only-categories=performance --preset=desktop --output=json \
    --output-path="$TMP/lh-desktop-$i.json" --chrome-flags="$FLAGS" >>"$TMP/lh.log" 2>&1
done
node -e '
const fs=require("fs"),zlib=require("zlib");
const [out, tmp, r, n]=process.argv.slice(1);
const html=fs.readFileSync("dist/index.html","utf8");
let js=0;
for (const m of html.matchAll(/(?:src|href)="([^"]+\.js)"/g)) {
  const f="dist"+m[1].replace(/^\.?\//,"/");
  if (fs.existsSync(f)) js+=zlib.gzipSync(fs.readFileSync(f)).length;
}
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
for (const f of ["mobile","desktop"]) {
  const rs=[];
  for (let i=1;i<=+n;i++) rs.push(JSON.parse(fs.readFileSync(tmp+"/lh-"+f+"-"+i+".json")));
  const g=(j,k)=>j.audits[k].numericValue;
  const perf=rs.map(j=>Math.round(j.categories.performance.score*100));
  const mid=[...rs.keys()].sort((a,b)=>perf[a]-perf[b])[Math.floor(rs.length/2)];
  fs.copyFileSync(tmp+"/lh-"+f+"-"+(mid+1)+".json", out+"/lh-"+r+"-"+f+".json");
  console.log(r+" "+f+" (mediana de "+n+"): perf="+med(perf)+" ["+perf.join(",")+"]"+
    " LCP="+Math.round(med(rs.map(j=>g(j,"largest-contentful-paint"))))+"ms"+
    " TBT="+Math.round(med(rs.map(j=>g(j,"total-blocking-time"))))+"ms"+
    " CLS="+med(rs.map(j=>g(j,"cumulative-layout-shift"))).toFixed(3));
}
console.log(r+" JS inicial gzip="+(js/1024).toFixed(1)+" KB");
' "$OUT" "$TMP" "$ROTULO" "$RODADAS"
