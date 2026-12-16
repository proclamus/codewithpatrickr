/* Movimento leve: a capa entra com fade, o resto aparece ao rolar, a foto de ambiente
   tem um parallax curto e o topo ganha fundo ao rolar. Sem biblioteca.
   Também mostra um aviso nos botões de WhatsApp enquanto o número não foi confirmado. */
(function () {
    'use strict';
    var raiz = document.documentElement;
    var mov = raiz.classList.contains('mov');
    raiz.classList.add('js-ok');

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
