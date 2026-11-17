import type { MetadataRoute } from "next";
import { allPages, allPosts } from "@/lib/content/pages";
import { allAnswers } from "@/lib/content/answers";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = allPages()
    .map((p) => ({ url: p.meta.url, modified: p.modified }))
    // "-" and "" are non-routable placeholders (404 content file)
    .filter((p) => p.url !== "-" && p.url.startsWith("/"))
    .map((p) => ({
      url: `${SITE_URL}${p.url}`,
      lastModified: p.modified || undefined,
      changeFrequency: "monthly" as const,
    }));
  const posts = allPosts().map((p) => ({
    url: `${SITE_URL}${p.meta.url}`,
    lastModified: p.meta.updated || p.meta.published || undefined,
    changeFrequency: "yearly" as const,
  }));
  const answers = allAnswers();
  const answerEntries = [
    {
      url: `${SITE_URL}/answers/`,
      lastModified: answers.map((a) => a.meta.published).sort().pop() || undefined,
      changeFrequency: "monthly" as const,
    },
    ...answers.map((a) => ({
      url: `${SITE_URL}${a.meta.url}`,
      lastModified: a.meta.published > a.meta.reviewed ? a.meta.published : a.meta.reviewed,
      changeFrequency: "yearly" as const,
    })),
  ];
  return [...pages, ...posts, ...answerEntries];
}
