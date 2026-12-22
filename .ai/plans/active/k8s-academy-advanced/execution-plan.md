# Thực hiện nâng cao

RunId k8s-academy-advanced; local; baseline d5d839f + MVP uncommitted được bảo vệ. User yêu cầu mở rộng, không tạo lại ứng dụng.
Spec: ../../../specs/k8s-academy-advanced/requirements.md. DAG task-plan.json.
A01 primary hợp đồng→A02nội dung/A03lab/A04animation độc lập→A05 tích hợp/review/tests.
Giữ mọi ID cũ và toàn bộ thay đổi người dùng. Counts lấy từ registry, không hardcode MVP.
Gate: npm run lint/typecheck/test/test:content/test:e2e; npm run test:labs:advanced cho static/runtime với mode rõ. Không tuyên bố Gateway/CNI/metrics được kiểm chứng nếu thiếu dependency. Log ở .ai/reports/k8s-academy-advanced-validation.md.

## Checkpoint nghiệm thu2026-12-22
Đã hiện thực A01–A05:20bài60quiz34ref12lab6sims. Primary xác minh lint/typecheck/content,55unit,72pagesproduction+16E2E đạt. Static21docs+Helm4.3.3/Kustomize render và actualIngress matchedHost200/unmatched404 đạt. Review models/content đã sửa và đóng toàn bộ finding. Không coi nativeAPI dry-run là HPA/CNI/Gateway runtime. Các giới hạn ở báo cáo, không còn workerghi mã.
Những file MVP đã tồn tại trước run đều được bảo vệ; JSON nâng cao tách riêng. Root tích hợp câu chữ của5filecontent sau khi worker bàn giao để khớp resource/capability thực tế, cập nhật MDXpre accessibility và staticJSONimports để tránh trace toànproject.
