# K8s Academy

Nền tảng tự học Kubernetes bằng tiếng Việt, từ nền tảng đến những chủ đề vận hành đầu tiên. Học qua ứng dụng ghi chú: đọc bài → quan sát mô phỏng → chạy lab → tự kiểm tra → lưu tiến độ.

## Chạy web
Yêu cầu Node.js tương thích với Next.js 16 và npm. Máy triển khai đã dùng Node 26.14.0, npm 11.21.3 trên Windows; phiên bản thư viện được khóa trong package-lock.json.

```powershell
npm ci
npm run dev
```

Mở http://127.0.0.1:3000. Tạo bản production bằng `npm run build`, sau đó `npm start`.

## Nội dung
- 20 bài trong lộ trình cơ bản và nâng cao, với mục tiêu, MDX chi tiết, ví dụ, lỗi thường gặp và câu hỏi giải thích đáp án.
- 6 mô phỏng tương tác: reconciliation, Service/readiness, rolling update, scheduling, Ingress và HPA. Không tự phát; có từng bước, tốc độ và reduced motion.
- 34 mục tra cứu có ví dụ, ràng buộc, nguồn và phiên bản.
- 12 lab hướng dẫn trên kind riêng, cùng mã ứng dụng mẫu trong examples/notes-app/.

Tiến độ lưu trong trình duyệt, không đồng bộ giữa thiết bị và không phải chứng nhận kết quả. Khi storage bị chặn, ứng dụng thông báo và giữ tiến độ tạm trong bộ nhớ.
Mô phỏng là mô hình học tập; trạng thái hiển thị không phải trạng thái cluster thật.

## Kiểm tra
```powershell
npm run lint
npm run typecheck
npm test
npm run test:content
npx playwright install chromium
npm run test:e2e
npm run build
```

Lab cần Docker engine, kind, kubectl và cluster đào tạo đúng baseline. Đọc labs/README.md trước khi chạy `npm run test:labs`. Không dùng cluster production; không đưa kubeconfig/Secret thật vào repository. Gate lab thất bại hoặc thiếu môi trường sẽ trả exit code khác 0.

Kết quả mở rộng và mức kiểm chứng từng phần tại [báo cáo nâng cao](.ai/reports/k8s-academy-advanced-validation.md); [báo cáo MVP](.ai/reports/k8s-academy-mvp-validation.md) giữ bằng chứng bản nền tảng. Ingress mới đã được thử HTTP thật; Gateway/HPA/NetworkPolicy cần các thành phần bổ sung ghi trong lab.

## Biên soạn
- Schema/types: packages/contracts/src/index.ts; danh sách ID: registry.ts.
- Metadata bài: content/lessons.json và content/advanced-lessons.json; nội dung: content/lessons/{slug}.mdx.
- Tra cứu: content/references.json và content/advanced-references.json; lab: labs/catalog.json, labs/advanced-catalog.json và manifest theo lab.
- Chỉ biên dịch MDX do người biên soạn tin cậy review trong Git; không nhận nội dung upload.
- Sau khi sửa, chạy test:content, test và build. Thay nguồn/phiên bản phải đối chiếu lại ví dụ và lab.
- `verifiedAt` trong nội dung là ngày review tài liệu; bằng chứng chạy thực tế nằm trong báo cáo test.

## Phạm vi
MVP tự học, chưa có tài khoản, quản lý lớp hoặc chấm điểm tập trung. Đã bổ sung Ingress, Gateway API, Helm/Kustomize, HPA, scheduling, NetworkPolicy, observability và StatefulSet/Job. Xem [hướng dẫn nâng cao](docs/advanced-learning.md) để biết prerequisites và mức kiểm chứng của từng lab.
