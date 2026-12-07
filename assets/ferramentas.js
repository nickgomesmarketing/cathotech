/* =====================================================================
   SIMULADOR DE PROTEÇÃO CATÓDICA — CONFIGURAÇÃO
   Modelo educativo simplificado: o potencial cai (fica menos negativo)
   à medida que se afasta do ponto de drenagem do retificador.
   E(x) = E_natural + I × R0 × e^(−x / L)
   Valores ilustrativos: o engenheiro da TESTETECH pode ajustá-los aqui.
   ===================================================================== */
var SIM = {
  eNatural: 0.55,      // potencial natural do aço no solo (V, em módulo)
  limProtecao: 0.85,   // critério −850 mV
  limSobre: 1.20,      // acima disso (em módulo), risco de sobreproteção
  revestimento: {      // R0 = deslocamento por ampère (V/A) | L = comprimento de atenuação (km)
    bom:   { R0: 0.12, L: 40, nome: "bom" },
    medio: { R0: 0.07, L: 15, nome: "médio" },
    ruim:  { R0: 0.04, L: 6,  nome: "ruim" }
  },
  whatsapp: "5522998103245",
  // O que o Kato fala em cada situação
  falas: {
    desligado: ["Retificador desligado", "Sem corrente, o duto inteiro vai enferrujando aos poucos. Arraste a corrente para cima e veja o que acontece."],
    falta:     ["Quase lá!", "O começo do duto já está protegido, mas o final continua enferrujando. Dá mais um pouco de corrente."],
    sobra:     ["Opa, passou do ponto", "Perto do retificador tem corrente demais: aparecem bolhas no duto e o revestimento pode descolar. Diminua um pouco."],
    ambos:     ["Um retificador só não dá conta", "O começo passa do ponto e o final continua enferrujando. Na vida real, a saída é mais um ponto de injeção de corrente ou recuperar o revestimento. É aí que entra o projeto de engenharia."],
    ok:        ["Missão cumprida!", "O duto inteiro está protegido, sem exagero. É exatamente isso que um bom projeto de proteção catódica busca."]
  }
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var COR = { corr: "#E8684A", prot: "#3FB58A", sobre: "#A98BF5" };
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var est = { I: 6, rev: "medio", ext: 10, sonda: .9 };   // sonda: posição do medidor (0 a 1 ao longo do duto)
  var slider = $("sim-i"), cena = $("cena"), wrap = $("cena-wrap");
  if (!cena) return;

  function E(x){ var r = SIM.revestimento[est.rev]; return SIM.eNatural + est.I * r.R0 * Math.exp(-x / r.L); }
  function estado(m){ return m < SIM.limProtecao ? "corr" : (m > SIM.limSobre ? "sobre" : "prot"); }
  function fmtV(m){ return "−" + m.toFixed(2).replace(".", ",") + " V"; }
  function fmtN(v, c){ return v.toFixed(c).replace(".", ","); }
  function el(tag, attrs, pai, txt){
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (txt != null) n.textContent = txt;
    if (pai) pai.appendChild(n);
    return n;
  }
  // números "aleatórios" sempre iguais, para as pedrinhas não mudarem de lugar
  var semente = 7;
  function rnd(){ semente = (semente * 9301 + 49297) % 233280; return semente / 233280; }

  /* ---------- Cena ilustrada ---------- */
  var G = {};          // medidas da cena
  var segs = [];       // trechos do duto
  var trilhas = [];    // caminhos da corrente pelo solo
  var particulas = [];

  function montaCena(){
    var compacto = wrap.clientWidth < 620;
    var W = compacto ? 470 : 900, H = compacto ? 330 : 340, k = compacto ? 1.15 : 1;
    G = { W: W, H: H, k: k, solo: compacto ? 122 : 104, x0: compacto ? 140 : 190, x1: W - 16, y: compacto ? 240 : 238, r: compacto ? 13 : 15 };
    cena.setAttribute("viewBox", "0 0 " + W + " " + H);
    cena.innerHTML = ""; segs = []; trilhas = []; particulas = []; semente = 7;

    var defs = el("defs", {}, cena);
    var g1 = el("linearGradient", { id: "ceu", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#D9E9F2" }, g1); el("stop", { offset: 1, "stop-color": "#F3F7F9" }, g1);
    var g2 = el("linearGradient", { id: "terra", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#CDAE84" }, g2); el("stop", { offset: 1, "stop-color": "#9C7651" }, g2);
    var g3 = el("linearGradient", { id: "aco", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#7E95A3" }, g3); el("stop", { offset: .35, "stop-color": "#DDE6EC" }, g3); el("stop", { offset: 1, "stop-color": "#4F6676" }, g3);
    var pat = el("pattern", { id: "ferrugem", width: 97, height: 30, patternUnits: "userSpaceOnUse" }, defs);
    el("rect", { width: 97, height: 30, fill: "#A85A34" }, pat);
    [[8,8,9,5,"#7A3418"],[30,20,14,6,"#8E4020"],[52,6,7,4,"#C77B47"],[70,22,10,5,"#D08A55"],[86,10,8,6,"#7A3418"],[18,25,6,3,"#C77B47"],[44,14,4,3,"#E0A06A"],[62,13,5,3,"#6B2C12"],[92,26,5,3,"#8E4020"]].forEach(function(c){
      el("ellipse", { cx: c[0], cy: c[1], rx: c[2], ry: c[3], fill: c[4] }, pat);
    });
    var g4 = el("linearGradient", { id: "sombra", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .28 }, g4); el("stop", { offset: .35, "stop-color": "#fff", "stop-opacity": 0 }, g4);
    el("stop", { offset: .7, "stop-color": "#000", "stop-opacity": 0 }, g4); el("stop", { offset: 1, "stop-color": "#000", "stop-opacity": .35 }, g4);
    var flt = el("filter", { id: "brilho", x: "-20%", y: "-80%", width: "140%", height: "260%" }, defs);
    el("feGaussianBlur", { stdDeviation: 7 }, flt);

    // céu, nuvens e solo
    el("rect", { x: 0, y: 0, width: W, height: G.solo, fill: "url(#ceu)" }, cena);
    var nuvens = el("g", { "class": "nuvens" }, cena);
    [[W * .42, 30, 1], [W * .78, 48, .8]].forEach(function(n){
      var g = el("g", { transform: "translate(" + n[0] + " " + n[1] + ") scale(" + n[2] + ")" }, nuvens);
      el("ellipse", { cx: 0, cy: 0, rx: 34, ry: 11, fill: "#fff", opacity: .9 }, g);
      el("ellipse", { cx: -12, cy: -8, rx: 16, ry: 11, fill: "#fff", opacity: .9 }, g);
      el("ellipse", { cx: 12, cy: -6, rx: 13, ry: 9, fill: "#fff", opacity: .9 }, g);
    });
    el("rect", { x: 0, y: G.solo, width: W, height: H - G.solo, fill: "url(#terra)" }, cena);
    el("path", { d: "M0 " + (G.solo + 70) + " C " + W * .3 + " " + (G.solo + 55) + ", " + W * .6 + " " + (G.solo + 88) + ", " + W + " " + (G.solo + 66) + " L" + W + " " + (G.solo + 76) + " C " + W * .6 + " " + (G.solo + 98) + ", " + W * .3 + " " + (G.solo + 65) + ", 0 " + (G.solo + 80) + "Z", fill: "rgba(90,60,30,.10)" }, cena);
    for (var p = 0; p < (compacto ? 35 : 70); p++) {
      el("ellipse", { cx: rnd() * W, cy: G.solo + 14 + rnd() * (H - G.solo - 20), rx: 1.5 + rnd() * 3.5, ry: 1.2 + rnd() * 2.2, fill: rnd() > .5 ? "rgba(110,80,50,.35)" : "rgba(240,225,200,.45)" }, cena);
    }
    // grama
    var grama = "";
    for (var gx = 0; gx < W; gx += 7) grama += "M" + gx + " " + G.solo + " l2 -" + (4 + (gx * 7 % 5)) + " l2 " + (4 + (gx * 7 % 5)) + " ";
    el("rect", { x: 0, y: G.solo - 2, width: W, height: 5, fill: "#7FA36B" }, cena);
    el("path", { d: grama, fill: "none", stroke: "#6E9659", "stroke-width": 1.6 }, cena);

    // leito de ânodos e cabos
    var ax = compacto ? 46 : 58;
    G.ax = ax;
    el("ellipse", { cx: ax + 14, cy: G.y + 2, rx: 32, ry: 52, fill: "rgba(40,30,25,.22)" }, cena);
    [0, 14, 28].forEach(function(d){ el("rect", { x: ax + d - 4, y: G.y - 40, width: 9, height: 84, rx: 3, fill: "#4D5A63" }, cena); });
    // retificador
    var rx = ax - 20, ry = 22;
    el("rect", { x: rx + 30, y: ry + 60, width: 8, height: G.solo - ry - 58, fill: "#7C8B95" }, cena);
    el("rect", { x: rx, y: ry, width: 70, height: 62, rx: 7, fill: "#E3E8EB", stroke: "#93A2AC", "stroke-width": 2 }, cena);
    el("rect", { x: rx - 3, y: ry - 6, width: 76, height: 9, rx: 3, fill: "#B9C5CC" }, cena);
    el("rect", { x: rx + 8, y: ry + 10, width: 54, height: 22, rx: 3, fill: "#1D2B22" }, cena);
    G.amp = el("text", { x: rx + 35, y: ry + 26, "text-anchor": "middle", "class": "lcd-txt" }, cena, "6,0 A");
    el("rect", { x: rx + 6, y: ry + 40, width: 46, height: 14, rx: 2, fill: "#F5B82E" }, cena);
    el("text", { x: rx + 29, y: ry + 50, "text-anchor": "middle", textLength: 40, lengthAdjust: "spacingAndGlyphs", style: "font:700 7px Barlow,sans-serif;fill:#0B2233" }, cena, "RETIFICADOR");
    G.led = el("circle", { cx: rx + 60, cy: ry + 47, r: 4.5, fill: "#3FB58A" }, cena);
    // cabos: + para os ânodos, − para o duto
    el("path", { d: "M" + (rx + 18) + " " + (ry + 62) + " C " + (rx + 18) + " " + (G.solo + 30) + ", " + (ax + 14) + " " + (G.solo + 30) + ", " + (ax + 14) + " " + (G.y - 40), fill: "none", stroke: "#C0392B", "stroke-width": 2.4 }, cena);
    el("path", { d: "M" + (rx + 52) + " " + (ry + 62) + " C " + (rx + 60) + " " + (G.solo + 40) + ", " + (G.x0 + 10) + " " + (G.solo + 50) + ", " + (G.x0 + 14) + " " + (G.y - G.r), fill: "none", stroke: "#1B2730", "stroke-width": 2.4 }, cena);

    // trilhas da corrente pelo solo (invisíveis; as partículas andam por elas)
    var gT = el("g", { opacity: 0 }, cena);
    for (var t = 0; t < 14; t++) {
      var f = (t + .5) / 14, tx = G.x0 + 8 + f * (G.x1 - G.x0 - 16);
      var fundo = Math.min(H - 12, G.y + 40 + f * 70);
      trilhas.push({ f: f, path: el("path", { d: "M" + (ax + 14) + " " + (G.y + 30) + " Q " + ((ax + tx) / 2) + " " + fundo + " " + tx + " " + (G.y + G.r - 2) }, gT) });
    }
    trilhas.forEach(function(tr){ tr.len = tr.path.getTotalLength(); });
    G.part = el("g", {}, cena);

    // duto: brilho de proteção, tubo, ferrugem, sobreproteção, bolhas e lascas
    var N = compacto ? 24 : 46, sw = (G.x1 - G.x0) / N;
    var gBrilho = el("g", { filter: "url(#brilho)" }, cena);
    el("rect", { x: G.x0, y: G.y - G.r, width: G.x1 - G.x0, height: G.r * 2, rx: G.r, fill: "url(#aco)" }, cena);
    var gFer = el("g", {}, cena), gSob = el("g", {}, cena), gBol = el("g", {}, cena);
    el("ellipse", { cx: G.x1, cy: G.y, rx: 5, ry: G.r, fill: "#5E7584", stroke: "#3C4E5A", "stroke-width": 1.5 }, cena);
    for (var s = 0; s < N; s++) {
      var x = G.x0 + s * sw, seg = { f: (s + .5) / N };
      seg.brilho = el("rect", { x: x, y: G.y - G.r - 4, width: sw + .5, height: G.r * 2 + 8, fill: "#3FB58A", opacity: 0, "class": "sv" }, gBrilho);
      seg.fer = el("rect", { x: x, y: G.y - G.r + 1, width: sw + .6, height: G.r * 2 - 2, fill: "url(#ferrugem)", opacity: 0, "class": "sv" }, gFer);
      seg.sob = el("rect", { x: x, y: G.y - G.r + 1, width: sw + .6, height: G.r * 2 - 2, fill: "#A98BF5", opacity: 0, "class": "sv" }, gSob);
      seg.bolhas = el("g", { "class": "bolhas", opacity: 0 }, gBol);
      seg.lascas = el("g", { "class": "lascas", opacity: 0 }, gBol);
      if (s % 2 === 0) {
        for (var b = 0; b < 2; b++) el("circle", { cx: x + 3 + rnd() * (sw - 6), cy: G.y - G.r - 2, r: 1.6 + rnd() * 1.6, style: "animation-delay:" + (rnd() * 2).toFixed(2) + "s" }, seg.bolhas);
        el("rect", { x: x + rnd() * sw, y: G.y + G.r - 3, width: 3, height: 2.4, rx: .8, style: "animation-delay:" + (rnd() * 3).toFixed(2) + "s" }, seg.lascas);
      }
      segs.push(seg);
    }
    el("rect", { x: G.x0, y: G.y - G.r, width: G.x1 - G.x0, height: G.r * 2, rx: G.r, fill: "url(#sombra)" }, cena);

    // anotações à mão
    el("text", { x: Math.max(8, ax - 28), y: H - 14, "class": "anot" }, cena, "leito de ânodos");
    G.anotCorr = el("text", { x: G.x0 + (compacto ? 40 : 150), y: H - 14, "class": "anot" }, cena, "↖ corrente pelo solo");
    el("text", { x: G.x0 + (G.x1 - G.x0) * .5, y: G.y - G.r - 12, "text-anchor": "middle", "class": "anot" }, cena, "duto de aço enterrado");
    // régua
    el("text", { x: G.x0 + 4, y: G.y + G.r + 17, "class": "regua", style: "font-size:" + (12 * k) + "px" }, cena, "0 km");
    G.kmFim = el("text", { x: G.x1 - 4, y: G.y + G.r + 17, "text-anchor": "end", "class": "regua", style: "font-size:" + (12 * k) + "px" }, cena, est.ext + " km");

    // medidor (sonda) arrastável
    var sd = el("g", { "class": "sonda", tabindex: 0, role: "slider", "aria-label": "Medidor: arraste ao longo do duto para medir o potencial" }, cena);
    G.sonda = sd;
    var corpo = el("g", {}, null);
    G.sondaFio = el("path", { d: "", fill: "none", stroke: "#1B2730", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, sd);
    el("rect", { x: -3, y: G.solo - 16, width: 6, height: 18, fill: "#5E6D77" }, sd);
    el("rect", { x: -6, y: G.solo - 20, width: 12, height: 6, rx: 2, fill: "#F5B82E" }, sd);
    var mw = 74 * k, mh = 46 * k, my = G.solo - 22 - mh - 8;
    G.sondaCabo = el("path", { d: "", fill: "none", stroke: "#C0392B", "stroke-width": 1.6 }, sd);
    sd.appendChild(corpo); G.corpo = corpo; G.mw = mw; G.my = my; G.mh = mh;
    el("rect", { x: -mw / 2, y: my, width: mw, height: mh, rx: 9 * k, fill: "#F5B82E", stroke: "#C98F0B", "stroke-width": 1.5 }, corpo);
    el("rect", { x: -mw / 2 + 7 * k, y: my + 7 * k, width: mw - 14 * k, height: 22 * k, rx: 3, fill: "#1D2B22" }, corpo);
    G.sondaTxt = el("text", { x: 0, y: my + 23 * k, "text-anchor": "middle", "class": "lcd-txt", style: "font-size:" + (15 * k) + "px" }, corpo, "");
    G.sondaKm = el("text", { x: 0, y: my + mh - 6 * k, "text-anchor": "middle", style: "font:600 " + (9.5 * k) + "px Barlow,sans-serif;fill:#0B2233" }, corpo, "");
    G.dica = el("text", { x: 0, y: my - 8, "text-anchor": "middle", "class": "anot dica-arraste" }, corpo, "arraste o medidor ↔");

    atualiza();
  }

  /* ---------- Atualização ---------- */
  function atualiza(){
    var N = 120, prot = 0;
    for (var i = 0; i <= N; i++) if (estado(E(est.ext * i / N)) === "prot") prot++;
    var cob = Math.round(prot / (N + 1) * 100);

    segs.forEach(function(s){
      var m = E(est.ext * s.f), st = estado(m);
      s.fer.setAttribute("opacity", st === "corr" ? Math.min(1, Math.max(.35, (SIM.limProtecao - m) / .25)).toFixed(2) : 0);
      s.brilho.setAttribute("opacity", st === "prot" ? .55 : 0);
      s.sob.setAttribute("opacity", st === "sobre" ? .28 : 0);
      s.bolhas.setAttribute("opacity", st === "sobre" ? 1 : 0);
      s.lascas.setAttribute("opacity", st === "corr" ? 1 : 0);
    });
    G.amp.textContent = fmtN(est.I, 1) + " A";
    G.led.setAttribute("fill", est.I > 0 ? "#3FB58A" : "#E8684A");
    G.anotCorr.style.display = est.I > 0 ? "" : "none";
    G.kmFim.textContent = est.ext + " km";
    posicionaSonda();

    $("sim-i-val").textContent = fmtN(est.I, 1) + " A";
    slider.style.setProperty("--p", (est.I / 20 * 100) + "%");
    slider.setAttribute("aria-valuetext", fmtN(est.I, 1) + " ampères, " + cob + "% do duto protegido");
    $("sim-cob").textContent = cob + "%";
    $("sim-cob-barra").style.width = cob + "%";

    var mi = E(0), mf = E(est.ext), temCorr = mf < SIM.limProtecao, temSobre = mi > SIM.limSobre, caso, cls;
    if (est.I === 0) { caso = "desligado"; cls = "perigo"; }
    else if (temCorr && temSobre) { caso = "ambos"; cls = "perigo"; }
    else if (temCorr) { caso = "falta"; cls = "alerta"; }
    else if (temSobre) { caso = "sobra"; cls = "alerta"; }
    else { caso = "ok"; cls = "ok"; }
    $("sim-msg").className = "kato-dica " + cls;
    $("sim-msg-t").textContent = SIM.falas[caso][0];
    $("sim-msg-p").textContent = SIM.falas[caso][1];
    var selo = $("selo");
    if (caso === "ok" && selo.hidden) { selo.hidden = false; selo.classList.remove("bate"); void selo.offsetWidth; selo.classList.add("bate"); }
    if (caso !== "ok") selo.hidden = true;

    $("sim-ini").textContent = fmtV(mi);
    $("sim-fim").textContent = fmtV(mf);
    atualizaGrafico();

    var txt = "Olá! Usei o simulador do site (duto de " + est.ext + " km, revestimento " + SIM.revestimento[est.rev].nome + ") e quero dimensionar a proteção catódica do meu ativo.";
    $("sim-cta").href = "https://wa.me/" + SIM.whatsapp + "?text=" + encodeURIComponent(txt);
  }

  function posicionaSonda(){
    var x = G.x0 + 10 + est.sonda * (G.x1 - G.x0 - 20), km = est.ext * (x - G.x0) / (G.x1 - G.x0), m = E(km);
    G.sonda.setAttribute("transform", "translate(" + x.toFixed(1) + " 0)");
    // o corpo do medidor fica sempre dentro da cena; o cabo faz a curva até a haste
    var margem = G.mw / 2 + 8, dx = Math.min(G.W - margem, Math.max(margem, x)) - x;
    if (!G.dica || G.dica.style.display !== "none") margem = Math.max(margem, 95), dx = Math.min(G.W - margem, Math.max(margem, x)) - x;
    G.corpo.setAttribute("transform", "translate(" + dx.toFixed(1) + " 0)");
    G.sondaCabo.setAttribute("d", "M" + dx.toFixed(1) + " " + (G.my + G.mh) + " C " + dx.toFixed(1) + " " + (G.solo - 6) + ", 0 " + (G.my + G.mh) + ", 0 " + (G.solo - 20));
    G.sondaFio.setAttribute("d", "M0 " + G.solo + " L0 " + (G.y - G.r));
    G.sondaTxt.textContent = fmtV(m);
    G.sondaTxt.style.fill = { corr: "#FF9A7E", sobre: "#C9B5FF", prot: "#9BE38A" }[estado(m)];
    G.sondaKm.textContent = "a " + fmtN(km, km < 10 ? 1 : 0) + " km";
    G.sonda.setAttribute("aria-valuetext", fmtV(m) + " a " + fmtN(km, 1) + " km do retificador");
  }

  /* Arrastar o medidor */
  function xDaCena(clientX){
    var r = cena.getBoundingClientRect();
    return (clientX - r.left) / r.width * G.W;
  }
  var arrastando = false;
  function moveSonda(clientX){
    var x = xDaCena(clientX);
    est.sonda = Math.min(1, Math.max(0, (x - G.x0 - 10) / (G.x1 - G.x0 - 20)));
    G.dica.style.display = "none";
    posicionaSonda();
  }
  cena.addEventListener("pointerdown", function(e){
    if (xDaCena(e.clientX) < G.x0 - 20) return;
    arrastando = true; cena.setPointerCapture(e.pointerId); moveSonda(e.clientX);
  });
  cena.addEventListener("pointermove", function(e){ if (arrastando) moveSonda(e.clientX); });
  cena.addEventListener("pointerup", function(){ arrastando = false; });
  cena.addEventListener("pointercancel", function(){ arrastando = false; });
  cena.addEventListener("keydown", function(e){
    if (e.target !== G.sonda) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      est.sonda = Math.min(1, Math.max(0, est.sonda + (e.key === "ArrowRight" ? .05 : -.05)));
      G.dica.style.display = "none"; posicionaSonda();
    }
  });

  /* Partículas de corrente andando pelo solo */
  function animaParticulas(ts){
    var alvo = est.I > 0 ? Math.round(6 + est.I * 2.2) : 0;
    while (particulas.length < alvo) {
      // escolhe a trilha: mais corrente chega perto do retificador
      var r = SIM.revestimento[est.rev], pesos = trilhas.map(function(tr){ return Math.exp(-est.ext * tr.f / r.L); });
      var soma = pesos.reduce(function(a, b){ return a + b; }, 0), sorteio = Math.random() * soma, idx = 0;
      while (sorteio > pesos[idx] && idx < pesos.length - 1) { sorteio -= pesos[idx]; idx++; }
      particulas.push({ t: Math.random() * .3, tr: trilhas[idx], el: el("circle", { r: 2.6, fill: "#F5B82E", "class": "part" }, G.part) });
    }
    while (particulas.length > alvo) particulas.pop().el.remove();
    var vel = .0035 + est.I * .00025;
    particulas.forEach(function(p){
      p.t += vel;
      if (p.t >= 1) p.t = 0;
      var pt = p.tr.path.getPointAtLength(p.t * p.tr.len);
      p.el.setAttribute("cx", pt.x.toFixed(1)); p.el.setAttribute("cy", pt.y.toFixed(1));
      p.el.setAttribute("opacity", (Math.min(1, p.t * 6, (1 - p.t) * 6)).toFixed(2));
    });
    if (!reduz) requestAnimationFrame(animaParticulas);
  }

  /* ---------- Gráfico técnico (recolhido) ---------- */
  var graf = $("sim-graf");
  var X0 = 52, X1 = 466, Y0 = 14, Y1 = 214, MMIN = 0.3, MMAX = 1.7;
  function py(m){ return Y0 + (Math.min(Math.max(m, MMIN), MMAX) - MMIN) / (MMAX - MMIN) * (Y1 - Y0); }
  function px(x){ return X0 + x / est.ext * (X1 - X0); }
  function montaGrafico(){
    graf.innerHTML = "";
    el("rect", { x: X0, y: Y0, width: X1 - X0, height: py(SIM.limProtecao) - Y0, fill: "rgba(232,104,74,.13)" }, graf);
    el("rect", { x: X0, y: py(SIM.limProtecao), width: X1 - X0, height: py(SIM.limSobre) - py(SIM.limProtecao), fill: "rgba(63,181,138,.15)" }, graf);
    el("rect", { x: X0, y: py(SIM.limSobre), width: X1 - X0, height: Y1 - py(SIM.limSobre), fill: "rgba(169,139,245,.13)" }, graf);
    el("text", { x: X0 + 8, y: Y0 + 16, style: "font-size:12px;fill:#E8684A;font-weight:600" }, graf, "Corrosão ativa");
    el("text", { x: X1 - 8, y: py(SIM.limSobre) - 8, "text-anchor": "end", style: "font-size:12px;fill:#3FB58A;font-weight:600" }, graf, "Faixa protegida");
    el("text", { x: X1 - 8, y: Y1 - 8, "text-anchor": "end", style: "font-size:12px;fill:#A98BF5;font-weight:600" }, graf, "Sobreproteção");
    [0.4, 0.6, 0.85, 1.0, 1.2, 1.4, 1.6].forEach(function(m){
      var forte = (m === SIM.limProtecao || m === SIM.limSobre);
      el("line", { x1: X0, x2: X1, y1: py(m), y2: py(m), stroke: forte ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.07)", "stroke-dasharray": forte ? "4 4" : "" }, graf);
      el("text", { x: X0 - 6, y: py(m) + 4, "text-anchor": "end", style: "font-size:11px" }, graf, "−" + m.toFixed(2).replace(".", ","));
    });
    for (var i = 0; i <= 4; i++) {
      var km = est.ext * i / 4;
      el("text", { x: px(km), y: Y1 + 18, "text-anchor": i === 0 ? "start" : (i === 4 ? "end" : "middle"), style: "font-size:11px" }, graf, (km % 1 ? km.toFixed(1).replace(".", ",") : km) + " km");
    }
    el("text", { x: X0, y: 246, style: "font-size:11px" }, graf, "Distância do retificador");
    G.curva = el("path", { fill: "none", stroke: "#F5B82E", "stroke-width": 3, "stroke-linecap": "round" }, graf);
  }
  function atualizaGrafico(){
    if (!G.curva) return;
    var d = "";
    for (var i = 0; i <= 120; i++) { var x = est.ext * i / 120; d += (i ? "L" : "M") + px(x).toFixed(1) + " " + py(E(x)).toFixed(1); }
    G.curva.setAttribute("d", d);
  }

  /* ---------- Controles ---------- */
  slider.addEventListener("input", function(){ est.I = parseFloat(slider.value); atualiza(); });
  function grupo(id, chave, numero){
    var botoes = $(id).querySelectorAll("button");
    botoes.forEach(function(b){ b.addEventListener("click", function(){
      botoes.forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
      est[chave] = numero ? parseFloat(b.dataset.v) : b.dataset.v;
      if (chave === "ext") { var c = G.curva; montaGrafico(); }
      atualiza();
    });});
  }
  grupo("sim-rev", "rev"); grupo("sim-ext", "ext", true);

  var compactoAtual = null;
  function talvezRemonta(){
    var c = wrap.clientWidth < 620;
    if (c !== compactoAtual) { compactoAtual = c; montaCena(); }
  }
  window.addEventListener("resize", talvezRemonta);
  montaGrafico();
  talvezRemonta();
  requestAnimationFrame(animaParticulas);
})();

/* =====================================================================
   CALCULADORA DE RESISTIVIDADE DO SOLO (WENNER) — ρ = 2π × a × R
   ===================================================================== */
var WENNER = {
  whatsapp: "5522998103245",
  // Faixas de agressividade por resistividade (Ω·m). Referência usual de mercado.
  classes: [
    { max: 10,       nome: "Muito corrosivo",         cor: "#E8684A", frase: "Solo bem agressivo: o aço enterrado aqui corrói rápido se não tiver proteção." },
    { max: 20,       nome: "Corrosivo",               cor: "#EF8F43", frase: "Solo agressivo. A proteção catódica precisa ser planejada com cuidado." },
    { max: 50,       nome: "Moderadamente corrosivo", cor: "#F5B82E", frase: "Agressividade moderada. Vale avaliar a proteção catódica para o ativo." },
    { max: 100,      nome: "Levemente corrosivo",     cor: "#9CC46B", frase: "Solo pouco agressivo, mas o revestimento e a proteção ainda merecem atenção." },
    { max: Infinity, nome: "Pouco corrosivo",         cor: "#3FB58A", frase: "Solo de baixa agressividade. O engenheiro ainda considera outros fatores do local." }
  ]
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg", CHAVE = "testetech-wenner";
  var lista = $("leituras");
  if (!lista) return;
  var un = "m", ativa = 0, linhas = null;
  try { linhas = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (!Array.isArray(linhas) || !linhas.length) linhas = [{ a: "", R: "" }];

  function num(s){ var v = parseFloat(String(s).replace(",", ".")); return v > 0 && isFinite(v) ? v : null; }
  function rho(l){ var a = num(l.a), R = num(l.R); return a && R ? 2 * Math.PI * a * R : null; }
  function conv(r){ return un === "m" ? r : r * 100; }
  function unid(){ return un === "m" ? "Ω·m" : "Ω·cm"; }
  function fmt(v, casas){ return v.toLocaleString("pt-BR", { maximumFractionDigits: casas != null ? casas : (v < 10 ? 2 : 1) }); }
  function classe(r){ for (var i = 0; i < WENNER.classes.length; i++) if (r < WENNER.classes[i].max) return WENNER.classes[i]; }
  function salva(){ try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch (e) {} }
  function el(tag, attrs, pai, txt){
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (txt != null) n.textContent = txt;
    if (pai) pai.appendChild(n);
    return n;
  }

  /* Ilustração: hastes que se afastam conforme a distância digitada */
  var wsvg = $("wenner2"), SOLO = 72, CX = 260;
  var semente = 3;
  function rnd(){ semente = (semente * 9301 + 49297) % 233280; return semente / 233280; }
  function desenhaWenner(){
    var l = linhas[ativa] || {}, a = num(l.a), R = num(l.R);
    var s = a ? Math.min(140, Math.max(40, 28 + 34 * Math.log2(a + 1))) : 78;
    wsvg.innerHTML = ""; semente = 3;
    var d = el("defs", {}, wsvg), g = el("linearGradient", { id: "terra-w", x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    el("stop", { offset: 0, "stop-color": "#E2CFAE" }, g); el("stop", { offset: 1, "stop-color": "#B8916A" }, g);
    el("rect", { x: 0, y: 0, width: 520, height: SOLO, fill: "#F3F7F9" }, wsvg);
    el("rect", { x: 0, y: SOLO, width: 520, height: 230 - SOLO, fill: "url(#terra-w)" }, wsvg);
    for (var p = 0; p < 40; p++) el("ellipse", { cx: rnd() * 520, cy: SOLO + 10 + rnd() * 150, rx: 1.4 + rnd() * 3, ry: 1 + rnd() * 2, fill: rnd() > .5 ? "rgba(110,80,50,.3)" : "rgba(255,245,225,.5)" }, wsvg);
    el("rect", { x: 0, y: SOLO - 2, width: 520, height: 4, fill: "#7FA36B" }, wsvg);

    // alcance da medição
    var alc = 1.5 * s + 12, prof = Math.min(130, s * .95);
    el("path", { d: "M" + (CX - alc) + " " + SOLO + " A " + alc + " " + prof + " 0 0 0 " + (CX + alc) + " " + SOLO + "Z", fill: "rgba(245,184,46,.18)", stroke: "#D99A0F", "stroke-width": 1.5, "stroke-dasharray": "5 5" }, wsvg);
    el("text", { x: CX, y: Math.min(222, SOLO + prof + 22), "text-anchor": "middle", "class": "anot" }, wsvg, a ? "a medição alcança uns " + fmt(a, 1) + " m de profundidade" : "aqui aparece até onde a medição alcança");

    // hastes e fios
    var xs = [CX - 1.5 * s, CX - .5 * s, CX + .5 * s, CX + 1.5 * s], nomes = ["C1", "P1", "P2", "C2"];
    var saidas = [CX - 27, CX - 9, CX + 9, CX + 27];
    xs.forEach(function(x, i){
      el("path", { d: "M" + saidas[i] + " 48 C " + saidas[i] + " 62, " + x + " 52, " + x + " " + (SOLO - 8), fill: "none", stroke: i === 0 || i === 3 ? "#C0392B" : "#1B2730", "stroke-width": 1.6 }, wsvg);
      el("rect", { x: x - 3.5, y: SOLO - 10, width: 7, height: 48, rx: 2, fill: "#2E4A5C" }, wsvg);
      el("text", { x: x, y: SOLO + 54, "text-anchor": "middle", style: "font:600 11px Barlow,sans-serif;fill:#5b4632" }, wsvg, nomes[i]);
    });
    // medida "a"
    var yA = SOLO - 18;
    for (var j = 0; j < 3; j++) {
      el("line", { x1: xs[j] + 5, x2: xs[j + 1] - 5, y1: yA, y2: yA, stroke: "#6F8796", "stroke-width": 1 }, wsvg);
      el("text", { x: (xs[j] + xs[j + 1]) / 2, y: yA - 5, "text-anchor": "middle", "class": "anot", style: "font-size:17px" }, wsvg, a ? fmt(a, 1) + " m" : "a");
    }
    // terrômetro
    el("rect", { x: CX - 44, y: 4, width: 88, height: 46, rx: 9, fill: "#F5B82E", stroke: "#C98F0B", "stroke-width": 1.5 }, wsvg);
    el("rect", { x: CX - 36, y: 11, width: 72, height: 22, rx: 3, fill: "#1D2B22" }, wsvg);
    el("text", { x: CX, y: 27, "text-anchor": "middle", "class": "lcd-txt", style: "font-size:15px" }, wsvg, R ? fmt(R, 2) + " Ω" : "--- Ω");
    el("text", { x: CX, y: 45, "text-anchor": "middle", style: "font:700 7.5px Barlow,sans-serif;fill:#0B2233;letter-spacing:.06em" }, wsvg, "TERRÔMETRO");
  }

  function desenhaLinhas(){
    lista.innerHTML = "";
    linhas.forEach(function(l, i){
      var row = document.createElement("div");
      row.className = "leit" + (i === ativa ? " ativa" : "");
      row.innerHTML =
        '<label class="campo"><span class="sr">Distância entre hastes, leitura ' + (i + 1) + '</span><input inputmode="decimal" data-k="a" placeholder="ex.: 2" value="' + String(l.a).replace(/"/g, "") + '"><span class="un">m</span></label>' +
        '<label class="campo"><span class="sr">Valor no terrômetro, leitura ' + (i + 1) + '</span><input inputmode="decimal" data-k="R" placeholder="ex.: 8,5" value="' + String(l.R).replace(/"/g, "") + '"><span class="un">Ω</span></label>' +
        '<div class="rho"></div>' +
        '<button class="rm" type="button" aria-label="Remover leitura ' + (i + 1) + '"' + (linhas.length === 1 ? " hidden" : "") + '>×</button>';
      row.querySelectorAll("input").forEach(function(inp){
        inp.addEventListener("input", function(){ linhas[i][inp.dataset.k] = inp.value; ativa = i; marcaAtiva(); salva(); atualiza(); });
        inp.addEventListener("focus", function(){ if (ativa !== i) { ativa = i; marcaAtiva(); atualiza(); } });
      });
      row.querySelector(".rm").addEventListener("click", function(){
        linhas.splice(i, 1); ativa = Math.max(0, Math.min(ativa, linhas.length - 1)); salva(); desenhaLinhas(); atualiza();
      });
      lista.appendChild(row);
    });
  }
  function marcaAtiva(){ lista.querySelectorAll(".leit").forEach(function(r, i){ r.classList.toggle("ativa", i === ativa); }); }

  $("trilho").innerHTML = WENNER.classes.map(function(c){ return '<i style="background:' + c.cor + '"></i>'; }).join("");
  // posição no "termômetro": cada faixa ocupa 1/5, em escala logarítmica dentro dela
  function posicao(r){
    var lim = [1, 10, 20, 50, 100, 1000];
    for (var i = 0; i < 5; i++) {
      if (r < lim[i + 1] || i === 4) {
        var f = (Math.log(Math.max(r, lim[i])) - Math.log(lim[i])) / (Math.log(lim[i + 1]) - Math.log(lim[i]));
        return Math.min(99, (i + Math.min(1, Math.max(0, f))) * 20);
      }
    }
  }

  function atualiza(){
    lista.querySelectorAll(".leit").forEach(function(row, i){
      var r = rho(linhas[i]), cel = row.querySelector(".rho");
      if (r == null) { cel.className = "rho vazio"; cel.textContent = "—"; return; }
      var c = classe(r);
      cel.className = "rho";
      cel.innerHTML = fmt(conv(r)) + " " + unid() + '<small style="color:' + c.cor + '">' + c.nome + "</small>";
    });

    var idx = rho(linhas[ativa]) != null ? ativa : linhas.findIndex(function(l){ return rho(l) != null; });
    var pino = $("pino"), ver = $("veredito");
    if (idx < 0) {
      $("res-valor").textContent = "—";
      $("res-titulo").textContent = "Resultado";
      pino.hidden = true;
      ver.innerHTML = "<b>Esperando a primeira leitura</b><span>Digite a distância entre as hastes e o valor do terrômetro.</span>";
      $("res-formula").innerHTML = "ρ = 2π × a × R";
    } else {
      var l = linhas[idx], r = rho(l), c = classe(r), a = num(l.a);
      $("res-titulo").textContent = linhas.length > 1 ? "Leitura " + (idx + 1) + " · hastes a " + fmt(a) + " m" : "Resistividade do solo";
      $("res-valor").innerHTML = fmt(conv(r)) + "<small>" + unid() + "</small>";
      pino.hidden = false; pino.style.left = posicao(r) + "%";
      ver.innerHTML = '<b style="color:' + c.cor + '">' + c.nome + "</b><span>" + c.frase + "</span>";
      $("res-formula").innerHTML = "ρ = 2π × " + fmt(a) + " m × " + fmt(num(l.R)) + " Ω = <b>" + fmt(r) + " Ω·m</b>";
    }
    desenhaWenner();
    desenhaPerfil();
    $("enviar").href = "https://wa.me/" + WENNER.whatsapp + "?text=" + encodeURIComponent(texto(true));
  }

  function desenhaPerfil(){
    var svg = $("perfil");
    var pts = linhas.map(function(l){ return { a: num(l.a), r: rho(l) }; }).filter(function(p){ return p.r != null; })
      .sort(function(p, q){ return p.a - q.a; });
    var distintos = pts.filter(function(p, i){ return !i || p.a !== pts[i - 1].a; });
    if (distintos.length < 2) { svg.setAttribute("hidden", ""); return; }
    svg.removeAttribute("hidden"); svg.innerHTML = "";
    var X0 = 48, X1 = 404, Y0 = 26, Y1 = 136;
    var amax = distintos[distintos.length - 1].a, rmax = Math.max.apply(null, distintos.map(function(p){ return conv(p.r); })) * 1.18;
    function px(a){ return X0 + a / amax * (X1 - X0); }
    function py(v){ return Y1 - v / rmax * (Y1 - Y0); }
    el("text", { x: 12, y: 16, style: "font-weight:600;fill:#DCE5EA" }, svg, "Como o solo muda com a profundidade (" + unid() + ")");
    el("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: "rgba(255,255,255,.18)" }, svg);
    el("text", { x: X1, y: 164, "text-anchor": "end" }, svg, "Distância entre hastes (m)");
    var d = "";
    distintos.forEach(function(p, i){ d += (i ? "L" : "M") + px(p.a).toFixed(1) + " " + py(conv(p.r)).toFixed(1); });
    el("path", { d: d, fill: "none", stroke: "#F5B82E", "stroke-width": 2.5 }, svg);
    distintos.forEach(function(p){
      el("circle", { cx: px(p.a), cy: py(conv(p.r)), r: 5, fill: classe(p.r).cor }, svg);
      el("text", { x: px(p.a), y: py(conv(p.r)) - 10, "text-anchor": "middle", style: "fill:#fff;font-weight:600" }, svg, fmt(conv(p.r), 0));
      el("text", { x: px(p.a), y: Y1 + 15, "text-anchor": "middle" }, svg, fmt(p.a));
    });
  }

  function texto(paraWpp){
    var val = linhas.map(function(l){
      var r = rho(l); if (r == null) return null;
      return "• hastes a " + fmt(num(l.a)) + " m | terrômetro " + fmt(num(l.R)) + " Ω | ρ = " + fmt(conv(r)) + " " + unid() + " (" + classe(r).nome.toLowerCase() + ")";
    }).filter(Boolean);
    var cab = paraWpp ? "Olá! Fiz medições de resistividade do solo (método Wenner) pela calculadora do site e gostaria de ajuda para interpretar:" : "Resistividade do solo (método Wenner), ρ = 2π × a × R";
    return cab + "\n" + (val.length ? val.join("\n") : "(sem leituras ainda)") + (paraWpp ? "" : "\nCalculado na calculadora da TESTETECH ENGINEERING");
  }

  $("add-leit").addEventListener("click", function(){
    linhas.push({ a: "", R: "" }); ativa = linhas.length - 1; salva(); desenhaLinhas(); atualiza();
    var ultimos = lista.querySelectorAll(".leit"); ultimos[ultimos.length - 1].querySelector("input").focus();
  });
  $("unid").querySelectorAll("button").forEach(function(b){
    b.addEventListener("click", function(){
      un = b.dataset.u;
      $("unid").querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
      atualiza();
    });
  });
  $("copiar").addEventListener("click", function(){
    var btn = this, txt = texto(false);
    function ok(){ btn.textContent = "Copiado!"; setTimeout(function(){ btn.textContent = "Copiar resultados"; }, 2000); }
    function fallback(){ var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  });

  desenhaLinhas(); atualiza();
})();
