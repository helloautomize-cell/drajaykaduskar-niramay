import Link from "next/link";
import type { Metadata } from "next";
import { allAnswers, ANSWER_GROUPS } from "@/lib/content/answers";
import { doctors } from "@/lib/doctors";
import { site } from "@/lib/site-config";
import { JsonLd, clinicNode, websiteNode, physicianNode, breadcrumbNode, CLINIC_ID, PHYSICIAN_ID, SITE_URL } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ReviewByline } from "@/components/sections/ReviewByline";
import { AnswerGroupIcon } from "@/components/sections/PatientAnswers";
import { CtaBand } from "@/components/sections/CtaBand";
import { ChevronRightLucide } from "@/components/icons";
import { formatDate } from "@/components/templates/BlogList";

const URL = "/answers/";
const TITLE = "Patient Answers";
const SEO_TITLE = "Patient Answers: Diabetes, Weight, Heart, BP | Niramay";
const DESCRIPTION =
  "Straight answers to the questions patients in Nagpur ask about diabetes, weight, heart tests, BP, thyroid and check-ups, reviewed by Dr. Ajay V. Kaduskar.";

export const metadata: Metadata = {
  title: { absolute: SEO_TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: SEO_TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: site.name,
    locale: "en_IN",
    type: "website",
    images: [{ url: `${SITE_URL}/og${URL}`, width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: SEO_TITLE, description: DESCRIPTION },
};

export default function AnswersHub() {
  const answers = allAnswers();
  const groups = ANSWER_GROUPS.map((g) => ({ ...g, items: answers.filter((a) => a.meta.group === g.key) })).filter(
    (g) => g.items.length
  );
  const lastReviewed = answers.map((a) => a.meta.reviewed).sort().pop() ?? "";
  const crumbs = [{ label: TITLE, href: URL }];

  return (
    <>
      <JsonLd
        nodes={[
          clinicNode(),
          websiteNode(),
          physicianNode(doctors.ajay),
          {
            "@type": "CollectionPage",
            "@id": `${SITE_URL}${URL}#webpage`,
            name: TITLE,
            url: `${SITE_URL}${URL}`,
            description: DESCRIPTION,
            inLanguage: "en-IN",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": CLINIC_ID },
            publisher: { "@id": CLINIC_ID },
            reviewedBy: { "@id": PHYSICIAN_ID.ajay },
            ...(lastReviewed ? { lastReviewed } : {}),
            breadcrumb: { "@id": `${SITE_URL}${URL}#breadcrumb` },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: answers.length,
              itemListElement: answers.map((a, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: a.meta.title,
                url: `${SITE_URL}${a.meta.url}`,
              })),
            },
          },
          breadcrumbNode(crumbs, URL),
        ]}
      />
      <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6">
        <Breadcrumbs items={crumbs} />
        <header className="mt-8 max-w-[760px]">
          <p className="eyebrow">Questions patients ask us</p>
          <h1 className="t-h2 mt-2 text-ink">{TITLE}</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-600">
            Clear answers to the questions we hear most in clinic, about diabetes, weight, heart tests,
            blood pressure, thyroid and check-ups. Each page starts with a short answer, then explains the
            details, the tests and when to see a doctor.
          </p>
          <ReviewByline doctor={doctors.ajay} lastReviewed={lastReviewed ? formatDate(lastReviewed) : undefined} />
        </header>

        <nav aria-label="Answer topics" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <li key={g.key}>
                <a
                  href={`#${g.key}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[14.5px] font-medium text-ink transition-colors hover:border-plum/40 hover:text-plum"
                >
                  <AnswerGroupIcon group={g.key} size={18} className="text-plum" />
                  {g.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 space-y-12">
          {groups.map((g) => (
            <section key={g.key} id={g.key} aria-labelledby={`${g.key}-heading`} className="scroll-mt-28">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum-50 text-plum">
                  <AnswerGroupIcon group={g.key} size={22} />
                </span>
                <div>
                  <h2 id={`${g.key}-heading`} className="t-h4 text-ink">
                    {g.label}
                  </h2>
                  <p className="text-[15px] text-ink-600">{g.intro}</p>
                </div>
              </div>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={a.meta.url}
                      className="group flex h-full flex-col rounded-[16px] border border-line bg-white p-5 shadow-[var(--shadow-card)] transition-colors hover:border-plum/40"
                    >
                      <span className="text-[16.5px] font-semibold leading-snug text-ink group-hover:text-plum">
                        {a.meta.title}
                      </span>
                      <span className="mt-2 line-clamp-3 text-[14.5px] leading-relaxed text-ink-600">
                        {a.meta.direct_answer}
                      </span>
                      <span className="mt-auto flex items-center gap-1 pt-4 text-[14px] font-medium text-plum">
                        Read the answer
                        <ChevronRightLucide size={16} strokeWidth={1.75} aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <CtaBand />
      </div>
    </>
  );
}
