// motion-gate.js — carregar no <head>, SEM defer/async (é minúsculo):
//   <script src="motion-gate.js"></script>
//
// Marca <html class="motion"> para o motion.css esconder os elementos que vão
// entrar animados. Sem JS, com prefers-reduced-motion ou se o motion.js não
// rodar a tempo, a classe não existe → o conteúdo aparece normalmente (SEO ok).
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raiz = document.documentElement;
  raiz.classList.add('motion');
  setTimeout(function () {
    if (!window.__motionPronto) raiz.classList.remove('motion');
  }, 2500);
})();
