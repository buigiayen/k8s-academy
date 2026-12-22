import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import type { Lesson } from "../../packages/contracts/src/index";
const lessons: Lesson[] = JSON.parse(fs.readFileSync("content/lessons.json", "utf8"));

test("hoàn thành bài và lưu tiến độ sau tải lại", async ({ page }) => {
 await page.goto("/learn/deployment");
 await expect(page.getByRole("heading", { name: "Deployment và ReplicaSet", exact: true })).toBeVisible();
 await page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true }).click();
 await page.reload();
 await expect(page.getByRole("button", { name: "Bỏ đánh dấu hoàn thành", exact: true })).toBeVisible();
});

test("quiz phản hồi và giải thích đáp án", async ({ page }) => {
 await page.goto("/learn/deployment");
 const lesson = lessons.find(l => l.slug === "deployment")!;
 for (const [index, question] of lesson.quiz.entries()) {
  await page.locator("fieldset").nth(index).getByRole("radio").nth(question.answer).check();
 }
 await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
 for (const question of lesson.quiz) await expect(page.getByText(question.explanation, { exact: false }).first()).toBeVisible();
});

test("tra cứu field path, từ khóa không dấu và không có kết quả", async ({ page }) => {
 await page.goto("/reference");
 const search = page.getByRole("searchbox", { name: "Tìm kiếm", exact: true });
 await search.fill("spec.replicas");
 await page.locator('a[href="/reference/replicas"]').first().click();
 await expect(page.getByRole("heading", { name: /spec.replicas/ }).first()).toBeVisible();
 await page.goto("/reference");
 await search.fill("ban sao");
 await expect(page.locator('a[href="/reference/replicas"]').first()).toBeVisible();
 await search.fill("zzzz-no-result");
 await expect(page.getByText(/không tìm thấy/i).first()).toBeVisible();
});

test("storage bị chặn vẫn học được", async ({ page }) => {
 await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } }));
 await page.goto("/learn/deployment");
 await page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true }).click();
 await expect(page.getByRole("button", { name: "Bỏ đánh dấu hoàn thành", exact: true })).toBeVisible();
 await expect(page.getByText(/tạm|không lưu được/i).first()).toBeVisible();
});

test("storage lỗi được phục hồi", async ({ page }) => {
 await page.addInitScript(() => localStorage.setItem("k8s-academy.progress.v1", "{bad JSON"));
 await page.goto("/learn/deployment");
 await expect(page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true })).toBeVisible();
 await expect(page.getByText(/tạm|không.*tiến độ/i).first()).toBeVisible();
});

test("reduced motion không tự phát và điều khiển được từng bước", async ({ page }) => {
 await page.emulateMedia({ reducedMotion: "reduce" });
 await page.goto("/learn/deployment");
 const status = page.getByTestId("simulation-status").first();
 const before = await status.innerText();
 await page.waitForTimeout(450);
 await expect(status).toHaveText(before);
 await page.getByRole("button", { name: "Bước tiếp", exact: true }).first().click();
 await expect(status).not.toHaveText(before);
 await page.getByRole("button", { name: "Chạy lại", exact: true }).first().click();
 await expect(status).toHaveText(before);
});

test("mobile không tràn ngang trang", async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 for (const route of ["/", "/learn", "/learn/deployment", "/reference", "/labs/lab-02"]) {
  await page.goto(route);
  await expect(page.getByRole("main")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
 }
});

test("route không tồn tại trả 404", async ({ page }) => {
 const response = await page.goto("/learn/no-such-lesson");
 expect(response?.status()).toBe(404);
});

test("điều hướng và mô phỏng dùng được bằng bàn phím", async ({ page }) => {
 await page.goto("/learn/deployment");
 await page.keyboard.press("Tab");
 await expect(page.getByRole("link", { name: "Đến nội dung", exact: true })).toBeFocused();
 await page.keyboard.press("Enter");
 await expect(page.getByRole("main")).toBeFocused();
 const status = page.getByTestId("simulation-status").first();
 const before = await status.innerText();
 await page.getByRole("button", { name: "Bước tiếp", exact: true }).first().focus();
 await page.keyboard.press("Enter");
 await expect(status).not.toHaveText(before);
});

test("các trang chính không có lỗi a11y tự động nghiêm trọng", async ({ page }) => {
 for (const route of ["/", "/learn/deployment", "/reference", "/labs/lab-02"]) {
  await page.goto(route);
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
 }
});
