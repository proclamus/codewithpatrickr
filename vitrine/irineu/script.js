/* script.js — comportamentos-base (o movimento fica no motion.js) */
(function () {
  'use strict';

  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ====== Header muda ao rolar ====== */
  var topo = document.querySelector('[data-header]');
  function aoRolar() { if (topo) topo.classList.toggle('rolou', window.scrollY > 24); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ====== Retrato: mostra o espaço reservado enquanto a foto não existe ====== */
  Array.prototype.forEach.call(document.querySelectorAll('[data-retrato]'), function (caixa) {
    var img = caixa.querySelector('img');
    if (!img) return;
    function semFoto() { caixa.classList.add('sem-foto'); }
    if (img.complete && img.naturalWidth === 0) semFoto();
    img.addEventListener('error', semFoto);
  });

  /* ====== WhatsApp flutuante: aparece depois do topo ====== */
  var zap = document.querySelector('[data-zap]');
  function zapRolar() { if (zap) zap.classList.toggle('visivel', window.scrollY > window.innerHeight * 0.6); }
  window.addEventListener('scroll', zapRolar, { passive: true });
  zapRolar();

})();
