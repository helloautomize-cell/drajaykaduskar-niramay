/**
 * Illustrated service badges. Source PNGs live in resources/images/ and are
 * processed to public/images/icons/services/<slug>-{256,512}.{png,webp}.
 * To point a service at a different badge later, change one line here.
 */
export const badgeAlt: Record<string, string> = {
  "diabetes-care": "Diabetes care icon",
  "diabetes-in-pregnancy": "Diabetes in pregnancy icon",
  "eye-screening": "Diabetic eye screening icon",
  thyroid: "Thyroid clinic icon",
  hypertension: "Hypertension clinic icon",
  "heart-care": "Heart care icon",
  "obesity-care": "Obesity and weight care icon",
  "body-composition": "Body composition analysis icon",
  nutrition: "Nutrition and lifestyle counselling icon",
  "health-checkup": "Preventive health check-up icon",
  "adolescent-health": "Adolescent health icon",
  "teen-counselling": "Teen counselling icon",
  "career-counselling": "Career counselling icon",
  "well-baby": "Well baby clinic icon",
  vaccination: "Vaccination icon",
  "diagnostic-lab": "Diagnostic laboratory icon",
  "home-sample-collection": "Home sample collection icon",
  pharmacy: "Pharmacy icon",
  "doctor-male": "Doctor icon",
  "doctor-female": "Doctor icon",
};

/** service page / UI slug -> badge slug */
export const serviceBadgeMap: Record<string, string> = {
  // Diabetes and heart
  diabetes: "diabetes-care",
  "type-2-diabetes": "diabetes-care",
  "type-1-diabetes": "diabetes-care", // no dedicated badge; reuses diabetes-care
  "diabetes-in-pregnancy": "diabetes-in-pregnancy",
  "complications-screening": "eye-screening",
  "diabetes-care-programme": "diabetes-care",
  "prediabetes-risk-assessment": "health-checkup",
  "thyroid-clinic": "thyroid",
  "hypertension-clinic": "hypertension",
  "nutrition-lifestyle-counselling": "nutrition",
  obesity: "obesity-care",
  "weight-management-medicines": "obesity-care",
  "body-composition-sarcopenia": "body-composition",
  "heart-care": "heart-care",
  "2d-echo": "heart-care",
  ecg: "heart-care",
  "tmt-stress-test": "heart-care",
  "preventive-health-check-ups": "health-checkup",
  // Blooming Buds
  "blooming-buds": "adolescent-health",
  "well-baby-clinic": "well-baby",
  vaccination: "vaccination",
  "adolescent-health": "adolescent-health",
  "teen-mental-health": "teen-counselling",
  "psychological-testing": "teen-counselling",
  "career-counselling": "career-counselling",
  workshops: "career-counselling",
  // Lab and pharmacy
  lab: "diagnostic-lab",
  "home-sample-collection": "home-sample-collection",
  pharmacy: "pharmacy",
  // Centre badges (About "two centres", mega menu headings only)
  "centre-diabetes-heart": "doctor-male",
  "centre-blooming-buds": "doctor-female",
};

export function badgeFor(serviceSlug: string): string {
  return serviceBadgeMap[serviceSlug] ?? "diabetes-care";
}

/**
 * Health Library post covers: all posts get the same designed cover (soft
 * gradient + badge) — never the video thumbnails, which carry other
 * channels' branding. Badge per post (design-polish spec):
 */
