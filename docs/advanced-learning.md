# Lộ trình nâng cao

Học sau Deployment, Service, cấu hình và PVC. Mở `/learn` rồi chọn “Nâng cao”, hoặc vào thẳng `/learn/ingress`.
Nội dung mở rộng nằm trong các file `content/advanced-*.json`, tám MDX mới và `labs/advanced-catalog.json`; loader gộp với bộ nền tảng. ID bài và tiến độ cũ được giữ nguyên.

| Bài | Mục tiêu | Lab |
| --- | --- | --- |
| Ingress | Controller, IngressClass, host/path, TLS, phân biệt lỗi định tuyến và lỗi ứng dụng | 07 |
| Gateway API | GatewayClass/Gateway/HTTPRoute, tách vai trò, conditions và quan hệ với Ingress | 07, phần tùy chọn |
| Helm/Kustomize | Chart, values/schema, overlay, render trước khi áp dụng | 08 |
| HPA | Metrics API, requests, target, min/max, tolerance, scale workload stateless | 09 |
| Scheduling | Node affinity, topology spread và chẩn đoán Pending | 10 |
| NetworkPolicy | Chọn Pod, cộng gộp allow policies, ingress/egress, CNI enforcement | 11 |
| Observability | Logs, Events, metrics và chuỗi bằng chứng trước khi sửa lỗi | 12 |
| StatefulSet/Job | Danh tính ổn định, headless Service, PVC và công việc hữu hạn | 10 |

## Thực hành và mức kiểm chứng
Chạy từ root với cluster đào tạo và kubeconfig riêng như bộ lab nền tảng. Mọi thao tác vẫn ở `kind-k8s-academy`, namespace `academy-lab`; controller dùng một số tài nguyên cluster-scoped có tên `academy-traefik` và ownership guard.

```powershell
npm run test:labs:advanced:static
npm run test:labs:advanced -- --ingress-runtime
```

Static gate cần Helm và kubectl: Helm lint/template chart thật, Kustomize render overlay thật, YAML và kiểm tra ngữ nghĩa. Windows có thể dùng `.tools/helm.exe`, hoặc đặt `ACADEMY_HELM_PATH` trỏ tới binary đã kiểm tra; không cần cài global.
Runtime gate kiểm tra đúng local kind/Docker/API endpoint/ownership, server dry-run native manifests, rồi chạy controller và Ingress; thử host hợp lệ và host không khớp qua port-forward local18080. Port-forward được đóng sau test; tài nguyên học tập được giữ lại.

Traefik được khóa phiên bản/digest trong `labs/lab-07/controller.yaml`. Ingress chỉ định `spec.ingressClassName: academy-traefik`; controller có quyền đọc lớp ingress và node cùng quyền cần thiết trong namespace đào tạo. Không đặt IngressClass này làm mặc định toàn cluster.
Lab chưa tự cấp chứng chỉ TLS. Phần TLS là hướng dẫn cấu hình tham chiếu Secret; người học tự chuẩn bị chứng chỉ dành riêng cho lab, không đưa private key thật vào repository hoặc log.

## Điều kiện riêng từng chủ đề
- Gateway API cần CRD và controller có bật provider tương thích. Chỉ thêm HTTPRoute vào cluster mặc định chưa tạo được đường đi request.
- HPA cần Metrics API và requests CPU. Manifest HPA hợp lệ chưa chứng minh có metrics hoặc autoscaling. Workload `notes-scale` riêng, không tăng replica ứng dụng ghi file trên PVC của lab06.
- NetworkPolicy cần CNI thực thi. kind mặc định của bộ nền tảng chưa chứng minh enforcement; phải thử cả lưu lượng được phép và bị chặn trên workload `policy-demo`.
- Lab StatefulSet/Job, scheduling và Helm có manifest/lệnh riêng; server dry-run không thay chạy job đến Complete, kiểm tra storage, hoặc cài Helm release.
- Observability dùng logs/events có sẵn, `top` cần Metrics API. Không giả định đã cài Prometheus/Grafana.

Tình trạng thực thi chính xác và các phần chưa chạy ở `.ai/reports/k8s-academy-advanced-validation.md`. Không dùng các mode runtime chưa hiện thực như chứng nhận các prerequisite đã đủ.

## Mô phỏng
Ingress theo dõi request qua controller/rule/Service/Pod; chuyển tiếp thành công vẫn có thể nhận404 từ ứng dụng nếu endpoint không tồn tại.
HPA minh họa công thức đề xuất và min/max. Thiếu metrics chặn tính theo tải; mục tiêu đang ngoài min/max vẫn được xử lý trước. Thời gian ổn định, missing Pod metrics và behavior policies chưa được mô phỏng đầy đủ.
Cả hai mô phỏng không tự phát, hỗ trợ từng bước/reset/tốc độ và chế độ giảm chuyển động.
