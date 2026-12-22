import fs from "node:fs";import path from "node:path";import {parseAllDocuments} from "yaml";
export const context="kind-k8s-academy",namespace="academy-lab";
type TrainingManifest={apiVersion:string;kind:string;metadata:{name:string;namespace?:string};spec:{replicas:number;selector:{matchLabels:Record<string,string>};template:{metadata:{labels:Record<string,string>};spec:{containers:{image:string;imagePullPolicy:string}[]}}};rules?:unknown[]};
export function assertContext(actual:string){if(actual.trim()!==context)throw new Error("BLOCKED: context must be "+context);}
export function assertResourceOwner(name:string,label:string){if(name&&label!=="true")throw new Error("BLOCKED: existing resource "+name+" is not training-owned");}
export function assertTrainingTarget(nodes:{metadata:{name:string};spec:{providerID?:string}}[],server:string,hostPort:string,clusterLabel:string){
 const url=new URL(server);
 if(nodes.length!==1||nodes[0].metadata.name!=="k8s-academy-control-plane"||nodes[0].spec.providerID!=="kind://docker/k8s-academy/k8s-academy-control-plane")throw new Error("BLOCKED: target is not the dedicated kind training node");
 if(clusterLabel!=="k8s-academy"||url.protocol!=="https:"||!["127.0.0.1","localhost"].includes(url.hostname)||url.port!==hostPort)throw new Error("BLOCKED: API endpoint does not match local kind container");
}
export function validateManifest(value:unknown){
 if(!value||typeof value!=="object")throw new Error("Manifest must be object");
 const m=value as TrainingManifest;
 if(typeof m.apiVersion!=="string"||typeof m.kind!=="string"||typeof m.metadata?.name!=="string")throw new Error("Missing apiVersion/kind/metadata.name");
 if(m.kind==="Namespace"){if(m.metadata.name!==namespace)throw new Error("Namespace must be academy-lab");}
 else if(m.metadata.namespace!==namespace)throw new Error("Manifest namespace must be academy-lab");
 if(m.kind==="Deployment"){
  const s=m.spec;if(!Number.isInteger(s?.replicas)||s.replicas<0)throw new Error("replicas must be nonnegative integer");
  if(!s.selector?.matchLabels||!s.template?.metadata?.labels)throw new Error("selector/template labels required");
  for(const [key,val]of Object.entries(s.selector.matchLabels))if(s.template.metadata.labels[key]!==val)throw new Error("selector does not match template");
  const containers=s.template.spec?.containers;if(!Array.isArray(containers)||!containers.length)throw new Error("containers required");
  for(const c of containers)if(c.image!=="notes-app:0.1.0"||c.imagePullPolicy!=="Never")throw new Error("Use pinned local training image");
 }
 if(m.kind==="Role"&&JSON.stringify(m.rules).includes("*"))throw new Error("Wildcard RBAC prohibited in training");
 return m;
}
export function validateLabFiles(root:string){
 const manifests=["lab-01/namespace.yaml","lab-02/deployment.yaml","lab-03/service.yaml","lab-04/config.yaml","lab-06/storage.yaml"];
 let documents=0;
 for(const name of manifests)for(const doc of parseAllDocuments(fs.readFileSync(path.join(root,"labs",name),"utf8"))){if(doc.errors.length)throw new Error(name+": "+doc.errors[0].message);validateManifest(doc.toJSON());documents++;}
 for(const name of ["lab-04/patch.yaml","lab-05/probes-patch.yaml","lab-06/storage-patch.yaml"]){const docs=parseAllDocuments(fs.readFileSync(path.join(root,"labs",name),"utf8"));if(docs.length!==1||docs[0].errors.length||!docs[0].toJSON()?.spec)throw new Error("Invalid patch "+name);}
 return documents;
}
