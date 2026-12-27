/* Copia o Pix. Sem JS, o código continua na caixa pra copiar na mão. */
(function () {
    var b = document.getElementById('copiar'), c = document.getElementById('codigo'), a = document.getElementById('aviso'), t;
    b.hidden = false;
    function avisa(ok) {
        a.textContent = ok ? 'Código copiado! Agora é só colar no app do banco.' : 'Não deu pra copiar sozinho. Segure o código abaixo e escolha Copiar.';
        b.textContent = ok ? 'Copiado!' : 'Copiar código Pix';
        clearTimeout(t); t = setTimeout(function () { b.textContent = 'Copiar código Pix'; }, 2500);
    }
    function antigo() { c.focus(); c.select(); c.setSelectionRange(0, c.value.length); try { return document.execCommand('copy'); } catch (e) { return false; } }
    b.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(c.value).then(function () { avisa(true); }, function () { avisa(antigo()); });
        else avisa(antigo());
    });
    c.addEventListener('focus', function () { c.select(); });
})();
