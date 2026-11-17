import { site } from "@/lib/site-config";
import { SITE_URL } from "@/lib/seo";
import type { AppointmentOutput } from "@/lib/forms/schemas";

/**
 * WhatsApp deep links. The pre-filled message is built from the current page
 * title (plan section 2.10): "Hello, I would like to book an appointment for
 * Thyroid Clinic." on a service page, a generic line elsewhere.
 */

/** pathname -> short page name used inside the WhatsApp message. */
const PAGE_NAMES: Record<string, string> = {
  "/": "Niramay Clinics",
  "/diabetes/": "Diabetes Care",
  "/diabetes/type-2-diabetes/": "Type 2 Diabetes",
  "/diabetes/type-1-diabetes/": "Type 1 Diabetes",
  "/diabetes/diabetes-in-pregnancy/": "Diabetes in Pregnancy",
  "/diabetes/complications-screening/": "Diabetes Complications Screening",
  "/diabetes/diabetes-care-programme/": "the Diabetes Care Programme",
  "/diabetes/prediabetes-risk-assessment/": "a Prediabetes Risk Assessment",
  "/thyroid-clinic/": "Thyroid Clinic",
  "/hypertension-clinic/": "Hypertension Clinic",
  "/nutrition-lifestyle-counselling/": "Nutrition and Lifestyle Counselling",
  "/preventive-health-check-ups/": "a Preventive Health Check-up",
  "/obesity/": "Obesity Care",
  "/obesity/weight-management-medicines/": "Weight-management Medicines",
  "/obesity/body-composition-sarcopenia/": "Body Composition Analysis",
  "/heart-care/": "Heart Care",
  "/heart-care/2d-echo/": "a 2D Echo",
  "/heart-care/ecg/": "an ECG",
  "/heart-care/tmt-stress-test/": "a TMT Stress Test",
  "/blooming-buds/": "Blooming Buds",
  "/blooming-buds/well-baby-clinic/": "the Well Baby Clinic",
  "/vaccination/": "Vaccinations",
  "/blooming-buds/adolescent-health/": "Adolescent Health",
  "/blooming-buds/teen-mental-health/": "Teen Counselling",
  "/blooming-buds/psychological-testing/": "Psychological Testing",
  "/blooming-buds/career-counselling/": "Career Counselling",
  "/blooming-buds/workshops/": "School Workshops",
  "/lab/": "the Laboratory",
  "/lab/home-sample-collection/": "Home Sample Collection",
  "/pharmacy/": "the Pharmacy",
  "/doctors/dr-ajay-kaduskar/": "Dr. Ajay Kaduskar",
  "/doctors/dr-prajakta-kaduskar/": "Dr. Prajakta Kaduskar",
  "/about/": "Niramay Clinics",
  "/contact/": "Niramay Clinics",
  "/plan-your-visit/": "a visit to Niramay Clinics",
  "/faqs/": "Niramay Clinics",
  "/health-library/": "Niramay Clinics",
  "/patient-rights/": "Niramay Clinics",
};

export function waMessageFor(pathname: string): string {
  const key = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const name = PAGE_NAMES[key] ?? PAGE_NAMES[pathname];
  if (name && name !== "Niramay Clinics")
    return `Hello, I would like to book an appointment for ${name}.`;
  return site.whatsappPrefill;
}

export function waLinkFor(pathname: string): string {
  return `${site.whatsapp.url}?text=${encodeURIComponent(waMessageFor(pathname))}`;
}

/* ------------------------------------------------------------------ */
/* Appointment-request message (booking form -> WhatsApp)              */
/* ------------------------------------------------------------------ */

const BOOKING_DOMAIN = new URL(SITE_URL).hostname;

const DOCTOR_NAMES: Record<AppointmentOutput["doctor"], string> = {
  "dr-ajay": "Dr. Ajay Kaduskar",
  "dr-prajakta": "Dr. Prajakta Kaduskar",
  "not-sure": "Not sure",
};

/**
 * Tidy a value for the WhatsApp message: collapse whitespace and line
 * breaks, drop the characters WhatsApp reads as formatting (* _ ~ `) so
 * nobody can break the layout, and cap free-text at 200 characters.
 */
function cleanValue(value: string): string {
  return value.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim().slice(0, 200);
}

/** YYYY-MM-DD -> "Thursday, 20 November 2026" (UTC so the weekday is exact). */
function bookingDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The pre-filled appointment message: one bold-labelled line per field in
 * form order, empty fields left out, agreement line for the consent box.
 */
export function bookingMessage(v: AppointmentOutput): string {
  const rows: [label: string, value: string | undefined][] = [
    ["Patient's full name", v.name],
    ["Mobile number", v.phone],
    ["Patient's age", `${v.ageValue} ${v.ageUnit}`],
    ["Which doctor?", DOCTOR_NAMES[v.doctor]],
    ["Reason for visit", v.reason],
    ["Preferred date", v.date ? bookingDate(v.date) : "Flexible"],
    ["Time of day", v.timeOfDay || undefined],
    ["City", v.city],
    [
      "I am a parent or guardian booking for a patient under 18",
      v.guardian ? "Yes" : undefined,
    ],
    ["Parent or guardian's name", v.guardianName],
  ];
  const lines = rows
    .filter((row): row is [string, string] => !!row[1] && !!row[1].trim())
    .map(([label, value]) => `*${label}:* ${cleanValue(value)}`)
    .join("\n");
  const message = [
    `Hello ${site.name}, I would like to request an appointment.`,
    "",
    lines,
    "",
    "I agree to be contacted about this appointment.",
    `Sent from ${BOOKING_DOMAIN}`,
  ].join("\n");
  return message.slice(0, 1500);
}

export function bookingWhatsappUrl(v: AppointmentOutput): string {
  return `${site.whatsapp.url}?text=${encodeURIComponent(bookingMessage(v))}`;
}
