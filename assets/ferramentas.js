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
  whatsapp: "5522998103245"
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var COR = { corr: "#E8684A", prot: "#3FB58A", sobre: "#A98BF5" };
  var est = { I: 6, rev: "medio", ext: 10 };
  var slider = $("sim-i"), graf = $("sim-graf"), duto = $("sim-duto");

  function E(x){ var r = SIM.revestimento[est.rev]; return SIM.eNatural + est.I * r.R0 * Math.exp(-x / r.L); }
  function estado(m){ return m < SIM.limProtecao ? "corr" : (m > SIM.limSobre ? "sobre" : "prot"); }
  function fmtV(m){ return "−" + m.toFixed(2).replace(".", ",") + " V"; }
  function el(tag, attrs, txt){
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (txt != null) n.textContent = txt;
    return n;
  }

  /* Gráfico: área de plotagem e escalas */
  var X0 = 52, X1 = 466, Y0 = 14, Y1 = 214, MMIN = 0.3, MMAX = 1.7;
  function py(m){ return Y0 + (Math.min(Math.max(m, MMIN), MMAX) - MMIN) / (MMAX - MMIN) * (Y1 - Y0); }
  function px(x){ return X0 + x / est.ext * (X1 - X0); }

  function montaGrafico(){
    graf.innerHTML = "";
    graf.appendChild(el("rect", { x: X0, y: Y0, width: X1 - X0, height: py(SIM.limProtecao) - Y0, fill: "rgba(232,104,74,.13)" }));
    graf.appendChild(el("rect", { x: X0, y: py(SIM.limProtecao), width: X1 - X0, height: py(SIM.limSobre) - py(SIM.limProtecao), fill: "rgba(63,181,138,.15)" }));
    graf.appendChild(el("rect", { x: X0, y: py(SIM.limSobre), width: X1 - X0, height: Y1 - py(SIM.limSobre), fill: "rgba(169,139,245,.13)" }));
    graf.appendChild(el("text", { x: X0 + 8, y: Y0 + 16, style: "font-size:12px;fill:#E8684A;font-weight:600" }, "Corrosão ativa"));
    graf.appendChild(el("text", { x: X1 - 8, y: py(SIM.limSobre) - 8, "text-anchor": "end", style: "font-size:12px;fill:#3FB58A;font-weight:600" }, "Faixa protegida"));
    graf.appendChild(el("text", { x: X1 - 8, y: Y1 - 8, "text-anchor": "end", style: "font-size:12px;fill:#A98BF5;font-weight:600" }, "Sobreproteção"));
    [0.4, 0.6, 0.85, 1.0, 1.2, 1.4, 1.6].forEach(function(m){
      var forte = (m === SIM.limProtecao || m === SIM.limSobre);
      graf.appendChild(el("line", { x1: X0, x2: X1, y1: py(m), y2: py(m), stroke: forte ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.07)", "stroke-dasharray": forte ? "4 4" : "" }));
      graf.appendChild(el("text", { x: X0 - 6, y: py(m) + 4, "text-anchor": "end", style: "font-size:11px" }, "−" + m.toFixed(2).replace(".", ",")));
    });
    for (var i = 0; i <= 4; i++) {
      var km = est.ext * i / 4;
      graf.appendChild(el("text", { x: px(km), y: Y1 + 18, "text-anchor": i === 0 ? "start" : (i === 4 ? "end" : "middle"), style: "font-size:11px" }, (km % 1 ? km.toFixed(1).replace(".", ",") : km) + " km"));
    }
    graf.appendChild(el("text", { x: X0, y: 246, style: "font-size:11px" }, "Distância do retificador"));
    graf.appendChild(el("path", { id: "sim-curva", fill: "none", stroke: "#F5B82E", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    graf.appendChild(el("circle", { id: "sim-pi", r: 5, fill: "#F5B82E" }));
    graf.appendChild(el("circle", { id: "sim-pf", r: 5, fill: "#F5B82E" }));
    // Duto no esquema: 40 segmentos
    duto.innerHTML = "";
    for (var s = 0; s < 40; s++) duto.appendChild(el("rect", { x: 86 + s * (384 / 40), y: 78, width: 384 / 40 + 0.4, height: 14, fill: COR.corr }));
    $("sim-km-fim").textContent = est.ext + " km";
  }

  function atualiza(){
    var N = 120, d = "", prot = 0;
    for (var i = 0; i <= N; i++) {
      var x = est.ext * i / N, m = E(x);
      d += (i ? "L" : "M") + px(x).toFixed(1) + " " + py(m).toFixed(1);
      if (estado(m) === "prot") prot++;
    }
    $("sim-curva").setAttribute("d", d);
    var mi = E(0), mf = E(est.ext);
    $("sim-pi").setAttribute("cx", px(0)); $("sim-pi").setAttribute("cy", py(mi));
    $("sim-pf").setAttribute("cx", px(est.ext)); $("sim-pf").setAttribute("cy", py(mf));

    var segs = duto.children;
    for (var s = 0; s < segs.length; s++) segs[s].setAttribute("fill", COR[estado(E(est.ext * (s + 0.5) / segs.length))]);

    var cob = Math.round(prot / (N + 1) * 100);
    $("sim-cob").textContent = cob + "%";
    $("sim-ini").textContent = fmtV(mi);
    $("sim-fim").textContent = fmtV(mf);
    $("sim-i-val").textContent = est.I.toFixed(1).replace(".", ",") + " A";
    slider.style.setProperty("--p", (est.I / 20 * 100) + "%");
    slider.setAttribute("aria-valuetext", est.I.toFixed(1).replace(".", ",") + " ampères, " + cob + "% do duto protegido");

    // Corrente fluindo: mais rápida quanto maior a corrente
    var c = $("sim-corrente");
    c.style.display = est.I > 0 ? "" : "none";
    c.style.animationDuration = (1.6 - est.I / 20 * 1.3).toFixed(2) + "s";

    var temCorr = mf < SIM.limProtecao, temSobre = mi > SIM.limSobre, msg = $("sim-msg"), t, cls;
    if (est.I === 0) { cls = "perigo"; t = "<b>Sem proteção</b>Sem corrente, o duto inteiro está corroendo. É o que acontece com um sistema desligado ou com o retificador em falha."; }
    else if (temCorr && temSobre) { cls = "perigo"; t = "<b>Um ponto só não resolve</b>Com esse revestimento e essa extensão, o início do duto fica sobreprotegido e o final continua corroendo. A solução é instalar mais pontos de injeção ou recuperar o revestimento, e é aqui que entra o projeto de engenharia."; }
    else if (temCorr) { cls = "alerta"; t = "<b>O final do duto ainda corrói</b>A proteção não alcança o duto todo. Aumente a corrente do retificador e veja a faixa verde avançar."; }
    else if (temSobre) { cls = "alerta"; t = "<b>Corrente demais</b>Perto do retificador o duto está em sobreproteção, o que pode descolar o revestimento. Reduza a corrente até o início do duto voltar para a faixa verde."; }
    else { cls = "ok"; t = "<b>Duto inteiro protegido</b>Todo o trecho está na faixa entre −0,85 V e −1,20 V. É exatamente o que um bom dimensionamento busca."; }
    msg.className = "sim-msg " + cls; msg.innerHTML = t;

    var txt = "Olá! Usei o simulador do site (duto de " + est.ext + " km, revestimento " + SIM.revestimento[est.rev].nome + ") e quero dimensionar a proteção catódica do meu ativo.";
    $("sim-cta").href = "https://wa.me/" + SIM.whatsapp + "?text=" + encodeURIComponent(txt);
  }

  slider.addEventListener("input", function(){ est.I = parseFloat(slider.value); atualiza(); });
  function grupo(id, chave, numero){
    var botoes = $(id).querySelectorAll("button");
    botoes.forEach(function(b){ b.addEventListener("click", function(){
      botoes.forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); });
      est[chave] = numero ? parseFloat(b.dataset.v) : b.dataset.v;
      montaGrafico(); atualiza();
    });});
  }
  grupo("sim-rev", "rev"); grupo("sim-ext", "ext", true);
  montaGrafico(); atualiza();
})();

