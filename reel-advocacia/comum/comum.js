/* Comum às duas versões: os botões de contato não mandam nada (é protótipo),
   só mostram um aviso curto. */
(function () {
  'use strict';
  var aviso = null;
  var timer = null;

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-aviso-contato]');
    if (!btn) return;
    if (!aviso) {
      aviso = document.createElement('p');
      aviso.className = 'toast';
      aviso.setAttribute('role', 'status');
      document.body.appendChild(aviso);
    }
    aviso.textContent = btn.getAttribute('data-aviso-contato') || 'Protótipo: este botão não envia mensagem.';
    aviso.classList.add('visivel');
    clearTimeout(timer);
    timer = setTimeout(function () { aviso.classList.remove('visivel'); }, 2600);
  });
})();
