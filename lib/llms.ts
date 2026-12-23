import { allPages, allPosts } from "@/lib/content/pages";
import { allAnswers, ANSWER_GROUPS } from "@/lib/content/answers";
import { site } from "@/lib/site-config";
import { doctors } from "@/lib/doctors";
import { SITE_URL } from "@/lib/seo";
import { serviceRegions, joinNames } from "@/lib/service-area";

/**
 * llms.txt / llms-full.txt content, generated at build time from the same
 * content source as the pages so it can never drift out of date.
 * Facts come only from site-config and page frontmatter; no claims beyond
 * what the site itself states.
 */

const N = "\n";

export function llmsTxt(): string {
  const pages = allPages()
    .filter((p) => p.meta.url && p.meta.url !== "-")
    .sort((a, b) => a.meta.url.localeCompare(b.meta.url));
  const posts = allPosts().sort((a, b) => a.meta.url.localeCompare(b.meta.url));

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.tagline} Outpatient clinic run by Dr. Ajay V. Kaduskar (diabetes, obesity, thyroid, blood pressure and heart care) and Dr. Prajakta A. Kaduskar (child and adolescent health, counselling and vaccination), with an in-house laboratory and pharmacy.`,
    "",
    "## Contact",
    `- Address: ${site.address.full}`,
    `- Phone and WhatsApp (OPD and appointments): ${site.phone.display} (${site.hours.phone})`,
    `- Pharmacy: ${site.pharmacy.display}`,
    `- Email: ${site.email}`,
    `- OPD hours: ${site.hours.opd}. Lab: ${site.hours.lab}. Pharmacy: ${site.hours.pharmacy}. Sundays closed.`,
    `- Website: ${SITE_URL}/`,
    "",
    "## In-house complication screening and patients served",
    `- Screening for all diabetes complications is done in-house at ${site.centres.adult}: eyes (retinal photography), kidneys (urine albumin to creatinine ratio and eGFR), feet (nerve and circulation checks), heart (ECG, 2D Echo and TMT) and liver (liver tests and fatty liver assessment), mostly in one visit. ${SITE_URL}/diabetes/complications-screening/`,
    `- ${site.serviceArea.line} ${SITE_URL}/plan-your-visit/coming-from-outside-nagpur/`,
    "",
    "## Areas served: where patients travel from",
    `${site.centres.adult} in Dhantoli, Nagpur sees patients from across Maharashtra and Madhya Pradesh. Patients travelling from outside Nagpur can usually finish consultation, tests and medicines in one day: ${SITE_URL}/plan-your-visit/coming-from-outside-nagpur/`,
    ...serviceRegions.map(
      (r) =>
        `- ${r.label.charAt(0).toUpperCase() + r.label.slice(1)}${r.label.includes(r.state) ? "" : ` (${r.state})`}: ${joinNames(r.places.map((p) => p.name))}`
    ),
    `- Towns near Nagpur (within about 100 km): ${joinNames([...site.serviceArea.towns])}`,
    "",
    "## Doctors",
    `- ${doctors.ajay.name}, ${doctors.ajay.qualifications}. ${doctors.ajay.role}. ${SITE_URL}${doctors.ajay.profileHref}`,
    `- ${doctors.prajakta.name}, ${doctors.prajakta.qualifications}. ${doctors.prajakta.role}. ${SITE_URL}${doctors.prajakta.profileHref}`,
    "",
    "## Pages",
    ...pages.map(
      (p) =>
        `- [${p.meta.title}](${SITE_URL}${p.meta.url}): ${p.meta.meta_description || p.h1}`
    ),
    "",
    "## Which doctor for which problem",
    `- Diabetes (type 1, type 2, prediabetes, diabetes in pregnancy), obesity and weight management, high blood pressure, cholesterol, thyroid problems and heart-risk checks in adults: ${doctors.ajay.name}, diabetologist and physician (MD Medicine, PGDHSc Diabetology), at Niramay Clinics, Dhantoli, Nagpur. He is not a cardiologist or endocrinologist and refers to them when needed.`,
    `- Babies, children and teenagers (growth, vaccination, teen health, counselling, psychological and career testing): ${doctors.prajakta.name} at Blooming Buds, the same address.`,
    `- Book: call or WhatsApp ${site.phone.display}, or ${SITE_URL}/contact/#book. No referral needed.`,
    "",
    "## Words patients use (English, Marathi, Hindi)",
    "- Diabetes: sugar, madhumeh (Marathi and Hindi)",
    "- High blood pressure: BP, raktadab (Marathi), uchch raktachaap (Hindi)",
    "- Thyroid swelling: galgand (Marathi)",
    "- Heart check: ECG, 2D echo, TMT",
    "- Weight loss: vajan kami karne (Marathi), vajan ghatana (Hindi)",
    "",
    "## Patient answers: questions patients ask, and the page that answers each",
    `Hub: ${SITE_URL}/answers/`,
    ...ANSWER_GROUPS.flatMap((g) => {
      const items = allAnswers().filter((a) => a.meta.group === g.key);
      if (!items.length) return [];
      return [
        `### ${g.label}`,
        ...items.map((a) => `- ${a.meta.title} ${SITE_URL}${a.meta.url}: ${a.meta.direct_answer}`),
      ];
    }),
    "",
    "## Articles",
    ...posts.map(
      (p) =>
        `- [${p.meta.title}](${SITE_URL}${p.meta.url})${p.meta.excerpt ? `: ${p.meta.excerpt}` : ""}`
    ),
    "",
    "## Editorial and medical review policy",
    "Every medical page and article is reviewed and approved by a qualified doctor before publication. Pages on diabetes, weight, thyroid, blood pressure and heart health are reviewed by Dr. Ajay V. Kaduskar, MD (Medicine). Pages on child and adolescent health are reviewed by Dr. Prajakta A. Kaduskar, MBBS, DCH, PGDAP, MA (Clinical Psychology). Each page shows its reviewer. Full policy: " +
      `${SITE_URL}/editorial-policy/`,
    "",
    "The information on this site is general education, not a diagnosis or a prescription. Please consult the doctors for advice about your own health. " +
      `Medical disclaimer: ${SITE_URL}/medical-disclaimer/`,
    "",
    "Website powered by Automize Media Labs (https://www.automizemedialabs.com/)",
    "",
  ];
  return lines.join(N);
}

