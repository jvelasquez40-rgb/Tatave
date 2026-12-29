/* Dibuja el planificador como PDF rellenable. Lo usan build.js (Node) y la app (navegador). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Plantilla = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const CLAVES = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
  const N = { filas: 16, enfoque: 2, prioridades: 3, tareas: 10, habitos: 5, notas: 4, bienestar: 4 };
  const TAMANOS = { carta: [792, 612], a4: [841.89, 595.28] };
  const dos = n => String(n).padStart(2, '0');

  // La letra estándar de los formularios PDF no incluye emojis ni otros alfabetos.
  function limpiar(texto, fuente) {
    let s = '';
    for (const c of String(texto).normalize('NFC').replace(/\s+/g, ' ')) {
      try { fuente.encodeText(c); s += c; } catch (e) { /* carácter no disponible */ }
    }
    return s.trim();
  }

  function lineas(texto, fuente, tam, ancho) {
    let n = 1, usado = 0;
    const esp = fuente.widthOfTextAtSize(' ', tam);
    for (const p of texto.split(' ')) {
      const w = fuente.widthOfTextAtSize(p, tam);
      if (w > ancho) return 99;
      if (usado && usado + esp + w > ancho) { n++; usado = w; } else usado += (usado ? esp : 0) + w;
    }
    return n;
  }

  async function crear({ PDFLib, fontkit, fuentes, tamano = 'carta', datos = {}, id = '' }) {
    const { PDFDocument, StandardFonts, PDFName, PDFString, PDFHexString, rgb,
      pushGraphicsState, popGraphicsState, drawEllipse } = PDFLib;
    const hex = h => rgb(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
    const C = { morado: hex('#3B2250'), malva: hex('#CDA6AF'), rosa: hex('#8E5C66'), durazno: hex('#F8CB94'),
      linea: hex('#D9C3CA'), blanco: hex('#FFFFFF') };

    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const negrita = await doc.embedFont(fuentes.negrita, { subset: true });
    const media = await doc.embedFont(fuentes.media, { subset: true });
    const helv = await doc.embedFont(StandardFonts.Helvetica);
    doc.setTitle('Menos ruido. Más intención. Planificador semanal', { showInWindowTitleBar: true });
    doc.setLanguage('es');
    doc.setSubject(id ? 'semana:' + id : 'Planificador semanal');

    const [W, H] = TAMANOS[tamano];
    const page = doc.addPage([W, H]);
    const form = doc.getForm();
    const M = 28, LADO = 190, HUECO = 14;
    const XL = W - M - LADO, GW = XL - HUECO - M, FIN = H - M, INI = 80;

    // Las coordenadas de estas funciones se miden desde arriba.
    const caja = (x, y, w, h, color) => page.drawRectangle({ x, y: H - y - h, width: w, height: h, color });
    const linea = (x1, y1, x2, y2, color = C.linea, grosor = 0.6) =>
      page.drawLine({ start: { x: x1, y: H - y1 }, end: { x: x2, y: H - y2 }, color, thickness: grosor });
    const texto = (t, x, y, size, font = negrita, color = C.morado) => page.drawText(t, { x, y: H - y, size, font, color });
    const centrado = (t, cx, y, size, font, color) => texto(t, cx - font.widthOfTextAtSize(t, size) / 2, y, size, font, color);
    const ayuda = (campo, t) => campo.acroField.dict.set(PDFName.of('TU'), PDFHexString.fromText(t));

    function campo(nombre, desc, x, y, w, h, { tam = 8.5, multi = false, centro = false } = {}) {
      const f = form.createTextField(nombre);
      if (multi) f.enableMultiline();
      if (centro) f.setAlignment(PDFLib.TextAlignment.Center);
      f.addToPage(page, { x, y: H - y - h, width: w, height: h, font: helv, textColor: C.morado,
        backgroundColor: undefined, borderColor: undefined, borderWidth: 0 });
      const v = limpiar(datos[nombre] || '', helv);
      const cabe = t => multi ? lineas(v, helv, t, w - 5) * t * 1.2 <= h - 1 : helv.widthOfTextAtSize(v, t) <= w - 5;
      while (v && tam > 4 && !cabe(tam)) tam -= 0.25;
      f.setFontSize(tam);
      if (v) f.setText(v);
      f.updateAppearances(helv);
      ayuda(f, desc);
    }

    function marca(nombre, desc, cx, cy, r, redonda) {
      const forma = { borderColor: redonda ? C.rosa : C.morado, borderWidth: 0.8 };
      if (redonda) page.drawCircle({ x: cx, y: H - cy, size: r, ...forma });
      else page.drawRectangle({ x: cx - r, y: H - cy - r, width: r * 2, height: r * 2, ...forma });
      const f = form.createCheckBox(nombre), p = 1.5; // área táctil algo mayor que el dibujo
      f.addToPage(page, { x: cx - r - p, y: H - cy - r - p, width: 2 * (r + p), height: 2 * (r + p),
        textColor: C.morado, backgroundColor: undefined, borderColor: undefined, borderWidth: 0 });
      f.updateAppearances(() => {
        const c = r + p, sin = { borderWidth: 0, borderColor: undefined, rotate: PDFLib.degrees(0) };
        const punto = redonda
          ? drawEllipse({ ...sin, x: c, y: c, xScale: r - 1, yScale: r - 1, color: C.rosa })
          : PDFLib.drawRectangle({ ...sin, x: c - r + 1.5, y: c - r + 1.5, width: 2 * r - 3, height: 2 * r - 3, color: C.morado,
              xSkew: PDFLib.degrees(0), ySkew: PDFLib.degrees(0) });
        const on = [pushGraphicsState(), ...punto, popGraphicsState()];
        return { normal: { on, off: [] }, down: { on, off: [] } };
      });
      if (datos[nombre]) f.check();
      ayuda(f, desc);
    }

    const titulo = (t, x, y, w, fondo, color) => { caja(x, y, w, 16, fondo); texto(t, x + 7, y + 11, 7.5, negrita, color); };

    // Encabezado
    texto('PLANIFICADOR SEMANAL', M, 34, 7);
    texto('Menos ruido. Más intención.', M, 58, 23);
    texto('SEMANA DEL', XL, 34, 7);
    campo('semana', 'Semana del', XL, 40, LADO, 17, { tam: 10 });
    linea(XL, 58, XL + LADO, 58);
    linea(M, 69, W - M, 69, C.morado, 0.7);

    // Días
    const ALTO_NOTAS = 16 + 17.5 * N.notas, finGrid = FIN - ALTO_NOTAS - 10, CAB = 31;
    const cw = GW / 7, rh = (finGrid - INI - CAB) / N.filas;
    DIAS.forEach((d, i) => {
      const x = M + i * cw, finde = i > 4, tinta = finde ? C.morado : C.blanco;
      caja(x, INI, cw, CAB, finde ? C.malva : C.morado);
      centrado(d.toUpperCase(), x + cw / 2, INI + 12, 7.5, negrita, tinta);
      // la fecha va sobre una pastilla blanca para que se lea en cualquier visor
      caja(x + 12, INI + 16, cw - 24, 11.5, C.blanco);
      campo(CLAVES[i] + '_fecha', 'Fecha del ' + d, x + 12, INI + 16, cw - 24, 11.5, { tam: 7.5, centro: true });
      for (let r = 0; r < N.filas; r++) {
        const y = INI + CAB + r * rh;
        if (r < N.filas - 1) linea(x + 5, y + rh, x + cw - 5, y + rh);
        campo(`${CLAVES[i]}_${dos(r + 1)}`, `${d}, línea ${r + 1}`, x + 3, y + 1, cw - 6, rh - 1.5, { tam: 8, multi: true });
      }
    });
    for (let i = 0; i <= 7; i++) linea(M + i * cw, INI, M + i * cw, finGrid, i === 6 ? C.malva : C.morado, 0.7);
    linea(M, finGrid, M + GW, finGrid, C.morado, 0.7);

    // Notas y bienestar
    const yn = finGrid + 10, wn = GW * 0.58, xb = M + wn + 12, wb = GW - wn - 12;
    titulo('NOTAS', M, yn, wn, C.durazno, C.morado);
    titulo('MI ESPACIO DE BIENESTAR', xb, yn, wb, C.malva, C.morado);
    for (let r = 0; r < N.notas; r++) {
      const y = yn + 16 + r * 17.5;
      campo(`notas_${r + 1}`, `Notas, línea ${r + 1}`, M, y + 1, wn, 16);
      campo(`bienestar_${r + 1}`, `Mi espacio de bienestar, línea ${r + 1}`, xb, y + 1, wb, 16);
      linea(M, y + 17.5, M + wn, y + 17.5); linea(xb, y + 17.5, xb + wb, y + 17.5);
    }

    // Columna lateral
    let y = INI;
    titulo('ENFOQUE SEMANAL', XL, y, LADO, C.durazno, C.morado);
    texto('¿En qué quiero concentrarme esta semana?', XL + 1, y + 27, 7, media);
    y += 30;
    for (let r = 1; r <= N.enfoque; r++, y += 17) {
      campo(`enfoque_${r}`, `Enfoque semanal, línea ${r}`, XL, y + 1, LADO, 15.5); linea(XL, y + 17, XL + LADO, y + 17);
    }
    y += 10;
    titulo('MIS 3 PRIORIDADES', XL, y, LADO, C.morado, C.blanco); y += 17;
    for (let r = 1; r <= N.prioridades; r++, y += 19) {
      texto(dos(r), XL + 2, y + 14.5, 8);
      campo(`prioridad_${r}`, `Prioridad ${r}`, XL + 18, y + 2, LADO - 18, 16.5, { tam: 9 });
      linea(XL + 18, y + 19, XL + LADO, y + 19);
    }
    y += 10;
    titulo('TAREAS PENDIENTES', XL, y, LADO, C.rosa, C.blanco); y += 17;
    const altoHab = 16 + 13 + N.habitos * 15, ht = (FIN - altoHab - 10 - y) / N.tareas;
    for (let r = 1; r <= N.tareas; r++, y += ht) {
      marca(`tarea_${r}_ok`, `Tarea ${r} hecha`, XL + 7, y + ht - 6, 4, false);
      campo(`tarea_${r}`, `Tarea pendiente ${r}`, XL + 18, y + 1, LADO - 18, ht - 1.5);
      linea(XL + 18, y + ht, XL + LADO, y + ht);
    }
    y = FIN - altoHab;
    titulo('CONTROL DE HÁBITOS', XL, y, LADO, C.malva, C.morado); y += 29;
    const paso = 14, x0 = XL + LADO - 7 * paso + paso / 2;
    ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((l, i) => centrado(l, x0 + i * paso, y - 3, 7, negrita, C.morado));
    for (let r = 1; r <= N.habitos; r++, y += 15) {
      campo(`habito_${r}`, `Hábito ${r}`, XL, y, LADO - 7 * paso - 6, 14.5, { tam: 8 });
      linea(XL, y + 15, XL + LADO - 7 * paso - 6, y + 15);
      CLAVES.forEach((k, i) => marca(`habito_${r}_${k}`, `Hábito ${r}, ${DIAS[i]}`, x0 + i * paso, y + 9, 4.4, true));
    }

    // Botón que se ve en pantalla pero no se imprime
    const boton = form.createButton('vaciar');
    boton.addToPage('Vaciar para otra semana', page, { x: XL - HUECO - 112, y: H - 58, width: 112, height: 17, font: helv,
      textColor: C.morado, backgroundColor: hex('#F6ECEF'), borderColor: C.malva, borderWidth: 0.7 });
    boton.setFontSize(8); boton.updateAppearances(helv);
    ayuda(boton, 'Borra todo lo escrito para empezar otra semana. Guarda antes una copia.');
    const w = boton.acroField.getWidgets()[0];
    w.dict.set(PDFName.of('F'), doc.context.obj(0));
    w.dict.set(PDFName.of('A'), doc.context.obj({ S: 'JavaScript', JS: PDFString.of(
      'if (app.alert("Se borrara todo lo escrito en esta hoja. Ya guardaste una copia?", 2, 2) == 4) this.resetForm();'
    ) }));

    return doc.save({ updateFieldAppearances: false });
  }

  async function leer(PDFLib, bytes) {
    const doc = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
    const datos = {};
    for (const f of doc.getForm().getFields()) {
      if (f instanceof PDFLib.PDFTextField) { const t = f.getText(); if (t) datos[f.getName()] = t.replace(/\s+/g, ' ').trim(); }
      else if (f instanceof PDFLib.PDFCheckBox && f.isChecked()) datos[f.getName()] = true;
    }
    const campos = new Set(doc.getForm().getFields().map(f => f.getName()));
    if (!campos.has('lunes_01') || !campos.has('prioridad_1')) throw new Error('no es una hoja de este planificador');
    const m = /^semana:(\d{4}-\d\d-\d\d)$/.exec(doc.getSubject() || '');
    return { id: m ? m[1] : '', datos };
  }

  return { crear, leer, DIAS, CLAVES, N, dos };
});
