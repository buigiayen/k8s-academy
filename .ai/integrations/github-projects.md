# Tích hợp GitHub Projects v2 (PowerShell)


## 1. Chuẩn bị

Framework dùng đúng bộ script github-project-task-management.zip đã tạo trước đó (đã đối chiếu file và chữ ký tham số). Không ghi đè script/config hiện có. Đường dẫn:
- .github/scripts/github-project/ (9 script, Common.psm1, tests/Test-Local.ps1)
- .github/config/github-project.json (copy từ github-project.example.json nếu chưa có)
- PowerShell 7.3+, GitHub CLI gh (khuyến nghị bản mới), Issues và Project v2.

Nếu thiếu, lấy lại ZIP trước, chép script và config mẫu. Không cần chép lại skill cùng tên; framework sử dụng skill manage-github-project dùng chung. Hợp nhất instructions nếu đang có.

Chạy từ root repository bằng pwsh:
```powershell
gh auth status
# Nếu chưa đăng nhập hoặc thiếu scope, thực hiện thủ công:
# gh auth login
# gh auth refresh -s project
gh repo view --json nameWithOwner,url
gh project list --owner '@me'
$S = ".github/scripts/github-project"
& "$S/tests/Test-Local.ps1"
& "$S/Get-Tasks.ps1" -Json
```
Điền owner, repository OWNER/REPO, projectNumber, fields/statuses đúng tên thật. Không đưa token vào JSON. gh auth riêng biệt với 9Router.

Status single select: Backlog, Ready, In Progress, In Review, Testing, Blocked, Done.
Agent single select: Orchestrator, BA, Architect, PM, Database, Backend, Frontend, UIUX, QA, Reviewer, Security, DevOps (thêm các option còn thiếu hoặc sửa mapping cùng với danh sách plan). Priority P0-P3; Run ID (text), Model (text), Token Used (number).
Tắt automation chuyển trạng thái/auto-archive trái quy trình. Các dependencies phải còn truy xuất được.
Config requireReview/requireTesting nên giữ true, maxRetries mặc định 2.

## 2. Register approved plan
Dùng một RunId duy nhất, stable TaskId dạng RunId:T01. Validate DAG và ownership; không dùng ví dụ trực tiếp. Với file plan.json đã được người dùng duyệt:
```powershell
$ErrorActionPreference = 'Stop'
$S = ".github/scripts/github-project"
$PlanPath = ".ai/plans/active/plan.json" # Thay bằng file đã duyệt
$validation = python .ai/scripts/validate-plan.py $PlanPath
if ($LASTEXITCODE -ne 0) { throw "Invalid plan" }
$dag = ($validation -join "`n") | ConvertFrom-Json
$p = Get-Content $PlanPath -Raw | ConvertFrom-Json
# Chỉ chạy sau khi xác nhận project + kế hoạch. Script Create có ghi thật.
foreach ($wave in $dag.topologicalWaves) {
 foreach ($id in $wave) {
  $t = $p.tasks | Where-Object { $_.taskId -ceq $id }
  $params = @{
    TaskId = $t.taskId; RunId = $p.runId; Title = $t.title
    Description = $t.description; AcceptanceCriteria = $t.acceptanceCriteria
    Agent = $t.agent; Priority = $t.priority
  }
  if ($t.dependencies.Count -gt 0) { $params.Dependencies = @($t.dependencies) }
  $created = & "$S/Create-Task.ps1" @params
  $created | Select-Object TaskId,IssueNumber,Url,Status
 }
}
& "$S/Get-Tasks.ps1" -RunId $p.runId -Json
```
Vòng lặp duyệt theo topologicalWaves, kiểm tra cả warnings về ownership trước khi dispatch. Không tiếp tục nếu registration lỗi. Kiểm tra đăng ký đủ; retry với cùng contract/ID, không tạo ID mới.
Chỉ Orchestrator chính gọi script ghi. Worker gửi kết quả; không cấp quyền quản lý Project riêng cho từng worker.

## 3. Vòng đời một task
```powershell
$ready = @(& "$S/Get-ReadyTasks.ps1" -RunId $p.runId)
$ready | Select-Object TaskId,IssueNumber,Agent,Status
# Chọn task đã xác minh, không xung đột. Ví dụ:
if ($ready.Count -eq 0) { throw "No ready tasks" }
$n = $ready[0].IssueNumber
$started = & "$S/Start-Task.ps1" -IssueNumber $n
$started | Select-Object IssueNumber,Status
# Chỉ khi status In Progress đã xác minh: Orchestrator gọi custom subagent theo agent-map.json.
# Sau khi worker trả thay đổi và primary kiểm tra:
# & "$S/Update-Task.ps1" -IssueNumber $n -Status review -Progress "Implementation inspected"
# Sau review PASS thực tế:
# & "$S/Update-Task.ps1" -IssueNumber $n -Status testing -Progress "Review passed"
# Sau test PASS thực tế, thay bằng chứng thật:
# & "$S/Complete-Task.ps1" -IssueNumber $n -Summary $verifiedSummary -ReviewPassed -TestsPassed -Evidence $actualEvidence
# Khi lỗi:
# & "$S/Fail-Task.ps1" -IssueNumber $n -Reason $reason -NextAction $nextAction
# Sau khi xác định nguyên nhân/đủ điều kiện:
# & "$S/Start-Task.ps1" -IssueNumber $n -Retry
& "$S/Get-ProjectSummary.ps1" -RunId $p.runId -Json
```
Review và testing là logical keys khi Update-Task; Get-Tasks -Status dùng tên hiển thị. TokenUsed là số lũy kế thực đo; chỉ cập nhật nếu biết, 0..16777216. Model lấy từ log thực tế, không suy đoán. Complete không thực thi test, không tạo PR, không đóng Issue.
Get-ReadyTasks bao gồm Backlog/Ready đã đủ dependencies; Start tự kiểm tra lại. Khi subagent không khả dụng, serial thay thế, phải ghi rõ. Không đánh dấu Done nếu build/test bắt buộc chưa chạy.

## 4. Recovery
```powershell
& "$S/Resume-Workflow.ps1" -RunId $p.runId -Json
```
- RepairRegistration: dùng Create lại với hợp đồng gốc và cùng ID.
- InspectWorkspaceBeforeResume: kiểm tra diff, process, checkpoint; không start lại mù quáng.
- ResumeReview / ResumeTesting: chạy gate còn thiếu, kiểm tra evidence.
- InspectFailureBeforeRetry: phân tích lỗi, kiểm tra dependency, dùng -Retry chỉ khi đủ điều kiện.
- HumanReviewRetryLimit, HumanCheckClosedIssue, HumanCheckStatus: dừng và báo.
- WaitDependencies: không dispatch; Done: bỏ qua; ReadyToStart: kiểm tra ownership rồi start.

Mutation timeout: đọc lại actual Project và Issue trước khi retry. Lock của scripts là local; chạy một Orchestrator ghi từ một máy. Không chạy Codex và Copilot làm writer cho cùng RunId đồng thời. Không tự sửa marker ai-task-v1, không log bí mật. API pagination có chi phí, không polling vô hạn.

## 5. Reference
Xem README-GITHUB-PROJECT.md của bộ ZIP cũ để biết toàn bộ tham số, test và giới hạn. Framework chỉ tích hợp (không thay thế script). Chưa thực thi GitHub mutation từ môi trường đóng gói.
