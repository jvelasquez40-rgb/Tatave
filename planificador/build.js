// Genera dist/: los PDF en blanco, la app de un solo archivo y el ZIP con todo.
const fs = require('fs'), path = require('path');
const PDFLib = require('pdf-lib'), fontkit = require('@pdf-lib/fontkit'), JSZip = require('jszip');
const Plantilla = require('./src/plantilla.js');
const aqui = (...p) => path.join(__dirname, ...p);
const lib = p => fs.readFileSync(aqui('node_modules', p), 'utf8');

(async () => {
  const fuentes = { media: fs.readFileSync(aqui('src/fonts/Montserrat_500Medium.ttf')), negrita: fs.readFileSync(aqui('src/fonts/Montserrat_700Bold.ttf')) };
  fs.rmSync(aqui('dist'), { recursive: true, force: true }); fs.mkdirSync(aqui('dist'));
  const salida = {};
  for (const [t, n] of [['carta', 'Carta'], ['a4', 'A4']])
    salida[`Mi planificador empresarial - ${n}.pdf`] = await Plantilla.crear({ PDFLib, fontkit, fuentes, tamano: t });
  const piezas = {
    LIBS: ['pdf-lib/dist/pdf-lib.min.js', '@pdf-lib/fontkit/dist/fontkit.umd.min.js', 'jszip/dist/jszip.min.js']
      .map(p => '<script>' + lib(p).replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL.*/g, '') + '</script>').join('\n'),
    PLANTILLA: fs.readFileSync(aqui('src/plantilla.js'), 'utf8'),
    MEDIA: fuentes.media.toString('base64'), NEGRITA: fuentes.negrita.toString('base64'),
  };
  salida['Mi planificador empresarial.html'] = fs.readFileSync(aqui('src/app.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => piezas[k]);
  salida['LEEME.txt'] = fs.readFileSync(aqui('src/LEEME.txt'), 'utf8').replace(/\n/g, '\r\n');
  const zip = new JSZip();
  for (const [n, d] of Object.entries(salida)) { fs.writeFileSync(aqui('dist', n), d); zip.file('Mi planificador empresarial/' + n, d); }
  fs.writeFileSync(aqui('dist/Mi-planificador-empresarial.zip'), await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  for (const f of fs.readdirSync(aqui('dist'))) console.log(f, fs.statSync(aqui('dist', f)).size);
})();
