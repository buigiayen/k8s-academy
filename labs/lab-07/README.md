# Ingress và Gateway API

Định tuyến HTTP qua Traefik thật; phân biệt controller, IngressClass, host/path và Gateway prerequisites.

## Tiên quyết
- Hoàn thành lab06, giữ nguyên notes PVC và dùng dữ liệu giả.
- Clusterk8s-academy/contextkind-k8s-academy/namespaceacademy-lab; file.tools/kubeconfig riêng.
- Các controller/CRD/Metrics API/CNI cần được chuẩn bị rõ theo từng bước; không tự cài vào cluster khác.

## Xác minh môi trường và backend

Hoàn thành lab06. Chỉ sử dụng cluster đào tạo. Notes phải Ready và Service notes cổng80 đến8080; không đổi replicas của notes dùng PVC.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get deployment notes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get service notes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get nodes
```

Kết quả mong đợi: Notes có1 replica Ready, Service80/TCP, node Kubernetes1.36.x.

## Cài controller và class đã khóa

Traefikv3.8.3 khóa digest, ServiceAccount riêng. Role đọc tài nguyên và cập nhật trạng thái Ingress trong academy-lab; ClusterRole chỉ đọc ingressclasses/nodes để discovery. Không đặt IngressClass mặc định. Không dùng lệnh này trên cluster khác.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f labs/lab-07/controller.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-07/controller.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab rollout status deployment/academy-traefik --timeout=180s
```

Kết quả mong đợi: Controller Ready. IngressClass academy-traefik có controller traefik.io/ingress-controller. Service port80→container8000.

## Tạo rule host/path

spec.ingressClassName chọn controller; host notes.academy.test và path Prefix/ chuyển tới Service notes port80. Ingress không tự cài reverse proxy.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f labs/lab-07/ingress.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-07/ingress.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab describe ingress notes-ingress
```

Kết quả mong đợi: Rule class/host/path/backend đúng. Không cần external IP trên kind/port-forward.

## Kiểm tra request qua controller

Giữ tunnel ở cửa sổ này, cửa sổ khác chạy npm run test:labs:advanced -- --ingress-runtime để kiểm tra tự động (tắt tunnel thủ công trước vì cùngport18080). Script tự tạo/dọn riêng childportforward.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab port-forward service/academy-traefik 18080:80 --address 127.0.0.1
```

Kết quả mong đợi: Dùng HTTP127.0.0.1:18080 với Host notes.academy.test nhận200 Notes; Host không khớp nhận404. DNS máy thật chưa tự trỏ tới tunnel.

## Gateway API tùy chọn

File chỉ là mẫu tương đương, không chạy apply khi thiếu CRDv1 và controller Gateway compatible. Traefik Ingress provider hiện tại chưa bật Gateway provider và chưa có quyền Gateway. Không tự cài CRDs hoặc tăng quyền.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy api-resources --api-group=gateway.networking.k8s.io
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get gatewayclasses
```

Kết quả mong đợi: Nếu chưa có API/controller, ghi NOT RUN. Chỉ khi đã chuẩn bị Gateway CRDs/controller phù hợp mới dryrun gateway-optional.yaml và kiểm tra Accepted/Programmed của Gateway, Accepted/ResolvedRefs của HTTPRoute.

## Dọn và giới hạn
### Phiên bản và giới hạn runtime
Image Traefik v3.8.3 được đối chiếu official release/Docker Hub ngày 2026-12-22 và khóa manifest digest `sha256:1b619d8d1a5b81c0669c88bb131d09e8fbf578f5105e6d4bc516121ef7db0a09`. Nguồn: https://github.com/traefik/traefik/releases/tag/v3.8.3 . Không sử dụng ingress-nginx đã kết thúc bảo trì.

`spec.ingressClassName: academy-traefik` khớp IngressClass `controller: traefik.io/ingress-controller`. Controller chỉ xem Ingress/Service/EndpointSlice/Secret trong namespace đào tạo; quyền discovery class/node là read-only cluster-scoped với tên RBAC `academy-traefik`. Không cấp cluster-admin hoặc sửa default class.

Lab chạy HTTP qua port-forward, chưa kiểm chứng HTTPS/TLS. TLS cần certificate hợp lệ, Secret TLS được cung cấp riêng và entrypoint HTTPS/controller cấu hình tương ứng; trường tls trong Ingress không tự cấp certificate hay làm HTTP trở thành HTTPS. Không đưa khóa riêng vào repository, log hay mẫu bài tập.

`npm run test:labs:advanced -- --static` chỉ kiểm tra local YAML/Helm/Kustomize. Mặc định hoặc `--ingress-runtime` còn chạy native API dry-run và HTTP routing trên kind đã kiểm tra identity. Hai mode loại trừ nhau. Gateway, HPA scaling, NetworkPolicy enforcement và StatefulSet/Job execution là lab thủ công, chưa có tự động hóa runtime tương ứng. Không diễn giải dry-run thành các tính năng đó đã hoạt động.

Không tự dọn/xóa. Giữ tài nguyên riêng academy-*/notes-scale/notes-schedule/notes-stateful/policy-demo để review. Chỉ xóa sau xác nhận đúng context và dữ liệu PVC không cần giữ; không xóa notes hoặc namespace trong lab mở rộng.

## Nguồn
https://kubernetes.io/docs/concepts/
https://doc.traefik.io/traefik/v3.8/reference/install-configuration/providers/kubernetes/kubernetes-ingress/
https://helm.sh/docs/
