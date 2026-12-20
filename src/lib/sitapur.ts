/**
 * Administrative geography of Sitapur district, Uttar Pradesh.
 * Source: District Sitapur (sitapur.nic.in) — 7 tehsils, 19 blocks, 11 urban local bodies.
 * Coordinates are approximate headquarters locations used for map centring.
 */

export interface Localized {
  en: string;
  hi: string;
}

export interface TehsilInfo {
  name: string;
  hi: string;
  lat: number;
  lng: number;
  blocks: string[];
  /** Assembly constituency (Vidhan Sabha) that covers most of the tehsil */
  constituency: Localized;
}

export interface TownInfo {
  name: string;
  hi: string;
  tehsil: string;
  /** NPP = Nagar Palika Parishad, NP = Nagar Panchayat */
  body: "NPP" | "NP";
  lat: number;
  lng: number;
}

export const DISTRICT = {
  name: "Sitapur",
  hi: "सीतापुर",
  state: "Uttar Pradesh",
  stateHi: "उत्तर प्रदेश",
  division: "Lucknow",
  lat: 27.5616,
  lng: 80.684,
  bounds: { minLat: 27.05, maxLat: 27.95, minLng: 80.25, maxLng: 81.45 },
  website: "https://sitapur.nic.in",
  collectoratePhone: "05862-242996",
  collectorateEmail: "dmsit@nic.in",
};

export const TEHSILS: TehsilInfo[] = [
  {
    name: "Sitapur",
    hi: "सीतापुर",
    lat: 27.5616,
    lng: 80.684,
    blocks: ["Khairabad", "Parsendi", "Hargaon"],
    constituency: { en: "Sitapur (AC 146)", hi: "सीतापुर (वि.स. 146)" },
  },
  {
    name: "Laharpur",
    hi: "लहरपुर",
    lat: 27.7111,
    lng: 80.903,
    blocks: ["Laharpur", "Behta"],
    constituency: { en: "Laharpur (AC 148)", hi: "लहरपुर (वि.स. 148)" },
  },
  {
    name: "Biswan",
    hi: "बिस्वां",
    lat: 27.4905,
    lng: 80.9954,
    blocks: ["Biswan", "Reusa", "Sakran"],
    constituency: { en: "Biswan (AC 149)", hi: "बिस्वां (वि.स. 149)" },
  },
  {
    name: "Mahmudabad",
    hi: "महमूदाबाद",
    lat: 27.2986,
    lng: 81.1251,
    blocks: ["Mahmudabad", "Pahala", "Rampur Mathura"],
    constituency: { en: "Mahmudabad (AC 151)", hi: "महमूदाबाद (वि.स. 151)" },
  },
  {
    name: "Sidhauli",
    hi: "सिधौली",
    lat: 27.2825,
    lng: 80.8356,
    blocks: ["Sidhauli", "Kasmanda"],
    constituency: { en: "Sidhauli (AC 152)", hi: "सिधौली (वि.स. 152)" },
  },
  {
    name: "Misrikh",
    hi: "मिश्रिख",
    lat: 27.4327,
    lng: 80.5315,
    blocks: ["Misrikh", "Machhrehta", "Gondlamau", "Ailiya"],
    constituency: { en: "Misrikh (AC 153)", hi: "मिश्रिख (वि.स. 153)" },
  },
  {
    name: "Maholi",
    hi: "महोली",
    lat: 27.6522,
    lng: 80.4754,
    blocks: ["Maholi", "Pisawan"],
    constituency: { en: "Maholi (AC 145)", hi: "महोली (वि.स. 145)" },
  },
];

