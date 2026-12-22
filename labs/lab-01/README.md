# Chuẩn bị cluster đào tạo

Tách cluster đào tạo khỏi mọi môi trường thật.

## Tiên quyết
- Docker engine Linux, kind0.33.0, kubectl1.36.x; PowerShell hoặc WSL2.
- Tạo thư mục .tools và chỉ dùng cluster đào tạo riêng.

## Kiểm tra công cụ

Docker phải có phần Server; dùng Linux containers. Nếu kind nằm tại .tools/kind.exe, thay kind bằng đường dẫn đó.

```sh
docker version
kind version
kubectl version --client
```

Kết quả mong đợi: Docker engine hoạt động; kind v0.33.0, kubectl v1.36.x.

## Tạo cluster riêng

Tạo .tools trước nếu chưa tồn tại. Không dùng kubeconfig cá nhân hoặc cluster công ty.

```sh
kind create cluster --name k8s-academy --config labs/kind.yaml --image kindest/node:v1.36.4@sha256:099e049362a1526b2db71494e1947aae99bd16290d7c895f2b7ea312e3cbfaed --kubeconfig .tools/kubeconfig
```

Kết quả mong đợi: Cluster có tên k8s-academy, kubeconfig riêng không commit.

## Quan sát và tạo namespace

Chỉ áp dụng manifest academy-lab; không sửa namespace default.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get nodes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy apply -f labs/lab-01/namespace.yaml
```

Kết quả mong đợi: Node Ready; namespace academy-lab created/unchanged.

## Chẩn đoán
- Docker/context lỗi: kiểm tra daemon và đúng .tools/kubeconfig; không thử trên context khác.
- ErrImageNeverPull: build/nạp image vào cluster đúng tên. Pending: đọc describe pod/PVC và events.
- Lỗi ghi /data: kiểm tra UID1000/fsGroup và mount; không chạy container privileged để né lỗi.

## Dọn tài nguyên
Giữ tài nguyên cho lab tiếp theo. Sau toàn bộ khóa, chỉ dọn namespace academy-lab/cluster k8s-academy theo labs/README.md và sau xác nhận; xóa PVC sẽ mất dữ liệu.
