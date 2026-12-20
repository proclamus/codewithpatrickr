/* cena.js — "efeito uau": uma cena fixa na tela que avança conforme o scroll.
 *
 * Dois tipos (podem ser combinados na mesma cena):
 *   camadas  PNGs/elementos que se separam, giram, sobem… (2.5D, custo zero, assets do Canva)
 *   frames   sequência de imagens de um vídeo, desenhada num <canvas> (estilo página da Apple)
 *
 * Requer: vendor/gsap.min.js + vendor/ScrollTrigger.min.js (defer), depois cena.js (defer).
 * CSS: cena.css. Funciona com ou sem o motion.js / Lenis.
 *
 * <section class="minha-cena" data-cena data-cena-altura="220" data-cena-altura-mobile="160">
 *   <!-- frames (opcional) -->
 *   <img data-cena-poster src="frames/f_001.webp" alt="" width="1600" height="900">
 *   <canvas data-cena-canvas aria-hidden="true"></canvas>
 *   <!-- camadas -->
 *   <img data-camada src="camadas/pao-cima.webp" alt=""
 *        data-de='{"y":0}' data-para='{"y":-260,"rotate":-6}' data-inicio="0.2" data-fim="0.7">
 *   <h2 data-camada data-de='{"opacity":0,"y":40}' data-para='{"opacity":1,"y":0}' data-inicio="0.7" data-fim="0.9">…</h2>
 * </section>
 *
 * Atributos da cena
 *   data-cena                      liga a cena (a seção fica fixa enquanto a animação roda).
 *                                  Ao montar, a seção ganha a classe .cena-ativa: use-a no CSS
 *                                  quando o "palco" animado for diferente da composição estática.
 *   data-cena-altura="220"         quanto de rolagem a cena consome, em vh (padrão 200; 100 = sem pausa)
 *   data-cena-altura-mobile="160"  idem no celular (< 768px)
 *   data-cena-suavidade="0.6"      atraso do scrub em segundos (0 = preso ao dedo; 1 = bem "amanteigado")
 *   data-cena-frames="frames/f_###.webp"  padrão dos arquivos (### = número com zeros)
 *   data-cena-total="150"          quantidade de frames
 *   data-cena-frames-mobile="frames-m/f_###.webp"  versão menor para o celular (opcional)
 *   data-cena-passo-mobile="2"     no celular usa 1 a cada N frames (padrão 2)
 *   data-cena-ajuste="cover|contain"  como o frame preenche o canvas (padrão cover)
 *
 * Atributos de cada camada
 *   data-camada                    elemento animado
 *   data-de / data-para            estados GSAP em JSON (x, y, xPercent, yPercent, scale, rotate, opacity…)
 *   data-inicio / data-fim         trecho da cena (0 a 1) em que a camada se move (padrão 0 → 1)
 *   data-ease="power2.inOut"       curva (padrão "none": velocidade constante, segue o dedo)
 *   data-de-mobile / data-para-mobile / data-inicio-mobile / data-fim-mobile
 *                                  versões para o celular (< 768px), quando o layout muda
 *   (o breakpoint é lido ao carregar; girar o aparelho exige recarregar)
 *
 * Regra de ouro: o CSS da cena é a COMPOSIÇÃO ESTÁTICA. É o que aparece sem JS, com
 * "reduzir movimento" ligado e para o Google. Os data-de/para são transformações por cima dela.
 * Um elemento só pode ter UM tween: para dois movimentos (ex.: separar e depois subir),
 * aninhe dois data-camada (o de fora sobe, o de dentro separa).
 */
