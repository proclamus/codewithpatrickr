/* Seções: movimento discreto, que acompanha a leitura.
   Títulos: sobem linha por linha de dentro de uma máscara, como o da capa, e o fio de latão se desenha embaixo.
   Áreas: o pontilhado de cada linha do índice se escreve até o número do capítulo.
   Como funciona: os cards chegam ao rolar; no celular a linha dourada liga um ao outro;
   no computador, com o mouse em cima, o card sobe e inclina, com um brilho que segue o cursor.
   Sobre: o logo do fundo anda mais devagar que o texto.
   Instagram: as postagens chegam uma depois da outra, como papéis postos na mesa.
   Contato: os dados entram um depois do outro.
   Fotos e mapa: a moldura abre e o fio de latão se desenha; a foto ainda anda devagar dentro dela.
   Com "reduzir movimento" ou sem JS fica tudo no lugar desde o início. */
(() => {
    'use strict';
    const raiz = document.documentElement;
    if (!raiz.classList.contains('mov')) return;
    const gsap = window.gsap;
    const ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    if (window.SplitText) gsap.registerPlugin(window.SplitText);

    const aoVer = (trigger, start = 'top 85%') => ({ trigger, start, once: true });

    function titulos() {
        document.querySelectorAll('.secao h2').forEach((h2) => {
            const partes = window.SplitText ? window.SplitText.create(h2, { type: 'lines', mask: 'lines' }) : null;
            gsap.set(h2, { '--risco': 0 });
            if (partes) gsap.set(partes.lines, { yPercent: 110 });
            gsap.timeline({ scrollTrigger: aoVer(h2, 'top 88%'), onComplete: () => { if (partes) partes.revert(); } })
                .to(partes ? partes.lines : h2, partes
                    ? { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.1 }
                    : { opacity: 1, duration: 0.6 }, 0)
                .to(h2, { '--risco': 1, duration: 0.9, ease: 'power2.inOut' }, 0.35);
        });
        document.querySelectorAll('.secao-lema, .secao-intro').forEach((p) => {
            gsap.from(p, { y: 18, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: aoVer(p, 'top 90%') });
        });
    }

    function indice() {
        document.querySelectorAll('.indice > li').forEach((item) => {
            const linha = item.querySelector('.indice-linha');
            const num = item.querySelector('.indice-num');
            const texto = item.querySelectorAll(':scope > p, .beneficios li');
            gsap.set(linha, { '--traco': 0 });
            gsap.timeline({ scrollTrigger: aoVer(item, 'top 82%'), defaults: { ease: 'power3.out' } })
                .from(item.querySelector('.indice-nome'), { x: -16, autoAlpha: 0, duration: 0.7 }, 0)
                .to(linha, { '--traco': 1, duration: 1.1, ease: 'power2.inOut' }, 0.15)
                .from(num, { autoAlpha: 0, duration: 0.6 }, 1) // sem x: o deslocamento do número é do hover (CSS)
                .from(texto, { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.05 }, 0.35);
        });
    }

    function passos() {
        const lista = document.querySelector('.passos');
        if (!lista) return;
        const itens = gsap.utils.toArray('.passos > li');
        const mm = gsap.matchMedia();
        // o card sobe pela variável --sobe (o transform do card é do CSS: perspectiva e inclinação)
        const chegaCard = (li) => ({
            '--sobe': '0px', autoAlpha: 1, duration: 0.9, ease: 'power3.out',
            onComplete: () => li.style.removeProperty('--sobe')
        });

        mm.add('(max-width: 719px)', () => {
            itens.forEach((li, i) => {
                if (i < itens.length - 1) {
                    gsap.fromTo(li, { '--traco': 0 }, {
                        '--traco': 1, ease: 'none',
                        scrollTrigger: { trigger: li, start: 'top 55%', end: 'bottom 45%', scrub: 0.6 }
                    });
                }
                gsap.timeline({ scrollTrigger: aoVer(li, 'top 85%') })
                    .fromTo(li, { '--sobe': '36px', autoAlpha: 0 }, chegaCard(li), 0)
                    .from(li.querySelector('.passo-num'), { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)' }, 0.3)
                    .from(li.querySelectorAll('h3, p'), { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.35);
            });
        });

        mm.add('(min-width: 720px)', () => {
            const tl = gsap.timeline({ scrollTrigger: aoVer(lista, 'top 80%'), defaults: { ease: 'power3.out' } });
            itens.forEach((li, i) => {
                const t = i * 0.22;
                tl.fromTo(li, { '--sobe': '60px', autoAlpha: 0 }, chegaCard(li), t)
                    .fromTo(li, { '--traco': 0 }, { '--traco': 1, duration: 0.9, ease: 'power2.inOut' }, t + 0.4)
                    .from(li.querySelector('.passo-num'), { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)' }, t + 0.5)
                    .from(li.querySelectorAll('h3, p'), { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, t + 0.55);
            });
        });

        // computador: o card inclina na direção do mouse e o brilho de latão segue o cursor
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        itens.forEach((li) => {
            li.addEventListener('pointermove', (e) => {
                const r = li.getBoundingClientRect();
                const nx = (e.clientX - r.left) / r.width;
                const ny = (e.clientY - r.top) / r.height;
                li.style.setProperty('--ry', ((nx - 0.5) * 9).toFixed(2) + 'deg');
                li.style.setProperty('--rx', ((0.5 - ny) * 9).toFixed(2) + 'deg');
                li.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
                li.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
            });
            li.addEventListener('pointerleave', () => {
                li.style.removeProperty('--rx');
                li.style.removeProperty('--ry');
            });
        });
    }

    // Fotos de ambiente: a moldura abre de baixo para cima com a foto recuando, o fio de latão se desenha,
    // e depois a foto anda dentro da moldura conforme a rolagem
    function janelas() {
        document.querySelectorAll('.janela, .mapa-moldura').forEach((jan) => {
            const img = jan.querySelector('img');
            gsap.set(jan, { '--fio': 100 });
            const tl = gsap.timeline({ scrollTrigger: aoVer(jan, 'top 88%') })
                .fromTo(jan, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
                .to(jan, { '--fio': 0, duration: 1.1, ease: 'power2.inOut' }, 0.7);
            if (!img) return; // o mapa só abre e desenha o fio
            tl.from(img, { scale: 1.25, duration: 1.8, ease: 'power3.out' }, 0);
            // a das Áreas fica parada (sticky) no computador: a rolagem é medida pela seção inteira
            const trilho = jan.classList.contains('janela-areas') ? jan.closest('section') : jan;
            gsap.fromTo(img, { yPercent: -5 }, {
                yPercent: 5, ease: 'none',
                scrollTrigger: { trigger: trilho, start: 'top bottom', end: 'bottom top', scrub: true }
            });
        });
    }

    function sobre() {
        const secao = document.getElementById('sobre');
        const marca = secao && secao.querySelector('.sobre-marca');
        if (!marca) return;
        gsap.fromTo(marca, { yPercent: 18 }, {
            yPercent: -18, ease: 'none',
            scrollTrigger: { trigger: secao, start: 'top bottom', end: 'bottom top', scrub: true }
        });
        gsap.from(marca, { autoAlpha: 0, duration: 1.6, ease: 'power2.out', scrollTrigger: aoVer(secao, 'top 70%') });
        gsap.from(secao.querySelectorAll('.sobre-texto > :not(.janela)'), {
            y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out',
            scrollTrigger: aoVer(secao.querySelector('.sobre-texto'), 'top 85%')
        });
    }

    // A frase dela no Sobre: o fio lateral acende, as aspas aparecem e a frase sobe linha por linha
    function frase() {
        const fig = document.querySelector('.destaque');
        if (!fig) return;
        const texto = fig.querySelector('p');
        const partes = window.SplitText ? window.SplitText.create(texto, { type: 'lines', mask: 'lines' }) : null;
        gsap.set(fig, { '--aspas': 0 });
        gsap.timeline({ scrollTrigger: aoVer(fig, 'top 85%'), defaults: { ease: 'power3.out' }, onComplete: () => { if (partes) partes.revert(); } })
            .fromTo(fig, { borderLeftColor: 'rgba(201, 161, 91, 0)' }, { borderLeftColor: 'rgba(201, 161, 91, 1)', duration: 0.8 }, 0)
            .from(partes ? partes.lines : texto, partes
                ? { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.1 }
                : { y: 20, autoAlpha: 0, duration: 0.8 }, 0.15)
            .to(fig, { '--aspas': 1, duration: 1.2, ease: 'power2.out' }, 0.2)
            .from(fig.querySelector('figcaption'), { y: 10, autoAlpha: 0, duration: 0.6 }, 0.7);
    }

    function instagram() {
        const posts = document.querySelectorAll('.posts > li');
        if (!posts.length) return;
        // anima o li; a inclinação e o hover ficam no .post, em CSS
        gsap.from(posts, {
            y: 60, autoAlpha: 0, duration: 1, stagger: 0.18, ease: 'power3.out',
            scrollTrigger: aoVer(posts[0].parentElement, 'top 85%')
        });
        const perfil = document.querySelector('.insta-perfil');
        if (perfil) gsap.from(perfil, { y: 16, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: aoVer(perfil, 'top 92%') });
    }

    function contato() {
        const dados = document.querySelectorAll('.contato-dados > div');
        if (!dados.length) return;
        gsap.from(dados, {
            y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', // vertical: deslocar para a direita criaria rolagem lateral no celular
            scrollTrigger: aoVer(dados[0].parentElement, 'top 85%')
        });
        const botao = document.querySelector('#contato .btn-ouro');
        if (botao) gsap.from(botao, { y: 16, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: aoVer(botao, 'top 92%') });
    }

    // Espera a fonte dos títulos: com a métrica errada as linhas da máscara quebram no lugar errado
    let foi = false;
    const vai = () => {
        if (foi) return;
        foi = true;
        titulos(); indice(); passos(); janelas(); sobre(); frase(); instagram(); contato();
        ST.refresh();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(vai);
    setTimeout(vai, 1200);
})();
