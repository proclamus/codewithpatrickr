/* Capa: entrada de cinema, profundidade com o mouse e saída no scroll.
   1. A cortina abre enquanto a câmera recua da foto do martelo; um reflexo de latão atravessa a faixa dourada.
   2. O título sobe linha por linha de dentro de uma máscara; depois o texto de apoio e os botões.
   3. A placa de mesa chega, o fio dourado se desenha e o retrato aparece e um reflexo passa pelo logo; por último, o botão de WhatsApp.
   Depois: no desktop, foto e placa andam em sentidos opostos com o mouse; ao rolar, a foto fica para trás.
   Com "reduzir movimento" nada disso roda (o portao.js nem marca a página). */
(() => {
    'use strict';
    const raiz = document.documentElement;
    if (!raiz.classList.contains('mov')) return;
    const gsap = window.gsap;
    const hero = document.querySelector('[data-capa]');
    if (!gsap || !hero) { raiz.classList.add('mov-pronto'); return; }
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(window.SplitText);

    const foto = hero.querySelector('.hero-foto');
    const brilho = hero.querySelector('.hero-brilho');
    const cortina = hero.querySelector('.hero-cortina');
    const conteudo = hero.querySelector('.hero-inner');
    const titulo = hero.querySelector('h1');
    const apoio = [hero.querySelector('.hero-sub'), hero.querySelector('.hero-acoes')];
    const placa = hero.querySelector('.placa');
    const retrato = hero.querySelector('.placa-retrato');
    const whats = document.querySelector('.whats-fixo');
    const logos = document.querySelectorAll('.logo-topo, .placa-selo');

    function mouse() {
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const ir = (alvo, prop) => gsap.quickTo(alvo, prop, { duration: 0.9, ease: 'power3.out' });
        const fx = ir(foto, 'x'), fy = ir(foto, 'y'), px = ir(placa, 'x'), py = ir(placa, 'y');
        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            fx(nx * -28); fy(ny * -18); px(nx * 12); py(ny * 8);
        });
        hero.addEventListener('pointerleave', () => { fx(0); fy(0); px(0); py(0); });
    }

    function rolagem() {
        if (!window.ScrollTrigger) return;
        gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
            .to(foto, { yPercent: 14, ease: 'none' }, 0)
            .to(conteudo, { y: -70, opacity: 0.25, ease: 'none' }, 0);
    }

    function entrada() {
        // Se a saída de segurança do portao.js já mostrou a capa, não repete a entrada
        if (raiz.classList.contains('mov-pronto')) { mouse(); rolagem(); return; }

        let partes = null;
        if (window.SplitText) partes = window.SplitText.create(titulo, { type: 'lines', mask: 'lines' });

        gsap.set(cortina, { opacity: 1 });
        gsap.set(foto, { scale: 1.22 });
        if (partes) gsap.set(partes.lines, { yPercent: 110 }); else gsap.set(titulo, { y: 30, autoAlpha: 0 });
        gsap.set(apoio, { y: 22, autoAlpha: 0 });
        gsap.set(placa, { y: 46, autoAlpha: 0, '--fio': 100 });
        gsap.set(retrato, { scale: 0.6, autoAlpha: 0 });
        if (whats) gsap.set(whats, { scale: 0.4, autoAlpha: 0 });
        raiz.classList.add('mov-pronto');

        gsap.timeline({
            defaults: { ease: 'power3.out' },
            onComplete: () => {
                if (partes) partes.revert(); // texto volta a ser normal: quebra de linha certa ao girar o celular
                mouse();
            }
        })
            .to(cortina, { opacity: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
            .to(foto, { scale: 1, duration: 2.8 }, 0)
            .fromTo(brilho, { xPercent: -120, opacity: 1 }, { xPercent: 260, duration: 1.9, ease: 'power2.inOut' }, 0.85)
            .to(partes ? partes.lines : titulo, partes
                ? { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.12 }
                : { y: 0, autoAlpha: 1, duration: 1 }, 0.45)
            .to(apoio, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 }, 1.05)
            .to(placa, { y: 0, autoAlpha: 1, duration: 0.9 }, 1.3)
            .to(placa, { '--fio': 0, duration: 1.2, ease: 'power2.inOut' }, 1.45)
            .to(retrato, { scale: 1, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.6)' }, 1.75)
            .fromTo(logos, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.4, ease: 'power2.inOut', stagger: 0.5, clearProps: 'backgroundPosition' }, 1.6)
            .to(whats, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.8)', clearProps: 'transform' }, 2.1);

        rolagem();
    }

    // Espera a fonte do título: com a métrica errada as linhas da máscara saem na quebra errada
    let foi = false;
    const vai = () => { if (!foi) { foi = true; entrada(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(vai);
    setTimeout(vai, 1200);
})();
