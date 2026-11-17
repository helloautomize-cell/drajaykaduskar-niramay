/**
 * Patient answer pages: question-led pages under /answers/, one Markdown
 * file each in resources/content/answers/. The doctor-approved text lives in
 * the file body (guide + FAQs) and in the frontmatter (direct answer, who it
 * is for, key points, closing note, sources).
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { splitFrontmatter } from "./pages";

const DIR = path.join(process.cwd(), "resources/content/answers");

export const answerFrontmatter = z.object({
  number: z.number(),
  /** the question, shown as the H1 */
  title: z.string().min(1),
  /** the doctor's original headline (schema alternativeHeadline) */
  headline: z.string().default(""),
  seo_title: z.string().min(1),
  meta_description: z.string().min(1),
  url: z.string().regex(/^\/answers\/[a-z0-9-]+\/$/),
  group: z.string().min(1),
  reading_time: z.string().default(""),
  who_for: z.string().default(""),
  direct_answer: z.string().min(1),
  published: z.string().min(1),
  reviewed: z.string().min(1),
  reviewed_by: z.string().default("Dr. Ajay V. Kaduskar"),
  /** main service page this answer supports */
  primary: z.string().min(1),
  services: z.array(z.string()).default([]),
  related_answers: z.array(z.number()).default([]),
  questions: z.array(z.string()).default([]),
  takeaways: z.array(z.string()).default([]),
  final_note: z.string().default(""),
  disclaimer: z.string().default(""),
  sources: z.array(z.string()).default([]),
  /** doctor-approved Hindi and Marathi summaries (native script) */
  local_blocks: z
    .array(z.object({ lang: z.enum(["hi", "mr"]), heading: z.string(), text: z.string() }))
    .default([]),
});
export type AnswerFrontmatter = z.infer<typeof answerFrontmatter>;

export interface AnswerPage {
  meta: AnswerFrontmatter;
  /** guide body (Markdown), without the FAQ section */
  body: string;
  /** FAQ section (Markdown, "#### Frequently asked questions" + bold questions) */
  faq: string;
  slug: string;
  file: string;
}

/** Topic groups for the hub, in display order. */
export const ANSWER_GROUPS: { key: string; label: string; intro: string }[] = [
  { key: "clinic", label: "The doctor and the clinic", intro: "Who looks after you, and what you can get done in one visit." },
  { key: "diabetes", label: "Diabetes", intro: "From a new diagnosis to long-term check-ups." },
  { key: "pregnancy", label: "Diabetes in pregnancy", intro: "Gestational diabetes, from the first test to after delivery." },
  { key: "weight", label: "Weight and obesity", intro: "Medical weight management, medicines and body composition." },
  { key: "heart", label: "Heart tests and heart risk", intro: "ECG, 2D Echo, TMT and heart checks for people with diabetes." },
  { key: "bp", label: "Blood pressure", intro: "Treating high BP, alone or with diabetes." },
  { key: "thyroid", label: "Thyroid", intro: "Which doctor to see, and how thyroid problems are treated." },
  { key: "nutrition", label: "Diet and nutrition", intro: "What diet counselling for diabetes involves." },
  { key: "checkups", label: "Health check-ups", intro: "Choosing the right preventive check-up." },
];

let cache: AnswerPage[] | null = null;

export function allAnswers(): AnswerPage[] {
  if (cache) return cache;
  const out: AnswerPage[] = [];
  for (const name of readdirSync(DIR).sort()) {
    if (!name.endsWith(".md") || name.startsWith("_")) continue;
    const rel = `answers/${name}`;
    const { data, body } = splitFrontmatter(readFileSync(path.join(DIR, name), "utf8"), rel);
    const parsed = answerFrontmatter.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `[content] ${rel}: invalid frontmatter: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`
      );
    }
    const idx = body.search(/^#### Frequently asked questions\s*$/m);
    out.push({
      meta: parsed.data,
      body: (idx >= 0 ? body.slice(0, idx) : body).trim(),
      faq: idx >= 0 ? body.slice(idx).trim() : "",
      slug: parsed.data.url.replace(/^\/answers\/|\/$/g, ""),
      file: rel,
    });
  }
  cache = out.sort((a, b) => a.meta.number - b.meta.number);
  return cache;
}

export function answerBySlug(slug: string): AnswerPage | undefined {
  return allAnswers().find((a) => a.slug === slug);
}

export function answerByNumber(n: number): AnswerPage | undefined {
  return allAnswers().find((a) => a.meta.number === n);
}

/**
 * Answers relevant to a site URL (service page or doctor profile): pages
 * whose primary service is the URL first, then pages listing it as a
 * secondary service.
 */
export function answersForUrl(url: string, limit = 4): AnswerPage[] {
  const all = allAnswers();
  const primary = all.filter((a) => a.meta.primary === url);
  const secondary = all.filter((a) => a.meta.primary !== url && a.meta.services.includes(url));
  return [...primary, ...secondary].slice(0, limit);
}

/** Answers for a set of URLs (e.g. a blog post's related services), deduped. */
export function answersForUrls(urls: string[], limit = 4): AnswerPage[] {
  const seen = new Set<string>();
  const out: AnswerPage[] = [];
  for (const u of urls) {
    for (const a of answersForUrl(u, 10)) {
      if (!seen.has(a.slug)) {
        seen.add(a.slug);
        out.push(a);
      }
    }
  }
  return out.slice(0, limit);
}