(function () {
  'use strict';

  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function num(v, padrao) { var n = parseFloat(v); return isNaN(n) ? padrao : n; }
  function json(v) {
    if (!v) return {};
    try { return JSON.parse(v); } catch (e) { console.error('[cena] JSON inválido em data-de/data-para:', v); return {}; }
  }
  function movel() { return window.matchMedia('(max-width: 767px)').matches; }

  /* ---------------------------------------------------------------- camadas */
  function attr(el, nome) { // no celular, data-x-mobile tem prioridade
    return (movel() && el.getAttribute(nome + '-mobile')) || el.getAttribute(nome);
  }

  function camadas(cena, tl) {
    $$('[data-camada]', cena).forEach(function (el) {
      var ini = num(attr(el, 'data-inicio'), 0);
      var fim = num(attr(el, 'data-fim'), 1);
      var para = Object.assign({
        ease: el.getAttribute('data-ease') || 'none',
        duration: Math.max(0.001, fim - ini),
        immediateRender: true
      }, json(attr(el, 'data-para')));
      tl.fromTo(el, json(attr(el, 'data-de')), para, ini);
    });
  }

  /* ---------------------------------------------------------------- frames */
  function frames(cena, tl) {
    var canvas = cena.querySelector('canvas[data-cena-canvas]');
    var padrao = cena.getAttribute('data-cena-frames');
    var total = parseInt(cena.getAttribute('data-cena-total'), 10);
    if (!canvas || !padrao || !total) return;

    var passo = 1;
    if (movel()) {
      padrao = cena.getAttribute('data-cena-frames-mobile') || padrao;
      passo = Math.max(1, num(cena.getAttribute('data-cena-passo-mobile'), 2));
    }
    var lista = [];
    for (var n = 1; n <= total; n += passo) {
      lista.push(padrao.replace(/#+/, function (m) { return String(n).padStart(m.length, '0'); }));
    }

    var imgs = new Array(lista.length);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var atual = 0, ultimaDesenhada = null;
    var ajuste = cena.getAttribute('data-cena-ajuste') || 'cover';

    function pronta(im) { return im && im.complete && im.naturalWidth > 0; }
    function maisProxima(i) { // enquanto carrega, usa o frame pronto mais perto
      for (var d = 0; d < lista.length; d++) {
        if (pronta(imgs[i - d])) return imgs[i - d];
        if (pronta(imgs[i + d])) return imgs[i + d];
      }
      return null;
    }
    function desenhar(i, forcar) {
      atual = Math.max(0, Math.min(lista.length - 1, Math.round(i)));
      var im = maisProxima(atual);
      if (!im || (!forcar && im === ultimaDesenhada)) return;
      ultimaDesenhada = im;
      var cw = canvas.width, ch = canvas.height;
      var s = ajuste === 'contain'
        ? Math.min(cw / im.naturalWidth, ch / im.naturalHeight)
        : Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      var w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      canvas.classList.add('pronto');
    }
    function medir() {
      // offsetWidth/Height ignoram transform: o canvas pode estar dentro de uma camada
      // que começa em scale 0.4 e cresce; medir pelo retângulo transformado deixaria o vídeo borrado.
      canvas.width = Math.round(canvas.offsetWidth * dpr);
      canvas.height = Math.round(canvas.offsetHeight * dpr);
      desenhar(atual, true);
    }
    function carregar(i) {
      if (imgs[i]) return;
      var im = new Image();
      im.decoding = 'async';
      im.onload = function () { if (Math.abs(i - atual) <= 3) desenhar(atual, true); };
      im.src = lista[i];
      imgs[i] = im;
    }
    // 1º frame já; o resto depois do load da página, em ordem "esparsa"
    // (1 a cada 8, depois 1 a cada 4…) para o scrub ter algo em qualquer ponto logo cedo.
    function carregarResto() {
      [8, 4, 2, 1].forEach(function (p) { for (var k = 0; k < lista.length; k += p) carregar(k); });
    }
    carregar(0);
    if (document.readyState === 'complete') carregarResto();
    else window.addEventListener('load', carregarResto);

    var estado = { f: 0 };
    tl.to(estado, { f: lista.length - 1, ease: 'none', duration: 1, onUpdate: function () { desenhar(estado.f); } }, 0);
    medir();
    ScrollTrigger.addEventListener('refresh', medir);
  }

  /* ---------------------------------------------------------------- montagem */
  function montar(cena) {
    // A classe vem ANTES da timeline: o CSS de .cena-ativa pode trocar a composição estática
    // (fluxo normal) pelo "palco" de uma tela, e o pin/scrub precisam medir já o palco.
    cena.classList.add('cena-ativa');
    var altura = num(movel()
      ? (cena.getAttribute('data-cena-altura-mobile') || cena.getAttribute('data-cena-altura'))
      : cena.getAttribute('data-cena-altura'), 200);

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: cena,
        start: 'top top',
        end: function () { return '+=' + Math.max(1, window.innerHeight * (altura - 100) / 100); },
        pin: altura > 100,
        scrub: num(cena.getAttribute('data-cena-suavidade'), 0.6),
        invalidateOnRefresh: true
      }
    });
    camadas(cena, tl);
    frames(cena, tl);
    tl.set({}, {}, 1); // a timeline sempre mede 1 → data-inicio/fim são frações da cena
  }

  function iniciar() {
    var cenas = $$('[data-cena]');
    if (!cenas.length) return;
    if (reduzido) return; // fica a composição estática do CSS
    if (!window.gsap || !window.ScrollTrigger) {
      console.error('[cena] GSAP/ScrollTrigger não carregaram — cena exibida estática');
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    cenas.forEach(function (cena) {
      try { montar(cena); } catch (e) {
        cena.classList.remove('cena-ativa'); // volta para a composição estática
        console.error('[cena] falha ao montar:', e);
      }
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
