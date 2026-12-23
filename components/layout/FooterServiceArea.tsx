"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { site } from "@/lib/site-config";

const ARTICLES_WITH_CLOSING_LINE = new Set([
  "/health-library/type-1-diabetes-symptoms-insulin-treatment",
  "/health-library/early-signs-type-1-diabetes-children",
  "/health-library/diabetic-ketoacidosis-warning-signs",
  "/health-library/insulin-pump-vs-injections-type-1-diabetes",
  "/health-library/managing-type-1-diabetes-at-school",
  "/health-library/low-sugar-hypoglycaemia-type-1-diabetes",
  "/health-library/diabetes-complications-eyes-feet-nerves",
  "/health-library/diabetic-retinopathy-yearly-retinal-screening",
  "/health-library/diabetic-foot-care-daily-checks-footwear",
  "/health-library/diabetic-neuropathy-burning-feet-numbness",
  "/health-library/diabetes-erectile-dysfunction",
  "/health-library/frozen-shoulder-joint-stiffness-diabetes",
]);

export function FooterServiceArea() {
  const pathname = usePathname() || "";
  const normalized = pathname.replace(/\/+$/, "");
  if (ARTICLES_WITH_CLOSING_LINE.has(normalized)) return null;
  return (
    <p className="mt-4 max-w-[720px] text-[13px] leading-relaxed text-ink-600">
      {site.serviceArea.line}{" "}
      <Link
        href="/plan-your-visit/coming-from-outside-nagpur/"
        className="font-medium text-plum underline decoration-plum/30 underline-offset-4 hover:decoration-plum"
      >
        Plan a visit from outside Nagpur
      </Link>
    </p>
  );
}
