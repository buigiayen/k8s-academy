# Codex AI Development Framework v1.0


Bộ overlay repo dành cho .NET, Next.js, SQL Server, Docker, multi-agent và GitHub Projects. Tài liệu hướng dẫn tiếng Việt; AI instructions tiếng Anh. Không chứa mã ứng dụng, credential hay môi trường production.

## Quick start (Windows / PowerShell)
1. Giải nén ZIP vào thư mục tạm; copy nội dung bên trong Codex-AI-Development-Framework vào root repository, kể cả thư mục ẩn. Không overwrite AGENTS.md, .codex/config.toml, .github/agents hoặc .github/copilot-instructions.md nếu đang có. Merge thủ công; giữ config hiện có và kiểm tra diff.
2. Dùng .ai/gitignore.example để hợp nhất .gitignore. Không commit secret.
3. Chạy codex --version. Sử dụng bản hỗ trợ .codex/agents; trust project sau khi xem file. Nếu chạy 9Router, xem .ai/integrations/9router.md trước; nếu dùng ChatGPT/OpenAI mặc định thì không cần cấu hình provider.
4. Chạy từ repo:
```powershell
python .ai/scripts/validate-plan.py .ai/examples/student-enrollment/task-plan.json
codex
```
5. Prompt onboarding: "Đọc AGENTS.md. Khảo sát repository ở chế độ read-only, cập nhật .ai/context từ code thực tế; ghi rõ phiên bản và lệnh build/test tìm được. Không thay đổi source code, GitHub hoặc production."
6. Prompt thực tế: "Act as primary Orchestrator. Use $orchestrate-feature. Lập spec và DAG cho chức năng quản lý học viên. Dùng BA, Architect và PM khi cần. Chỉ lập kế hoạch; không tạo GitHub Issues trước khi tôi duyệt." (Trong CLI nhập trực tiếp, không dùng shell interpolation.)
7. Khi đã duyệt và muốn ghi GitHub: "Tích hợp GitHub Project đã cấu hình theo .ai/integrations/github-projects.md. Dùng RunId đã duyệt, tạo tasks và dispatch các task ready theo role; review/test thật trước Done. Không push/merge/deploy."
8. Kiểm tra tiến độ /subagents; resume bằng prompt trong .ai/prompts/resume.md.

## Cấu trúc
- AGENTS.md: entry point, chung cả Codex và Copilot.
- .codex/config.toml: project defaults; .codex/agents/: 12 vai trò; rules: cố ý không tự cho phép commands.
- .github/agents/: 12 profile tương ứng cho Copilot.
- .agents/skills/: 14 workflow skills.
- .ai/context/: 11 context templates, .ai/instructions/: 9 coding policies.
- .ai/specs/, plans/, workflows/, tasks/, templates/, memory/, prompts/, reports/: quản trị SDLC.
- .ai/scripts/validate-plan.py: kiểm tra plan offline, phát hiện cycle/missing dependency/duplicate ID, cảnh báo overlap trong wave.
- .ai/config/agent-map.json: ánh xạ option Agent của GitHub với custom agent name.
- .ai/integrations/: GitHub scripts, Copilot CLI và 9Router.

## 12 roles
- **orchestrator** → Orchestrator: Coordinate the complete development lifecycle
- **business-analyst** → BA: Analyze business requirements and acceptance criteria
- **solution-architect** → Architect: Design architecture and integration contracts
- **project-manager** → PM: Break down work and manage delivery planning
- **database-engineer** → Database: Design SQL Server schema, queries and migrations
- **backend-developer** → Backend: Implement .NET APIs and domain/application logic
- **frontend-developer** → Frontend: Implement Next.js and React UI
- **ui-ux-designer** → UIUX: Design accessible user journeys and UI states
- **qa-engineer** → QA: Create and execute targeted automated tests
- **code-reviewer** → Reviewer: Review correctness, regression risks and maintainability
- **security-reviewer** → Security: Review authorization, secrets and security risks
- **devops-engineer** → DevOps: Maintain Docker and CI/CD build/release readiness

## Quyền và routing
Primary session là Orchestrator thực sự. File orchestrator.toml là profile hỗ trợ tư vấn điều phối, không tự biến subagent thành primary; root AGENTS.md kích hoạt quy trình chỉ khi task phức tạp. Không có daemon hay vòng lặp chạy nền. Worker không tự spawn con; giới hạn mặc định 4 agent đồng thời, không nhất thiết dùng hết. Agent instructions là convention, không phải sandbox riêng. Các agent kế thừa provider, permission và model nếu không override; không hardcode model ID. Khi provider không support, fallback serial và báo.

GitHub Project là source of truth cho status; chỉ ghi sau phê duyệt. Bộ PowerShell có sẵn ở .github/scripts/github-project, không sao chép đè; đọc hướng dẫn .ai/integrations/github-projects.md. Thư mục .ai là quy ước, không tự được nạp; AGENTS.md và skill hướng agent đọc đúng lúc.

## Verification & limitations
- Docs chính thức đối chiếu 22/12/2026. Tham khảo SOURCES.md.
- Kiểm tra offline xem VALIDATION.md. Không có repo ứng dụng, endpoint 9Router hay quyền GitHub thật của bạn; phải test trên máy bạn. Không đánh đồng syntax hợp lệ với end-to-end.
- Cấu trúc ứng dụng và yêu cầu nghiệp vụ chỉ là template. Fill từ source trước khi triển khai.
