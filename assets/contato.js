/* Formulário de contato: monta a mensagem e abre o WhatsApp ou o e-mail */
(function(){
  var form = document.getElementById("form-contato");
  if (!form) return;
  var WHATSAPP = "5522998103245", EMAIL = "contato@testetech.com.br";
  var erro = document.getElementById("f-erro"), via = "wpp";
  var L = window.TT ? TT.t : function(s){ return s; };
  form.querySelectorAll("button[type=submit]").forEach(function(b){
    b.addEventListener("click", function(){ via = b.dataset.via; });
  });
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var d = {}; ["nome", "empresa", "assunto", "mensagem"].forEach(function(k){ d[k] = form.elements[k].value.trim(); });
    if (!d.nome || !d.mensagem) {
      erro.textContent = L("Preencha seu nome e a mensagem para enviar.");
      (d.nome ? form.elements.mensagem : form.elements.nome).focus();
      return;
    }
    erro.textContent = "";
    var texto = L("Olá! Vim pelo site.") + "\n• " + L("Nome") + ": " + d.nome + (d.empresa ? "\n• " + L("Empresa") + ": " + d.empresa : "") +
      "\n• " + L("Assunto") + ": " + d.assunto + "\n\n" + d.mensagem;
    if (via === "email") {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(d.assunto + " " + L("(pelo site)")) + "&body=" + encodeURIComponent(texto);
    } else {
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    }
  });
})();
