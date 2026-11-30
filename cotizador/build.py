import base64, pathlib, sys
d = pathlib.Path(__file__).parent
src = (d/'cotizador.src.html').read_text()
bg = 'data:image/jpeg;base64,' + base64.b64encode((d/'assets/membrete.jpg').read_bytes()).decode()
fi = 'data:image/png;base64,' + base64.b64encode((d/'assets/firma.png').read_bytes()).decode()
(d/'cotizador.html').write_text(src.replace('"__BG__"', '"'+bg+'"').replace('url("__BG__")', 'url("'+bg+'")').replace('"__FIRMA__"', '"'+fi+'"'))
print('ok')
