import fs from "node:fs";
import path from "node:path";
import { lessonSchema, referenceSchema, labSchema } from "@contracts/index";
import basicLessons from "../../../../content/lessons.json";
import advancedLessons from "../../../../content/advanced-lessons.json";
import basicReferences from "../../../../content/references.json";
import advancedReferences from "../../../../content/advanced-references.json";
import basicLabs from "../../../../labs/catalog.json";
import advancedLabs from "../../../../labs/advanced-catalog.json";
const root = path.resolve(process.cwd(), "../..");
export function getLessons() { return lessonSchema.array().parse([...basicLessons,...advancedLessons]).sort((a,b) => a.order-b.order); }
export function getReferences() { return referenceSchema.array().parse([...basicReferences,...advancedReferences]); }
export function getLabs() { return labSchema.array().parse([...basicLabs,...advancedLabs]); }
export function getLessonBody(slug: string) {
 if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Invalid lesson slug");
 return fs.readFileSync(path.join(root, "content/lessons", slug + ".mdx"), "utf8");
}
