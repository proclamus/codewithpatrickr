/* Roda no <head>, antes de pintar: com movimento liberado, a capa começa atrás da cortina
   (estilo.css) até o capa.js assumir. Se o JS da capa não carregar, ela aparece sozinha em 3,5 s. */
(function () {
    'use strict';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var raiz = document.documentElement;
    raiz.classList.add('mov');
    setTimeout(function () { raiz.classList.add('mov-pronto'); }, 3500);
})();
