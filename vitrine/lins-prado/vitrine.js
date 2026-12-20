/* vitrine.js — movimentos presos ao scroll desta vitrine (além do motion.js e do cena.js)
 *   [data-palavras-scroll]  título: palavras sobem e endireitam conforme a rolagem (vai e volta)
 *   [data-dossies]          pastas saem empilhadas no centro e se espalham com o scroll (desktop)
 *   [data-quem-foto]        foto: moldura abre de baixo para cima e a imagem dá zoom out
 *   .mapa                   rota presa ao scroll: o traço vai das barcas até o escritório com um ponto andando, o pin cai
 *   [data-espiral]          fotos do escritório saem do centro girando em espiral até a posição final (presa ao scroll)
 * Sem JS ou com "reduzir movimento": tudo parado e legível (nada é escondido pelo CSS).
 */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function iniciar() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // títulos palavra a palavra
    if (window.SplitText) {
      document.querySelectorAll('[data-palavras-scroll]').forEach(function (el) {
        var s = SplitText.create(el, { type: 'words', wordsClass: 'split-palavra' });
        gsap.fromTo(s.words,
          { yPercent: 70, rotate: 6, autoAlpha: 0 },
          { yPercent: 0, rotate: 0, autoAlpha: 1, ease: 'none', stagger: 0.12,
            scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 50%', scrub: 0.6 } });
      });
    }

    var mm = gsap.matchMedia();

    // dossiês: da pilha para a mesa
    var pilha = document.querySelector('[data-dossies]');
    if (pilha) {
      var cards = pilha.children;
      mm.add('(min-width: 900px)', function () {
        var meio = (cards.length - 1) / 2;
        gsap.fromTo(cards,
          { x: function (i) { return (meio - i) * pilha.offsetWidth / cards.length; },
            y: function (i) { return 90 + i * 14; },
            rotate: function (i) { return (i - meio) * 9; } },
          { x: 0, y: 0, rotate: 0, ease: 'power2.out',
            scrollTrigger: { trigger: pilha, start: 'top 90%', end: 'top 35%', scrub: 0.7 } });
      });
      mm.add('(max-width: 899px)', function () {
        gsap.utils.toArray(cards).forEach(function (c, i) {
          gsap.fromTo(c, { x: i % 2 ? 60 : -60, rotate: i % 2 ? 5 : -5, autoAlpha: 0 },
            { x: 0, rotate: 0, autoAlpha: 1, ease: 'none',
              scrollTrigger: { trigger: c, start: 'top 95%', end: 'top 65%', scrub: 0.5 } });
        });
      });
    }

    // foto de quem atende
    var foto = document.querySelector('[data-quem-foto]');
    if (foto) {
      var moldura = foto.querySelector('.quem__moldura');
      var img = foto.querySelector('img');
      gsap.fromTo(moldura, { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: foto, start: 'top 90%', end: 'top 40%', scrub: 0.5 } });
      gsap.fromTo(img, { scale: 1.35 }, { scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: foto, start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // mapa: do ponto de partida (barcas) até o escritório
    var mapa = document.querySelector('.mapa');
    if (mapa) {
      var trilho = mapa.querySelector('.mapa__trilho');
      var andar = mapa.querySelector('.mapa__andar');
      var pin = mapa.querySelector('.mapa__pin');
      var barcas = mapa.querySelector('.mapa__ponto');
      var legenda = mapa.querySelector('.mapa__legenda');
      var total = trilho.getTotalLength();
      var pos = { p: 0 };
      function mover() {
        var pt = trilho.getPointAtLength(total * pos.p);
        andar.setAttribute('cx', pt.x); andar.setAttribute('cy', pt.y);
      }
      gsap.set(trilho, { strokeDasharray: total, strokeDashoffset: total });
      gsap.set(andar, { autoAlpha: 0, transformOrigin: '50% 50%' });
      gsap.set(pin, { autoAlpha: 0, y: -46, scale: 0.6, transformOrigin: '50% 100%' });
      gsap.set(legenda, { autoAlpha: 0, y: 14 });
      gsap.set(barcas, { autoAlpha: 0, scale: 0.7 });
      mapa.classList.add('mapa--anda');
      var tl = gsap.timeline({ paused: true });
      tl.to(barcas, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' })
        .to(andar, { autoAlpha: 1, duration: 0.2 }, '>-0.1')
        .to(trilho, { strokeDashoffset: 0, duration: 2.6, ease: 'power1.inOut' }, '<')
        .to(pos, { p: 1, duration: 2.6, ease: 'power1.inOut', onUpdate: mover }, '<')
        .to(andar, { autoAlpha: 0, duration: 0.2 })
        .to(pin, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'bounce.out' }, '<')
        .to(legenda, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '>-0.3');
      var secao = mapa.closest('section');
      mm.add('(min-width: 900px)', function () {
        // a seção fica presa enquanto a rota anda (melhor para gravar)
        // seção mais alta que a tela: prende com o FIM dela na base da tela (mapa inteiro visível), não com o topo
        var preso = ScrollTrigger.create({ trigger: secao, pin: true, end: '+=90%',
          start: function () { return secao.offsetHeight > window.innerHeight - 90 ? 'bottom bottom' : 'center 54%'; } });
        var st = ScrollTrigger.create({ trigger: mapa, start: function () { return preso.start + window.innerHeight * 0.04; }, end: function () { return preso.end; },
          animation: tl, scrub: 0.6 });
        return function () { st.kill(); preso.kill(); };
      });
      mm.add('(max-width: 899px)', function () {
        var st = ScrollTrigger.create({ trigger: mapa, start: 'top 85%', end: 'bottom 45%', animation: tl, scrub: 0.6 });
        return function () { st.kill(); };
      });
    }

    // fotos do escritório em espiral
    var col = document.querySelector('[data-espiral]');
    if (col) {
      var fotos = gsap.utils.toArray(col.children);
      mm.add('(min-width: 900px)', function () {
        var alvo = [];
        function medir() {
          var cx = col.offsetWidth / 2, cy = col.offsetHeight / 2;
          alvo = fotos.map(function (f) {
            var dx = f.offsetLeft + f.offsetWidth / 2 - cx;
            var dy = f.offsetTop + f.offsetHeight / 2 - cy;
            return { dx: dx, dy: dy, r: Math.hypot(dx, dy), a: Math.atan2(dy, dx) };
          });
        }
        var giro = Math.PI * 1.6, passo = 0.09, janela = 1 - passo * (fotos.length - 1);
        var prog = { p: 0 };
        function desenhar() {
          fotos.forEach(function (f, i) {
            var o = alvo[i]; if (!o) return;
            var t = gsap.utils.clamp(0, 1, (prog.p - i * passo) / janela);
            var e = 1 - Math.pow(1 - t, 2);
            var ang = o.a - (1 - e) * giro;
            var r = o.r * e;
            gsap.set(f, { x: Math.cos(ang) * r - o.dx, y: Math.sin(ang) * r - o.dy,
              scale: 0.3 + 0.7 * e, rotation: (1 - e) * -120, autoAlpha: Math.min(1, t * 5) });
          });
        }
        medir();
        ScrollTrigger.addEventListener('refresh', medir);
        // a colagem fica presa na tela enquanto a espiral acontece (melhor para gravar)
        var preso = ScrollTrigger.create({ trigger: col, pin: true, end: '+=110%',
          start: function () { return col.offsetHeight > window.innerHeight - 90 ? 'top 70px' : 'center 54%'; } });
        var tw = gsap.to(prog, { p: 1, ease: 'none', onUpdate: desenhar,
          scrollTrigger: { trigger: col, start: 'top 80%', end: function () { return preso.end; }, scrub: 0.7, onRefresh: desenhar } });
        desenhar();
        return function () {
          ScrollTrigger.removeEventListener('refresh', medir);
          tw.kill(); preso.kill(); gsap.set(fotos, { clearProps: 'x,y,scale,rotation,opacity,visibility' });
        };
      });
      mm.add('(max-width: 899px)', function () {
        fotos.forEach(function (f, i) {
          gsap.fromTo(f, { x: i % 2 ? 80 : -80, rotation: i % 2 ? 25 : -25, scale: 0.6, autoAlpha: 0 },
            { x: 0, rotation: 0, scale: 1, autoAlpha: 1, ease: 'none',
              scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 60%', scrub: 0.5 } });
        });
      });
    }

    // os pins (espiral, mapa) foram criados depois de gatilhos que ficam abaixo deles: reordena e recalcula
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
