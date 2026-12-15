/* Protótipo SEM ERROS: animação leve, sem biblioteca.
   Cada bloco aparece com fade e 14 px de deslocamento quando entra na tela (o CSS faz a transição). */
(function () {
  'use strict';
  var raiz = document.documentElement;
  window.__movPronto = true;
  if (!raiz.classList.contains('mov')) return;
  if (!('IntersectionObserver' in window)) { raiz.classList.remove('mov'); return; }

  var alvos = document.querySelectorAll('[data-titulo], [data-revelar], [data-foto], .capa-midia');
  var io = new IntersectionObserver(function (itens) {
    itens.forEach(function (item) {
      if (!item.isIntersecting) return;
      item.target.classList.add('visivel');
      io.unobserve(item.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  Array.prototype.forEach.call(alvos, function (el) { io.observe(el); });
})();
