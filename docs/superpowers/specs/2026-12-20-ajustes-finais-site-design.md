# Ajustes finais do site Nookweb (20/12/2026)

Checklist único de tudo o que o dono pediu nesta rodada. Cada linha tem o critério de aceite medido antes do merge.
Branch `feat/cases-seguranca` → merge na `main` → deploy (script do dono).

## Já feito (conferir na varredura final)
| # | Pedido | Aceite |
|---|---|---|
| 1 | Paleta verde (#10b981 / #0B7A4B), sem laranja | nenhum laranja visível nas seções da home |
| 2 | Cards girando do hero: Sites (impulsotech "Abra uma pasta"), Apps (Celular B), SaaS (NookStudio), Proteção (Monosphera), BaaS, Pentest (izai), UI/UX, E-commerce (Lá Tem), ERP (login Tecnopano inteiro) | 9 cards, todas as imagens carregam |
| 3 | Letras e números legíveis no desktop e no celular | contraste AA nos textos de serviços, stats e marquee |
| 4 | Botões verdes = verde do login NookTrack + brilho que corre no hover | cor rgb(16,185,129) e varredura no hover em todo CTA verde |
| 5 | Sem "Claude AI" nem nomes de empresa/ferramenta de IA; entram pentest, OWASP, hardening, WAF, LGPD | grep de claude/chatgpt/cursor/ollama/langchain/llm em texto visível = 0 |
| 6 | Cards de resultados com ícones verdes, sem o brilho/raio dentro do card | sem radial-gradient interno |
| 7 | Tabela: "IA integrada" vira "Cibersegurança"; ferramenta própria = NookStudio | linha e logo presentes |
| 8 | Sites com Monosphera em iframe; hero com card da Monosphera | iframe no nookweb.com.br, capa no localhost |
| 9 | Setas da galeria avançam as telas (não clicar na tela) | contador anda e para nas pontas |
| 10 | SaaS sem o nome NookTrack: Visão geral (2 veículos), Histórico com trajeto, Cercas | 3 telas, sem marca |
| 11 | Black Ice com as telas feitas por nós (as do impulsotech.dev), sem o domínio da cliente | 6 telas, domínio vazio |
| 12 | Sem "Depoimentos são revisados..." | texto ausente |
| 13 | Logo oficial (texugo do Luiz, Drive admin "Baixar o pacote completo.zip") no header | texugo + NookWeb no header, claro e escuro |
| 14 | Nada trava no desktop nem no celular | varredura com CPU 4x: sem long task > 200 ms de botão; Lighthouse celular ≥ 90 |

## Em correção (onda final)
| # | Pedido | Aceite |
|---|---|---|
| 15 | Prints sem nome de IA ou de pessoa (NookStudio 1/2, hero-saas) | etiquetas ilegíveis no recorte ampliado |
| 16 | Site dentro do case não prende a rolagem | roda do mouse sobre o iframe rola a página até o clique "Clique para navegar" |
| 17 | Sem travessão em texto visível | grep de "—" fora de comentário = 0 |
| 18 | TODO botão funciona e dá retorno visível | varredura de cliques em todas as rotas, 1440 e 390: zero "sem efeito" sem justificativa |
| 19 | Botão de chamada (Agendar Diagnóstico, Iniciar Projeto, Fale conosco etc.) leva ao formulário | abre /contato já rolado até o formulário (âncora `#formulario`), com o primeiro campo em foco; na própria /contato só rola |
| 20 | Formulários: enviar vazio mostra o erro do campo; enviar válido mostra sucesso | testado com a requisição interceptada (sem lead real) |
| 21 | Botão flutuante de WhatsApp no canto inferior direito | símbolo oficial do WhatsApp, fundo verde da paleta (#10b981), link `https://wa.me/5511943301708`, abre em nova aba, `aria-label`, não cobre o menu móvel nem o rodapé, visível em todas as páginas, respeita safe-area no iPhone |

## Fora deste site
- NookPostiz: texugo vetorial no BrandMark e no ícone da aba (23c76a1, push feito). Deploy pelo roteiro `deploy/README.md` (backup, build, script do grupo, db push, stack).

## Regras
- Sem travessão em texto visível, sem número inventado, sem nome de IA.
- Commit por caminho; nada de `.cursorrules`, `public/monosphera-screenshot.webp`, `public/sites/capture-screenshots.mjs`, `public/sites/screenshot.ps1`.
- Deploy só depois de merge + varredura final verde.
