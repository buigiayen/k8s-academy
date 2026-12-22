import { z } from "zod";
export interface Progress { schemaVersion:1; completedLessonIds:string[]; quizAttempts:Record<string,number>; updatedAt:string }
const storedProgressSchema = z.object({schemaVersion:z.literal(1),completedLessonIds:z.array(z.string()),quizAttempts:z.record(z.string(),z.number().int().nonnegative()),updatedAt:z.iso.datetime()});
export function isStoredProgressValid(raw:string){try{return storedProgressSchema.safeParse(JSON.parse(raw)).success;}catch{return false;}}
export const progressKey="k8s-academy.progress.v1";
export function emptyProgress():Progress{return {schemaVersion:1,completedLessonIds:[],quizAttempts:{},updatedAt:new Date(0).toISOString()};}
export function parseProgress(raw:string|null,knownIds:readonly string[]):Progress{
 if(!raw||!isStoredProgressValid(raw))return emptyProgress();
 try{
 const p:unknown=JSON.parse(raw);if(!p||typeof p!=="object")return emptyProgress();
 const v=p as Record<string,unknown>;
 if(v.schemaVersion!==1||!Array.isArray(v.completedLessonIds)||typeof v.updatedAt!=="string"||Number.isNaN(Date.parse(v.updatedAt)))return emptyProgress();
 const completed=[...new Set(v.completedLessonIds.filter((id):id is string=>typeof id==="string"&&knownIds.includes(id)))];
 const quizAttempts:Record<string,number>={};
 if(v.quizAttempts&&typeof v.quizAttempts==="object")for(const [id,n]of Object.entries(v.quizAttempts))if(knownIds.includes(id)&&typeof n==="number"&&Number.isInteger(n)&&n>=0)quizAttempts[id]=n;
 return {schemaVersion:1,completedLessonIds:completed,quizAttempts,updatedAt:v.updatedAt};
 }catch{return emptyProgress();}
}
export function toggleLesson(progress:Progress,id:string):Progress{return {...progress,completedLessonIds:progress.completedLessonIds.includes(id)?progress.completedLessonIds.filter(x=>x!==id):[...progress.completedLessonIds,id],updatedAt:new Date().toISOString()};}
