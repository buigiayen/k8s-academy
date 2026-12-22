# Handoff

## 2026-12-22 — Đã bổ sung nâng cao
- Run k8s-academy-advanced sau yêu cầu Ingress/etc, local main, bảo vệ toàn bộ MVP chưa commit.
- Hiện20bài60quiz34ref12lab6sims;8bài mới ở advanced metadata+MDX. /learn có mụcNâng cao và /learn/ingress hoạt động.
- Evidence .ai/reports/k8s-academy-advanced-validation.md: lint/typecheck/content+55unit+72pagesbuild+16E2E đạt;21docs+actualHelm/Kustomize+nativeAPI dry-run và actualIngressHTTP matched200/unmatched404 đạt.
- Traefik3.8.3 controller/IngressClass academy-traefik được giữ trong local training cluster; Service80→8000, requestquaIngress→notesService80→8080. Port-forward test đã đóng.
- Kubeconfig vẫn chỉ .tools/kubeconfig ignored; Helm4.3.3 .tools/helm.exe đã verifychecksum. Không cài CRDs/Metrics/CNI hoặc ghi GitHub.
- Gateway/HPAload/CNI enforcement, TLS và một số lab runtime khác chưa kiểm chứng; xem báo cáo, không diễn giải render/dry-run thành runtimePASS.
- Review đóng cácfinding model/math/câu hướng dẫn; codepre keyboard và staticmetadata imports đã quaE2E. Nội dung cũ/tiến độID giữ nguyên.
- Không còn workerghi mã; code chưa commit. Bước tiếp: user xem nội dung mới, nếu mở rộng thực thi tự độngHPA/Gateway/CNI cần triển khai runner/prerequisites tương ứng trên cluster đào tạo.

## 2026-12-22 — MVP đã chạy và kiểm thử cục bộ
- User yêu cầu bắt đầu sau kế hoạch; triển khai local run k8s-academy-mvp trên main, baseline d5d839f8352547f2c1b939b7e785899eac74f127.
- Hiện có Next app, MDX12bài/36quiz, 20tra cứu, 4SVG mô phỏng, 6lab/Notes app, validators/tests và workflow CI local.
- Bằng chứng: .ai/reports/k8s-academy-mvp-validation.md; lint/typecheck/build44pages/unit28/E2E10/content/audit đều exit0; lab integration6lab trên kind1.36.4 đạt2lượt. Chưa chạy GitHub CI hoặc toàn bộ external-link checker.
- Web dev đang ở http://127.0.0.1:3000; nếu dừng, npm run dev. test:e2e tự build rồi dùng production port3100 riêng.
- Docker Desktop đã được khởi động; cluster k8s-academy/namespace academy-lab/PVC và dummy notes được giữ. Kubeconfig chỉ ở .tools/kubeconfig ignored, không mở/log/commit. Không dùng kubeconfig global.
- Primary đã review tích hợp và xác minh bằng lệnh thật. BA/content, UI, animation, lab và reviewer đều đã hoàn tất; không worker ghi mã đang chạy.
- Mọi thay đổi vẫn chưa commit để user review. Giữ các tài liệu kế hoạch lượt trước; không push/merge/release/deploy ngoài máy.
- Bước tiếp theo: user xem MVP; mốc nâng cao đầy đủ hoặc tài khoản/lớp học cần đặc tả bổ sung theo kế hoạch. Giới hạn chi tiết nằm trong báo cáo, không suy diễn local PASS thành production certification.

## 2026-12-22 — K8s Academy, bản nháp kế hoạch
- RunId: k8s-academy-mvp; local draft; chưa có đích GitHub được duyệt.
- Baseline: d5d839f8352547f2c1b939b7e785899eac74f127; main; sạch trước lượt này.
- Spec: .ai/specs/k8s-academy/requirements.md và technical-design.md.
- Plan/DAG: .ai/plans/active/k8s-academy-mvp/execution-plan.md và task-plan.json.
- Evidence: .ai/reports/k8s-academy-planning-validation.md; validate-plan và test-framework exit 0. Chưa có ứng dụng để build/test.
- BA, Architect, UIUX đã tư vấn read-only; không có worker ghi mã.
- Thay đổi lượt này: tài liệu spec/plan/report và mục handoff này; chưa triển khai app.
- Bước tiếp theo: thống nhất giả định tự học/tiến độ local, phạm vi system và OS lab; T01 khóa contracts/versions, T02 dựng lát cắt chạy thật.
- Rào cản kiểm thử lab hiện tại: Docker engine chưa kết nối được. Python hệ thống launcher lỗi; Python do uv quản lý chạy được, đường dẫn/lệnh ở report.
- Giữ nguyên phần template bên dưới cho các phiên sau; không coi đề xuất trong kế hoạch là phạm vi đã duyệt.

# Handoff

- Run ID / mode / approved target:
- Current branch / baseline / worktree:
- Plan and spec links:
- Issue links (GitHub authoritative):
- Last verified evidence and time:
- In-flight agent tasks / outputs:
- Dirty paths and risks:
- Next exact safe action:
- Unresolved questions:
