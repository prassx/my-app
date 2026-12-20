import type { Localized } from "./sitapur";

export type Lang = "en" | "hi";
export const loc = (s: Localized, lang: Lang): string => s[lang];

export type CategoryId =
  | "road"
  | "garbage"
  | "pipeline"
  | "drain"
  | "waterlogging"
  | "streetlight"
  | "electricity"
  | "handpump"
  | "encroachment"
  | "stray-cattle"
  | "tree"
  | "mosquito"
  | "traffic"
  | "other";

export type SeverityId = "low" | "medium" | "high" | "critical";
export type StatusId = "pending" | "acknowledged" | "in_progress" | "resolved" | "rejected";
export type DepartmentId =
  | "npp"
  | "panchayat"
  | "jal"
  | "pwd"
  | "nhai"
  | "uppcl"
  | "health"
  | "revenue"
  | "animal"
  | "forest"
  | "police"
  | "district";

export type RoadKind = "local" | "district" | "national";

export interface CategoryInfo {
  id: CategoryId;
  icon: string;
  label: Localized;
  hint: Localized;
  /** Typical deadline (hours) for a "medium" severity complaint, urban / rural */
  sla: { urban: number; rural: number };
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: "road",
    icon: "construction",
    label: { en: "Broken road / potholes", hi: "टूटी सड़क / गड्ढे" },
    hint: {
      en: "Potholes, damaged road surface, broken culvert or footpath",
      hi: "गड्ढे, क्षतिग्रस्त सड़क, टूटी पुलिया या फुटपाथ",
    },
    sla: { urban: 168, rural: 240 },
  },
  {
    id: "garbage",
    icon: "trash-2",
    label: { en: "Garbage not collected", hi: "कचरा / सफाई न होना" },
    hint: {
      en: "Waste heap, overflowing dustbin, no door-to-door pickup",
      hi: "कचरे का ढेर, ओवरफ्लो डस्टबिन, घर-घर कचरा न उठना",
    },
    sla: { urban: 24, rural: 48 },
  },
  {
    id: "pipeline",
    icon: "droplets",
    label: { en: "Water pipeline problem", hi: "पाइपलाइन की समस्या" },
    hint: {
      en: "Leaking pipeline, no water supply, dirty or low-pressure water",
      hi: "पाइपलाइन लीक, पानी न आना, गंदा या कम प्रेशर का पानी",
    },
    sla: { urban: 72, rural: 120 },
  },
  {
    id: "drain",
    icon: "waves",
    label: { en: "Blocked drain / sewer", hi: "नाली / सीवर जाम" },
    hint: {
      en: "Overflowing or choked drain, open manhole, sewage on road",
      hi: "नाली ओवरफ्लो या जाम, खुला मैनहोल, सड़क पर सीवर का पानी",
    },
    sla: { urban: 48, rural: 72 },
  },
  {
    id: "waterlogging",
    icon: "droplet",
    label: { en: "Waterlogging / flooding", hi: "जलभराव / बाढ़" },
    hint: {
      en: "Rain water filling the road, colony or market, embankment breach",
      hi: "सड़क, कॉलोनी या बाज़ार में पानी भरना, तटबंध टूटना",
    },
    sla: { urban: 24, rural: 24 },
  },
  {
    id: "streetlight",
    icon: "lightbulb",
    label: { en: "Street light not working", hi: "स्ट्रीट लाइट खराब" },
    hint: {
      en: "Lights off, broken pole or damaged lamp, dark stretch",
      hi: "लाइट बंद, खंभा टूटा या लैंप खराब, अंधेरा रास्ता",
    },
    sla: { urban: 72, rural: 120 },
  },
  {
    id: "electricity",
    icon: "zap",
    label: { en: "Electricity hazard", hi: "बिजली की समस्या" },
    hint: {
      en: "Loose or hanging wire, sparking transformer, long power cut",
      hi: "झूलता तार, ट्रांसफॉर्मर में स्पार्किंग, लंबी बिजली कटौती",
    },
    sla: { urban: 24, rural: 24 },
  },
  {
    id: "handpump",
    icon: "pump",
    label: { en: "Handpump broken", hi: "हैंडपंप खराब" },
    hint: {
      en: "No water, broken handle, polluted water from handpump",
      hi: "पानी न निकलना, हैंडल टूटा, गंदा पानी",
    },
    sla: { urban: 120, rural: 120 },
  },
  {
    id: "encroachment",
    icon: "ban",
    label: { en: "Encroachment", hi: "अतिक्रमण" },
    hint: {
      en: "Illegal occupation of road, footpath or public land",
      hi: "सड़क, फुटपाथ या सरकारी ज़मीन पर कब्ज़ा",
    },
    sla: { urban: 168, rural: 168 },
  },
  {
    id: "stray-cattle",
    icon: "cattle",
    label: { en: "Stray cattle", hi: "आवारा पशु" },
    hint: {
      en: "Stray cows or bulls on the road, cattle shed nuisance",
      hi: "सड़क पर आवारा गाय/सांड, पशु बाड़े की समस्या",
    },
    sla: { urban: 48, rural: 48 },
  },
  {
    id: "tree",
    icon: "tree-pine",
    label: { en: "Fallen / dangerous tree", hi: "गिरा हुआ / खतरनाक पेड़" },
    hint: {
      en: "Tree fallen on road or wire, leaning tree about to fall",
      hi: "सड़क या तार पर गिरा पेड़, झुका हुआ खतरनाक पेड़",
    },
    sla: { urban: 12, rural: 12 },
  },
  {
    id: "mosquito",
    icon: "bug",
    label: { en: "Mosquito / no fogging", hi: "मच्छर / फॉगिंग न होना" },
    hint: {
      en: "Mosquito breeding, no fogging or spraying in the ward",
      hi: "मच्छरों का प्रकोप, वार्ड में फॉगिंग या छिड़काव न होना",
    },
    sla: { urban: 72, rural: 72 },
  },
  {
    id: "traffic",
    icon: "traffic-cone",
    label: { en: "Traffic / road safety", hi: "ट्रैफिक / सड़क सुरक्षा" },
    hint: {
      en: "Broken signal, missing signboard, blind spot, repeated jams",
      hi: "खराब सिग्नल, बोर्ड न होना, दुर्घटना-स्थल, बार-बार जाम",
    },
    sla: { urban: 24, rural: 24 },
  },
  {
    id: "other",
    icon: "circle-help",
    label: { en: "Other civic issue", hi: "अन्य नागरिक समस्या" },
    hint: {
      en: "Anything else that needs a government department",
      hi: "कोई अन्य समस्या जिसमें सरकारी विभाग की ज़रूरत हो",
    },
    sla: { urban: 168, rural: 168 },
  },
];

