// Carregado no <head>, sem defer (é minúsculo). Duas marcas na tag <html>:
//   .js      com JS, a capa vira slider (um jogo por vez); sem JS, os 5 slides ficam num carrossel de arrastar.
//   .motion  esconde só o que vai entrar animado (motion-gate da skill site-animado). Não entra com
//            "reduzir movimento", e sai sozinha em 2,5 s se o motion.js não rodar: o conteúdo nunca some.
(function () {
  var raiz = document.documentElement;
  raiz.classList.add('js');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  raiz.classList.add('motion');
  setTimeout(function () {
    if (!window.__motionPronto) raiz.classList.remove('motion');
  }, 2500);
})();
