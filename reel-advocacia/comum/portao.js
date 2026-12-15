/* Roda no <head>, sem defer, antes de pintar.
   .mov    o CSS esconde o que vai entrar animado. Não entra com "reduzir movimento",
           e sai sozinha em 2,5 s se o efeitos.js não rodar: o conteúdo nunca some.
   .limpo  com ?limpo no endereço, esconde os marcadores "Ponto 1 de 3" (para gravar). */
(function () {
  'use strict';
  var raiz = document.documentElement;
  if (/[?&]limpo\b/.test(location.search)) raiz.classList.add('limpo');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  raiz.classList.add('mov');
  setTimeout(function () {
    if (!window.__movPronto) raiz.classList.remove('mov');
  }, 2500);
})();
