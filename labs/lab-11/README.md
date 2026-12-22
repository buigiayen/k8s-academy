# NetworkPolicy có điều kiện

Khoanh chính sách vào Pod demo, hiểu vì sao manifest tồn tại chưa chứng minh cách ly.

## Tiên quyết
- Hoàn thành lab06, giữ nguyên notes PVC và dùng dữ liệu giả.
- Clusterk8s-academy/contextkind-k8s-academy/namespaceacademy-lab; file.tools/kubeconfig riêng.
- Các controller/CRD/Metrics API/CNI cần được chuẩn bị rõ theo từng bước; không tự cài vào cluster khác.

## Kiểm tra điều kiện CNI

kind mặc định không bảo đảm thực thi NetworkPolicy. Chỉ tiếp tục kiểm chứng allow/deny trên cluster đào tạo được chuẩn bị CNI enforcement. Không tự đổi CNI trên cluster đang học.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n kube-system get daemonsets
```

Kết quả mong đợi: Ghi rõ CNI và khả năng thực thi đã được xác minh. Thiếu backend: ghi NOT RUN enforcement.

## Tạo demo riêng và policy

Policy chỉ chọn apppolicy-demo/roleserver và chỉ cho roleclient đếnTCP8080. Không chọn appnotes, không defaultdeny cảnamespace.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f labs/lab-11/policy-demo.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply -f labs/lab-11/policy-demo.yaml
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab wait --for=condition=Ready pod/policy-demo-server pod/policy-demo-client --timeout=120s
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get networkpolicy policy-demo-allow-client
```

Kết quả mong đợi: HaiPodReady và policy được lưu; chưa kết luận enforcement.

## Thử allow từ client

Địa chỉ DNS Pod không tự có; đọc IP demoServer rồi thay POD_IP vào lệnh Node. Chỉ dùng IP của Poddemo.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get pod policy-demo-server -o wide
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec policy-demo-client -- node -e "fetch('http://POD_IP:8080/healthz',{signal:AbortSignal.timeout(3000)}).then(r=>console.log(r.status)).catch(e=>{console.error(e.message);process.exit(1)})"
```

Kết quả mong đợi: HTTP200 khi từ client được phép. POD_IP phải được thay bằng IPthực.

## Thử deny từ nguồn khác

Dùng notes-scale từ lab09 làm nguồnkhôngkhớp roleclient. Phải có cả ca allow lẫn deny; timeout có thể do lỗi kết nối khác nên cần đối chiếu CNI/events.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab exec deployment/notes-scale -- node -e "fetch('http://POD_IP:8080/healthz',{signal:AbortSignal.timeout(3000)}).then(r=>{console.log('UNEXPECTED',r.status);process.exit(2)}).catch(e=>console.log('No connection:',e.message))"
```

Kết quả mong đợi: Trên CNIenforcing, nguồn không được phép không kết nối; trên kindmặcđịnh có thể vẫn200, ghi unsupported chứ khôngPASS.

## Dọn và giới hạn
Không tự dọn/xóa. Giữ tài nguyên riêng academy-*/notes-scale/notes-schedule/notes-stateful/policy-demo để review. Chỉ xóa sau xác nhận đúng context và dữ liệu PVC không cần giữ; không xóa notes hoặc namespace trong lab mở rộng.

## Nguồn
https://kubernetes.io/docs/concepts/
https://doc.traefik.io/traefik/v3.8/reference/install-configuration/providers/kubernetes/kubernetes-ingress/
https://helm.sh/docs/