/* =====================================================================
   CALCULADORA DE RESISTIVIDADE DO SOLO (WENNER) — ρ = 2π × a × R
   ===================================================================== */
var WENNER = {
  whatsapp: "5522998103245",
  // Faixas de corrosividade por resistividade (Ω·m). Referência usual de mercado.
  classes: [
    { max: 10,       nome: "Muito corrosivo",          cor: "#E8684A" },
    { max: 20,       nome: "Corrosivo",                cor: "#EF8F43" },
    { max: 50,       nome: "Moderadamente corrosivo",  cor: "#F5B82E" },
    { max: 100,      nome: "Levemente corrosivo",      cor: "#9CC46B" },
    { max: Infinity, nome: "Pouco corrosivo",          cor: "#3FB58A" }
  ]
};

(function(){
  var $ = function(id){ return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg", CHAVE = "testetech-wenner";
  var lista = $("leituras"), un = "m", ativa = 0, linhas = null;
  try { linhas = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (!Array.isArray(linhas) || !linhas.length) linhas = [{ a: "", R: "" }];

  function num(s){ var v = parseFloat(String(s).replace(",", ".")); return v > 0 && isFinite(v) ? v : null; }
  function rho(l){ var a = num(l.a), R = num(l.R); return a && R ? 2 * Math.PI * a * R : null; }
  function conv(r){ return un === "m" ? r : r * 100; }
  function unid(){ return un === "m" ? "Ω·m" : "Ω·cm"; }
  function fmt(v, casas){ return v.toLocaleString("pt-BR", { maximumFractionDigits: casas != null ? casas : (v < 10 ? 2 : 1) }); }
  function classe(r){ for (var i = 0; i < WENNER.classes.length; i++) if (r < WENNER.classes[i].max) return WENNER.classes[i]; }
  function salva(){ try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch (e) {} }

  function desenhaLinhas(){
    lista.innerHTML = "";
    linhas.forEach(function(l, i){
      var row = document.createElement("div");
      row.className = "leit" + (i === ativa ? " ativa" : "");
      row.innerHTML =
        '<label class="campo"><span class="sr">Espaçamento da leitura ' + (i + 1) + '</span><input inputmode="decimal" data-k="a" placeholder="ex.: 2" value="' + String(l.a).replace(/"/g, "") + '"><span class="un">m</span></label>' +
        '<label class="campo"><span class="sr">Resistência da leitura ' + (i + 1) + '</span><input inputmode="decimal" data-k="R" placeholder="ex.: 8,5" value="' + String(l.R).replace(/"/g, "") + '"><span class="un">Ω</span></label>' +
        '<div class="rho"></div>' +
        '<button class="rm" type="button" aria-label="Remover leitura ' + (i + 1) + '"' + (linhas.length === 1 ? " hidden" : "") + '>×</button>';
      row.querySelectorAll("input").forEach(function(inp){
        inp.addEventListener("input", function(){ linhas[i][inp.dataset.k] = inp.value; ativa = i; marcaAtiva(); salva(); atualiza(); });
        inp.addEventListener("focus", function(){ ativa = i; marcaAtiva(); atualiza(); });
      });
      row.querySelector(".rm").addEventListener("click", function(){
        linhas.splice(i, 1); ativa = Math.max(0, Math.min(ativa, linhas.length - 1)); salva(); desenhaLinhas(); atualiza();
      });
      lista.appendChild(row);
    });
  }
  function marcaAtiva(){ lista.querySelectorAll(".leit").forEach(function(r, i){ r.classList.toggle("ativa", i === ativa); }); }

  function montaEscala(){
    var lim = ["< 10", "10–20", "20–50", "50–100", "> 100"];
    if (un === "cm") lim = ["< 1.000", "1.000–2.000", "2.000–5.000", "5.000–10.000", "> 10.000"];
    $("escala").innerHTML = WENNER.classes.map(function(c, i){
      return '<div data-i="' + i + '"><i style="background:' + c.cor + '"></i>' + lim[i] + "</div>";
    }).join("");
  }

  function atualiza(){
    // Valor de cada linha
    lista.querySelectorAll(".leit").forEach(function(row, i){
      var r = rho(linhas[i]), cel = row.querySelector(".rho");
      if (r == null) { cel.className = "rho vazio"; cel.textContent = "—"; return; }
      var c = classe(r);
      cel.className = "rho";
      cel.innerHTML = fmt(conv(r)) + " " + unid() + '<small style="color:' + c.cor + '">' + c.nome + "</small>";
    });

    // Leitura em destaque: a ativa, ou a primeira válida
    var idx = rho(linhas[ativa]) != null ? ativa : linhas.findIndex(function(l){ return rho(l) != null; });
    var badge = $("res-badge"), escala = $("escala").children;
    for (var e = 0; e < escala.length; e++) escala[e].classList.remove("on");
    if (idx < 0) {
      $("res-valor").textContent = "—";
      badge.innerHTML = "<i></i><span>Preencha uma leitura</span>";
      $("res-formula").innerHTML = "ρ = 2π × a × R";
      $("res-titulo").textContent = "Resistividade aparente";
    } else {
      var l = linhas[idx], r = rho(l), c = classe(r), a = num(l.a);
      $("res-titulo").textContent = linhas.length > 1 ? "Leitura " + (idx + 1) + " (a = " + fmt(a) + " m)" : "Resistividade aparente";
      $("res-valor").innerHTML = fmt(conv(r)) + "<small>" + unid() + "</small>";
      badge.innerHTML = '<i style="background:' + c.cor + '"></i><span>' + c.nome + "</span>";
      $("res-formula").innerHTML = "ρ = 2π × " + fmt(a) + " m × " + fmt(num(l.R)) + " Ω = <b>" + fmt(r) + " Ω·m</b>" +
        "<span>Profundidade investigada aproximada: até " + fmt(a) + " m</span>";
      escala[WENNER.classes.indexOf(c)].classList.add("on");
    }
    desenhaPerfil();
    $("enviar").href = "https://wa.me/" + WENNER.whatsapp + "?text=" + encodeURIComponent(texto(true));
  }

  function desenhaPerfil(){
    var svg = $("perfil");
    var pts = linhas.map(function(l){ return { a: num(l.a), r: rho(l) }; }).filter(function(p){ return p.r != null; })
      .sort(function(p, q){ return p.a - q.a; });
    var distintos = pts.filter(function(p, i){ return !i || p.a !== pts[i - 1].a; });
    if (distintos.length < 2) { svg.hidden = true; return; }
    svg.hidden = false; svg.innerHTML = "";
    var X0 = 48, X1 = 404, Y0 = 26, Y1 = 136;
    var amax = distintos[distintos.length - 1].a, rmax = Math.max.apply(null, distintos.map(function(p){ return conv(p.r); })) * 1.18;
    function px(a){ return X0 + a / amax * (X1 - X0); }
    function py(v){ return Y1 - v / rmax * (Y1 - Y0); }
    function t(x, y, s, anc, extra){ var n = document.createElementNS(NS, "text"); n.setAttribute("x", x); n.setAttribute("y", y); if (anc) n.setAttribute("text-anchor", anc); if (extra) n.setAttribute("style", extra); n.textContent = s; svg.appendChild(n); }
    function ln(x1, y1, x2, y2, cor){ var n = document.createElementNS(NS, "line"); n.setAttribute("x1", x1); n.setAttribute("y1", y1); n.setAttribute("x2", x2); n.setAttribute("y2", y2); n.setAttribute("stroke", cor); svg.appendChild(n); }
    t(12, 16, "Perfil de resistividade (" + unid() + ")", null, "font-weight:600;fill:#DCE5EA");
    ln(X0, Y1, X1, Y1, "rgba(255,255,255,.18)");
    [0.5, 1].forEach(function(f){ ln(X0, py(rmax * f / 1.18), X1, py(rmax * f / 1.18), "rgba(255,255,255,.07)"); t(X0 - 6, py(rmax * f / 1.18) + 4, fmt(rmax * f / 1.18, 0), "end"); });
    t(X1, 164, "Espaçamento a (m)", "end");
    var d = "";
    distintos.forEach(function(p, i){ d += (i ? "L" : "M") + px(p.a).toFixed(1) + " " + py(conv(p.r)).toFixed(1); });
    var path = document.createElementNS(NS, "path"); path.setAttribute("d", d); path.setAttribute("fill", "none"); path.setAttribute("stroke", "#F5B82E"); path.setAttribute("stroke-width", "2.5"); svg.appendChild(path);
    distintos.forEach(function(p){
      var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", px(p.a)); c.setAttribute("cy", py(conv(p.r))); c.setAttribute("r", 5); c.setAttribute("fill", classe(p.r).cor); svg.appendChild(c);
      t(px(p.a), py(conv(p.r)) - 10, fmt(conv(p.r), 0), "middle", "fill:#fff;font-weight:600");
      t(px(p.a), Y1 + 15, fmt(p.a), "middle");
    });
  }

  function texto(paraWpp){
    var val = linhas.map(function(l, i){
      var r = rho(l); if (r == null) return null;
      return "• a = " + fmt(num(l.a)) + " m | R = " + fmt(num(l.R)) + " Ω | ρ = " + fmt(conv(r)) + " " + unid() + " (" + classe(r).nome.toLowerCase() + ")";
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
      montaEscala(); atualiza();
    });
  });
  $("copiar").addEventListener("click", function(){
    var btn = this, txt = texto(false);
    function ok(){ btn.textContent = "Copiado!"; setTimeout(function(){ btn.textContent = "Copiar resultados"; }, 2000); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
    function fallback(){ var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); }
  });

  montaEscala(); desenhaLinhas(); atualiza();
})();
