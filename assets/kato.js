/* =====================================================================
   KATO — CONFIGURAÇÃO
   Tudo o que o Kato fala e faz está neste bloco. Para mudar uma
   resposta, um botão ou o número de contato, edite só aqui.
   ===================================================================== */
var KATO = {
  nome: "Kato",
  whatsapp: "5522998103245",
  email: "contato@testetech.com.br",
  conviteSegundos: 8,               // tempo até o balão "Oi! Sou o Kato" aparecer
  menu: ["orcamento", "pc", "equip", "pag", "eng"],
  // Perguntas do pedido de orçamento, na ordem
  passos: ["servico", "ativo", "local", "prazo", "nome", "detalhe"],
  // Depois de cada resposta, quais botões aparecem
  seguintes: {
    pc: ["anodo", "iccp", "criterio", "orcamento"],
    anodo: ["iccp", "criterio", "orcamento"],
    iccp: ["anodo", "criterio", "orcamento"],
    criterio: ["orcamento", "menu"],
    pag: ["verpag", "orcamento", "menu"],
    frete: ["verpag", "equip", "menu"],
    garantia: ["equip", "eng", "menu"],
    ferramentas: ["verferr", "orcamento", "menu"],
    padrao: ["orcamento", "menu"]
  },
  // Palavras que o Kato reconhece quando a pessoa digita (sem acento)
  intencoes: [
    ["ferramentas", /simulad|calculador|resistividade|wenner|ferrament|calculator|simulator|resistivity|\btools?\b/],
    ["orcamento", /orcament|cotac|proposta|\bquote|quotation|budget|contratar|\bhire/],
    ["preco", /preco|valor|quanto custa|custo|\bprice|\bcost|how much/],
    ["equip", /equipament|produto|eletrodo|\bcabo|conector|caixa de (juncao|medicao)|ponto de teste|instrumento|\bmmo\b|ferro.?silicio|grafite|anodo inerte|loja|comprar|equipment|product|electrode|cable|connector|test (point|station)|instrument|graphite|store|\bbuy/],
    ["iccp", /iccp|corrente impressa|impressed|retificador|rectifier/],
    ["anodo", /anodo|galvanic|sacrific|zinco|magnesio|aluminio|\banode|\bzinc/],
    ["criterio", /850|potencial|criterio|esta protegid|potential|criterion|is it protected/],
    ["spda", /spda|\braio|para.?raio|descarga|aterramento|lightning|grounding|earthing/],
    ["pc", /protecao catodica|catodic|cathodic|corros/],
    ["inspecao", /inspec|ensaio|laudo|medica|inspection|survey|\btesting/],
    ["normas", /norma|\bnbr|\biso\b|nace|ampp|standard/],
    ["frete", /frete|entrega|envio|enviam|rastrei|retirada|retirar|shipping|delivery|tracking|pick.?up/],
    ["garantia", /garantia|defeito|troca|devoluc|warranty|defect|return/],
    ["pag", /pagamento|pagar|\bpix|cartao|parcel|boleto|payment|\bpay\b|\bcard|transfer|faturad|a prazo|invoice/],
    ["prazo", /prazo|demora|quanto tempo|deadline|how long|timeline|lead time/],
    ["consultoria", /consultor|treinament|curso|capacita|training|consult/],
    ["eletrico", /projeto eletric|projetos eletric|eletric|electrical/],
    ["atuacao", /\bonde\b|regiao|atendem|cidade|estado|offshore|onshore|\bwhere\b|region|location|country/],
    ["eng", /telefone|whats|e-?mail|contato|falar com|engenheir|humano|atendente|\bphone|contact|engineer|human|someone/],
    ["saudacao", /^(oi|ola|opa|bom dia|boa tarde|boa noite|hello|hi|hey)\b/],
    ["obrigado", /obrigad|valeu|thanks|thank you/]
  ],

  textos: {
    pt: {
      sub: "Assistente técnico online",
      placeholder: "Escreva sua dúvida…",
      label: "Mensagem para o Kato",
      rodape: "Assistente automático. Propostas e laudos são sempre feitos por um engenheiro.",
      convite: "Oi! Sou o Kato. Posso ajudar a montar seu pedido de orçamento?",
      ola: ["Olá! Eu sou o Kato, assistente virtual da TESTETECH ENGINEERING.",
            "Posso tirar dúvidas sobre proteção catódica, montar seu pedido de orçamento ou te levar direto a um engenheiro. Como posso ajudar?"],
      outra: "Claro. Em que mais posso ajudar?",
      trocou: "Mudei para português. Como posso ajudar?",
      saudacao: "Olá! Como posso ajudar?",
      obrigado: "Por nada! Posso ajudar em mais alguma coisa?",
      rot: {
        orcamento: "Pedir orçamento", pc: "O que é proteção catódica?", equip: "Equipamentos",
        pag: "Formas de pagamento", eng: "Falar com um engenheiro", anodo: "Ânodos de sacrifício",
        iccp: "Corrente impressa (ICCP)", criterio: "Como saber se está protegido?",
        menu: "Outras opções", verpag: "Ver no site", verferr: "Abrir as ferramentas", refazer: "Refazer pedido"
      },
      r: {
        pc: "A <b>proteção catódica</b> controla a corrosão de estruturas metálicas enterradas ou submersas, como dutos, tanques, cascos e píeres. Ela faz a estrutura funcionar como o <b>cátodo</b> de uma pilha, que é o polo que não corrói. Existem dois sistemas principais:",
        anodo: "Nos <b>ânodos de sacrifício</b> (galvânicos), um metal mais ativo, como zinco, alumínio ou magnésio, é ligado à estrutura e se desgasta no lugar dela. Não precisa de energia externa, por isso é comum em estruturas menores, cascos e ambientes marinhos. Os ânodos são substituídos ao fim da vida útil.",
        iccp: "Na <b>corrente impressa (ICCP)</b>, um retificador injeta corrente contínua na estrutura através de ânodos inertes. É a escolha para estruturas grandes, como dutos longos e tanques, e para solos de alta resistividade, porque a corrente pode ser ajustada conforme a necessidade.",
        criterio: "O critério mais usado para o aço é o potencial da estrutura ficar em <b>−850 mV ou mais negativo</b>, medido contra um eletrodo de referência de cobre/sulfato de cobre. É o que o painel da página inicial ilustra. Na prática, quem confirma é a inspeção de campo, com medições periódicas.",
        spda: "O <b>SPDA</b> (sistema de proteção contra descargas atmosféricas) protege edificações e instalações contra raios. A TESTETECH faz projeto, inspeção e manutenção, incluindo o aterramento. No Brasil, a referência é a norma ABNT NBR 5419, que também prevê inspeções periódicas.",
        inspecao: "Fazemos <b>inspeções técnicas e levantamentos de campo</b>: medição de potenciais, avaliação do sistema de proteção catódica e da integridade do ativo, com relatório técnico ao final.",
        eletrico: "Em <b>projetos elétricos</b>, a TESTETECH desenvolve, detalha e moderniza sistemas elétricos industriais e navais.",
        consultoria: "Oferecemos <b>consultoria técnica</b> em controle de corrosão e <b>treinamentos</b> para capacitar equipes, com conteúdo ajustado à realidade de cada empresa.",
        atuacao: "Atendemos projetos <b>onshore e offshore</b>: dutos e tanques, plataformas e píeres, embarcações e plantas industriais. Informe onde fica o seu ativo no pedido de orçamento, e a equipe confirma a logística.",
        prazo: "Para <b>produtos</b>: itens em estoque são despachados em até 2 dias úteis depois da confirmação do pagamento, e itens sob encomenda levam cerca de 28 dias. Para <b>serviços</b>, o prazo depende do escopo, do tamanho do ativo e do acesso ao local; um engenheiro te passa o cronograma junto com a proposta.",
        frete: "O frete pode ser:<ul><li><b>Valor fixo por região</b></li><li><b>Retirada</b> combinada com a equipe</li><li><b>A combinar</b> depois da compra, para itens pesados</li></ul>O pedido é despachado em até 2 dias úteis depois da confirmação do pagamento, e você recebe o código de rastreio por e-mail e WhatsApp.",
        garantia: "Os produtos têm <b>garantia de 30 dias</b> contra defeito de fabricação. Se precisar acionar, fale com a equipe pelo WhatsApp.",
        preco: "Os preços dos produtos são informados sob consulta, e os impostos são somados no fechamento do pedido. Para serviços, o valor depende do tipo de ativo, da extensão, da localização e do escopo, então cada proposta é feita sob medida por um engenheiro. Posso montar seu pedido agora; leva menos de um minuto.",
        normas: "Os projetos seguem as normas técnicas aplicáveis a cada tipo de ativo e serviço. Se o seu projeto exige uma norma ou especificação própria, informe no pedido de orçamento.",
        pag: "As formas de pagamento são:<ul><li><b>No Brasil:</b> Pix, boleto ou cartão de crédito à vista ou em até 3x (parcela mínima de R$ 300)</li><li><b>Empresas:</b> faturado, com boleto a prazo</li><li><b>Do exterior:</b> orçamento e transferência internacional em USD ou EUR</li></ul>",
        eng: "Claro. Toque no botão abaixo para falar direto com a equipe técnica pelo WhatsApp.",
        equip: "A TESTETECH fornece equipamentos para proteção catódica, à pronta entrega ou sob encomenda. Qual te interessa?",
        ferramentas: "O site tem duas ferramentas gratuitas: um <b>simulador de proteção catódica</b>, em que você ajusta a corrente do retificador e vê quanto do duto fica protegido, e uma <b>calculadora de resistividade do solo</b> pelo método de Wenner.",
        fallback: "Essa eu prefiro deixar com um engenheiro, para não te passar nada impreciso. Quer enviar sua pergunta para a equipe pelo WhatsApp?"
      },
      equips: [
        ["Ânodos inertes", "ânodos de MMO, ferro-silício e grafite para sistemas de corrente impressa."],
        ["Retificadores", "fontes de corrente impressa para dutos, tanques e estruturas de grande porte."],
        ["Eletrodos de referência", "eletrodos para medição de potencial em campo e monitoramento fixo."],
        ["Cabos e conectores", "cabos especiais e conectores para aplicações enterradas ou submersas, em várias opções."],
        ["Caixas de medição e pontos de teste", "caixas para interligação, medição e teste de sistemas de proteção catódica."],
        ["Instrumentos de medição", "instrumentos para levantamentos de campo e acompanhamento do sistema de proteção."]
      ],
      equipConsulta: "Quer consultar especificações, preço e prazo? Se não tiver em estoque, a gente fornece sob encomenda.",
      q: {
        inicio: "Vamos montar seu pedido. São 6 perguntas rápidas.",
        servico: { t: "Qual serviço você precisa?", op: ["Proteção catódica", "Projetos elétricos", "Inspeções e ensaios", "SPDA e aterramento", "Consultoria ou treinamento", "Equipamentos"] },
        ativo: { t: "Qual é o ativo?", op: ["Duto", "Tanque", "Plataforma ou píer", "Embarcação", "Planta industrial", "Outro"] },
        local: { t: "Onde ele fica? Cidade e estado, ou país se for fora do Brasil." },
        prazo: { t: "Para quando você precisa?", op: ["Urgente", "Em até 30 dias", "Em até 3 meses", "Ainda estou planejando"] },
        nome: { t: "Qual é o seu nome e a sua empresa?" },
        detalhe: { t: "Quer acrescentar algum detalhe? Por exemplo: extensão do duto, número de estruturas ou uma norma exigida.", op: ["Pular"] },
        curto: "Pode me dar um pouco mais de detalhe?",
        pronto: "Pronto! Este é o resumo do seu pedido:",
        envio: "Envie pelo WhatsApp para falar com um engenheiro agora, ou por e-mail, se preferir.",
        rot: { servico: "Serviço", ativo: "Ativo", local: "Local", prazo: "Prazo", nome: "Contato", detalhe: "Detalhes" },
        intro: "Olá! Vim pelo site e o Kato montou meu pedido de orçamento:",
        assunto: "Pedido de orçamento pelo site"
      },
      btnWpp: "Enviar pelo WhatsApp", btnEmail: "Enviar por e-mail", btnAbrirWpp: "Abrir WhatsApp",
      btnConsultar: "Consultar pelo WhatsApp", btnPergunta: "Enviar pergunta",
      msgEng: "Olá! Vim pelo site e gostaria de falar com um engenheiro.",
      msgPergunta: "Olá! Vim pelo site e tenho uma dúvida: ",
      msgConsulta: "Olá! Vim pelo site e gostaria de consultar: "
    },

    en: {
      sub: "Technical assistant online",
      placeholder: "Type your question…",
      label: "Message to Kato",
      rodape: "Automated assistant. Proposals and reports are always prepared by an engineer.",
      convite: "Hi! I'm Kato. Can I help you put together a quote request?",
      ola: ["Hi! I'm Kato, TESTETECH ENGINEERING's virtual assistant.",
            "I can answer questions about cathodic protection, put together your quote request or connect you straight to an engineer. How can I help?"],
      outra: "Sure. What else can I help with?",
      trocou: "Switched to English. How can I help?",
      saudacao: "Hi! How can I help?",
      obrigado: "You're welcome! Anything else I can help with?",
      rot: {
        orcamento: "Request a quote", pc: "What is cathodic protection?", equip: "Equipment",
        pag: "Payment options", eng: "Talk to an engineer", anodo: "Sacrificial anodes",
        iccp: "Impressed current (ICCP)", criterio: "How do I know it's protected?",
        menu: "Other options", verpag: "Show on the site", verferr: "Open the tools", refazer: "Start over"
      },
      r: {
        pc: "<b>Cathodic protection</b> controls corrosion on buried or submerged metal structures such as pipelines, tanks, hulls and piers. It makes the structure act as the <b>cathode</b> of an electrochemical cell, the pole that doesn't corrode. There are two main systems:",
        anodo: "With <b>sacrificial (galvanic) anodes</b>, a more active metal such as zinc, aluminum or magnesium is connected to the structure and corrodes in its place. No external power is needed, so it's common on smaller structures, hulls and marine environments. Anodes are replaced at the end of their service life.",
        iccp: "With <b>impressed current (ICCP)</b>, a rectifier drives direct current into the structure through inert anodes. It's the choice for large structures such as long pipelines and tanks, and for high-resistivity soils, because the current can be adjusted as needed.",
        criterio: "The most widely used criterion for steel is a structure potential of <b>−850 mV or more negative</b>, measured against a copper/copper sulfate reference electrode. That's what the panel on the home page illustrates. In practice, field surveys with periodic measurements confirm it.",
        spda: "<b>Lightning protection systems</b> protect buildings and facilities against lightning strikes. TESTETECH handles design, inspection and maintenance, including grounding. In Brazil, the reference standard is ABNT NBR 5419, which also requires periodic inspections.",
        inspecao: "We carry out <b>technical inspections and field surveys</b>: potential measurements, evaluation of the cathodic protection system and asset integrity, with a technical report at the end.",
        eletrico: "In <b>electrical design</b>, TESTETECH develops, details and upgrades industrial and marine electrical systems.",
        consultoria: "We offer <b>technical consulting</b> on corrosion control and <b>training</b> for teams, tailored to each company.",
        atuacao: "We work on <b>onshore and offshore</b> projects: pipelines and tanks, platforms and piers, vessels and industrial plants. Tell us where your asset is in the quote request and the team will confirm logistics.",
        prazo: "For <b>products</b>: in-stock items ship within 2 business days after payment is confirmed, and made-to-order items take about 28 days. For <b>services</b>, timelines depend on scope, asset size and site access; an engineer will send you a schedule with the proposal.",
        frete: "Shipping options:<ul><li><b>Flat rate by region</b> in Brazil</li><li><b>Pickup</b> arranged with the team</li><li><b>Arranged after purchase</b> for heavy items</li></ul>Orders ship within 2 business days after payment is confirmed, with tracking sent by email and WhatsApp. For orders from abroad, shipping is arranged with the quote.",
        garantia: "Products carry a <b>30-day warranty</b> against manufacturing defects. To use it, contact the team on WhatsApp.",
        preco: "Product prices are available on request, and taxes are added at checkout. For services, pricing depends on the asset type, size, location and scope, so every proposal is tailored by an engineer. I can put your request together now; it takes less than a minute.",
        normas: "Projects follow the technical standards that apply to each asset and service. If your project requires a specific standard or client specification, add it to your quote request.",
        pag: "Payment options:<ul><li><b>In Brazil:</b> Pix, bank slip (boleto) or credit card, in full or up to 3 installments</li><li><b>Companies:</b> invoiced, with a deferred bank slip</li><li><b>From abroad:</b> quote and international wire transfer in USD or EUR (Latin America and Africa)</li></ul>",
        eng: "Of course. Tap the button below to reach the technical team on WhatsApp.",
        equip: "TESTETECH supplies cathodic protection equipment, in stock or made to order. Which one are you interested in?",
        ferramentas: "The site has two free tools: a <b>cathodic protection simulator</b>, where you adjust the rectifier current and see how much of the pipeline is protected, and a <b>soil resistivity calculator</b> using the Wenner method (tools are in Portuguese).",
        fallback: "I'd rather leave that one to an engineer so I don't give you anything inaccurate. Want to send your question to the team on WhatsApp?"
      },
      equips: [
        ["Inert anodes", "MMO, high-silicon iron and graphite anodes for impressed current systems."],
        ["Rectifiers", "impressed current power supplies for pipelines, tanks and large structures."],
        ["Reference electrodes", "electrodes for field potential measurements and permanent monitoring."],
        ["Cables and connectors", "special cables and connectors for buried or submerged applications, in several options."],
        ["Test stations and junction boxes", "boxes for connecting, measuring and testing cathodic protection systems."],
        ["Measuring instruments", "instruments for field surveys and monitoring of the protection system."]
      ],
      equipConsulta: "Want to check specs, price and lead time? If it's not in stock, we supply it made to order.",
      q: {
        inicio: "Let's put your request together. Six quick questions.",
        servico: { t: "Which service do you need?", op: ["Cathodic protection", "Electrical design", "Inspections and testing", "Lightning protection and grounding", "Consulting or training", "Equipment"] },
        ativo: { t: "What's the asset?", op: ["Pipeline", "Tank", "Platform or pier", "Vessel", "Industrial plant", "Other"] },
        local: { t: "Where is it? City and country." },
        prazo: { t: "When do you need it?", op: ["Urgent", "Within 30 days", "Within 3 months", "Still planning"] },
        nome: { t: "What's your name and company?" },
        detalhe: { t: "Anything to add? For example: pipeline length, number of structures or a required standard.", op: ["Skip"] },
        curto: "Could you give me a bit more detail?",
        pronto: "Done! Here's a summary of your request:",
        envio: "Send it via WhatsApp to talk to an engineer now, or by email if you prefer.",
        rot: { servico: "Service", ativo: "Asset", local: "Location", prazo: "Timeline", nome: "Contact", detalhe: "Details" },
        intro: "Hello! I came from the website and Kato put together my quote request:",
        assunto: "Quote request via website"
      },
      btnWpp: "Send via WhatsApp", btnEmail: "Send via email", btnAbrirWpp: "Open WhatsApp",
      btnConsultar: "Ask about availability", btnPergunta: "Send question",
      msgEng: "Hello! I came from the website and would like to talk to an engineer.",
      msgPergunta: "Hello! I came from the website and have a question: ",
      msgConsulta: "Hello! I came from the website and would like to ask about: "
    }
  }
};