export const CATEGORY_BY_ID: Record<CategoryId, CategoryInfo> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryInfo>;

export interface SeverityInfo {
  id: SeverityId;
  label: Localized;
  hint: Localized;
  multiplier: number;
  weight: number;
}

export const SEVERITIES: SeverityInfo[] = [
  {
    id: "low",
    label: { en: "Low", hi: "कम" },
    hint: { en: "Inconvenient but not urgent", hi: "असुविधा है पर तुरंत ज़रूरी नहीं" },
    multiplier: 1.5,
    weight: 10,
  },
  {
    id: "medium",
    label: { en: "Medium", hi: "मध्यम" },
    hint: { en: "Affects daily life", hi: "रोज़मर्रा पर असर" },
    multiplier: 1,
    weight: 20,
  },
  {
    id: "high",
    label: { en: "High", hi: "गंभीर" },
    hint: { en: "Risk of accident or illness", hi: "दुर्घटना या बीमारी का खतरा" },
    multiplier: 0.67,
    weight: 35,
  },
  {
    id: "critical",
    label: { en: "Critical", hi: "अति-गंभीर" },
    hint: {
      en: "Immediate danger to life or property",
      hi: "जान या संपत्ति के लिए तुरंत खतरा",
    },
    multiplier: 0.34,
    weight: 50,
  },
];

export const SEVERITY_BY_ID = Object.fromEntries(SEVERITIES.map((s) => [s.id, s])) as Record<
  SeverityId,
  SeverityInfo
>;

export interface StatusInfo {
  id: StatusId;
  label: Localized;
  /** short stamp text */
  stamp: Localized;
}

export const STATUSES: StatusInfo[] = [
  {
    id: "pending",
    label: { en: "Reported — waiting for action", hi: "दर्ज — कार्यवाही की प्रतीक्षा" },
    stamp: { en: "Reported", hi: "दर्ज" },
  },
  {
    id: "acknowledged",
    label: { en: "Acknowledged by department", hi: "विभाग द्वारा स्वीकार" },
    stamp: { en: "Acknowledged", hi: "स्वीकार" },
  },
  {
    id: "in_progress",
    label: { en: "Work in progress", hi: "कार्य प्रगति पर" },
    stamp: { en: "In progress", hi: "प्रगति पर" },
  },
  {
    id: "resolved",
    label: { en: "Resolved", hi: "निस्तारित" },
    stamp: { en: "Resolved", hi: "निस्तारित" },
  },
  {
    id: "rejected",
    label: { en: "Closed — not actionable", hi: "बंद — कार्यवाही योग्य नहीं" },
    stamp: { en: "Closed", hi: "बंद" },
  },
];

