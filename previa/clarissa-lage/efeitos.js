/* Movimento leve: a capa entra com fade, o resto aparece ao rolar, a foto de ambiente
   tem um parallax curto e o topo ganha fundo ao rolar. Sem biblioteca.
   Também mostra um aviso nos botões de WhatsApp enquanto o número não foi confirmado. */
(function () {
    'use strict';
    var raiz = document.documentElement;
    var mov = raiz.classList.contains('mov');
    raiz.classList.add('js-ok');

    // Áreas de atuação: as 4 áreas ficam empilhadas ao lado da foto da capa e, ao rolar,
    // a pilha desce junta e cada cartão pousa no seu card da seção de áreas (só desktop)
    var grade = document.querySelector('[data-cards-areas]');
    var camada = document.querySelector('[data-cartas]');
    var fotoCapa = document.querySelector('.capa-foto');
    var colunaTexto = document.querySelector('.capa-corpo');
    var largo = window.matchMedia('(min-width: 1100px)');
    var giro = [-3, 2.5, -2, 3];
    var cartas = [];
    var voo = null;

    function suave(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function lim(t) { return Math.min(1, Math.max(0, t)); }
    function caixa(el, base) {
        var r = el.getBoundingClientRect();
        return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    }

    if (mov && grade && camada && fotoCapa) {
        Array.prototype.forEach.call(grade.children, function (card, n) {
            var carta = document.createElement('div');
            carta.className = 'carta';
            carta.style.setProperty('--n', n);
            carta.style.zIndex = 10 - n;
            var dentro = document.createElement('div');
            dentro.className = 'carta-in card';
            dentro.innerHTML = card.innerHTML; // cópia fiel: na pilha só o topo aparece, a lista surge quando ela cresce
            carta.appendChild(dentro);
            camada.appendChild(carta);
            cartas.push(carta);
        });
    }

    // Celular e tablet: sem a pilha da capa; cada card de área é "distribuído" na mesa
    // quando entra na tela (roda uma vez, sem depender da rolagem contínua)
    var observaCartas = null;
    function distribuirNoCelular() {
        raiz.classList.add('cartas-celular');
        if (observaCartas || !('IntersectionObserver' in window)) return;
        observaCartas = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('dada');
                observaCartas.unobserve(e.target);
            });
        }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
        Array.prototype.forEach.call(grade.children, function (card) {
            // na grade de 2 colunas, o da direita sai um tiquinho depois
            card.style.setProperty('--col', card.offsetLeft > grade.offsetWidth / 3 ? 1 : 0);
            observaCartas.observe(card);
        });
    }

    function medirVoo() {
        voo = null;
        raiz.classList.remove('voo-ativo');
        if (!cartas.length) return;
        if (!largo.matches) { camada.hidden = true; distribuirNoCelular(); return; }
        raiz.classList.remove('cartas-celular');
        camada.hidden = false;
        raiz.classList.add('voo-ativo');
        grade.classList.add('visivel'); // a grade não faz a revelação própria: quem chega são os cartões

        var base = camada.parentNode.getBoundingClientRect();
        var foto = caixa(fotoCapa, base);
        var texto = caixa(colunaTexto, base);
        var g = caixa(grade, base);
        var finais = Array.prototype.map.call(grade.children, function (card) { return caixa(card, base); });
        var w = finais[0].w;

        // na pilha cada cartão mostra só o topo (ícone + nome); o de baixo aparece pela faixa do nome
        var alturas = [], deslocs = [];
        cartas.forEach(function (c, n) {
            c.style.width = w + 'px';
            var titulo = c.querySelector('h3');
            var pe = parseFloat(getComputedStyle(titulo).marginBottom); // corta logo antes da lista
            alturas[n] = Math.ceil(titulo.offsetTop + titulo.offsetHeight + pe);
            var faixa = alturas[n] - titulo.offsetTop + 6; // do nome até o pé do cartão
            deslocs[n] = n === 0 ? 0 : deslocs[n - 1] + alturas[n - 1] + faixa - alturas[n];
        });
        var ultimo = cartas.length - 1;
        var alturaPilha = deslocs[ultimo] + alturas[ultimo];
        // à direita da foto, na parte de baixo (longe do rosto), sem passar da borda da tela
        var direita = document.documentElement.clientWidth - base.left;
        var px = Math.min(foto.x + foto.w - w * 0.5, direita - w * 0.9 - 8);
        var py = foto.y + foto.h * 1.07 - alturaPilha;
        // inteira na primeira tela e acima do botão flutuante do WhatsApp
        py = Math.min(py, window.innerHeight - 96 - alturaPilha - (base.top + window.scrollY));
        var mx = g.x + g.w - w;                      // a pilha desce pela direita, longe do título da seção
        var my = g.y + (g.h - alturaPilha) / 2;

        var topoH = topo ? topo.offsetHeight : 0;
        var fimRolagem = (g.y + base.top + window.scrollY) - Math.max(topoH + 32, (window.innerHeight - g.h) / 2);

        voo = {
            fim: Math.max(200, fimRolagem),
            itens: cartas.map(function (c, n) {
                c.style.height = alturas[n] + 'px';
                return {
                    el: c, h0: alturas[n], h1: finais[n].h,
                    ax: px, ay: py + deslocs[n],
                    bx: mx, by: my + deslocs[n],
                    cx: finais[n].x, cy: finais[n].y,
                    r: giro[n % giro.length], n: n
                };
            })
        };
        animarVoo();
    }

    function animarVoo() {
        if (!voo) return;
        var rolou = Math.min(window.scrollY, voo.fim);
        var p = lim(rolou / voo.fim);
        var desce = suave(lim(p / 0.55));
        var naPilha = window.innerWidth < 1340 ? 0.76 : 0.86; // na capa a pilha fica menor (mais ainda em telas médias)
        voo.itens.forEach(function (it) {
            // conta em posição na tela: a pilha acompanha a rolagem em vez de sumir por baixo
            var abre = suave(lim((p - 0.45 - it.n * 0.05) / 0.4));
            var x = it.ax + (it.bx - it.ax) * desce;
            var y = it.ay + (it.by - voo.fim - it.ay) * desce;
            y += rolou;                              // a descida conta na tela; o encaixe, na grade de verdade
            x += (it.cx - x) * abre;
            y += (it.cy - y) * abre;
            var cresce = lim((abre - 0.35) / 0.65);
            it.el.style.height = (it.h0 + (it.h1 - it.h0) * cresce).toFixed(1) + 'px';
            it.el.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) rotate(' + (it.r * (1 - abre)).toFixed(2) + 'deg) scale(' + (naPilha + (1 - naPilha) * abre).toFixed(3) + ')';
            it.el.style.setProperty('--sombra-o', (1 - abre).toFixed(2));
        });
        var pousou = p >= 0.999;
        grade.classList.toggle('pousou', pousou);
        camada.style.visibility = pousou ? 'hidden' : '';
    }

    if (cartas.length) {
        medirVoo();
        window.addEventListener('load', medirVoo);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(medirVoo);
        var esperaVoo = null;
        window.addEventListener('resize', function () { clearTimeout(esperaVoo); esperaVoo = setTimeout(medirVoo, 150); });
    }

    // Capa: entra assim que a página pinta
    if (mov) {
        document.querySelectorAll('[data-entrar]').forEach(function (el, i) {
            el.style.setProperty('--i', i);
        });
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { raiz.classList.add('entrou'); });
        });
    }

    // Revelação ao rolar (grupos revelam os filhos em sequência)
    var alvos = document.querySelectorAll('[data-revelar]');
    alvos.forEach(function (el) {
        if (el.getAttribute('data-revelar') === 'grupo') {
            Array.prototype.forEach.call(el.children, function (filho, i) {
                filho.style.setProperty('--i', i);
            });
        }
    });
    if (mov && 'IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('visivel');
                obs.unobserve(e.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
        alvos.forEach(function (el) { obs.observe(el); });
    } else {
        alvos.forEach(function (el) { el.classList.add('visivel'); });
    }

    // Topo ganha fundo depois de rolar um pouco
    var topo = document.querySelector('[data-topo]');
    var ambiente = mov ? document.querySelector('[data-paralaxe]') : null;
    var pedido = false;
    function aoRolar() {
        pedido = false;
        if (topo) topo.classList.toggle('rolou', window.scrollY > 12);
        if (voo) animarVoo();
        if (ambiente) {
            var caixa = ambiente.parentNode.parentNode.getBoundingClientRect();
            if (caixa.bottom > 0 && caixa.top < window.innerHeight) {
                var meio = (caixa.top + caixa.height / 2 - window.innerHeight / 2) / window.innerHeight;
                ambiente.style.translate = '0 ' + (meio * -40).toFixed(1) + 'px';
            }
        }
    }
    window.addEventListener('scroll', function () {
        if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); }
    }, { passive: true });
    aoRolar();

    // Postagens: inclinam um pouco na direção do cursor (só com mouse)
    if (mov && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('.post').forEach(function (post) {
            post.addEventListener('pointermove', function (e) {
                var r = post.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                post.classList.add('inclinando');
                post.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
                post.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
                post.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
                post.style.setProperty('--my', (y * 100).toFixed(1) + '%');
            });
            post.addEventListener('pointerleave', function () {
                post.classList.remove('inclinando');
                post.style.setProperty('--rx', '0deg');
                post.style.setProperty('--ry', '0deg');
            });
        });
    }

    // WhatsApp ainda sem número: avisa em vez de abrir um link quebrado
    var aviso = document.querySelector('[data-aviso]');
    var tempo = null;
    document.addEventListener('click', function (e) {
        var link = e.target.closest ? e.target.closest('[data-whats]') : null;
        if (!link || link.href.indexOf('WHATSAPP') === -1) return;
        e.preventDefault();
        if (!aviso) return;
        aviso.textContent = 'Prévia: o número do WhatsApp entra quando for confirmado.';
        aviso.hidden = false;
        requestAnimationFrame(function () { aviso.classList.add('aberto'); });
        clearTimeout(tempo);
        tempo = setTimeout(function () {
            aviso.classList.remove('aberto');
            setTimeout(function () { aviso.hidden = true; }, 300);
        }, 3200);
    });
})();
