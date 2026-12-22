export type AdvancedId = "ingress" | "hpa";
export interface IngressModel {
 kind:"ingress"; host:string; path:string; pathType:"Prefix"|"Exact"; controllerAvailable:boolean; endpointsReady:boolean;
 stage:number; message:string; outcome:"waiting"|"routing"|"success"|"not-found"|"controller-unavailable"|"upstream-unavailable";
}
export interface HpaConfig {
 currentReplicas:number; usageMilli:number; requestMilli:number; targetUtilization:number; minReplicas:number; maxReplicas:number; metricsAvailable:boolean;
}
export interface Recommendation {
 status:"ready"|"unavailable"|"invalid"; basis:"metrics"|"bounds"|"none"; currentUtilization:number|null; rawDesired:number|null; desiredReplicas:number; direction:"up"|"down"|"same"; reason:string;
}
export interface HpaModel extends HpaConfig {kind:"hpa";stage:number;message:string;recommendation:Recommendation|null}
export type AdvancedModel=IngressModel|HpaModel;
export type AdvancedEvent = {type:"step"} | {type:"ingress-config";patch:Partial<Pick<IngressModel,"host"|"path"|"pathType"|"controllerAvailable"|"endpointsReady">>} | {type:"hpa-config";patch:Partial<HpaConfig>};
export function initialAdvancedModel(id:AdvancedId):AdvancedModel {
 if(id==="ingress")return {kind:id,host:"notes.academy.test",path:"/api/notes",pathType:"Prefix",controllerAvailable:true,endpointsReady:true,stage:0,outcome:"waiting",message:"Request đang chờ tại client. Bấm Bước tiếp để theo dõi Host và đường dẫn đi qua controller."};
 return {kind:id,currentReplicas:3,usageMilli:160,requestMilli:200,targetUtilization:50,minReplicas:1,maxReplicas:8,metricsAvailable:true,stage:0,recommendation:null,message:"Deployment stateless notes-scale có 3 replica. Bấm Bước tiếp để lấy một ảnh chụp CPU metrics."};
}
export function ingressMatches(host:string,path:string,pathType:"Prefix"|"Exact"){
 const hostMatches=host.toLowerCase()==="notes.academy.test";
 // Kubernetes Prefix matching is case-sensitive and compares path segments.
 const pathMatches=pathType==="Exact"?path==="/api":path==="/api"||path.startsWith("/api/");
 return hostMatches&&pathMatches;
}
export function evaluateHpa(c:HpaConfig):Recommendation {
 const safeCurrent=Number.isInteger(c.currentReplicas)&&c.currentReplicas>0?c.currentReplicas:1;
 const unavailable=(status:"invalid"|"unavailable",reason:string):Recommendation=>({status,basis:"none",currentUtilization:null,rawDesired:null,desiredReplicas:safeCurrent,direction:"same",reason});
 if(![c.currentReplicas,c.usageMilli,c.requestMilli,c.targetUtilization,c.minReplicas,c.maxReplicas].every(Number.isFinite))return unavailable("invalid","Đầu vào phải là số hữu hạn; không tính đề xuất từ NaN hoặc Infinity.");
 if(!Number.isInteger(c.currentReplicas)||c.currentReplicas<1||!Number.isInteger(c.minReplicas)||!Number.isInteger(c.maxReplicas)||c.minReplicas<1||c.maxReplicas<c.minReplicas||c.usageMilli<0||c.targetUtilization<=0)return unavailable("invalid","Replica/min/max phải hợp lệ, CPU không âm và target phải lớn hơn 0.");
 // Kubernetes reconciles a positive replica count outside min/max before requesting metrics.
 if(c.currentReplicas<c.minReplicas||c.currentReplicas>c.maxReplicas){
  const desiredReplicas=Math.max(c.minReplicas,Math.min(c.maxReplicas,c.currentReplicas));
  return {status:"ready",basis:"bounds",currentUtilization:null,rawDesired:null,desiredReplicas,direction:desiredReplicas>c.currentReplicas?"up":"down",reason:`Replica hiện tại ${c.currentReplicas} nằm ngoài [${c.minReplicas}, ${c.maxReplicas}]; điều chỉnh về ${desiredReplicas} theo min/max, không cần đọc metrics hoặc tính CPU utilization.`};
 }
 if(!c.metricsAvailable)return unavailable("unavailable","Thiếu Metrics API hoặc mẫu CPU: mô hình giữ nguyên replica, không suy diễn tải bằng 0.");
 if(c.requestMilli<=0)return unavailable("unavailable","Thiếu CPU requests nên không thể suy ra utilization theo phần trăm request; giữ nguyên replica.");
 const currentUtilization=c.usageMilli/c.requestMilli*100;
 const ratio=currentUtilization/c.targetUtilization;
 const rawDesired=Math.ceil(c.currentReplicas*ratio);
 if(!Number.isFinite(currentUtilization)||!Number.isFinite(rawDesired))return unavailable("invalid","Tỷ lệ vượt phạm vi tính toán; giữ nguyên replica.");
 const withinTolerance=Math.abs(1-ratio)<=0.1+Number.EPSILON;
 const desiredReplicas=Math.max(c.minReplicas,Math.min(c.maxReplicas,withinTolerance?c.currentReplicas:rawDesired));
 const direction=desiredReplicas>c.currentReplicas?"up":desiredReplicas<c.currentReplicas?"down":"same";
 return {status:"ready",basis:"metrics",currentUtilization,rawDesired,desiredReplicas,direction,reason:withinTolerance?"Tỷ lệ trong ngưỡng tolerance 10%; giữ replica nếu vẫn nằm trong min/max.":`ceil(${c.currentReplicas} × ${currentUtilization.toFixed(1)} / ${c.targetUtilization}) = ${rawDesired}; giới hạn trong [${c.minReplicas}, ${c.maxReplicas}] → ${desiredReplicas}.`};
}
export function advancedComplete(model:AdvancedModel){return model.kind==="ingress"?model.outcome!=="waiting"&&model.outcome!=="routing":model.stage>=3;}
export function advanceAdvanced(model:AdvancedModel,event:AdvancedEvent):AdvancedModel {
 if(event.type==="ingress-config"&&model.kind==="ingress")return {...model,...event.patch,stage:0,outcome:"waiting",message:"Đã đổi request hoặc hạ tầng. Bấm Bước tiếp để gửi lại từ client."};
 if(event.type==="hpa-config"&&model.kind==="hpa")return {...model,...event.patch,stage:0,recommendation:null,message:"Đã đổi tải hoặc cấu hình. Bấm Bước tiếp để đọc lại metrics; chưa có thay đổi replica."};
 if(event.type!=="step"||advancedComplete(model))return model;
 const stage=model.stage+1;
 if(model.kind==="ingress"){
  if(stage===1)return model.controllerAvailable?{...model,stage,outcome:"routing",message:"Client gửi HTTP request tới ingress controller. Ingress là cấu hình, controller mới xử lý traffic."}:{...model,stage,outcome:"controller-unavailable",message:"Không có ingress controller hoạt động: request không được xử lý. Chỉ tạo Ingress resource chưa đủ; lỗi kết nối phụ thuộc cách công bố controller."};
  if(stage===2)return ingressMatches(model.host,model.path,model.pathType)?{...model,stage,message:`Host khớp notes.academy.test; path ${model.path} khớp /api (${model.pathType}). Chọn backend Service notes:80, không sửa đường dẫn.`}:{...model,stage,outcome:"not-found",message:"404 trong mô hình: Host hoặc path không khớp rule. Thực tế còn phụ thuộc default backend/cấu hình controller; request không được gửi tới notes."};
  if(stage===3)return model.endpointsReady?{...model,stage,message:"Backend đã chọn: Service notes port 80 → endpoint Pod Ready port 8080. Tiếp tục để nhận phản hồi."}:{...model,stage,outcome:"upstream-unavailable",message:"Rule khớp nhưng không có endpoint Ready: upstream chưa phục vụ được. Mã lỗi cụ thể do controller quyết định, không đồng nghĩa 404 do sai rule."};
  return {...model,stage,outcome:"success",message:"Chuyển tiếp thành công: request đã tới Pod Ready qua controller và backend Service notes:80 → port 8080. Ứng dụng quyết định mã phản hồi; đường dẫn không tồn tại vẫn có thể trả HTTP 404 dù rule Ingress đã khớp."};
 }
 if(stage===1){
  const recommendation=evaluateHpa(model);
  return {...model,stage,recommendation,message:recommendation.basis==="metrics"?`Đọc metrics: CPU trung bình ${model.usageMilli}m / request ${model.requestMilli}m = ${recommendation.currentUtilization!.toFixed(1)}%. Target ${model.targetUtilization}%.`:recommendation.reason};
 }
 const recommendation=model.recommendation??evaluateHpa(model);
 if(stage===2)return {...model,stage,recommendation,message:recommendation.status==="ready"?"Đề xuất HPA: "+recommendation.reason:"Không có đề xuất scale: "+recommendation.reason};
 return {...model,stage,recommendation,currentReplicas:recommendation.status==="ready"?recommendation.desiredReplicas:model.currentReplicas,message:recommendation.status==="ready"?`Kết quả mô hình: notes-scale → ${recommendation.desiredReplicas} replica (${recommendation.direction==="up"?"tăng":recommendation.direction==="down"?"giảm":"giữ nguyên"}). ${recommendation.basis==="bounds"?"Điều chỉnh theo min/max; không suy ra CPU utilization từ metrics thiếu.":"Chưa mô phỏng độ trễ metrics, stabilization hay thời gian Pod Ready."}`:"Giữ nguyên replica; cần khắc phục đầu vào/metrics/requests trước khi kết luận HPA hoạt động."};
}
