# Helm và Kustomize

Render chart/overlay cục bộ trước khi áp dụng; sử dụng workload riêng không chạm notes PVC.

## Tiên quyết
- Hoàn thành lab06, giữ nguyên notes PVC và dùng dữ liệu giả.
- Clusterk8s-academy/contextkind-k8s-academy/namespaceacademy-lab; file.tools/kubeconfig riêng.
- Các controller/CRD/Metrics API/CNI cần được chuẩn bị rõ theo từng bước; không tự cài vào cluster khác.

## Render chart local

Baseline đã kiểm chứng Helm4.3.3. Nếu binary ở .tools/helm.exe, thay helm bằng đường dẫn đó. Chart không có remote dependency và chỉ dùng image local notes-app:0.1.0.

```sh
helm version --short
helm lint labs/lab-08/chart --strict
helm template academy-notes labs/lab-08/chart --namespace academy-lab
```

Kết quả mong đợi: Một Deployment academy-notes selectorapp:academy-helm; namespace academy-lab, replica1, thông điệp Hello from Helm.

## Tùy biến values

Thay message chỉ ảnh hưởng APP_MESSAGE, không tự cấu hình Secret. Image/replicaCount được ràng buộc values.schema.json.

```sh
helm template academy-notes labs/lab-08/chart --namespace academy-lab --set replicaCount=2 --set-string message=Demo-Helm
```

Kết quả mong đợi: Hai replica trong manifest, chưa tạo Pod vì template không deploy.

## Áp dụng chart có kiểm soát

Chỉ chạy sau review output và bảo đảm academy-notes chưa thuộc release khác. Cần cluster đào tạo, không dùng kubecontext mặc định.

```sh
helm upgrade --install academy-notes labs/lab-08/chart --kubeconfig .tools/kubeconfig --kube-context kind-k8s-academy --namespace academy-lab --wait --timeout 120s
```

Kết quả mong đợi: Releaseacademy-notes và Deploymentriêng. Đây là bước thủ công, static tests không chứng nhận Helm release runtime.

## Render overlay dev

Kustomize là patch/compose, không phải template engine. Base appacademy-kustomize; overlay suffix-dev, replica2 và message khác.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy kustomize labs/lab-08/overlays/dev
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -k labs/lab-08/overlays/dev
```

Kết quả mong đợi: Deploymentacademy-kustomize-dev có2replica và message Hello from dev overlay; chưa thay notes.

## Dọn và giới hạn
Không tự dọn/xóa. Giữ tài nguyên riêng academy-*/notes-scale/notes-schedule/notes-stateful/policy-demo để review. Chỉ xóa sau xác nhận đúng context và dữ liệu PVC không cần giữ; không xóa notes hoặc namespace trong lab mở rộng.

## Nguồn
https://kubernetes.io/docs/concepts/
https://doc.traefik.io/traefik/v3.8/reference/install-configuration/providers/kubernetes/kubernetes-ingress/
https://helm.sh/docs/
