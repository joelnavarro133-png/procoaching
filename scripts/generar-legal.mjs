// Convierte legal/terminos.md y legal/privacidad.md en web/js/legal.js (lo que muestra la app).
// Uso: node scripts/generar-legal.mjs   ·   Al cambiar el texto, sube VERSION: todos vuelven a aceptar.
import { readFileSync, writeFileSync } from 'node:fs';

const VERSION = '1.0';
const FECHA = '2026-12-01';
const raiz = new URL('../', import.meta.url);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const linea = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+[a-z])/g, '<a href="mailto:$1">$1</a>');

function mdAHtml(md) {
  const out = [];
  const lineas = md.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lineas.length) {
    const l = lineas[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{1,3}) (.+)$/.exec(l))) { const n = m[1].length; out.push(`<h${n + 1}>${linea(m[2])}</h${n + 1}>`); i++; continue; }
    if (/^\|/.test(l)) {
      const filas = [];
      while (i < lineas.length && /^\|/.test(lineas[i])) { filas.push(lineas[i]); i++; }
      const celdas = f => f.replace(/^\||\|$/g, '').split('|').map(c => linea(c.trim()));
      const cab = celdas(filas[0]);
      const cuerpo = filas.slice(2).map(celdas);
      out.push('<div class="legal-tabla"><table><thead><tr>' + cab.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' +
        cuerpo.map(f => '<tr>' + f.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^(\d+\.|-) /.test(l)) {
      const ord = /^\d+\./.test(l), items = [];
      while (i < lineas.length && /^(\d+\.|-) /.test(lineas[i])) { items.push(lineas[i].replace(/^(\d+\.|-) /, '')); i++; }
      out.push(`<${ord ? 'ol' : 'ul'}>` + items.map(x => `<li>${linea(x)}</li>`).join('') + `</${ord ? 'ol' : 'ul'}>`);
      continue;
    }
    const par = [];
    while (i < lineas.length && lineas[i].trim() && !/^(#|\||\d+\. |- )/.test(lineas[i])) { par.push(lineas[i]); i++; }
    out.push(`<p>${linea(par.join(' '))}</p>`);
  }
  return out.join('\n');
}

const terminos = mdAHtml(readFileSync(new URL('legal/terminos.md', raiz), 'utf8'));
const privacidad = mdAHtml(readFileSync(new URL('legal/privacidad.md', raiz), 'utf8'));
const js = `// Generado por scripts/generar-legal.mjs desde legal/*.md — no editar a mano.
window.TEXTO_LEGAL = ${JSON.stringify({ version: VERSION, fecha: FECHA, terminos, privacidad }, null, 1)};
`;
writeFileSync(new URL('web/js/legal.js', raiz), js);
console.log('web/js/legal.js · versión', VERSION, '·', js.length, 'bytes');
