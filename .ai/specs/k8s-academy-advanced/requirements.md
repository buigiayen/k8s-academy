# Mở rộng nâng cao
User yêu cầu bổ sung Ingress và các nội dung nâng cao ngày2026-12-22. Local mode, không GitHub mutation. Baseline git d5d839f + toàn bộ MVP hiện có chưa commit (protected).

## Contract
Giữ nguyên 12bài/6lab/20ref/4sims và tiến độ cũ. Thêm metadata file content/advanced-lessons.json, advanced-references.json, labs/advanced-catalog.json; loaders/validator merge arrays. Schema hiện có, IDs mới trong registry.

| Order/ID | Slug | Lab | Mô phỏng |
|---|---|---|---|
|13/lesson-13|ingress|lab-07|ingress|
|14/lesson-14|gateway-api|lab-07|ingress|
|15/lesson-15|helm-kustomize|lab-08|none|
|16/lesson-16|autoscaling-hpa|lab-09|hpa|
|17/lesson-17|scheduling-avance|lab-10|scheduling|
|18/lesson-18|network-policy|lab-11|none|
|19/lesson-19|giam-sat|lab-12|none|
|20/lesson-20|statefulset-jobs|lab-10|none|

14 reference IDs exact registry. 3quiz/bài tối thiểu; mỗi bài có5headings validator, mục tiêu, ví dụ, lỗi và nguồn. Prerequisites chỉ tới lesson trước theo order.
Ingress: networking.k8s.io/v1, host/path/class/TLS, controller khác resource, Service80→container8080. HTTP host notes.academy.test, local port-forward18080 qua controller. Traefik release/image pin trong manifest, không ingress-nginx retired. Gateway cần CRD+controller compatible; NetworkPolicy cần CNI thực thi; HPA cần Metrics API và requests. Không báo thực thi policy/autoscaling nếu thiếu backend.
Lab07 sau lab06; labs08–12 cùng namespace đào tạo nhưng dùng Deployment stateless riêng (notes-scale,notes-schedule...), không scale notes đang dùng filePVC1replica. Namespace academy-lab, context kind-k8s-academy, kubeconfig .tools/kubeconfig. Cluster-scoped resource tên prefix academy-, ownership guarded. Controller chỉ local cluster test; không cloud.
Reference category yaml/kubectl/system không đổi. Giữ source verifiedAt nghĩa review nguồn; không tự hứa runtime.
Sims ingress/hpa default Simulation id giữ API, no autoplay, testid simulation/simulation-status, Play/Pause/Step/Reset/Speed và reduced motion. Labels tiếng Việt.

## AC
Given lộ trình cũ, khi mở bản mới, 20bài/60quiz/34ref/12lab hiện đúng và tiến độ lesson cũ giữ.
Given Ingress lesson, khi đổi host/path ở mô phỏng, route đúng hoặc 404; TLS giải thích không giả cấp cert.
Given HPA model, khi chỉnh tải/requests/metrics, hiển thị desiredReplicas có giới hạn và trạng thái thiếu metrics.
Given lab manifests, kiểm tra static và server-dryrun đúng API trên cluster riêng, HTTP Host qua ingress controller nhận200 và host không khớp không tới app.
Given thiếu GatewayCRDs/CNI/metrics/Helm, lab ghi rõ prerequisites và phần kiểm chứng chưa thực hiện; không đẩy deployment sang môi trường khác.
Giữ regression unit+browser cũ, thêm E2E filter nâng cao/lesson+lookup+new simulations; record exact exit codes.

## Phân công và gate
A01 primary kiểm tra hợp đồng trước dispatch A02/A03/A04 disjoint. Primary giữ root scripts/lockfile, content loader, UI outside animation và testsE2E. Worker không spawn worker, không deploy hoặc xóa; primary tích hợp, review và chạy local lab.
