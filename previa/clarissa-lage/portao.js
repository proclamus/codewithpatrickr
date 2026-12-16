/* Roda no <head>, antes de pintar. Com movimento liberado, marca a página com .mov:
   o CSS esconde o que vai entrar com fade e o efeitos.js revela. Se o efeitos.js não
   carregar em 2,5 s, .mov-pronto mostra tudo. Com "reduzir movimento" nada é escondido. */
(function () {
    'use strict';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var raiz = document.documentElement;
    raiz.classList.add('mov');
    setTimeout(function () {
        if (!raiz.classList.contains('js-ok')) raiz.classList.add('mov-pronto');
    }, 2500);
})();
