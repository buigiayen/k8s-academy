import { z } from "zod";
export const animationIds = ["reconciliation", "service", "rollout", "scheduling", "ingress", "hpa"] as const;
const text = z.string().trim().min(1);
const source = z.url().refine(url => url.startsWith("https://"), "HTTPS source required");
export const quizSchema = z.object({ question: text, options: z.array(text).min(2), answer: z.number().int().nonnegative(), explanation: text }).refine(q => q.answer < q.options.length, "Answer index out of range");
export const lessonSchema = z.object({
 id: text, slug: z.string().regex(/^[a-z0-9-]+$/), title: text, summary: text,
 level: z.enum(["basic", "advanced"]), order: z.number().int().positive(), duration: z.number().positive(),
 prerequisites: z.array(text), objectives: z.array(text).min(2),
 labId: text, animationIds: z.array(z.enum(animationIds)), referenceIds: z.array(text),
 supportedKubernetesVersions: z.array(text).min(1), verifiedAt: z.iso.date(), sources: z.array(source).min(1),
 quiz: z.array(quizSchema).min(3)
});
export const referenceSchema = z.object({
 id: text, category: z.enum(["yaml", "kubectl", "system"]), title: text, resource: text,
 fieldPath: text, type: text, description: text, keywords: z.array(text), version: text,
 requiredCondition: text, defaultStatus: z.enum(["verified", "none", "unverified"]), defaultValue: z.string().optional(),
 constraints: text, example: text, invalidExample: z.string().optional(), commonMistake: text,
 sources: z.array(source).min(1), verifiedAt: z.iso.date()
}).refine(r => r.defaultStatus !== "verified" || r.defaultValue !== undefined, "Verified default requires value");
export const labSchema = z.object({
 id: text, title: text, summary: text, lessonIds: z.array(text).min(1),
 prerequisites: z.array(text).min(1), steps: z.array(z.object({ title: text, explanation: text, command: text, expected: text })).min(1),
 cleanup: text, troubleshooting: z.array(text).min(1), version: text
});
export type Lesson = z.infer<typeof lessonSchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type Lab = z.infer<typeof labSchema>;
export type AnimationId = typeof animationIds[number];
