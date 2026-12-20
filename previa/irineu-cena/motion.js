/* motion.js — efeitos de animação declarativos (por atributos data-*) para sites estáticos.
 *
 * Requer (servidos da pasta vendor/ — ver scripts/baixar_vendor.py):
 *   gsap.min.js + ScrollTrigger.min.js            sempre
 *   SplitText.min.js                              se usar data-split / data-words-scroll
 *   lenis.min.js                                  scroll suave (opcional)
 *   lottie_light.min.js                           se usar data-lottie
 *
 * No <head>:  <link rel="stylesheet" href="motion.css">  +  <script src="motion-gate.js"></script>
 * Antes do </body>, nesta ordem, todos com defer:
 *   vendor/gsap.min.js → vendor/ScrollTrigger.min.js → vendor/SplitText.min.js → vendor/lenis.min.js → motion.js
 *
 * Atributos (catálogo completo em references/efeitos.md):
 *   data-anim="fade-up|fade-down|fade|left|right|scale|clip"   entrada ao aparecer na tela
 *     data-anim-stagger="0.08"  anima os filhos em sequência     data-anim-delay="0.2"  data-anim-duracao="0.9"
 *   data-split="chars|words|lines"     título que surge por letra/palavra/linha
 *   data-words-scroll                  texto que "acende" palavra por palavra conforme o scroll
 *   data-desenhar="scroll|entrada"     traço de SVG que se desenha (preso ao scroll ou uma vez ao aparecer)
 *   data-parallax="0.2"                elemento se move mais devagar/rápido que a página
 *   data-horizontal + [data-horizontal-trilho]   seção fixa com scroll horizontal (desktop)
 *   data-marquee="20" [data-marquee-reverso]     faixa de texto/logos infinita (acelera com o scroll)
 *   data-magnetic="0.35"               botão que "puxa" o cursor (só mouse)
 *   data-tilt="8"                      card que inclina em 3D seguindo o mouse (só mouse)
 *   <body data-cursor>  + data-cursor-texto="Ver"   cursor customizado
 *   data-lottie="icone.json" [data-lottie-hover]    ícone animado (Lottie)
 */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var entradas = raiz.classList.contains('motion'); // false se o gate expirou ou não foi incluído

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function num(v, padrao) { var n = parseFloat(v); return isNaN(n) ? padrao : n; }
  function mostrar(sel) { $$(sel).forEach(function (el) { el.style.opacity = 1; el.style.visibility = 'visible'; }); }

  window.__motionPronto = true;

  if (reduzido) return; // conteúdo já está visível (o gate não marcou .motion)
  if (!window.gsap || !window.ScrollTrigger) {
    console.error('[motion] GSAP/ScrollTrigger não carregaram — conteúdo exibido sem animação');
    raiz.classList.remove('motion');
    return;
  }
  if (!entradas) console.warn('[motion] html.motion ausente (motion-gate.js no <head>?) — entradas desativadas');

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  // Cada efeito roda isolado: se um quebrar, os outros seguem e nada fica invisível.
  function seguro(nome, fn, seletorVisivel) {
    try { fn(); } catch (e) {
      console.error('[motion] falha em ' + nome + ':', e);
      if (seletorVisivel) mostrar(seletorVisivel);
    }
  }

  /* ---------------------------------------------------------------- scroll suave (Lenis) */
  var lenis = null;
  function scrollSuave() {
    if (!window.Lenis || raiz.hasAttribute('data-sem-lenis')) return;
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Âncoras (#contato) descontando o header fixo
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var alvo;
      try { alvo = document.querySelector(a.getAttribute('href')); } catch (err) { return; }
      if (!alvo) return;
      e.preventDefault();
      var header = document.querySelector('[data-header]') || document.querySelector('header');
      var fixo = header && /fixed|sticky/.test(getComputedStyle(header).position);
      lenis.scrollTo(alvo, { offset: fixo ? -header.offsetHeight : 0 });
      history.pushState(null, '', a.getAttribute('href'));
    });
  }

  /* ---------------------------------------------------------------- entradas */
  var DE = {
    'fade-up': { y: 40, opacity: 0 },
    'fade-down': { y: -40, opacity: 0 },
    'fade': { opacity: 0 },
    'left': { x: -60, opacity: 0 },
    'right': { x: 60, opacity: 0 },
    'scale': { scale: 0.92, opacity: 0 },
    'clip': { clipPath: 'inset(0% 0% 100% 0%)' }
  };

  // data-anim-delay-mobile: no celular/tablet (até 899px) a capa fica empilhada e o texto só
  // aparece depois de rolar; ali a espera da abertura do desktop deixaria o texto lento
  var estreito = window.matchMedia('(max-width: 899px)').matches;
  function atraso(el) {
    var m = estreito ? el.getAttribute('data-anim-delay-mobile') : null;
    return num(m !== null ? m : el.getAttribute('data-anim-delay'), 0);
  }

  function revelar() {
    $$('[data-anim]').forEach(function (el) {
      var de = DE[el.getAttribute('data-anim')] || DE['fade-up'];
      var emSequencia = el.hasAttribute('data-anim-stagger');
      gsap.set(el, { opacity: 1 }); // o CSS escondeu; quem esconde agora é o from()
      gsap.from(emSequencia ? el.children : el, Object.assign({}, de, {
        duration: num(el.getAttribute('data-anim-duracao'), 0.9),
        delay: atraso(el),
        stagger: emSequencia ? num(el.getAttribute('data-anim-stagger'), 0.08) : 0,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      }));
    });
  }

  var SPLIT = {
    chars: { type: 'words,chars', mask: 'chars', stagger: 0.025 },
    words: { type: 'words', mask: 'words', stagger: 0.06 },
    lines: { type: 'lines', mask: 'lines', stagger: 0.12 }
  };

  function titulos() {
    if (!window.SplitText) {
      if ($$('[data-split],[data-words-scroll]').length) console.error('[motion] data-split sem SplitText.min.js');
      mostrar('[data-split],[data-words-scroll]');
      return;
    }
    $$('[data-split]').forEach(function (el) {
      var cfg = SPLIT[el.getAttribute('data-split')] || SPLIT.chars;
      gsap.set(el, { opacity: 1 });
      SplitText.create(el, {
        type: cfg.type,
        mask: cfg.mask,
        autoSplit: cfg.mask === 'lines', // refaz as linhas quando a fonte carrega / a tela muda
        onSplit: function (self) {
          return gsap.from(self[cfg.mask], {
            yPercent: 110,
            duration: num(el.getAttribute('data-anim-duracao'), 1),
            delay: atraso(el),
            ease: 'expo.out',
            stagger: cfg.stagger,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
          });
        }
      });
    });

    $$('[data-words-scroll]').forEach(function (el) {
      gsap.set(el, { opacity: 1 });
      var s = SplitText.create(el, { type: 'words' });
      gsap.fromTo(s.words, { opacity: 0.15 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true }
      });
    });
  }

  /* ---------------------------------------------------------------- traço que se desenha */
  // pathLength="1" faz o traço inteiro valer 1: dasharray 1 + offset 1 = invisível, offset 0 = completo.
  // Usa atributos (não style) para o GSAP animar o número puro, sem unidade.
  // Limitação: traço tracejado vira contínuo (o dasharray é usado pela técnica).
  function desenhos() {
    $$('[data-desenhar]').forEach(function (el) {
      var formas = $$('path, line, polyline, polygon, circle, ellipse, rect', el);
      formas.forEach(function (f) {
        f.setAttribute('pathLength', '1');
        f.setAttribute('stroke-dasharray', '1');
        f.setAttribute('stroke-dashoffset', '1');
      });
      el.style.visibility = 'visible';
      var gatilho = { trigger: el, start: 'top 85%' };
      if (el.getAttribute('data-desenhar') === 'entrada') {
        gatilho.once = true;
        gsap.to(formas, {
          attr: { 'stroke-dashoffset': 0 }, ease: 'power2.inOut', stagger: 0.04,
          duration: num(el.getAttribute('data-anim-duracao'), 1.6), scrollTrigger: gatilho
        });
      } else {
        gatilho.end = 'bottom 40%';
        gatilho.scrub = true;
        gsap.to(formas, { attr: { 'stroke-dashoffset': 0 }, ease: 'none', stagger: 0.05, scrollTrigger: gatilho });
      }
    });
  }

  /* ---------------------------------------------------------------- scroll */
  function parallax() {
    $$('[data-parallax]').forEach(function (el) {
      var v = num(el.getAttribute('data-parallax'), 0.2) * 50;
      gsap.fromTo(el, { yPercent: -v }, {
        yPercent: v, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  function horizontal() {
    // Só no desktop; no celular o CSS vira um carrossel com scroll-snap nativo.
    gsap.matchMedia().add('(min-width: 900px)', function () {
      $$('[data-horizontal]').forEach(function (sec) {
        var trilho = sec.querySelector('[data-horizontal-trilho]');
        if (!trilho) return;
        var distancia = function () { return Math.max(0, trilho.scrollWidth - sec.clientWidth); };
        gsap.to(trilho, {
          x: function () { return -distancia(); },
          ease: 'none',
          scrollTrigger: {
            trigger: sec, start: 'top top', end: function () { return '+=' + distancia(); },
            pin: true, scrub: 1, invalidateOnRefresh: true
          }
        });
      });
    });
  }

  function marquees() {
    $$('[data-marquee]').forEach(function (el) {
      var trilho = el.firstElementChild;
      if (!trilho) return;
      var copia = trilho.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      el.appendChild(copia);
      var reverso = el.hasAttribute('data-marquee-reverso');
      var tween = gsap.fromTo([trilho, copia], { xPercent: reverso ? -100 : 0 }, {
        xPercent: reverso ? 0 : -100, ease: 'none', repeat: -1,
        duration: num(el.getAttribute('data-marquee'), 20)
      });
      ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: 'bottom top',
        onToggle: function (self) { self.isActive ? tween.play() : tween.pause(); },
        onUpdate: function (self) {
          var turbo = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 3);
          gsap.to(tween, {
            timeScale: turbo, duration: 0.15, overwrite: true,
            onComplete: function () { gsap.to(tween, { timeScale: 1, duration: 0.8 }); }
          });
        }
      });
    });
  }

  /* ---------------------------------------------------------------- mouse (só ponteiro fino) */
  function magneticos() {
    $$('[data-magnetic]').forEach(function (el) {
      var forca = num(el.getAttribute('data-magnetic'), 0.35);
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * forca);
        yTo((e.clientY - r.top - r.height / 2) * forca);
      });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }

  function tilts() {
    $$('[data-tilt]').forEach(function (el) {
      var max = num(el.getAttribute('data-tilt'), 8);
      gsap.set(el, { transformPerspective: 900 });
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
      });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  function cursor() {
    if (!document.body.hasAttribute('data-cursor')) return;
    var c = document.createElement('div');
    var rotulo = document.createElement('span');
    c.className = 'cursor';
    c.setAttribute('aria-hidden', 'true');
    c.appendChild(rotulo);
    document.body.appendChild(c);

    gsap.set(c, { xPercent: -50, yPercent: -50 });
    var xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' });
    var yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });

    window.addEventListener('pointermove', function (e) {
      xTo(e.clientX); yTo(e.clientY);
      c.classList.add('ativo');
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { c.classList.remove('ativo'); });
    document.addEventListener('pointerover', function (e) {
      var alvo = e.target.closest && e.target.closest('a, button, [data-cursor-texto]');
      var texto = (alvo && alvo.getAttribute('data-cursor-texto')) || '';
      rotulo.textContent = texto;
      c.classList.toggle('sobre-link', !!alvo);
      c.classList.toggle('com-texto', !!texto);
    });
  }

  /* ---------------------------------------------------------------- ícones Lottie */
  function lotties() {
    var els = $$('[data-lottie]');
    if (!els.length) return;
    if (!window.lottie) { console.error('[motion] data-lottie sem lottie_light.min.js'); return; }
    var io = new IntersectionObserver(function (itens) {
      itens.forEach(function (item) {
        var el = item.target;
        var hover = el.hasAttribute('data-lottie-hover');
        if (item.isIntersecting && !el.__lottie) {
          el.innerHTML = ''; // remove o fallback estático
          el.__lottie = lottie.loadAnimation({
            container: el, renderer: 'svg', loop: !hover, autoplay: !hover,
            path: el.getAttribute('data-lottie')
          });
          if (hover) {
            var gatilho = el.closest('a, button, [data-lottie-gatilho]') || el;
            gatilho.addEventListener('mouseenter', function () { el.__lottie.goToAndPlay(0, true); });
          }
        }
        if (el.__lottie && !hover) item.isIntersecting ? el.__lottie.play() : el.__lottie.pause();
      });
    }, { rootMargin: '200px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------- início */
  seguro('scroll suave', scrollSuave);
  if (entradas) {
    seguro('entradas', revelar, '[data-anim]');
    seguro('títulos', titulos, '[data-split],[data-words-scroll]');
    seguro('desenhos', desenhos, '[data-desenhar]');
  } else {
    mostrar('[data-anim],[data-split],[data-words-scroll],[data-desenhar]');
  }
  seguro('parallax', parallax);
  seguro('scroll horizontal', horizontal);
  seguro('marquee', marquees);
  if (ponteiroFino) {
    seguro('magnético', magneticos);
    seguro('tilt', tilts);
    seguro('cursor', cursor);
  }
  seguro('lottie', lotties);

  // Imagens e fontes mudam a altura da página → recalcula os gatilhos
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  window.motion = { lenis: lenis, refresh: function () { ScrollTrigger.refresh(); } };
})();
