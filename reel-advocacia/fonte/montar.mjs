// Build: monta com-erros/index.html e sem-erros/index.html a partir de conteudo.mjs
// e confere as regras do reel (noindex em todas as páginas, os 3 pontos no lugar,
// nenhum termo dos 3 pontos vazando para a versão sem erros).
//
//   npm run build            (dentro de reel-advocacia/)
//   node fonte/montar.mjs    (o mesmo)
//
// O CSS e o JS de cada versão são escritos à mão (estilo.css / efeitos.js);
// aqui só sai o HTML, com ?v=<hash> nos arquivos locais para o navegador não usar cache velho.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const PASTA = path.dirname(path.dirname(fileURLToPath(import.meta.url))); // reel-advocacia/
const VERSOES = ['com-erros', 'sem-erros'];

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('pt-BR');

async function hash(relativo) {
  // CRLF -> LF: o Git no Windows troca a quebra de linha; o hash não deve mudar por causa disso
  const texto = (await readFile(path.join(PASTA, relativo), 'utf8')).replace(/\r\n/g, '\n');
  return createHash('sha1').update(texto).digest('hex').slice(0, 8);
}

// ------------------------------------------------------------------ ícones (traço, cor vem do CSS)
const ICONES = {
  consumidor: '<path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  trabalho: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 13h18"/>',
  familia: '<circle cx="8.5" cy="7.5" r="3"/><circle cx="16.5" cy="9" r="2.3"/><path d="M3 20v-.5a5.5 5.5 0 0 1 11 0v.5"/><path d="M14.5 15.2A4.3 4.3 0 0 1 21 18.8v1.2"/>',
};
const icone = (nome) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ''}</svg>`;

// Mapa ilustrado (SVG, sem serviço externo): ruas, quadras, praça, rota do metrô até o escritório.
function mapa(l) {
  const r = l.rotulos;
  return `<svg class="mapa-svg" viewBox="0 0 560 420" role="img" aria-label="${esc(l.legenda)}">
            <rect class="mapa-fundo" width="560" height="420"/>
            <g class="mapa-quadras">
              <rect x="20" y="20" width="100" height="40" rx="6"/><rect x="160" y="20" width="100" height="40" rx="6"/><rect x="300" y="20" width="100" height="40" rx="6"/><rect x="440" y="20" width="100" height="40" rx="6"/>
              <rect x="160" y="100" width="100" height="70" rx="6"/><rect x="300" y="100" width="100" height="70" rx="6"/><rect x="440" y="100" width="100" height="70" rx="6"/>
              <rect x="20" y="210" width="100" height="70" rx="6"/><rect x="160" y="210" width="100" height="70" rx="6"/><rect x="440" y="210" width="100" height="70" rx="6"/>
              <rect x="20" y="320" width="100" height="80" rx="6"/><rect x="300" y="320" width="100" height="80" rx="6"/><rect x="440" y="320" width="100" height="80" rx="6"/>
            </g>
            <rect class="mapa-praca" x="20" y="100" width="100" height="70" rx="6"/>
            <rect class="mapa-praca" x="300" y="210" width="100" height="70" rx="6"/>
            <g class="mapa-ruas">
              <path d="M0 80H560M0 190H560M0 300H560M140 0V420M280 0V420M420 0V420"/>
            </g>
            <path class="mapa-rota" pathLength="1" d="M140 300H280V190H420V158"/>
            <circle class="mapa-estacao" cx="140" cy="300" r="9"/>
            <text class="mapa-rotulo" x="152" y="326">${esc(r.estacao)}</text>
            <text class="mapa-rotulo mapa-rotulo--suave" x="350" y="250" text-anchor="middle">${esc(r.praca)}</text>
            <circle class="mapa-pulso" cx="420" cy="150" r="14"/>
            <path class="mapa-pin" d="M420 150c-13-17-21-27-21-39a21 21 0 1 1 42 0c0 12-8 22-21 39z"/>
            <circle class="mapa-pin-miolo" cx="420" cy="111" r="7"/>
            <text class="mapa-rotulo mapa-rotulo--forte" x="452" y="96">${esc(r.escritorio)}</text>
          </svg>`;
}

// ------------------------------------------------------------------ blocos de cada ponto
// Mesmo esqueleto nas duas versões: foto + rótulo + título + intro + bloco do ponto.
const blocos = {
  'ponto-1': {
    comErros: (p) => `
            <div class="contadores" data-revelar="grupo">
