import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TocRail } from "@/components/sections/TocRail";
import { ReviewByline } from "@/components/sections/ReviewByline";
import { ReviewerBox } from "@/components/sections/ReviewerBox";
import { ServiceGlassCard } from "@/components/sections/ServiceGlassCard";
import { CtaBand } from "@/components/sections/CtaBand";
import {
  TeamIcon,
  CheckupIcon,
  CheckIcon,
  ArrowRightIcon,
  FileTextIcon,
  ChevronRightLucide,
  InfoIcon,
} from "@/components/icons";
import { AnswerGroupIcon } from "@/components/sections/PatientAnswers";
import { formatDate } from "./BlogList";
import { plusYear } from "@/lib/utils";
import type { RenderedDoc } from "@/lib/content/render";
import type { AnswerPage } from "@/lib/content/answers";
import type { Doctor } from "@/lib/doctors";
import type { RelatedService } from "@/components/sections/RelatedServices";

/**
 * Patient answer page: question H1, who it is for, the direct answer (the
 * speakable target), the guide, key points, FAQs, the questions it covers,
 * where to go next, related answers, reviewer box and sources. Same layout
 * language as the service pages: sticky TOC rail with the Book card, plum
 * accents, ReviewerBox and CTA band.
 */
export function AnswerPageTemplate({
  answer,
  doc,
  faqDoc,
  reviewer,
  groupLabel,
  nextSteps,
  articles,
  relatedAnswers,
  questionLinks,
}: {
  answer: AnswerPage;
  doc: RenderedDoc;
  faqDoc: RenderedDoc;
  reviewer: Doctor;
  groupLabel: string;
  nextSteps: RelatedService[];
  articles: { title: string; href: string }[];
  relatedAnswers: AnswerPage[];
  questionLinks: { q: string; href: string }[];
}) {
  const m = answer.meta;
  const toc = [
    { id: "direct-answer", text: "The short answer", depth: 4 },
    ...doc.toc.filter((t) => t.depth === 4),
    ...(faqDoc.faq.length ? [{ id: "frequently-asked-questions", text: "Frequently asked questions", depth: 4 }] : []),
    ...(m.local_blocks.length ? [{ id: "in-hindi-and-marathi", text: "In Hindi and Marathi", depth: 4 }] : []),
    ...(m.sources.length ? [{ id: "sources", text: "Sources", depth: 4 }] : []),
  ];

  return (
    <article>
      <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Patient Answers", href: "/answers/" },
            { label: m.title, href: m.url },
          ]}
        />
      </div>

      <div className="mx-auto mt-8 max-w-[1240px] px-4 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 max-w-[820px]">
            <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-plum">
              <AnswerGroupIcon group={m.group} size={18} />
              <Link href={`/answers/#${m.group}`} className="hover:underline">
                Patient Answers · {groupLabel}
              </Link>
            </p>
            <h1 className="t-h2 mt-3 text-ink">{m.title}</h1>
            <ReviewByline doctor={reviewer} lastReviewed={formatDate(m.reviewed)} />
            <p className="mt-1 text-[13.5px] text-ink-600">
              Published <time dateTime={m.published}>{formatDate(m.published)}</time>
              {m.reading_time && <> · {m.reading_time}</>}
            </p>

            {m.who_for && (
              <div className="mt-6 flex gap-4 rounded-[16px] border border-line bg-white p-5 shadow-[var(--shadow-card)]">
                <TeamIcon size={22} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0 text-plum" />
                <div>
                  <p className="text-[14px] font-bold text-ink">Who this page is for</p>
                  <p className="mt-1 text-[15.5px] leading-relaxed text-ink-600">{m.who_for}</p>
                </div>
              </div>
            )}

            <section
              id="direct-answer"
              aria-labelledby="direct-answer-heading"
              className="mt-5 scroll-mt-28 rounded-[18px] border border-plum/20 bg-plum-50 p-6 sm:p-7"
            >
              <h2 id="direct-answer-heading" className="flex items-center gap-2 text-[15px] font-bold text-plum">
                <InfoIcon size={20} strokeWidth={1.75} aria-hidden />
                The short answer
              </h2>
              <p className="direct-answer mt-3 text-[18px] leading-relaxed text-ink">{m.direct_answer}</p>
            </section>

            <div className="mt-10">{doc.content}</div>

            {m.takeaways.length > 0 && (
              <section aria-labelledby="key-points" className="mt-12 rounded-[18px] border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-7">
                <h2 id="key-points" className="flex items-center gap-2 t-h4 text-ink">
                  <CheckupIcon size={22} strokeWidth={1.75} aria-hidden className="text-plum" />
                  Key points
                </h2>
                <ul className="mt-4 space-y-3">
                  {m.takeaways.map((t) => (
                    <li key={t} className="flex gap-3 text-[16.5px] leading-relaxed text-ink-600">
                      <CheckIcon size={18} strokeWidth={2} aria-hidden className="mt-1 shrink-0 text-plum" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {m.final_note && (
              <p className="mt-8 max-w-[68ch] text-[17px] leading-relaxed text-ink-600">{m.final_note}</p>
            )}
            {m.disclaimer && (
              <p className="mt-4 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-600">
                <strong className="font-semibold text-ink">Medical disclaimer:</strong> {m.disclaimer}
              </p>
            )}

            {faqDoc.faq.length > 0 && <div className="mt-4">{faqDoc.content}</div>}

            {m.local_blocks.length > 0 && (
              <section id="in-hindi-and-marathi" aria-labelledby="local-heading" className="mt-12 scroll-mt-28">
                <h2 id="local-heading" className="t-h4 text-ink">
                  In Hindi and Marathi
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {m.local_blocks.map((b) => (
                    <div
                      key={b.lang}
                      lang={b.lang}
                      className="local-block deva rounded-[16px] border border-line bg-white p-5 shadow-[var(--shadow-card)]"
                    >
                      <p className="text-[12.5px] font-semibold uppercase tracking-wide text-plum">
                        {b.lang === "hi" ? "हिंदी" : "मराठी"}
                      </p>
                      <h3 className="mt-2 text-[17px] font-bold leading-snug text-ink">{b.heading}</h3>
                      <p className="mt-2 text-[16.5px] leading-relaxed text-ink-600">{b.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {questionLinks.length > 0 && (
              <section aria-labelledby="questions-covered" className="mt-12">
                <h2 id="questions-covered" className="t-h4 text-ink">Questions this page answers</h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {questionLinks.map((q) => (
                    <li key={q.q}>
                      <a
                        href={q.href}
                        className="flex min-h-[44px] items-start gap-2 rounded-[12px] px-3 py-2.5 text-[15.5px] leading-snug text-ink-600 transition-colors hover:bg-plum-50 hover:text-plum"
                      >
                        <ChevronRightLucide size={18} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0 text-plum" />
                        <span>{q.q}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {nextSteps.length > 0 && (
              <section aria-labelledby="next-steps" className="mt-12">
                <h2 id="next-steps" className="t-h4 text-ink">Care at Niramay Clinics</h2>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {nextSteps.slice(0, 3).map((s) => (
                    <ServiceGlassCard key={s.href} badge={s.badge} title={s.title} text={s.text} href={s.href} className="!w-full" />
                  ))}
                </div>
              </section>
            )}

            {relatedAnswers.length > 0 && (
              <section aria-labelledby="related-answers" className="mt-12">
                <h2 id="related-answers" className="t-h4 text-ink">Related answers</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {relatedAnswers.map((r) => (
                    <li key={r.slug}>
                      <Link
                        href={r.meta.url}
                        className="flex h-full items-start gap-3 rounded-[14px] border border-line bg-white p-4 text-[15.5px] font-semibold leading-snug text-ink shadow-[var(--shadow-card)] transition-colors hover:border-plum/40 hover:text-plum"
                      >
                        <AnswerGroupIcon group={r.meta.group} size={20} className="mt-0.5 shrink-0 text-plum" />
                        <span>{r.meta.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {articles.length > 0 && (
              <section aria-labelledby="from-library" className="mt-12">
                <h2 id="from-library" className="t-h4 text-ink">From our Health Library</h2>
                <ul className="mt-4 space-y-2.5">
                  {articles.map((a) => (
                    <li key={a.href} className="flex items-start gap-2">
                      <ArrowRightIcon size={16} strokeWidth={1.75} aria-hidden className="mt-1 shrink-0 text-plum" />
                      <Link
                        href={a.href}
                        className="text-[15.5px] font-medium text-plum underline decoration-plum/30 underline-offset-2 hover:decoration-plum"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <ReviewerBox
              doctor={reviewer}
              lastReviewed={formatDate(m.reviewed)}
              nextReviewDue={formatDate(plusYear(m.reviewed))}
            />

            {m.sources.length > 0 && (
              <section id="sources" aria-labelledby="sources-heading" className="mt-10 scroll-mt-28">
                <h2 id="sources-heading" className="flex items-center gap-2 t-h4 text-ink">
                  <FileTextIcon size={20} strokeWidth={1.75} aria-hidden className="text-plum" />
                  Sources
                </h2>
                <ol className="mt-4 list-decimal space-y-2 pl-6 text-[14.5px] leading-relaxed text-ink-600 marker:font-semibold marker:text-plum">
                  {m.sources.map((s) => (
                    <li key={s} className="pl-1">{s}</li>
                  ))}
                </ol>
              </section>
            )}

            <CtaBand />
          </div>

          <TocRail toc={toc} className="hidden lg:block" />
        </div>
      </div>
    </article>
  );
}
