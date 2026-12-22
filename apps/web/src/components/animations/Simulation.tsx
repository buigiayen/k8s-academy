"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { initialModel, isComplete, transition, type Model, type ModelId, type Event } from "./models";
import styles from "./Simulation.module.css";
import AdvancedSimulation from "./AdvancedSimulation";

const metadata:Record<ModelId,{title:string;summary:string;limit:string}>={
 reconciliation:{title:"Vòng điều hòa trạng thái",summary:"Thay số replica, làm mất Pod và quan sát controller đưa hệ thống về trạng thái mong muốn.",limit:"Mô hình gộp Deployment/ReplicaSet controller và giả định Pod tạo mới hoạt động ngay; cluster thật còn có scheduling, image pull và readiness."},
 service:{title:"Hành trình của một request",summary:"Service chọn endpoint sẵn sàng. Hãy thử tắt readiness của cả ba Pod.",limit:"Chọn endpoint luân phiên chỉ để minh họa; không mô tả thuật toán cân bằng tải thực của mọi implementation. Giả định Pod khớp selector và publishNotReadyAddresses=false."},
 rollout:{title:"Rolling update từng bước",summary:"Thay v1 bằng v2 trong khi duy trì ba bản sao khả dụng. Thử cho readiness của v2 thất bại.",limit:"Cố định replicas=3, maxSurge=1, maxUnavailable=0, minReadySeconds=0; bỏ qua terminating Pod, quota, thời gian và lỗi khác."},
 scheduling:{title:"Pod sẽ nằm ở node nào?",summary:"Scheduler xét requests so với tài nguyên có thể cấp phát, không dùng mức CPU đang tiêu thụ.",limit:"Chỉ xét ngân sách CPU, chọn node phù hợp đầu tiên và không tự thử lại Pod Pending. Scheduler thật còn xét memory, affinity, taints, scoring và các điều kiện khác."}
};
const subscribeMotion=(callback:()=>void)=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");media.addEventListener("change",callback);return ()=>media.removeEventListener("change",callback);};
const getMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverMotion=()=>false;

