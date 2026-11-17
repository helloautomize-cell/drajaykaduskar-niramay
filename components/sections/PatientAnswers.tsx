import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  SpecialistIcon,
  GlucoseDropIcon,
  PregnancyIcon,
  ScaleIcon,
  HeartIcon,
  BpCuffIcon,
  ThyroidIcon,
  NutritionPlateIcon,
  CheckupIcon,
  ArrowRightIcon,
  type IconComponent,
} from "@/components/icons";
import type { AnswerPage } from "@/lib/content/answers";

const GROUP_ICONS = {
  clinic: SpecialistIcon,
  diabetes: GlucoseDropIcon,
  pregnancy: PregnancyIcon,
  weight: ScaleIcon,
  heart: HeartIcon,
  bp: BpCuffIcon,
  thyroid: ThyroidIcon,
  nutrition: NutritionPlateIcon,
  checkups: CheckupIcon,
} as const;

/** Line icon for an answer topic group (site icon set, 1.75 stroke). */
export function AnswerGroupIcon({
  group,
  size = 20,
  className,
}: {
  group: string;
  size?: number;
  className?: string;
}) {
  // every icon in the set renders aria-hidden itself (decorative)
  const Icon = (GROUP_ICONS[group as keyof typeof GROUP_ICONS] ?? CheckupIcon) as IconComponent;
  return <Icon size={size} strokeWidth={1.75} className={className} />;
}

/**
 * "Patient answers" block for service pages, blog posts and doctor
 * profiles: 3 to 4 question-led answer pages relevant to this page.
 */
export function PatientAnswers({
  answers,
  heading = "Patient answers",
  className,
}: {
  answers: AnswerPage[];
  heading?: string;
  className?: string;
}) {
  if (!answers.length) return null;
  return (
    <section aria-labelledby="patient-answers" className={cn("mt-12", className)}>
      <h2 id="patient-answers" className="t-h4 text-ink">
        {heading}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {answers.map((a) => (
          <li key={a.slug}>
            <Link
              href={a.meta.url}
              className="flex h-full items-start gap-3 rounded-[14px] border border-line bg-white p-4 text-[15.5px] font-semibold leading-snug text-ink shadow-[var(--shadow-card)] transition-colors hover:border-plum/40 hover:text-plum"
            >
              <AnswerGroupIcon group={a.meta.group} size={20} className="mt-0.5 shrink-0 text-plum" />
              <span>{a.meta.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4">
        <Link
          href="/answers/"
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-plum underline decoration-plum/30 underline-offset-2 hover:decoration-plum"
        >
          All patient answers
          <ArrowRightIcon size={16} strokeWidth={1.75} aria-hidden />
        </Link>
      </p>
    </section>
  );
}
