import http from 'node:http';
import worker from '../dist/server/index.js';
import {mockEnv} from './mock-env.mjs';
const env=mockEnv();
const arg=process.argv.indexOf('--port');const port=Number(process.env.PORT||(arg>=0?process.argv[arg+1]:3000));
http.createServer(async(req,res)=>{
 try{const host=req.headers.host||'localhost:'+port;let headers=new Headers(req.headers);headers.set('oai-authenticated-user-id','preview-owner');let body;
 if(req.method!=='GET'&&req.method!=='HEAD'){let parts=[];for await(const chunk of req)parts.push(chunk);body=Buffer.concat(parts)}
 const result=await worker.fetch(new Request('http://'+host+req.url,{method:req.method,headers,body}),env);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(String(e))}
}).listen(port,'0.0.0.0',()=>console.log('Preview listening on '+port));
