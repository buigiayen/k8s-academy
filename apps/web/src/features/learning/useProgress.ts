"use client";
import {useMemo,useSyncExternalStore} from "react";import {emptyProgress,isStoredProgressValid,parseProgress,progressKey,toggleLesson,type Progress} from "@contracts/progress";
let memory=JSON.stringify(emptyProgress());let failed=false;const eventName="academy-progress";
function subscribe(listener:()=>void){window.addEventListener("storage",listener);window.addEventListener(eventName,listener);return()=>{window.removeEventListener("storage",listener);window.removeEventListener(eventName,listener);};}
function snapshot(){try{const raw=window.localStorage.getItem(progressKey);return failed?"temporary:"+memory:raw!==null&&!isStoredProgressValid(raw)?"temporary:"+memory:"saved:"+(raw||"");}catch{return "temporary:"+memory;}}
function serverSnapshot(){return "";}
function save(progress:Progress){memory=JSON.stringify(progress);try{window.localStorage.setItem(progressKey,memory);failed=false;}catch{failed=true;}window.dispatchEvent(new Event(eventName));}
export function useProgress(knownIds:string[]){const raw=useSyncExternalStore(subscribe,snapshot,serverSnapshot);const key=knownIds.join("|");const progress=useMemo(()=>parseProgress(raw.slice(raw.indexOf(":")+1),key.split("|")),[raw,key]);return {progress,temporary:raw.startsWith("temporary:"),toggle:(id:string)=>save(toggleLesson(progress,id)),recordQuiz:(id:string)=>save({...progress,quizAttempts:{...progress.quizAttempts,[id]:(progress.quizAttempts[id]||0)+1},updatedAt:new Date().toISOString()})};}
