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
    bom:   { R0: 0.12, L: 40, nome: "bom",   nota: "Revestimento íntegro: a corrente alcança longas distâncias." },
    medio: { R0: 0.07, L: 15, nome: "médio", nota: "Revestimento com alguns anos de uso e pequenas falhas." },
    ruim:  { R0: 0.04, L: 6,  nome: "ruim",  nota: "Revestimento danificado: a corrente se perde perto do retificador." }
  },
  whatsapp: "5522998103245"
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var L = window.TT ? TT.t : function(s, v){ return v ? s.replace(/\{(\w+)\}/g, function(m, k){ return v[k]; }) : s; };
  var D = window.TT ? TT.dec : function(v, c){ return v.toFixed(c).replace(".", ","); };
  var COR = { corr: "#E8684A", prot: "#3FB58A", sobre: "#A98BF5" };
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var svg = $("sim2"), slider = $("sim-i");
  if (!svg) return;
  var est = { I: 6, rev: "medio", ext: 10, cursor: .92 };
  var G = {}, linhas = [], compactoAtual = null;

  function E(x){ var r = SIM.revestimento[est.rev]; return SIM.eNatural + est.I * r.R0 * Math.exp(-x / r.L); }
  function estado(m){ return m < SIM.limProtecao ? "corr" : (m > SIM.limSobre ? "sobre" : "prot"); }
  function n(v, c){ return D(v, c); }
  function fmtV(m){ return "−" + n(m, 2) + " V"; }
  function km(v){ return (v < 10 && v % 1 ? n(v, 1) : n(v, v % 1 ? 1 : 0)) + " km"; }
  function el(tag, attrs, pai, txt){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    if (pai) pai.appendChild(e);
    return e;
  }
  // ponto (km) onde o potencial cruza um valor, ou null se não cruza
  function cruza(alvo){
    var r = SIM.revestimento[est.rev], a = est.I * r.R0, d = alvo - SIM.eNatural;
    if (a <= 0 || d <= 0 || a <= d) return null;
    var x = -r.L * Math.log(d / a);
    return x > 0 && x < est.ext ? x : null;
  }

  /* ---------- Desenho ---------- */
  function monta(){
    var c = svg.parentNode.clientWidth < 640;
    var W = c ? 480 : 1000, H = c ? 520 : 470, f = c ? 1.4 : 1;
    G = { W: W, H: H, f: f, x0: c ? 132 : 210, x1: W - (c ? 18 : 34), solo: c ? 84 : 72, py: c ? 196 : 182, pr: c ? 12 : 11,
          gy0: c ? 300 : 292, gy1: H - (c ? 46 : 36), mmin: .4, mmax: 1.6 };
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = ""; linhas = [];
    var t = function(px){ return (px * f).toFixed(1) + "px"; };

    var defs = el("defs", {}, svg);
    var hach = el("pattern", { id: "hachura", width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: "#2E4A5C", "stroke-width": .7, opacity: .16 }, hach);
    G.grad = el("linearGradient", { id: "duto-cor", x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    var vol = el("linearGradient", { id: "duto-vol", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .45 }, vol);
    el("stop", { offset: .45, "stop-color": "#fff", "stop-opacity": 0 }, vol);
    el("stop", { offset: 1, "stop-color": "#0B2233", "stop-opacity": .28 }, vol);

    // ---- corte do terreno ----
    el("rect", { x: 0, y: G.solo, width: W, height: G.gy0 - 34 - G.solo, fill: "#E6EDF1" }, svg);
    el("rect", { x: 0, y: G.solo, width: W, height: G.gy0 - 34 - G.solo, fill: "url(#hachura)" }, svg);
    el("line", { x1: 0, x2: W, y1: G.solo, y2: G.solo, stroke: "#2E4A5C", "stroke-width": 1.6 }, svg);
    var sim = "";
    for (var hx = 6; hx < W; hx += 26) sim += "M" + hx + " " + (G.solo + 1) + " l-7 9 M" + (hx + 6) + " " + (G.solo + 1) + " l-7 9 M" + (hx + 12) + " " + (G.solo + 1) + " l-7 9 ";
    el("path", { d: sim, stroke: "#2E4A5C", "stroke-width": .9, opacity: .55 }, svg);
    if (!c) el("text", { x: W - 8, y: G.solo - 8, "text-anchor": "end", "class": "s2-mini", style: "font-size:" + t(11) }, svg, L("NÍVEL DO TERRENO"));

    // retificador (1)
    var rx = c ? 14 : 36, rw = c ? 72 : 78, rh = c ? 46 : 44, ry = G.solo - rh - 14;
    el("line", { x1: rx + rw / 2, x2: rx + rw / 2, y1: ry + rh, y2: G.solo, stroke: "#2E4A5C", "stroke-width": 1.4 }, svg);
    el("rect", { x: rx, y: ry, width: rw, height: rh, rx: 4, fill: "#fff", stroke: "#0B2233", "stroke-width": 1.6 }, svg);
    G.trI = el("text", { x: rx + rw / 2, y: ry + 26, "text-anchor": "middle", "class": "s2-num", style: "font-size:" + t(15) }, svg, "6,0 A");
    el("text", { x: rx + 9, y: ry + rh - 6, "class": "s2-mini", style: "font-size:" + t(10) + ";fill:#C0392B" }, svg, "+");
    el("text", { x: rx + rw - 9, y: ry + rh - 6, "text-anchor": "end", "class": "s2-mini", style: "font-size:" + t(11) }, svg, "−");
    G.led = el("circle", { cx: rx + rw - 9, cy: ry + 9, r: 3.2, fill: COR.prot }, svg);

    // leito de ânodos (2)
    var ax = rx + 10, ay = G.py - 34, aw = rw - 20, ah = 70;
    el("rect", { x: ax - 6, y: ay - 6, width: aw + 12, height: ah + 12, rx: 6, fill: "#D3DEE4", stroke: "#2E4A5C", "stroke-width": 1, "stroke-dasharray": "4 3" }, svg);
    [0, .5, 1].forEach(function(p){ el("rect", { x: ax + p * (aw - 8), y: ay, width: 8, height: ah, rx: 2, fill: "#2E4A5C" }, svg); });
    G.anodo = { x: ax + aw / 2, y: G.py };

    // cabos
    el("path", { d: "M" + (rx + 14) + " " + (ry + rh) + " V " + (G.solo + 14) + " H " + (ax + aw / 2) + " V " + (ay - 6), fill: "none", stroke: "#C0392B", "stroke-width": 1.5 }, svg);
    el("path", { d: "M" + (rx + rw - 14) + " " + (ry + rh) + " V " + (G.solo + 22) + " H " + (G.x0 + 14) + " V " + (G.py - G.pr), fill: "none", stroke: "#0B2233", "stroke-width": 1.5 }, svg);

    // linhas de corrente (do leito de ânodos ao duto)
    var gL = el("g", { "class": "s2-fluxo" }, svg);
    for (var i = 0; i < 9; i++) {
      var fr = (i + .5) / 9, tx = G.x0 + 14 + Math.pow(fr, 1.25) * (G.x1 - G.x0 - 28);
      var baixo = Math.min(G.gy0 - 42, G.py + 26 + fr * (G.gy0 - 60 - G.py));
      var p = el("path", { d: "M" + (ax + aw + 6) + " " + (G.py + 6) + " C " + (ax + aw + 40) + " " + baixo + ", " + (tx - 40) + " " + baixo + ", " + tx + " " + (G.py + G.pr + 1),
        fill: "none", stroke: "#D99A0F", "stroke-width": 1.2, "stroke-dasharray": "3 7" }, gL);
      linhas.push({ fr: (tx - G.x0) / (G.x1 - G.x0), el: p });
    }

    // duto (3)
    G.duto = el("rect", { x: G.x0, y: G.py - G.pr, width: G.x1 - G.x0, height: G.pr * 2, rx: G.pr, fill: "url(#duto-cor)" }, svg);
    el("rect", { x: G.x0, y: G.py - G.pr, width: G.x1 - G.x0, height: G.pr * 2, rx: G.pr, fill: "url(#duto-vol)", stroke: "#0B2233", "stroke-width": 1.2 }, svg);

    // chamadas numeradas
    function chamada(num, x, y, lx, ly){
      el("line", { x1: x, y1: y, x2: lx, y2: ly, stroke: "#0B2233", "stroke-width": .9 }, svg);
      el("circle", { cx: lx, cy: ly, r: 9 * Math.min(f, 1.25), fill: "#0B2233" }, svg);
      el("text", { x: lx, y: ly + 3.8 * Math.min(f, 1.25), "text-anchor": "middle", "class": "s2-chamada", style: "font-size:" + t(10.5) }, svg, num);
    }
    chamada("1", rx + rw, ry + 6, rx + rw + 22, ry - 8);
    chamada("2", ax + aw + 6, ay + ah, ax + aw + 26, ay + ah + 22);
    chamada("3", G.x0 + (G.x1 - G.x0) * .62, G.py - G.pr, G.x0 + (G.x1 - G.x0) * .62 + 18, G.py - G.pr - 26);

    // ---- régua de distância ----
    var ry2 = G.gy0 - 22;
    el("line", { x1: G.x0, x2: G.x1, y1: ry2, y2: ry2, stroke: "#6F8796", "stroke-width": 1 }, svg);
    G.regua = el("g", {}, svg);

    // ---- gráfico do potencial (mesma escala do duto) ----
    var gy = function(m){ return G.gy0 + (Math.min(Math.max(m, G.mmin), G.mmax) - G.mmin) / (G.mmax - G.mmin) * (G.gy1 - G.gy0); };
    G.gy = gy;
    el("rect", { x: G.x0, y: gy(SIM.limProtecao), width: G.x1 - G.x0, height: gy(SIM.limSobre) - gy(SIM.limProtecao), fill: "rgba(63,181,138,.13)" }, svg);
    [[SIM.limProtecao, "−" + n(SIM.limProtecao, 2) + " V  " + L("critério de proteção")], [SIM.limSobre, "−" + n(SIM.limSobre, 2) + " V  " + L("limite de sobreproteção")]].forEach(function(l){
      el("line", { x1: G.x0, x2: G.x1, y1: gy(l[0]), y2: gy(l[0]), stroke: "#3FB58A", "stroke-width": 1, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: G.x1 - 4, y: gy(l[0]) - 5, "text-anchor": "end", "class": "s2-mini s2-halo", style: "font-size:" + t(c ? 9.5 : 10.5) + ";fill:#2A9A72" }, svg, c ? l[1].split("  ")[0] : l[1]);
    });
    [.4, .8, 1.2, 1.6].forEach(function(m){
      el("line", { x1: G.x0 - 5, x2: G.x0, y1: gy(m), y2: gy(m), stroke: "#6F8796" }, svg);
      el("text", { x: G.x0 - 9, y: gy(m) + 4, "text-anchor": "end", "class": "s2-eixo", style: "font-size:" + t(11) }, svg, "−" + n(m, 1));
    });
    el("line", { x1: G.x0, x2: G.x0, y1: G.gy0, y2: G.gy1, stroke: "#6F8796" }, svg);
    el("line", { x1: G.x0, x2: G.x1, y1: G.gy1, y2: G.gy1, stroke: "#6F8796" }, svg);
    var ex = c ? 14 : G.x0 - 58;
    el("text", { x: ex, y: (G.gy0 + G.gy1) / 2, "text-anchor": "middle", transform: "rotate(-90 " + ex + " " + (G.gy0 + G.gy1) / 2 + ")", "class": "s2-mini", style: "font-size:" + t(10.5) }, svg, L("POTENCIAL (V Cu/CuSO₄)"));
    el("text", { x: G.x0, y: G.gy1 + 22 * Math.min(f, 1.2), "class": "s2-mini", style: "font-size:" + t(10.5) }, svg, L("DISTÂNCIA DO PONTO DE DRENAGEM"));
    G.curva = el("path", { fill: "none", stroke: "#0B2233", "stroke-width": 2.4, "stroke-linejoin": "round" }, svg);

    // ---- cursor de leitura ----
    G.cur = el("g", { "class": "s2-cursor" }, svg);
    el("line", { x1: 0, x2: 0, y1: G.solo + 4, y2: G.gy1, stroke: "#0B2233", "stroke-width": 1, "stroke-dasharray": "2 3" }, G.cur);
    G.curDuto = el("circle", { cx: 0, cy: G.py, r: 4.5, fill: "#fff", stroke: "#0B2233", "stroke-width": 1.6 }, G.cur);
    G.curPt = el("circle", { cx: 0, cy: 0, r: 5, fill: "#F5B82E", stroke: "#0B2233", "stroke-width": 1.6 }, G.cur);
    G.curBox = el("g", {}, G.cur);
    var bw = c ? 170 : 150, bh = c ? 54 : 40;
    G.bw = bw;
    el("rect", { x: -bw / 2, y: 6, width: bw, height: bh, rx: 6, fill: "#0B2233" }, G.curBox);
    G.curV = el("text", { x: 0, y: 6 + bh * .47, "text-anchor": "middle", "class": "s2-num", style: "font-size:" + t(15) + ";fill:#fff" }, G.curBox, "");
    G.curK = el("text", { x: 0, y: 6 + bh * .85, "text-anchor": "middle", "class": "s2-mini", style: "font-size:" + t(10) + ";fill:#A9BAC5" }, G.curBox, "");

    atualiza();
  }

  /* ---------- Atualização ---------- */
  function atualiza(){
    // cor do duto acompanhando o potencial
    G.grad.innerHTML = "";
    var prot = 0, A = 80;
    for (var i = 0; i <= A; i++) {
      var m = E(est.ext * i / A), st = estado(m);
      if (st === "prot") prot++;
      el("stop", { offset: (i / A).toFixed(4), "stop-color": COR[st] }, G.grad);
    }
    var cob = Math.round(prot / (A + 1) * 100);

    // curva do gráfico
    var d = "";
    for (var j = 0; j <= 160; j++) { var x = est.ext * j / 160; d += (j ? "L" : "M") + (G.x0 + j / 160 * (G.x1 - G.x0)).toFixed(1) + " " + G.gy(E(x)).toFixed(1); }
    G.curva.setAttribute("d", d);

    // régua
    G.regua.innerHTML = "";
    for (var k = 0; k <= 4; k++) {
      var xx = G.x0 + k / 4 * (G.x1 - G.x0);
      el("line", { x1: xx, x2: xx, y1: G.gy0 - 26, y2: G.gy0 - 18, stroke: "#6F8796" }, G.regua);
      el("text", { x: xx, y: G.gy0 - 30, "text-anchor": k === 0 ? "start" : (k === 4 ? "end" : "middle"), "class": "s2-eixo", style: "font-size:" + (11 * G.f).toFixed(1) + "px" }, G.regua, km(est.ext * k / 4));
    }

    // linhas de corrente: intensidade cai com a distância
    var r = SIM.revestimento[est.rev];
    linhas.forEach(function(l){
      var o = est.I > 0 ? Math.min(.95, .15 + est.I * r.R0 * Math.exp(-est.ext * l.fr / r.L) * 1.6) : 0;
      l.el.setAttribute("opacity", o.toFixed(2));
    });
    svg.style.setProperty("--fluxo", (2.4 - est.I / 20 * 1.8).toFixed(2) + "s");
    svg.classList.toggle("parado", est.I === 0 || reduz);

    G.trI.textContent = n(est.I, 1) + " A";
    G.led.setAttribute("fill", est.I > 0 ? COR.prot : COR.corr);
    posCursor();

    // indicadores
    var mi = E(0), mf = E(est.ext);
    $("k-i").textContent = n(est.I, 1) + " A";
    $("sim-cob").textContent = cob + "%";
    $("k-fim").textContent = fmtV(mf);
    $("k-fim").style.color = COR[estado(mf)];
    $("sim-i-val").textContent = n(est.I, 1) + " A";
    slider.style.setProperty("--p", (est.I / 20 * 100) + "%");
    slider.setAttribute("aria-valuetext", L("{i} ampères, {p}% do duto protegido", { i: n(est.I, 1), p: cob }));
    $("rev-nota").textContent = L(r.nota);

    // diagnóstico com números
    var xc = cruza(SIM.limProtecao), xs = cruza(SIM.limSobre), corrFim = mf < SIM.limProtecao, sobIni = mi > SIM.limSobre;
    var tit, txt, cls;
    if (est.I === 0) { cls = "perigo"; tit = L("Sistema desligado."); txt = L("Todo o duto está abaixo do critério de proteção e sujeito à corrosão."); }
    else if (corrFim && sobIni) {
      cls = "perigo"; tit = L("Um único ponto de drenagem não atende.");
      txt = L("Os primeiros {a} ficam sobreprotegidos e os últimos {b} ficam abaixo de −0,85 V. A solução de projeto é adicionar pontos de injeção ou recuperar o revestimento.", { a: km(xs), b: km(est.ext - (xc != null ? xc : 0)) });
    }
    else if (corrFim) { cls = "alerta"; tit = L("Proteção incompleta."); txt = xc != null ? L("Os últimos {a} do duto ficam abaixo de −0,85 V. Aumente a corrente do retificador.", { a: km(est.ext - xc) }) : L("O duto inteiro fica abaixo de −0,85 V. Aumente a corrente do retificador."); }
    else if (sobIni) { cls = "alerta"; tit = L("Sobreproteção."); txt = L("Os primeiros {a} passam de −1,20 V, com risco de descolamento do revestimento. Reduza a corrente.", { a: km(xs) }); }
    else { cls = "ok"; tit = L("Duto 100% protegido."); txt = L("O potencial fica entre −0,85 V e −1,20 V em toda a extensão, de {a} a {b}.", { a: fmtV(mi), b: fmtV(mf) }); }
    $("sim-msg").className = "sim2-status " + cls;
    $("sim-msg-t").textContent = tit;
    $("sim-msg-p").textContent = txt;

    var msg = L("Olá! Usei o simulador do site (duto de {km} km, revestimento {rev}) e quero dimensionar a proteção catódica do meu ativo.", { km: est.ext, rev: L(r.nome) });
    $("sim-cta").href = "https://wa.me/" + SIM.whatsapp + "?text=" + encodeURIComponent(msg);
  }

  function posCursor(){
    var x = G.x0 + est.cursor * (G.x1 - G.x0), kmx = est.ext * est.cursor, m = E(kmx);
    G.cur.setAttribute("transform", "translate(" + x.toFixed(1) + " 0)");
    G.curPt.setAttribute("cy", G.gy(m).toFixed(1));
    G.curPt.setAttribute("fill", COR[estado(m)]);
    var lim = G.bw / 2 + 4, dx = Math.min(G.W - lim, Math.max(lim, x)) - x;
    G.curBox.setAttribute("transform", "translate(" + dx.toFixed(1) + " 0)");
    G.curV.textContent = fmtV(m);
    G.curK.textContent = G.W < 700 ? L("a {km}", { km: km(kmx) }) : L("a {km} do retificador", { km: km(kmx) });
  }

  /* Cursor: mouse, dedo e teclado */
  function moveCursor(clientX){
    var r = svg.getBoundingClientRect(), x = (clientX - r.left) / r.width * G.W;
    est.cursor = Math.min(1, Math.max(0, (x - G.x0) / (G.x1 - G.x0)));
    posCursor();
  }
  var tocando = false;
  svg.addEventListener("pointermove", function(e){ if (e.pointerType === "mouse" || tocando) moveCursor(e.clientX); });
  svg.addEventListener("pointerdown", function(e){ tocando = true; moveCursor(e.clientX); });
  window.addEventListener("pointerup", function(){ tocando = false; });
  svg.addEventListener("keydown", function(e){
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    est.cursor = Math.min(1, Math.max(0, est.cursor + (e.key === "ArrowRight" ? .04 : -.04)));
    posCursor();
  });

  /* Controles */
  slider.addEventListener("input", function(){ est.I = parseFloat(slider.value); atualiza(); });
  function grupo(id, chave, numero){
    var botoes = $(id).querySelectorAll("button");
    botoes.forEach(function(b){ b.addEventListener("click", function(){
      botoes.forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
      est[chave] = numero ? parseFloat(b.dataset.v) : b.dataset.v;
      atualiza();
    });});
  }
  grupo("sim-rev", "rev"); grupo("sim-ext", "ext", true);

  function talvezRemonta(){
    var c = svg.parentNode.clientWidth < 640;
    if (c !== compactoAtual) { compactoAtual = c; monta(); }
  }
  window.addEventListener("resize", talvezRemonta);
  talvezRemonta();
})();

