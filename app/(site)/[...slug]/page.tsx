import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { allPages, allPosts, pageByUrl, postBySlug, type ContentPage } from "@/lib/content/pages";
import { renderMarkdown } from "@/lib/content/render";
import { templateFor, badgeFor, heroImageFor, midImageFor, serviceCardText } from "@/lib/page-config";
import { reviewerFor, doctors } from "@/lib/doctors";
import { site } from "@/lib/site-config";
import {
  pageMetadata,
  JsonLd,
  clinicNode,
  websiteNode,
  physicianNode,
  medicalWebPageNode,
  medicalConditionNode,
  conditionFor,
  medicalTestNode,
  faqPageNode,
  breadcrumbNode,
  blogPostingNode,
  postMedicalWebPageNode,
  topicEntity,
  webPageNode,
  serviceNode,
  serviceIdFor,
  collectionPageNode,
  videoNode,
  VIDEO_META,
  PHYSICIAN_ID,
  SITE_URL,
} from "@/lib/seo";
import { clusterFor } from "@/lib/blog-clusters";
import { answersForUrl, answersForUrls } from "@/lib/content/answers";
import {
  diabetesHeartGroups,
  childTeenGroups,
  labPharmacyLinks,
} from "@/lib/nav";
import { ServiceHubTemplate } from "@/components/templates/ServiceHub";
import { formatDate } from "@/components/templates/BlogList";
import { ServiceDetailTemplate } from "@/components/templates/ServiceDetail";
import { EditorialTemplate } from "@/components/templates/Editorial";
import { LegalTemplate } from "@/components/templates/Legal";
import { ContactPageTemplate } from "@/components/templates/ContactPage";
import { BlogListTemplate } from "@/components/templates/BlogList";
import { BlogPostTemplate } from "@/components/templates/BlogPost";
import { ServicesIndexTemplate } from "@/components/templates/ServicesIndex";
import { FaqsTemplate } from "@/components/templates/FaqsPage";
import type { RelatedService } from "@/components/sections/RelatedServices";
import type { ServiceSlide } from "@/components/sections/ServiceCarousel";

export const dynamic = "error"; // fully static
export const dynamicParams = false;

function urlOf(params: { slug?: string[] }): string {
  const parts = params.slug ?? [];
  return "/" + parts.join("/") + "/";
}

/* ------------------------------------------------------ static params */

export function generateStaticParams() {
  const pageParams = allPages()
    .map((p) => p.meta.url)
    // "/" is the home placeholder; "-" is the 404; /doctors/* have a dedicated route
    .filter((u) => u !== "/" && u !== "-" && !u.startsWith("/doctors/"))
    .map((u) => ({ slug: u.replace(/^\/|\/$/g, "").split("/") }));
  const postParams = allPosts().map((p) => ({ slug: ["health-library", p.slug] }));
  return [...pageParams, ...postParams];
}

/* ---------------------------------------------------------- metadata */

export function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  return params.then((p) => {
    const url = urlOf(p);
    const post = p.slug?.[0] === "health-library" && p.slug.length === 2 ? postBySlug().get(p.slug[1]) : undefined;
    if (post) {
      const ogImage = post.meta.image
        ? `${SITE_URL}/images/${post.meta.image}`
        : `${SITE_URL}/og${post.meta.url}`;
      return {
        title: post.meta.seo_title
          ? { absolute: post.meta.seo_title }
          : post.meta.title,
        description:
          post.meta.meta_description ||
          post.meta.excerpt ||
          `An article by ${post.meta.author} on the Niramay Clinics Health Library.`,
        alternates: { canonical: post.meta.url },
        openGraph: {
          title: post.meta.seo_title || post.meta.title,
          description: post.meta.meta_description || post.meta.excerpt || undefined,
          url: post.meta.url,
          siteName: site.name,
          locale: "en_IN",
          type: "article",
          publishedTime: post.meta.published || undefined,
          modifiedTime: post.meta.updated || undefined,
          images: [
            {
              url: ogImage,
              width: post.meta.image ? 1280 : 1200,
              height: post.meta.image ? 720 : 630,
              alt: post.meta.image_alt || post.meta.title,
            },
          ],
        },
        twitter: { card: "summary_large_image" },
      };
    }
    const page = pageByUrl().get(url);
    if (!page) return {};
    return pageMetadata(page.meta);
  });
}

