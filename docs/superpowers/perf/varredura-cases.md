# Varredura dos cases como visitante (19/12/2026)

Script: `scripts/qa/varredura-cases.sh [url] [largura]` (navegador headless do laboratório, slot próprio).
Percorre as 8 categorias e todas as variantes pelo menu e pelas setas e imprime
`categoria/variante imgs_quebradas iframes overflow_x vazio`. Sai com 1 se qualquer número for maior que 0.
Também confere: caso 1 (página sem rolagem horizontal) e caso 3 (SaaS, última variante, trocar para ERP: contador 1/1 e preview visível).

## Antes (1440, com o código do início da tarefa)

```
1-Sites/4   imgs_quebradas=14   (Lá Tem: leroymerlin, icons8, unsplash externos)
1-Sites/5   iframes=1           (Monosphera ao vivo)
1-Sites/6   iframes=1           (Grupo WR2 ao vivo)
2-Apps/2    imgs_quebradas=11   (SportConnect: cloudfront devolve 403, fotos nunca carregam)
2-Apps/4    iframes=1           (Revivaz ao vivo)
3-SaaS/5    iframes=1           (Monosphera painel ao vivo)
6-E-commerce/2  vídeo e capas da loja em outro domínio (301 e 404), hero preto (não detectado pela primeira versão do script, detectado depois)
RESULTADO: FAIL
```

Em 768 e 390, além disso, os previews desenhados para tela larga (Emply, IA Corporativa, Lá Tem, NookLead CRM)
saíam cortados à direita dentro do palco (overflow-x oculto), e o menu de 8 linhas empilhava acima do preview
sem levar o visitante até ele. Prints do estado anterior nesta pasta: `antes-390-*.png`, `antes-768-*.png`
(`antes-390-baas.png`, `antes-390-ia.png`, `antes-390-sites-4-latem.png`, `antes-390-ecom-2.png`).

## O que foi corrigido

| Falha | Correção |
|---|---|
| iframes Revivaz, Grupo WR2, Monosphera (site e painel) | prints locais 1440x900 em `public/cases/telas/<slug>/`, `GaleriaTelasPreview` com link "ver ao vivo" (`target=_blank rel="noopener noreferrer"`) |
| imagens externas do Lá Tem | baixadas para `public/cases/assets/latem` e `icons`, em webp |
| fotos do SportConnect (403) | sem fonte para recuperar; capas locais com emoji e degradê por esporte |
| Black Ice variante 2 (mídia em outro domínio, 404) | removida: duplicava a galeria de telas reais da variante 1 |
| preview cortado em tablet e celular | `FitPreview` renderiza o preview em 720px e reduz com zoom até caber; galeria fica de fora (já é fluida) |
| menu empilhado acima do preview no celular | ao escolher um case em menos de 768px, rola até o palco |
| palco com faixa vazia depois do preview reduzido | abaixo de 1024px a altura passa a ser automática (mín. 240, máx. 420) |
| seção sem âncora | `id="cases"` |

## Depois

Script em 1440, 768 e 390: PASS (0 imagens quebradas, 0 iframes, 0 overflow, 0 vazio; caso 1 e caso 3 ok).
Prints do estado atual: `depois-390-*.png`, `depois-768-*.png`.

## Achado durante a correção

A primeira versão do `FitPreview` medindo `clientWidth` entrou em laço (a barra de rolagem some quando o
preview encolhe, a largura cresce, o zoom sobe, a barra volta) e congelou a página em 390: o script acusou
timeout nos casos BaaS, N8N e FitConnect. Corrigido medindo `offsetWidth`, que não depende da barra.
