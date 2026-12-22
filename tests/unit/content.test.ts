import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { validateContent } from "../../scripts/content/validate";

const fixtureRoots: string[] = [];
function fixture() {
 const root = fs.mkdtempSync(path.join(os.tmpdir(), "academy-content-test-"));
 fixtureRoots.push(root);
 for (const dir of ["content", "labs"]) fs.cpSync(path.resolve(dir), path.join(root, dir), { recursive: true });
 return root;
}
function changeLessons(root: string, change: (lessons: Array<Record<string, unknown>>) => void) {
 const file = path.join(root, "content/lessons.json");
 const data = JSON.parse(fs.readFileSync(file, "utf8")); change(data); fs.writeFileSync(file, JSON.stringify(data));
}
afterEach(() => {
 for (const root of fixtureRoots.splice(0)) {
  const resolved = path.resolve(root);
  const parent = path.resolve(os.tmpdir());
  if (path.dirname(resolved) !== parent || !path.basename(resolved).startsWith("academy-content-test-")) throw new Error("Unsafe fixture cleanup");
  fs.rmSync(resolved, { recursive: true, force: true });
 }
});
describe("content validation failures", () => {
 it("rejects duplicate IDs", () => { const root = fixture(); changeLessons(root, data => data.push(data[0])); expect(() => validateContent(root, true)).toThrow(/Duplicate/); });
 it("rejects missing references", () => { const root = fixture(); changeLessons(root, data => { data[0].referenceIds = ["missing-field"]; }); expect(() => validateContent(root, true)).toThrow(/missing reference/); });
 it("rejects missing metadata", () => { const root = fixture(); changeLessons(root, data => { delete data[0].objectives; }); expect(() => validateContent(root, true)).toThrow(); });
 it("rejects cyclic or forward prerequisites", () => { const root = fixture(); changeLessons(root, data => { data[0].prerequisites = [data[0].id]; }); expect(() => validateContent(root, true)).toThrow(/prerequisite must come first/); });
 it("reports broken local links", () => { const root = fixture(); const lessons = JSON.parse(fs.readFileSync(path.join(root,"content/lessons.json"),"utf8")); fs.appendFileSync(path.join(root,"content/lessons",lessons[0].slug+".mdx"),"\n[bad](/learn/no-such-lesson)\n"); expect(() => validateContent(root,true)).toThrow(/broken internal link/); });
});
