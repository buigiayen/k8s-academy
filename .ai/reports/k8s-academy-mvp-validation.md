# K8s Academy — kết quả kiểm thử MVP

Ngày: 2026-12-22. RunId: k8s-academy-mvp. Baseline: d5d839f8352547f2c1b939b7e785899eac74f127, main.
Người dùng yêu cầu bắt đầu sau kế hoạch; triển khai local, không ghi GitHub hoặc phát hành.

## Kết quả
MVP có mã chạy thật: 12 bài tiếng Việt (khoảng 782–868 từ/bài trước chỉnh câu cuối), 36 câu hỏi có giải thích, 20 mục tra cứu, 4 mô phỏng tương tác, 6 lab/19 bước và Notes app.
Build production sinh 44 static pages. Các gate web và lab bên dưới đều đạt trên môi trường cục bộ đã ghi.

## Môi trường đo thực tế
- Windows/PowerShell; Node26.14.0, npm11.21.3.
- Next16.5.3, React19.3.1, TypeScript6.0.3; package-lock.json khóa dependency.
- Playwright1.66.1 với Chromium161 (browser build1260).
- Docker Desktop engine29.9.3; kind0.33.0; node image Kubernetes1.36.4 khóa digest trong labs/README.
- kubectl1.36.1 windows/amd64. Cluster riêng k8s-academy; namespace academy-lab.
- Kubeconfig riêng .tools/kubeconfig đã ignored. Không đọc/log nội dung file hoặc dùng kubeconfig toàn cục.

## Lệnh và bằng chứng
Tất cả chạy từ repository root, trừ server web do Playwright khởi chạy với cwd apps/web.

| Gate / lệnh | Exit | Kết quả |
| --- | --- | --- |
| npm.cmd install --save-dev --save-exact typescript @types/node @types/react @types/react-dom eslint eslint-config-next@16.5.3 tsx vitest@5.1.2 @playwright/test@1.66.1 @axe-core/playwright yaml | 0 | Cài tooling và tạo lockfile; versions đã resolve ở package.json |
| npm.cmd run lint | 0 | ESLint toàn mã, scripts/tests/config |
| npm.cmd run typecheck | 0 | Next typegen + TypeScript strict |
| npm.cmd run test | 0 | 28 tests, 5 files |
| npm.cmd run test:content | 0 | 12 lessons / 20 references / 6 labs |
| npm.cmd run test:e2e | 0 | Build production 44 pages rồi 10 browser tests |
| npx.cmd playwright test | 0 | 10 tests trên cùng build; xác minh launcher trực tiếp Node sau sửa teardown Windows |
| npm.cmd run test:labs | 0 | Static9docs+3patches, identity guard, dry-run strict và 6 lab integration |
| npm.cmd run test:labs — chạy lại từ trạng thái cuối lab06 | 0 | Reset baseline và toàn bộ lab đạt lần nữa |
| npm.cmd audit --audit-level=high | 0 | Registry báo 0 vulnerabilities tại thời điểm kiểm tra |
| validate-plan.py .ai/plans/active/k8s-academy-mvp/task-plan.json | 0 | 10 tasks, DAG hợp lệ, warnings rỗng |
| git diff --check | 0 | Không lỗi trong tracked diff; file mới còn untracked đã qua các gate tương ứng |
| Parse .github/workflows/checks.yml bằng yaml | 0 | 10 bước workflow hợp lệ cú pháp; chưa chạy GitHub CI |

Kiểm tra âm server thực tế:
`kubectl --kubeconfig .tools/kubeconfig --context kind-k8s-academy -n academy-lab apply --dry-run=server --validate=strict -f tests/fixtures/invalid-deployment.yaml`
trả BadRequest/exit1 đúng dự kiến vì spec.replicas là chuỗi. Assertion bọc kiểm tra trả exit0. Tài nguyên âm không được persist.

## Đối chiếu nghiệm thu
| AC | Bằng chứng |
| --- | --- |
| AC01 | Schema/counts, build đủ route bài/lab, review 12 bài và liên kết |
| AC02 | 9 model tests, E2E bước tiếp/reset |
| AC03 | E2E reduced motion, no autoplay; controls và diễn giải văn bản |
| AC04–05 | Unit tìm không dấu/field path và E2E tìm/chi tiết/empty |
| AC06 | E2E hoàn thành bài, tải lại giữ tiến độ |
| AC07 | Unit dữ liệu lỗi + E2E storage bị chặn/JSON hỏng có cảnh báo tiến độ tạm |
| AC08 | Hai lượt integration thành công: replicas, Service DNS/HTTP, ConfigMap, probes, healthy rollout/rollback, Pod replacement/PVC persistence, RBAC allow/deny |
| AC09 | 5 content negative tests: duplicate ID, thiếu reference/metadata, prerequisite sai và link nội bộ hỏng |
| AC10 | E2E viewport390px, skip link/focus/button bằng bàn phím, axe trên4trang chính |
| AC11 | Static semantic checks, server dry-run strict dương và fixture replicas sai kiểu bị API từ chối |
| AC12 | Unit từ chối context khác/remote API trùng tên, guard node/Docker endpoint và ownership trước ghi |

## Review và lỗi đã sửa
- Independent review contracts/UI/lab/server/content bằng code-review/security-audit; không còn blocker đã biết trong phạm vi review.
- Sửa UTF8 bị chia chunk trong request bằng gom Buffer; regression test gửi byte thực.
- Thêm chờ/retry giới hạn cho Service/DNS; lỗi đầu tiên được điều tra rồi chạy lại đạt.
- Dữ liệu storage hỏng giờ hiện cảnh báo và có đường phục hồi bằng lần lưu thành công.
- Sửa link không phân biệt được bằng màu và contrast số bài sidebar.
- Route ID/slug giới hạn theo registry; E2E production xác nhận unknown lesson HTTP404.
- Chuẩn hóa kubeconfig tách riêng và câu hướng dẫn Pod/rollout khớp đúng lab. Tình huống readiness thất bại thuộc mô phỏng, không mô tả như một fault đã được tiêm thật vào cluster.

## Giới hạn kiểm chứng
- Chỉ chứng nhận các gate trên Windows/Chromium và cluster kind cục bộ đã ghi; chưa chạy Firefox/Safari, WSL/Linux thủ công hoặc GitHub-hosted CI.
- Axe và kiểm tra bàn phím cụ thể không thay thế audit accessibility toàn diện bằng screen reader.
- Không chạy checker tất cả external links. Một số nguồn Kubernetes phiên bản cũ không truy cập được lúc biên soạn nên dùng official docs hiện tại; metadata verifiedAt là review nguồn, không phải log chạy.
- 4 bài làm quen nâng cao trong MVP chưa phải khóa vận hành nâng cao đầy đủ; mốc mở rộng vẫn theo kế hoạch.
- Tiến độ local chưa đồng bộ; Notes file store/1replica ở lab06 là demo, không phải lưu trữ production nhiều người dùng.
- NetworkPolicy chưa được thực thi bởi CNI trong bộ lab này. Không có tài khoản/LMS/thanh toán trong MVP.

## Trạng thái môi trường để bàn giao
Web dev đang phục vụ http://127.0.0.1:3000 (HTTP200 được kiểm tra); bật lại bằng npm run dev nếu session dừng.
Cluster/namespace/PVC và dummy notes được giữ để tiếp tục học; không tự xóa. Dọn theo labs/README.md chỉ khi người dùng quyết định không cần dữ liệu.
Tất cả thay đổi còn ở workspace để review; không push/merge/deploy cloud hoặc upload.
