/* Formulário de contato: monta a mensagem e abre o WhatsApp ou o e-mail */
(function(){
  var form = document.getElementById("form-contato");
  if (!form) return;
  var WHATSAPP = "5522998103245", EMAIL = "contato@testetech.com.br";
  var erro = document.getElementById("f-erro"), via = "wpp";
  form.querySelectorAll("button[type=submit]").forEach(function(b){
    b.addEventListener("click", function(){ via = b.dataset.via; });
  });
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var d = {}; ["nome", "empresa", "assunto", "mensagem"].forEach(function(k){ d[k] = form.elements[k].value.trim(); });
    if (!d.nome || !d.mensagem) {
      erro.textContent = "Preencha seu nome e a mensagem para enviar.";
      (d.nome ? form.elements.mensagem : form.elements.nome).focus();
      return;
    }
    erro.textContent = "";
    var texto = "Olá! Vim pelo site.\n• Nome: " + d.nome + (d.empresa ? "\n• Empresa: " + d.empresa : "") +
      "\n• Assunto: " + d.assunto + "\n\n" + d.mensagem;
    if (via === "email") {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(d.assunto + " (pelo site)") + "&body=" + encodeURIComponent(texto);
    } else {
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    }
  });
})();