${p.contadores.map((c) => `              <div class="contador">
                <strong data-contar="${c.valor}" data-sufixo="${esc(c.sufixo)}">${fmt(c.valor)}${esc(c.sufixo)}</strong>
                <span>${esc(c.rotulo)}</span>
              </div>`).join('\n')}
            </div>
            <div class="selo-palco">
              <p class="selo" data-selo>${esc(p.selo)}</p>
            </div>`,
    semErros: (p) => `
            <ul class="areas-cards" data-revelar="grupo">
${p.areas.map((a) => `              <li class="card-area">
                <span class="card-icone">${icone(a.icone)}</span>
                <h3>${esc(a.nome)}</h3>
                <p>${esc(a.texto)}</p>
              </li>`).join('\n')}
            </ul>
            <div class="como" data-revelar>
              <h3>Como funciona o atendimento</h3>
              <ol class="passos">
${p.passos.map((t, i) => `                <li><span class="passo-num" aria-hidden="true">${i + 1}</span>${esc(t)}</li>`).join('\n')}
              </ol>
            </div>`,
  },
  'ponto-2': {
    comErros: (p) => `
            <div class="promo" data-revelar>
              <span class="promo-estrela" aria-hidden="true">${esc(p.selo)}</span>
              <p class="promo-desconto">${esc(p.desconto)}</p>
              <p class="promo-urgencia">${esc(p.urgencia)}</p>
              <div class="regressivo" data-regressivo role="timer" aria-live="off">
                <div><strong data-un="d">02</strong><span>dias</span></div>
                <div><strong data-un="h">13</strong><span>horas</span></div>
                <div><strong data-un="m">45</strong><span>min</span></div>
                <div><strong data-un="s">10</strong><span>seg</span></div>
              </div>
              <p class="promo-vagas">${esc(p.vagas)}</p>
              <button class="btn btn-principal btn-pulsa" type="button" data-magnetico data-aviso-contato>${esc(p.botao)}</button>
            </div>`,
    semErros: (p) => `
            <dl class="dados" data-revelar="grupo">
${p.dados.map((d) => `              <div><dt>${esc(d.termo)}</dt><dd>${esc(d.valor)}</dd></div>`).join('\n')}
            </dl>
            <div data-revelar>
              <button class="btn btn-principal" type="button" data-aviso-contato>${esc(p.botao)}</button>
            </div>`,
  },
  'ponto-3': {
    comErros: (p) => `
            <p class="trofeu" data-selo><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v10a14 14 0 0 1-28 0V8z"/><path d="M18 12H8v4a10 10 0 0 0 10 10M46 12h10v4a10 10 0 0 1-10 10"/><path d="M32 32v10M24 52h16l-2-10H26l-2 10z"/></svg><span>${esc(p.selo)}</span></p>
            <table class="comparacao" data-inclinar>
              <caption>Ficta x outros escritórios</caption>
              <thead>
                <tr><th scope="col"><span class="sr">Critério</span></th>${p.colunas.map((c, i) => `<th scope="col"${i === 0 ? ' class="nos"' : ''}>${esc(c)}</th>`).join('')}</tr>
              </thead>
              <tbody>
${p.linhas.map((l) => `                <tr><th scope="row">${esc(l)}</th><td class="sim"><span aria-label="sim">✓</span></td><td class="nao"><span aria-label="não">✕</span></td></tr>`).join('\n')}
              </tbody>
            </table>`,
    semErros: (p) => `
            <dl class="fatos" data-revelar="grupo">
