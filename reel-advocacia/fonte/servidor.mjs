// Dev: monta as páginas, serve o repositório inteiro (as páginas usam /vendor/ da raiz)
// e remonta quando algo em fonte/ ou nos CSS/JS muda. Sem dependências: só Node 18+.
//
//   npm run dev              (dentro de reel-advocacia/)
//   PORTA=5200 npm run dev   (outra porta; no PowerShell: $env:PORTA=5200; npm run dev)
//
// Aplica os headers do _headers da raiz (o mesmo arquivo que o Cloudflare Pages lê),
// para você ver aqui o X-Robots-Tag e a CSP que vão para o ar.

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

// Importa o montar.mjs de novo a cada build: assim mudanças no próprio gerador valem sem reiniciar.
const GERADOR = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'montar.mjs')).href;
async function montar(opcoes) {
  const m = await import(`${GERADOR}?t=${Date.now()}`);
  return m.montar(opcoes);
}

const PASTA = path.dirname(path.dirname(fileURLToPath(import.meta.url))); // reel-advocacia/
const RAIZ = path.dirname(PASTA); // raiz do repositório
const BASE = '/' + path.basename(PASTA);
const PORTA = Number(process.env.PORTA) || 5180;

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

// ------------------------------------------------------------------ _headers (subconjunto do formato do Cloudflare Pages)
// Regras de caminho ("/x/*", "/:nome/y") com "Header: valor" e "! Header" para tirar.
// Regras de URL absoluta (https://...) valem só para outros domínios e são ignoradas aqui.
async function lerHeaders() {
  let texto = '';
  try { texto = await readFile(path.join(RAIZ, '_headers'), 'utf8'); } catch { return []; }
  const regras = [];
  let atual = null;
  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim() || linha.trim().startsWith('#')) continue;
    if (!/^\s/.test(linha)) {
      const padrao = linha.trim();
      if (!padrao.startsWith('/')) { atual = null; continue; }
      const re = '^' + padrao.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[a-z]+/gi, '[^/]+') + '$';
      atual = { re: new RegExp(re), set: [], tira: [] };
      regras.push(atual);
    } else if (atual) {
      const l = linha.trim();
      if (l.startsWith('!')) atual.tira.push(l.slice(1).trim().toLowerCase());
      else { const i = l.indexOf(':'); atual.set.push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); }
    }
  }
  return regras;
}

function headersPara(regras, caminho) {
  const h = new Map();
  for (const r of regras) {
    if (!r.re.test(caminho)) continue;
    for (const nome of r.tira) h.delete(nome);
    for (const [nome, valor] of r.set) {
      const k = nome.toLowerCase();
      h.set(k, h.has(k) ? h.get(k) + ', ' + valor : valor);
    }
  }
  h.delete('strict-transport-security'); // só faz sentido em https
  if (h.has('content-security-policy')) {  // em http://localhost isso mandaria o navegador pedir https
    h.set('content-security-policy', h.get('content-security-policy').replace(/;?\s*upgrade-insecure-requests/, ''));
  }
  return h;
}

// ------------------------------------------------------------------ servidor
let regras = await lerHeaders();

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let caminho = decodeURIComponent(url.pathname);
  if (caminho === '/') { res.writeHead(302, { Location: BASE + '/com-erros/' }); return res.end(); }

  let arquivo = path.join(RAIZ, path.normalize(caminho));
  if (!arquivo.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  try {
    const s = await stat(arquivo);
    if (s.isDirectory()) {
      if (!caminho.endsWith('/')) { res.writeHead(301, { Location: caminho + '/' + url.search }); return res.end(); }
      arquivo = path.join(arquivo, 'index.html');
    }
    const corpo = await readFile(arquivo);
    const h = headersPara(regras, caminho);
    h.set('content-type', TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream');
    h.set('cache-control', 'no-store');
    res.writeHead(200, Object.fromEntries(h));
    res.end(corpo);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404: ' + caminho);
  }
});

// ------------------------------------------------------------------ remontar ao salvar
let timer = null;
function aoMudar(_, nome) {
  if (!nome || /index\.html$/.test(nome)) return; // o próprio build escreve os index.html
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      regras = await lerHeaders();
      const erros = await montar({ silencioso: true });
      console.log(`[${new Date().toLocaleTimeString('pt-BR')}] remontado (${nome})${erros.length ? '' : ' · ok'}`);
    } catch (e) { console.error('Erro ao montar:', e.message); }
  }, 120);
}
for (const pasta of ['fonte', 'comum', 'com-erros', 'sem-erros']) watch(path.join(PASTA, pasta), aoMudar);
watch(path.join(RAIZ, '_headers'), aoMudar);

console.log('Montando os protótipos…');
await montar();
servidor.listen(PORTA, () => {
  console.log(`\nProtótipos rodando (Ctrl+C para parar):`);
  console.log(`  com erros:  http://localhost:${PORTA}${BASE}/com-erros/`);
  console.log(`  sem erros:  http://localhost:${PORTA}${BASE}/sem-erros/`);
  console.log(`  sem os marcadores "Ponto 1 de 3": acrescente ?limpo no endereço`);
  console.log(`  atalhos: #ponto-1, #ponto-2, #ponto-3\n`);
});
