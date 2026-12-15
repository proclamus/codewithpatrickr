# Reel advocacia: protótipo com erros x sem erros

Dois sites de um escritório **fictício** ("Ficta Advocacia"), com a mesma estrutura, as mesmas seções e as mesmas imagens. Muda o visual e o texto dos 3 pontos.
Sem advogado, sem OAB, sem endereço e sem telefone. Aviso fixo nas duas: "Escritório fictício · não sou advogado".

## Rodar (Node 18+, sem dependências)
```
cd reel-advocacia
npm run dev      # monta as páginas e serve em http://localhost:5180
npm run build    # só monta e confere (sai com erro se alguma regra quebrar)
```
- Com erros: http://localhost:5180/reel-advocacia/com-erros/
- Sem erros: http://localhost:5180/reel-advocacia/sem-erros/
- `?limpo` no fim do endereço esconde os marcadores "Ponto 1 de 3".
- `#ponto-1`, `#ponto-2`, `#ponto-3` pulam direto para cada ponto. Recarregue a página para rever as entradas.

O `dev` remonta sozinho quando você salva algo em `fonte/`, `comum/`, `com-erros/` ou `sem-erros/`, e aplica os headers do `_headers` da raiz (dá para ver o `X-Robots-Tag` local).

## Onde fica cada coisa
| Arquivo | O que é |
|---|---|
| `fonte/conteudo.mjs` | **Todo o texto** das duas versões e a lista de imagens |
| `fonte/montar.mjs` | Gera os dois `index.html` e confere as regras |
| `fonte/servidor.mjs` | Servidor de dev |
| `comum/base.css` | Layout comum (mesmas posições nas duas) |
| `com-erros/estilo.css`, `com-erros/efeitos.js` | Visual exagerado + GSAP/Lenis do `/vendor/` |
| `sem-erros/estilo.css`, `sem-erros/efeitos.js` | Visual sóbrio, só fade leve |
| `assets/img/` | As imagens (mesmo nome = troca direta) |

Não edite os `index.html`: eles são gerados. Edite `fonte/conteudo.mjs` e rode o build.

## Os 3 pontos
| | Com erros | Sem erros |
|---|---|---|
| `#ponto-1` | "Garantia de vitória na sua causa." + contadores 1.247 casos ganhos / 98% de sucesso + selo "Vitória garantida" | Áreas de atuação em 3 cards + como funciona o atendimento |
| `#ponto-2` | Banner "1ª consulta grátis" + "20% de desconto só esta semana" + contagem regressiva até domingo 23:59 | Convite neutro para contato (atendimento, horário, canais) |
| `#ponto-3` | "O melhor advogado da região." + selo "Nº 1 da região" + tabela Ficta x outros escritórios | Sobre o escritório: formação, áreas, forma de atuação |

Fora dos 3 pontos, as duas versões têm o mesmo conteúdo: capa com retrato do "advogado" (imagem ilustrativa), faixa de áreas e a seção `#localizacao` com mapa ilustrado em SVG (endereço fictício, sem Google Maps).

## Imagens (`assets/img/`)
`capa.jpg` (biblioteca), `advogado.jpg` (retrato 4:5 da capa), `atuacao.jpg` (ponto 1), `contato.jpg` (ponto 2), `escritorio.jpg` (ponto 3, estante), `rodape.jpg` (martelo).

## Publicação
- `<meta name="robots" content="noindex, nofollow">` nas duas páginas e `X-Robots-Tag: noindex, nofollow` em `/reel-advocacia/*` no `_headers`.
- Fora do `sitemap.xml`, sem link nas páginas públicas e **sem** Disallow no `robots.txt` (o Google precisa abrir a página para ler o noindex).
- Conferir depois do deploy (PowerShell):
  `curl.exe -sI https://patrickribeirodev.com.br/reel-advocacia/com-erros/ | Select-String robots`
