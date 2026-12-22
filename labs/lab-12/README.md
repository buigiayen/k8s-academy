# Quan sát và chẩn đoán

Lab chỉ quan sát tài nguyên đào tạo, không cài agent/collector hay cấp quyền cluster mới.
Mọi lệnh phải có kubeconfig .tools/kubeconfig, context kind-k8s-academy và namespace academy-lab. Không dump Secret, token hoặc cấu hình môi trường thật.

```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get deployments,pods,services,ingresses
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab logs deployment/notes --tail=30
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab get events --sort-by=.lastTimestamp
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab describe deployment notes
```

Notes không log nội dung ghi chú; không dùng log dummy để kết luận production PII an toàn.
Phân biệt desired/available/ready; đối chiếu events trước khi thay manifest. Không coi thiếu log là không có lỗi.

## Metrics tùy chọn
`kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab top pods` chỉ chạy khi Metrics API hoạt động. Nếu báo Metrics API not available thì ghi NOT RUN, không báo CPU0 hay HPA đạt. Không tự cài metrics-server hoặc bật insecure TLS.

## Nghiệm thu
Lập bản ghi 1 triệu chứng giả, 2 nguồn bằng chứng (status/events/logs), một giả thuyết và cách xác minh. Chỉ đọc tài nguyên; không cần dọn/xóa.
