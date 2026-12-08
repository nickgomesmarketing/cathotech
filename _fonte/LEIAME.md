# Fonte do site

As páginas `.html` da raiz são geradas a partir destes arquivos. Para regerar:

```
python3 _fonte/montar.py .
python3 _fonte/gerar_i18n.py .
```

- `montar.py`: estrutura e textos em português de todas as páginas.
- `en.py`: tradução para inglês (português → inglês).
- `gerar_i18n.py`: gera `assets/i18n.js`; com `--faltando`, lista textos sem tradução.
