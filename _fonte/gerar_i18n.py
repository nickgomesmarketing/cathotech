"""Gera assets/i18n.js a partir do dicionário en.py e lista textos sem tradução.
Uso: python3 gerar_i18n.py <pasta-do-repositorio> [--faltando]
"""
import sys, os, re, json, glob
from html.parser import HTMLParser
from urllib.parse import unquote

DEST = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from en import EN

def norm(s): return re.sub(r"\s+", " ", s).strip()

ATRS = {"placeholder", "aria-label", "title", "alt", "data-legenda"}

class Coletor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.pilha = []; self.textos = set(); self.no_i18n = 0
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        vazio = tag in ("meta", "link", "input", "br", "img", "use", "path", "rect", "circle", "line", "ellipse", "polyline", "stop")
        if not vazio:
            self.pilha.append((tag, "data-no-i18n" in d))
            if "data-no-i18n" in d: self.no_i18n += 1
        if self.no_i18n: return
        for k, v in attrs:
            if k in ATRS and v and norm(v): self.textos.add(norm(v))
            if k == "href" and v and v.startswith("https://wa.me/") and "text=" in v:
                self.textos.add(norm(unquote(v.split("text=", 1)[1])))
        if tag == "meta" and d.get("name") == "description": self.textos.add(norm(d.get("content", "")))
    def handle_endtag(self, tag):
        if not any(t == tag for t, _ in self.pilha): return
        while self.pilha:
            t, ni = self.pilha.pop()
            if ni: self.no_i18n -= 1
            if t == tag: break
    def handle_data(self, data):
        if self.no_i18n or not self.pilha: return
        if self.pilha[-1][0] in ("script", "style"): return
        s = norm(data)
        if s and re.search(r"[A-Za-zÀ-ú]", s): self.textos.add(s)

def textos_html():
    todos = set()
    for f in sorted(glob.glob(os.path.join(DEST, "*.html"))):
        c = Coletor(); c.feed(open(f, encoding="utf-8").read()); todos |= c.textos
        m = re.search(r"<title>(.*?)</title>", open(f, encoding="utf-8").read())
        if m: todos.add(norm(m.group(1)))
    return todos

def textos_js():
    todos = set()
    for f in ["site.js", "ferramentas.js", "contato.js"]:
        js = open(os.path.join(DEST, "assets", f), encoding="utf-8").read()
        for m in re.finditer(r'\b(?:L|t)\("((?:[^"\\]|\\.)*)"', js): todos.add(m.group(1))
        for m in re.finditer(r'\b(?:nome|desc|cat|selo|nota|curto|frase):\s*"((?:[^"\\]|\\.)*)"', js):
            if re.search(r"[A-Za-zÀ-ú]{2}", m.group(1)): todos.add(m.group(1))
    return {x for x in todos if re.search(r"[A-Za-zÀ-ú]", x)}

IGNORAR = {"TESTETECH", "ENGINEERING", "TESTETECH ENGINEERING", "WhatsApp", "E-mail", "Onshore", "Offshore", "Naval", "Industrial",
           "Pix", "USD", "EUR", "CNPJ", "ICCP", "PT", "EN", "Kato", "Ω·m", "Ω·cm", "C1", "C2", "P1", "P2", "km", "Nick Gomes",
           "contato@testetech.com.br", "+55 22 99810-3245", "DC", "Idioma / Language", "V Cu/CuSO₄", "a", "×", "nickgomes.com"}

textos = (textos_html() | textos_js()) - IGNORAR
faltando = sorted(t for t in textos if t not in EN and not re.fullmatch(r"[\d\s.,−+%°ΩVAkm·/()×:-]+", t))

if "--faltando" in sys.argv:
    for t in faltando: print(repr(t))
    print(f"\n{len(faltando)} sem tradução de {len(textos)}")
    sys.exit(0)

motor = open(os.path.join(AQUI, "i18n_motor.js"), encoding="utf-8").read()
dic = json.dumps(EN, ensure_ascii=False, indent=0, sort_keys=True)
saida = "/* Dicionário português → inglês do site. Para corrigir uma tradução, edite o texto depois dos dois-pontos. */\nvar TT_EN = " + dic + ";\n\n" + motor
open(os.path.join(DEST, "assets", "i18n.js"), "w", encoding="utf-8").write(saida)
print(f"i18n.js gerado: {len(EN)} traduções; {len(faltando)} textos ainda sem tradução")
