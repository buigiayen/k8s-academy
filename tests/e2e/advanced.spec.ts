import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import type { Lesson } from "../../packages/contracts/src/index";

const added: Lesson[] = JSON.parse(fs.readFileSync("content/advanced-lessons.json", "utf8"));
const original: Lesson[] = JSON.parse(fs.readFileSync("content/lessons.json", "utf8"));

test("lộ trình nâng cao giữ tiến độ cũ và lọc đúng bài", async ({ page }) => {
 await page.addInitScript(() => localStorage.setItem("k8s-academy.progress.v1", JSON.stringify({schemaVersion:1,completedLessonIds:["lesson-06"],quizAttempts:{},updatedAt:new Date().toISOString()})));
 await page.goto("/learn");
 await expect(page.getByText(new RegExp("1/"+(original.length+added.length)+" bài đã hoàn thành"))).toBeVisible();
 await page.getByRole("button", { name: "Nâng cao", exact: true }).click();
 await expect(page.locator(".lesson-grid .lesson-card")).toHaveCount([...original,...added].filter(l=>l.level==="advanced").length);
 await page.locator('.lesson-grid a[href="/learn/ingress"]').click();
 await expect(page.getByRole("heading", { name: added.find(l=>l.slug==="ingress")!.title, exact: true })).toBeVisible();
});

for (const slug of ["ingress", "autoscaling-hpa"]) {
 test(slug+" có mô phỏng từng bước, reset và reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/"+slug);
  const status = page.getByTestId("simulation-status").first();
  const before = await status.innerText();
  await page.waitForTimeout(300);
  await expect(status).toHaveText(before);
  await page.getByRole("button",{name:"Bước tiếp",exact:true}).first().click();
  await expect(status).not.toHaveText(before);
  await page.getByRole("button",{name:"Chạy lại",exact:true}).first().click();
  await expect(status).toHaveText(before);
 });
}

test("tra cứu thuộc tính Ingress và liên kết lab", async ({ page }) => {
 await page.goto("/reference");
 await page.getByRole("searchbox",{name:"Tìm kiếm",exact:true}).fill("ingressClassName");
 await page.locator('a[href="/reference/ingress-class"]').first().click();
 await expect(page.getByRole("heading",{name:/ingressClassName/}).first()).toBeVisible();
 await page.goto("/labs/lab-07");
 await expect(page.getByRole("main")).toContainText("notes.academy.test");
});

test("các bài nâng cao được biên soạn đầy đủ", async ({ page }) => {
 for (const lesson of added) {
  const response = await page.goto("/learn/"+lesson.slug);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading",{name:lesson.title,exact:true})).toBeVisible();
  await expect(page.locator(".quiz-question")).toHaveCount(lesson.quiz.length);
 }
});

test("Ingress/HPA tiếp cận được trên màn hình hẹp", async ({ page }) => {
 await page.setViewportSize({width:390,height:844});
 for (const route of ["/learn", "/learn/ingress", "/learn/autoscaling-hpa", "/labs/lab-07"]) {
  await page.goto(route);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const result = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
 }
});
