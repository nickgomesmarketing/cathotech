/* =====================================================================
   IDIOMA (PT / EN)
   O dicionário acima (TT_EN) tem cada texto em português e sua versão em
   inglês. Para corrigir uma tradução, edite a frase em inglês ali.
   ===================================================================== */
(function(){
  var h = document.documentElement;
  var lang = h.getAttribute("data-lang") === "en" ? "en" : "pt";
  var ATRIBUTOS = ["placeholder", "aria-label", "title", "alt", "data-legenda"];

  function norm(s){ return String(s).replace(/\s+/g, " ").trim(); }
  function t(s, vars){
    var r = lang === "en" && TT_EN[s] != null ? TT_EN[s] : s;
    if (vars) r = r.replace(/\{(\w+)\}/g, function(m, k){ return vars[k] != null ? vars[k] : m; });
    return r;
  }
  function dec(v, casas){ var s = v.toFixed(casas); return lang === "en" ? s : s.replace(".", ","); }
  function loc(v, opcoes){ return v.toLocaleString(lang === "en" ? "en-US" : "pt-BR", opcoes); }

  function traduzTexto(no){
    var original = no.nodeValue, chave = norm(original);
    if (!chave || TT_EN[chave] == null) return;
    var m = original.match(/^(\s*)[\s\S]*?(\s*)$/);
    no.nodeValue = m[1] + TT_EN[chave] + m[2];
  }
  function traduzLink(a){
    var href = a.getAttribute("href");
    var m = href.match(/^(https:\/\/wa\.me\/\d+\?text=)(.*)$/);
    if (!m) return;
    var msg; try { msg = decodeURIComponent(m[2]); } catch (e) { return; }
    var chave = norm(msg);
    if (TT_EN[chave] != null) a.setAttribute("href", m[1] + encodeURIComponent(TT_EN[chave]));
  }
  function traduz(raiz){
    if (lang !== "en" || !raiz) return;
    var walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: function(n){
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest("[data-no-i18n]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nos = [];
    while (walker.nextNode()) nos.push(walker.currentNode);
    nos.forEach(traduzTexto);
    ATRIBUTOS.forEach(function(at){
      raiz.querySelectorAll("[" + at + "]").forEach(function(el){
        var v = norm(el.getAttribute(at));
        if (TT_EN[v] != null) el.setAttribute(at, TT_EN[v]);
      });
    });
    raiz.querySelectorAll('a[href^="https://wa.me/"]').forEach(traduzLink);
  }
  function troca(novo){
    try { localStorage.setItem("tt-lang", novo); } catch (e) {}
    var url = new URL(location.href);
    if (url.searchParams.has("lang")) { url.searchParams.set("lang", novo); location.href = url.href; }
    else location.reload();
  }

  window.TT = { lang: lang, t: t, dec: dec, loc: loc, traduz: traduz, troca: troca };

  if (lang === "en") {
    h.setAttribute("lang", "en");
    document.title = t(norm(document.title));
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t(norm(meta.getAttribute("content"))));
    traduz(document.body);
  } else {
    h.setAttribute("lang", "pt-BR");
  }
  h.classList.remove("i18n-pend");

  document.querySelectorAll(".idioma button").forEach(function(b){
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    b.addEventListener("click", function(){ if (b.dataset.lang !== lang) troca(b.dataset.lang); });
  });
})();
