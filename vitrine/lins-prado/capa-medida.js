/* capa-medida.js — mede a janela e define o ponto de partida do documento da capa (desktop).
   Roda antes do cena.js (que lê o data-de). A escala parte de ~45% da largura da tela, na metade direita,
   e cresce até o tamanho final centralizado, seja qual for a proporção da janela. */
(function () {
  var doc = document.querySelector('.capa .doc');
  if (!doc || window.matchMedia('(max-width: 767px)').matches) return;
  var w = window.innerWidth, h = window.innerHeight;
  var final = Math.min(0.84 * w, 1.22 * h);          // largura final da folha (mesma conta do CSS)
  var inicio = Math.min(0.45 * w, final * 0.92);     // largura inicial
  var x = 0.95 * w - inicio / 2 - w / 2;             // borda direita a 5% da margem
  doc.setAttribute('data-de', JSON.stringify({ x: Math.round(x), y: Math.round(0.02 * h), scale: +(inicio / final).toFixed(3), rotate: -5 }));
})();
