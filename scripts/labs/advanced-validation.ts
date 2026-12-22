import fs from "node:fs";import path from "node:path";import {parseAllDocuments} from "yaml";import {z} from "zod";
const metadata=z.object({name:z.string().min(1),namespace:z.string().optional(),labels:z.record(z.string(),z.string()).optional()});
const resource=z.object({apiVersion:z.string(),kind:z.string(),metadata,spec:z.record(z.string(),z.unknown()).optional(),rules:z.array(z.object({verbs:z.array(z.string()),resources:z.array(z.string()).optional(),apiGroups:z.array(z.string()).optional()})).optional()}).passthrough();
const clusterKinds=new Set(["IngressClass","ClusterRole","ClusterRoleBinding","GatewayClass"]);
export const advancedManifestFiles=["lab-07/controller.yaml","lab-07/ingress.yaml","lab-07/gateway-optional.yaml","lab-09/workload.yaml","lab-09/hpa.yaml","lab-10/scheduling.yaml","lab-10/stateful-job.yaml","lab-11/policy-demo.yaml"];
export function parseAdvancedMode(args:string[]):"static"|"ingress-runtime"{
 if(args.length>1)throw new Error("Choose exactly one mode: --static or --ingress-runtime; requested runtime must not be silently skipped");
 const mode=args[0]||"--ingress-runtime";
 if(["--gateway-runtime","--hpa-runtime","--network-runtime"].includes(mode))throw new Error("NOT IMPLEMENTED: automated "+mode+" coverage. Follow manual lab prerequisites and record actual CRD/controller, Metrics API or CNI evidence; no automatic platform installation.");
 if(mode!=="--static"&&mode!=="--ingress-runtime")throw new Error("Unknown advanced lab mode; use --help");
 return mode==="--static"?"static":"ingress-runtime";
}
export function validateAdvancedResource(input:unknown){
 const r=resource.parse(input);
 if(r.metadata.labels?.["academy.k8s.io/training"]!=="true")throw new Error("Missing training ownership label");
 if(clusterKinds.has(r.kind)){if(!r.metadata.name.startsWith("academy-")||r.metadata.namespace)throw new Error("Cluster scope requires academy- prefix and no namespace");}
 else if(r.metadata.namespace!=="academy-lab")throw new Error("Advanced resources must stay in academy-lab");
 if(r.rules?.some(rule=>rule.verbs.includes("*")||rule.resources?.includes("*")))throw new Error("Wildcard RBAC forbidden");
 if(r.kind==="ClusterRole"&&r.rules?.some(rule=>rule.resources?.some(name=>!["ingressclasses","nodes"].includes(name))||rule.verbs.some(verb=>!["get","list","watch"].includes(verb))))throw new Error("ClusterRole exceeds read-only controller discovery");
 if(r.kind==="Ingress"){
  const s=r.spec as {ingressClassName?:string;rules?:{host:string;http:{paths:{path:string;pathType:string;backend:{service:{name:string;port:{number:number}}}}[]}}[]};
  if(s?.ingressClassName!=="academy-traefik")throw new Error("Ingress must select academy-traefik class");
  if(!s.rules?.length||s.rules.some(rule=>rule.host!=="notes.academy.test"||rule.http.paths.some(p=>p.path!=="/"||p.pathType!=="Prefix"||p.backend.service.name!=="notes"||p.backend.service.port.number!==80)))throw new Error("Ingress host/path/backend contract mismatch");
 }
 if(r.kind==="IngressClass"&&r.spec?.controller!=="traefik.io/ingress-controller")throw new Error("Invalid IngressClass controller");
 if(r.kind==="HorizontalPodAutoscaler"){
  const s=r.spec as {scaleTargetRef:{name:string};minReplicas:number;maxReplicas:number;metrics:{type:string;resource:{name:string;target:{type:string;averageUtilization:number}}}[]};
  if(r.apiVersion!=="autoscaling/v2"||s?.scaleTargetRef?.name!=="notes-scale"||!Number.isInteger(s.minReplicas)||!Number.isInteger(s.maxReplicas)||s.minReplicas<1||s.maxReplicas<s.minReplicas||s.maxReplicas>4)throw new Error("Unsafe HPA target or bounds");
  if(!s.metrics?.some(m=>m.type==="Resource"&&m.resource?.name==="cpu"&&m.resource.target?.type==="Utilization"&&m.resource.target.averageUtilization>0))throw new Error("CPU utilization metric required");
 }
 if(r.kind==="Deployment"){
  if(r.metadata.name==="notes")throw new Error("Advanced lab must not alter PVC notes workload");
  const s=r.spec as {selector:{matchLabels:Record<string,string>};template:{metadata:{labels:Record<string,string>};spec:{containers:{image:string;resources?:{requests?:{cpu?:string}}}[]}}};
  for(const [key,value]of Object.entries(s?.selector?.matchLabels||{}))if(s.template?.metadata?.labels?.[key]!==value)throw new Error("Selector does not match template");
  const containers=s?.template?.spec?.containers;if(!containers?.length)throw new Error("Containers required");
  for(const c of containers){if(c.image.includes(":latest")||(!c.image.includes("@sha256:")&&c.image!=="notes-app:0.1.0"))throw new Error("Image must be pinned");}
  if(r.metadata.name==="notes-scale"&&containers.some(c=>!c.resources?.requests?.cpu))throw new Error("HPA workload requires CPU requests");
 }
 if(r.kind==="NetworkPolicy"){
  const s=r.spec as {podSelector?:{matchLabels?:{app?:string}}};if(s?.podSelector?.matchLabels?.app!=="policy-demo")throw new Error("Policy may only select dedicated policy-demo");
 }
 return r;
}
export function parseResources(source:string){return parseAllDocuments(source).filter(d=>d.toJSON()!==null).map(d=>{if(d.errors.length)throw new Error(d.errors[0].message);return validateAdvancedResource(d.toJSON());});}
export function validateAdvancedFiles(root:string){let documents=0;for(const name of advancedManifestFiles){try{documents+=parseResources(fs.readFileSync(path.join(root,"labs",name),"utf8")).length;}catch(error){throw new Error(name+": "+String(error));}}return documents;}