/* ------------------------------------------------- navigation helpers */

function siblingLinks(url: string): { label: string; href: string; badge?: string }[] {
  for (const g of [...diabetesHeartGroups, ...childTeenGroups]) {
    if (g.links.some((l) => l.href === url)) {
      return g.links.filter((l) => l.href !== url).concat(
        // top up from sibling groups in the same menu
        []
      );
    }
  }
  if (labPharmacyLinks.some((l) => l.href === url)) return labPharmacyLinks.filter((l) => l.href !== url);
  return [];
}

/** Which Health Library clusters a service page belongs to (for article links). */
const SERVICE_CLUSTERS: Record<string, number[]> = {
  "/diabetes/": [1, 3],
  "/diabetes/type-2-diabetes/": [1],
  "/diabetes/type-1-diabetes/": [11],
  "/diabetes/diabetes-in-pregnancy/": [9],
  "/diabetes/complications-screening/": [12, 10],
  "/diabetes/diabetes-care-programme/": [1, 8],
  "/diabetes/prediabetes-risk-assessment/": [2],
  "/obesity/": [6],
  "/obesity/weight-management-medicines/": [4, 5, 7],
  "/obesity/body-composition-sarcopenia/": [6, 10],
  "/heart-care/": [10],
  "/heart-care/2d-echo/": [10],
  "/heart-care/ecg/": [10],
  "/heart-care/tmt-stress-test/": [10],
  "/thyroid-clinic/": [13, 10],
  "/hypertension-clinic/": [14, 10],
  "/nutrition-lifestyle-counselling/": [3, 14],
  "/preventive-health-check-ups/": [2, 10, 14],
};

/** Fallback service URLs per Health Library cluster (posts without `related`). */
const SERVICE_FOR_CLUSTER: Record<number, string[]> = Object.entries(SERVICE_CLUSTERS).reduce(
  (acc, [u, cs]) => {
    for (const c of cs) (acc[c] ??= []).push(u);
    return acc;
  },
  {} as Record<number, string[]>
);

/** Articles for the "From our Health Library" block on a service page:
 *  same-cluster posts (in SERVICE_CLUSTERS order) first, then other posts naming this URL in `related`. */
function relatedArticlesFor(url: string) {
  const clusters = SERVICE_CLUSTERS[url] ?? [];
  const inCluster = clusters.flatMap((c) =>
    allPosts().filter((p) => p.meta.cluster !== undefined && Number(p.meta.cluster) === c)
  );
  const direct = allPosts().filter((p) => p.meta.related.includes(url));
  const seen = new Set<string>();
  return [...inCluster, ...direct]
    .filter((p) => !seen.has(p.slug) && seen.add(p.slug))
    .slice(0, 4)
    .map((p) => ({ title: p.meta.title, href: p.meta.url }));
}

function relatedFor(url: string): RelatedService[] {
  // same-menu siblings first, then fill from the same top-level group
  const inDh = diabetesHeartGroups.some((g) => g.links.some((l) => l.href === url));
  const inCt = childTeenGroups.some((g) => g.links.some((l) => l.href === url));
  const pool = inDh
    ? diabetesHeartGroups.flatMap((g) => g.links)
    : inCt
      ? childTeenGroups.flatMap((g) => g.links)
      : labPharmacyLinks;
  const siblings = siblingLinks(url);
  const ordered = [...siblings, ...pool.filter((l) => !siblings.some((s) => s.href === l.href) && l.href !== url)];
  return ordered.slice(0, 3).map((l) => ({
    badge: l.badge ?? "health-checkup",
    title: l.label,
    text: serviceCardText[l.href] ?? "",
    href: l.href,
  }));
}

