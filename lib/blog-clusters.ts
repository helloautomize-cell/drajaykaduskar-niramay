/**
 * The content clusters of the doctor-written Health Library series.
 * Each cluster has one pillar article and a set of support articles; the
 * blog index groups posts by cluster (pillar first) and post breadcrumbs
 * include the cluster as the middle crumb.
 */
export interface BlogCluster {
  n: number;
  name: string;
  /** slug of the pillar article that opens the cluster */
  pillar: string;
}

export const BLOG_CLUSTERS: BlogCluster[] = [
  { n: 1, name: "Type 2 Diabetes", pillar: "type-2-diabetes-symptoms-diagnosis-management" },
  { n: 2, name: "Prediabetes", pillar: "prediabetes-hba1c-blood-sugar-symptoms-prevention" },
  { n: 3, name: "Diabetes Diet for Indians", pillar: "diabetes-diet-for-indians" },
  { n: 4, name: "GLP-1 in India", pillar: "glp-1-diabetes-weight-loss-india-price-results-side-effects" },
  { n: 5, name: "Technology and Evolution of GLP-1", pillar: "technology-evolution-glp-1-drugs" },
  { n: 6, name: "Diabesity", pillar: "diabetes-and-obesity-diabesity-guide" },
  { n: 7, name: "GLP-1 Medicines", pillar: "glp-1-medicines-diabetes-weight-loss" },
  { n: 8, name: "Continuous Glucose Monitoring", pillar: "continuous-glucose-monitoring-cgm-guide" },
  { n: 9, name: "Gestational Diabetes", pillar: "gestational-diabetes-gdm-testing-blood-sugar-targets-diet-insulin-postpartum-care" },
  { n: 10, name: "Metabolic Syndrome and Cardiometabolic Health", pillar: "metabolic-syndrome-fatty-liver-diabetes-heart-kidney-connection" },
  { n: 11, name: "Type 1 Diabetes", pillar: "type-1-diabetes-symptoms-insulin-treatment" },
  { n: 12, name: "Diabetes Complications", pillar: "diabetes-complications-eyes-feet-nerves" },
  { n: 13, name: "Thyroid Disorders", pillar: "thyroid-disorders-hypothyroidism-hyperthyroidism" },
  { n: 14, name: "High Blood Pressure", pillar: "high-blood-pressure-normal-range-causes-control" },
  { n: 15, name: "Cholesterol and Heart Disease Prevention", pillar: "cholesterol-heart-disease-lipid-profile-prevention" },
  { n: 16, name: "Childhood Vaccinations", pillar: "child-vaccination-schedule-india" },
  { n: 17, name: "Newborn and Baby Growth", pillar: "baby-first-year-growth-milestones-feeding" },
  { n: 18, name: "Teenage Health", pillar: "teenage-health-puberty-growth-nutrition" },
  { n: 19, name: "Teen Mental Health and Career Guidance", pillar: "child-teen-mental-health-counselling-testing" },
  { n: 20, name: "Preventive Health Check-ups and Lab Tests", pillar: "preventive-health-checkup-tests-by-age" },
];

export const clusterFor = (n: number | string | undefined): BlogCluster | undefined =>
  BLOG_CLUSTERS.find((c) => c.n === Number(n));


successfully downloaded text file (SHA: c9b9d5c9ea75e53bd7dc73cfdb0d8132ae731564)
successfully downloaded text file (SHA: 79f3376cde3ac2125d5989e02028e46ad9f0964b)