/* =====================================================================
   CALCULADORA DE RESISTIVIDADE DO SOLO (WENNER) — ρ = 2π × a × R
   ===================================================================== */
var WENNER = {
  whatsapp: "5522998103245",
  // Faixas de agressividade por resistividade (Ω·m). Referência usual de mercado.
  classes: [
    { max: 10,       nome: "Muito corrosivo",         curto: "Muito corrosivo", cor: "#E8684A", nivel: "perigo", frase: "Solo bem agressivo: o aço enterrado tende a corroer rápido sem proteção catódica." },
    { max: 20,       nome: "Corrosivo",               curto: "Corrosivo",       cor: "#EF8F43", nivel: "perigo", frase: "Solo agressivo. A proteção catódica precisa ser planejada com cuidado." },
    { max: 50,       nome: "Moderadamente corrosivo", curto: "Moderado",        cor: "#E5A41C", nivel: "alerta", frase: "Agressividade moderada. Vale avaliar a proteção catódica para o ativo." },
    { max: 100,      nome: "Levemente corrosivo",     curto: "Leve",            cor: "#9CC46B", nivel: "ok",     frase: "Solo pouco agressivo, mas o revestimento e a proteção ainda merecem atenção." },
    { max: Infinity, nome: "Pouco corrosivo",         curto: "Pouco corrosivo", cor: "#3FB58A", nivel: "ok",     frase: "Solo de baixa agressividade. O engenheiro ainda considera outros fatores do local." }
  ]
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg", CHAVE = "testetech-wenner";
  var lista = $("leituras"), svg = $("w2");
  if (!lista || !svg) return;
  var L = window.TT ? TT.t : function(s, v){ return v ? s.replace(/\{(\w+)\}/g, function(m, k){ return v[k]; }) : s; };
  var D = window.TT ? TT.dec : function(v, c){ return v.toFixed(c).replace(".", ","); };
  WENNER.classes.forEach(function(c){ c.nome = L(c.nome); c.curto = L(c.curto); c.frase = L(c.frase); });
  var un = "m", ativa = 0, linhas = null, G = {}, compactoAtual = null;
  try { linhas = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (!Array.isArray(linhas) || !linhas.length) linhas = [{ a: "", R: "" }];

  function num(s){ var v = parseFloat(String(s).replace(",", ".")); return v > 0 && isFinite(v) ? v : null; }
  function rho(l){ var a = num(l.a), R = num(l.R); return a && R ? 2 * Math.PI * a * R : null; }
  function conv(r){ return un === "m" ? r : r * 100; }
  function unid(){ return un === "m" ? "Ω·m" : "Ω·cm"; }
  function fmt(v, casas){ var o = { maximumFractionDigits: casas != null ? casas : (v < 10 ? 2 : 1) }; return window.TT ? TT.loc(v, o) : v.toLocaleString("pt-BR", o); }
  function classe(r){ for (var i = 0; i < WENNER.classes.length; i++) if (r < WENNER.classes[i].max) return WENNER.classes[i]; }
  function salva(){ try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch (e) {} }
  function el(tag, attrs, pai, txt){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (txt != null) e.textContent = txt;
    if (pai) pai.appendChild(e);
    return e;
  }

  $("w-legenda-faixas").outerHTML = WENNER.classes.map(function(c){
    return '<span><i style="background:' + c.cor + '"></i>' + c.curto + "</span>";
  }).join("");

  /* ---------- Desenho: corte do arranjo + perfil ---------- */
  function monta(){
    var c = svg.parentNode.clientWidth < 640;
    var W = c ? 480 : 1000, H = c ? 560 : 500, f = c ? 1.4 : 1;
    G = { c: c, W: W, H: H, f: f, solo: c ? 92 : 86, cx: W / 2, corte: c ? 262 : 240,
          gx0: c ? 64 : 120, gx1: W - (c ? 18 : 150), gy0: c ? 304 : 282, gy1: H - (c ? 62 : 52) };
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    desenha();
  }
  function t(px){ return (px * G.f).toFixed(1) + "px"; }

  function desenha(){
    svg.innerHTML = "";
    var W = G.W, c = G.c;
    var defs = el("defs", {}, svg);
    var hach = el("pattern", { id: "hachura-w", width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: "#2E4A5C", "stroke-width": .7, opacity: .16 }, hach);
    var seta = el("marker", { id: "seta-w", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0 1 L9 5 L0 9", fill: "none", stroke: "#4F6474", "stroke-width": 1.4 }, seta);

    var l = linhas[ativa] || {}, a = num(l.a), R = num(l.R);

    // ---- corte do terreno ----
    el("rect", { x: 0, y: G.solo, width: W, height: G.corte - G.solo, fill: "#E6EDF1" }, svg);
    el("rect", { x: 0, y: G.solo, width: W, height: G.corte - G.solo, fill: "url(#hachura-w)" }, svg);
    el("line", { x1: 0, x2: W, y1: G.solo, y2: G.solo, stroke: "#2E4A5C", "stroke-width": 1.6 }, svg);
    var sim = "";
    for (var hx = 6; hx < W; hx += 26) sim += "M" + hx + " " + (G.solo + 1) + " l-7 9 M" + (hx + 6) + " " + (G.solo + 1) + " l-7 9 M" + (hx + 12) + " " + (G.solo + 1) + " l-7 9 ";
    el("path", { d: sim, stroke: "#2E4A5C", "stroke-width": .9, opacity: .55 }, svg);
    if (!c) el("text", { x: W - 8, y: G.solo - 8, "text-anchor": "end", "class": "s2-mini", style: "font-size:" + t(11) }, svg, L("NÍVEL DO TERRENO"));

    // espaçamento visual (escala logarítmica para caber de 0,5 m a 64 m)
    var sMax = c ? 132 : 190, sMin = c ? 46 : 70;
    var s = a ? Math.min(sMax, Math.max(sMin, sMin + (sMax - sMin) * Math.log2(a + 1) / 6)) : (sMin + sMax) / 2;
    var xs = [G.cx - 1.5 * s, G.cx - .5 * s, G.cx + .5 * s, G.cx + 1.5 * s];

    // volume investigado
    var alc = 1.5 * s + 10, prof = Math.min(G.corte - G.solo - 40, s * .78);
    el("path", { d: "M" + (G.cx - alc) + " " + G.solo + " A " + alc + " " + prof + " 0 0 0 " + (G.cx + alc) + " " + G.solo + "Z", fill: "rgba(245,184,46,.13)", stroke: "#D99A0F", "stroke-width": 1.2, "stroke-dasharray": "5 4" }, svg);
    // cota vertical da profundidade, na lateral, com linha de chamada saindo do fundo do volume
    var xp = Math.min(W - (c ? 40 : 70), G.cx + alc + (c ? 16 : 34)), yf = G.solo + prof;
    el("line", { x1: G.cx, x2: xp + 6, y1: yf, y2: yf, stroke: "#4F6474", "stroke-width": .8, "stroke-dasharray": "2 3" }, svg);
    el("line", { x1: xp, x2: xp, y1: G.solo + 2, y2: yf - 1, stroke: "#4F6474", "stroke-width": 1, "marker-start": "url(#seta-w)", "marker-end": "url(#seta-w)" }, svg);
    el("text", { x: xp + 7, y: G.solo + prof / 2 + 4, "class": "s2-mini s2-halo-w", style: "font-size:" + t(10.5) }, svg, a ? "≈ " + fmt(a, 1) + " m" : "≈ a");
    if (!c) el("text", { x: xp + 7, y: G.solo + prof / 2 + 18, "class": "s2-eixo s2-halo-w", style: "font-size:" + t(10) }, svg, L("profundidade investigada"));

    // terrômetro (1)
    var tw = c ? 96 : 112, th = 46, tx = G.cx - tw / 2, ty = G.solo - th - 26;
    el("rect", { x: tx, y: ty, width: tw, height: th, rx: 4, fill: "#fff", stroke: "#0B2233", "stroke-width": 1.6 }, svg);
    el("text", { x: G.cx, y: ty + 27, "text-anchor": "middle", "class": "s2-num", style: "font-size:" + t(15) }, svg, R ? fmt(R, 2) + " Ω" : "— Ω");
    el("text", { x: G.cx, y: ty + th - 6, "text-anchor": "middle", "class": "s2-mini", style: "font-size:" + t(8.5) }, svg, L("TERRÔMETRO"));
    // cabos e eletrodos (2: corrente, 3: potencial)
    var saidas = [tx + 10, tx + tw * .36, tx + tw * .64, tx + tw - 10], nomes = ["C1", "P1", "P2", "C2"];
    xs.forEach(function(x, i){
      var corrente = i === 0 || i === 3;
      el("path", { d: "M" + saidas[i] + " " + (ty + th) + " V " + (G.solo - 12 - (corrente ? 0 : 6)) + " H " + x + " V " + (G.solo - 10), fill: "none", stroke: corrente ? "#C0392B" : "#0B2233", "stroke-width": 1.4 }, svg);
      el("rect", { x: x - 3, y: G.solo - 10, width: 6, height: 52, rx: 1.5, fill: "#2E4A5C" }, svg);
      el("text", { x: x + (i < 2 ? -9 : 9), y: G.solo + 28, "text-anchor": i < 2 ? "end" : "start", "class": "s2-mini", style: "font-size:" + t(10.5) + ";fill:#0B2233" }, svg, nomes[i]);
    });
    // cotas de espaçamento (estilo desenho técnico)
    var yc = G.solo + 60;
    xs.forEach(function(x){ el("line", { x1: x, x2: x, y1: G.solo + 44, y2: yc + 6, stroke: "#4F6474", "stroke-width": .8 }, svg); });
    for (var j = 0; j < 3; j++) {
      el("line", { x1: xs[j] + 1, x2: xs[j + 1] - 1, y1: yc, y2: yc, stroke: "#4F6474", "stroke-width": 1, "marker-start": "url(#seta-w)", "marker-end": "url(#seta-w)" }, svg);
      el("text", { x: (xs[j] + xs[j + 1]) / 2, y: yc - 5, "text-anchor": "middle", "class": "s2-eixo s2-halo-w", style: "font-size:" + t(11) }, svg, a ? (c ? fmt(a, 1) + " m" : "a = " + fmt(a, 1) + " m") : "a");
    }
    // chamadas numeradas
    function chamada(num, x, y, lx, ly){
      var k = Math.min(G.f, 1.25);
      el("line", { x1: x, y1: y, x2: lx, y2: ly, stroke: "#0B2233", "stroke-width": .9 }, svg);
      el("circle", { cx: lx, cy: ly, r: 9 * k, fill: "#0B2233" }, svg);
      el("text", { x: lx, y: ly + 3.8 * k, "text-anchor": "middle", "class": "s2-chamada", style: "font-size:" + t(10.5) }, svg, num);
    }
    chamada("1", tx + tw, ty + 6, tx + tw + 22, ty - 8);
    chamada("2", xs[0] + 3, G.solo + 40, xs[0] + 20, G.solo + 92);
    chamada("3", xs[1] + 3, G.solo + 40, xs[1] + 20, G.solo + 92);

    desenhaPerfil();
  }

  /* Perfil: resistividade × espaçamento, sobre as faixas de agressividade (escala log) */
  function desenhaPerfil(){
    var x0 = G.gx0, x1 = G.gx1, y0 = G.gy0, y1 = G.gy1, c = G.c;
    var RMIN = 1, RMAX = 1000;
    var gy = function(r){ var v = Math.min(Math.max(r, RMIN), RMAX); return y1 - (Math.log10(v) - Math.log10(RMIN)) / (Math.log10(RMAX) - Math.log10(RMIN)) * (y1 - y0); };
    var lim = [RMIN, 10, 20, 50, 100, RMAX];
    WENNER.classes.forEach(function(cl, i){
      el("rect", { x: x0, y: gy(lim[i + 1]), width: x1 - x0, height: gy(lim[i]) - gy(lim[i + 1]), fill: cl.cor, opacity: .11 }, svg);
      if (!c) el("text", { x: x1 + 10, y: (gy(lim[i]) + gy(lim[i + 1])) / 2 + 4, "class": "s2-mini", style: "font-size:" + t(10) + ";fill:" + cl.cor }, svg, cl.curto.toUpperCase());
    });
    [1, 10, 100, 1000].forEach(function(r){
      el("line", { x1: x0 - 5, x2: x0, y1: gy(r), y2: gy(r), stroke: "#6F8796" }, svg);
      el("text", { x: x0 - 9, y: gy(r) + 4, "text-anchor": "end", "class": "s2-eixo", style: "font-size:" + t(11) }, svg, fmt(conv(r), 0));
    });
    el("line", { x1: x0, x2: x0, y1: y0, y2: y1, stroke: "#6F8796" }, svg);
    el("line", { x1: x0, x2: x1, y1: y1, y2: y1, stroke: "#6F8796" }, svg);
    var ex = c ? 14 : x0 - 62;
    el("text", { x: ex, y: (y0 + y1) / 2, "text-anchor": "middle", transform: "rotate(-90 " + ex + " " + (y0 + y1) / 2 + ")", "class": "s2-mini", style: "font-size:" + t(10.5) }, svg, L("RESISTIVIDADE") + " (" + unid().toUpperCase() + ")");
    el("text", { x: x0, y: y1 + 38 * Math.min(G.f, 1.2), "class": "s2-mini", style: "font-size:" + t(10.5) }, svg, L("ESPAÇAMENTO ENTRE ELETRODOS (m)"));

    var pts = linhas.map(function(l, i){ return { i: i, a: num(l.a), r: rho(l) }; }).filter(function(p){ return p.r != null; })
      .sort(function(p, q){ return p.a - q.a; });
    if (!pts.length) {
      el("text", { x: (x0 + x1) / 2, y: (y0 + y1) / 2, "text-anchor": "middle", "class": "s2-eixo", style: "font-size:" + t(13) }, svg, L("Preencha uma leitura para ver o perfil do solo"));
      return;
    }
    // eixo x com folga e marcas "redondas"
    var amax = pts[pts.length - 1].a, passo = [.5, 1, 2, 5, 10, 20, 50].find(function(p){ return amax / p <= 5; }) || 100;
    var xmax = Math.max(passo, Math.ceil(amax * 1.15 / passo) * passo);
    var gx = function(a){ return x0 + a / xmax * (x1 - x0); };
    for (var m = 0; m <= xmax + 1e-9; m += passo) {
      el("line", { x1: gx(m), x2: gx(m), y1: y1, y2: y1 + 5, stroke: "#6F8796" }, svg);
      el("text", { x: gx(m), y: y1 + (c ? 0 : 0) + 17, "text-anchor": m === 0 ? "start" : "middle", "class": "s2-eixo", style: "font-size:" + t(11) + (m === 0 ? ";display:none" : "") }, svg, fmt(m, 1));
    }
    if (pts.length > 1) {
      var d = "";
      pts.forEach(function(p, k){ d += (k ? "L" : "M") + gx(p.a).toFixed(1) + " " + gy(p.r).toFixed(1); });
      el("path", { d: d, fill: "none", stroke: "#0B2233", "stroke-width": 2, "stroke-linejoin": "round" }, svg);
    }
    pts.forEach(function(p){
      var at = p.i === ativa, cl = classe(p.r);
      if (at) el("circle", { cx: gx(p.a), cy: gy(p.r), r: 10, fill: "none", stroke: cl.cor, "stroke-width": 1.5, opacity: .6 }, svg);
      el("circle", { cx: gx(p.a), cy: gy(p.r), r: at ? 6 : 4.5, fill: cl.cor, stroke: "#0B2233", "stroke-width": 1.4 }, svg);
      el("text", { x: gx(p.a), y: gy(p.r) - 12, "text-anchor": "middle", "class": "s2-num s2-halo-w", style: "font-size:" + t(12) }, svg, fmt(conv(p.r), 0));
    });
  }

  /* ---------- Tabela de leituras ---------- */
  function desenhaLinhas(){
    lista.innerHTML = "";
    linhas.forEach(function(l, i){
      var row = document.createElement("div");
      row.className = "leit" + (i === ativa ? " ativa" : "");
      row.innerHTML =
        '<label class="campo"><span class="sr">' + L("Espaçamento da leitura {n}", { n: i + 1 }) + '</span><input inputmode="decimal" data-k="a" placeholder="' + L("ex.: 2") + '" value="' + String(l.a).replace(/"/g, "") + '"><span class="un">m</span></label>' +
        '<label class="campo"><span class="sr">' + L("Resistência da leitura {n}", { n: i + 1 }) + '</span><input inputmode="decimal" data-k="R" placeholder="' + L("ex.: 8,5") + '" value="' + String(l.R).replace(/"/g, "") + '"><span class="un">Ω</span></label>' +
        '<div class="rho"></div>' +
        '<button class="rm" type="button" aria-label="' + L("Remover leitura {n}", { n: i + 1 }) + '"' + (linhas.length === 1 ? " hidden" : "") + '>×</button>';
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

  function atualiza(){
    lista.querySelectorAll(".leit").forEach(function(row, i){
      var r = rho(linhas[i]), cel = row.querySelector(".rho");
      if (r == null) { cel.className = "rho vazio"; cel.textContent = "—"; return; }
      var cl = classe(r);
      cel.className = "rho";
      cel.innerHTML = fmt(conv(r)) + " " + unid() + '<small style="color:' + cl.cor + '">' + cl.nome + "</small>";
    });

    var validas = linhas.filter(function(l){ return rho(l) != null; }).length;
    var idx = rho(linhas[ativa]) != null ? ativa : linhas.findIndex(function(l){ return rho(l) != null; });
    $("w-n").textContent = validas;
    var st = $("w-status");
    if (idx < 0) {
      $("w-rho").textContent = "—"; $("w-rho").style.color = "";
      $("w-prof").textContent = "—";
      st.className = "sim2-status";
      $("w-t").textContent = L("Aguardando leitura.");
      $("w-p").textContent = L("Informe o espaçamento (a) e a resistência (R) lida no terrômetro.");
    } else {
      var l = linhas[idx], r = rho(l), cl = classe(r), a = num(l.a);
      $("w-rho").innerHTML = fmt(conv(r)) + '<small> ' + unid() + "</small>";
      $("w-rho").style.color = cl.cor;
      $("w-prof").textContent = "≈ " + fmt(a, 1) + " m";
      st.className = "sim2-status " + cl.nivel;
      $("w-t").textContent = cl.nome + ".";
      $("w-p").textContent = L("{rho} com espaçamento de {a} m", { rho: fmt(conv(r)) + " " + unid(), a: fmt(a, 1) }) + (linhas.length > 1 ? " " + L("(leitura {n})", { n: idx + 1 }) : "") + ". " + cl.frase;
    }
    desenha();
    $("enviar").href = "https://wa.me/" + WENNER.whatsapp + "?text=" + encodeURIComponent(texto(true));
  }

  function texto(paraWpp){
    var val = linhas.map(function(l){
      var r = rho(l); if (r == null) return null;
      return "• a = " + fmt(num(l.a)) + " m | R = " + fmt(num(l.R)) + " Ω | ρ = " + fmt(conv(r)) + " " + unid() + " (" + classe(r).nome.toLowerCase() + ")";
    }).filter(Boolean);
    var cab = paraWpp ? L("Olá! Fiz medições de resistividade do solo (método Wenner) pela calculadora do site e gostaria de ajuda para interpretar:") : L("Resistividade do solo (método Wenner), ρ = 2π × a × R");
    return cab + "\n" + (val.length ? val.join("\n") : L("(sem leituras ainda)")) + (paraWpp ? "" : "\n" + L("Calculado na calculadora da TESTETECH ENGINEERING"));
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
    function ok(){ btn.textContent = L("Copiado!"); setTimeout(function(){ btn.textContent = L("Copiar resultados"); }, 2000); }
    function fallback(){ var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  });

  function talvezRemonta(){
    var c = svg.parentNode.clientWidth < 640;
    if (c !== compactoAtual) { compactoAtual = c; monta(); }
  }
  window.addEventListener("resize", talvezRemonta);
  desenhaLinhas();
  talvezRemonta();
  atualiza();
})();
