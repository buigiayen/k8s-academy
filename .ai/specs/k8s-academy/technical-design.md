# Thiết kế đề xuất — K8s Academy

Trạng thái: đã hiện thực cho MVP sau yêu cầu bắt đầu của người dùng; production build, browser tests và lab integration đã chạy cục bộ. Xem báo cáo kiểm thử để biết baseline và giới hạn.

## Lựa chọn kiến trúc
Đề xuất Next.js App Router + TypeScript; bài học MDX trong Git; tra cứu JSON có schema; React/SVG cho minh họa từng bước; localStorage cho tiến độ.
Lý do: nội dung có thể review, nhúng thành phần tương tác và không cần dịch vụ lưu trữ tài khoản ở MVP.
Đối chiếu lựa chọn .NET + SQL Server: phù hợp khi có lớp học, phân quyền giảng viên và đồng bộ tiến độ; tăng vận hành/migration khi sản phẩm mới chỉ tự học. Đây là phương án mốc sau, không phải công nghệ đã tồn tại trong repository.
Framework/package cụ thể được khóa trong package.json, lockfile và tài liệu compatibility tại T01/T02. Node v26.14.0 hiện có trên máy chưa đồng nghĩa baseline được hỗ trợ.

## Cấu trúc dự kiến
- apps/web/src/app/: trang chủ, learn, reference và lab.
- apps/web/src/features/learning/: danh mục, trình đọc bài, quiz, tiến độ.
- apps/web/src/features/reference/: tìm kiếm và hiển thị thuộc tính.
- apps/web/src/components/animations/: bộ điều khiển chung và bốn mô phỏng SVG.
- packages/contracts/: schema nội dung, types và fixture hợp lệ/không hợp lệ.
- content/lessons/, content/reference/: nội dung đã duyệt trong Git.
- labs/: sáu lab, manifest, hướng dẫn và kiểm tra kết quả.
- examples/notes-app/: ứng dụng xuyên suốt và image build.
- scripts/: validator nội dung và lệnh kiểm tra lab.
- tests/: unit/integration/E2E và fixture riêng.
- docs/: cài đặt, tương thích, biên soạn, kết quả kiểm thử.

Root npm workspace và một lockfile: T02 được primary giao quyền scaffold độc quyền, sau khi T02 kết thúc chuyển ownership về primary ở T08. Các worker T03–T07/T09 không tự sửa lockfile hoặc hợp đồng dùng chung. Nếu cần dependency mới, đề nghị primary xử lý tuần tự.

## Hợp đồng dữ liệu
Lesson: schemaVersion, id, slug, title, level, order, prerequisites[], objectives[], labId?, animationIds[], referenceIds[], supportedKubernetesVersions[], verifiedAt, sources[], quiz[].
Reference dạng discriminated union: KubernetesField(apiVersion, kind, fieldPath, type, requiredCondition, defaultStatus, defaultValue?, constraints) hoặc Command/System(platform, toolVersion, commandOrSetting, options, units?). Chung: id, title, keywords[], description, examples, sources[], verifiedAt.
Lab: id, lessonIds[], platform, versions, prerequisites, expectedChecks[], cleanupScope.
Animation: id, modelVersion, state, events, textualExplanation; pure transitions để tái lập trạng thái; không giả mạo trạng thái cluster thật.
Progress: schemaVersion, completedLessonIds[], quizAttempts, updatedAt. Chỉ là tự đánh giá; dữ liệu không hợp lệ hoặc storage bị chặn phải có fallback bộ nhớ.

MVP đọc dữ liệu khi build, không có API ghi từ phía học viên. MDX chỉ từ repository tin cậy, không biên dịch nội dung upload từ người dùng.
Không tải nguồn tài liệu bên ngoài lúc người học tìm kiếm. Tạo search index lúc build từ bộ nội dung đã xác minh.

## UX và minh họa chuyển động
Desktop: mục lục, nội dung bài, vùng minh họa/tra cứu có thể thu gọn. Mobile: một cột, mục lục và tra cứu mở panel.
Mỗi mô phỏng có Phát/Tạm dừng/Bước tiếp/Chạy lại/Tốc độ, không tự phát khi mở trang. Có giải thích giới hạn mô hình.
Bật reduced motion: sơ đồ tĩnh từng bước và nhật ký chữ. Dùng được bằng bàn phím; focus rõ, không dùng màu làm tín hiệu duy nhất.
Đủ trạng thái loading, empty, lỗi, 404, lỗi sao chép và lỗi lưu tiến độ.

## Tính đúng của tra cứu và lab
- Lưu nguồn, apiVersion, Kubernetes baseline, ngày đối chiếu. Trường required/default phải xét đúng ngữ cảnh.
- Parse YAML không thay thế schema hay kiểm tra vận hành.
- Chuỗi kiểm tra: parse → schema theo baseline → kiểm tra ngữ nghĩa bài → server dry-run strict → triển khai và smoke test thật trên kind.
- Dùng context cluster đào tạo và namespace riêng; script kiểm tra allowlist context/namespace trước mọi thao tác thay đổi. Không đọc/log kubeconfig, credential hay dữ liệu học viên thật.
- kind cần provider/daemon hoạt động. Các bài HPA, NetworkPolicy, Gateway hoặc storage mở rộng phải ghi rõ thành phần bổ sung; không giả định cluster mặc định có đủ.
- Cleanup chỉ áp dụng tài nguyên lab đã tạo; không xóa cluster/context khác. Mọi hành động dọn/xóa thực tế phải tuân thủ AGENTS.md.

## Chiến lược kiểm thử
Unit: search/normalization, tiến độ/dữ liệu hỏng, quiz và transitions của mô phỏng.
Component: controls, trạng thái lỗi, copy code, focus.
Content: schema, ID, prerequisite graph, liên kết nội bộ, đủ bài/quiz/lab, nguồn và metadata phiên bản.
E2E: lộ trình → bài → mô phỏng → tra cứu → tự đánh giá → tải lại giữ tiến độ; empty/404/storage blocked; viewport hẹp và reduced motion.
Accessibility: kiểm tra tự động kết hợp duyệt bàn phím; không coi công cụ tự động là bằng chứng đầy đủ.
Lab: server dry-run và triển khai thật trên cluster kiểm thử đúng baseline; lưu phiên bản, kết quả rollout, HTTP/DNS, persistence và quyền.

Các script npm đã hiện thực: lint, typecheck, test, test:content, test:e2e, test:labs, test:labs:static, build.
Lệnh chạy từ root; xem package.json và docs/development.md. test:e2e tự build production rồi khởi chạy web trên port3100 riêng. typecheck sinh route types trước khi chạy tsc.
test:labs là gate riêng cần Docker/kind/kubectl và cluster đào tạo; không chạy trên context hiện hành không xác minh.

## Tài liệu chính thức đối chiếu
- Next.js installation: https://nextjs.org/docs/app/getting-started/installation
- MDX: https://nextjs.org/docs/app/guides/mdx
- kubectl explain/OpenAPI: https://kubernetes.io/docs/reference/kubectl/generated/kubectl_explain/
- Declarative configuration/dry-run: https://kubernetes.io/docs/tasks/manage-kubernetes-objects/declarative-config/

Nguồn hỗ trợ lựa chọn, không chứng minh phiên bản package/lab đã được kiểm thử.
