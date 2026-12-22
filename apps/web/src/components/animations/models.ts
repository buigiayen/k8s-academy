export type ModelId = "reconciliation" | "service" | "rollout" | "scheduling";
export type Reconciliation = { kind:"reconciliation"; desired:number; current:number; phase:"observe"|"change"|"settled"; step:number; message:string };
export type Service = { kind:"service"; ready:boolean[]; requests:number; target:number|null; step:number; message:string };
export type Rollout = { kind:"rollout"; old:number; next:number; ready:number; healthy:boolean; step:number; message:string };
export type Scheduling = { kind:"scheduling"; request:number; remaining:number[]; placements:(number|null)[]; step:number; message:string };
export type Model = Reconciliation | Service | Rollout | Scheduling;
export type Event = {type:"step"} | {type:"desired";value:number} | {type:"failPod"} | {type:"readiness";index:number} | {type:"healthy";value:boolean} | {type:"request";value:number};
const bounded=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,Math.round(Number.isFinite(value)?value:min)));
export function initialModel(kind:ModelId):Model {
 switch(kind){
 case "reconciliation":return {kind,desired:3,current:2,phase:"observe",step:0,message:"Mong muốn 3 Pod; hiện có 2. Controller chưa quan sát thay đổi."};
 case "service":return {kind,ready:[true,true,false],requests:0,target:null,step:0,message:"Hai Pod Ready, một Pod chưa sẵn sàng. Bấm Bước tiếp để gửi request."};
 case "rollout":return {kind,old:3,next:0,ready:0,healthy:true,step:0,message:"Ba Pod v1 đang Ready. Cập nhật lên v2 với maxSurge=1, maxUnavailable=0."};
 case "scheduling":return {kind,request:400,remaining:[1000,500],placements:[],step:0,message:"Hai node còn 1000m và 500m CPU dành cho requests. Có 3 Pod chờ xếp."};
 }
}
export function isComplete(model:Model){
 switch(model.kind){
 case "reconciliation":return model.phase==="settled";
 case "service":return false;
 case "rollout":return model.old===0&&model.next===3&&model.ready===3;
 case "scheduling":return model.placements.length===3;
 }
}
export function transition(model:Model,event:Event):Model {
 if(event.type==="desired"&&model.kind==="reconciliation")return {...model,desired:bounded(event.value,0,5),phase:"observe",message:"Đã đổi desired state. Bước tiếp theo, controller sẽ so sánh số Pod."};
 if(event.type==="failPod"&&model.kind==="reconciliation")return {...model,current:Math.max(0,model.current-1),phase:"observe",message:model.current>0?"Một Pod đã mất. Controller sẽ phát hiện sai lệch trong lần quan sát tiếp theo.":"Không còn Pod để giả lập mất."};
 if(event.type==="readiness"&&model.kind==="service"){
  if(event.index<0||event.index>=model.ready.length)return model;
  return {...model,ready:model.ready.map((r,i)=>i===event.index?!r:r),target:null,message:"Đã đổi readiness. Request kế tiếp chỉ chọn Pod Ready trong mô hình này."};
 }
 if(event.type==="healthy"&&model.kind==="rollout")return {...model,healthy:event.value,message:event.value?"Pod v2 sẽ vượt qua readiness ở bước kiểm tra kế tiếp.":"Giả lập readiness của v2 thất bại; bản cũ tiếp tục phục vụ."};
 if(event.type==="request"&&model.kind==="scheduling")return {...initialModel("scheduling"),request:bounded(event.value,100,1500),message:"Đã đổi requests; chạy lại việc xếp ba Pod từ đầu."} as Scheduling;
 if(event.type!=="step"||isComplete(model))return model;
 const step=model.step+1;
 switch(model.kind){
 case "reconciliation":{
  if(model.phase==="observe")return {...model,step,phase:model.current===model.desired?"settled":"change",message:model.current===model.desired?"Số Pod đã khớp desired state. Vòng điều hòa tạm ổn định.":`Controller quan sát: cần ${model.desired} Pod, hiện có ${model.current}. Chuẩn bị điều chỉnh.`};
  const current=model.current+(model.current<model.desired?1:-1);
  return {...model,step,current,phase:"observe",message:`${current>model.current?"Tạo thêm":"Giảm đi"} một Pod. Hiện có ${current}/${model.desired}; lần tiếp theo tiếp tục quan sát.`};
 }
 case "service":{
  const endpoints=model.ready.flatMap((ready,i)=>ready?[i]:[]);
  const target=endpoints.length?endpoints[model.requests%endpoints.length]:null;
  return {...model,step,requests:model.requests+1,target,message:target===null?"Không có endpoint Ready: request không đến được Pod nào trong mô hình.":`Request #${model.requests+1} → Service → Pod ${target+1} (Ready). Pod chưa Ready không nhận request mới.`};
 }
 case "rollout":{
  if(model.next>model.ready){
   if(!model.healthy)return {...model,step,message:"Pod v2 chưa Ready: rollout đang chờ; giữ Pod v1 để bảo đảm 3 bản sao khả dụng."};
   return {...model,step,ready:model.next,message:"Pod v2 mới đã Ready. Bước tiếp theo có thể thu hẹp ReplicaSet cũ."};
  }
  if(model.old+model.next>=4||model.next===3)return {...model,step,old:model.old-1,message:model.old===1&&model.next===3?"Hoàn tất: 3 Pod v2 Ready; ReplicaSet v1 đã thu về 0.":"Giảm một Pod v1 sau khi Pod v2 đã Ready. Số Pod khả dụng vẫn ít nhất 3."};
  return {...model,step,next:model.next+1,message:"Tạo một Pod v2 chưa Ready. Tổng số Pod không vượt 4 (maxSurge=1)."};
 }
 case "scheduling":{
  const target=model.remaining.findIndex(free=>free>=model.request);
  const remaining=model.remaining.map((free,i)=>i===target?free-model.request:free);
  return {...model,step,remaining,placements:[...model.placements,target===-1?null:target],message:target===-1?`Pod ${model.placements.length+1} Pending: không node nào còn đủ ${model.request}m CPU theo requests.`:`Pod ${model.placements.length+1} → Node ${target+1}. Trừ ${model.request}m khỏi ngân sách requests của node.`};
 }
 }
}
