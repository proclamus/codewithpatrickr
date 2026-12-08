/* gamer.js — a capa (slider dos 5 jogos) e a cena dos platinados.
 * Roda depois do motion.js (que registra o ScrollTrigger e o Lenis).
 * Sem JS: a capa é um carrossel de arrastar e os platinados são uma grade.
 * Com "reduzir movimento": slider sem autoplay e com troca instantânea, sem cena.
 */
(() => {
  'use strict';

  const raiz = document.documentElement;
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animar = !reduzido && !!(window.gsap && window.ScrollTrigger);
  const numero = new Intl.NumberFormat('pt-BR');
  const liberarCapa = () => raiz.classList.add('capa-livre');

  /* =================================================================== capa */
  function capa() {
    const slider = document.querySelector('[data-slider]');
    if (!slider) return;
    const palco = slider.querySelector('[data-slider-palco]');
    const slides = [...slider.querySelectorAll('[data-slide]')];
    const pontos = [...slider.querySelectorAll('[data-ir]')];
    const aviso = slider.querySelector('[data-slider-aviso]');
    const botaoPausa = slider.querySelector('[data-slider-pausa]');
    const SEGUNDOS = 5;

    let atual = 0;
    let transicao = null;
    let progresso = null;
    const pausas = new Set(); // usuario · mouse · aba · fora

    // Letras de cada título (SplitText) para entrarem uma a uma
    const letras = new Map();
    slides.forEach((s) => {
      const jogo = s.querySelector('.slide-jogo');
      let partes = [jogo];
      if (animar && window.SplitText) {
        // palavras > letras: a palavra nunca quebra no meio (CSS .palavra nowrap). O nome lido é o aria-label
        // (o das menções tem vírgulas no lugar dos <br>); as letras ficam escondidas do leitor de tela.
        if (!jogo.hasAttribute('aria-label')) jogo.setAttribute('aria-label', jogo.textContent.trim());
        partes = SplitText.create(jogo, { type: 'words,chars', wordsClass: 'palavra', aria: 'hidden' }).chars;
      }
      letras.set(s, partes);
      s.querySelectorAll('img').forEach((img) => { img.draggable = false; });
    });


    // Tarja, título e número entram em velocidades diferentes (dá profundidade)
    function conteudo(tl, slide, dir, t) {
      const tarja = slide.querySelector('.slide-tarja');
      const chars = letras.get(slide);
      const num = slide.querySelector('[data-contar]');
      gsap.set([tarja, slide.querySelector('.slide-jogo')], { opacity: 1 });
      tl.fromTo(tarja, { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power3.out', clearProps: 'clipPath' }, t);
      tl.fromTo(chars, { yPercent: 70, opacity: 0, rotation: 6 * dir },
        { yPercent: 0, opacity: 1, rotation: 0, duration: 0.7, ease: 'power3.out',
          stagger: { amount: Math.min(0.45, 0.03 * chars.length) } }, t + 0.05);
      if (num) {
        const alvo = Number(num.dataset.contar);
        const c = { v: 0 };
        num.textContent = '0';
        gsap.set(num, { opacity: 1 });
        tl.fromTo(c, { v: 0 }, {
          v: alvo, duration: 1.1, ease: 'power2.out',
          onUpdate: () => { num.textContent = numero.format(Math.round(c.v)); }
        }, t + 0.1);
      }
    }

    // Personagem "pula" para fora da moldura
    function pulo(tl, slide, t) {
      const p = slide.querySelector('.personagem-pulo');
      if (p) tl.fromTo(p, { y: 40, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.6)' }, t);
    }

    // Troca: uma faixa diagonal (preta na frente, depois a cor do próximo jogo) atravessa a tela, como
    // transição de jogo de luta. No meio, quando a faixa cobre tudo, o slide troca; atrás dela entram
    // a moldura, 0,12 s depois o personagem, e junto o contador.
    let faixas = null;
    if (animar) {
      faixas = document.createElement('div');
      faixas.className = 'troca-faixas';
      faixas.setAttribute('aria-hidden', 'true');
      ['troca-preta', 'troca-cor'].forEach((c) => {
        const sp = document.createElement('span');
        sp.className = c;
        faixas.appendChild(sp);
      });
      palco.appendChild(faixas);
    }
    const faixa = (l) => `polygon(${l}% 0%, ${l + 135}% 0%, ${l + 120}% 100%, ${l - 15}% 100%)`;
    const FAIXA = 0.45;
    const MEIO = 0.05 + FAIXA / 2; // a faixa colorida cobre a tela inteira neste instante

    function animarTroca(sai, entra, dir) {
      faixas.className = 'troca-faixas ' + [...entra.classList].find((c) => c.startsWith('j-'));
      const [preta, cor] = faixas.children;
      const de = dir > 0 ? -150 : 130;
      const para = dir > 0 ? 130 : -150;
      gsap.set(entra, { autoAlpha: 0 });
      transicao = gsap.timeline({ onComplete: () => { sai.classList.remove('saindo'); transicao = null; } });
      transicao.fromTo(preta, { clipPath: faixa(de) }, { clipPath: faixa(para), duration: FAIXA, ease: 'power3.inOut' }, 0);
      transicao.fromTo(cor, { clipPath: faixa(de) }, { clipPath: faixa(para), duration: FAIXA, ease: 'power3.inOut' }, 0.05);
      transicao.set(entra, { autoAlpha: 1 }, MEIO);
      transicao.call(() => sai.classList.remove('saindo'), null, MEIO);
      transicao.fromTo(entra.querySelector('.slide-arte'), { scale: 0.9, rotation: -4 },
        { scale: 1, rotation: 0, duration: 0.7, ease: 'power3.out' }, MEIO);
      // Menções: as 3 telas saem do monte e se espalham (posição final vem do CSS)
      const cartas = entra.querySelectorAll('.leque-carta');
      if (cartas.length) {
        transicao.from(cartas, { x: 0, y: 0, rotation: 0, scale: 0.7, duration: 0.9, ease: 'back.out(1.5)',
          stagger: 0.09, clearProps: 'transform' }, MEIO + 0.1);
      }
      pulo(transicao, entra, MEIO + 0.12);
      conteudo(transicao, entra, dir, MEIO + 0.12);
    }

    function ir(n, manual, dir) {
      const proximo = (n + slides.length) % slides.length;
      if (proximo === atual) return;
      if (transicao) transicao.progress(1);
      const sai = slides[atual];
      const entra = slides[proximo];
      dir = dir || (proximo > atual ? 1 : -1);
      atual = proximo;

      sai.classList.remove('ativo');
      entra.classList.add('ativo');
      slides.forEach((s, i) => {
        const ativo = i === atual;
        s.toggleAttribute('inert', !ativo);
        s.setAttribute('aria-hidden', String(!ativo));
      });
      pontos.forEach((p) => p.setAttribute('aria-current', String(Number(p.dataset.ir) === atual)));
      if (manual && aviso) {
        aviso.setAttribute('aria-live', 'polite');
        aviso.textContent = entra.getAttribute('aria-label');
      }

      if (animar) {
        sai.classList.add('saindo');
        animarTroca(sai, entra, dir);
      }
      rodarProgresso();
    }

    /* ---------- autoplay com barra de progresso dentro do ponto ativo */
    const autoplay = animar;
    const barras = autoplay ? pontos.map((p) => {
      const b = document.createElement('span');
      b.className = 'nav-progresso';
      p.appendChild(b);
      return b;
    }) : [];

    function rodarProgresso() {
      if (!autoplay) return;
      if (progresso) progresso.kill();
      gsap.set(barras, { scaleX: 0 });
      progresso = gsap.fromTo(barras[atual], { scaleX: 0 }, {
        scaleX: 1, duration: SEGUNDOS, ease: 'none',
        onComplete: () => ir(atual + 1, false, 1)
      });
      if (pausas.size) progresso.pause();
    }

    function pausar(motivo, sim) {
      if (!autoplay) return;
      if (sim) pausas.add(motivo); else pausas.delete(motivo);
      if (!progresso) return;
      if (pausas.size) progresso.pause(); else progresso.resume();
    }

    if (autoplay && botaoPausa) {
      botaoPausa.hidden = false;
      botaoPausa.addEventListener('click', () => {
        const pausado = !pausas.has('usuario');
        pausar('usuario', pausado);
        botaoPausa.textContent = pausado ? 'Continuar' : 'Pausar';
        botaoPausa.setAttribute('aria-pressed', String(pausado));
      });
      botaoPausa.setAttribute('aria-label', 'Pausar a troca automática dos jogos');
    }
    if (autoplay) {
      // Mouse em cima das fotos pausa; nos botões não (senão "Continuar" pareceria não funcionar)
      palco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausar('mouse', true); });
      palco.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pausar('mouse', false); });
      document.addEventListener('visibilitychange', () => pausar('aba', document.hidden));
    }

    /* ---------- a arte flutua de leve (todas as telas) e segue o mouse (só mouse) */
    const flutuar = animar ? gsap.to(slides.map((s) => s.querySelector('.arte-corpo')), {
      y: -12, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1
    }) : null;
    if (autoplay) {
      new IntersectionObserver(([item]) => {
        pausar('fora', !item.isIntersecting);
        if (item.isIntersecting) flutuar.resume(); else flutuar.pause();
      }, { threshold: 0.2 }).observe(slider);
    }
    if (animar && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      // --mx/--my (-1 a 1): três profundidades no CSS (número 4px · moldura 10px · personagem 22px); --lx/--ly: luz no cursor
      const m = { x: 0, y: 0, lx: 0, ly: 0 };
      const aplicar = () => {
        palco.style.setProperty('--mx', m.x.toFixed(3));
        palco.style.setProperty('--my', m.y.toFixed(3));
        palco.style.setProperty('--lx', m.lx.toFixed(1) + 'px');
        palco.style.setProperty('--ly', m.ly.toFixed(1) + 'px');
      };
      const q = (k, d) => gsap.quickTo(m, k, { duration: d, ease: 'power3.out', onUpdate: aplicar });
      const qx = q('x', 0.6), qy = q('y', 0.6), qlx = q('lx', 0.45), qly = q('ly', 0.45);
      palco.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = palco.getBoundingClientRect();
        qx(((e.clientX - r.left) / r.width) * 2 - 1);
        qy(((e.clientY - r.top) / r.height) * 2 - 1);
        qlx(e.clientX - r.left);
        qly(e.clientY - r.top);
        palco.classList.add('com-mouse');
      });
      palco.addEventListener('pointerleave', () => { qx(0); qy(0); palco.classList.remove('com-mouse'); });
    }

    /* ---------- controles: pontos, setas, teclado, arrastar */
    slider.addEventListener('click', (e) => {
      const alvo = e.target.closest('[data-ir], [data-ir-rel]');
      if (!alvo) return;
      if (alvo.dataset.ir !== undefined) ir(Number(alvo.dataset.ir), true);
      else ir(atual + Number(alvo.dataset.irRel), true, Number(alvo.dataset.irRel));
    });
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') ir(atual + 1, true, 1);
      if (e.key === 'ArrowLeft') ir(atual - 1, true, -1);
    });

    let x0 = null;
    let y0 = 0;
    palco.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      x0 = e.clientX;
      y0 = e.clientY;
    });
    palco.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        const dir = dx < 0 ? 1 : -1;
        ir(atual + dir, true, dir);
      }
    });
    palco.addEventListener('pointercancel', () => { x0 = null; });

    // "Jogar de novo ↑" (tela de fim de partida) volta o slider para o 1º jogo
    document.addEventListener('gamer:reiniciar', () => { if (atual !== 0) ir(0, false, -1); else rodarProgresso(); });

    // Estado inicial (acessibilidade) sem animar nada
    slides.forEach((s, i) => {
      s.toggleAttribute('inert', i !== 0);
      s.setAttribute('aria-hidden', String(i !== 0));
    });

    // Entrada do 1º slide: o print (LCP) não se mexe; entram tarja, título, contagem e o personagem pulando
    if (animar) {
      const tl = gsap.timeline({ onComplete: rodarProgresso });
      conteudo(tl, slides[0], 1, 0.1);
      pulo(tl, slides[0], 0.3);
    }
    liberarCapa();

    // Depois do load, as imagens dos outros slides já podem baixar (antes disso só a do 1º)
    const precarregar = () => setTimeout(() => {
      slides.slice(1).forEach((s) => s.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; }));
    }, 300);
    if (document.readyState === 'complete') precarregar();
    else addEventListener('load', precarregar, { once: true });
  }

  /* =================================================================== saída da capa no scroll (sem pin)
     Ao rolar para a seção 2 as camadas se separam: personagem sobe mais rápido (0,5), moldura 0,2,
     texto e número 0,1 sumindo. Cada camada tem o seu elemento, sem brigar com as outras animações:
     .slide-arte (troca: scale/rotation; aqui: y) · .personagem (aqui: y; a entrada é no .personagem-pulo). */
  function saidaCapa() {
    const capaEl = document.querySelector('#capa');
    if (!capaEl) return;
    const d = () => capaEl.offsetHeight;
    gsap.timeline({
      scrollTrigger: { trigger: capaEl, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    })
      .fromTo('.slide-arte', { y: 0 }, { y: () => -0.2 * d(), ease: 'none', duration: 1 }, 0)
      .fromTo('.personagem', { y: 0 }, { y: () => -0.3 * d(), ease: 'none', duration: 1 }, 0) // + 0,2 da moldura = 0,5
      .fromTo('.slide-texto', { y: 0, opacity: 1 }, { y: () => -0.1 * d(), opacity: 0, ease: 'none', duration: 0.6 }, 0);
  }

  /* =================================================================== foto que viaja
     A foto da seção 2 desce até o lugar da foto de criança (seção 3) e vira ela no caminho.
     Do início ao fim ela fica parada no meio da tela enquanto a página passa (y acompanha o scroll 1:1);
     x, giro e tamanho mudam com ease. Como a de cima é vertical e a de baixo horizontal, no último trecho
     uma se dissolve na outra (opacity), em vez de trocar seco na chegada. A de baixo é a que tem o alt. */
  function fotoViajante() {
    const de = document.querySelector('[data-morph-de]');
    const para = document.querySelector('[data-morph-para]');
    if (!de || !para) return;
    const moldDe = de.querySelector('.arte-moldura');
    const moldPara = para.querySelector('.arte-moldura');
    const imgPara = moldPara.querySelector('img');

    const camada = document.createElement('img');
    camada.className = 'morph-camada';
    camada.src = imgPara.getAttribute('src');
    camada.width = imgPara.width;
    camada.height = imgPara.height;
    camada.alt = '';
    camada.loading = 'lazy';
    moldDe.appendChild(camada);
    raiz.classList.add('morph-ativo');

    // Posição na página sem transform (offsetLeft/Top ignoram transform, então dá para medir no meio da animação)
    const centro = (el) => {
      let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
      for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };
    const dx = () => centro(moldPara).x - centro(moldDe).x;
    const dy = () => centro(moldPara).y - centro(moldDe).y;
    // formatos diferentes: chega com a mesma área da foto de baixo, para a dissolução não "inchar" nem "murchar"
    const escala = () => { const a = centro(moldPara), b = centro(moldDe); return Math.sqrt((a.w * a.h) / (b.w * b.h)); };

    const tl = gsap.timeline({
      scrollTrigger: {
        start: () => centro(moldDe).y - innerHeight / 2,
        // termina com a foto de baixo um pouco abaixo do meio (62%): é onde a gente para para ler o título,
        // então a troca já tem que estar completa ali, sem a foto vertical por cima da legenda
        end: () => centro(moldPara).y - innerHeight * 0.62,
        scrub: true, invalidateOnRefresh: true
      }
    });
    tl.fromTo(de, { y: 0 }, { y: dy, ease: 'none', duration: 1 }, 0);
    tl.fromTo(de, { x: 0, rotation: 3, scale: 1 }, { x: dx, rotation: -3, scale: escala, ease: 'power2.inOut', duration: 1 }, 0);
    tl.fromTo(camada, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.35 }, 0.2);
    tl.fromTo(de, { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.3 }, 0.6);
    tl.fromTo(moldPara, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.3 }, 0.6);
  }

  /* =================================================================== no celular: Shorts do YouTube
     Sem JS o aparelho é um link para o Short. Com JS, o toque troca a capa pelo player sem cookies,
     só depois do clique: nada do YouTube carrega com a página. Roda mesmo com "reduzir movimento". */
  function videosCelular() {
    document.querySelectorAll('[data-yt]').forEach((link) => {
      const id = link.dataset.yt;
      if (!/^[\w-]{11}$/.test(id)) return;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const video = document.createElement('iframe');
        video.className = 'celular-video';
        video.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
        video.title = link.dataset.ytTitulo || 'Vídeo';
        video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        video.referrerPolicy = 'strict-origin-when-cross-origin';
        link.replaceWith(video);
        video.focus();
      });
    });
  }

  /* Entrada dos aparelhos: uma vez, ao entrar na tela, sobem girando de leve e "assentam" (back.out),
     um depois do outro. No desktop, depois ficam com parallax leve em velocidades diferentes. */
  function celulares() {
    const secao = document.querySelector('#celular');
    if (!secao) return;
    const itens = [...secao.querySelectorAll('.celular-item')];
    const aparelhos = itens.map((li) => li.querySelector('.aparelho'));
    gsap.from(aparelhos, {
      y: () => innerHeight * 0.35, rotation: (i) => (i % 2 ? 8 : -8), autoAlpha: 0,
      duration: 1, ease: 'back.out(1.3)', stagger: 0.18, clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: secao.querySelector('.celulares'), start: 'top 80%', once: true }
    });
    if (matchMedia('(min-width: 900px)').matches) {
      [0.1, 0.22].forEach((v, i) => {
        if (!itens[i]) return;
        gsap.fromTo(itens[i], { yPercent: -v * 40 }, {
          yPercent: v * 40, ease: 'none',
          scrollTrigger: { trigger: itens[i], start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    }
  }

  /* =================================================================== fim de partida (CTA)
     Uma vez, ao entrar na tela, em 3 tempos: 1) placar contando de 0 · 2) GG bate (2,4 → 1), a seção
     treme e sai uma única explosão de partículas nas 5 cores · 3) texto e botão sobem. */
  function explosao(secao, alvo) {
    const r = secao.getBoundingClientRect();
    const a = alvo.getBoundingClientRect();
    const cx = a.left - r.left + a.width / 2;
    const cy = a.top - r.top + a.height / 2;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const tela = document.createElement('canvas');
    tela.className = 'gg-particulas';
    tela.setAttribute('aria-hidden', 'true');
    tela.width = Math.round(r.width * dpr);
    tela.height = Math.round(r.height * dpr);
    secao.appendChild(tela);
    const ctx = tela.getContext('2d');
    ctx.scale(dpr, dpr);
    const cores = ['#C8AA6E', '#1F5BFF', '#F5A01A', '#E0262F', '#1E9E4A'];
    const parts = Array.from({ length: 90 }, (_, i) => {
      const ang = Math.random() * Math.PI * 2;
      const vel = 5 + Math.random() * 11;
      return { x: cx, y: cy, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 4, w: 3 + Math.random() * 5,
        giro: Math.random() * 6, dg: (Math.random() - 0.5) * 0.4, cor: cores[i % cores.length] };
    });
    const DURA = 1200;
    let inicio = 0;
    let antes = 0;
    const quadro = (t) => {
      if (!inicio) { inicio = t; antes = t; }
      const k = (t - inicio) / DURA;
      if (k >= 1) { tela.remove(); return; }
      const f = Math.min(3, (t - antes) / 16.7);
      antes = t;
      ctx.clearRect(0, 0, r.width, r.height);
      ctx.globalAlpha = 1 - k * k;
      parts.forEach((p) => {
        p.vy += 0.32 * f;
        p.vx *= Math.pow(0.985, f);
        p.x += p.vx * f;
        p.y += p.vy * f;
        p.giro += p.dg * f;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.fillStyle = p.cor;
        ctx.fillRect(-p.w / 2, -p.w, p.w, p.w * 2);
        ctx.restore();
      });
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }

  function fimDePartida() {
    const secao = document.querySelector('[data-gg]');
    if (!secao) return;
    const itens = [...secao.querySelectorAll('.placar li')];
    const gg = secao.querySelector('.gg-letras');
    const final = [secao.querySelector('h2'), secao.querySelector('.gg-acoes')];

    const tl = gsap.timeline({ scrollTrigger: { trigger: secao, start: 'top 65%', once: true } });
    // 1) placar
    tl.from(itens, { y: 24, autoAlpha: 0, duration: 0.5, ease: 'power3.out', stagger: 0.1 }, 0);
    secao.querySelectorAll('[data-placar]').forEach((el, i) => {
      const alvo = Number(el.dataset.placar);
      const c = { v: 0 };
      tl.fromTo(c, { v: 0 }, {
        v: alvo, duration: 1, ease: 'power2.out',
        onUpdate: () => { el.textContent = numero.format(Math.round(c.v)); }
      }, 0.1 + i * 0.1);
    });
    tl.from(secao.querySelector('.placar-mvp'), { autoAlpha: 0, y: 12, duration: 0.4, ease: 'power2.out' }, 0.7);
    // 2) GG bate, treme e explode. Gatilho próprio: com o card do MVP a seção ficou alta, e o GG
    //    tem que bater quando as letras estão na tela, não lá embaixo antes de a pessoa chegar
    const tl2 = gsap.timeline({ scrollTrigger: { trigger: gg, start: 'top 80%', once: true } });
    // o card do MVP bate junto, logo depois das letras (mesmo efeito, mesmo tamanho)
    const bate = [gg, secao.querySelector('.mvp-card')].filter(Boolean);
    tl2.fromTo(bate, { scale: 2.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'power4.in', stagger: 0.12 }, 0.15);
    tl2.call(() => explosao(secao, gg), null, 0.62);
    tl2.to(secao, { keyframes: { x: [0, -6, 6, -6, 6, -6, 0] }, duration: 0.25, ease: 'none', clearProps: 'transform' }, 0.62);
    // 3) texto e botão
    tl2.from(final, { y: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12 }, 0.87);
  }

  /* "Jogar de novo ↑": volta ao topo e reinicia o slider no 1º jogo. Com Lenis a volta é suave;
     sem ele (reduzir movimento) a âncora #capa faz o trabalho e o slider só reinicia. */
  function jogarDeNovo() {
    const link = document.querySelector('[data-jogar-de-novo]');
    const capaEl = document.querySelector('#capa');
    if (!link || !capaEl) return;
    const reiniciar = () => document.dispatchEvent(new CustomEvent('gamer:reiniciar'));
    link.addEventListener('click', (e) => {
      const lenis = window.motion && window.motion.lenis;
      if (!lenis) { reiniciar(); return; }
      e.preventDefault();
      e.stopPropagation(); // o motion.js também trataria a âncora
      lenis.scrollTo(0, { duration: 1.6, onComplete: () => { capaEl.focus({ preventScroll: true }); reiniciar(); } });
    });
  }

  /* =================================================================== TVs da infância
     Ao aparecer na tela, cada TV "liga" como uma de tubo, em sequência: a imagem é uma linha
     fina que abre na horizontal, depois na vertical, com um clarão branco. Uma vez só. */
  function tvs() {
    const lista = [...document.querySelectorAll('.tv')];
    if (!lista.length) return;
    lista.forEach((tv) => {
      const luz = document.createElement('span');
      luz.className = 'tv-luz';
      tv.querySelector('.tv-tela').appendChild(luz);
    });
    gsap.set(lista.map((tv) => tv.querySelector('img')), { scaleX: 0.6, scaleY: 0.012 });
    ScrollTrigger.batch(lista, {
      start: 'top 88%',
      once: true,
      onEnter: (lote) => lote.forEach((tv, i) => {
        const img = tv.querySelector('img');
        gsap.timeline({ delay: i * 0.13 })
          .to(img, { scaleX: 1, duration: 0.22, ease: 'power2.out' })
          .to(img, { scaleY: 1, duration: 0.45, ease: 'expo.out' })
          .fromTo(tv.querySelector('.tv-luz'), { opacity: 0.85 }, { opacity: 0, duration: 0.55, ease: 'power2.out' }, '<')
          .set(img, { clearProps: 'transform' }); // devolve o transform ao CSS (zoom no hover)
      })
    });
  }

  /* =================================================================== linha do tempo
     As bolinhas dos marcos acendem quando a ponta do traço (data-desenhar, motion.js) passa por elas.
     O traço vai de 85% a 40% da tela; um marco a uma fração f da linha é alcançado em 85 - 45·f. */
  function marcos() {
    const svg = document.querySelector('.linha-traco');
    if (!svg) return;
    document.querySelectorAll('.marco').forEach((m) => {
      const fracao = () => {
        const r = svg.getBoundingClientRect();
        return Math.min(1, Math.max(0, (m.getBoundingClientRect().top + 8 - r.top) / r.height));
      };
      ScrollTrigger.create({
        trigger: svg,
        start: () => 'top ' + (85 - 45 * fracao()) + '%',
        onEnter: () => m.classList.add('aceso'),
        onLeaveBack: () => m.classList.remove('aceso'),
        invalidateOnRefresh: true
      });
    });
  }

  /* =================================================================== platinados
     Roteiro aprovado. Desktop (≥1100 × 650): seção presa por 80% de tela (180vh no total).
       0–15%  baralho no centro, Rocket League por cima, contador em 0
       15–55% a carta da frente avança (escala 1,25) com brilho; as outras abrem em leque (±8°)
       55–85% o leque assenta na fila final; o contador chega em 7
       85–100% respiro
     Telas menores: só cabeçalho + baralho decorativo presos por 40% (140vh); a grade vem depois. */
  function platinados() {
    const secao = document.querySelector('[data-cena-platinados]');
    if (!secao) return;
    const palco = secao.querySelector('[data-plat-palco]');
    const baralho = secao.querySelector('[data-plat-baralho]');
    const trofeus = secao.querySelector('[data-trofeus]');
    const cards = [...trofeus.querySelectorAll('.trofeu')];
    const totalEl = secao.querySelector('[data-platinados-total]');
    const total = cards.length;

    // O número anima; leitor de tela recebe o total fixo
    const placar = totalEl.closest('.plat-total');
    placar.setAttribute('aria-hidden', 'true');
    const lido = document.createElement('p');
    lido.className = 'sr-only';
    lido.textContent = total + ' platinados';
    placar.after(lido);

    const contador = (tl, inicio, duracao) => {
      const c = { v: 0 };
      tl.fromTo(c, { v: 0 }, {
        v: total, duration: duracao, ease: 'none',
        onUpdate: () => { totalEl.textContent = Math.round(c.v); }
      }, inicio);
    };
    // Leque: a carta 0 fica no centro, as outras se abrem de -8° a 8°
    const angulo = (i) => (i === 0 ? 0 : -8 + (16 * (i - 1)) / Math.max(1, total - 2));
    const pilha = (i) => (i === 0 ? 0 : (i % 2 ? 1 : -1) * (0.8 + i * 0.35));

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1100px) and (min-height: 650px)', () => {
      secao.classList.add('cena-ativa');
      totalEl.textContent = '0';
      // distância de cada card até o centro da fila (offsetLeft ignora transform, então dá para recalcular a qualquer momento)
      const dx = (c) => trofeus.offsetWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
      const dy = (c) => trofeus.offsetHeight / 2 - (c.offsetTop + c.offsetHeight / 2);
      const brilho = cards[0].querySelector('.trofeu-capa');

      gsap.set(cards, { zIndex: (i) => 20 - i, transformOrigin: '50% 100%' });
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: secao, start: 'top top', end: '+=80%',
          pin: true, scrub: 0.6, invalidateOnRefresh: true
        }
      });
      // baralho → leque (a carta da frente anda 2–3× mais que as outras)
      tl.fromTo(cards, {
        x: (i, c) => dx(c) + i * 1.5, y: (i, c) => dy(c) - i * 3, rotation: (i) => pilha(i), scale: 1
      }, {
        x: (i, c) => dx(c) + angulo(i) * 20, y: (i, c) => dy(c),
        rotation: (i) => angulo(i), scale: (i) => (i === 0 ? 1.25 : 1), duration: 0.4
      }, 0.15);
      tl.fromTo(brilho, { '--brilho': '-120%' }, { '--brilho': '120%', duration: 0.25, ease: 'power1.inOut' }, 0.28);
      // leque → fila final
      tl.fromTo(cards, {
        x: (i, c) => dx(c) + angulo(i) * 20, y: (i, c) => dy(c),
        rotation: (i) => angulo(i), scale: (i) => (i === 0 ? 1.25 : 1)
      }, {
        x: 0, y: 0, rotation: 0, scale: 1, duration: 0.26, immediateRender: false,
        stagger: { each: 0.012, from: 'center' }
      }, 0.55);
      contador(tl, 0.15, 0.7);
      tl.to({}, { duration: 0.15 }, 0.85); // respiro

      return () => {
        secao.classList.remove('cena-ativa');
        totalEl.textContent = String(total);
        gsap.set(cards, { clearProps: 'zIndex,transformOrigin,x,y,rotation,scale' });
        gsap.set(brilho, { clearProps: '--brilho' });
      };
    });

    mm.add('(max-width: 1099px), (max-height: 649px)', () => {
      secao.classList.add('cena-ativa');
      totalEl.textContent = '0';
      // Baralho decorativo com as mesmas capas (a lista de verdade continua logo abaixo)
      const cartas = cards.map((card) => {
        const original = card.querySelector('img');
        const carta = document.createElement('div');
        carta.className = 'baralho-carta';
        const img = document.createElement('img');
        img.src = original.getAttribute('src');
        img.width = original.width;
        img.height = original.height;
        img.alt = '';
        carta.appendChild(img);
        baralho.appendChild(carta);
        return carta;
      });

      gsap.set(cartas, { zIndex: (i) => 20 - i, transformOrigin: '50% 140%' });
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: palco, start: 'top top', end: '+=40%',
          pin: true, scrub: 0.6, invalidateOnRefresh: true
        }
      });
      tl.fromTo(cartas, { x: (i) => i * 1.5, y: (i) => -i * 3, rotation: (i) => pilha(i), scale: 1 }, {
        x: (i) => angulo(i) * 8, y: (i) => (i === 0 ? -14 : 0),
        rotation: (i) => angulo(i), scale: (i) => (i === 0 ? 1.15 : 1), duration: 0.6
      }, 0.2);
      tl.fromTo(cartas[0], { '--brilho': '-120%' }, { '--brilho': '120%', duration: 0.35, ease: 'power1.inOut' }, 0.4);
      contador(tl, 0.2, 0.6);
      tl.to({}, { duration: 0.2 }, 0.8); // respiro

      return () => {
        secao.classList.remove('cena-ativa');
        totalEl.textContent = String(total);
        baralho.replaceChildren();
      };
    });

    // A cena muda a altura da página: os gatilhos abaixo dela (aparelhos, GG) se recalculam na ordem certa
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  /* =================================================================== início */
  try { capa(); } catch (e) { console.error('[gamer] capa:', e); liberarCapa(); }
  try { jogarDeNovo(); } catch (e) { console.error('[gamer] jogar de novo:', e); }
  try { videosCelular(); } catch (e) { console.error('[gamer] vídeos:', e); }
  if (!animar) { liberarCapa(); return; }
  try { saidaCapa(); } catch (e) { console.error('[gamer] saída da capa:', e); }
  try { fotoViajante(); } catch (e) { console.error('[gamer] foto:', e); raiz.classList.remove('morph-ativo'); }
  try { marcos(); } catch (e) { console.error('[gamer] marcos:', e); }
  try { celulares(); } catch (e) { console.error('[gamer] celulares:', e); gsap.set('.aparelho', { clearProps: 'all' }); }
  try { fimDePartida(); } catch (e) { console.error('[gamer] fim de partida:', e); }
  try { tvs(); } catch (e) { console.error('[gamer] tvs:', e); gsap.set('.tv img', { clearProps: 'transform' }); }
  try { platinados(); } catch (e) { console.error('[gamer] platinados:', e); }
})();