/** Resolve a post's `related:` URL list into ServiceGlassCard data. */
function relatedPagesFor(urls: string[]): RelatedService[] {
  const navLinks = [
    ...diabetesHeartGroups.flatMap((g) => g.links),
    ...childTeenGroups.flatMap((g) => g.links),
    ...labPharmacyLinks,
  ];
  return urls.slice(0, 3).map((href) => {
    const nav = navLinks.find((l) => l.href === href);
    const page = pageByUrl().get(href);
    return {
      badge: nav?.badge ?? badgeFor(href) ?? "health-checkup",
      title: nav?.label ?? page?.h1 ?? page?.meta.title ?? href,
      text: serviceCardText[href] ?? page?.meta.meta_description ?? "",
      href,
    };
  });
}

function hubSubServices(url: string): ServiceSlide[] {
  const links =
    url === "/diabetes/"
      ? diabetesHeartGroups[0].links.filter((l) => l.href !== "/diabetes/")
      : url === "/obesity/"
        ? diabetesHeartGroups[1].links.filter((l) => l.href !== "/obesity/")
        : url === "/heart-care/"
          ? diabetesHeartGroups[2].links.filter((l) => l.href !== "/heart-care/")
          : url === "/blooming-buds/"
            ? childTeenGroups.flatMap((g) => g.links).filter((l) => l.href !== "/blooming-buds/")
            : [];
  return links.map((l) => ({
    badge: l.badge ?? "health-checkup",
    title: l.label,
    text: serviceCardText[l.href] ?? "",
    href: l.href,
  }));
}

function crumbsFor(page: ContentPage): { label: string; href: string }[] {
  const parts = page.meta.url.replace(/^\/|\/$/g, "").split("/");
  const crumbs: { label: string; href: string }[] = [];
  if (parts.length > 1) {
    const parentUrl = `/${parts.slice(0, -1).join("/")}/`;
    const parent = pageByUrl().get(parentUrl);
    crumbs.push({ label: parent ? parent.h1 || parent.meta.title : titleize(parts[0]), href: parentUrl });
  }
  crumbs.push({ label: page.h1 || page.meta.title, href: page.meta.url });
  return crumbs;
}

function titleize(s: string) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/* -------------------------------------------------------------- page */

