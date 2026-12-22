# Phát triển và kiểm thử

Từ root repository: `npm ci`, sau đó `npm run dev`. Web ở http://127.0.0.1:3000.

## Lệnh đã thiết lập
- `npm run lint`: ESLint cho mã, scripts và tests; bỏ qua generated output.
- `npm run typecheck`: sinh route types bằng Next typegen rồi chạy TypeScript strict. Chạy được khi checkout chưa có `.next/`.
- `npm test`: Vitest, gồm fixtures sai, mô hình mô phỏng, tìm kiếm, tiến độ, guard lab và HTTP thật của Notes app.
- `npm run test:content`: kiểm tra schema, ID, prerequisite, liên kết và số lượng nội dung.
- `npm run test:labs:static`: YAML và điều kiện ngữ nghĩa riêng của lab; không thay schema Kubernetes.
- `npm run test:e2e`: tự build production rồi chạy Chromium trên port3100. Port này cần trống; không dùng lại dev server.
- `npm run test:labs`: kiểm tra cluster đào tạo riêng rồi chạy server dry-run và lab smoke; yêu cầu chuẩn bị theo labs/README.md.

Playwright cần cài browser một lần: `npx playwright install chromium`. CI Linux dùng `--with-deps`.
Workflow `.github/workflows/checks.yml` đã được soạn tại máy; chưa được chạy trên GitHub trong lượt triển khai này.

## Biên soạn và review
Mọi MDX phải nằm trong content/lessons và được review như mã. Không nhận MDX upload. Thêm trường schema/ID phải cập nhật contracts trước, sau đó nội dung và fixtures. Ví dụ cấu hình phân biệt rõ cú pháp YAML, schema API và hành vi runtime.
Ngày verifiedAt là ngày đối chiếu nguồn, không tự chứng minh chạy thành công. Log kiểm thử và baseline thực tế ở báo cáo.
Tất cả lệnh thực hành sử dụng kubeconfig riêng `.tools/kubeconfig`; không in, commit hoặc mở file credential này.

## Giới hạn và baseline
MVP tự học, localStorage không đồng bộ hoặc xác thực danh tính. Khi dữ liệu hỏng hoặc storage bị chặn, hiển thị cảnh báo tiến độ tạm; lần lưu thành công sẽ phục hồi bản lưu hợp lệ.
Lab06 dùng một replica và Recreate vì lưu file trên PVC; không coi đây là kiến trúc dữ liệu production có nhiều replica.
NetworkPolicy mới giới thiệu nguyên lý; kind mặc định trong bộ lab chưa được cài CNI thực thi chính sách.
Không phải mọi trang hoặc trình duyệt đều được kiểm tra thủ công; axe chỉ là phần tự động của kiểm tra accessibility.

## Quyền sở hữu khi làm việc song song
Root manifests/lockfile, shared contracts và tích hợp thuộc primary. Worker UI, content, animations và labs có đường dẫn riêng, không tự cài package. Mọi sửa đổi contract phải được tích hợp trước khi chạy gate tiếp theo.
