import Link from "next/link";
import {
  EyeIcon,
  KidneyIcon,
  FootIcon,
  HeartIcon,
  LabIcon,
  MapPinIcon,
  ArrowRightIcon,
} from "@/components/icons";

/**
 * Home page USP band, directly under the hero: in-house screening for all
 * diabetes complications (the tests named on /diabetes/complications-screening/)
 * and the region patients travel from (doctor's brief, 22 Dec 2026).
 * Factual wording only: states what is done in-house, no comparison with
 * other centres (NMC).
 */
const CHECKS = [
  { area: "Eyes", test: "Retinal photography", Icon: EyeIcon },
  { area: "Kidneys", test: "Urine albumin (UACR) and eGFR", Icon: KidneyIcon },
  { area: "Feet", test: "Nerve and circulation checks", Icon: FootIcon },
  { area: "Heart", test: "ECG, 2D Echo and TMT", Icon: HeartIcon },
  { area: "Liver", test: "Liver tests and fatty liver check", Icon: LabIcon },
] as const;

export function ScreeningBand({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="inhouse-screening" className={className}>
      <div className="relative overflow-hidden rounded-[28px] bg-indigo px-5 py-7 text-white sm:px-8 sm:py-9 lg:px-12 lg:py-11">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-28 size-[380px] rounded-full bg-[radial-gradient(closest-side,rgba(242,149,122,.35),transparent)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 size-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(142,90,131,.45),transparent)]"
        />

        {/* phone: heading, tests, link, then where patients come from;
            laptop: heading and region side by side, tests in one row */}
        <div className="relative flex flex-col lg:grid lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:gap-x-12">
          <div className="order-1 lg:col-start-1 lg:row-start-1">
            <p className="eyebrow !text-peach">In-house at Niramay</p>
            <h2
              id="inhouse-screening"
              className="mt-3 text-[26px] font-semibold leading-[1.2] tracking-[-0.01em] sm:text-[32px] lg:text-[36px]"
            >
              Screening for all diabetes complications, under one roof
            </h2>
            <p className="mt-3 max-w-[56ch] text-[15.5px] leading-relaxed text-white/80 sm:text-[17px]">
              Eyes, kidneys, feet, heart and liver are checked in-house at Niramay Diabetes and
              Heart Care Centre, and most of it is done in a single visit.
            </p>
          </div>

          <ul className="order-2 mt-6 divide-y divide-line overflow-hidden rounded-2xl bg-white sm:grid sm:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:bg-transparent lg:col-span-2 lg:row-start-2 lg:mt-9 lg:grid-cols-5">
            {CHECKS.map(({ area, test, Icon }) => (
              <li
                key={area}
                className="flex items-center gap-3 px-4 py-3 text-ink sm:items-start sm:rounded-2xl sm:bg-white sm:py-3.5 sm:shadow-[0_8px_24px_-12px_rgba(0,0,0,.35)]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum">
                  <Icon size={20} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-tight">{area}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-600 sm:mt-1 sm:text-[13px]">
                    {test}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className="order-3 lg:col-span-2 lg:row-start-3">
            <Link
              href="/diabetes/complications-screening/"
              className="mt-5 inline-flex items-center gap-2 text-[15px] font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white lg:mt-6"
            >
              What each test checks, and how often
              <ArrowRightIcon size={16} aria-hidden />
            </Link>
          </div>

          <div className="order-4 mt-6 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/[.06] p-4 lg:col-start-2 lg:row-start-1 lg:mt-0">
            <MapPinIcon size={20} className="mt-0.5 shrink-0 text-peach" aria-hidden />
            <p className="text-[14.5px] leading-relaxed text-white/85">
              Patients come to us from Nagpur, across Maharashtra and Madhya Pradesh, and the wider
              Central India region, including many with roots in Nagpur who now work in other
              cities.{" "}
              <Link
                href="/plan-your-visit/coming-from-outside-nagpur/"
                className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                Travelling from outside Nagpur?
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
