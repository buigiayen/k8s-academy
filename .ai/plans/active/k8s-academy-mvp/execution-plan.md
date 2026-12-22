# Kế hoạch thực hiện K8s Academy

RunId: k8s-academy-mvp. Ngày: 2026-12-22. Chế độ: local draft.
Baseline: d5d839f8352547f2c1b939b7e785899eac74f127, nhánh main, workspace sạch lúc bắt đầu.
Kết quả hiện tại: MVP đã triển khai và kiểm thử cục bộ; kế hoạch gốc cùng thay đổi phạm vi/gate được giữ làm lịch sử ý định.
Không có GitHub Project được duyệt; đây là tài liệu ý định, không phải bản sao trạng thái Project.

## Phạm vi và tài liệu
Xem requirements.md và technical-design.md trong ../../../specs/k8s-academy/.
DAG: task-plan.json cùng thư mục. Tổng 12 bài, 6 lab, 4 mô phỏng, 20 mục tra cứu cho MVP.
Mục tiêu đầy đủ: mở rộng nâng cao sau khi kiểm chứng mô hình học ở MVP.
Các giả định về công nghệ, tài khoản và môi trường lab được ghi rõ trong đặc tả; chưa coi là yêu cầu đã duyệt.

## Mốc triển khai
| Mốc | Công việc và skill | Đầu ra / điều kiện qua mốc |
| --- | --- | --- |
| M0 — yêu cầu, hợp đồng | analyze-requirements, design-architecture, design-ui-ux; T01 | Chốt AC, wireflow, schema, danh sách nội dung, phiên bản và môi trường; lưu ADR |
| M1 — lát cắt chạy thật | implement-ui, generate-unit-tests; T02 | Một bài Pod/Deployment có mô phỏng, tra cứu và lab xuyên suốt; build và test hành vi đạt |
| M2 — mở rộng MVP | implement-ui; T03–T07, tối đa 4 worker cùng lúc | Đủ nội dung, mô phỏng, tra cứu, UI học và lab; không chồng ownership |
| M3 — tích hợp/review | code-review, security-audit; T08 | Hành trình hoàn chỉnh, review nội dung/kỹ thuật, sửa lỗi; cập nhật README và lệnh chạy |
| M4 — kiểm thử/nghiệm thu | generate-unit-tests; T09–T10 | Log build/lint/typecheck/unit/content/E2E/a11y/lab thật; mọi AC có bằng chứng |
| M5 — nâng cao đầy đủ | Lập DAG riêng sau M4 | Scheduling, autoscaling, security/network/storage/observability/Helm và capstone |

Không đưa thời hạn cố định trước khi kiểm chứng tốc độ biên soạn một bài ở M1. Sau M1 mới ước lượng phần còn lại theo độ phức tạp bài, số lab và review kỹ thuật.

## Phân công và dependencies
T01 khóa hợp đồng → T02 scaffold/lát cắt → T03 nội dung, T04 mô phỏng, T05 tra cứu, T06 UI học, T07 lab → T08 tích hợp/review → T09 bổ sung kiểm thử → T10 chạy gate/ghi bằng chứng.
Năm việc giữa là độc lập về đường dẫn, nhưng chỉ chạy tối đa bốn đồng thời.
T02 được giao quyền độc quyền tạo root manifests/lockfile; sau đó primary giữ các file này và tích hợp hợp đồng tại T08. Mỗi task chỉ ghi ownedPaths; worker không spawn worker.
T03 và T06 nghiệm thu bằng registry/schema/fixture đã khóa; kiểm tra nội dung đầy đủ và đối chiếu lab thật chỉ thực hiện ở T08/T10 sau khi tất cả dependency liên quan đạt.
Task packet trước khi dispatch phải có baseline mới nhất, AC, lệnh thực tế, file bảo vệ và bằng chứng dependency đã được primary kiểm tra.
Chỉ nhận việc dependent khi prerequisite đã được kiểm chứng, không dựa đơn thuần vào báo cáo PASS của worker.

## Cách áp dụng skill
Lượt lập kế hoạch đã dùng analyze-requirements, orchestrate-feature, design-architecture và design-ui-ux.
Khi triển khai dùng implement-ui và generate-unit-tests; code-review/security-audit ở cổng tích hợp.
implement-api, design-database/database-migration chỉ kích hoạt khi phạm vi yêu cầu backend/tài khoản được bổ sung; deploy-docker cho đóng gói sau khi build chạy, không bao hàm quyền deploy.
Không sử dụng toàn bộ skill một cách hình thức nếu tính năng chưa cần.