export default async function CatchAll({ params }: { params: Promise<{ slug?: string[] }> }) {
  const p = await params;
  const url = urlOf(p);

  /* blog posts */
  if (p.slug?.[0] === "health-library" && p.slug.length === 2) {
    const post = postBySlug().get(p.slug[1]);
    if (!post) notFound();
    const author = post.meta.author.includes("Prajakta") ? doctors.prajakta : doctors.ajay;
    const reviewer = post.meta.reviewed_by.includes("Prajakta")
      ? doctors.prajakta
      : post.meta.reviewed_by.includes("Ajay")
        ? doctors.ajay
        : author;
    const doc = renderMarkdown(post.body, { videoId: post.meta.video || undefined });
    const relatedPosts = allPosts()
      .filter((r) => r.slug !== post.slug)
      .sort(
        (a, b) =>
          Number(b.meta.cluster !== undefined && b.meta.cluster === post.meta.cluster) -
          Number(a.meta.cluster !== undefined && a.meta.cluster === post.meta.cluster)
      )
      .slice(0, 2);
    const relatedPages = relatedPagesFor(post.meta.related);
    const postImage = post.meta.image ? `/images/${post.meta.image}` : undefined;
    const cluster = clusterFor(post.meta.cluster);
    const pillarUrl = cluster ? `/health-library/${cluster.pillar}/` : null;
    const wordCount = post.body.split(/\s+/).filter(Boolean).length;
    const crumbs = [
      { label: "Health Library", href: "/health-library/" },
      ...(cluster && pillarUrl !== post.meta.url ? [{ label: cluster.name, href: pillarUrl! }] : []),
      { label: post.meta.title, href: post.meta.url },
    ];
    const topic = topicEntity(post.meta.cluster ?? post.meta.category);
    const reviewed = post.meta.reviewed || post.meta.updated || post.meta.published || undefined;

    const graph: (object | null)[] = [
      clinicNode(),
      websiteNode(),
      physicianNode(author),
      ...(reviewer.id !== author.id ? [physicianNode(reviewer)] : []),
      postMedicalWebPageNode({
        title: post.meta.title,
        url: post.meta.url,
        description: post.meta.excerpt || undefined,
        aboutId: topic?.["@id"],
        lastReviewed: reviewed,
        reviewedBy: reviewer,
      }),
      topic,
      blogPostingNode({
        title: post.meta.title,
        url: post.meta.url,
        published: post.meta.published,
        updated: post.meta.updated,
        author,
        image: postImage,
        description: post.meta.excerpt || undefined,
        wordCount,
        articleSection: cluster?.name || post.meta.category || undefined,
        keywords: post.meta.keywords,
        citation: post.meta.sources,
      }),
      breadcrumbNode(crumbs, post.meta.url),
      doc.faq.length > 0 ? faqPageNode(doc.faq, post.meta.url) : null,
      post.meta.video
        ? videoNode({
            id: post.meta.video,
            title: VIDEO_META[post.meta.video]?.title ?? post.meta.title,
            pageUrl: post.meta.url,
            description: VIDEO_META[post.meta.video]?.description ?? (post.meta.excerpt || undefined),
            uploadDate: VIDEO_META[post.meta.video]?.uploadDate ?? (post.meta.published || undefined),
            thumbnail: postImage ?? `/og${post.meta.url}`,
          })
        : null,
    ];
    return (
      <>
        <JsonLd nodes={graph} />
        <BlogPostTemplate
          post={post}
          doc={doc}
          author={author}
          reviewer={reviewer}
          relatedPages={relatedPages}
          relatedPosts={relatedPosts}
          cluster={cluster}
          answers={answersForUrls(post.meta.related.length ? post.meta.related : SERVICE_FOR_CLUSTER[Number(post.meta.cluster)] ?? [])}
        />
      </>
    );
  }

  const page = pageByUrl().get(url);
  if (!page) notFound();

  const template = templateFor(page.meta);
  const doc = renderMarkdown(page.body);
  const reviewer = reviewerFor(page.meta.section, page.meta.reviewed_by);
  const badge = badgeFor(page.meta.url);
  const crumbs = crumbsFor(page);

  const schemaField = page.meta.schema;
  const isTestPage = /\bMedicalTest\b/i.test(schemaField);
  const isMedicalPage =
    /MedicalWebPage|MedicalCondition/i.test(schemaField) || template === "service-detail" || template === "hub";
  // Doctor profile pages are about that physician.
  const pageDoctor =
    page.meta.url === doctors.ajay.profileHref
      ? doctors.ajay
      : page.meta.url === doctors.prajakta.profileHref
        ? doctors.prajakta
        : null;
  // Declared page type from the frontmatter "schema" field, defaulting to
  // WebPage (legal pages carry an empty schema field).
  const declaredPageType = /AboutPage/.test(schemaField)
    ? "AboutPage"
    : /ContactPage/.test(schemaField)
      ? "ContactPage"
      : /ProfilePage/.test(schemaField)
        ? "ProfilePage"
        : /CollectionPage|ItemList|Blog\b/.test(schemaField)
          ? "CollectionPage"
          : "WebPage";
  const reviewed = page.meta.reviewed || page.modified || undefined;
  const graph: (object | null)[] = [
    clinicNode(),
    websiteNode(),
    ...(pageDoctor ? [physicianNode(pageDoctor)] : []),
    ...(reviewer && isMedicalPage && reviewer.id !== pageDoctor?.id ? [physicianNode(reviewer)] : []),
    isTestPage ? medicalTestNode(page.meta) : serviceNode(page.meta),
    isMedicalPage
      ? medicalWebPageNode(page.meta, reviewer, {
          lastReviewed: reviewed,
          aboutId: isTestPage ? `${SITE_URL}${page.meta.url}#test` : serviceIdFor(page.meta.url),
        })
      : template === "blog-list"
        ? null
        : webPageNode(page.meta, declaredPageType, {
            aboutId: pageDoctor ? PHYSICIAN_ID[pageDoctor.id] : undefined,
          }),
    conditionFor(page.meta.url) ? medicalConditionNode(page.meta) : null,
    breadcrumbNode(crumbs, page.meta.url),
    doc.faq.length > 0 ? faqPageNode(doc.faq, page.meta.url) : null,
  ];

  const ld = <JsonLd nodes={graph} />;

  switch (template) {
    case "hub":
      return (
        <>
          {ld}
          <ServiceHubTemplate
            page={page}
            doc={doc}
            crumbs={crumbs}
            badge={badge}
            heroImage={heroImageFor(page.meta)}
            midImage={midImageFor(page.meta)}
            reviewer={reviewer}
            subServices={hubSubServices(url)}
            articles={relatedArticlesFor(url)}
            answers={answersForUrl(url)}
          />
        </>
      );
    case "service-detail":
      return (
        <>
          {ld}
          <ServiceDetailTemplate
            page={page}
            doc={doc}
            crumbs={crumbs}
            badge={badge}
            heroImage={heroImageFor(page.meta)}
            reviewer={reviewer}
            related={relatedFor(url)}
            articles={relatedArticlesFor(url)}
            answers={answersForUrl(url)}
            parent={crumbs.length > 1 ? crumbs[crumbs.length - 2] : undefined}
          />
        </>
      );
    case "legal":
      return (
        <>
          {ld}
          <LegalTemplate page={page} doc={doc} lastUpdated={formatDate(page.meta.reviewed || page.modified) || site.legalLastUpdated} />
        </>
      );
    case "contact":
      return (
        <>
          {ld}
          <ContactPageTemplate page={page} />
        </>
      );
    case "services-index":
      return (
        <>
          {ld}
          <ServicesIndexTemplate page={page} doc={doc} crumbs={crumbs} />
        </>
      );
    case "faqs":
      return (
        <>
          {ld}
          <FaqsTemplate page={page} doc={doc} crumbs={crumbs} />
        </>
      );
    case "blog-list": {
      const posts = allPosts();
      return (
        <>
          <JsonLd
            nodes={[
              ...graph,
              collectionPageNode({
                title: page.h1 || page.meta.title,
                url: page.meta.url,
                description: page.meta.meta_description || undefined,
                items: posts.map((p) => ({ name: p.meta.title, url: p.meta.url })),
              }),
            ]}
          />
          <BlogListTemplate page={page} posts={posts} />
        </>
      );
    }
    case "editorial":
    default:
      return (
        <>
          {ld}
          <EditorialTemplate
            page={page}
            doc={doc}
            crumbs={crumbs}
            reviewer={reviewer}
            images={
              url === "/plan-your-visit/"
                ? [
                    { src: "/images/clinic/exterior-entrance.jpg", alt: "The street-level entrance of Niramay Clinics opposite Dinanath High School" },
                    { src: "/images/clinic/signboard-marathi.jpg", alt: "The Marathi signboard of Niramay Clinics on the outside wall" },
                    { src: "/images/clinic/reception-board.jpg", alt: "The Niramay Clinics reception board showing both centre names" },
                  ]
                : []
            }
          />
        </>
      );
  }
}
