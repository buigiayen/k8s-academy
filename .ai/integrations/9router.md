# Codex local CLI + 9Router


## Thiết kế
Codex CLI → 9Router → provider/model. Config project chỉ cấu hình agents; provider/auth đặt ở user config. Không sao chép token vào repository. Model để kế thừa parent mặc định; chỉ pin model per-agent sau khi xác nhận đúng ID + reasoning + tool calling trên router. Không thể dùng custom agent file để đổi provider riêng; router tự định tuyến model.

## Windows PowerShell 7
1. Khởi động 9Router, xác định base URL từ dashboard. Ví dụ local http://127.0.0.1:20128/v1; remote dùng HTTPS/trusted network.
2. Nhập key vào môi trường của terminal, không gõ key vào command history:
```powershell
$env:NINE_ROUTER_API_KEY = Read-Host "9Router API key" -MaskInput
$base = 'http://127.0.0.1:20128/v1'
$headers = @{ Authorization = "Bearer $env:NINE_ROUTER_API_KEY" }
(Invoke-RestMethod -Uri "$base/models" -Headers $headers).data | Select-Object id
```
3. Backup ~/.codex/config.toml nếu có. Merge nội dung .ai/integrations/9router.user-config.example.toml vào user config; các key model/model_provider phải nằm trước table đầu tiên; không tạo table trùng. Chọn ID thực từ bước 2. Không sao chép toàn bộ lên repo.
4. Kiểm tra Responses API trong terminal (có thể tốn token):
```powershell
$model = Read-Host "Exact router model ID"
$body = @{model=$model; input="Reply with OK"; stream=$false} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri "$base/responses" -Method Post -Headers $headers -ContentType 'application/json' -Body $body | Select-Object id,status
```
5. Chạy codex từ repo, trust repo sau khi xem config. Test một prompt nhỏ không đọc dữ liệu nhạy cảm. Sau đó test subagent read-only; dùng /subagents để xem. Không dựa riêng vào /models: model còn phải hỗ trợ streaming Responses, tool calls, context và reasoning tương thích.
6. Khi dùng xong, Remove-Item Env:NINE_ROUTER_API_KEY. Không xuất key sang process không tin cậy.

## Troubleshooting
- 401/403: xác minh router key, policy và header; không nhầm key của upstream provider hoặc GitHub.
- 502 Missing API key: phân biệt Codex→9Router và 9Router→upstream. Kiểm tra endpoint, auth, credential upstream đã active, key env được thừa kế trong chính terminal đang chạy CLI; không paste key/log chứa secret.
- 404/model not found: lấy ID đúng từ router; tránh hardcode tên model OpenAI không được expose.
- Chat Completions chạy nhưng Codex lỗi: Codex yêu cầu Responses, không dùng wire_api="chat". Kiểm tra streaming/tool-call compatibility.
- Subagent lỗi trong khi parent OK: kiểm tra model/reasoning override; revert về kế thừa parent. Giảm concurrency tránh rate limits.
- Không đảm bảo mọi model, phiên bản router hoặc chế độ cloud support. Không dùng profile 9Router cho hosted Codex nếu host không truy cập được router local.
- Model routing chuyển code/context tới gateway và upstream. Chỉ dùng provider được tổ chức cho phép, không gửi PII/secret.

## Optional: model riêng
Chỉ khi đã test, thêm top-level model = "EXACT_ROUTER_MODEL_ID" vào TOML agent cần phân biệt; không thêm model_provider hoặc sandbox_mode vào agent. Thử reasoning level tương thích. Các agent khác giữ kế thừa parent.
Docs: https://developers.openai.com/codex/config-advanced ; https://developers.openai.com/codex/config-reference ; https://github.com/decolua/9router/tree/master/cli