export const postBadgeMap: Record<string, string> = {
  "diabetes-myths-and-facts": "diabetes-care",
  "menstrual-hygiene-teenage-girls": "adolescent-health",
  "preparing-child-for-adolescence": "teen-counselling",
  "smart-love-parenting-teenagers": "well-baby",
  "self-esteem-teenagers-with-disabilities": "career-counselling",
  // Type 1 Diabetes cluster
  "type-1-diabetes-symptoms-insulin-treatment": "diabetes-care",
  "early-signs-type-1-diabetes-children": "well-baby",
  "diabetic-ketoacidosis-warning-signs": "diagnostic-lab",
  "insulin-pump-vs-injections-type-1-diabetes": "pharmacy",
  "managing-type-1-diabetes-at-school": "adolescent-health",
  "low-sugar-hypoglycaemia-type-1-diabetes": "nutrition",
  // Diabetes Complications cluster
  "diabetes-complications-eyes-feet-nerves": "health-checkup",
  "diabetic-retinopathy-yearly-retinal-screening": "eye-screening",
  "diabetic-foot-care-daily-checks-footwear": "diabetes-care",
  "diabetic-neuropathy-burning-feet-numbness": "diagnostic-lab",
  "diabetes-erectile-dysfunction": "heart-care",
  "frozen-shoulder-joint-stiffness-diabetes": "body-composition",
  "thyroid-disorders-hypothyroidism-hyperthyroidism": "thyroid",
  "tsh-t3-t4-thyroid-test-results": "diagnostic-lab",
  "hypothyroidism-weight-gain": "obesity-care",
  "how-to-take-thyroid-tablets-correctly": "pharmacy",
  "thyroid-problems-in-pregnancy": "diabetes-in-pregnancy",
  "thyroid-nodules-goitre-neck-lump": "thyroid",
  "high-blood-pressure-normal-range-causes-control": "hypertension",
  "how-to-measure-blood-pressure-at-home": "hypertension",
  "white-coat-hypertension": "doctor-male",
  "salt-blood-pressure-indian-diet": "nutrition",
  "stop-bp-medicines-when-normal": "pharmacy",
  "high-blood-pressure-young-adults": "heart-care",
  // Cholesterol and Heart Disease Prevention cluster
  "cholesterol-heart-disease-lipid-profile-prevention": "heart-care",
  "ldl-vs-hdl-cholesterol-lipid-profile": "diagnostic-lab",
  "statins-benefits-side-effects-myths": "pharmacy",
  "heart-attack-symptoms-women-diabetes": "diabetes-care",
  "chest-pain-heart-or-something-else": "doctor-male",
  "why-indians-get-heart-disease-younger": "health-checkup",
  // Childhood Vaccinations cluster
  "child-vaccination-schedule-india": "vaccination",
  "missed-vaccine-dose-catch-up-vaccination": "health-checkup",
  "fever-pain-after-vaccination-baby": "well-baby",
  "optional-vaccines-children-flu-typhoid-chickenpox": "pharmacy",
  "hpv-vaccine-girls-boys-right-age": "adolescent-health",
  "painless-vs-regular-vaccines": "doctor-female",
  // Newborn and Baby Growth cluster
  "baby-first-year-growth-milestones-feeding": "well-baby",
  "baby-development-milestones-month-by-month": "health-checkup",
  "starting-solid-foods-weaning-indian-baby": "nutrition",
  "newborn-jaundice-normal-treatment": "diagnostic-lab",
  "baby-weight-gain-growth-charts": "body-composition",
  "baby-colic-reflux-constipation": "doctor-female",
  // Teenage Health cluster
  "teenage-health-puberty-growth-nutrition": "adolescent-health",
  "early-delayed-puberty-signs": "doctor-male",
  "childhood-teen-obesity-causes-family-help": "obesity-care",
  "pcos-teenage-girls-signs-management": "teen-counselling",
  "anaemia-teenagers-india": "home-sample-collection",
  "acne-teenagers-causes-treatment": "pharmacy",
  // Teen Mental Health and Career Guidance cluster
  "child-teen-mental-health-counselling-testing": "teen-counselling",
  "anxiety-depression-teenagers-signs": "adolescent-health",
  "learning-disabilities-dyslexia-psychological-testing": "doctor-female",
  "adhd-children-symptoms-diagnosis-support": "doctor-male",
  "aptitude-test-career-counselling-after-class-10": "career-counselling",
  "exam-stress-students-coping-tips": "teen-counselling",
  // Preventive Health Check-ups and Lab Tests cluster
  "preventive-health-checkup-tests-by-age": "health-checkup",
  "fasting-before-blood-test-rules": "diagnostic-lab",
  "vitamin-d-b12-deficiency-symptoms-testing": "nutrition",
  "complete-blood-count-cbc-report-explained": "diagnostic-lab",
  "liver-kidney-function-tests-lft-kft": "home-sample-collection",
  "health-checkup-after-40-essential-tests": "heart-care",
};

export function postBadgeFor(slug: string): string {
  return postBadgeMap[slug] ?? "health-checkup";
}

/* ---- Services still sharing a badge (report to client; new PNG badges to
   be designed later — do not invent icons):
   - diabetes-care:      diabetes, type-2-diabetes, type-1-diabetes,
                         diabetes-care-programme   (cards re-ordered so they
                         are never adjacent)
   - heart-care:         heart-care, 2d-echo, ecg, tmt-stress-test
                         (all four in the Heart tab — cannot be separated)
   - obesity-care:       obesity, weight-management-medicines
                         (separated by body-composition in the carousel)
   - health-checkup:     prediabetes-risk-assessment, preventive-health-check-ups
                         (in different groups — never adjacent)
   - adolescent-health:  blooming-buds, adolescent-health   (separated)
   - teen-counselling:   teen-mental-health, psychological-testing (separated)
   - career-counselling: career-counselling, workshops       (separated)
*/


successfully downloaded text file (SHA: d41a6a65fcf2934d0e5bd7fbd66b0e4d319ceaed)
successfully downloaded text file (SHA: 7a8b969983b14292f0c8e2424b48295b7685b020)