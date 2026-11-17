import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { allAnswers, answerBySlug, answerByNumber, ANSWER_GROUPS, type AnswerPage } from "@/lib/content/answers";
import { allPosts, pageByUrl } from "@/lib/content/pages";
import { renderMarkdown, slugify } from "@/lib/content/render";
import { badgeFor, serviceCardText } from "@/lib/page-config";
import { diabetesHeartGroups, childTeenGroups, labPharmacyLinks } from "@/lib/nav";
import { doctors } from "@/lib/doctors";
import { site } from "@/lib/site-config";
import {
  JsonLd,
  clinicNode,
  websiteNode,
  physicianNode,
  answerWebPageNode,
  faqPageNode,
  breadcrumbNode,
  conditionFor,
  serviceIdFor,
  SITE_URL,
} from "@/lib/seo";
import { AnswerPageTemplate } from "@/components/templates/AnswerPage";
import type { RelatedService } from "@/components/sections/RelatedServices";

export const dynamicParams = false;

export function generateStaticParams() {
  return allAnswers().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = answerBySlug(slug);
  if (!a) return {};
  const m = a.meta;
  return {
    title: { absolute: m.seo_title },
    description: m.meta_description,
    alternates: { canonical: m.url },
    openGraph: {
      title: m.seo_title,
      description: m.meta_description,
      url: m.url,
      siteName: site.name,
      locale: "en_IN",
      type: "article",
      publishedTime: m.published,
      modifiedTime: m.published > m.reviewed ? m.published : m.reviewed,
      images: [{ url: `${SITE_URL}/og${m.url}`, width: 1200, height: 630, alt: m.title }],
    },
    twitter: { card: "summary_large_image", title: m.seo_title, description: m.meta_description },
  };
}

const NAV_LINKS = [
  ...diabetesHeartGroups.flatMap((g) => g.links),
  ...childTeenGroups.flatMap((g) => g.links),
  ...labPharmacyLinks,
];

/** Service-page cards for "Care at Niramay Clinics" (primary first). */
function serviceCards(urls: string[]): RelatedService[] {
  return urls
    .filter((u, i) => urls.indexOf(u) === i)
    .map((href) => {
      const nav = NAV_LINKS.find((l) => l.href === href);
      const page = pageByUrl().get(href);
      if (href === doctors.ajay.profileHref) {
        return {
          badge: "doctor-male",
          title: doctors.ajay.name,
          text: "Diabetologist and physician: qualifications, registration and OPD timings.",
          href,
        };
      }
      return {
        badge: nav?.badge ?? badgeFor(href) ?? "health-checkup",
        title: nav?.label ?? page?.h1 ?? page?.meta.title ?? href,
        text: serviceCardText[href] ?? page?.meta.meta_description ?? "",
        href,
      };
    });
}

/** Health Library articles that point at this answer's service pages. */
function articlesFor(a: AnswerPage) {
  const urls = [a.meta.primary, ...a.meta.services];
  return allPosts()
    .filter((p) => p.meta.related.some((r) => urls.includes(r)))
    .sort((x, y) => Number(y.meta.pillar) - Number(x.meta.pillar))
    .slice(0, 3)
    .map((p) => ({ title: p.meta.title, href: p.meta.url }));
}

export default async function AnswerRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const answer = answerBySlug(slug);
  if (!answer) notFound();
  const m = answer.meta;
  const reviewer = doctors.ajay;

  const doc = renderMarkdown(answer.body, { quoteCallouts: true });
  const faqDoc = renderMarkdown(answer.faq);
  const group = ANSWER_GROUPS.find((g) => g.key === m.group);

  // "Questions this page answers": link each to its section or to the FAQs
  const sectionIds = new Set(doc.toc.map((t) => t.id));
  const faqQs = new Set(faqDoc.faq.map((f) => f.q));
  const questionLinks = m.questions.map((q) => {
    const id = slugify(q);
    return {
      q,
      href: sectionIds.has(id) ? `#${id}` : faqQs.has(q) ? "#frequently-asked-questions" : "#direct-answer",
    };
  });

  const relatedAnswers = m.related_answers
    .map((n) => answerByNumber(n))
    .filter((r): r is AnswerPage => !!r)
    .slice(0, 6);

  const primaryPage = pageByUrl().get(m.primary);
  const aboutId = conditionFor(m.primary)
    ? `${SITE_URL}${m.primary}#condition`
    : primaryPage && /\bMedicalTest\b/i.test(primaryPage.meta.schema)
      ? `${SITE_URL}${m.primary}#test`
      : serviceIdFor(m.primary);

  const crumbs = [
    { label: "Patient Answers", href: "/answers/" },
    { label: m.title, href: m.url },
  ];
  const words = `${m.direct_answer} ${answer.body} ${answer.faq}`.split(/\s+/).filter(Boolean).length;

  return (
    <>
      <JsonLd
        nodes={[
          clinicNode(),
          websiteNode(),
          physicianNode(reviewer),
          answerWebPageNode({
            title: m.title,
            headline: m.headline,
            url: m.url,
            description: m.meta_description,
            abstract: m.direct_answer,
            aboutId,
            published: m.published,
            reviewed: m.reviewed,
            reviewedBy: reviewer,
            sources: m.sources,
            wordCount: words,
            primaryUrl: m.primary,
            relatedUrls: relatedAnswers.map((r) => r.meta.url),
            keyPoints: m.takeaways,
            questions: m.questions,
            localBlocks: m.local_blocks,
          }),
          breadcrumbNode(crumbs, m.url),
          faqDoc.faq.length > 0 ? faqPageNode(faqDoc.faq, m.url) : null,
        ]}
      />
      <AnswerPageTemplate
        answer={answer}
        doc={doc}
        faqDoc={faqDoc}
        reviewer={reviewer}
        groupLabel={group?.label ?? "Patient Answers"}
        nextSteps={serviceCards([m.primary, ...m.services, doctors.ajay.profileHref])}
        articles={articlesFor(answer)}
        relatedAnswers={relatedAnswers}
        questionLinks={questionLinks}
      />
    </>
  );
}
