/* =====================================================================
   TESTETECH — código comum a todas as páginas
   ===================================================================== */
var SITE = {
  whatsapp: "5522998103245",
  // Produtos da loja. Para incluir um produto, copie uma linha e troque os textos.
  // [nome, descrição, categoria, observação opcional]
  produtos: [
    ["Ânodos inertes", "Ânodos de MMO, ferro-silício e grafite para sistemas de corrente impressa.", "Corrente impressa", ""],
    ["Retificadores", "Fontes de corrente impressa para dutos, tanques e estruturas de grande porte.", "Corrente impressa", ""],
    ["Eletrodos de referência", "Eletrodos para medição de potencial em campo e monitoramento fixo.", "Medição", ""],
    ["Cabos e conectores", "Cabos especiais e conectores para aplicações enterradas ou submersas.", "Instalação", "Disponível em variações"],
    ["Caixas de medição e pontos de teste", "Caixas para interligação, medição e teste de sistemas de proteção catódica.", "Instalação", ""],
    ["Instrumentos de medição", "Instrumentos para levantamentos de campo e acompanhamento do sistema de proteção.", "Medição", ""]
  ]
};

(function(){
  var WPP = "https://wa.me/" + SITE.whatsapp + "?text=";
  var $ = function(id){ return document.getElementById(id); };

  /* Ano no rodapé */
  if ($("ano")) $("ano").textContent = new Date().getFullYear();

  /* Header sólido ao rolar */
  var header = $("topo");
  function onScroll(){ header.classList.toggle("solid", window.scrollY > 30); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* Menu mobile */
  var burger = document.querySelector(".burger"), menu = $("menu");
  burger.addEventListener("click", function(){
    var aberto = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!aberto));
    menu.classList.toggle("aberto", !aberto);
  });
  menu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){
    burger.setAttribute("aria-expanded", "false"); menu.classList.remove("aberto");
  });});

  /* Produtos (página Produtos e prévia na Início). data-limite mostra só os primeiros. */
  var grid = $("prod-grid");
  if (grid) {
    var limite = parseInt(grid.dataset.limite, 10) || SITE.produtos.length;
    SITE.produtos.slice(0, limite).forEach(function(p){
      var msg = encodeURIComponent("Olá! Vim pelo site e gostaria de consultar: " + p[0] + ".");
      var el = document.createElement("article");
      el.className = "prod rv";
      el.innerHTML = '<div class="foto"><div class="ph"><svg><use href="#i-camera"/></svg>Foto do produto</div></div>' +
        '<div class="prod-body"><span class="tag">' + p[2] + '</span><h3>' + p[0] + '</h3><p>' + p[1] + '</p>' +
        (p[3] ? '<span class="obs">' + p[3] + '</span>' : '') +
        '<span class="preco">Preço sob consulta</span>' +
        '<a class="prod-link" href="' + WPP + msg + '" target="_blank" rel="noopener">Solicitar orçamento <svg><use href="#i-seta"/></svg></a></div>';
      grid.appendChild(el);
    });
    // Cartão de serviços (só na página Produtos): serviços entram na loja apenas por orçamento
    if (grid.hasAttribute("data-servicos")) {
      var sv = document.createElement("article");
      sv.className = "prod servico rv";
      sv.innerHTML = '<div class="topo-serv"><span>Projeto</span><span>Inspeção</span><span>Medições</span><span>Instalação</span></div>' +
        '<div class="prod-body"><span class="tag">Serviços</span><h3>Serviços técnicos</h3>' +
        '<p>Projetos, inspeções, medições de campo e instalação de sistemas de proteção catódica, sob medida para o seu ativo.</p>' +
        '<span class="preco">Somente por orçamento</span>' +
        '<a class="prod-link" href="#contato" data-kato="orcamento">Montar pedido de orçamento <svg><use href="#i-seta"/></svg></a></div>';
      grid.appendChild(sv);
    }
  }

  /* Nome gigante do rodapé: ajusta o tamanho para ocupar a largura exata */
  var gigante = document.querySelector(".rod-gigante");
  function ajustaGigante(){
    if (!gigante) return;
    gigante.style.fontSize = "100px";
    var largura = gigante.parentElement.clientWidth * 0.94;
    var texto = gigante.scrollWidth;
    if (texto) gigante.style.fontSize = (100 * largura / texto) + "px";
  }
  ajustaGigante();
  window.addEventListener("resize", ajustaGigante);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustaGigante);

  /* Revelação ao rolar */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".rv").forEach(function(el){ io.observe(el); });

  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Painel de potencial (só na Início) */
  var grafico = $("grafico");
  if (grafico) {
    var leitura = $("leitura"), status = $("status"), statusTxt = $("status-txt");
    var fmt = function(v){ return "−" + v.toFixed(2).replace(".", ","); };
    var protegido = function(){ status.classList.add("ok"); statusTxt.textContent = "Estrutura protegida"; };
    if (reduz) { leitura.textContent = fmt(0.94); protegido(); }
    else {
      grafico.classList.add("on");
      setTimeout(function(){
        var ini = 0.55, fim = 0.94, dur = 1500, t0 = null;
        function passo(ts){
          if (!t0) t0 = ts;
          var k = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3), v = ini + (fim - ini) * e;
          leitura.textContent = fmt(v);
          if (v >= 0.85) protegido();
          if (k < 1) requestAnimationFrame(passo);
        }
        requestAnimationFrame(passo);
      }, 1300);
    }
  }

  /* Galeria: filtros e foto ampliada */
  var itens = document.querySelectorAll(".gal-item");
  var botoes = document.querySelectorAll(".filtros button");
  botoes.forEach(function(b){ b.addEventListener("click", function(){
    botoes.forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
    var f = b.dataset.f;
    itens.forEach(function(it){ it.classList.toggle("oculto", f !== "todos" && it.dataset.c !== f); });
  });});
  var lb = $("lightbox");
  if (lb && itens.length) {
    var lbTxt = $("lb-txt"), fechar = lb.querySelector(".fechar"), ultimo;
    itens.forEach(function(it){ it.addEventListener("click", function(){
      ultimo = it; lbTxt.textContent = it.dataset.legenda; lb.classList.add("aberto"); fechar.focus();
    });});
    var fecha = function(){ lb.classList.remove("aberto"); if (ultimo) ultimo.focus(); };
    fechar.addEventListener("click", fecha);
    lb.addEventListener("click", function(e){ if (e.target === lb) fecha(); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape" && lb.classList.contains("aberto")) fecha(); });
  }
})();
