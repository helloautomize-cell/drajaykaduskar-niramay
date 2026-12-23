// Wider catchment approved by Dr. Ajay V. Kaduskar on 23 Dec 2026 (56 places,
// "Niramay Clinics: proposed service area for Dr. Ajay's approval"). He will
// review it in more detail later, so this is the ONE place to edit: schema
// areaServed and llms.txt read from here. The outstation page copy
// (resources/content/patient-info/coming-from-outside-nagpur.md) lists the
// same places in prose, so change it there too.
// Nearby towns within ~100 km stay in site.serviceArea (site-config.ts).

export type ServicePlace = { name: string; district: string };
export type ServiceRegion = {
  key: string;
  label: string;
  state: "Maharashtra" | "Madhya Pradesh";
  places: ServicePlace[];
};

export const serviceRegions: ServiceRegion[] = [
  {
    key: "vidarbha",
    label: "Vidarbha",
    state: "Maharashtra",
    places: [
      { name: "Nagpur", district: "Nagpur" },
      { name: "Kamptee", district: "Nagpur" },
      { name: "Ramtek", district: "Nagpur" },
      { name: "Katol", district: "Nagpur" },
      { name: "Umred", district: "Nagpur" },
      { name: "Wardha", district: "Wardha" },
      { name: "Hinganghat", district: "Wardha" },
      { name: "Bhandara", district: "Bhandara" },
      { name: "Tumsar", district: "Bhandara" },
      { name: "Gondia", district: "Gondia" },
      { name: "Chandrapur", district: "Chandrapur" },
      { name: "Ballarpur", district: "Chandrapur" },
      { name: "Gadchiroli", district: "Gadchiroli" },
      { name: "Amravati", district: "Amravati" },
      { name: "Achalpur", district: "Amravati" },
      { name: "Yavatmal", district: "Yavatmal" },
      { name: "Pusad", district: "Yavatmal" },
      { name: "Wani", district: "Yavatmal" },
      { name: "Akola", district: "Akola" },
      { name: "Washim", district: "Washim" },
      { name: "Buldhana", district: "Buldhana" },
      { name: "Khamgaon", district: "Buldhana" },
    ],
  },
  {
    key: "maharashtra",
    label: "the rest of Maharashtra",
    state: "Maharashtra",
    places: [
      { name: "Mumbai", district: "Mumbai" },
      { name: "Pune", district: "Pune" },
      { name: "Thane", district: "Thane" },
      { name: "Nashik", district: "Nashik" },
      { name: "Chhatrapati Sambhajinagar", district: "Chhatrapati Sambhajinagar" },
      { name: "Nanded", district: "Nanded" },
      { name: "Jalgaon", district: "Jalgaon" },
      { name: "Kolhapur", district: "Kolhapur" },
      { name: "Solapur", district: "Solapur" },
      { name: "Latur", district: "Latur" },
      { name: "Ahilyanagar", district: "Ahilyanagar" },
    ],
  },
  {
    key: "east-mp",
    label: "eastern and central Madhya Pradesh",
    state: "Madhya Pradesh",
    places: [
      { name: "Chhindwara", district: "Chhindwara" },
      { name: "Pandhurna", district: "Pandhurna" },
      { name: "Sausar", district: "Pandhurna" },
      { name: "Seoni", district: "Seoni" },
      { name: "Balaghat", district: "Balaghat" },
      { name: "Mandla", district: "Mandla" },
      { name: "Jabalpur", district: "Jabalpur" },
      { name: "Katni", district: "Katni" },
      { name: "Betul", district: "Betul" },
      { name: "Multai", district: "Betul" },
      { name: "Narmadapuram", district: "Narmadapuram" },
      { name: "Itarsi", district: "Narmadapuram" },
      { name: "Narsinghpur", district: "Narsinghpur" },
      { name: "Damoh", district: "Damoh" },
      { name: "Sagar", district: "Sagar" },
      { name: "Dindori", district: "Dindori" },
      { name: "Shahdol", district: "Shahdol" },
      { name: "Rewa", district: "Rewa" },
      { name: "Satna", district: "Satna" },
    ],
  },
  {
    key: "mp",
    label: "the rest of Madhya Pradesh",
    state: "Madhya Pradesh",
    places: [
      { name: "Bhopal", district: "Bhopal" },
      { name: "Indore", district: "Indore" },
      { name: "Gwalior", district: "Gwalior" },
      { name: "Ujjain", district: "Ujjain" },
    ],
  },
];

export const allServicePlaces = serviceRegions.flatMap((r) =>
  r.places.map((p) => ({ ...p, state: r.state, region: r.key }))
);

/** "A, B, C and D" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export const regionByKey = (key: string) => serviceRegions.find((r) => r.key === key)!;
