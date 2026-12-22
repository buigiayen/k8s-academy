# Lab Kubernetes — Academy Notes

Chạy tuần tự sáu lab từ repository root. Mỗi lab có README và catalog hiển thị trên web. Không dùng dữ liệu thật hoặc cluster của công ty.

## Baseline
kind v0.33.0; Kubernetes1.36.4; kubectl1.36.x. Docker engine Linux. PowerShell hoặc WSL2 trên Windows; chưa benchmark tài nguyên máy tối thiểu.
Node image khóa digest trong lab01 được đối chiếu https://github.com/kubernetes-sigs/kind/releases/tag/v0.33.0 .
Cluster k8s-academy; context kind-k8s-academy; namespace academy-lab; kubeconfig riêng .tools/kubeconfig (không commit/upload/in ra).
Nếu kind ở .tools/kind.exe, thay kind bằng đường dẫn đó.

## Kiểm thử
npm run test:labs -- --static chỉ kiểm tra manifest/ngữ nghĩa đã định nghĩa, không thay thế Kubernetes schema.
npm run test:labs dùng kubeconfig .tools/kubeconfig hoặc biến ACADEMY_KUBECONFIG, xác minh context/Docker/node baseline rồi server dry-run strict và smoke test thật. Dựng cluster/build/load image trước. Không tự tạo/xóa cluster hoặc đọc kubeconfig toàn cục.
Lab02–05 dùng emptyDir mỗi Pod, chưa chia sẻ dữ liệu. Lab06 dùng một replica/Recreate/PVC để minh họa file đơn giản; không phải cơ sở dữ liệu nhiều người dùng.
NetworkPolicy không được chứng nhận thực thi trên kind mặc định; cần CNI riêng cho bài mở rộng.

## Dọn môi trường
Không có auto cleanup. Giữ tài nguyên để học tiếp. Chỉ dùng lệnh sau sau khi xác nhận đúng môi trường và không cần dữ liệu. Xóa namespace/PVC hoặc cluster làm mất dữ liệu huấn luyện.
```sh
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy get nodes
kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy delete namespace academy-lab
kind delete cluster --name k8s-academy
```
Không dùng wildcard hoặc context khác.
