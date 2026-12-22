# GitHub Copilot CLI + shared workspace


Copilot CLI dùng .github/agents/*.agent.md, AGENTS.md, .github/copilot-instructions.md và .agents/skills. Chạy từ repo, mở /agent rồi chọn orchestrator hoặc:
```powershell
copilot --agent=orchestrator --prompt "Read AGENTS.md and prepare a draft plan only. Do not mutate GitHub."
```
Agent profiles không pin model để tránh provider mismatch. Cài phiên bản CLI có custom agents, skills và BYOK nếu cần. Copilot không đọc .codex/agents TOML.

BYOK (chỉ dùng khi phiên bản/policy hỗ trợ):
```powershell
$env:COPILOT_PROVIDER_BASE_URL = 'http://127.0.0.1:20128/v1'
$env:COPILOT_PROVIDER_API_KEY = Read-Host "9Router API key" -MaskInput
$env:COPILOT_MODEL = Read-Host "Exact router model ID"
copilot
```
Xác minh API protocol theo tài liệu CLI và server thực tế; không suy ra Copilot hỗ trợ mọi model/transport Codex dùng được. Không bật global allow-all tools. GitHub CLI auth độc lập.
Khi xong: Remove-Item Env:COPILOT_PROVIDER_BASE_URL,Env:COPILOT_PROVIDER_API_KEY,Env:COPILOT_MODEL -ErrorAction SilentlyContinue.
VS Code Copilot extension có cấu hình provider riêng, không tự nhận biến CLI. Nếu dùng cả hai harness, một writer duy nhất cho mỗi GitHub run; không sửa trùng file. Restart CLI sau thay đổi agent/instructions.
Docs: https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/invoke-custom-agents ; https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-llm-models ; https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference
