# Tatave Gastos

App para registrar tus gastos del día **por voz** y descubrir tus **gastos hormiga**.
Funciona en computadora, iPad y teléfono, se instala como app con su propio icono y sirve sin internet.

## Qué hace
- **Dictar gastos:** toca el micrófono y di “gasté 4 dólares en café” o “café 3.50 y taxi 12” (varios gastos a la vez).
- **Total del día** y, si defines un presupuesto diario, cuánto te queda o cuánto ahorraste (tu “profit” del día).
- **Categorías automáticas** (comida, café y antojos, transporte, delivery, suscripciones…), que puedes corregir tocando el gasto.
- **Gastos hormiga 🐜:** cuánto se va en gastos pequeños, cuáles se repiten más y cuánto te cuestan al mes y al año.
- **Historial** de 7 días, 30 días o todo, por categoría y por día.
- **Exportar a Excel (CSV)** y copia de seguridad para pasar tus datos a otro dispositivo.

Los datos se guardan sólo en el dispositivo (no hay servidor ni cuentas).

## Publicarla (para abrirla desde cualquier dispositivo)
La forma más fácil es GitHub Pages:
1. En GitHub: **Settings → Pages**.
2. En *Source* elige **Deploy from a branch**, la rama `main` (o esta rama) y carpeta `/ (root)`. Guarda.
3. En un minuto tendrás la dirección `https://<tu-usuario>.github.io/Tatave/`.

(Si el repositorio es privado y tu plan no permite Pages, puedes arrastrar la carpeta a https://app.netlify.com/drop.)

## Instalar el icono
- **iPhone / iPad:** abre la dirección en Safari → Compartir → *Agregar a pantalla de inicio*.
- **Android:** Chrome → menú ⋮ → *Instalar app*.
- **Computadora:** Chrome o Edge → icono de instalar en la barra de direcciones.

## Sobre la voz
El dictado directo funciona en Chrome, Edge y Safari. Si en algún dispositivo el botón no puede usar el micrófono
(por ejemplo en algunos iPhone con la app instalada), toca el campo de texto y usa el **micrófono del teclado**; la app entiende la frase igual.

## Archivos
- `index.html` — toda la app
- `manifest.webmanifest`, `icons/` — icono y datos para instalarla
- `sw.js` — permite usarla sin conexión
