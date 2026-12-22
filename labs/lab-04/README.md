# ConfigMap và Secret

Đưa cấu hình vào Pod và tránh ghi thông tin thật trong ví dụ.

## Tiên quyết
- Hoàn thành lab03 và dùng đúng kubeconfig .tools/kubeconfig/context kind-k8s-academy.
- Chạy lệnh từ repository root, dùng dữ liệu giả.

## Tạo cấu hình giả

Secret chỉ chứa dummy-training-only; base64 không phải mã hóa. Không dump Secret ra log.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-04/config.yaml
```

Kết quả mong đợi: ConfigMap notes-config và Secret notes-demo được tạo.

## Gắn cấu hình

Patch Pod template kích hoạt rollout. Env trong Pod cũ không tự đổi khi ConfigMap đổi.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab patch deployment notes --patch-file labs/lab-04/patch.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=120s
```

Kết quả mong đợi: Pod mới chạy với APP_MESSAGE; không in DEMO_TOKEN.

## Kiểm chứng

Đọc API info thay vì dump toàn bộ biến môi trường.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes -- node -e "fetch('http://127.0.0.1:8080/api/info').then(r=>r.json()).then(console.log)"
```

Kết quả mong đợi: Thông điệp Xin chao tu ConfigMap.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
