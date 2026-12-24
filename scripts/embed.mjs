import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const content=JSON.parse(await readFile(resolve(root,'web/default.json'),'utf8'));
const assets={};
const types={'.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml','.pdf':'application/pdf','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
for(const file of await readdir(resolve(root,'assets'))){const type=types[extname(file)];if(type)assets['/assets/'+file]={type,data:(await readFile(resolve(root,'assets',file))).toString('base64')}}
for(const file of ['style.css','app.js','admin.css','admin.js'])assets['/'+file]={type:types[extname(file)],data:(await readFile(resolve(root,'web',file))).toString('base64')};
const src='const ASSETS='+JSON.stringify(assets)+';\nconst DEFAULT_CONTENT='+JSON.stringify(content)+';\nconst PAGE='+JSON.stringify(await readFile(resolve(root,'web/index.html'),'utf8'))+';\nconst ADMIN_PAGE='+JSON.stringify(await readFile(resolve(root,'web/admin.html'),'utf8'))+';\n'+await readFile(resolve(root,'worker/index.js'),'utf8');
await writeFile(resolve(root,'dist/server/index.js'),src);
