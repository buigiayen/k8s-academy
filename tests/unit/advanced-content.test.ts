import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lessonSchema, referenceSchema } from "../../packages/contracts/src/index";
import { lessonSlugs, labIds, referenceIds } from "../../packages/contracts/src/registry";
import { parseProgress } from "../../packages/contracts/src/progress";

describe("advanced curriculum contracts", () => {
 it("adds content without replacing existing IDs", () => {
  const original = lessonSchema.array().parse(JSON.parse(fs.readFileSync("content/lessons.json","utf8")));
  const added = lessonSchema.array().parse(JSON.parse(fs.readFileSync("content/advanced-lessons.json","utf8")));
  expect(original).toHaveLength(12);expect(added).toHaveLength(8);
  expect(lessonSlugs).toHaveLength(20);expect(labIds).toHaveLength(12);expect(referenceIds).toHaveLength(34);
  expect(added.every(l=>l.level==="advanced"&&l.order>=13)).toBe(true);
  expect(new Set([...original,...added].map(l=>l.id)).size).toBe(20);
 });
 it("preserves old saved progress when adding lessons", () => {
  const known = Array.from({length:20},(_,i)=>"lesson-"+String(i+1).padStart(2,"0"));
  const progress = parseProgress(JSON.stringify({schemaVersion:1,completedLessonIds:["lesson-06"],quizAttempts:{"lesson-06":2},updatedAt:new Date().toISOString()}),known);
  expect(progress.completedLessonIds).toEqual(["lesson-06"]);expect(progress.quizAttempts["lesson-06"]).toBe(2);
 });
 it("has versioned Ingress reference with explicit required/default context", () => {
  const refs = referenceSchema.array().parse(JSON.parse(fs.readFileSync("content/advanced-references.json","utf8")));
  expect(refs).toHaveLength(14);
  const ingress=refs.find(r=>r.id==="ingress-class")!;
  expect(ingress.fieldPath).toContain("ingressClassName");expect(ingress.version).toContain("1.36");expect(ingress.requiredCondition).toBeTruthy();
 });
});
