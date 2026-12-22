# HPA với workload stateless

Khai báo autoscaling/v2 và phân biệt tạo HPA với thực sự có metric để scale.

## Tiên quyết
- Hoàn thành lab06, giữ nguyên notes PVC và dùng dữ liệu giả.
- Clusterk8s-academy/contextkind-k8s-academy/namespaceacademy-lab; file.tools/kubeconfig riêng.
- Các controller/CRD/Metrics API/CNI cần được chuẩn bị rõ theo từng bước; không tự cài vào cluster khác.

## Tạo workload riêng

notes-scale dùng emptyDir và không phục vụ dữ liệu cần giữ; không target Deployment notes đang dùng filePVC một replica.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-09/workload.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes-scale --timeout=120s
```

Kết quả mong đợi: notes-scale Ready và có CPUrequests50m.

## Xác nhận Metrics API

Không tự cài metrics-server hoặc bật insecure TLS để né lỗi. Nếu không có metrics thì dừng phần kiểm chứng scale.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get apiservice v1beta1.metrics.k8s.io
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab top pods -l app=notes-scale
```

Kết quả mong đợi: Metrics APIAvailable và CPU/memory có số đo; nếu thiếu ghi BLOCKED cho runtime scaling.

## Tạo HPA và quan sát

HPAmin1/max4, CPUtarget60% so với requests. Kết quả UNKNOWN/FailedGetResourceMetric không phải scaling thành công.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f labs/lab-09/hpa.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-09/hpa.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab describe hpa notes-scale
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get hpa notes-scale -w
```

Kết quả mong đợi: HPA hiện metric thực khi Metrics API hoạt động; replicas nằm1..4.

## Thử tải có giới hạn

Chỉ chạy trong workload stateless. Vòng lặp CPU15s để minh họa, có thể quá ngắn để vượt cửa sổ lấy mẫu; không hứa luôn scale. Lặp có đo đạc, không tăng tài nguyên vô hạn.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes-scale -- node -e "const until=Date.now()+15000;while(Date.now()<until){Math.sqrt(Math.random())}"
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get hpa notes-scale
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get deployment notes-scale
```

Kết quả mong đợi: Ghi nhận metric và desired/currentreplicas thực tế. Chờ stabilizationWindow120s khi tải giảm.

## Dọn và giới hạn
Không tự dọn/xóa. Giữ tài nguyên riêng academy-*/notes-scale/notes-schedule/notes-stateful/policy-demo để review. Chỉ xóa sau xác nhận đúng context và dữ liệu PVC không cần giữ; không xóa notes hoặc namespace trong lab mở rộng.

## Nguồn
https://kubernetes.io/docs/concepts/
https://doc.traefik.io/traefik/v3.8/reference/install-configuration/providers/kubernetes/kubernetes-ingress/
https://helm.sh/docs/
