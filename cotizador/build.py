"""Genera cotizador.html (página publicada en claude.ai) y cotizador-offline.html (archivo independiente)."""
import base64, pathlib
d = pathlib.Path(__file__).parent
src = (d/'cotizador.src.html').read_text()
bg = 'data:image/jpeg;base64,' + base64.b64encode((d/'assets/membrete.jpg').read_bytes()).decode()
fi = 'data:image/png;base64,' + base64.b64encode((d/'assets/firma.png').read_bytes()).decode()
page = src.replace('"__BG__"', '"'+bg+'"').replace('url("__BG__")', 'url("'+bg+'")').replace('"__FIRMA__"', '"'+fi+'"')
(d/'cotizador.html').write_text(page)

JSZ = '<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>'
JPDF = '<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>'
inline = lambda f: '<script>' + (d/'vendor'/f).read_text().replace('</script', '<\\/script') + '</script>'
off = page.replace(JSZ, inline('jszip.min.js')).replace(JPDF, inline('jspdf.umd.min.js'))
assert JSZ not in off and JPDF not in off
(d/'cotizador-offline.html').write_text('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + off + '</body></html>')
print('ok')
