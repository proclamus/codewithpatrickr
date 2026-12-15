/* Protótipo COM ERROS: animação exagerada de propósito.
   GSAP + ScrollTrigger + SplitText + Lenis do /vendor/ (as mesmas técnicas da página /gamer/).
   Cada efeito roda isolado: se um quebrar, o conteúdo aparece mesmo assim. */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var mov = raiz.classList.contains('mov');
  var ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  window.__movPronto = true;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function mostrarTudo() { raiz.classList.remove('mov'); }

  /* ---------------------------------------------------------------- contagem regressiva (roda sempre, até sem GSAP) */
  // Termina no domingo desta semana, 23:59:59 (horário de quem abre a página): sempre "só esta semana".
  function regressivo() {
    var caixa = $('[data-regressivo]');
    if (!caixa) return;
    var un = { d: $('[data-un="d"]', caixa), h: $('[data-un="h"]', caixa), m: $('[data-un="m"]', caixa), s: $('[data-un="s"]', caixa) };
    var fim = new Date();
    fim.setDate(fim.getDate() + ((7 - fim.getDay()) % 7));
    fim.setHours(23, 59, 59, 0);
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    function tic() {
      var falta = Math.max(0, Math.floor((fim - Date.now()) / 1000));
      var v = { d: Math.floor(falta / 86400), h: Math.floor(falta / 3600) % 24, m: Math.floor(falta / 60) % 60, s: falta % 60 };
      Object.keys(un).forEach(function (k) {
        var txt = dois(v[k]);
        if (un[k].textContent !== txt) {
          un[k].textContent = txt;
          un[k].classList.remove('tique');
          void un[k].offsetWidth; // reinicia a animação
          un[k].classList.add('tique');
        }
      });
    }
    tic();
    setInterval(tic, 1000);
  }
  regressivo();

  if (!mov) return; // "reduzir movimento" ou JS atrasado: tudo já está visível
  if (!window.gsap || !window.ScrollTrigger) {
    console.error('[com-erros] GSAP não carregou: conteúdo sem animação');
    mostrarTudo();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  function seguro(nome, fn) {
    try { fn(); } catch (e) { console.error('[com-erros] falha em ' + nome + ':', e); mostrarTudo(); }
  }
  function letras(el) {
    gsap.set(el, { opacity: 1 });
    if (!window.SplitText) return [el];
    return SplitText.create(el, { type: 'words,chars' }).chars;
  }

  /* ---------------------------------------------------------------- scroll suave + barra de progresso */
  function scrollSuave() {
    if (!window.Lenis) return;
    var lenis = new Lenis({ autoRaf: false, lerp: 0.08 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var alvo = document.querySelector(a.getAttribute('href'));
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -$('.topo').offsetHeight, duration: 1.6 });
    });
  }

  function progresso() {
    var barra = document.createElement('div');
    barra.className = 'progresso';
    barra.setAttribute('aria-hidden', 'true');
    document.body.appendChild(barra);
    gsap.to(barra, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }

  /* ---------------------------------------------------------------- capa: entrada gigante */
  function capa() {
    var img = $('.capa-midia img');
    var h1 = $('.capa h1');
    var sub = $('.capa-sub');
    var botoes = $$('.capa-acoes > *');
    gsap.set([sub, $('.capa-acoes')].concat(botoes), { opacity: 1 });

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.topo', { yPercent: -120, duration: 1, ease: 'back.out(2)' }, 0)
      .fromTo(img, { scale: 1.8, rotate: 6, filter: 'blur(18px) saturate(3) hue-rotate(60deg)' },
        { scale: 1.15, rotate: 0, filter: 'blur(0px) saturate(1.3) hue-rotate(0deg)', duration: 2.4 }, 0)
      .from(letras(h1), {
        yPercent: 160, rotate: function () { return gsap.utils.random(-50, 50); }, scale: 0.2, opacity: 0,
        duration: 1.3, ease: 'back.out(2.6)', stagger: { each: 0.035, from: 'random' }
      }, 0.3)
      .from(sub, { y: 80, opacity: 0, skewY: 8, duration: 1 }, 1.1)
      .from(botoes, { scale: 0, rotate: -25, opacity: 0, duration: 1.2, ease: 'elastic.out(1, 0.45)', stagger: 0.15 }, 1.3)
      .from('.capa-retrato', { scale: 0, rotate: 30, opacity: 0, duration: 1.6, ease: 'elastic.out(1, 0.5)' }, 0.6);
    gsap.to('.capa-retrato', { y: -160, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true } });

    // ao rolar: foto em parallax forte, título sobe e some
    gsap.to(img, { yPercent: 28, scale: 1.45, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.capa-inner', { y: -220, opacity: 0, rotate: -4, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom 20%', scrub: true } });
  }

  /* ---------------------------------------------------------------- faixa: marquee que acelera e entorta com o scroll */
  function faixa() {
    var el = $('[data-faixa]');
    var trilho = el.firstElementChild;
    var copia = trilho.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    el.appendChild(copia);
    var tween = gsap.fromTo([trilho, copia], { xPercent: 0 }, { xPercent: -100, ease: 'none', repeat: -1, duration: 14 });
    var skew = gsap.quickTo([trilho, copia], 'skewX', { duration: 0.4, ease: 'power3' });
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var v = self.getVelocity();
        skew(gsap.utils.clamp(-20, 20, v / -120));
        gsap.to(tween, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(Math.abs(v) / 250, 5)), duration: 0.2, overwrite: true,
          onComplete: function () { gsap.to(tween, { timeScale: 1, duration: 1 }); } });
      }
    });
  }

  /* ---------------------------------------------------------------- pontos: foto, título explodindo, entradas */
  function pontos() {
    $$('.ponto').forEach(function (sec, i) {
      var foto = $('[data-foto]', sec); // a seção de localização não tem foto (tem o mapa)
      var h2 = $('h2', sec);
      var gatilho = { trigger: sec, start: 'top 70%', once: true };

      if (foto) {
        gsap.fromTo(foto,
          { clipPath: 'circle(0% at 50% 50%)', rotate: i % 2 ? 14 : -14, scale: 0.6 },
          { clipPath: 'circle(75% at 50% 50%)', rotate: i % 2 ? 2 : -2, scale: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: gatilho });
        gsap.fromTo($('img', foto), { yPercent: -14 }, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
      }

      // letras voam de todos os lados e se montam
      gsap.from(letras(h2), {
        x: function () { return gsap.utils.random(-400, 400); },
        y: function () { return gsap.utils.random(-300, 300); },
        rotate: function () { return gsap.utils.random(-180, 180); },
        scale: 0, opacity: 0, duration: 1.4, ease: 'back.out(1.6)', stagger: { each: 0.02, from: 'center' },
        scrollTrigger: { trigger: h2, start: 'top 85%', once: true }
      });

      $$('[data-revelar]', sec).forEach(function (el) {
        var grupo = el.getAttribute('data-revelar') === 'grupo';
        gsap.set(grupo ? [el].concat(Array.prototype.slice.call(el.children)) : el, { opacity: 1 });
        gsap.from(grupo ? el.children : el, {
          y: 120, scale: 0.5, rotate: function () { return gsap.utils.random(-12, 12); }, opacity: 0,
          duration: 1.2, ease: 'elastic.out(1, 0.6)', stagger: 0.15, clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    });
  }

  /* ---------------------------------------------------------------- PONTO 1: contadores + selo carimbado + confete */
  function contadores() {
    var cores = ['#FFC83D', '#FF2E88', '#22E1FF', '#39FF88', '#FFE600'];
    var selo = $('#ponto-1 [data-selo]');
    var palco = selo && selo.parentNode;
    gsap.set(selo, { opacity: 0 });

    function carimbar() {
      gsap.fromTo(selo, { opacity: 0, scale: 4, rotate: -60 }, { opacity: 1, scale: 1, rotate: -12, duration: 0.45, ease: 'power4.in',
        onComplete: function () {
          gsap.fromTo('#ponto-1 .ponto-texto', { x: -14 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.2)' });
          for (var i = 0; i < 36; i++) {
            var c = document.createElement('span');
            c.className = 'confete';
            c.style.background = cores[i % cores.length];
            palco.appendChild(c);
            gsap.to(c, {
              x: gsap.utils.random(-260, 260), y: gsap.utils.random(-240, 120), rotate: gsap.utils.random(-720, 720),
              opacity: 0, duration: gsap.utils.random(1, 1.8), ease: 'power3.out',
              onComplete: c.remove.bind(c)
            });
          }
        } });
    }

    var restantes = 0;
    $$('[data-contar]').forEach(function (el) {
      restantes++;
      var alvo = parseFloat(el.getAttribute('data-contar'));
      var sufixo = el.getAttribute('data-sufixo') || '';
      var obj = { v: 0 };
      el.textContent = '0' + sufixo;
      gsap.to(obj, {
        v: alvo, duration: 2.6, ease: 'power2.out',
        // gatilho no bloco dos contadores: o <strong> ainda está deslocado pela entrada quando o gatilho é medido
        scrollTrigger: { trigger: el.closest('.contadores'), start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = Math.round(obj.v).toLocaleString('pt-BR') + sufixo; },
        onComplete: function () {
          el.parentNode.classList.add('estourou');
          if (--restantes === 0 && selo) carimbar();
        }
      });
    });
  }

  /* ---------------------------------------------------------------- PONTO 2: banner entra girando */
  function promo() {
    gsap.from('#ponto-2 .ponto-texto', {
      scale: 0.2, rotate: -40, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.5)',
      scrollTrigger: { trigger: '#ponto-2', start: 'top 65%', once: true }
    });
    gsap.from('.regressivo > div', {
      y: -200, opacity: 0, rotate: function () { return gsap.utils.random(-40, 40); }, duration: 1, ease: 'bounce.out', stagger: 0.12,
      scrollTrigger: { trigger: '#ponto-2', start: 'top 45%', once: true }
    });
  }

  /* ---------------------------------------------------------------- PONTO 3: troféu + tabela de comparação */
  function comparacao() {
    var trofeu = $('#ponto-3 [data-selo]');
    gsap.from(trofeu, { scale: 0, rotate: 720, duration: 1.4, ease: 'back.out(2)', scrollTrigger: { trigger: trofeu, start: 'top 90%', once: true } });
    var linhas = $$('.comparacao tbody tr');
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.comparacao', start: 'top 85%', once: true } });
    tl.from('.comparacao', { rotateX: -70, transformPerspective: 900, opacity: 0, duration: 1, ease: 'expo.out' })
      .from(linhas, { x: function (i) { return i % 2 ? 300 : -300; }, opacity: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.14 }, 0.3)
      .from('.comparacao .sim span', { scale: 0, rotate: -180, duration: 0.7, ease: 'elastic.out(1, 0.4)', stagger: 0.14 }, 0.6)
      .from('.comparacao .nao span', { scale: 3, opacity: 0, duration: 0.4, ease: 'power4.in', stagger: 0.14 }, 0.7)
      .to('.comparacao .nao span', { x: 6, duration: 0.06, repeat: 7, yoyo: true, ease: 'none' });
  }

  /* ---------------------------------------------------------------- localização: rota se desenha, pin cai quicando */
  function mapa() {
    var fig = $('[data-mapa]');
    if (!fig) return;
    gsap.to($('.mapa-rota', fig), { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: fig, start: 'top 80%', end: 'center 45%', scrub: true } });
    gsap.from($$('.mapa-pin, .mapa-pin-miolo', fig), { y: -160, duration: 1.1, ease: 'bounce.out', scrollTrigger: { trigger: fig, start: 'top 60%', once: true } });
  }

  /* ---------------------------------------------------------------- mouse: botões magnéticos, tilt, cursor */
  function mouse() {
    $$('[data-magnetico]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.45);
        yTo((e.clientY - r.top - r.height / 2) * 0.45);
      });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });

    $$('[data-foto], [data-inclinar]').forEach(function (el) {
      gsap.set(el, { transformPerspective: 900 });
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 24);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 24);
      });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });

    var c = document.createElement('div');
    c.className = 'cursor';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    gsap.set(c, { xPercent: -50, yPercent: -50 });
    var cx = gsap.quickTo(c, 'x', { duration: 0.3, ease: 'power3' });
    var cy = gsap.quickTo(c, 'y', { duration: 0.3, ease: 'power3' });
    window.addEventListener('pointermove', function (e) { cx(e.clientX); cy(e.clientY); c.classList.add('ativo'); }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      c.classList.toggle('sobre-link', !!(e.target.closest && e.target.closest('a, button')));
    });
  }

  /* ---------------------------------------------------------------- início */
  seguro('scroll suave', scrollSuave);
  seguro('progresso', progresso);
  seguro('capa', capa);
  seguro('faixa', faixa);
  seguro('pontos', pontos);
  seguro('contadores', contadores);
  seguro('promo', promo);
  seguro('comparação', comparacao);
  seguro('mapa', mapa);
  if (ponteiroFino) seguro('mouse', mouse);

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
