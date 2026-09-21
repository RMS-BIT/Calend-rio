/* =========================================================
   Café da Esquina — comportamento e animações
   Sem dependências externas.
   ========================================================= */
(function () {
  "use strict";

  var raiz = document.documentElement;
  raiz.classList.add("js");

  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------
     1. Revelação dos elementos ao entrar na tela
     --------------------------------------------------- */
  var alvos = document.querySelectorAll("[data-revelar]");

  alvos.forEach(function (el) {
    var atraso = el.getAttribute("data-atraso");
    if (atraso) el.style.setProperty("--atraso", atraso + "ms");
  });

  if (semMovimento || !("IntersectionObserver" in window)) {
    alvos.forEach(function (el) { el.classList.add("visivel"); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });

    alvos.forEach(function (el) { observador.observe(el); });
  }

  /* ---------------------------------------------------
     2. Contadores dos números do hero
     --------------------------------------------------- */
  function animarContador(el) {
    var destino = parseInt(el.getAttribute("data-ate"), 10) || 0;

    if (semMovimento) { el.textContent = String(destino); return; }

    var duracao = 1500;
    var inicio = null;

    function passo(agora) {
      if (inicio === null) inicio = agora;
      var progresso = Math.min((agora - inicio) / duracao, 1);
      var suave = 1 - Math.pow(1 - progresso, 3);
      el.textContent = String(Math.round(destino * suave));
      if (progresso < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  var contadores = document.querySelectorAll(".contador");
  if ("IntersectionObserver" in window) {
    var obsContador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        animarContador(entrada.target);
        obsContador.unobserve(entrada.target);
      });
    }, { threshold: 0.6 });
    contadores.forEach(function (el) { obsContador.observe(el); });
  } else {
    contadores.forEach(animarContador);
  }

  /* ---------------------------------------------------
     3. Grãos de café caindo no fundo do hero
     --------------------------------------------------- */
  var campoGraos = document.getElementById("graos");
  if (campoGraos && !semMovimento) {
    var quantidade = window.innerWidth < 760 ? 9 : 16;
    var fragmento = document.createDocumentFragment();

    for (var i = 0; i < quantidade; i++) {
      var grao = document.createElement("span");
      var tamanho = 8 + Math.random() * 12;
      grao.className = "grao";
      grao.style.setProperty("--t", tamanho.toFixed(1) + "px");
      grao.style.setProperty("--dur", (16 + Math.random() * 18).toFixed(1) + "s");
      grao.style.setProperty("--espera", (-Math.random() * 26).toFixed(1) + "s");
      grao.style.setProperty("--deriva", (Math.random() * 120 - 60).toFixed(0) + "px");
      grao.style.left = (Math.random() * 100).toFixed(2) + "%";
      fragmento.appendChild(grao);
    }
    campoGraos.appendChild(fragmento);
  }

  /* ---------------------------------------------------
     4. Barra de navegação: estado ao rolar + menu mobile
     --------------------------------------------------- */
  var nav = document.getElementById("nav");
  var botaoMenu = document.getElementById("botaoMenu");
  var menuNav = document.getElementById("menuNav");

  function aoRolar() {
    if (nav) nav.classList.toggle("rolou", window.scrollY > 28);
    moverParallax();
  }

  if (botaoMenu && menuNav) {
    botaoMenu.addEventListener("click", function () {
      var aberto = menuNav.classList.toggle("aberto");
      botaoMenu.setAttribute("aria-expanded", String(aberto));
      botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });

    menuNav.addEventListener("click", function (evento) {
      if (evento.target.tagName !== "A") return;
      menuNav.classList.remove("aberto");
      botaoMenu.setAttribute("aria-expanded", "false");
      botaoMenu.setAttribute("aria-label", "Abrir menu");
    });
  }

  /* ---------------------------------------------------
     5. Parallax leve em elementos marcados
     --------------------------------------------------- */
  var camadas = Array.prototype.slice.call(document.querySelectorAll(".parallax"));
  var aguardandoQuadro = false;

  function moverParallax() {
    if (semMovimento || camadas.length === 0 || aguardandoQuadro) return;
    aguardandoQuadro = true;

    requestAnimationFrame(function () {
      var meio = window.innerHeight / 2;
      camadas.forEach(function (camada) {
        var caixa = camada.getBoundingClientRect();
        if (caixa.bottom < -200 || caixa.top > window.innerHeight + 200) return;
        var distancia = (caixa.top + caixa.height / 2) - meio;
        var velocidade = parseFloat(camada.getAttribute("data-velocidade")) || 0.05;
        camada.style.transform = "translate3d(0," + (distancia * velocidade).toFixed(1) + "px,0)";
      });
      aguardandoQuadro = false;
    });
  }

  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", moverParallax, { passive: true });
  aoRolar();

  /* ---------------------------------------------------
     6. Inclinação da xícara seguindo o ponteiro
     --------------------------------------------------- */
  // A inclinação vai no contêiner: o palco continua livre para flutuar.
  var arte = document.querySelector(".hero__arte");
  var heroSecao = document.querySelector(".hero");

  if (arte && heroSecao && !semMovimento && window.matchMedia("(hover: hover)").matches) {
    heroSecao.addEventListener("pointermove", function (evento) {
      var caixa = heroSecao.getBoundingClientRect();
      var x = (evento.clientX - caixa.left) / caixa.width - 0.5;
      var y = (evento.clientY - caixa.top) / caixa.height - 0.5;
      arte.style.transform =
        "perspective(900px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
    });

    heroSecao.addEventListener("pointerleave", function () {
      arte.style.transform = "";
    });
  }

  /* ---------------------------------------------------
     7. Filtros do cardápio
     --------------------------------------------------- */
  var filtros = document.querySelectorAll(".filtro");
  var itens = document.querySelectorAll(".grade-menu .item");

  filtros.forEach(function (botao) {
    botao.addEventListener("click", function () {
      var escolha = botao.getAttribute("data-filtro");

      filtros.forEach(function (outro) {
        var ativo = outro === botao;
        outro.classList.toggle("ativo", ativo);
        outro.setAttribute("aria-selected", String(ativo));
      });

      itens.forEach(function (item) {
        var mostrar = escolha === "tudo" || item.getAttribute("data-tipo") === escolha;
        item.classList.remove("entrando");
        item.classList.toggle("escondido", !mostrar);
        if (mostrar && !semMovimento) {
          void item.offsetWidth;          // reinicia a animação
          item.classList.add("entrando");
        }
      });
    });
  });

  /* ---------------------------------------------------
     8. Status "aberto agora" a partir do relógio local
     --------------------------------------------------- */
  var HORARIOS = {
    0: { abre: 8,  fecha: 13 },  // domingo
    1: { abre: 7,  fecha: 19 },
    2: { abre: 7,  fecha: 19 },
    3: { abre: 7,  fecha: 19 },
    4: { abre: 7,  fecha: 19 },
    5: { abre: 7,  fecha: 19 },
    6: { abre: 8,  fecha: 18 }   // sábado
  };

  var NOMES_DIA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  function formatarHora(hora) {
    return hora + "h";
  }

  function calcularStatus(agora) {
    var dia = agora.getDay();
    var minutos = agora.getHours() * 60 + agora.getMinutes();
    var faixa = HORARIOS[dia];
    var abre = faixa.abre * 60;
    var fecha = faixa.fecha * 60;

    if (minutos >= abre && minutos < fecha) {
      return {
        aberto: true,
        titulo: "Aberto agora",
        detalhe: "fecha às " + formatarHora(faixa.fecha)
      };
    }

    if (minutos < abre) {
      return {
        aberto: false,
        titulo: "Fechado no momento",
        detalhe: "abre hoje às " + formatarHora(faixa.abre)
      };
    }

    var proximo = (dia + 1) % 7;
    return {
      aberto: false,
      titulo: "Fechado no momento",
      detalhe: "abre " + NOMES_DIA[proximo] + " às " + formatarHora(HORARIOS[proximo].abre)
    };
  }

  function aplicarStatus() {
    var agora = new Date();
    var estado = calcularStatus(agora);

    var texto = document.getElementById("statusTexto");
    var detalhe = document.getElementById("statusDetalhe");
    var heroTexto = document.getElementById("statusHero");
    var pontoHero = document.getElementById("pontoVivo");

    if (texto) texto.textContent = estado.titulo;
    if (detalhe) detalhe.textContent = estado.detalhe;
    if (heroTexto) heroTexto.textContent = estado.titulo.replace(" no momento", "");

    document.querySelectorAll(".ponto-vivo").forEach(function (ponto) {
      ponto.classList.toggle("fechado", !estado.aberto);
    });
    if (pontoHero) pontoHero.classList.toggle("fechado", !estado.aberto);

    document.querySelectorAll(".horarios tr").forEach(function (linha) {
      var dias = (linha.getAttribute("data-dia") || "").split(" ");
      linha.classList.toggle("hoje", dias.indexOf(String(agora.getDay())) !== -1);
    });
  }

  aplicarStatus();
  setInterval(aplicarStatus, 60000);
})();
