# Đặc tả đề xuất — K8s Academy

Ngày: 2026-12-22. RunId: k8s-academy-mvp. Người dùng đã yêu cầu bắt đầu sau kế hoạch. MVP đã triển khai theo các giả định bên dưới; bằng chứng và giới hạn tại .ai/reports/k8s-academy-mvp-validation.md.

## Nhu cầu đã biết
- Hệ thống đào tạo Kubernetes cơ bản và nâng cao cho người mới.
- Bài dạy chi tiết, minh họa bằng hình ảnh chuyển động.
- Tra cứu thuộc tính YAML, cấu hình hệ thống và nội dung liên quan.
- Thiết lập dự án theo skill hiện có, sau đó chạy kiểm thử.

## Giả định để lập kế hoạch
- Nội dung và giao diện tiếng Việt, giữ nguyên thuật ngữ kỹ thuật và identifiers.
- “Theo dự án” được hiểu là một ứng dụng mẫu xuyên suốt: web/API ghi chú, sau đó bổ sung lưu trữ bền vững.
- “System” trước mắt gồm Linux process, networking, journal/systemd và tài nguyên liên quan đến lab; không cam kết tra cứu mọi tham số hệ điều hành.
- MVP tự học, nội dung quản lý trong Git, tiến độ trên trình duyệt. Tài khoản, LMS lớp học, thanh toán và cấp chứng nhận thuộc mốc sau nếu có nhu cầu.
- Lab chạy trên kind riêng ở máy học viên; web không nhận kubeconfig hay thực thi shell. Hệ điều hành lab, tài nguyên máy tối thiểu và phiên bản cần đo/xác minh ở T01/T02.

## Tác nhân và luồng
Học viên: lộ trình → bài học → mô phỏng → lab → tự đánh giá → ghi tiến độ → học tiếp.
Biên soạn viên: sửa MDX/JSON/manifest trong Git → kiểm tra → review nội dung → phát hành cùng bản web.
Người vận hành: chạy web và kiểm tra sức khỏe; không vận hành cluster của học viên trong MVP.

## MVP: 12 bài, 6 lab, 4 mô phỏng, 20 mục tra cứu
| Bài | Nội dung | Kết quả trên dự án |
| --- | --- | --- |
| 01 | Tổng quan Kubernetes, mục tiêu và ứng dụng mẫu | Hiểu đích đến, biết phân biệt container/cluster |
| 02 | Container, môi trường và kind | Chạy image và kiểm tra cluster đào tạo |
| 03 | YAML và kubectl | Đọc map/list/scalar, thao tác tài nguyên |
| 04 | Kiến trúc cluster và reconciliation | Hiểu API server, scheduler, controller, kubelet |
| 05 | Pod, log và debug ban đầu | Chạy ứng dụng, quan sát trạng thái |
| 06 | Deployment và ReplicaSet | Duy trì replica, quan sát tự phục hồi |
| 07 | Service và DNS | Kết nối các thành phần ứng dụng |
| 08 | ConfigMap và Secret | Tách cấu hình; chỉ dùng dữ liệu giả |
| 09 | Requests/limits và probes | Phân biệt scheduling, readiness, liveness |
| 10 | Volume và PVC | Dữ liệu demo tồn tại sau thay Pod |
| 11 | Rolling update, rollback, troubleshooting | Cập nhật và xử lý phiên bản lỗi |
| 12 | Namespace, RBAC và giới thiệu NetworkPolicy | Hiểu quyền tối thiểu và giới hạn mạng |

Sáu lab: (1) chuẩn bị môi trường; (2) Pod/Deployment; (3) Service/DNS; (4) cấu hình; (5) probes/rollout/debug; (6) PVC và kiểm tra quyền cơ bản.
Bốn mô phỏng: reconciliation; Service/readiness; rolling update; requests/scheduling. Chủ đề probe được minh họa trong mô phỏng Service và lab, chưa tạo mô phỏng thứ năm.
Hai mươi mục tra cứu: 12 mục trường Kubernetes YAML, 4 lệnh kubectl, 4 mục Linux/system. Phần giải thích cú pháp YAML nằm trong bài 03 và liên kết từ tra cứu.
Mỗi mục có ID ổn định. Danh sách chính xác được chốt trong hợp đồng nội dung T01 trước khi biên soạn.

