import fs from "node:fs";import path from "node:path";import {spawnSync} from "node:child_process";import {fileURLToPath} from "node:url";import {parse} from "yaml";import {assertContext,assertResourceOwner,assertTrainingTarget,context,namespace,validateLabFiles} from "./validation";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
function command(bin:string,args:string[],allowFailure=false){const r=spawnSync(bin,args,{cwd:root,encoding:"utf8",timeout:240000,windowsHide:true});if(r.error||r.status!==0){if(allowFailure)return {ok:false,out:r.stdout?.trim()||""};throw new Error("BLOCKED/FAIL: "+path.basename(bin)+" "+args.filter(a=>!a.includes("kubeconfig")).join(" ")+"\n"+(r.error?.message||r.stderr||r.stdout));}return {ok:true,out:r.stdout.trim()};}
try{
 const count=validateLabFiles(root);console.log("PASS static:",count,"manifest documents and 3 scoped patches");
 if(!process.argv.includes("--static")){
  const kubeconfig=path.resolve(root,process.env.ACADEMY_KUBECONFIG||".tools/kubeconfig");
  if(!fs.existsSync(kubeconfig))throw new Error("BLOCKED: training kubeconfig missing; complete lab01. Never fall back to global kubeconfig.");
  command("docker",["info","--format","{{.ServerVersion}}"]);
  const k=(args:string[],allowFailure=false)=>command("kubectl",["--kubeconfig",kubeconfig,"--context",context,...args],allowFailure);
  // Inspect context using the explicit file only; never expose its contents.
  assertContext(command("kubectl",["--kubeconfig",kubeconfig,"config","current-context"]).out);
  const nodeList=JSON.parse(k(["get","nodes","-o","json"]).out) as {items:{metadata:{name:string};spec:{providerID?:string};status:{nodeInfo:{kubeletVersion:string}}}[]};
  if(!nodeList.items?.length||nodeList.items.some(n=>!n.status?.nodeInfo?.kubeletVersion?.startsWith("v1.36.")))throw new Error("BLOCKED: lab requires Kubernetes 1.36.x");
  const server=command("kubectl",["--kubeconfig",kubeconfig,"--context",context,"config","view","--minify","-o","jsonpath={.clusters[0].cluster.server}"]).out;
  const clusterLabel=command("docker",["inspect","k8s-academy-control-plane","--format",'{{ index .Config.Labels "io.x-k8s.kind.cluster" }}']).out;
  const hostPort=command("docker",["inspect","k8s-academy-control-plane","--format",'{{ (index (index .NetworkSettings.Ports "6443/tcp") 0).HostPort }}']).out;
  assertTrainingTarget(nodeList.items,server,hostPort,clusterLabel);
  const existingNamespace=k(["get","namespace",namespace,"--ignore-not-found","-o","json"]).out;
  if(existingNamespace&&JSON.parse(existingNamespace).metadata.labels?.["academy.k8s.io/training"]!=="true")throw new Error("BLOCKED: namespace exists without training ownership label");
  console.log("PASS preflight: dedicated context, local kind identity, namespace ownership, Kubernetes 1.36.x");
  const ns=["-n",namespace];
  for(const [kind,name]of [["deployment","notes"],["service","notes"],["configmap","notes-config"],["secret","notes-demo"],["pvc","notes-data"],["serviceaccount","notes-reader"],["role","notes-reader"],["rolebinding","notes-reader"]]){
   const output=k([...ns,"get",kind,name,"--ignore-not-found","-o",'go-template={{.metadata.name}}|{{index .metadata.labels "academy.k8s.io/training"}}']).out;
   if(output){const [existingName,label]=output.split("|");assertResourceOwner(existingName,label);}
  }
  k(["apply","--dry-run=server","--validate=strict","-f","labs/lab-01/namespace.yaml"]);
  k(["apply","-f","labs/lab-01/namespace.yaml"]);
  const apply=(file:string)=>{k([...ns,"apply","--dry-run=server","--validate=strict","-f",file]);k([...ns,"apply","-f",file]);};
  const rollout=()=>k([...ns,"rollout","status","deployment/notes","--timeout=180s"]);
  const patch=(file:string)=>{k([...ns,"patch","deployment","notes","--dry-run=server","--patch-file",file]);k([...ns,"patch","deployment","notes","--patch-file",file]);rollout();};
  const exec=(code:string)=>k([...ns,"exec","deployment/notes","--","node","-e",code]).out;
  if(k([...ns,"get","deployment","notes","--ignore-not-found","-o","name"]).out){
   const initial=parse(fs.readFileSync(path.join(root,"labs/lab-02/deployment.yaml"),"utf8"));
   const baseline={spec:{...initial.spec,strategy:{type:"RollingUpdate",rollingUpdate:{maxSurge:"25%",maxUnavailable:"25%"}},template:{...initial.spec.template,spec:{...initial.spec.template.spec,serviceAccountName:"default",automountServiceAccountToken:false}}}};
   k([...ns,"patch","deployment","notes","--type=merge","--patch",JSON.stringify(baseline)]);
   rollout();
  }
  apply("labs/lab-02/deployment.yaml");rollout();
  const dep=JSON.parse(k([...ns,"get","deployment","notes","-o","json"]).out);if(dep.status.readyReplicas!==2)throw new Error("Expected 2 ready replicas");
  console.log("PASS lab02: two Ready replicas");
  apply("labs/lab-03/service.yaml");
  k(["-n","kube-system","rollout","status","deployment/coredns","--timeout=120s"]);
  exec("(async()=>{let last;for(let i=0;i<30;i++){try{const r=await fetch('http://notes.academy-lab.svc.cluster.local/healthz');if(r.ok)return;last='HTTP '+r.status;}catch(e){last=e.message;}await new Promise(r=>setTimeout(r,1000));}throw Error('Service DNS/HTTP failed after 30 attempts: '+last);})().catch(e=>{console.error(e.message);process.exit(1)})");
  console.log("PASS lab03: service DNS and HTTP health");
  apply("labs/lab-04/config.yaml");patch("labs/lab-04/patch.yaml");
  exec("fetch('http://127.0.0.1:8080/api/info').then(r=>r.json()).then(v=>{if(v.message!=='Xin chao tu ConfigMap')process.exit(1)})");
  console.log("PASS lab04: ConfigMap reflected in app");
  patch("labs/lab-05/probes-patch.yaml");
  k([...ns,"set","env","deployment/notes","APP_MESSAGE=Rollout-demo"]);rollout();
  k([...ns,"rollout","undo","deployment/notes"]);rollout();
  exec("Promise.all(['/readyz','/healthz'].map(p=>fetch('http://127.0.0.1:8080'+p))).then(rs=>{if(rs.some(r=>!r.ok))process.exit(1)})");
  console.log("PASS lab05: probes, rollout and rollback");
  apply("labs/lab-06/storage.yaml");patch("labs/lab-06/storage-patch.yaml");
  const marker="academy-persistence-"+Date.now();
  exec("fetch('http://127.0.0.1:8080/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:"+JSON.stringify(marker)+"})}).then(r=>{if(r.status!==201)process.exit(1)})");
  const podUid=()=>{const pods=JSON.parse(k([...ns,"get","pods","-l","app=notes","-o","json"]).out) as {items:{metadata:{deletionTimestamp?:string;uid:string}}[]};return pods.items.filter(p=>!p.metadata.deletionTimestamp)[0]?.metadata.uid;};
  const oldUid=podUid();
  k([...ns,"rollout","restart","deployment/notes"]);rollout();
  const newUid=podUid();
  if(!oldUid||!newUid||oldUid===newUid)throw new Error("Pod replacement not observed");
  exec("fetch('http://127.0.0.1:8080/api/notes').then(r=>r.json()).then(ns=>{if(!ns.some(n=>n.text==="+JSON.stringify(marker)+"))process.exit(1)})");
  const actor="system:serviceaccount:academy-lab:notes-reader";
  if(k([...ns,"auth","can-i","list","pods","--as",actor]).out!=="yes")throw new Error("RBAC expected list allowed");
  const denied=k([...ns,"auth","can-i","delete","pods","--as",actor],true);if(denied.ok||denied.out!=="no")throw new Error("RBAC expected delete denied");
  console.log("PASS lab06: replacement Pod, persistent data and RBAC allow/deny");
  console.log("PASS labs integration. Training namespace retained; cleanup is manual.");
 }
}catch(error){console.error(error instanceof Error?error.message:error);process.exitCode=1;}
