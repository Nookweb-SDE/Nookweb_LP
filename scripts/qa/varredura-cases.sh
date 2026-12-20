#!/usr/bin/env bash
# Varredura da secao Cases como visitante.
# Uso: scripts/qa/varredura-cases.sh [url] [largura]   (padrao: http://127.0.0.1:5174/ 1440)
# Iframes so passam se a origem estiver na lista branca (izai.dev, impulsotech.dev, monosphera-aegis.vercel.app, grupowr2servicos.com.br).
# Percorre as categorias e todas as variantes pelo menu e pelas setas. Imprime
#   cat/variante imgs_quebradas iframes_fora_da_lista overflow_x vazio
# Sai com 1 se qualquer numero for > 0 (ou se os casos 1 e 3 do Review Focus falharem).
set -u
URL="${1:-http://127.0.0.1:5174/}"
W="${2:-1440}"
case "$W" in 390) H=844;; 768) H=1024;; *) H=900;; esac
DIR="$(cd "$(dirname "$0")" && pwd)"
S=$(~/bin/qa-navegador/slot.sh varredura)
C="clica --lab --slot $S"
# eval com ate 3 tentativas: o navegador headless sem GPU as vezes estoura o timeout do CDP
ev() { local o t; for t in 1 2 3; do o=$($C eval "$1" 2>/dev/null) && [ -n "$o" ] && { printf '%s' "$o"; return 0; }; sleep 2; done; return 1; }
PY='import sys,json
raw=sys.stdin.read()
try:
    d=json.loads(raw)
    d=json.loads(d) if isinstance(d,str) else d
except Exception:
    print("ERRO ao ler:",raw[:300]); sys.exit(2)
if isinstance(d,dict) and ("_erro" in d or "erro" in d):
    print("ERRO:",d.get("_erro") or d.get("erro")); sys.exit(2)
mode=sys.argv[1]
if mode=="n": print(d["n"])
elif mode=="tot": print(d["tot"])
elif mode=="cat":
    bad=0
    for l in [d]:
        s=l["quebradas"]+l["iframes"]+l["ov"]+l["vazio"]; bad+=s
        print("%s/%d  imgs_quebradas=%d iframes_fora_da_lista=%d overflow_x=%d vazio=%d%s"%(l["cat"],l["v"],l["quebradas"],l["iframes"],l["ov"],l["vazio"],"  <-- FALHA" if s else ""))
    sys.exit(1 if bad else 0)
else:
    print("caso1 (overflow da pagina): %d | caso3 (SaaS ultima variante -> ERP, contador %s, vazio %s): %d"%(d["caso1"],d["ctr3"],d["vazio3"],d["caso3"]))
    sys.exit(1 if (d["caso1"] or d["caso3"]) else 0)'
$C open "$URL" >/dev/null
$C size "$W" "$H" >/dev/null
sleep 3
$C eval "$(cat "$DIR/varredura-cases.js")" >/dev/null || { echo "ERRO ao injetar"; exit 2; }
N=$(ev "__v.prep()" | python3 -I -c "$PY" n) || { $C close >/dev/null 2>&1; exit 2; }
echo "largura $W, $N categorias"
FAIL=0
for ((i=0;i<N;i++)); do
  OUT=$(ev "__v.cat($i,0)")
  echo "$OUT" | python3 -I -c "$PY" cat || FAIL=1
  TOT=$(echo "$OUT" | python3 -I -c "$PY" tot) || TOT=1
  for ((v=1;v<TOT;v++)); do
    ev "__v.cat($i,$v)" | python3 -I -c "$PY" cat || FAIL=1
  done
done
ev "__v.caso3()" | python3 -I -c "$PY" caso || FAIL=1
$C close >/dev/null 2>&1
[ $FAIL = 0 ] && echo "RESULTADO: PASS" || echo "RESULTADO: FAIL"
exit $FAIL