## Mẫu bắt buộc cho mỗi bài
Vấn đề thực tế; mục tiêu; tiên quyết; giải thích khái niệm; sơ đồ/mô phỏng khi cần; YAML có chú giải; lệnh thực hành; kết quả mong đợi; lỗi thường gặp và cách chẩn đoán; ít nhất 3 câu tự kiểm tra có giải thích đáp án; liên kết tài liệu; ngày/phiên bản đã kiểm chứng.
Bài không gắn lab riêng phải liên kết tới lab liên quan. Mỗi lab có hướng dẫn kiểm tra tiên quyết, thực hiện, xác minh và dọn tài nguyên thuộc riêng lab.

## Tra cứu
Tìm theo resource, field path, tên lệnh, từ khóa tiếng Việt; lọc nhóm và phiên bản. Chi tiết có kiểu dữ liệu, mô tả, parent, ràng buộc, điều kiện required, default nếu được xác minh, ví dụ đúng/sai khi thích hợp, lỗi phổ biến và nguồn.
Phân biệt rõ không có default với chưa xác minh. Mục lệnh/system dùng nền tảng, phiên bản công cụ, tùy chọn và đơn vị thay cho apiVersion/kind.
MVP hỗ trợ một baseline Kubernetes đã khóa, không hứa bao phủ toàn API hoặc nhiều phiên bản.
Không tìm thấy phải có thông báo và gợi ý thay từ khóa.

## Tiêu chí nghiệm thu Given / When / Then
| ID | Given / When / Then | Bằng chứng yêu cầu |
| --- | --- | --- |
| AC01 | Có bộ nội dung / mở danh mục và bài / đủ 12 bài, 6 lab, cấu trúc bắt buộc, trước/sau đúng | Schema + E2E + review nội dung |
| AC02 | Mô phỏng tạm dừng / bấm Bước tiếp / đúng một chuyển trạng thái, sơ đồ và diễn giải đồng bộ | Unit state machine + component |
| AC03 | Bật reduced motion / mở bài / không tự chuyển động, vẫn học được qua bước và văn bản | E2E + bàn phím |
| AC04 | Có 20 mục / tìm tên hoặc field path / kết quả đúng resource, nguồn và phiên bản | Fixture truy vấn + E2E |
| AC05 | Truy vấn không khớp / tìm / hiện thông báo rỗng và gợi ý | E2E |
| AC06 | Storage khả dụng / hoàn thành bài và tải lại / tiến độ giữ đúng | E2E |
| AC07 | Storage lỗi hoặc dữ liệu hỏng / mở bài và đánh dấu / ứng dụng vẫn dùng được, báo tiến độ tạm | Unit + E2E |
| AC08 | Có cluster kind đúng baseline / chạy 6 lab / các kiểm tra trạng thái, kết nối, PVC và quyền đạt dự kiến | Lab integration có log, phiên bản và exit code |
| AC09 | Thiếu metadata hoặc liên kết hỏng / chạy validator / thất bại, chỉ rõ file | Kiểm tra fixture âm |
| AC10 | Màn hình hẹp hoặc chỉ bàn phím / học và tra cứu / không kẹt focus, code không gây tràn toàn trang | E2E + review thủ công |
| AC11 | Manifest đúng cú pháp nhưng sai schema / kiểm tra / thất bại trước khi triển khai | YAML/schema + server dry-run |
| AC12 | Context không phải cluster đào tạo / chạy script lab / dừng trước khi ghi/xóa | Kiểm thử script với context giả |

## Sau MVP: lộ trình nâng cao hoàn chỉnh
Mở rộng khoảng 12 bài nâng cao cùng lab tương ứng: scheduling/taints/affinity; HPA và metrics; Ingress/Gateway và TLS; storage/StatefulSet; Job/CronJob; NetworkPolicy với CNI thực sự thực thi; RBAC/Pod Security; Helm/Kustomize; quan sát logs/metrics; troubleshooting sự cố tổng hợp; triển khai qua CI; capstone vận hành.
Cần thiết kế yêu cầu riêng cho từng nhóm; không coi 4 bài làm quen nâng cao trong MVP là toàn bộ khóa nâng cao.
Tài khoản, đồng bộ, giảng viên, lớp học và đánh giá tập trung là nhánh mở rộng sản phẩm, chưa phải điều kiện nghiệm thu MVP.

## Baseline và điểm còn mở
Đã triển khai MVP tự học theo kế hoạch: system giới hạn ở kiến thức phục vụ lab, tiến độ trình duyệt và nội dung Git. Versions/image digest đã khóa; bằng chứng cục bộ ở báo cáo. Tài nguyên máy tối thiểu, hỗ trợ nhiều OS/browser và phạm vi khóa nâng cao đầy đủ cần xác định thêm trước mốc mở rộng.