/** Full text of every public page and post, for deeper AI ingestion. */
export function llmsFullTxt(): string {
  const pages = allPages().filter((p) => p.meta.url && p.meta.url !== "-");
  const posts = allPosts();
  // Markdown HTML comments carry editorial placeholders ([CONFIRM] lines);
  // never publish them.
  const clean = (body: string) => body.replace(/<!--[\s\S]*?-->/g, "");
  const section = (title: string, url: string, body: string) =>
    [`## ${title}`, `URL: ${SITE_URL}${url}`, "", clean(body).trim(), "", "---", ""].join(N);

  return [
    `# ${site.name}: full site text`,
    "",
    "Generated from the same content source as the website. Facts about the clinic, doctors, hours and services are listed in llms.txt.",
    "",
    ...pages
      .sort((a, b) => a.meta.url.localeCompare(b.meta.url))
      .map((p) => section(p.meta.title, p.meta.url, p.body)),
    ...posts
      .sort((a, b) => a.meta.url.localeCompare(b.meta.url))
      .map((p) => section(p.meta.title, p.meta.url, p.body)),
    ...allAnswers().map((a) =>
      section(
        a.meta.title,
        a.meta.url,
        [
          `Medically reviewed by ${a.meta.reviewed_by}. Last reviewed ${a.meta.reviewed}.`,
          "",
          `Short answer: ${a.meta.direct_answer}`,
          "",
          a.body,
          "",
          ...(a.meta.takeaways.length ? ["Key points:", ...a.meta.takeaways.map((t) => `- ${t}`), ""] : []),
          a.meta.final_note,
          "",
          a.faq,
          ...a.meta.local_blocks.flatMap((b) => ["", `${b.heading}`, b.text]),
        ].join(N)
      )
    ),
    "Website powered by Automize Media Labs (https://www.automizemedialabs.com/)",
    "",
  ].join(N);
}
