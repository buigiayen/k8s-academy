# Kiểm thử mở rộng nâng cao — K8s Academy

Ngày2026-12-22. RunId k8s-academy-advanced. Baseline git d5d839f8352547f2c1b939b7e785899eac74f127 + MVP chưa commit được giữ nguyên; không reset hoặc tạo lại ứng dụng.
User yêu cầu bổ sung Ingress và các nội dung nâng cao. Triển khai local, không GitHub mutation hoặc cloud release.

## Đầu ra
- Thêm8bài: Ingress, Gateway API, Helm/Kustomize, HPA, scheduling nâng cao, NetworkPolicy, observability, StatefulSet/Job.
- Thêm24quiz/14ref,6lab24bước,2mô phỏngSVG Ingress/HPA.
- Tổng20bài/60quiz/34ref/12lab/6mô phỏng. ID và tiến độ cũ giữ nguyên.
- Phần dữ liệu nâng cao nằm ở advanced JSON riêng và được gộp qua static imports. Validator lấy counts từ registry.
- Giao diện lộ trình có khu vực nâng cao và filter; đoạn mã cuộn hỗ trợ focus bàn phím.

## Môi trường
Giữ Node26.14.0/npm11.21.3, Next16.5.3, React19.3.1, TypeScript6.0.3, Chromium161/Playwright1.66.1 trên Windows.
Lab trên Docker29.9.3/kind0.33.0/Kubernetes1.36.4, kubectl1.36.1. Helm4.3.3 binary tải từ officialrelease và đối chiếu SHA256 trước dùng, chỉ ở .tools/ ignored.
Traefik3.8.3 khóa image digest trong labs/lab-07/controller.yaml; Docker pull xác nhận digest.
Không thêm npm dependencies, không tự cài Gateway CRDs, Metrics API hoặc CNI mới.

## Bằng chứng chạy thực tế
| Lệnh/gate | Exit | Kết quả |
|---|---|---|
| npm.cmd run test:content |0|20lessons/34refs/12labs |
| npm.cmd test |0|55tests,8files; giữ regression28tests cũ và thêm model/lab/content tests |
| npm.cmd run lint |0|Toàn bộ mã/scripts/tests |
| npm.cmd run typecheck |0|Next typegen + strict TypeScript |
| npm.cmd run test:e2e |0|Buildproduction72pages,16browsertests đạt |
| npm.cmd run test:labs:advanced:static |0|21manifestdocs; Helm4.3.3 lint/template; Kustomize render thật |
| npm.cmd run test:labs:advanced -- --ingress-runtime |0|Native API dry-run, controller/Ingress thật, matchedHost200Notes/unmatchedHost404 |
| validate-plan.py .ai/plans/active/k8s-academy-advanced/task-plan.json |0|5tasks,3waves,warnings rỗng |
| git diff --check |0|Không lỗi tracked diff; file mới còn untracked được kiểm tra bởi gate tương ứng |

Production browser suite gồm10regression và6tests nâng cao: giữ tiến độ cũ sau mở rộng20bài, filter và mởIngress, hai mô phỏng step/reset/reducedmotion, tra cứu ingressClassName, tám bài mới render đủ quiz, mobile390px và axe. A11y tự động không thay thế audit screen-reader toàn diện.

## Runtime Ingress đã xác minh
Trước ghi, runner xác minh context/kubeconfig riêng, node/providerID, local API endpoint trùng Docker port và ownership của namespace/tài nguyên. Cluster-scoped resources academy-traefik không làm class mặc định.
Triển khai Traefik với ServiceAccount/Role/ClusterRole tối thiểu, IngressClass academy-traefik; Ingress notes-ingress trỏ notes:80→container8080. Controller Service80→8000.
Qua port-forward local18080, Host notes.academy.test trả200 có Notes UI; Host unmatched.academy.test trả404 và không tới Notes. Child port-forward được đóng trong finally, tài nguyên học được giữ lại. Không thay đổi Deployment notes/PVC của lab06.
Các native YAML và render outputs được server dry-run strict; Gateway optional không dry-run nếu thiếu CRD.

## Review và sửa lỗi
Reviewer độc lập đã đọc code/metadata/lab và8bài/14refs. Các finding đã sửa và re-review resolved:
- Route tới backend không được diễn giải mặc định thànhHTTP200 của ứng dụng.
- HPA xử lý min/max trước metricbased calculation; thiếu metrics/requests không ngăn điều chỉnh từ trạng thái ngoài bounds. Có regressiontests hai phía.
- Gateway parentRefs dùng notes-gateway, phân biệt GatewayClass academy-gateway.
- Câu dẫn scheduling/StatefulSet/Helm khớp đúng lab; tách bài phân tích giả định khỏi thao tác đã hướng dẫn.
- Role được mô tả đọc và cập nhật trạng thái Ingress, không gọi toàn bộ quyền chỉ đọc.
- Axe bắt scrollablepre không focus trênmobile; đã thêm MDXpre có tabIndex0 và chạy lại16tests đạt.
- Dynamic read(file) từng gây cảnh báo trace toàn project; thay bằng6static JSON imports. Build cuối không còn cảnh báo này; kiểm tra11NFT tracing manifests không thấy .tools references. Không mở/log kubeconfig.

## Chưa kiểm chứng hoặc chưa hiện thực automation
- TLS cấu hình được giảng dạy, chưa thử cấp chứng chỉ hoặc HTTPS handshake.
- Gateway runtime cần CRDs/provider/quyền tương thích; không tự cài.
- HPA load/scaling thực cần Metrics API; mô phỏng/puretests và API schema không chứng minh scaling.
- NetworkPolicy enforcement cần CNI và phép thử allow/deny, chưa chạy trên kind mặc định.
- StatefulSet/Job execution, scheduling Pending/restore, Helm release install/upgrade và observability stack chưa được runner tự động thực thi. Có manifest/hướng dẫn; không coi render/dry-run là thực thi thành công.
- CLI các runtime chưa hỗ trợ trả NOT IMPLEMENTED/nonzero, không im lặng skip. --static và --ingress-runtime loại trừ nhau.
- GitHub CI, Firefox/Safari, kiểm tra toàn bộ external links chưa chạy. Một số nguồn là official docs hiện tại thay nguồn archived.
- Bằng chứng6lab nền tảng ở báo cáo MVP vẫn giữ nguyên; không chạy lại toàn bộ6lab trong lượt này vì mã/manifest nền tảng không đổi.

## Bàn giao
Web dev tại http://127.0.0.1:3000, bài mới /learn/ingress. Nếu server dừng chạy npm run dev.
Controller/tài nguyênlab và cluster giữ để thực hành, không tự cleanup. Kubeconfig .tools/kubeconfig ignored, không đọc/log/commit.
README và docs/advanced-learning.md mô tả lộ trình, prerequisites và lệnh kiểm tra. Tất cả sửa đổi vẫn trong workspace chưa commit; không push/merge/upload.
