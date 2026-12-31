// Riunisce index.html, css e js in un solo file da aprire o condividere: node tools/componi.mjs
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const qui=new URL('..',import.meta.url), leggi=f=>readFileSync(new URL(f,qui),'utf8');
let js='';
const html=leggi('index.html')
  .replace(/<link rel="stylesheet" href="(css\/[^"]+)">/,(_,f)=>`<style>\n${leggi(f)}</style>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>\n?/g,(_,f)=>{ js+=leggi(f); return ''; })
  .replace('</body>',()=>`<script>\n${js}</script>\n</body>`);
mkdirSync(new URL('dist/',qui),{recursive:true}); writeFileSync(new URL('dist/astra-1351.html',qui),html);
console.log(`dist/astra-1351.html · ${Math.round(html.length/1024)} KB`);
