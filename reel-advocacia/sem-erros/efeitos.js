/* Protótipo SEM ERROS: animação leve, sem biblioteca.
   Cada bloco aparece com fade e 14 px de deslocamento quando entra na tela (o CSS faz a transição). */
(function () {
  'use strict';
  var raiz = document.documentElement;
  window.__movPronto = true;
  if (!raiz.classList.contains('mov')) return;
  if (!('IntersectionObserver' in window)) { raiz.classList.remove('mov'); return; }

  var alvos = document.querySelectorAll('[data-titulo], [data-revelar], [data-foto], [data-retrato], .capa-midia');
  var io = new IntersectionObserver(function (itens) {
    itens.forEach(function (item) {
      if (!item.isIntersecting) return;
      item.target.classList.add('visivel');
      io.unobserve(item.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  Array.prototype.forEach.call(alvos, function (el) { io.observe(el); });

  // Parallax leve na capa: a foto de fundo desce um pouco e o retrato sobe um pouco ao rolar.
  // Usa a propriedade translate (não transform), para não brigar com a transição de entrada.
  var capa = document.querySelector('.capa');
  var fundo = document.querySelector('.capa-midia');
  var retrato = document.querySelector('[data-retrato]');
  var pedido = false;
  function mover() {
    pedido = false;
    var y = Math.min(window.scrollY, capa.offsetHeight);
    fundo.style.translate = '0 ' + (y * 0.18).toFixed(1) + 'px';
    if (retrato) retrato.style.translate = '0 ' + (y * -0.08).toFixed(1) + 'px';
  }
  window.addEventListener('scroll', function () {
    if (!pedido) { pedido = true; requestAnimationFrame(mover); }
  }, { passive: true });
})();