/* =====================================================================
   KATO — FUNCIONAMENTO (não precisa mexer aqui)
   ===================================================================== */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var painel = $("kato"), lancador = $("kato-launch"), msgs = $("kato-msgs"),
      form = $("kato-form"), input = $("kato-input"), convite = $("kato-teaser");
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var celular = function(){ return window.matchMedia("(max-width:600px)").matches; };

  var est = {
    lang: /^pt/i.test(navigator.language || "pt") ? "pt" : "en",
    iniciado: false, aberto: false, etapa: null, passo: 0, lead: {}, fila: Promise.resolve()
  };
  var T = function(){ return KATO.textos[est.lang]; };

  function norm(s){ return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function wa(txt){ return "https://wa.me/" + KATO.whatsapp + "?text=" + encodeURIComponent(txt); }
  function mail(assunto, corpo){ return "mailto:" + KATO.email + "?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(corpo); }
  function espera(ms){ return new Promise(function(r){ setTimeout(r, reduz ? 0 : ms); }); }
  function rola(){ msgs.scrollTop = msgs.scrollHeight; }

  /* Textos da interface conforme o idioma */
  function aplicaIdioma(){
    $("kato-sub").textContent = T().sub;
    $("kato-rodape").textContent = T().rodape;
    $("kato-label").textContent = T().label;
    $("kato-teaser-txt").textContent = T().convite;
    input.placeholder = T().placeholder;
    painel.querySelectorAll(".kato-lang button").forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.l === est.lang)); });
  }

  /* Mensagens */
  function addMsg(tipo, html){
    var el = document.createElement("div");
    el.className = "msg " + tipo; el.innerHTML = html;
    msgs.appendChild(el); rola(); return el;
  }
  // Kato "digita" e depois fala; as falas entram em fila, na ordem
  function diz(html){
    est.fila = est.fila.then(function(){
      var d = document.createElement("div");
      d.className = "digitando"; d.innerHTML = "<span></span><span></span><span></span>";
      msgs.appendChild(d); rola();
      var t = Math.min(450 + html.replace(/<[^>]+>/g, "").length * 6, 1300);
      return espera(t).then(function(){ d.remove(); addMsg("bot", html); });
    });
    return est.fila;
  }
  function limpaOpcoes(){ msgs.querySelectorAll(".opcoes").forEach(function(e){ e.remove(); }); }
  function opcoes(lista, aoEscolher){
    est.fila = est.fila.then(function(){
      var box = document.createElement("div");
      box.className = "opcoes";
      lista.forEach(function(item){
        var b = document.createElement("button");
        b.type = "button"; b.textContent = item.t;
        b.addEventListener("click", function(){ limpaOpcoes(); addMsg("user", esc(item.t)); aoEscolher(item); });
        box.appendChild(b);
      });
      msgs.appendChild(box); rola();
    });
  }
  function rotulos(ids){ return ids.map(function(id){ return { id: id, t: T().rot[id] }; }); }
  function acoes(lista){
    est.fila = est.fila.then(function(){
      var box = document.createElement("div");
      box.className = "kato-acoes";
      lista.forEach(function(a){
        var el = document.createElement("a");
        el.className = "btn " + (a.principal ? "btn-sinal" : "btn-escuro");
        el.href = a.href; el.textContent = a.t;
        if (/^https?:/.test(a.href)) { el.target = "_blank"; el.rel = "noopener"; }
        box.appendChild(el);
      });
      msgs.appendChild(box); rola();
    });
  }

  /* Fluxos */
  function menu(){ opcoes(rotulos(KATO.menu), function(i){ rota(i.id); }); }
  function inicio(){ T().ola.forEach(diz); menu(); }

  function rota(id){
    est.etapa = null;
    if (id === "orcamento") return iniciaPedido();
    if (id === "menu") { diz(T().outra); return menu(); }
    if (id === "eng") {
      diz(T().r.eng);
      acoes([{ t: T().btnAbrirWpp, href: wa(T().msgEng), principal: true }]);
      return opcoes(rotulos(["menu"]), function(i){ rota(i.id); });
    }
    if (id === "equip") {
      diz(T().r.equip);
      return opcoes(T().equips.map(function(e){ return { t: e[0], e: e }; }), function(i){ equipamento(i.e); });
    }
    if (id === "verferr") return irPara("ferramentas.html", "simulador");
    if (id === "verpag") return irPara("produtos.html", "pagamento");
    if (id === "saudacao" || id === "obrigado") { diz(T()[id]); return menu(); }
    if (T().r[id]) {
      diz(T().r[id]);
      return opcoes(rotulos(KATO.seguintes[id] || KATO.seguintes.padrao), function(i){ rota(i.id); });
    }
    menu();
  }

  // Leva a pessoa para outra página do site (ou rola até o trecho, se já estiver nela)
  function irPara(pagina, ancora){
    var alvo = document.getElementById(ancora);
    if (alvo) {
      if (celular()) fecha();
      alvo.scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
      return opcoes(rotulos(["orcamento", "menu"]), function(i){ rota(i.id); });
    }
    window.location.href = pagina + "#" + ancora;
  }

  function equipamento(e){
    diz("<b>" + e[0] + "</b>: " + e[1]);
    diz(T().equipConsulta);
    acoes([{ t: T().btnConsultar, href: wa(T().msgConsulta + e[0] + "."), principal: true }]);
    opcoes(rotulos(["equip", "orcamento", "menu"]), function(i){ rota(i.id); });
  }

  /* Pedido de orçamento */
  function iniciaPedido(){ est.lead = {}; est.passo = 0; diz(T().q.inicio); pergunta(); }
  function pergunta(){
    var chave = KATO.passos[est.passo], q = T().q[chave];
    est.etapa = chave;
    diz(q.t);
    if (q.op) opcoes(q.op.map(function(t){ return { t: t }; }), function(i){ registra(i.t); });
  }
  function registra(valor){
    var chave = KATO.passos[est.passo];
    valor = valor.trim();
    if (chave === "detalhe" && valor === T().q.detalhe.op[0]) valor = "";
    if (chave !== "detalhe" && valor.length < 2) { diz(T().q.curto); return pergunta(); }
    est.lead[chave] = valor;
    est.passo++;
    if (est.passo < KATO.passos.length) return pergunta();
    est.etapa = null;
    resumo();
  }
  function resumo(){
    var R = T().q.rot, linhas = [], html = "";
    KATO.passos.forEach(function(k){
      if (!est.lead[k]) return;
      linhas.push("• " + R[k] + ": " + est.lead[k]);
      html += "<div><span>" + R[k] + "</span><b>" + esc(est.lead[k]) + "</b></div>";
    });
    var texto = T().q.intro + "\n" + linhas.join("\n");
    diz(T().q.pronto + '<div class="resumo">' + html + "</div>");
    diz(T().q.envio);
    acoes([
      { t: T().btnWpp, href: wa(texto), principal: true },
      { t: T().btnEmail, href: mail(T().q.assunto, texto) }
    ]);
    opcoes([{ id: "orcamento", t: T().rot.refazer }, { id: "menu", t: T().rot.menu }], function(i){ rota(i.id); });
  }

  /* Texto digitado */
  function processa(texto){
    if (est.etapa) return registra(texto);
    var n = norm(texto);
    for (var i = 0; i < KATO.intencoes.length; i++) {
      if (KATO.intencoes[i][1].test(n)) return rota(KATO.intencoes[i][0]);
    }
    diz(T().r.fallback);
    acoes([{ t: T().btnPergunta, href: wa(T().msgPergunta + texto), principal: true }]);
    opcoes(rotulos(["orcamento", "menu"]), function(i){ rota(i.id); });
  }
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var t = input.value.trim();
    if (!t) return;
    input.value = ""; limpaOpcoes();
    addMsg("user", esc(t));
    processa(t);
  });

  /* Abrir e fechar */
  function abre(acao){
    est.aberto = true;
    painel.classList.add("aberto");
    lancador.setAttribute("aria-expanded", "true");
    escondeConvite();
    document.documentElement.classList.toggle("kato-trava", celular());
    if (!est.iniciado) {
      est.iniciado = true;
      if (acao) { diz(T().ola[0]); rota(acao); } else inicio();
    } else if (acao) { limpaOpcoes(); rota(acao); }
    if (!celular()) setTimeout(function(){ input.focus(); }, 350);
  }
  function fecha(){
    est.aberto = false;
    painel.classList.remove("aberto");
    lancador.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("kato-trava");
  }
  lancador.addEventListener("click", function(){ est.aberto ? fecha() : abre(); });
  painel.querySelector(".kato-fechar").addEventListener("click", function(){ fecha(); lancador.focus(); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && est.aberto) { fecha(); lancador.focus(); } });
  // Qualquer botão do site com data-kato="orcamento" (ou outro id) abre o Kato já no fluxo certo
  document.querySelectorAll("[data-kato]").forEach(function(el){
    el.addEventListener("click", function(e){ e.preventDefault(); abre(el.dataset.kato); });
  });

  /* Troca de idioma */
  painel.querySelectorAll(".kato-lang button").forEach(function(b){
    b.addEventListener("click", function(){
      if (b.dataset.l === est.lang) return;
      est.lang = b.dataset.l; aplicaIdioma();
      if (est.iniciado) { limpaOpcoes(); est.etapa = null; diz(T().trocou); menu(); }
    });
  });

  /* Balão de convite */
  function escondeConvite(){ convite.classList.remove("show"); }
  var dispensado = false;
  try { dispensado = sessionStorage.getItem("kato-convite") === "1"; } catch (e) {}
  if (!dispensado) setTimeout(function(){ if (!est.iniciado) convite.classList.add("show"); }, KATO.conviteSegundos * 1000);
  convite.addEventListener("click", function(e){
    if (e.target.closest(".fecha")) {
      escondeConvite();
      try { sessionStorage.setItem("kato-convite", "1"); } catch (err) {}
      return;
    }
    abre();
  });

  aplicaIdioma();
})();