export const TOWNS: TownInfo[] = [
  { name: "Sitapur", hi: "सीतापुर", tehsil: "Sitapur", body: "NPP", lat: 27.5616, lng: 80.684 },
  { name: "Khairabad", hi: "खैराबाद", tehsil: "Sitapur", body: "NPP", lat: 27.5301, lng: 80.7524 },
  { name: "Hargaon", hi: "हरगाओं", tehsil: "Sitapur", body: "NP", lat: 27.7683, lng: 80.7304 },
  { name: "Laharpur", hi: "लहरपुर", tehsil: "Laharpur", body: "NPP", lat: 27.7111, lng: 80.903 },
  { name: "Tambaur-cum-Ahmadabad", hi: "तम्बौर-ए-अहमदाबाद", tehsil: "Laharpur", body: "NP", lat: 27.7306, lng: 81.1582 },
  { name: "Biswan", hi: "बिस्वां", tehsil: "Biswan", body: "NPP", lat: 27.4905, lng: 80.9954 },
  { name: "Mahmudabad", hi: "महमूदाबाद", tehsil: "Mahmudabad", body: "NPP", lat: 27.2986, lng: 81.1251 },
  { name: "Paintepur", hi: "पैंतेपुर", tehsil: "Mahmudabad", body: "NP", lat: 27.2789, lng: 81.1808 },
  { name: "Sidhauli", hi: "सिधौली", tehsil: "Sidhauli", body: "NP", lat: 27.2825, lng: 80.8356 },
  { name: "Misrikh-cum-Neemsar", hi: "मिश्रिख-नीमसार", tehsil: "Misrikh", body: "NPP", lat: 27.4327, lng: 80.5315 },
  { name: "Maholi", hi: "महोली", tehsil: "Maholi", body: "NP", lat: 27.6522, lng: 80.4754 },
];

/** Hindi names of the 19 development blocks */
export const BLOCK_HI: Record<string, string> = {
  Ailiya: "ऐलिया",
  Behta: "बेहटा",
  Biswan: "बिस्वां",
  Gondlamau: "गोंदलामऊ",
  Hargaon: "हरगाओं",
  Kasmanda: "कसमंडा",
  Khairabad: "खैराबाद",
  Laharpur: "लहरपुर",
  Machhrehta: "मछरेहटा",
  Mahmudabad: "महमूदाबाद",
  Maholi: "महोली",
  Misrikh: "मिश्रिख",
  Pahala: "पहला",
  Parsendi: "परसेंडी",
  Pisawan: "पिसावां",
  "Rampur Mathura": "रामपुर मथुरा",
  Reusa: "रेउसा",
  Sakran: "सकरण",
  Sidhauli: "सिधौली",
};

/** Approximate block headquarters coordinates (falls back to the tehsil HQ). */
const BLOCK_COORDS: Record<string, { lat: number; lng: number }> = {
  Pisawan: { lat: 27.5878, lng: 80.4024 },
  Machhrehta: { lat: 27.42, lng: 80.644 },
  Gondlamau: { lat: 27.2805, lng: 80.6819 },
  Parsendi: { lat: 27.5785, lng: 80.8442 },
  Reusa: { lat: 27.5485, lng: 81.2174 },
  "Rampur Mathura": { lat: 27.3606, lng: 81.3186 },
  Kasmanda: { lat: 27.3639, lng: 80.865 },
};

export const TEHSIL_BY_NAME: Record<string, TehsilInfo> = Object.fromEntries(
  TEHSILS.map((t) => [t.name, t]),
);

export const TOWN_BY_NAME: Record<string, TownInfo> = Object.fromEntries(
  TOWNS.map((t) => [t.name, t]),
);

export const ALL_BLOCKS: string[] = TEHSILS.flatMap((t) => t.blocks);

export function blockTehsil(block: string): string | null {
  return TEHSILS.find((t) => t.blocks.includes(block))?.name ?? null;
}

export function blockCoords(block: string): { lat: number; lng: number } {
  const own = BLOCK_COORDS[block];
  if (own) return own;
  const tehsil = TEHSIL_BY_NAME[blockTehsil(block) ?? ""];
  if (tehsil) return { lat: tehsil.lat, lng: tehsil.lng };
  return { lat: DISTRICT.lat, lng: DISTRICT.lng };
}

export function tehsilLabel(name: string): Localized {
  const t = TEHSIL_BY_NAME[name];
  return { en: name, hi: t?.hi ?? name };
}

export function townLabel(name: string | null | undefined): Localized {
  if (!name) return { en: "", hi: "" };
  const t = TOWN_BY_NAME[name];
  return { en: name, hi: t?.hi ?? name };
}

export function blockLabel(name: string | null | undefined): Localized {
  if (!name) return { en: "", hi: "" };
  return { en: name, hi: BLOCK_HI[name] ?? name };
}

/** "Nagar Palika Parishad" / "Nagar Panchayat" for a given town. */
export function civicBody(town: string): Localized {
  const info = TOWN_BY_NAME[town];
  if (info?.body === "NPP") {
    return { en: "Nagar Palika Parishad", hi: "नगर पालिका परिषद" };
  }
  return { en: "Nagar Panchayat", hi: "नगर पंचायत" };
}
