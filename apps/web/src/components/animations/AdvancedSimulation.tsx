"use client";
import {useEffect,useId,useState,useSyncExternalStore} from "react";
import {initialAdvancedModel,advanceAdvanced,advancedComplete,type AdvancedId,type AdvancedModel,type AdvancedEvent,type HpaConfig,type HpaModel} from "./advanced-models";
import base from "./Simulation.module.css";
import styles from "./AdvancedSimulation.module.css";
const subscribeMotion=(callback:()=>void)=>{const query=window.matchMedia("(prefers-reduced-motion: reduce)");query.addEventListener("change",callback);return ()=>query.removeEventListener("change",callback);};
const getMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverMotion=()=>false;
export default function AdvancedSimulation({id}:{id:AdvancedId}){
 const [model,setModel]=useState<AdvancedModel>(()=>initialAdvancedModel(id));
 const [playing,setPlaying]=useState(false);
 const [speed,setSpeed]=useState(1);
 const reduced=useSyncExternalStore(subscribeMotion,getMotion,serverMotion);
 const uid=useId();
 const title=id==="ingress"?"Từ Ingress đến ứng dụng":"HPA: từ CPU metrics đến số replica";
 const running=playing&&!reduced&&!advancedComplete(model);
 const send=(event:AdvancedEvent)=>{setPlaying(false);setModel(previous=>advanceAdvanced(previous,event));};
 useEffect(()=>{if(!running)return;const timer=setInterval(()=>setModel(previous=>advanceAdvanced(previous,{type:"step"})),1800/speed);return ()=>clearInterval(timer);},[running,speed]);
 return <section className={base.panel} data-testid="simulation" aria-labelledby={uid+"-title"}>
  <div className={base.heading}><span className={base.kicker}>PHÒNG MÔ PHỎNG · NÂNG CAO</span><span className={base.step}>Bước {model.stage}</span></div>
  <h2 id={uid+"-title"}>{title}</h2>
  <p className={base.summary}>{id==="ingress"?"Thay Host, path hoặc readiness để phân biệt lỗi chọn route với lỗi backend.":"Thử thay CPU usage, CPU requests và mục tiêu. Mô hình dùng Deployment stateless notes-scale riêng."}</p>
  <div className={base.canvas+" "+(running?styles.running:"")}><AdvancedDiagram model={model} title={title}/></div>
  {model.kind==="ingress"?<div className={styles.inputGrid}>
   <label htmlFor={uid+"-host"}>Host của request<input id={uid+"-host"} value={model.host} onChange={e=>send({type:"ingress-config",patch:{host:e.target.value}})} spellCheck={false}/></label>
   <label htmlFor={uid+"-path"}>Đường dẫn request<input id={uid+"-path"} value={model.path} onChange={e=>send({type:"ingress-config",patch:{path:e.target.value}})} spellCheck={false}/></label>
   <label htmlFor={uid+"-path-type"}>Kiểu khớp đường dẫn<select id={uid+"-path-type"} value={model.pathType} onChange={e=>send({type:"ingress-config",patch:{pathType:e.target.value as "Prefix"|"Exact"}})}><option>Prefix</option><option>Exact</option></select></label>
   <label className={styles.checkbox}><input type="checkbox" checked={model.controllerAvailable} onChange={e=>send({type:"ingress-config",patch:{controllerAvailable:e.target.checked}})}/>Ingress controller hoạt động</label>
   <label className={styles.checkbox}><input type="checkbox" checked={model.endpointsReady} onChange={e=>send({type:"ingress-config",patch:{endpointsReady:e.target.checked}})}/>Có endpoint Ready</label>
  </div>:<HpaInputs model={model} uid={uid} onChange={patch=>send({type:"hpa-config",patch})}/>}
  <p className={base.status} role="status" aria-live="polite" aria-atomic="true" data-testid="simulation-status">{model.message}</p>
  <div className={base.controls} aria-label="Điều khiển mô phỏng">
   <button type="button" className={base.primary} disabled={reduced||advancedComplete(model)} onClick={()=>setPlaying(!running)}>{running?"Tạm dừng":"Phát"}</button>
   <button type="button" disabled={advancedComplete(model)} onClick={()=>send({type:"step"})}>Bước tiếp</button>
   <button type="button" onClick={()=>{setPlaying(false);setModel(initialAdvancedModel(id));}}>Chạy lại</button>
   <label htmlFor={uid+"-speed"}>Tốc độ <select id={uid+"-speed"} value={speed} disabled={reduced} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.5}>0,5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
  </div>
  {reduced&&<p className={base.motion}>Chế độ giảm chuyển động: dùng “Bước tiếp” để xem sơ đồ tĩnh và diễn giải.</p>}
  <details className={base.limit}><summary>Giới hạn của mô hình</summary>{id==="ingress"?<p>Một host và một rule /api, không wildcard, rewrite hay default backend tùy chỉnh. Prefix so sánh từng đoạn, Exact so sánh đầy đủ và phân biệt hoa thường. Sơ đồ biểu diễn quan hệ cấu hình; controller có thể kết nối endpoint trực tiếp thay vì đi qua ClusterIP. TLS cần cấu hình chứng chỉ phù hợp; mô phỏng chỉ dùng HTTP và không cấp hoặc kiểm tra chứng chỉ.</p>:<p>Giả định mọi Pod có cùng CPU usage và requests; một resource CPU metric. Công thức: ceil(currentReplicas × currentUtilization / targetUtilization), tolerance 10%, sau đó giới hạn min/max. Không mô phỏng đầy đủ missing samples từng Pod, startup/readiness, chu kỳ lấy mẫu, stabilization hoặc scale policies theo hướng tăng/giảm. Bước áp dụng là tức thời; cluster thật có thể trì hoãn hoặc giữ recommendation. Không dùng mô hình này để scale notes đang ghi chung file PVC.</p>}<p>Đây là minh họa khái niệm, không kết nối cluster thật.</p></details>
 </section>;
}
function HpaInputs({model,uid,onChange}:{model:HpaModel;uid:string;onChange:(patch:Partial<HpaConfig>)=>void}){
 const numberInput=(key:keyof HpaConfig,label:string,min:number,max:number)=><label key={key} htmlFor={uid+"-"+key}>{label}<input type="number" id={uid+"-"+key} value={model[key] as number} min={min} max={max} step={key==="usageMilli"||key==="requestMilli"?10:1} onChange={e=>{const value=Number(e.target.value);onChange({[key]:Number.isFinite(value)?value:0});}}/></label>;
 return <div className={styles.inputGrid}>{numberInput("currentReplicas","Số replica hiện tại",1,12)}{numberInput("usageMilli","CPU sử dụng mỗi Pod (m)",0,2000)}{numberInput("requestMilli","CPU request mỗi Pod (m)",0,2000)}{numberInput("targetUtilization","CPU mục tiêu (%)",1,200)}{numberInput("minReplicas","Số replica tối thiểu",1,12)}{numberInput("maxReplicas","Số replica tối đa",1,12)}<label className={styles.checkbox}><input type="checkbox" checked={model.metricsAvailable} onChange={e=>onChange({metricsAvailable:e.target.checked})}/>Metrics API sẵn sàng</label><p className={styles.hint}>Đặt request = 0 để xem tình huống thiếu CPU requests. Tải CPU = 0 vẫn là một mẫu metrics hợp lệ.</p></div>;
}
function Box({x,y,title,detail,active=false,error=false}:{x:number;y:number;title:string;detail:string;active?:boolean;error?:boolean}){
 return <g transform={`translate(${x},${y})`}><rect width="176" height="69" rx="13" fill={error?"#fff0df":active?"#e3f5f1":"#f0f5fd"} stroke={error?"#a56a12":active?"#188574":"#b5cbe5"} strokeWidth={active?2:1}/><text x="14" y="28" fontSize="14" fontWeight="700" fill="#234769">{title}</text><text x="14" y="50" fontSize="11" fill="#4b6480">{detail}</text></g>;
}
function AdvancedDiagram({model,title}:{model:AdvancedModel;title:string}){
 return <svg className={base.diagram} viewBox="0 0 640 330" role="img" aria-label={title+": "+model.message}><title>{title}</title><desc>{model.message}</desc>
  {model.kind==="ingress"?<>
   <text x="27" y="27" fill="#4d719a" fontSize="11" fontWeight="700">HTTP · HOST + PATH → ROUTE → BACKEND</text>
   <path className={styles.flow} d="M202 81H234M410 81H444M530 116V165H320V203M230 238H202" fill="none" stroke="#658fc1" strokeWidth="2" strokeDasharray="6 5"/>
   <Box x={26} y={47} title="01 · Client" detail={model.stage===0?"Chờ gửi request":"HTTP request"} active={model.stage===0}/>
   <Box x={234} y={47} title="02 · Controller" detail={model.controllerAvailable?"Traefik · HTTP entrypoint":"Chưa hoạt động"} active={model.stage===1} error={!model.controllerAvailable}/>
   <Box x={444} y={47} title="03 · Ingress rule" detail={`/api · ${model.pathType}`} active={model.stage===2} error={model.outcome==="not-found"}/>
   <text x="30" y="154" fill="#476582" fontSize="12">Host rule: notes.academy.test</text>
   <Box x={234} y={203} title="04 · Service notes" detail="port 80 → targetPort 8080" active={model.stage===3}/>
   <Box x={26} y={203} title="05 · Pod ứng dụng" detail={model.endpointsReady?"Ready · port 8080":"Không có endpoint Ready"} active={model.outcome==="success"} error={model.outcome==="upstream-unavailable"}/>
   <text x="444" y="227" fill={model.outcome==="success"?"#16705f":"#4f6887"} fontSize="17" fontWeight="700">{model.outcome==="success"?"✓ Đã chuyển tiếp":model.outcome==="not-found"?"404 · không khớp":model.outcome==="upstream-unavailable"?"Upstream lỗi":"Chờ từng bước"}</text>
   <text x="28" y="307" fill="#4d6888" fontSize="11">Ingress là cấu hình; controller hiện thực việc nhận và chuyển tiếp request.</text>
  </>:<>
   <text x="28" y="27" fill="#4d719a" fontSize="11" fontWeight="700">CPU RESOURCE METRIC · DEPLOYMENT STATELESS notes-scale</text>
   <path className={styles.flow} d="M202 81H234M410 81H444M530 116V166H321V207" fill="none" stroke="#658fc1" strokeWidth="2" strokeDasharray="6 5"/>
   <Box x={26} y={47} title="01 · Metrics API" detail={model.recommendation?.basis==="bounds"?"Bỏ qua: chỉ xét min/max":model.metricsAvailable?`CPU trung bình: ${model.usageMilli}m`:"Metrics chưa sẵn sàng"} active={model.stage===1&&model.recommendation?.basis!=="bounds"} error={!model.metricsAvailable&&model.recommendation?.basis!=="bounds"}/>
   <Box x={234} y={47} title="02 · HPA" detail={`Target CPU: ${model.targetUtilization}%`} active={model.stage===2}/>
   <Box x={444} y={47} title="03 · Scale target" detail={`min: ${model.minReplicas} · max: ${model.maxReplicas}`} active={model.stage===3}/>
   <rect x="28" y="148" width="584" height="57" rx="12" fill="#eaf3fc" stroke="#cfdeed"/>
   <text x="44" y="171" fill="#2d537c" fontSize="12">desired = ceil(replicas × utilization / target), rồi giới hạn min/max</text>
   <text x="44" y="191" fill="#466886" fontSize="12">{model.recommendation?.basis==="metrics"?`Utilization: ${model.recommendation.currentUtilization!.toFixed(1)}% · Raw: ${model.recommendation.rawDesired} · Đề xuất: ${model.recommendation.desiredReplicas}`:model.recommendation?.basis==="bounds"?`Theo min/max: ${model.recommendation.desiredReplicas} replica · Không cần metrics`:"Chờ mẫu metrics và CPU requests hợp lệ"}</text>
   {Array.from({length:Math.min(12,Math.max(0,Math.floor(model.currentReplicas)||0))},(_,index)=><g key={index} transform={`translate(${30+(index%6)*98},${222+Math.floor(index/6)*44})`}><rect width="84" height="33" rx="8" fill="#e4f5f0" stroke="#389685"/><text x="12" y="21" fontSize="11" fill="#1b6658">Pod {index+1}</text></g>)}
   <text x="30" y="320" fill="#4d6888" fontSize="11">Replica hiện tại: {Number.isFinite(model.currentReplicas)?model.currentReplicas:"không hợp lệ"} · Sơ đồ hiển thị tối đa 12 Pod</text>
  </>}
 </svg>;
}
