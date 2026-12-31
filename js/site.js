// Portfólio Samuel Neres Filmmaker — animações e interações (sem bibliotecas externas)
(function () {
  var raiz = document.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  raiz.classList.add('js');

  // ---------- Entrada da abertura ----------
  requestAnimationFrame(function () { requestAnimationFrame(function () { raiz.classList.add('pronto'); }); });

  // ---------- Topo ganha fundo ao rolar ----------
  var topo = document.querySelector('.topo');
  function topoRolou() { if (topo) topo.classList.toggle('rolou', window.scrollY > 40); }
  window.addEventListener('scroll', topoRolou, { passive: true });
  topoRolou();

  // ---------- Revelar blocos ao rolar (com atraso em cascata) ----------
  var revelar = document.querySelectorAll('.revela');
  if (!calmo) {
    var grupos = new Map();
    revelar.forEach(function (el) {
      var pai = el.parentElement;
      var n = grupos.get(pai) || 0;
      el.style.setProperty('--d', Math.min(n * 90, 450) + 'ms');
      grupos.set(pai, n + 1);
    });
    var pendentes = Array.prototype.slice.call(revelar);
    var conferir = function () {
      var limite = window.innerHeight * 0.92;
      pendentes = pendentes.filter(function (el) {
        if (el.classList.contains('visivel')) return false;
        var r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return true;     // está numa aba escondida
        if (r.top < limite && r.bottom > 0) { el.classList.add('visivel'); return false; }
        return true;
      });
    };
    var agendado = false;
    window.addEventListener('scroll', function () {
      if (agendado) return; agendado = true;
      requestAnimationFrame(function () { agendado = false; conferir(); });
    }, { passive: true });
    window.addEventListener('resize', conferir);
    setTimeout(conferir, 100);
  } else {
    revelar.forEach(function (el) { el.classList.add('visivel'); });
  }

  // ---------- Contador dos anos de mercado (0 -> 16) ----------
  document.querySelectorAll('[data-contar]').forEach(function (el) {
    var fim = parseInt(el.dataset.contar, 10), feito = false;
    if (calmo) return;
    el.textContent = '0';
    var conferir = function () {
      if (feito) return;
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.9 || r.bottom < 0) return;
      feito = true;
      var t0 = performance.now(), dur = 1600;
      (function passo(t) {
        var k = Math.min((t - t0) / dur, 1);
        var suave = 1 - Math.pow(1 - k, 4);          // desacelera no final
        el.textContent = String(Math.round(fim * suave));
        if (k < 1) requestAnimationFrame(passo);
      })(t0);
    };
    window.addEventListener('scroll', conferir, { passive: true });
    setTimeout(conferir, 150);
  });

  // ---------- Paralaxe da abertura (rolagem + mouse) ----------
  var hero = document.querySelector('.hero');
  if (hero && !calmo) {
    var bloco = hero.querySelector('.bloco-vermelho');
    var titulo = hero.querySelector('.titulo');
    var cima = hero.querySelector('.contorno.cima');
    var baixo = hero.querySelector('.contorno.baixo');
    var mx = 0, my = 0, alvoX = 0, alvoY = 0;
    hero.addEventListener('mousemove', function (ev) {
      var r = hero.getBoundingClientRect();
      alvoX = (ev.clientX - r.left) / r.width - 0.5;
      alvoY = (ev.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('mouseleave', function () { alvoX = 0; alvoY = 0; });
    (function quadro() {
      mx += (alvoX - mx) * 0.06; my += (alvoY - my) * 0.06;   // suavização (inércia)
      var y = Math.min(window.scrollY, window.innerHeight);
      if (bloco) bloco.style.translate = 'calc(-50% + ' + (mx * -30) + 'px) calc(-50% + ' + (y * 0.28 + my * -20) + 'px)';
      if (titulo) titulo.style.translate = (mx * 18) + 'px ' + (y * -0.12 + my * 10) + 'px';
      if (cima) cima.style.translate = (mx * 40) + 'px ' + (y * -0.3) + 'px';
      if (baixo) baixo.style.translate = (mx * -40) + 'px ' + (y * 0.05) + 'px';
      requestAnimationFrame(quadro);
    })();
  }

  // ---------- Roda de cartões ----------
  var secao = document.querySelector('.roda-secao');
  if (secao) {
    var cartoes = Array.prototype.slice.call(secao.querySelectorAll('.cartao'));
    var passo = 360 / cartoes.length;
    var giro = -passo * 1.5, vel = 0, arrastando = false, moveu = 0, ultimoX = 0, raio = 620;
    var autoVel = calmo ? 0 : 0.035;  // graus por quadro
    function medir() { raio = parseFloat(getComputedStyle(secao).getPropertyValue('--R')) || 620; }
    medir();
    window.addEventListener('resize', medir);

    var ultimoScroll = window.scrollY;
    window.addEventListener('scroll', function () {
      var d = window.scrollY - ultimoScroll; ultimoScroll = window.scrollY;
      if (!calmo) vel += d * 0.012;     // rolar a página também gira a roda
    }, { passive: true });

    secao.addEventListener('pointerdown', function (ev) {
      arrastando = true; moveu = 0; ultimoX = ev.clientX; vel = 0;
      secao.classList.add('arrastando');
    });
    window.addEventListener('pointermove', function (ev) {
      if (!arrastando) return;
      var dx = ev.clientX - ultimoX; ultimoX = ev.clientX; moveu += Math.abs(dx);
      var g = dx * (180 / Math.PI) / raio;   // converte pixels em graus no arco
      giro += g; vel = g;
    });
    window.addEventListener('pointerup', function () { arrastando = false; secao.classList.remove('arrastando'); });
    // se arrastou, não abre o cartão
    cartoes.forEach(function (c) {
      c.addEventListener('click', function (ev) { if (moveu > 6) ev.preventDefault(); });
    });

    (function quadro() {
      if (!arrastando) { giro += autoVel + vel; vel *= 0.94; }
      cartoes.forEach(function (c, i) {
        var a = ((giro + i * passo) % 360 + 540) % 360 - 180;   // ângulo entre -180 e 180
        var visivel = Math.abs(a) < 75;
        c.style.visibility = visivel ? 'visible' : 'hidden';
        if (visivel) c.style.transform = 'rotate(' + a + 'deg) translateY(' + (-raio) + 'px)';
        c.style.zIndex = String(200 - Math.round(Math.abs(a)));
      });
      requestAnimationFrame(quadro);
    })();
  }

  // ---------- Abas Vídeos / Fotos ----------
  var abas = document.querySelectorAll('.aba');
  if (abas.length) {
    document.body.classList.add('com-abas');
    var mostrar = function () {
      var alvo = location.hash === '#fotos' ? 'fotos' : 'videos';
      abas.forEach(function (a) { var on = a.dataset.aba === alvo; a.classList.toggle('ativa', on); a.setAttribute('aria-selected', on); });
      document.querySelectorAll('.painel').forEach(function (p) {
        p.hidden = p.id !== 'painel-' + alvo;
        if (!p.hidden) p.querySelectorAll('.revela').forEach(function (el) { el.classList.add('visivel'); });
      });
    };
    abas.forEach(function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); mostrar(); });
    });
    window.addEventListener('hashchange', function () {
      mostrar();
      if (location.hash === '#fotos' || location.hash === '#videos') document.getElementById('trabalhos').scrollIntoView();
    });
    mostrar();
    if (location.hash === '#fotos' || location.hash === '#videos') {
      setTimeout(function () { document.getElementById('trabalhos').scrollIntoView(); }, 50);
    }
  }

  // ---------- Vídeos: capa com play, o player só carrega no clique ----------
  document.querySelectorAll('.video[data-embed]').forEach(function (caixa) {
    caixa.querySelector('.play').addEventListener('click', function () {
      var src = caixa.dataset.embed;
      src += (src.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1';
      var f = document.createElement('iframe');
      f.src = src; f.title = caixa.dataset.titulo;
      f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      caixa.innerHTML = ''; caixa.appendChild(f);
    });
  });
})();
