import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function mockEnv(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../drizzle/0000_portfolio.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){let args=[];const stmt=db.prepare(sql);return {bind(...v){args=v;return this},async first(){return stmt.get(...args)||null},async run(){return stmt.run(...args)}}}};
 const files=new Map();
 const BUCKET={async put(k,bytes,options){files.set(k,{bytes,options})},async get(k){const a=files.get(k);if(!a)return null;return {body:a.bytes,size:a.bytes.byteLength,httpEtag:'local',writeHttpMetadata(h){h.set('content-type',a.options.httpMetadata.contentType)}}}};
 return {DB,BUCKET};
}