export default function Simulation({id}:{id:string}){
 if(id==="ingress"||id==="hpa")return <AdvancedSimulation key={id} id={id}/>;
 if(!Object.hasOwn(metadata,id))return <p role="status">Mô phỏng này chưa có trong thư viện.</p>;
 return <SimulationPlayer key={id} id={id as ModelId}/>;
}
function SimulationPlayer({id}:{id:ModelId}){
 const [model,setModel]=useState<Model>(()=>initialModel(id));
 const [playing,setPlaying]=useState(false);
 const [speed,setSpeed]=useState(1);
 const reduced=useSyncExternalStore(subscribeMotion,getMotion,serverMotion);
 const uid=useId();
 const info=metadata[id];
 const running=playing&&!reduced&&!isComplete(model);
 const send=(event:Event)=>{setPlaying(false);setModel(previous=>transition(previous,event));};
 useEffect(()=>{
  if(!running)return;
  const timer=setInterval(()=>setModel(previous=>transition(previous,{type:"step"})),1600/speed);
  return ()=>clearInterval(timer);
 },[running,speed]);
 return <section className={styles.panel} aria-labelledby={uid+"-title"} data-testid="simulation">
  <div className={styles.heading}><span className={styles.kicker}>PHÒNG MÔ PHỎNG · TƯƠNG TÁC</span><span className={styles.step}>Bước {model.step}</span></div>
  <h2 id={uid+"-title"}>{info.title}</h2>
  <p className={styles.summary}>{info.summary}</p>
  <div className={styles.canvas+" "+(running?styles.running:"")}><Diagram model={model} label={info.title}/></div>
  <div className={styles.inputs}>
   {model.kind==="reconciliation"&&<><label htmlFor={uid+"-replicas"}>Replicas mong muốn <strong>{model.desired}</strong><input id={uid+"-replicas"} type="range" min="0" max="5" value={model.desired} onChange={e=>send({type:"desired",value:Number(e.target.value)})}/></label><button type="button" onClick={()=>send({type:"failPod"})} disabled={!model.current}>Giả lập mất một Pod</button></>}
   {model.kind==="service"&&<fieldset><legend>Readiness của từng Pod</legend>{model.ready.map((ready,index)=><label className={styles.check} key={index}><input type="checkbox" checked={ready} onChange={()=>send({type:"readiness",index})}/>Pod {index+1} Ready</label>)}</fieldset>}
   {model.kind==="rollout"&&<label className={styles.check}><input type="checkbox" checked={!model.healthy} onChange={e=>send({type:"healthy",value:!e.target.checked})}/>Giả lập readiness của v2 thất bại</label>}
   {model.kind==="scheduling"&&<label htmlFor={uid+"-cpu"}>CPU request mỗi Pod <strong>{model.request}m</strong><input id={uid+"-cpu"} type="range" min="100" max="1500" step="100" value={model.request} onChange={e=>send({type:"request",value:Number(e.target.value)})}/></label>}
  </div>
  <p className={styles.status} role="status" aria-live="polite" aria-atomic="true" data-testid="simulation-status">{model.message}</p>
  <div className={styles.controls} aria-label="Điều khiển mô phỏng">
   <button type="button" className={styles.primary} disabled={reduced||isComplete(model)} onClick={()=>setPlaying(!running)}>{running?"Tạm dừng":"Phát"}</button>
   <button type="button" disabled={isComplete(model)} onClick={()=>send({type:"step"})}>Bước tiếp</button>
   <button type="button" onClick={()=>{setPlaying(false);setModel(initialModel(id));}}>Chạy lại</button>
   <label htmlFor={uid+"-speed"}>Tốc độ <select id={uid+"-speed"} value={speed} disabled={reduced} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.5}>0,5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
  </div>
  {reduced&&<p className={styles.motion}>Chế độ giảm chuyển động: dùng “Bước tiếp” để xem sơ đồ tĩnh và đọc diễn giải.</p>}
  <details className={styles.limit}><summary>Giới hạn của mô hình</summary><p>{info.limit} Đây là minh họa khái niệm, không kết nối cluster thật.</p></details>
 </section>;
}
function Pod({x,y,label,ready=true,version="v1",selected=false}:{x:number;y:number;label:string;ready?:boolean;version?:string;selected?:boolean}){
 return <g transform={`translate(${x},${y})`}><rect width="106" height="68" rx="12" fill={ready?"#e6f7f4":"#fff4df"} stroke={selected?"#2463cf":ready?"#218673":"#ab7013"} strokeWidth={selected?3:1.5}/><path d="M15 17l8-5 8 5v10l-8 5-8-5z" fill="none" stroke={ready?"#16725f":"#9b6414"} strokeWidth="1.5"/><text x="41" y="24" fill="#18334c" fontSize="13" fontWeight="700">{label}</text><text x="14" y="51" fill="#334f66" fontSize="12">{version} · {ready?"Ready":"Chưa Ready"}</text></g>;
}
function Diagram({model,label}:{model:Model;label:string}){
 return <svg className={styles.diagram} viewBox="0 0 640 280" role="img" aria-label={label+": "+model.message}>
  <title>{label}</title><desc>{model.message}</desc>
  {model.kind==="reconciliation"&&<>
   <rect x="20" y="24" width="600" height="232" rx="18" fill="#f2f7ff" stroke="#c7d8ee" strokeDasharray="6 5"/>
   <text x="40" y="51" fill="#375a80" fontSize="12" fontWeight="700">NAMESPACE ĐÀO TẠO</text>
   <rect x="42" y="77" width="155" height="102" rx="14" fill="#224c91"/><text x="60" y="105" fill="white" fontSize="15" fontWeight="700">Controller</text><text x="60" y="132" fill="#d4e7ff" fontSize="13">Mong muốn: {model.desired}</text><text x="60" y="156" fill="#d4e7ff" fontSize="13">Hiện tại: {model.current}</text>
   <path className={styles.flow} d="M197 128H235" fill="none" stroke="#4d7ac7" strokeWidth="2" strokeDasharray="5 5"/>
   {Array.from({length:model.current},(_,i)=><Pod key={i} x={246+(i%3)*118} y={76+Math.floor(i/3)*86} label={`Pod ${i+1}`}/>)}
   {model.current===0&&<text x="260" y="130" fill="#536b86" fontSize="15">Chưa có Pod</text>}
   <text x="42" y="234" fill="#4c6482" fontSize="13">{model.phase==="settled"?"✓ Trạng thái đã khớp":model.phase==="observe"?"01 / Quan sát trạng thái":"02 / Điều chỉnh từng Pod"}</text>
  </>}
  {model.kind==="service"&&<>
   <rect x="20" y="110" width="104" height="60" rx="12" fill="#eef2ff" stroke="#8c9ecc"/><text x="39" y="137" fill="#293e68" fontSize="14" fontWeight="700">Client</text><text x="38" y="156" fill="#54688c" fontSize="11">Request #{model.requests}</text>
   <path className={styles.flow} d="M124 140H209" stroke="#6c91c8" strokeWidth="2" strokeDasharray="6 5"/>
   <rect x="209" y="103" width="139" height="74" rx="14" fill="#23579c"/><text x="236" y="132" fill="white" fontSize="16" fontWeight="700">Service</text><text x="227" y="155" fill="#e2efff" fontSize="12">notes:8080</text>
   {model.ready.map((ready,i)=><g key={i}><path className={model.target===i?styles.flow:undefined} d={`M348 140 L401 ${53+i*87} H463`} stroke={model.target===i?"#2463cf":"#c7d2e1"} strokeWidth={model.target===i?3:1.5} strokeDasharray={ready?"6 5":"3 7"} fill="none"/><Pod x={464} y={20+i*87} label={`Pod ${i+1}`} ready={ready} selected={model.target===i}/></g>)}
  </>}
  {model.kind==="rollout"&&<>
   <rect x="20" y="22" width="600" height="236" rx="18" fill="#f4f8fd" stroke="#d0ddec"/>
   <text x="40" y="49" fill="#36577a" fontSize="13" fontWeight="700">REPLICASET v1 · {model.old} READY</text>
   {Array.from({length:model.old},(_,i)=><Pod key={i} x={238+i*118} y={32} label={`Pod ${i+1}`}/>)}
   <path d="M64 79V167" stroke="#87a9d1" strokeWidth="2" strokeDasharray="5 5"/>
   <text x="40" y="135" fill="#36577a" fontSize="13" fontWeight="700">REPLICASET v2 · {model.ready}/{model.next} READY</text>
   {Array.from({length:model.next},(_,i)=><Pod key={i} x={238+i*118} y={118} label={`Pod ${i+1}`} ready={i<model.ready} version="v2"/>)}
   <text x="40" y="226" fill="#3b5879" fontSize="13">Khả dụng: {model.old+model.ready}/3 · Tổng: {model.old+model.next}/4</text>
   <text x="40" y="245" fill="#5f7390" fontSize="11">Chỉ giảm v1 sau khi v2 đã Ready</text>
  </>}
  {model.kind==="scheduling"&&<>
   {model.remaining.map((free,i)=><g key={i}><rect x={28+i*306} y="24" width="282" height="134" rx="16" fill="#f0f7ff" stroke="#aec7e5"/><text x={45+i*306} y="51" fill="#2f557e" fontSize="14" fontWeight="700">Node {i+1}</text><text x={45+i*306} y="74" fill="#526e8a" fontSize="12">Ngân sách còn lại: {free}m CPU</text><rect x={45+i*306} y="89" width="248" height="9" rx="4" fill="#d9e4f2"/><rect x={45+i*306} y="89" width={248*free/(i===0?1000:500)} height="9" rx="4" fill="#2b8b91"/><text x={45+i*306} y="134" fill="#446884" fontSize="12">Đã xếp: {model.placements.filter(p=>p===i).length} Pod</text></g>)}
   {Array.from({length:3},(_,i)=>{const placement=model.placements[i];return <g key={i}><rect x={60+i*195} y="188" width="164" height="62" rx="12" fill={placement===null?"#fff1da":placement===undefined?"#edf1f7":"#e6f7f4"} stroke={placement===null?"#b17a1d":"#a9c0d7"}/><text x={76+i*195} y="211" fill="#27465d" fontSize="13" fontWeight="700">Pod {i+1} · {model.request}m</text><text x={76+i*195} y="234" fill="#4e637b" fontSize="12">{placement===undefined?"Chờ xét":placement===null?"Pending":`→ Node ${placement+1}`}</text></g>;})}
  </>}
 </svg>;
}
