import fs from "node:fs";import path from "node:path";
import {lessonSchema,referenceSchema,labSchema} from "../../packages/contracts/src/index";
import {lessonSlugs,referenceIds,labIds} from "../../packages/contracts/src/registry";
export function validateContent(root:string,partial=false){
 const read=(name:string)=>JSON.parse(fs.readFileSync(path.join(root,name),"utf8"));
 const lessons=lessonSchema.array().parse([...read("content/lessons.json"),...read("content/advanced-lessons.json")]);
 const refs=referenceSchema.array().parse([...read("content/references.json"),...read("content/advanced-references.json")]);
 const labs=labSchema.array().parse([...read("labs/catalog.json"),...read("labs/advanced-catalog.json")]);
 const check=(ok:boolean,message:string)=>{if(!ok)throw new Error(message);};
 const unique=(ids:string[],kind:string)=>check(new Set(ids).size===ids.length,"Duplicate "+kind);
 unique(lessons.map(l=>l.id),"lesson ID");unique(lessons.map(l=>l.slug),"slug");unique(lessons.map(l=>String(l.order)),"lesson order");unique(refs.map(r=>r.id),"reference ID");unique(labs.map(l=>l.id),"lab ID");
 const allLessonIds=new Set(lessons.map(l=>l.id));
 const byId=new Map(lessons.map(l=>[l.id,l]));
 for(const lesson of lessons){
  check(lessonSlugs.includes(lesson.slug as typeof lessonSlugs[number]),"Unknown slug "+lesson.slug);
  for(const id of lesson.referenceIds)check(refs.some(r=>r.id===id),lesson.slug+": missing reference "+id);
  check(labs.some(l=>l.id===lesson.labId),lesson.slug+": missing lab");
  for(const id of lesson.prerequisites){check(allLessonIds.has(id),lesson.slug+": missing prerequisite "+id);check(byId.get(id)!.order<lesson.order,lesson.slug+": prerequisite must come first");}
  const body=fs.readFileSync(path.join(root,"content/lessons",lesson.slug+".mdx"),"utf8");
  for(const section of ["Vấn đề thực tế","Giải thích","Thực hành","Kết quả mong đợi","Lỗi thường gặp"])check(body.includes("## "+section),lesson.slug+": missing section "+section);
  // Trusted local content only; allow internal URLs only when target routes are known.
  for(const match of body.matchAll(/\]\((\/[^\s)]*)\)/g)){
   const target=match[1];check(target==="/learn"||target==="/reference"||target==="/labs"||lessons.some(l=>target==="/learn/"+l.slug)||labs.some(l=>target==="/labs/"+l.id)||refs.some(r=>target==="/reference/"+r.id),lesson.slug+": broken internal link "+target);
  }
 }
 for(const lab of labs)for(const id of lab.lessonIds)check(allLessonIds.has(id),lab.id+": missing lesson "+id);
 if(!partial){
  check(lessons.length===lessonSlugs.length,"Expected "+lessonSlugs.length+" lessons");check(refs.length===referenceIds.length,"Expected "+referenceIds.length+" reference entries");check(labs.length===labIds.length,"Expected "+labIds.length+" labs");
  for(const slug of lessonSlugs)check(lessons.some(l=>l.slug===slug),"Missing lesson "+slug);
  for(const id of referenceIds)check(refs.some(r=>r.id===id),"Missing reference "+id);
  for(const id of labIds)check(labs.some(l=>l.id===id),"Missing lab "+id);
 }
 return {lessons:lessons.length,references:refs.length,labs:labs.length};
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/scripts/content/validate.ts")){
 try{console.log("PASS content:",validateContent(process.cwd(),process.argv.includes("--partial")));}catch(error){console.error(error);process.exitCode=1;}
}
