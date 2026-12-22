import fs from "node:fs";import path from "node:path";import {spawnSync,spawn} from "node:child_process";import {fileURLToPath} from "node:url";import http from "node:http";import net from "node:net";
import {parseResources,validateAdvancedFiles,advancedManifestFiles,parseAdvancedMode} from "./advanced-validation";
import {assertContext,assertResourceOwner,assertTrainingTarget,context,namespace} from "./validation";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
function run(bin:string,args:string[]){const r=spawnSync(bin,args,{cwd:root,encoding:"utf8",timeout:240000,windowsHide:true});if(r.error||r.status!==0)throw new Error("BLOCKED/FAIL: "+path.basename(bin)+" "+args.filter(x=>!x.includes("kubeconfig")).join(" ")+"\n"+(r.error?.message||r.stderr||r.stdout));return r.stdout.trim();}
export function requestRoute(host:string,port=18080){return new Promise<{status:number;body:string}>((resolve,reject)=>{const req=http.get({hostname:"127.0.0.1",port,path:"/",headers:{Host:host},timeout:3000},res=>{let body="";res.setEncoding("utf8");res.on("data",c=>body+=c);res.on("end",()=>resolve({status:res.statusCode||0,body}));});req.on("error",reject);req.on("timeout",()=>req.destroy(new Error("HTTP route timed out")));});}
async function main(){
 const args=process.argv.slice(2);
 if(args.length===1&&args[0]==="--help"){console.log("Advanced labs: --static validates local manifests, Helm and Kustomize; --ingress-runtime (default) also validates native APIs and tests real Ingress on isolated kind. Automated Gateway/HPA scaling/CNI enforcement are not implemented: follow manual labs. Modes are mutually exclusive.");return;}
 const mode=parseAdvancedMode(args);
 const count=validateAdvancedFiles(root);
 const helm=process.env.ACADEMY_HELM_PATH||(fs.existsSync(path.join(root,".tools/helm.exe"))?path.join(root,".tools/helm.exe"):"helm");
 const helmVersion=run(helm,["version","--short"]);console.log("Helm:",helmVersion);
 const rendered=run(helm,["template","academy-notes","labs/lab-08/chart","--namespace",namespace]);
 const chartResources=parseResources(rendered);
 if(chartResources.length!==1||chartResources[0].metadata.name!=="academy-notes")throw new Error("Unexpected Helm render");
 run(helm,["lint","labs/lab-08/chart","--strict"]);
 const overlay=run("kubectl",["kustomize","labs/lab-08/overlays/dev"]);
 const overlayResources=parseResources(overlay);
 if(overlayResources[0]?.metadata.name!=="academy-kustomize-dev"||overlayResources[0].spec?.replicas!==2)throw new Error("Kustomize overlay did not apply");
 console.log("PASS advanced static:",count,"manifest documents + Helm lint/render + Kustomize render");
 if(mode==="static")return;
 const kubeconfig=path.resolve(root,process.env.ACADEMY_KUBECONFIG||".tools/kubeconfig");if(!fs.existsSync(kubeconfig))throw new Error("BLOCKED: dedicated kubeconfig missing");
 const base=["--kubeconfig",kubeconfig,"--context",context];const k=(a:string[])=>run("kubectl",[...base,...a]);
 assertContext(run("kubectl",["--kubeconfig",kubeconfig,"config","current-context"]));
 const nodes=JSON.parse(k(["get","nodes","-o","json"])) as {items:{metadata:{name:string};spec:{providerID?:string};status:{nodeInfo:{kubeletVersion:string}}}[]};
 if(nodes.items.some(n=>!n.status.nodeInfo.kubeletVersion.startsWith("v1.36.")))throw new Error("BLOCKED: Kubernetes1.36 required");
 const server=k(["config","view","--minify","-o","jsonpath={.clusters[0].cluster.server}"]);
 const label=run("docker",["inspect","k8s-academy-control-plane","--format",'{{ index .Config.Labels "io.x-k8s.kind.cluster" }}']);
 const hostPort=run("docker",["inspect","k8s-academy-control-plane","--format",'{{ (index (index .NetworkSettings.Ports "6443/tcp") 0).HostPort }}']);
 assertTrainingTarget(nodes.items,server,hostPort,label);
 const ns=JSON.parse(k(["get","namespace",namespace,"-o","json"]));if(ns.metadata.labels?.["academy.k8s.io/training"]!=="true")throw new Error("BLOCKED: namespace not training-owned");
 const all=advancedManifestFiles.filter(f=>!f.includes("gateway-optional")).flatMap(f=>parseResources(fs.readFileSync(path.join(root,"labs",f),"utf8")));
 for(const r of [...all,...chartResources,...overlayResources]){
  const scope=r.metadata.namespace?["-n",r.metadata.namespace]:[];
  const found=k([...scope,"get",r.kind,r.metadata.name,"--ignore-not-found","-o",'go-template={{.metadata.name}}|{{index .metadata.labels "academy.k8s.io/training"}}']);
  if(found){const [name,owner]=found.split("|");assertResourceOwner(name,owner);}
 }
 // Native APIs can be validated without installing Metrics API or an enforcing CNI.
 for(const file of advancedManifestFiles.filter(f=>!f.includes("gateway-optional")))k(["apply","--dry-run=server","--validate=strict","-f","labs/"+file]);
 const generatedDir=path.join(root,".tools");fs.mkdirSync(generatedDir,{recursive:true});
 for(const [name,source]of [["helm-rendered.yaml",rendered],["kustomize-rendered.yaml",overlay]]){const file=path.join(generatedDir,name);fs.writeFileSync(file,source);k(["apply","--dry-run=server","--validate=strict","-f",file]);}
 console.log("PASS native API server dry-run (does not establish HPA/NetworkPolicy runtime)");
 const notes=JSON.parse(k(["-n",namespace,"get","deployment","notes","-o","json"]));assertResourceOwner(notes.metadata.name,notes.metadata.labels?.["academy.k8s.io/training"]||"");
 k(["-n",namespace,"rollout","status","deployment/notes","--timeout=120s"]);
 for(const file of ["controller.yaml","ingress.yaml"])k(["apply","-f","labs/lab-07/"+file]);
 k(["-n",namespace,"rollout","status","deployment/academy-traefik","--timeout=180s"]);
 await new Promise<void>((resolve,reject)=>{const probe=net.createServer();probe.once("error",()=>reject(new Error("BLOCKED: port18080 occupied; refusing to test another process")));probe.listen(18080,"127.0.0.1",()=>probe.close(error=>error?reject(error):resolve()));});
 const forward=spawn("kubectl",[...base,"-n",namespace,"port-forward","service/academy-traefik","18080:80","--address","127.0.0.1"],{cwd:root,stdio:["ignore","pipe","pipe"],windowsHide:true});
 let failure="";forward.stderr.on("data",c=>{failure+=c.toString();});forward.on("error",e=>{failure=e.message;});
 try{
  let matched=false;
  for(let i=0;i<45;i++){if(forward.exitCode!==null)throw new Error("Port-forward exited: "+failure);try{const r=await requestRoute("notes.academy.test");if(r.status===200&&r.body.includes("Academy Notes")){matched=true;break;}}catch{/* startup propagation only, bounded below */}await new Promise(r=>setTimeout(r,1000));}
  if(!matched)throw new Error("FAIL: matched Host did not reach Notes within45s. Check controller status/RBAC/Service endpoints. "+failure);
  const missing=await requestRoute("unmatched.academy.test");if(missing.status!==404||missing.body.includes("Academy Notes"))throw new Error("FAIL: unmatched Host unexpectedly routed");
  console.log("PASS ingress runtime: matched Host200 Notes; unmatched Host404; port-forward cleaned in finally");
 }finally{forward.kill();await new Promise<void>(resolve=>{if(forward.exitCode!==null)resolve();else{forward.once("exit",()=>resolve());setTimeout(resolve,3000).unref();}});}
 console.log("NOT RUN: Gateway runtime (CRD/controller absent), HPA scaling (Metrics API), NetworkPolicy enforcement (CNI), scheduling/stateful/Job execution and observability. Follow each lab prerequisite. No cluster resources deleted.");
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error(error instanceof Error?error.message:error);process.exitCode=1;});
