/* fundo-particulas.js — partículas em canvas 2D, sem biblioteca. Nível 2.
 *
 * Quatro modos, para o efeito nascer do conceito do cliente (ver references/assinatura.md):
 *   constelacao  pontos ligados por linhas, fogem do mouse   → rede, conexão, tecnologia, consultoria
 *   bolhas       bolhas subindo e oscilando                  → bebida, chopp, água, limpeza, spa
 *   faiscas      riscos rápidos com rastro, atraídos ao mouse → energia, elétrica, oficina, esporte
 *   poeira       pontos flutuando devagar, cintilando        → café, padaria, luz, calma, artesanal
 *
 * <section class="hero" style="position:relative">
 *   <canvas class="fundo-canvas" data-particulas data-modo="bolhas" data-cor="#F2B33D"
 *           data-densidade="1" aria-hidden="true"></canvas>
 *   ...
 * </section>
 * <script src="fundos/fundo-particulas.js" defer></script>
 *
 * CSS do canvas: .fundo-canvas { position:absolute; inset:0; width:100%; height:100%; z-index:0; pointer-events:none; }
 *
 * - Quantidade proporcional à área (com teto) e menor no celular.
 * - Pausa fora da tela e com a aba em segundo plano.
 * - prefers-reduced-motion: desenha um quadro parado.
 */