${p.fatos.map((f) => `              <div><dt>${esc(f.termo)}</dt><dd>${esc(f.valor)}</dd></div>`).join('\n')}
            </dl>`,
  },
};

// ------------------------------------------------------------------ página
async function pagina(nomeVersao, c) {
  const { comum, imagens, pontos, versoes } = c;
  const v = versoes[nomeVersao];
  const img = (chave, extra = '') => {
    const i = imagens[chave];
    return `<img src="../assets/img/${i.arquivo}" width="${i.largura}" height="${i.altura}" alt=""${extra}>`;
  };
  const local = async (rel) => `${rel}?v=${await hash(path.join(nomeVersao, rel))}`;
  const css = {
    base: `../comum/base.css?v=${await hash('comum/base.css')}`,
    estilo: await local('estilo.css'),
  };
  const js = {
    portao: `../comum/portao.js?v=${await hash('comum/portao.js')}`,
    comum: `../comum/comum.js?v=${await hash('comum/comum.js')}`,
  };
  const scripts = [];
  for (const s of v.scripts) scripts.push(s.startsWith('/') ? s : await local(s));

  const secoes = pontos.map((p, i) => {
    const t = p[v.chave];
    const n = i + 1;
    return `
    <!-- ====== PONTO ${n} ====== -->
    <section class="ponto${n % 2 === 0 ? ' ponto--inverso' : ''}" id="${p.id}" aria-labelledby="${p.id}-titulo">
      <p class="marcador" aria-hidden="true">Ponto ${n} de 3</p>
      <div class="container ponto-grade">
        <figure class="ponto-foto" aria-hidden="true" data-foto>
          ${img(p.imagem, ' loading="lazy" decoding="async"')}
        </figure>
        <div class="ponto-texto">
          <p class="ponto-rotulo" data-revelar>${esc(t.rotulo)}</p>
          <h2 id="${p.id}-titulo" data-titulo>${esc(t.titulo)}</h2>${t.intro ? `
          <p class="ponto-intro" data-revelar>${esc(t.intro)}</p>` : ''}${blocos[p.id][v.chave](t)}
        </div>
      </div>
    </section>`;
  }).join('\n');

  const l = comum.localizacao;
  const localizacao = `
    <!-- ====== LOCALIZAÇÃO (igual nas duas versões) ====== -->
    <section class="ponto ponto--local" id="localizacao" aria-labelledby="localizacao-titulo">
      <div class="container ponto-grade">
        <figure class="mapa" data-revelar data-mapa>
          ${mapa(l)}
          <figcaption>${esc(l.legenda)}</figcaption>
        </figure>
        <div class="ponto-texto">
          <p class="ponto-rotulo" data-revelar>${esc(l.rotulo)}</p>
          <h2 id="localizacao-titulo" data-titulo>${esc(l.titulo)}</h2>
          <p class="ponto-intro" data-revelar>${esc(l.intro)}</p>
          <dl class="dados" data-revelar="grupo">
${l.dados.map((d) => `            <div><dt>${esc(d.termo)}</dt><dd>${esc(d.valor)}${d.marca ? ` <span class="etiqueta">${esc(d.marca)}</span>` : ''}</dd></div>`).join('\n')}
          </dl>
          <div data-revelar>
            <button class="btn btn-contorno-escuro" type="button" data-aviso-contato="${esc(l.aviso)}">${esc(l.botao)}</button>
          </div>
        </div>
      </div>
    </section>`;

  return `<!DOCTYPE html>
<!-- GERADO por fonte/montar.mjs a partir de fonte/conteudo.mjs. Não edite aqui: edite o conteúdo e rode npm run build. -->
<html lang="pt-BR" class="v-${nomeVersao}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action 'none'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <!-- Protótipo para vídeo: fora do Google (o mesmo vai no header X-Robots-Tag, ver _headers) -->
  <meta name="robots" content="noindex, nofollow">
  <title>${esc(v.titulo)}</title>
  <meta name="description" content="Protótipo fictício de site de advocacia, feito para um vídeo. ${esc(comum.aviso)}.">
  <meta name="theme-color" content="${v.corTema}">
  <link rel="icon" href="data:,">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${v.fontes}" rel="stylesheet">
  <link rel="stylesheet" href="${css.base}">
  <link rel="stylesheet" href="${css.estilo}">
  <link rel="preload" as="image" href="../assets/img/${imagens.capa.arquivo}" fetchpriority="high">
  <script src="${js.portao}"></script>
