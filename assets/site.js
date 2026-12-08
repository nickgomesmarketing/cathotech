/* =====================================================================
   TESTETECH — código comum a todas as páginas
   ===================================================================== */
var SITE = {
  whatsapp: "5522998103245",
  // Endereço da loja na Nuvemshop. Quando a loja estiver no ar, coloque aqui
  // (ex.: "https://loja.testetech.com.br"). Enquanto estiver vazio, os botões
  // "Ver mais detalhes" abrem uma conversa no WhatsApp sobre o produto.
  loja: "",
  // Produtos da vitrine. "slug" é o final do endereço do produto na Nuvemshop
  // (ex.: loja.../produtos/anodos-inertes/). "foto" é o caminho da imagem (opcional).
  produtos: [
    { nome: "Ânodos inertes", desc: "Ânodos de MMO, ferro-silício e grafite para sistemas de corrente impressa.", cat: "Corrente impressa", slug: "anodos-inertes", selo: "", foto: "" },
    { nome: "Retificadores", desc: "Fontes de corrente impressa para dutos, tanques e estruturas de grande porte.", cat: "Corrente impressa", slug: "retificadores", selo: "", foto: "" },
    { nome: "Eletrodos de referência", desc: "Eletrodos para medição de potencial em campo e monitoramento fixo.", cat: "Medição", slug: "eletrodos-de-referencia", selo: "", foto: "" },
    { nome: "Cabos e conectores", desc: "Cabos especiais e conectores para aplicações enterradas ou submersas.", cat: "Instalação", slug: "cabos-e-conectores", selo: "Com variações", foto: "" },
    { nome: "Caixas de medição e pontos de teste", desc: "Caixas para interligação, medição e teste de sistemas de proteção catódica.", cat: "Instalação", slug: "caixas-de-medicao", selo: "", foto: "" },
    { nome: "Instrumentos de medição", desc: "Instrumentos para levantamentos de campo e acompanhamento do sistema de proteção.", cat: "Medição", slug: "instrumentos-de-medicao", selo: "", foto: "" }
  ]
};

