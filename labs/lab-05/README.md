# Probes và rollout

Khai báo tài nguyên, phân biệt readiness/liveness và thử rollback.

## Tiên quyết
- Hoàn thành lab04 và dùng đúng kubeconfig .tools/kubeconfig/context kind-k8s-academy.
- Chạy lệnh từ repository root, dùng dữ liệu giả.

## Thêm probes

Readiness quyết định nhận traffic, liveness có thể khởi động lại container. CPU request không phải CPU limit.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab patch deployment notes --patch-file labs/lab-05/probes-patch.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=120s
```

Kết quả mong đợi: Hai Pod Ready, requests50m/32Mi và limits250m/128Mi.

## Tạo revision mới

Đổi APP_MESSAGE trên template để quan sát thay Pod có kiểm soát.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab set env deployment/notes APP_MESSAGE=Rollout-demo
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=120s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout history deployment/notes
```

Kết quả mong đợi: Revision mới chạy và revision cũ còn trong history.

## Rollback

Quay lại revision trước có probes + ConfigMap. Không xóa Pod/PVC để sửa lỗi.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout undo deployment/notes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=120s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get events --sort-by=.lastTimestamp
```

Kết quả mong đợi: Rollback hoàn tất; Pod Ready.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