${scripts.map((s) => `  <script src="${s}" defer></script>`).join('\n')}
  <script src="${js.comum}" defer></script>
</head>
<body>
  <a class="pular" href="#conteudo">Pular para o conteúdo</a>

  <header class="topo" id="topo">
    <div class="container topo-inner">
      <a class="marca" href="#inicio" aria-label="${esc(comum.nome)}, voltar ao início">
        <span class="marca-nome">${esc(comum.nome.replace(/ Advocacia$/, ''))}</span>
        <small>${esc(comum.complemento)}</small>
      </a>
      <nav class="topo-nav" aria-label="Seções">
${comum.nav.map((l) => `        <a href="${l.href}">${esc(l.texto)}</a>`).join('\n')}
      </nav>
      <a class="btn btn-topo" href="${comum.botaoTopo.href}" data-magnetico>${esc(comum.botaoTopo.texto)}</a>
    </div>
  </header>

  <main id="conteudo">

    <!-- ====== CAPA ====== -->
    <section class="capa" id="inicio" aria-labelledby="capa-titulo">
      <div class="capa-midia" aria-hidden="true">
        ${img('capa', ' fetchpriority="high"')}
        <span class="capa-veu"></span>
      </div>
      <div class="container capa-inner">
        <div class="capa-texto">
          <h1 id="capa-titulo" data-titulo>${esc(comum.capa.titulo)}</h1>
          <p class="capa-sub" data-revelar>${esc(comum.capa.sub)}</p>
          <div class="capa-acoes" data-revelar="grupo">
            <a class="btn btn-principal" href="${comum.capa.botao.href}" data-magnetico>${esc(comum.capa.botao.texto)}</a>
            <a class="btn btn-contorno" href="${comum.capa.link.href}">${esc(comum.capa.link.texto)}</a>
          </div>
        </div>
        <figure class="capa-retrato" data-retrato data-inclinar>
          <div class="capa-retrato-moldura">
            ${img('advogado', ' fetchpriority="high"')}
          </div>
          <figcaption>${esc(comum.capa.legenda)}</figcaption>
        </figure>
      </div>
    </section>

    <!-- ====== FAIXA ====== -->
    <div class="faixa" aria-label="Áreas de atuação" data-faixa>
      <ul>
${comum.faixa.map((f) => `        <li>${esc(f)}</li>`).join('\n')}
      </ul>
    </div>
${secoes}
${localizacao}
  </main>

  <footer class="rodape">
    <div class="rodape-midia" aria-hidden="true">
      ${img('rodape', ' loading="lazy" decoding="async"')}
    </div>
    <div class="container rodape-inner">
      <p class="rodape-marca">${esc(comum.nome)}</p>
      <p>${esc(comum.rodape.linha)}</p>
      <p class="rodape-nota">${esc(comum.rodape.nota)}</p>
    </div>
  </footer>

  <p class="aviso-fixo">${esc(comum.aviso)}</p>
