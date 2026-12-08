"""Monta as páginas do site TESTETECH a partir de partes comuns.
Uso: python3 montar.py <pasta-do-repositorio>
"""
import json, sys, os, re

DEST = sys.argv[1]
P = json.load(open(os.path.join(os.path.dirname(__file__), "partes.json")))

WPP = "https://wa.me/5522998103245?text="

# ---------- ícones extras ----------
NOVOS_ICONES = '''  <symbol id="i-pessoas" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c2 .6 3.2 2.4 3.5 5.2"/></symbol>
  <symbol id="i-ferr" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 20V10M4 6V4M12 20v-6M12 10V4M20 20v-4M20 12V4M2 10h4M10 14h4M18 16h4"/></symbol>
  <symbol id="i-foto" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="m3 17 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6" fill="currentColor"/></symbol>
  <symbol id="i-caixa" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="m12 3 9 4.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9"/></symbol>
  <symbol id="i-escudo" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 3 4 6v6c0 5 3.4 8.3 8 9.5 4.6-1.2 8-4.5 8-9.5V6z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="m8.5 12 2.5 2.5 4.5-5"/></symbol>
  <symbol id="i-alvo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></symbol>
  <symbol id="i-ciclo" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4"/></symbol>
  <symbol id="i-carrinho" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3 4h2.5l2.2 11h10.6L20.5 8H6.6"/><circle cx="9" cy="19.5" r="1.5" fill="currentColor"/><circle cx="17" cy="19.5" r="1.5" fill="currentColor"/></symbol>
</svg>'''
SPRITES = P["sprites"].rsplit("</svg>", 1)[0] + NOVOS_ICONES

ABAS = [
    ("index.html", "Início"),
    ("sobre.html", "Sobre nós"),
    ("produtos.html", "Produtos"),
    ("servicos.html", "Soluções e serviços"),
    ("ferramentas.html", "Ferramentas"),
    ("projetos.html", "Projetos"),
    ("contato.html", "Contato"),
]

def seta(): return '<svg><use href="#i-seta"/></svg>'

ATUAL = ' aria-current="page"'

def header(atual):
    fixo = "" if atual == "index.html" else " solid fixo"
    links = "\n".join(
        f'      <a href="{arq}"{ATUAL if arq == atual else ""}>{nome}</a>'
        for arq, nome in ABAS)
    return f'''<header class="header{fixo}" id="topo">
  <div class="wrap header-inner">
    <a class="brand" href="index.html" aria-label="TESTETECH ENGINEERING, voltar ao início">
      <!-- Trocar pelo logo oficial: <img src="assets/logo-oficial.png" alt="TESTETECH ENGINEERING" height="40"> -->
      <svg><use href="#i-logo"/></svg>
      <span class="brand-txt">TESTETECH<small>ENGINEERING</small></span>
    </a>
    <div class="idioma" role="group" aria-label="Idioma / Language" data-no-i18n><button type="button" data-lang="pt" aria-pressed="true">PT</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div>
    <button class="burger" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    <nav class="menu" id="menu" aria-label="Principal">
{links}
      <a class="btn btn-sinal" href="contato.html" data-kato="orcamento">Pedir orçamento</a>
    </nav>
  </div>
</header>'''

def footer():
    nav = "".join(f'<li><a href="{a}">{n}</a></li>' for a, n in ABAS)
    solucoes = [
        ("servicos.html", "Proteção catódica"), ("servicos.html", "Projetos elétricos"),
        ("servicos.html", "Inspeções e ensaios"), ("servicos.html", "SPDA e aterramento"),
        ("servicos.html", "Consultoria e treinamentos"), ("produtos.html", "Equipamentos"),
    ]
    sol = "".join(f'<li><a href="{a}">{n}</a></li>' for a, n in solucoes)
    return f"""<footer class="rodape">
  <div class="wrap">
    <div class="rod-grid">
      <div class="rod-marca">
        <a class="brand" href="index.html" aria-label="TESTETECH ENGINEERING, início"><svg><use href="#i-logo"/></svg><span class="brand-txt">TESTETECH<small>ENGINEERING</small></span></a>
        <p>Engenharia elétrica, proteção catódica e controle de corrosão para ativos onshore e offshore, do projeto ao monitoramento.</p>
        <div class="rod-tags"><span>Onshore</span><span>Offshore</span><span>Naval</span><span>Industrial</span></div>
      </div>
      <nav class="rod-col" aria-label="Rodapé: páginas">
        <h4>Navegue</h4>
        <ul>{nav}</ul>
      </nav>
      <nav class="rod-col" aria-label="Rodapé: soluções">
        <h4>Soluções</h4>
        <ul>{sol}</ul>
      </nav>
      <div class="rod-col">
        <h4>Fale com a gente</h4>
        <a class="rod-contato" href="https://wa.me/5522998103245" target="_blank" rel="noopener"><span class="ic"><svg><use href="#i-wpp"/></svg></span><span><small>WhatsApp</small>+55 22 99810-3245</span></a>
        <a class="rod-contato" href="mailto:contato@testetech.com.br"><span class="ic"><svg><use href="#i-mail"/></svg></span><span><small>E-mail</small>contato@testetech.com.br</span></a>
        <a class="rod-contato" href="produtos.html#pagamento"><span class="ic"><svg><use href="#i-pix"/></svg></span><span><small>Pagamento</small>Pix, boleto, cartão e faturado</span></a>
        <a class="btn btn-sinal rod-btn" href="contato.html" data-kato="orcamento">Pedir orçamento</a>
      </div>
    </div>
    <div class="rod-base">
      <span class="rod-copy">© <span id="ano"></span> TESTETECH ENGINEERING. <span>Todos os direitos reservados.</span></span>
      <a class="rod-credito" href="https://nickgomes.com" target="_blank" rel="noopener">Site feito por Nick Gomes</a>
      <span class="rod-base-dir"><a class="rod-topo" href="#topo" aria-label="Voltar ao topo">Topo <svg><use href="#i-seta"/></svg></a></span>
    </div>
  </div>
</footer>"""

