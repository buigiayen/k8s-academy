import http from "node:http";
import {mkdir,readFile,writeFile,rename,access} from "node:fs/promises";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {randomUUID} from "node:crypto";
const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Academy Notes</title><style>body{font:18px system-ui;max-width:700px;margin:4rem auto;padding:1rem;background:#f1f5fb;color:#1e293b}input,button{font:inherit;padding:.7rem}li{padding:.5rem}</style><h1>Academy Notes</h1><p id="message"></p><form><label>Ghi chú <input name="text" maxlength="500" required></label><button>Lưu</button></form><p role="status"></p><ul></ul><script>const status=document.querySelector('[role=status]');async function refresh(){const r=await fetch('/api/notes');const notes=await r.json();document.querySelector('ul').replaceChildren(...notes.map(n=>{const li=document.createElement('li');li.textContent=n.text;return li}));const m=await fetch('/api/info').then(r=>r.json());document.getElementById('message').textContent=m.message;}document.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();try{const r=await fetch('/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:e.target.text.value})});if(!r.ok)throw Error('Không lưu được');e.target.reset();await refresh();status.textContent='Đã lưu';}catch{status.textContent='Lỗi kết nối hoặc lưu trữ';}});refresh().catch(()=>status.textContent='Không tải được ghi chú');</script></html>`;
export async function createNotesServer({dataDir=process.env.DATA_DIR||"/data",message=process.env.APP_MESSAGE||"K8s Academy"}={}){
 await mkdir(dataDir,{recursive:true});const file=path.join(dataDir,"notes.json");let queue=Promise.resolve();
 async function notes(){try{return JSON.parse(await readFile(file,"utf8"));}catch(e){if(e.code==="ENOENT")return [];throw e;}}
 return http.createServer(async(req,res)=>{
 const send=(status,data,type="application/json")=>{res.writeHead(status,{"Content-Type":type+"; charset=utf-8","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});res.end(type==="application/json"?JSON.stringify(data):data);};
 try{
 if(req.method==="GET"&&req.url==="/healthz")return send(200,{status:"ok"});
 if(req.method==="GET"&&req.url==="/readyz"){await access(dataDir);await notes();return send(200,{status:"ready"});}
 if(req.method==="GET"&&req.url==="/")return send(200,html,"text/html");
 if(req.method==="GET"&&req.url==="/api/info")return send(200,{message});
 if(req.method==="GET"&&req.url==="/api/notes")return send(200,await notes());
 if(req.method==="POST"&&req.url==="/api/notes"){
 if(!req.headers["content-type"]?.startsWith("application/json"))return send(415,{error:"application/json required"});
 const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>4096)return send(413,{error:"Body too large"});chunks.push(chunk);}const body=Buffer.concat(chunks).toString("utf8");
 let input;try{input=JSON.parse(body);}catch{return send(400,{error:"Invalid JSON"});}
 if(typeof input?.text!=="string"||!input.text.trim()||input.text.length>500)return send(400,{error:"text must contain 1–500 characters"});
 const note={id:randomUUID(),text:input.text.trim(),createdAt:new Date().toISOString()};
 const operation=queue.then(async()=>{const list=await notes();list.push(note);await writeFile(file+".tmp",JSON.stringify(list));await rename(file+".tmp",file);});queue=operation.catch(()=>{});await operation;return send(201,note);
 }return send(404,{error:"Not found"});
 }catch{return send(503,{error:"Storage unavailable"});}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const server=await createNotesServer();server.listen(Number(process.env.PORT||8080),"0.0.0.0",()=>console.log("Academy Notes listening"));
 process.on("SIGTERM",()=>server.close(()=>process.exit(0)));
}
