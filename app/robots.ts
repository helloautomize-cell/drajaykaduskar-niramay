import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const UTILITY = ["/404-demo", "/thank-you/", "/api/", "/*?_rsc="];

// Search engines, AI assistants and link-preview crawlers are welcome; only the
// utility routes are disallowed.
const AGENTS = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Amazonbot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
  "DiffBot",
  "Bytespider",
  "facebookexternalhit",
  "WhatsApp",
  "LinkedInBot",
  "Twitterbot",
];

// Request-time generation: the SITE_INDEXABLE flag must be read when the file
// is served, not baked at build time (TECH-001).
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // Until launch (SITE_INDEXABLE=true) the whole site is disallowed.
  if (process.env.SITE_INDEXABLE !== "true") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: UTILITY },
      ...AGENTS.map((userAgent) => ({
        userAgent,
        allow: "/" as const,
        disallow: UTILITY,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