CTA = '''<section class="wrap cta-secao" id="contato">
  <div class="cta2 rv">
    <svg class="cta2-deco" viewBox="0 0 600 300" aria-hidden="true" preserveAspectRatio="none"><path d="M0 70 C60 68 110 74 160 70 C190 68 205 210 250 212 C300 214 380 205 460 208 S560 206 600 206" fill="none" stroke="#F5B82E" stroke-width="3"/><rect x="0" y="150" width="600" height="150" fill="rgba(63,181,138,.08)"/><line x1="0" y1="150" x2="600" y2="150" stroke="#3FB58A" stroke-width="1.5" stroke-dasharray="6 7"/></svg>
    <div class="cta2-txt">
      <h2>Conte com a TESTETECH no seu próximo projeto</h2>
      <p>Fale direto com um engenheiro sobre as necessidades técnicas do seu ativo e receba uma proposta sob medida.</p>
      <ol class="cta2-passos">
        <li><b>1</b><span>Conte o que precisa</span></li>
        <li><b>2</b><span>Um engenheiro analisa</span></li>
        <li><b>3</b><span>Receba a proposta</span></li>
      </ol>
    </div>
    <div class="cta2-acoes">
      <a class="btn btn-sinal cta2-btn" href="contato.html" data-kato="orcamento"><svg><use href="#i-kato"/></svg>Montar meu pedido de orçamento</a>
      <p class="cta2-ou">Leva menos de um minuto, com o assistente Kato.</p>
      <div class="cta2-diretos">
        <a class="cta2-dir" href="https://wa.me/5522998103245?text=Ol%C3%A1%21%20Vim%20pelo%20site%20e%20gostaria%20de%20solicitar%20uma%20proposta." target="_blank" rel="noopener"><span class="ic"><svg><use href="#i-wpp"/></svg></span><span><small>WhatsApp</small>+55 22 99810-3245</span></a>
        <a class="cta2-dir" href="mailto:contato@testetech.com.br?subject=Solicita%C3%A7%C3%A3o%20de%20proposta"><span class="ic"><svg><use href="#i-mail"/></svg></span><span><small>E-mail</small>contato@testetech.com.br</span></a>
      </div>
    </div>
  </div>
</section>'''

def page_hero(kicker, titulo, lead):
    return f'''<section class="page-hero">
  <div class="wrap">
    <nav class="trilha" aria-label="Você está em"><a href="index.html">Início</a><span aria-hidden="true">/</span><span>{kicker}</span></nav>
    <p class="kicker">{kicker}</p>
    <h1>{titulo}</h1>
    <p class="lead">{lead}</p>
  </div>
</section>'''

def secao_head(kicker, titulo, lead="", extra=""):
    # a "tagzinha" (kicker) não aparece mais; o texto de apoio fica embaixo do título
    titulo = titulo.replace("<br>", " ")
    lead_html = f'\n      <p class="lead">{lead}</p>' if lead else ""
    return f'''    <div class="secao-head rv">
      <h2>{titulo}</h2>{lead_html}{extra}
    </div>'''

def pagina(arquivo, titulo, descricao, corpo, scripts=(), cta=False, head_extra=""):
    extra = "".join(f'\n<script src="assets/{s}"></script>' for s in scripts)
    html = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{descricao}">
<title>{titulo}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="icon" href="assets/icones/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/icones/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="assets/icones/apple-touch-icon.png">
<link rel="manifest" href="assets/icones/site.webmanifest">
<meta name="theme-color" content="#0B2233">
<link rel="stylesheet" href="assets/style.css">{head_extra}
<script>
/* idioma salvo e transição entre páginas (antes de desenhar a página) */
(function(d){{var h=d.documentElement,l=null;
try{{l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("tt-lang");}}catch(e){{}}
if(!l)l=/^pt/i.test(navigator.language||"pt")?"pt":"en";
h.setAttribute("data-lang",l);
h.classList.add("CSSViewTransitionRule" in window?"vt":"sem-vt");
if(l==="en"){{h.classList.add("i18n-pend");setTimeout(function(){{h.classList.remove("i18n-pend");}},1500);}}
}})(document);
</script>
</head>
<body>

<!-- Ícones -->
{SPRITES}

{header(arquivo)}

<main{"" if arquivo == "index.html" else ' class="interna"'}>
{corpo}
{CTA if cta else ""}
</main>

{footer()}

{P["kato"]}