## Kiểm thử và Definition of Done
- Trước code: validate DAG bằng script sẵn có và kiểm tra ownership thủ công.
- Trong M1: test một luồng thật, bao gồm nội dung, animation state, tra cứu và lab; sửa contract sớm nếu cần.
- Cuối MVP: các AC01–AC12 trong requirements.md có kết quả, lệnh và exit code; lỗi chặn phải giải quyết hoặc ghi BLOCKED.
- Đủ 12 bài, ít nhất 36 câu hỏi có giải thích, 6 lab, 4 mô phỏng, 20 mục tra cứu đã review.
- Build/lint/typecheck, unit/component/content/E2E và kiểm tra accessibility đạt. Không đặt tỷ lệ coverage tùy tiện.
- Lab integration chạy trên baseline đã khóa. Docker không hoạt động thì chỉ có thể báo các gate web đạt, chưa chứng nhận toàn MVP.
- README có cài đặt, chạy, test, biên soạn, môi trường lab, giới hạn và xử lý lỗi.
- Báo cáo ở .ai/reports/, handoff ghi lệnh cuối cùng và bước tiếp theo. Không tự push/merge/release/deploy.

## Rủi ro và giảm thiểu
Nội dung sai/lệch phiên bản: khóa baseline, nguồn, ngày review và kiểm chứng lab.
Mô phỏng gây hiểu nhầm: mô hình có giới hạn và văn bản giải thích, không gắn nhãn cluster thật.
Môi trường máy khác nhau: chọn baseline OS ở M0, kiểm thử hướng dẫn Windows/WSL2 khi thuộc phạm vi hỗ trợ.
Tiến độ local: thông báo không đồng bộ, fallback khi storage lỗi.
Phạm vi nâng cao lớn: tách milestone và đo công sức từ lát cắt trước khi cam kết lịch.
Dữ liệu bí mật: dùng dummy Secret, không upload kubeconfig hoặc thu thập dữ liệu người học thật.

## Bằng chứng hiện tại
### Checkpoint nghiệm thu cục bộ 2026-12-22
Đã tích hợp T01–T10 với 12 bài/36 quiz/20 tra cứu/4 mô phỏng/6 lab. Gate thực tế: lint/typecheck, 28 unit, validator nội dung, build44pages, 10 E2E production, audit registry và 6lab trên kind1.36.4 đều đạt. Chạy lại lab từ trạng thái cuối cũng đạt. Review độc lập đã giải quyết các lỗi UTF8/storage/câu hướng dẫn không khớp; accessibility và404 đã được E2E kiểm tra.
Bằng chứng chi tiết: ../../../reports/k8s-academy-mvp-validation.md. Không có external mutation; GitHub CI mới được soạn local, chưa chạy. Chưa chứng nhận Firefox/Safari, WSL thủ công, screen-reader audit hoặc khóa nâng cao đầy đủ. Giữ plan trong active để người dùng review kết quả và quyết định mốc tiếp theo; không còn worker ghi mã đang chạy.
### Checkpoint triển khai 2026-12-22
Người dùng yêu cầu bắt đầu. T01 đã tạo schema Zod/types, registry, contract route/data tại api-contract.md và compatibility baseline. T02 scaffold Next/React đã build exit 0; 7 unit tests đạt; content validator chạy --partial đạt 1 bài/1 mục/1 lab. Dependency release cho mở rộng dựa trên build/schema thực tế; điều kiện E2E/lab của lát cắt vẫn là gate tích hợp T08/T10, không tuyên bố T02 đã kiểm chứng lab.
Primary giữ root manifests/lockfile, contracts và content loader. Đợt mở rộng: content writer chỉ content/; animation writer chỉ components/animations và tests/unit/animations.test.ts; UI writer apps/web/src trừ lib/ và components/animations/; lab writer labs/, examples/notes-app/, scripts/labs/, tests/unit/labs.test.ts. Phạm vi UI gộp T05/T06 và phần trình bày của T08 cho một writer; primary giữ tích hợp/review T08. Không có hai writer đồng thời ở root manifests hoặc shared contracts.
Xem ../../../reports/k8s-academy-planning-validation.md.
Chưa có package.json, ứng dụng, test runner web hoặc cluster lab trong repository tại thời điểm khảo sát.