export const STATUS_BY_ID = Object.fromEntries(STATUSES.map((s) => [s.id, s])) as Record<
  StatusId,
  StatusInfo
>;

export const OPEN_STATUSES: StatusId[] = ["pending", "acknowledged", "in_progress"];

export interface DepartmentInfo {
  id: DepartmentId;
  short: string;
  name: Localized;
  /** what this department handles */
  scope: Localized;
  helplines: { label: Localized; number: string }[];
  portals: { label: Localized; url: string }[];
}

export const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: "npp",
    short: "NPP",
    name: {
      en: "Nagar Palika Parishad / Nagar Panchayat",
      hi: "नगर पालिका परिषद / नगर पंचायत",
    },
    scope: {
      en: "Garbage, drains, town roads, street lights, water supply inside town limits",
      hi: "शहर की सीमा में कचरा, नाली, सड़क, स्ट्रीट लाइट, जल आपूर्ति",
    },
    helplines: [
      { label: { en: "e-NagarSewa helpline", hi: "ई-नगरसेवा हेल्पलाइन" }, number: "1533" },
      { label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" },
    ],
    portals: [
      { label: { en: "e-NagarSewa UP", hi: "ई-नगरसेवा उ.प्र." }, url: "https://e-nagarsewaup.gov.in" },
    ],
  },
  {
    id: "panchayat",
    short: "PR",
    name: { en: "Panchayati Raj (Gram / Kshetra / Zila Panchayat)", hi: "पंचायती राज (ग्राम / क्षेत्र / ज़िला पंचायत)" },
    scope: {
      en: "Village sanitation, link roads, handpumps, street lights in rural areas",
      hi: "गाँव में सफाई, संपर्क मार्ग, हैंडपंप, स्ट्रीट लाइट",
    },
    helplines: [{ label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" }],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "jal",
    short: "JAL",
    name: { en: "UP Jal Nigam / Jal Sansthan", hi: "उ.प्र. जल निगम / जल संस्थान" },
    scope: {
      en: "Drinking water pipelines, sewerage, handpumps, water quality",
      hi: "पेयजल पाइपलाइन, सीवरेज, हैंडपंप, पानी की गुणवत्ता",
    },
    helplines: [
      { label: { en: "Jal Samadhan", hi: "जल समाधान" }, number: "1800-121-2164" },
      { label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" },
    ],
    portals: [
      { label: { en: "UP Jal Nigam", hi: "उ.प्र. जल निगम" }, url: "http://jn.upsdc.gov.in" },
    ],
  },
  {
    id: "pwd",
    short: "PWD",
    name: { en: "Public Works Department (PWD)", hi: "लोक निर्माण विभाग (पी.डब्ल्यू.डी.)" },
    scope: {
      en: "District roads, state highways, bridges and culverts outside town limits",
      hi: "ज़िला सड़कें, राज्य मार्ग, पुल एवं पुलिया (शहर सीमा से बाहर)",
    },
    helplines: [{ label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" }],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "nhai",
    short: "NHAI",
    name: { en: "National Highways Authority of India (NHAI)", hi: "भारतीय राष्ट्रीय राजमार्ग प्राधिकरण (NHAI)" },
    scope: {
      en: "National Highway carriageway, service lanes, highway drains and toll plaza",
      hi: "राष्ट्रीय राजमार्ग, सर्विस लेन, हाईवे नाली और टोल प्लाज़ा",
    },
    helplines: [{ label: { en: "NHAI helpline", hi: "NHAI हेल्पलाइन" }, number: "1033" }],
    portals: [
      { label: { en: "PGPortal (Govt. of India)", hi: "पीजी पोर्टल (भारत सरकार)" }, url: "https://pgportal.gov.in" },
    ],
  },
  {
    id: "uppcl",
    short: "UPPCL",
    name: { en: "UPPCL — Madhyanchal Vidyut Vitran Nigam (MVVNL)", hi: "उ.प्र. पावर कॉर्पोरेशन — मध्यांचल विद्युत वितरण निगम" },
    scope: {
      en: "Electricity supply, transformers, loose wires, poles and meters",
      hi: "बिजली आपूर्ति, ट्रांसफॉर्मर, झूलते तार, खंभे और मीटर",
    },
    helplines: [
      { label: { en: "Electricity complaint", hi: "बिजली शिकायत" }, number: "1912" },
      { label: { en: "Toll free", hi: "टोल फ्री" }, number: "1800-180-0440" },
    ],
    portals: [{ label: { en: "UPPCL", hi: "उ.प्र. पावर कॉर्पोरेशन" }, url: "https://uppcl.org/uppcl/en" }],
  },
  {
    id: "health",
    short: "HEALTH",
    name: { en: "Health Department (CMO / District Malaria Officer)", hi: "स्वास्थ्य विभाग (सीएमओ / ज़िला मलेरिया अधिकारी)" },
    scope: {
      en: "Fogging, spraying, disease outbreaks, public health hazards",
      hi: "फॉगिंग, छिड़काव, बीमारी फैलना, जन-स्वास्थ्य संबंधी खतरे",
    },
    helplines: [
      { label: { en: "Health helpline", hi: "स्वास्थ्य हेल्पलाइन" }, number: "104" },
      { label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" },
    ],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "revenue",
    short: "REV",
    name: { en: "Revenue Department (Tehsildar / SDM)", hi: "राजस्व विभाग (तहसीलदार / एसडीएम)" },
    scope: {
      en: "Encroachment, waterlogging and flood relief, land and public order at tehsil level",
      hi: "अतिक्रमण, जलभराव व बाढ़ राहत, भूमि और तहसील स्तर की व्यवस्था",
    },
    helplines: [{ label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" }],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "animal",
    short: "AH",
    name: { en: "Animal Husbandry Department", hi: "पशुपालन विभाग" },
    scope: {
      en: "Stray cattle in rural areas, cattle vaccination, animal disease",
      hi: "ग्रामीण क्षेत्र में आवारा पशु, टीकाकरण, पशु रोग",
    },
    helplines: [{ label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" }],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "forest",
    short: "FOREST",
    name: { en: "Forest Department (Social Forestry)", hi: "वन विभाग (सामाजिक वानिकी)" },
    scope: {
      en: "Fallen or dangerous trees, roadside plantation",
      hi: "गिरे या खतरनाक पेड़, सड़क किनारे वृक्षारोपण",
    },
    helplines: [{ label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" }],
    portals: [
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
  {
    id: "police",
    short: "TRAFFIC",
    name: { en: "Traffic Police (SP Office, Sitapur)", hi: "यातायात पुलिस (एसपी कार्यालय, सीतापुर)" },
    scope: {
      en: "Traffic signals, road safety, jams and accident-prone spots",
      hi: "ट्रैफिक सिग्नल, सड़क सुरक्षा, जाम और दुर्घटना-स्थल",
    },
    helplines: [{ label: { en: "Police emergency", hi: "पुलिस आपातकालीन" }, number: "112" }],
    portals: [
      { label: { en: "UP Police", hi: "उ.प्र. पुलिस" }, url: "https://uppolice.gov.in" },
    ],
  },
  {
    id: "district",
    short: "DM",
    name: { en: "District Administration (Collectorate, Sitapur)", hi: "ज़िला प्रशासन (कलेक्ट्रेट, सीतापुर)" },
    scope: {
      en: "Any civic issue that does not clearly belong to one department",
      hi: "ऐसी समस्या जो स्पष्ट रूप से किसी एक विभाग की न हो",
    },
    helplines: [
      { label: { en: "CM Helpline", hi: "मुख्यमंत्री हेल्पलाइन" }, number: "1076" },
      { label: { en: "Collectorate, Sitapur", hi: "कलेक्ट्रेट, सीतापुर" }, number: "05862-242996" },
    ],
    portals: [
      { label: { en: "District Sitapur (official)", hi: "ज़िला सीतापुर (आधिकारिक)" }, url: "https://sitapur.nic.in" },
      { label: { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र." }, url: "https://jansunwai.up.nic.in" },
    ],
  },
];

export const DEPARTMENT_BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d])) as Record<
  DepartmentId,
  DepartmentInfo
>;

export const isCategory = (v: unknown): v is CategoryId =>
  typeof v === "string" && v in CATEGORY_BY_ID;
export const isSeverity = (v: unknown): v is SeverityId =>
  typeof v === "string" && v in SEVERITY_BY_ID;
export const isStatus = (v: unknown): v is StatusId =>
  typeof v === "string" && v in STATUS_BY_ID;
export const isDepartment = (v: unknown): v is DepartmentId =>
  typeof v === "string" && v in DEPARTMENT_BY_ID;