<script src="assets/i18n.js"></script>
<script src="assets/site.js"></script>
<script src="assets/kato.js"></script>{extra}
</body>
</html>
'''
    open(os.path.join(DEST, arquivo), "w").write(html)

# ================= INÍCIO =================
hero = P["hero"].replace('href="#servicos">Ver serviços', 'href="servicos.html">Ver soluções')
hero = hero.replace('<h1>Engenharia aplicada <span class="l2">à integridade de ativos.</span></h1>',
  '<h1 class="maquina" aria-label="Engenharia aplicada à integridade de ativos."><span class="l1" aria-hidden="true">Engenharia aplicada</span><span class="l2" aria-hidden="true">à integridade de ativos.</span></h1>')
assert 'class="maquina"' in hero

# faixa de atuação passando (o conteúdo se repete para o movimento não ter emenda)
ATUACAO_ITENS = [("i-dut", "Dutos e tanques", "Estruturas enterradas"), ("i-plat", "Offshore", "Plataformas e píeres"),
                 ("i-navio", "Naval", "Cascos e embarcações"), ("i-fab", "Industrial", "Plantas e subestações")]
OCULTO = ' aria-hidden="true"'
def faixa_atuacao():
    def grupo(oculto):
        itens = "".join(f'<div class="fx-item"><svg><use href="#{i}"/></svg><b>{t}</b><span>{d}</span></div>' for i, t, d in ATUACAO_ITENS)
        return f'<div class="fx-grupo"{OCULTO if oculto else ""}>{itens}</div>'
    return ('<section class="faixa" aria-label="Áreas de atuação">\n'
            f'  <div class="fx-trilho">{grupo(False)}{grupo(True)}{grupo(True)}{grupo(True)}</div>\n'
            '</section>')

def mapa(href, ico, titulo, texto, ir, num, escuro=False, kato=False):
    cls = "mapa rv" + (" escuro" if escuro else "")
    attr = ' data-kato="orcamento"' if kato else ""
    return (f'      <a class="{cls}" href="{href}"{attr}>\n'
            f'        <span class="mapa-num" aria-hidden="true">{num}</span>\n'
            f'        <span class="ico"><svg><use href="#{ico}"/></svg></span>\n'
            f'        <h3>{titulo}</h3>\n'
            f'        <p>{texto}</p>\n'
            f'        <span class="ir">{ir} {seta()}</span>\n'
            f'      </a>')

mapa_grid = "\n".join([
    mapa("sobre.html", "i-pessoas", "Sobre nós", "Quem somos, como trabalhamos e o que guia cada projeto da TESTETECH.", "Conhecer a empresa", "01"),
    mapa("servicos.html", "i-escudo", "Soluções e serviços", "Proteção catódica, projetos elétricos, inspeções, SPDA, consultoria e treinamentos.", "Ver soluções", "02"),
    mapa("ferramentas.html", "i-ferr", "Ferramentas", "Simulador de proteção catódica e calculadora de resistividade do solo, grátis.", "Usar as ferramentas", "03"),
    mapa("projetos.html", "i-foto", "Projetos", "Registros de obras e inspeções em terra, no mar e em plantas industriais.", "Ver projetos", "04"),
    mapa("produtos.html", "i-caixa", "Produtos", "Ânodos inertes, retificadores, eletrodos, cabos e conectores e instrumentos de medição.", "Ver produtos", "05"),
    mapa("contato.html", "i-wpp", "Pedir orçamento", "Responda 6 perguntas rápidas e envie seu pedido direto para um engenheiro.", "Começar agora", "06", escuro=True, kato=True),
])

itens_gal = P["galeria_itens"].split("\n")
gal_previa = "\n".join(i.replace(" big", "").replace(" tall", "") for i in itens_gal[:4])

PROD_PREVIA = [("i-raio", "Ânodos inertes", "MMO, ferro-silício e grafite"), ("i-dut", "Retificadores", "Corrente impressa para grandes estruturas"),
               ("i-alvo", "Eletrodos de referência", "Medição de potencial em campo"), ("i-plano", "Cabos e conectores", "Aplicações enterradas e submersas")]
prod_linhas = "\n".join(
    f'          <a class="pl-item" href="produtos.html"><span class="ico"><svg><use href="#{i}"/></svg></span><span><b>{t}</b><small>{d}</small></span><svg class="seta"><use href="#i-seta"/></svg></a>'
    for i, t, d in PROD_PREVIA)

inicio = f"""<!-- HERO -->
{hero}

<!-- ÁREAS DE ATUAÇÃO (faixa passando) -->
{faixa_atuacao()}

<!-- O QUE VOCÊ ENCONTRA AQUI -->
<section class="secao">
  <div class="wrap">
{secao_head("", "Tudo o que oferecemos em um só lugar", "Engenharia, equipamentos e ferramentas para manter seu ativo protegido contra a corrosão.")}
    <div class="mapa-grid">
{mapa_grid}
    </div>
  </div>
</section>

<!-- LOJA (PRÉVIA) -->
<section class="secao branco loja-previa">
  <div class="wrap">
{secao_head("", "Produtos para proteção catódica", "Equipamentos à pronta entrega ou sob encomenda. Confira detalhes, preço e estoque na loja online.")}
    <div class="loja-grid" id="prod-grid" data-loja data-limite="4"></div>
    <div class="mais mais-duplo">
      <a class="btn btn-sinal" id="loja-ir" href="#" target="_blank" rel="noopener"><svg><use href="#i-carrinho"/></svg>Ir para a loja</a>
      <a class="btn btn-escuro" href="produtos.html">Ver todos os produtos {seta()}</a>
    </div>
  </div>
</section>

<!-- SOLUÇÕES (PRÉVIA) -->
<section class="secao">
  <div class="wrap">
{secao_head("", "Soluções completas para projetos industriais", "Da especificação ao comissionamento, com a mesma equipe técnica acompanhando cada etapa.")}
    {P["servicos_grid"].strip()}
    <div class="mais"><a class="btn btn-escuro" href="servicos.html">Ver todas as soluções {seta()}</a></div>
  </div>
</section>

<!-- FERRAMENTAS (PRÉVIA) -->
<section class="secao branco">
  <div class="wrap">
{secao_head("", "Entenda e meça na prática", "Duas ferramentas gratuitas, direto no navegador, para entender a proteção catódica e avaliar o solo.")}
    <div class="ferr-teaser">
      <article class="ferr-card rv">
        <h3>Simulador de proteção catódica</h3>
        <div class="barra" aria-hidden="true"></div>
        <p>Ajuste a corrente do retificador e veja quanto do duto fica protegido contra a corrosão.</p>
        <a class="btn btn-sinal" href="ferramentas.html#simulador">Abrir o simulador</a>
      </article>
      <article class="ferr-card rv">
        <h3>Calculadora de resistividade do solo</h3>
        <p>Método de Wenner: informe o espaçamento e a resistência lida no terrômetro e veja a corrosividade do solo.</p>
        <a class="btn btn-sinal" href="ferramentas.html#resistividade">Abrir a calculadora</a>
      </article>
    </div>
  </div>
</section>

<!-- PROJETOS + PRODUTOS (resumo) -->
<section class="secao">
  <div class="wrap">
{secao_head("", "Do campo ao fornecimento", "Obras e inspeções em terra e no mar, e os equipamentos para manter a proteção catódica funcionando.")}
    <div class="campo-forn">
      <div class="cf-bloco rv">
        <div class="cf-topo"><h3>Projetos realizados</h3><a class="cf-link" href="projetos.html">Ver todos {seta()}</a></div>
        <div class="cf-fotos">
{gal_previa}
        </div>
      </div>
      <div class="cf-bloco rv">
        <div class="cf-topo"><h3>Linhas de produto</h3><a class="cf-link" href="produtos.html">Ver todos {seta()}</a></div>
        <div class="pl-lista">
{prod_linhas}
        </div>
        <a class="btn btn-escuro cf-loja" href="produtos.html"><svg><use href="#i-carrinho"/></svg>Ver catálogo de produtos</a>
      </div>
    </div>
  </div>
</section>

{P["lightbox"]}"""

pagina("index.html", "TESTETECH ENGINEERING | Engenharia e Proteção Catódica",
       "TESTETECH ENGINEERING: proteção catódica, engenharia elétrica, controle de corrosão, inspeções e integridade de ativos onshore e offshore.",
       inicio, cta=True)

# ================= SOBRE NÓS =================
def valor(ico, t, p, n):
    return (f'      <div class="valor-card rv"><span class="valor-num" aria-hidden="true">{n}</span>'
            f'<span class="ico"><svg><use href="#{ico}"/></svg></span><h3>{t}</h3><p>{p}</p></div>')

def ponto(ico, t, p):
    return f'        <div class="ponto-card"><span class="ico"><svg><use href="#{ico}"/></svg></span><div><b>{t}</b><span>{p}</span></div></div>'

PASSOS = [("Diagnóstico", "Levantamento de campo, medições e análise das condições de corrosão do ativo."),
          ("Projeto", "Dimensionamento do sistema e especificação de materiais conforme normas aplicáveis."),
          ("Instalação", "Execução, montagem e comissionamento com registro técnico de cada etapa."),
          ("Monitoramento", "Inspeções periódicas e manutenção para manter o ativo dentro da faixa de proteção.")]
def passos():
    itens = "\n".join(f'      <div class="passo2"><span class="p-num">{i + 1:02d}</span><h3>{t}</h3><p>{p}</p></div>'
                      for i, (t, p) in enumerate(PASSOS))
    return f'    <div class="passos2 rv">\n{itens}\n    </div>'

sobre = f"""<section class="secao sobre2" id="sobre">
  <div class="wrap">
    <div class="sobre2-grid">
      <div class="sobre2-txt rv">
        <h2>Quem somos</h2>
        <p class="lead">A TESTETECH ENGINEERING atua com engenharia elétrica, proteção catódica, controle de corrosão, inspeção e manutenção, atendendo estruturas e instalações industriais onshore e offshore.</p>
        <p class="sobre2-extra">Do primeiro levantamento de campo ao monitoramento do sistema instalado, a mesma equipe técnica acompanha o ativo, com registro de cada etapa e foco em segurança e confiabilidade.</p>
      </div>
      <div class="foto sobre2-foto rv"><div class="ph"><svg><use href="#i-camera"/></svg>Foto da equipe em campo</div></div>
    </div>
    <div class="pontos2 rv">
{ponto("i-plano", "Projetos sob medida", "Soluções técnicas personalizadas para cada ativo.")}
{ponto("i-lupa", "Inspeção e suporte", "Inspeções de campo e suporte especializado.")}
{ponto("i-escudo", "Confiabilidade", "Foco em segurança e no funcionamento do sistema.")}
{ponto("i-navio", "Terra e mar", "Atuação em ambientes industriais e marítimos.")}
    </div>
  </div>
</section>

<section class="secao">
  <div class="wrap">
{secao_head("", "Compromissos em cada projeto")}
    <div class="valores">
{valor("i-escudo", "Segurança", "Soluções pensadas para proteger pessoas, instalações e o meio ambiente, com atenção às normas aplicáveis.", "01")}
{valor("i-alvo", "Confiabilidade", "Projetos dimensionados a partir de medições reais de campo, para o sistema funcionar como planejado.", "02")}
{valor("i-ciclo", "Acompanhamento", "A mesma equipe técnica acompanha o ativo do diagnóstico ao monitoramento.", "03")}
    </div>
  </div>
</section>

<section class="secao branco" id="processo">
  <div class="wrap">
{secao_head("", "Do diagnóstico ao ativo protegido")}
{passos()}
  </div>
</section>"""

pagina("sobre.html", "Sobre nós | TESTETECH ENGINEERING",
       "Conheça a TESTETECH ENGINEERING: engenharia elétrica, proteção catódica, controle de corrosão, inspeção e manutenção onshore e offshore.",
       sobre)

# ================= SOLUÇÕES E SERVIÇOS =================
def check(t): return f'<li><svg><use href="#i-check"/></svg>{t}</li>'

def serv_card(ico, titulo, texto, itens, assunto):
    msg = WPP + re.sub(r"\s", "%20", assunto)
    lis = "".join(check(i) for i in itens)
    return (f'      <article class="serv-card rv">\n'
            f'        <span class="ico"><svg><use href="#{ico}"/></svg></span>\n'
            f'        <h3>{titulo}</h3>\n'
            f'        <p>{texto}</p>\n'
            f'        <ul>{lis}</ul>\n'
            f'        <a class="btn btn-escuro" href="{msg}" target="_blank" rel="noopener">Falar sobre este serviço</a>\n'
            f'      </article>')

destaque_pc = P["servicos_grid"].split('<article class="destaque rv">')[1].split("</article>")[0]

servicos = f"""<section class="secao" id="servicos">
  <div class="wrap">
{secao_head("", "Corrosão sob controle", "Controle de corrosão para estruturas metálicas enterradas ou submersas: dutos, tanques, cascos, plataformas e píeres.")}
    <article class="destaque rv" style="min-height:440px">{destaque_pc}</article>
    <div class="serv-det">
{serv_card("i-raio", "Corrente impressa (ICCP)", "Um retificador injeta corrente contínua na estrutura por meio de ânodos inertes. Indicado para estruturas grandes e solos de alta resistividade.", ["Dutos longos e tanques", "Corrente ajustável conforme a necessidade", "Projeto, comissionamento e manutenção"], "Olá! Quero falar sobre corrente impressa (ICCP).")}
{serv_card("i-escudo", "Ânodos de sacrifício", "Um metal mais ativo, como zinco, alumínio ou magnésio, se desgasta no lugar da estrutura. Não precisa de energia externa.", ["Estruturas menores e ambientes marinhos", "Cascos e embarcações", "Substituição ao fim da vida útil"], "Olá! Quero falar sobre ânodos de sacrifício.")}
    </div>
  </div>
</section>

<section class="secao branco">
  <div class="wrap">
{secao_head("", "Engenharia para todo o ativo")}
    <div class="serv-det">
{serv_card("i-plano", "Projetos Elétricos", "Desenvolvimento, detalhamento e modernização de sistemas elétricos industriais e navais.", ["Desenvolvimento de projetos", "Detalhamento técnico", "Modernização de sistemas existentes"], "Olá! Quero falar sobre projetos elétricos.")}
{serv_card("i-lupa", "Inspeções e Ensaios", "Inspeções técnicas, levantamentos de campo e avaliação da integridade de ativos.", ["Medição de potenciais", "Avaliação do sistema de proteção catódica", "Relatório técnico ao final"], "Olá! Quero falar sobre inspeções e ensaios.")}
{serv_card("i-spda", "SPDA e Aterramento", "Projetos, inspeções e manutenção de sistemas de proteção contra descargas atmosféricas.", ["Projeto e inspeção de SPDA", "Aterramento", "Referência: ABNT NBR 5419"], "Olá! Quero falar sobre SPDA e aterramento.")}
{serv_card("i-aula", "Consultoria e Treinamentos", "Consultoria técnica, controle de corrosão e capacitação profissional especializada.", ["Consultoria em controle de corrosão", "Treinamento de equipes", "Conteúdo ajustado a cada empresa"], "Olá! Quero falar sobre consultoria e treinamentos.")}
    </div>
  </div>
</section>

<section class="secao" id="processo">
  <div class="wrap">
{secao_head("", "Do diagnóstico ao ativo protegido")}
{passos()}
  </div>
</section>"""

pagina("servicos.html", "Soluções e serviços | TESTETECH ENGINEERING",
       "Proteção catódica (ICCP e ânodos de sacrifício), projetos elétricos, inspeções e ensaios, SPDA e aterramento, consultoria e treinamentos.",
       servicos, cta=True)

# ================= FERRAMENTAS =================
ICONE_DUTO = {
    "bom": '<svg viewBox="0 0 120 20" aria-hidden="true"><rect x="2" y="4" width="116" height="12" rx="6" fill="#2E4A5C"/><rect x="2" y="4" width="116" height="4" rx="2" fill="#4c6a7d"/></svg>',
    "medio": '<svg viewBox="0 0 120 20" aria-hidden="true"><rect x="2" y="4" width="116" height="12" rx="6" fill="#2E4A5C"/><rect x="2" y="4" width="116" height="4" rx="2" fill="#4c6a7d"/><circle cx="34" cy="11" r="2.6" fill="#B0603A"/><circle cx="80" cy="9" r="2" fill="#B0603A"/></svg>',
    "ruim": '<svg viewBox="0 0 120 20" aria-hidden="true"><rect x="2" y="4" width="116" height="12" rx="6" fill="#2E4A5C"/><rect x="2" y="4" width="116" height="4" rx="2" fill="#4c6a7d"/><ellipse cx="22" cy="10" rx="7" ry="4" fill="#B0603A"/><ellipse cx="58" cy="11" rx="10" ry="4.5" fill="#9b4a26"/><circle cx="92" cy="9" r="3.5" fill="#B0603A"/><circle cx="104" cy="12" r="2.4" fill="#C9784A"/></svg>',
}
def rev_btn(v, t, sub, ativo=False):
    return f'<button type="button" data-v="{v}" aria-pressed="{"true" if ativo else "false"}">{ICONE_DUTO[v]}<b>{t}</b><small>{sub}</small></button>'

ferramentas = f"""<section class="secao" id="ferramentas">
  <div class="wrap">
{secao_head("", "Entenda e meça na prática", "Um simulador para entender a proteção catódica ao longo do duto e uma calculadora para usar no campo.")}

    <!-- SIMULADOR -->
    <article class="sim2 rv" id="simulador">
      <div class="sim2-topo">
        <div class="sim2-titulo">
          <p class="sim2-rot">01 · Simulador</p>
          <h3>Proteção catódica por corrente impressa</h3>
          <p class="sim2-desc">Ajuste o retificador e veja como o potencial se distribui ao longo do duto.</p>
        </div>
        <dl class="sim2-kpis">
          <div><dt>Corrente</dt><dd id="k-i">6,0 A</dd></div>
          <div><dt>Trecho protegido</dt><dd id="sim-cob">0%</dd></div>
          <div><dt>Potencial no fim</dt><dd id="k-fim">−0,77 V</dd></div>
        </dl>
      </div>

      <figure class="sim2-fig">
        <svg class="sim2-svg" id="sim2" tabindex="0" role="img" aria-label="Corte do terreno com retificador, leito de ânodos e duto enterrado, e abaixo o gráfico do potencial ao longo do duto. Passe o cursor para ler o valor em cada ponto."></svg>
        <figcaption class="sim2-legenda">
          <span><b>1</b>Retificador</span><span><b>2</b>Leito de ânodos</span><span><b>3</b>Duto de aço revestido</span>
          <span class="sep" aria-hidden="true"></span>
          <span><i style="background:#E8684A"></i>Abaixo do critério</span><span><i style="background:#3FB58A"></i>Protegido</span><span><i style="background:#A98BF5"></i>Sobreproteção</span>
        </figcaption>
      </figure>

      <div class="sim2-ctrl">
        <div class="c-bloco">
          <div class="c-tit"><label for="sim-i">Corrente do retificador</label><output id="sim-i-val" for="sim-i">6,0 A</output></div>
          <input type="range" class="sim2-range" id="sim-i" min="0" max="20" step="0.5" value="6">
          <div class="c-escala" aria-hidden="true"><span>0</span><span>5</span><span>10</span><span>15</span><span>20 A</span></div>
        </div>
        <div class="c-bloco">
          <div class="c-tit"><span id="lbl-rev">Revestimento do duto</span></div>
          <div class="sim2-seg" role="group" aria-labelledby="lbl-rev" id="sim-rev">
            <button type="button" data-v="bom" aria-pressed="false">Bom</button>
            <button type="button" data-v="medio" aria-pressed="true">Médio</button>
            <button type="button" data-v="ruim" aria-pressed="false">Ruim</button>
          </div>
          <p class="c-nota" id="rev-nota"></p>
        </div>
        <div class="c-bloco">
          <div class="c-tit"><span id="lbl-ext">Extensão do duto</span></div>
          <div class="sim2-seg" role="group" aria-labelledby="lbl-ext" id="sim-ext">
            <button type="button" data-v="5" aria-pressed="false">5 km</button>
            <button type="button" data-v="10" aria-pressed="true">10 km</button>
            <button type="button" data-v="20" aria-pressed="false">20 km</button>
          </div>
        </div>
      </div>

      <div class="sim2-status" id="sim-msg" role="status" aria-live="polite">
        <span class="dot" aria-hidden="true"></span>
        <p><b id="sim-msg-t"></b> <span id="sim-msg-p"></span></p>
        <a class="btn btn-sinal" id="sim-cta" href="#" target="_blank" rel="noopener">Dimensionar meu sistema</a>
      </div>
      <p class="sim2-nota">Modelo educativo simplificado. Potenciais em volts contra eletrodo de cobre/sulfato de cobre; critério usual de proteção do aço: −0,85 V ou mais negativo. O dimensionamento real depende de medições de campo e de projeto de engenharia.</p>
    </article>

    <!-- CALCULADORA -->
    <article class="sim2 calc2 rv" id="resistividade">
      <div class="sim2-topo">
        <div class="sim2-titulo">
          <p class="sim2-rot">02 · Calculadora</p>
          <h3>Resistividade do solo pelo método de Wenner</h3>
          <p class="sim2-desc">Informe o espaçamento entre os eletrodos e a resistência lida no terrômetro para classificar a agressividade do solo.</p>
        </div>
        <dl class="sim2-kpis">
          <div><dt>Resistividade</dt><dd id="w-rho">—</dd></div>
          <div><dt>Profundidade</dt><dd id="w-prof">—</dd></div>
          <div><dt>Leituras</dt><dd id="w-n">0</dd></div>
        </dl>
      </div>

      <figure class="sim2-fig">
        <svg class="sim2-svg calc2-svg" id="w2" role="img" aria-label="Corte do terreno com o arranjo de Wenner (terrômetro e quatro eletrodos igualmente espaçados) e, abaixo, o perfil de resistividade por espaçamento sobre as faixas de agressividade do solo."></svg>
        <figcaption class="sim2-legenda">
          <span><b>1</b>Terrômetro</span><span><b>2</b>Eletrodos de corrente (C1, C2)</span><span><b>3</b>Eletrodos de potencial (P1, P2)</span>
          <span class="sep" aria-hidden="true"></span>
          <span id="w-legenda-faixas"></span>
        </figcaption>
      </figure>

      <div class="calc2-ctrl">
        <div class="c-tit"><span>Leituras de campo</span>
          <div class="sim2-seg unid2" role="group" aria-label="Unidade" id="unid"><button type="button" data-u="m" aria-pressed="true">Ω·m</button><button type="button" data-u="cm" aria-pressed="false">Ω·cm</button></div>
        </div>
        <div class="leit-head"><span>Espaçamento (a)</span><span>Resistência (R)</span><span>Resistividade (ρ)</span><span></span></div>
        <div id="leituras"></div>
        <button class="btn-add" id="add-leit" type="button">+ Adicionar espaçamento</button>
      </div>

      <div class="sim2-status" id="w-status" role="status" aria-live="polite">
        <span class="dot" aria-hidden="true"></span>
        <p><b id="w-t"></b> <span id="w-p"></span></p>
        <div class="w-acoes">
          <button class="btn btn-contorno" type="button" id="copiar">Copiar resultados</button>
          <a class="btn btn-sinal" id="enviar" href="#" target="_blank" rel="noopener">Enviar a um engenheiro</a>
        </div>
      </div>
      <p class="sim2-nota">Cálculo: ρ = 2π × a × R, com o espaçamento a em metros e a resistência R em ohms. A profundidade investigada é aproximadamente igual ao espaçamento. Crave os eletrodos a no máximo 1/20 do espaçamento. Classificação de corrosividade usada como referência de mercado; a interpretação final cabe ao engenheiro responsável. Suas leituras ficam salvas só neste navegador.</p>
    </article>
  </div>
</section>"""

pagina("ferramentas.html", "Ferramentas | TESTETECH ENGINEERING",
       "Simulador de proteção catódica e calculadora de resistividade do solo pelo método de Wenner, gratuitos.",
       ferramentas, scripts=("ferramentas.js",))

# ================= PROJETOS =================
ROT_CAT = {"onshore": "Onshore", "offshore": "Offshore", "equip": "Equipamentos"}
def gal_item_claro(linha):
    m = re.search(r'data-c="(\w+)"', linha)
    cat = ROT_CAT.get(m.group(1), "") if m else ""
    return linha.replace('<span class="legenda">', f'<span class="gal-tag">{cat}</span><span class="legenda">', 1)
galeria_clara = "\n".join(gal_item_claro(l) for l in P["galeria_itens"].split("\n"))

projetos = f"""<section class="secao proj2" id="galeria">
  <div class="wrap">
{secao_head("", "Em campo, em terra e no mar", "Registros de obras, inspeções e equipamentos instalados pela TESTETECH em diferentes ambientes.")}
    <div class="proj2-barra rv">
      <div class="filtros" role="group" aria-label="Filtrar fotos">
        <button aria-pressed="true" data-f="todos">Todos</button>
        <button aria-pressed="false" data-f="onshore">Onshore</button>
        <button aria-pressed="false" data-f="offshore">Offshore</button>
        <button aria-pressed="false" data-f="equip">Equipamentos</button>
      </div>
      <span class="proj2-conta" id="gal-conta">7 registros</span>
    </div>
    <div class="gal-grid rv" id="gal-grid">
{galeria_clara}
    </div>
  </div>
</section>

{P["lightbox"]}"""

pagina("projetos.html", "Projetos | TESTETECH ENGINEERING",
       "Projetos da TESTETECH em campo: proteção catódica onshore e offshore, inspeções, retificadores e ânodos.",
       projetos)

# ================= PRODUTOS =================
def passo_compra(n, t, p):
    return f'      <div class="compra-passo rv"><b>{n}</b><h3>{t}</h3><p>{p}</p></div>'

def pag_card(ico, titulo, texto, metodos, botao, href, principal=False):
    cls = "pag principal" if principal else "pag"
    btn = "btn-sinal" if principal else "btn-escuro"
    alvo = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
    ms = "".join(f"<span>{m}</span>" for m in metodos)
    return (f'      <article class="{cls}">\n'
            f'        <span class="ico"><svg><use href="#{ico}"/></svg></span>\n'
            f'        <h3>{titulo}</h3>\n'
            f'        <p>{texto}</p>\n'
            f'        <div class="metodos">{ms}</div>\n'
            f'        <a class="btn {btn}" href="{href}"{alvo}>{botao}</a>\n'
            f'      </article>')

def faq(p, r):
    return f'      <details><summary>{p}</summary><p>{r}</p></details>'

pag_cards = "\n".join([
    pag_card("i-pix", "Clientes no Brasil", "Pix, boleto ou cartão de crédito à vista ou parcelado em até 3x, com parcela mínima de R$ 300.",
             ["Pix", "Boleto", "Crédito", "Até 3x"], "Receber link de pagamento",
             WPP + "Ol%C3%A1%21%20Quero%20receber%20o%20link%20de%20pagamento.", principal=True),
    pag_card("i-banco", "Empresas", "Compra faturada, com pagamento por boleto a prazo, para empresas, construtoras, distribuidores e órgãos públicos.",
             ["Faturado", "Boleto a prazo", "CNPJ"], "Solicitar compra faturada",
             WPP + "Ol%C3%A1%21%20Quero%20comprar%20com%20pagamento%20faturado."),
    pag_card("i-globo", "Clientes no exterior", "América Latina e África: peça um orçamento e pague por transferência internacional em dólar ou euro, pelo câmbio do dia.",
             ["USD", "EUR", "Transferência"], "Pedir orçamento internacional",
             WPP + "Hello%21%20I%27d%20like%20a%20quote%20for%20an%20international%20order."),
])

produtos = f"""<section class="secao loja" id="equipamentos">
  <div class="wrap">
{secao_head("", "Produtos para proteção catódica", "Uma prévia do nosso catálogo. Em Ver mais detalhes você confere preço, estoque e variações e finaliza a compra na loja online.")}
    <div class="loja-barra rv">
      <div class="filtros loja-filtros" role="group" aria-label="Filtrar por categoria" id="loja-filtros"></div>
      <div class="loja-dir">
        <span class="loja-conta" id="loja-conta"></span>
        <a class="btn btn-escuro loja-ir" id="loja-ir" href="#" target="_blank" rel="noopener"><svg><use href="#i-carrinho"/></svg>Ir para a loja</a>
      </div>
    </div>
    <div class="loja-grid" id="prod-grid" data-loja></div>
    <p class="aviso">Preços sem impostos: os impostos são somados no fechamento do pedido.</p>
  </div>
</section>

<section class="secao branco">
  <div class="wrap">
{secao_head("", "Três jeitos de fazer seu pedido")}
    <div class="compra-passos">
{passo_compra("01", "Pronta entrega", "Itens em estoque são despachados em até 2 dias úteis depois da confirmação do pagamento.")}
{passo_compra("02", "Sob encomenda", "Se o item estiver em falta, você compra do mesmo jeito e recebe em cerca de 28 dias.")}
{passo_compra("03", "Sob medida e serviços", "Itens especiais e serviços de projeto, inspeção, medição e instalação são feitos por orçamento.")}
    </div>
  </div>
</section>

<section class="secao" id="pagamento">
  <div class="wrap">
{secao_head("", "Formas de pagamento", "Para clientes no Brasil, empresas e pedidos do exterior.")}
    <div class="pag-grid rv">
{pag_cards}
    </div>
  </div>
</section>

<section class="secao branco" id="duvidas">
  <div class="wrap">
{secao_head("", "Dúvidas frequentes")}
    <div class="faq rv">
{faq("Os preços já incluem impostos?", "Não. Os impostos são calculados e somados no fechamento do pedido, conforme os dados da compra.")}
{faq("Como funciona o frete?", "O frete pode ser um valor fixo por região, retirada combinada com a equipe ou, para itens pesados, combinado depois da compra.")}
{faq("Em quanto tempo o pedido é enviado?", "Itens em estoque são despachados em até 2 dias úteis depois da confirmação do pagamento. O código de rastreio chega por e-mail e WhatsApp. O prazo de entrega depende da região.")}
{faq("E se o produto estiver sem estoque?", "Você pode comprar normalmente como encomenda. O prazo de reposição é de cerca de 28 dias.")}
{faq("Qual é a garantia?", "Os produtos têm garantia de 30 dias contra defeito de fabricação.")}
{faq("Posso parcelar?", "Sim, no cartão de crédito em até 3x, com parcela mínima de R$ 300. Empresas também podem comprar faturado, com boleto a prazo.")}
{faq("Vocês vendem para fora do Brasil?", "Sim, para a América Latina e a África, por orçamento e transferência internacional em dólar ou euro.")}
{faq("Os serviços podem ser comprados pelo site?", "Os serviços de projeto, inspeção, medições e instalação são contratados por orçamento. Use o botão Pedir orçamento e um engenheiro retorna com a proposta.")}
    </div>
  </div>
</section>"""

pagina("produtos.html", "Produtos | TESTETECH ENGINEERING",
       "Ânodos inertes (MMO, ferro-silício e grafite), retificadores, eletrodos de referência, cabos e conectores, caixas de medição e instrumentos.",
       produtos)


# ================= CONTATO =================
def canal(href, ico, titulo, texto, kato=False, externo=False):
    attr = ' data-kato="orcamento"' if kato else ""
    if externo: attr += ' target="_blank" rel="noopener"'
    return (f'      <a class="canal rv" href="{href}"{attr}>\n'
            f'        <span class="ico"><svg><use href="#{ico}"/></svg></span>\n'
            f'        <span><b>{titulo}</b>{texto}</span>\n'
            f'        <svg class="seta"><use href="#i-seta"/></svg>\n'
            f'      </a>')

canais = "\n".join([
    canal("https://wa.me/5522998103245?text=Ol%C3%A1%21%20Vim%20pelo%20site%20e%20gostaria%20de%20falar%20com%20a%20equipe.", "i-wpp", "WhatsApp", "+55 22 99810-3245 · resposta mais rápida", externo=True),
    canal("mailto:contato@testetech.com.br", "i-mail", "E-mail", "contato@testetech.com.br"),
    canal("contato.html", "i-kato", "Pedido de orçamento guiado", "O assistente Kato monta seu pedido em 6 perguntas", kato=True),
    canal("produtos.html#pagamento", "i-pix", "Formas de pagamento", "Pix, boleto, cartão em até 3x e faturado para empresas"),
])

contato_pg = f"""<section class="secao contato2">
  <div class="wrap">
{secao_head("", "Como prefere falar com a gente?", "Escolha o canal que preferir. Um engenheiro responde e, se for o caso, prepara a proposta para o seu ativo.")}
    <div class="contato-grid">
      <div>
        <div class="canais">
{canais}
        </div>
        <p class="aviso">Atendimento em português.</p>
      </div>

      <form class="form-contato rv" id="form-contato" novalidate>
        <h3>Envie sua mensagem</h3>
        <p class="desc">Preencha e escolha como enviar. A mensagem já chega escrita para a equipe.</p>
        <div class="f-dupla">
          <label class="f-campo"><span>Nome</span><input name="nome" autocomplete="name" required></label>
          <label class="f-campo"><span>Empresa</span><input name="empresa" autocomplete="organization"></label>
        </div>
        <label class="f-campo"><span>Assunto</span>
          <select name="assunto">
            <option>Orçamento de serviço</option>
            <option>Compra de produto</option>
            <option>Dúvida técnica</option>
            <option>Pagamento</option>
            <option>Outro assunto</option>
          </select>
        </label>
        <label class="f-campo"><span>Mensagem</span><textarea name="mensagem" rows="5" required placeholder="Conte o que você precisa: tipo de ativo, local, prazo…"></textarea></label>
        <p class="f-erro" id="f-erro" role="alert"></p>
        <div class="f-acoes">
          <button class="btn btn-sinal" type="submit" data-via="wpp"><svg><use href="#i-wpp"/></svg>Enviar pelo WhatsApp</button>
          <button class="btn btn-contorno-claro" type="submit" data-via="email"><svg><use href="#i-mail"/></svg>Enviar por e-mail</button>
        </div>
      </form>
    </div>
  </div>
</section>"""

pagina("contato.html", "Contato | TESTETECH ENGINEERING",
       "Fale com a TESTETECH ENGINEERING pelo WhatsApp ou e-mail, ou monte seu pedido de orçamento.",
       contato_pg, scripts=("contato.js",), cta=True)

print("páginas geradas:", [a for a, _ in ABAS])