(function () {
  'use strict';

  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hexParaRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
  }
  function aleatorio(min, max) { return min + Math.random() * (max - min); }

  /* Cada modo: area (px² por partícula), teto, nova(p, w, h, inicio), passo(p, w, h, mouse, t), desenhar(ctx, ps, rgb, t) */
  var MODOS = {
    constelacao: {
      area: 12000, teto: 90,
      nova: function (p, w, h) {
        p.x = Math.random() * w; p.y = Math.random() * h;
        p.vx = aleatorio(-0.2, 0.2); p.vy = aleatorio(-0.2, 0.2); p.r = aleatorio(0.8, 2.4);
      },
      passo: function (p, w, h, m) {
        var dx = p.x - m.x, dy = p.y - m.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140 && d > 0) { p.x += (dx / d) * 1.5; p.y += (dy / d) * 1.5; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      },
      desenhar: function (ctx, ps, rgb) {
        var DIST = 130;
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i];
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + rgb + ',0.8)'; ctx.fill();
          for (var j = i + 1; j < ps.length; j++) {
            var q = ps[j], ex = p.x - q.x, ey = p.y - q.y, e = ex * ex + ey * ey;
            if (e < DIST * DIST) {
              ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.35 * (1 - Math.sqrt(e) / DIST)).toFixed(3) + ')';
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
        }
      }
    },

    bolhas: {
      area: 16000, teto: 60,
      nova: function (p, w, h, inicio) {
        p.r = aleatorio(2, 9);
        p.x = Math.random() * w;
        p.y = inicio ? Math.random() * h : h + p.r + Math.random() * 40;
        p.vy = -aleatorio(0.3, 1.1) * (0.6 + p.r / 12); // bolha maior sobe mais rápido
        p.fase = Math.random() * 6.28; p.amp = aleatorio(0.2, 0.8);
      },
      passo: function (p, w, h, m, t) {
        p.y += p.vy;
        p.x += Math.sin(t * 0.002 + p.fase) * p.amp;
        var dx = p.x - m.x, dy = p.y - m.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 90 && d > 0) { p.x += (dx / d) * 2; }
        if (p.y < -p.r * 2) MODOS.bolhas.nova(p, w, h, false);
      },
      desenhar: function (ctx, ps, rgb) {
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i];
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + rgb + ',0.10)'; ctx.fill();
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(' + rgb + ',0.55)'; ctx.stroke();
          // reflexo: o que faz parecer bolha e não círculo
          ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, Math.max(p.r * 0.22, 0.8), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
        }
      }
    },

    faiscas: {
      area: 14000, teto: 70,
      nova: function (p, w, h, inicio) {
        var ang = aleatorio(-0.9, -0.5) * Math.PI / 2; // para cima e para a direita
        var vel = aleatorio(2, 5);
        p.x = inicio ? Math.random() * w : aleatorio(-50, w * 0.7);
        p.y = inicio ? Math.random() * h : h + 10;
        p.vx = Math.cos(ang) * vel; p.vy = Math.sin(ang) * vel;
        p.vida = 0; p.duracao = aleatorio(60, 160);
      },
      passo: function (p, w, h, m) {
        var dx = m.x - p.x, dy = m.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 180 && d > 0) { p.vx += (dx / d) * 0.12; p.vy += (dy / d) * 0.12; } // o mouse "puxa" a energia
        p.x += p.vx; p.y += p.vy; p.vida++;
        if (p.vida > p.duracao || p.x > w + 50 || p.y < -50) MODOS.faiscas.nova(p, w, h, false);
      },
      desenhar: function (ctx, ps, rgb) {
        ctx.lineCap = 'round';
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i], alfa = Math.sin(Math.PI * Math.min(p.vida / p.duracao, 1));
          ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.9 * alfa).toFixed(3) + ')';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); ctx.stroke();
        }
      }
    },

    poeira: {
      area: 9000, teto: 120,
      nova: function (p, w, h) {
        p.x = Math.random() * w; p.y = Math.random() * h;
        p.vx = aleatorio(-0.15, 0.15); p.vy = aleatorio(-0.25, 0.05);
        p.r = aleatorio(0.6, 2.2); p.fase = Math.random() * 6.28;
      },
      passo: function (p, w, h, m) {
        var dx = p.x - m.x, dy = p.y - m.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120 && d > 0) { p.vx += (dx / d) * 0.03; p.vy += (dy / d) * 0.03; }
        p.vx *= 0.99; p.vy *= 0.99;
        p.x += p.vx; p.y += p.vy - 0.05;
        if (p.x < -5) p.x = w + 5; if (p.x > w + 5) p.x = -5;
        if (p.y < -5) p.y = h + 5; if (p.y > h + 5) p.y = -5;
      },
      desenhar: function (ctx, ps, rgb, t) {
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i], brilho = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0015 + p.fase));
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + rgb + ',' + brilho.toFixed(3) + ')'; ctx.fill();
        }
      }
    }
  };

  function iniciar(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var modo = MODOS[canvas.getAttribute('data-modo')] || MODOS.constelacao;
    var rgb = hexParaRgb(canvas.getAttribute('data-cor') || '#ffffff');
    var densidade = parseFloat(canvas.getAttribute('data-densidade')) || 1;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var largura = 0, altura = 0, ps = [], visivel = true, rodando = false;
    var mouse = { x: -9999, y: -9999 };

    function dimensionar() {
      var r = canvas.getBoundingClientRect();
      largura = r.width; altura = r.height;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var fator = largura < 700 ? 1.5 : 1; // celular: menos partículas
      var total = Math.min(Math.round((largura * altura) / (modo.area * fator) * densidade), modo.teto);
      ps = [];
      for (var i = 0; i < total; i++) { var p = {}; modo.nova(p, largura, altura, true); ps.push(p); }
    }

    function desenhar(t) {
      ctx.clearRect(0, 0, largura, altura);
      modo.desenhar(ctx, ps, rgb, t || 0);
    }

    function quadro(t) {
      if (!visivel || document.hidden) { rodando = false; return; }
      for (var i = 0; i < ps.length; i++) modo.passo(ps[i], largura, altura, mouse, t);
      desenhar(t);
      requestAnimationFrame(quadro);
    }
    function retomar() {
      if (reduzido || rodando || !visivel || document.hidden) return;
      rodando = true;
      requestAnimationFrame(quadro);
    }

    dimensionar();
    desenhar(0);
    if (reduzido) return;

    new ResizeObserver(function () { dimensionar(); desenhar(0); }).observe(canvas);
    new IntersectionObserver(function (itens) { visivel = itens[0].isIntersecting; retomar(); }).observe(canvas);
    document.addEventListener('visibilitychange', retomar);
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    retomar();
  }

  function comecar() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-particulas]'), iniciar);
  }
  // Depois do conteúdo principal pintar: não disputa com o LCP
  if (document.readyState === 'complete') comecar();
  else window.addEventListener('load', function () { (window.requestIdleCallback || setTimeout)(comecar); });
})();
