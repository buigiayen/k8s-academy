# PVC và quyền tối thiểu

Duy trì dữ liệu khi thay Pod, kiểm tra RBAC cho phép và từ chối.

## Tiên quyết
- Hoàn thành lab05 và dùng đúng kubeconfig .tools/kubeconfig/context kind-k8s-academy.
- Chạy lệnh từ repository root, dùng dữ liệu giả.

## Gắn PVC và quyền đọc

Chuyển một replica/Recreate để file JSON không bị nhiều Pod ghi đồng thời. Không tự migrate emptyDir. Cần default StorageClass kind.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-06/storage.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab patch deployment notes --patch-file labs/lab-06/storage-patch.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=180s
```

Kết quả mong đợi: Một Pod Ready; PVC notes-data Bound; service account notes-reader.

## Ghi dữ liệu giả

Chỉ ghi dữ liệu huấn luyện. Đây không phải database production.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes -- node -e "fetch('http://127.0.0.1:8080/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:'academy-persistence-check'})}).then(r=>r.json()).then(console.log)"
```

Kết quả mong đợi: Note có id, text, createdAt.

## Thay Pod và đọc lại

Rollout restart thay Pod, giữ nguyên PVC. Recreate chủ ý có gián đoạn.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout restart deployment/notes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/notes --timeout=180s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes -- node -e "fetch('http://127.0.0.1:8080/api/notes').then(r=>r.json()).then(console.log)"
```

Kết quả mong đợi: Ghi chú academy-persistence-check vẫn tồn tại.

## Kiểm tra RBAC

Impersonation trong cluster đào tạo. Role chỉ cấp get/list Pod; token không tự mount vào app.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab auth can-i list pods --as=system:serviceaccount:academy-lab:notes-reader
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab auth can-i delete pods --as=system:serviceaccount:academy-lab:notes-reader
```

Kết quả mong đợi: list=yes; delete=no. Lệnh no trả exit1 là đúng dự kiến.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
