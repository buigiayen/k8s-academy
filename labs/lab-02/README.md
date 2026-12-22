# Deployment và ứng dụng Notes

Build image cục bộ, quan sát Deployment giữ hai replica.

## Tiên quyết
- Hoàn thành lab01 và dùng đúng kubeconfig .tools/kubeconfig/context kind-k8s-academy.
- Chạy lệnh từ repository root, dùng dữ liệu giả.

## Build và nạp image

Image local không push registry. Chạy từ repository root.

```sh
docker build -t notes-app:0.1.0 examples/notes-app
kind load docker-image notes-app:0.1.0 --name k8s-academy
```

Kết quả mong đợi: Image build hoàn tất và nạp vào cluster.

## Triển khai

Hai replica dùng emptyDir riêng, chưa lưu dữ liệu bền vững.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-02/deployment.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=120s
```

Kết quả mong đợi: Deployment successfully rolled out.

## Quan sát trạng thái và nhãn

ReplicaSet tìm Pod qua nhãn app=notes. Đọc events nếu Pod không Running.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get pods -l app=notes --show-labels
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab describe deployment notes
```

Kết quả mong đợi: Hai Pod Running, nhãn khớp selector.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
