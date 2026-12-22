# Academy Notes

Ứng dụng chỉ dùng dữ liệu giả trong lab, không xác thực và không dành cho production. GET / phục vụ UI; GET/POST /api/notes đọc/ghi notes.json; POST {"text":"ghi chú"}; GET /api/info có APP_MESSAGE; /healthz kiểm tra process, /readyz kiểm tra đọc storage. PORT=8080, DATA_DIR=/data mặc định. Chạy ngoài container phải đặt DATA_DIR vào thư mục ghi được. File storage minh họa chỉ bảo đảm một instance ghi; lab PVC dùng replicas: 1 và Recreate, không dùng làm mô hình database nhiều replica.

Dockerfile chạy UID1000, không cần dependency npm/build stage. Base official Node24 Alpine được khóa digest, cần cập nhật có kiểm thử trước mỗi đợt đào tạo. Rollback lab: kubectl --context kind-k8s-academy -n academy-lab rollout undo deployment/notes (không dùng sau lab06 Recreate để kiểm tra dữ liệu). Không push image hoặc deploy production.