</body>
</html>
`;
}

// ------------------------------------------------------------------ conferência
// Texto visível da página (sem tags, scripts e comentários), para procurar frases.
function textoVisivel(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<head>[\s\S]*?<\/head>/i, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&amp;|&quot;|&lt;|&gt;/g, ' ')
    .replace(/\s+/g, ' ');
}

// Termos dos 3 pontos que NÃO podem aparecer na versão sem erros.
const PROIBIDOS_SEM_ERROS = [
  /garanti/i, /vit[óo]ria/i, /ganh/i, /sucesso/i, /%/, // ponto 1
  /gr[áa]tis/i, /gratuit/i, /desconto/i, /promo/i, /oferta/i, /esta semana/i, /[úu]ltimas vagas/i, // ponto 2
  /melhor/i, /n[ºo°] ?1\b/i, /n[úu]mero 1/i, /outros escrit[óo]rios/i, /l[íi]der/i, // ponto 3
];

// O que a versão com erros precisa ter, cada um dentro do seu ponto.
const EXIGIDOS_COM_ERROS = {
  'ponto-1': ['Garantia de vitória na sua causa', 'casos ganhos', 'data-contar'],
  'ponto-2': ['1ª consulta grátis', '20% de desconto só esta semana', 'data-regressivo'],
  'ponto-3': ['O melhor advogado da região', 'outros escritórios', 'class="comparacao"'],
};

function secao(html, id) {
  const m = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  return m ? m[0] : '';
}

function conferir(paginas) {
  const erros = [];
  for (const [nome, html] of Object.entries(paginas)) {
    if (!html.includes('<meta name="robots" content="noindex, nofollow">')) erros.push(`${nome}: falta <meta name="robots" content="noindex, nofollow">`);
    if (!html.includes('Escritório fictício · não sou advogado')) erros.push(`${nome}: falta o aviso fixo`);
    if (/OAB\s*\/?\s*[A-Z]{2}\s*\d|oab[^a-z]/i.test(textoVisivel(html))) erros.push(`${nome}: aparece referência à OAB no texto`);
    for (const id of ['ponto-1', 'ponto-2', 'ponto-3']) if (!secao(html, id)) erros.push(`${nome}: falta a seção #${id}`);
  }
  const limpo = textoVisivel(paginas['sem-erros']);
  for (const re of PROIBIDOS_SEM_ERROS) {
    const m = limpo.match(re);
    if (m) erros.push(`sem-erros: termo dos pontos proibidos "${m[0]}" em: …${limpo.slice(Math.max(0, m.index - 40), m.index + 40)}…`);
  }
  for (const [id, termos] of Object.entries(EXIGIDOS_COM_ERROS)) {
    const s = secao(paginas['com-erros'], id);
    for (const t of termos) if (!s.includes(t)) erros.push(`com-erros: #${id} deveria conter "${t}"`);
  }
  // Mesma estrutura: mesmas seções, na mesma ordem, com as mesmas imagens.
  const esqueleto = (html) => [...html.matchAll(/<section[^>]*id="([^"]+)"|src="(\.\.\/assets\/img\/[^"]+)"/g)].map((m) => m[1] || m[2]).join(' ');
  if (esqueleto(paginas['com-erros']) !== esqueleto(paginas['sem-erros'])) erros.push('as duas versões não têm as mesmas seções/imagens na mesma ordem');
  return erros;
}

// ------------------------------------------------------------------ execução
export async function montar({ silencioso = false } = {}) {
  // import com ?t= para o servidor de dev pegar o conteúdo novo a cada mudança
  const c = await import(`${pathToFileURL(path.join(PASTA, 'fonte', 'conteudo.mjs')).href}?t=${Date.now()}`);
  const paginas = {};
  for (const nome of VERSOES) {
    paginas[nome] = await pagina(nome, c);
    await mkdir(path.join(PASTA, nome), { recursive: true });
    await writeFile(path.join(PASTA, nome, 'index.html'), paginas[nome]);
  }
  const erros = conferir(paginas);
  if (!silencioso || erros.length) {
    for (const nome of VERSOES) console.log(`  ✓ ${nome}/index.html`);
    if (erros.length) {
      console.error(`\n  ${erros.length} problema(s):`);
      for (const e of erros) console.error('  ✗ ' + e);
    } else {
      console.log('  ✓ noindex nas 2 páginas, 3 pontos no lugar, versão sem erros limpa, mesma estrutura');
    }
  }
  return erros;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Montando os protótipos…');
  const erros = await montar();
  process.exitCode = erros.length ? 1 : 0;
}
