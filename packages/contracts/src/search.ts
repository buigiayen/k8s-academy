import type {Reference} from "./index";
export function normalizeSearch(value:string){return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("đ","d").replaceAll("Đ","D").toLowerCase().trim();}
export function searchReferences(entries:Reference[],query:string,category="all",version="all"){
 const tokens=normalizeSearch(query).split(/\s+/).filter(Boolean);
 return entries.filter(r=>(category==="all"||r.category===category)&&(version==="all"||r.version===version)&&tokens.every(t=>normalizeSearch([r.title,r.resource,r.fieldPath,r.description,...r.keywords].join(" ")).includes(t)));
}
