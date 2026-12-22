# Service và DNS

Truy cập ứng dụng qua tên Service thay vì Pod IP.

## Tiên quyết
- Hoàn thành lab02 và dùng đúng kubeconfig .tools/kubeconfig/context kind-k8s-academy.
- Chạy lệnh từ repository root, dùng dữ liệu giả.

## Tạo Service

Service port80 chuyển đến container port http8080. Không mở cổng ra Internet.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-03/service.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get endpointslices -l kubernetes.io/service-name=notes
```

Kết quả mong đợi: EndpointSlice có endpoint phù hợp selector.

## Kiểm tra DNS và HTTP

Dùng Node trong container, không cần cài curl.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes -- node -e "fetch('http://notes/healthz').then(async r=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})"
```

Kết quả mong đợi: HTTP200 và status ok qua Service.

## Mở ứng dụng tại máy

Lệnh giữ foreground; Ctrl+C dừng tunnel. Mỗi replica có emptyDir riêng nên ghi chú chưa chia sẻ.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab port-forward service/notes 8080:80
```

Kết quả mong đợi: Mở http://127.0.0.1:8080 để thấy Notes.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