(function(){
  var WPP = "https://wa.me/" + SITE.whatsapp + "?text=";
  var $ = function(id){ return document.getElementById(id); };
  var t = window.TT ? TT.t : function(s){ return s; };
  var dec = window.TT ? TT.dec : function(v, c){ return v.toFixed(c).replace(".", ","); };
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ano no rodapé */
  if ($("ano")) $("ano").textContent = new Date().getFullYear();

  /* Header sólido ao rolar */
  var header = $("topo");
  function onScroll(){ if (!header.classList.contains("fixo")) header.classList.toggle("solid", window.scrollY > 30); }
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

  /* Título em máquina de escrever (página inicial) */
  var h1 = document.querySelector("h1.maquina");
  if (h1 && !reduz) {
    var letras = [];
    h1.querySelectorAll(".l1, .l2").forEach(function(linha){
      var txt = linha.textContent; linha.textContent = "";
      Array.from(txt).forEach(function(ch){
        var s = document.createElement("span"); s.className = "c"; s.textContent = ch;
        linha.appendChild(s); letras.push(s);
      });
    });
    var cursor = document.createElement("span"); cursor.className = "cursor";
    letras[0].parentNode.insertBefore(cursor, letras[0]);
    var i = 0;
    var tecla = function(){
      if (i >= letras.length) { cursor.classList.add("fim"); return; }
      var c = letras[i]; c.classList.add("on");
      c.parentNode.insertBefore(cursor, c.nextSibling);
      var proxima = letras[i + 1];
      var pausa = proxima && proxima.parentNode !== c.parentNode ? 380 : (c.textContent === " " ? 60 : 42 + Math.random() * 60);
      i++; setTimeout(tecla, pausa);
    };
    setTimeout(tecla, 500);
  }

  /* Vitrine de produtos (página Produtos) */
  var grid = $("prod-grid");
  if (grid && grid.hasAttribute("data-loja")) {
    var loja = SITE.loja.replace(/\/$/, "");
    var linkProduto = function(p){
      return loja ? loja + "/produtos/" + p.slug + "/" : WPP + encodeURIComponent(t("Olá! Vim pelo site e gostaria de mais detalhes sobre: ") + t(p.nome) + ".");
    };
    var cartoes = [], limite = parseInt(grid.dataset.limite, 10);
    SITE.produtos.slice(0, limite || SITE.produtos.length).forEach(function(p){
      var el = document.createElement("article");
      el.className = "lp rv"; el.dataset.cat = p.cat;
      var duvida = WPP + encodeURIComponent(t("Olá! Vim pelo site e tenho uma dúvida sobre: ") + t(p.nome) + ".");
      el.innerHTML =
        '<a class="lp-foto" href="' + linkProduto(p) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' +
          (p.foto ? '<img src="' + p.foto + '" alt="" loading="lazy">' : '<div class="ph"><svg><use href="#i-camera"/></svg>' + t("Foto do produto") + "</div>") +
          (p.selo ? '<span class="lp-selo var">' + t(p.selo) + "</span>" : "") +
        "</a>" +
        '<div class="lp-corpo"><span class="lp-cat">' + t(p.cat) + "</span><h3>" + t(p.nome) + "</h3><p>" + t(p.desc) + "</p>" +
          '<span class="lp-preco"><b>' + t("Consulte o preço") + "</b>" + t("Pronta entrega ou sob encomenda") + "</span>" +
          '<div class="lp-acoes"><a class="btn btn-escuro" href="' + linkProduto(p) + '" target="_blank" rel="noopener">' + t("Ver mais detalhes") + "</a>" +
          '<a class="lp-wpp" href="' + duvida + '" target="_blank" rel="noopener" aria-label="' + t("Tirar dúvida pelo WhatsApp") + '"><svg><use href="#i-wpp"/></svg></a></div>' +
        "</div>";
      grid.appendChild(el); cartoes.push(el);
    });
    // Serviços: só por orçamento (não entra na prévia da página inicial)
    if (!limite) {
    var sv = document.createElement("article");
    sv.className = "lp servico rv"; sv.dataset.cat = "Serviços";
    sv.innerHTML = '<div class="lp-foto"><div class="ph"><svg><use href="#i-kato"/></svg>' + t("Projeto · Inspeção · Medições · Instalação") + "</div></div>" +
      '<div class="lp-corpo"><span class="lp-cat">' + t("Serviços") + "</span><h3>" + t("Serviços técnicos") + "</h3>" +
      "<p>" + t("Projetos, inspeções, medições de campo e instalação de sistemas de proteção catódica, sob medida para o seu ativo.") + "</p>" +
      '<span class="lp-preco"><b>' + t("Somente por orçamento") + "</b>" + t("Proposta feita por um engenheiro") + "</span>" +
      '<div class="lp-acoes"><a class="btn btn-sinal" href="contato.html" data-kato="orcamento">' + t("Pedir orçamento") + "</a></div></div>";
    grid.appendChild(sv); cartoes.push(sv);
    }

    // filtros por categoria (só na página Produtos)
    if ($("loja-filtros")) {
    var cats = ["Todos"];
    SITE.produtos.forEach(function(p){ if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    cats.push("Serviços");
    var filtros = $("loja-filtros"), conta = $("loja-conta");
    var atualizaConta = function(){
      var n = cartoes.filter(function(c){ return !c.classList.contains("oculto"); }).length;
      conta.textContent = t(n === 1 ? "{n} item" : "{n} itens", { n: n });
    };
    cats.forEach(function(c, i){
      var b = document.createElement("button");
      b.type = "button"; b.textContent = t(c); b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", function(){
        filtros.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
        cartoes.forEach(function(el){ el.classList.toggle("oculto", c !== "Todos" && el.dataset.cat !== c); });
        atualizaConta();
      });
      filtros.appendChild(b);
    });
    atualizaConta();
    }
    var ir = $("loja-ir");
    if (ir) ir.href = loja || WPP + encodeURIComponent(t("Olá! Vim pelo site e quero comprar produtos da TESTETECH."));
  }

  /* Revelação ao rolar */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".rv").forEach(function(el){ io.observe(el); });

  /* Painel de potencial (só na Início) */
  var grafico = $("grafico");
  if (grafico) {
    var leitura = $("leitura"), status = $("status"), statusTxt = $("status-txt");
    var fmt = function(v){ return "−" + dec(v, 2); };
    var protegido = function(){ status.classList.add("ok"); statusTxt.textContent = t("Estrutura protegida"); };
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

  /* Galeria: filtros, contador e foto ampliada */
  var itens = document.querySelectorAll(".gal-item");
  var contaGal = $("gal-conta");
  var atualizaGal = function(){
    if (!contaGal) return;
    var n = Array.prototype.filter.call(itens, function(it){ return !it.classList.contains("oculto"); }).length;
    contaGal.textContent = t(n === 1 ? "{n} registro" : "{n} registros", { n: n });
  };
  var botoes = document.querySelectorAll("#galeria .filtros button");
  botoes.forEach(function(b){ b.addEventListener("click", function(){
    botoes.forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
    var f = b.dataset.f;
    itens.forEach(function(it){ it.classList.toggle("oculto", f !== "todos" && it.dataset.c !== f); });
    atualizaGal();
  });});
  atualizaGal();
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

  /* Transição entre páginas (navegadores sem transição nativa) */
  if (document.documentElement.classList.contains("sem-vt") && !reduz) {
    document.addEventListener("click", function(e){
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      var url = new URL(a.getAttribute("href"), location.href);
      if (url.origin !== location.origin || !/(\.html?|\/)$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      document.body.classList.add("saindo");
      setTimeout(function(){ location.href = url.href; }, 230);
    });
    window.addEventListener("pageshow", function(e){ if (e.persisted) document.body.classList.remove("saindo"); });
  }
})();
