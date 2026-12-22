# Scheduling, Job và StatefulSet

Thử ràng buộc scheduling và danh tính/lưu trữ ổn định trên workload riêng.

## Tiên quyết
- Hoàn thành lab06, giữ nguyên notes PVC và dùng dữ liệu giả.
- Clusterk8s-academy/contextkind-k8s-academy/namespaceacademy-lab; file.tools/kubeconfig riêng.
- Các controller/CRD/Metrics API/CNI cần được chuẩn bị rõ theo từng bước; không tự cài vào cluster khác.

## Đọc nhãn và schedule

Manifest yêu cầu node Linux bằng affinity; topologyspread ScheduleAnyway là ưu tiên, không tạo thêm node. kind1node không chứng minh HA.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get nodes -L kubernetes.io/os,kubernetes.io/hostname
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-10/scheduling.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get pods -l app=notes-schedule -o wide
```

Kết quả mong đợi: notes-schedule chạy trên node Linux. PodPending cần đọc events và resources.

## Tạo headless Service và StatefulSet

notes-stateful có một replica, identity notes-stateful-0 và PVCdata-notes-stateful-0; cần defaultStorageClass. Không chia sẻ file với notes.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f labs/lab-10/stateful-job.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-10/stateful-job.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status statefulset/notes-stateful --timeout=180s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get pods,pvc -l app=notes-stateful
```

Kết quả mong đợi: Podnotes-stateful-0 Ready; PVCBound. PVC template giữ riêng mỗi ordinal.

## Theo dõi Job

Jobacademy-check đọc http://notes/healthz và hoàn tất nếuHTTP200; backoffLimit2, activeDeadline90s. Job hoàn tất không là service dài hạn.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab wait --for=condition=complete job/academy-check --timeout=120s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab logs job/academy-check
```

Kết quả mong đợi: JobComplete. Nếu Failed, đọc describe/events và DNS. Không tự xóa/rerun Job immutable template.

## Dọn và giới hạn
Không tự dọn/xóa. Giữ tài nguyên riêng academy-*/notes-scale/notes-schedule/notes-stateful/policy-demo để review. Chỉ xóa sau xác nhận đúng context và dữ liệu PVC không cần giữ; không xóa notes hoặc namespace trong lab mở rộng.

## Nguồn
https://kubernetes.io/docs/concepts/
https://doc.traefik.io/traefik/v3.8/reference/install-configuration/providers/kubernetes/kubernetes-ingress/
https://helm.sh/docs/
