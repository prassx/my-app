/**
 * Auto-routing engine.
 *
 * Given what is wrong (category) and where it is (urban town / rural block, tehsil),
 * this decides WHICH government office owns the complaint, by WHEN it must be fixed,
 * and WHO it escalates to if the deadline is missed. It is a pure function so it can
 * run both on the server (authoritative) and in the browser (live preview).
 */
import { blockLabel, civicBody, tehsilLabel, townLabel, type Localized } from "./sitapur";
import {
  CATEGORY_BY_ID,
  DEPARTMENT_BY_ID,
  SEVERITY_BY_ID,
  type CategoryId,
  type DepartmentId,
  type RoadKind,
  type SeverityId,
} from "./taxonomy";

export interface RouteInput {
  category: CategoryId;
  severity: SeverityId;
  areaType: "urban" | "rural";
  tehsil: string;
  town?: string | null;
  block?: string | null;
  roadKind?: RoadKind;
}

export interface LadderStep {
  role: Localized;
  office: Localized;
  /** hours after the complaint was filed at which this level takes over */
  afterHours: number;
}

export interface Assignment {
  department: DepartmentId;
  /** office that owns the complaint */
  office: Localized;
  /** first point of contact */
  firstOfficer: Localized;
  /** offices copied in, so the complaint is not bounced between departments */
  cc: Localized[];
  slaHours: number;
  ladder: LadderStep[];
  helplines: { label: Localized; number: string }[];
  portals: { label: Localized; url: string }[];
  note: Localized;
}

interface Core {
  department: DepartmentId;
  office: Localized;
  firstOfficer: Localized;
  cc: Localized[];
  ladder: LadderStep[];
  note: Localized;
}

const R = {
  sanitary: { en: "Sanitary Inspector (Swachhata Cell)", hi: "सैनिटरी इंस्पेक्टर (स्वच्छता प्रकोष्ठ)" },
  jeCivil: { en: "Junior Engineer (Civil)", hi: "कनिष्ठ अभियंता (सिविल)" },
  jeElec: { en: "Junior Engineer (Electrical / Street Light)", hi: "कनिष्ठ अभियंता (विद्युत / स्ट्रीट लाइट)" },
  cattleStaff: { en: "Cattle-catching staff / Sanitary Inspector", hi: "पशु पकड़ने वाली टीम / सैनिटरी इंस्पेक्टर" },
  eo: { en: "Executive Officer", hi: "अधिशासी अधिकारी" },
  gpSecretary: { en: "Gram Panchayat Secretary", hi: "ग्राम पंचायत सचिव" },
  bdo: { en: "Block Development Officer (BDO)", hi: "खंड विकास अधिकारी (बीडीओ)" },
  cdo: { en: "Chief Development Officer (CDO)", hi: "मुख्य विकास अधिकारी (सीडीओ)" },
  sdm: { en: "Sub-Divisional Magistrate (SDM)", hi: "उप जिलाधिकारी (एसडीएम)" },
  tehsildar: { en: "Tehsildar", hi: "तहसीलदार" },
  adm: { en: "Additional District Magistrate (ADM)", hi: "अपर जिलाधिकारी (एडीएम)" },
  dm: { en: "District Magistrate (DM)", hi: "जिलाधिकारी (डीएम)" },
  jeJal: { en: "Junior Engineer, UP Jal Nigam", hi: "कनिष्ठ अभियंता, उ.प्र. जल निगम" },
  eeJal: { en: "Executive Engineer, UP Jal Nigam", hi: "अधिशासी अभियंता, उ.प्र. जल निगम" },
  seJal: { en: "Superintending Engineer, UP Jal Nigam", hi: "अधीक्षण अभियंता, उ.प्र. जल निगम" },
  jePwd: { en: "Junior Engineer (Civil), PWD", hi: "कनिष्ठ अभियंता (सिविल), पी.डब्ल्यू.डी." },
  eePwd: { en: "Executive Engineer, PWD Division", hi: "अधिशासी अभियंता, पी.डब्ल्यू.डी. खंड" },
  sePwd: { en: "Superintending Engineer, PWD", hi: "अधीक्षण अभियंता, पी.डब्ल्यू.डी." },
  pdNhai: { en: "Project Director, NHAI Project Implementation Unit", hi: "परियोजना निदेशक, NHAI परियोजना क्रियान्वयन इकाई" },
  roNhai: { en: "Regional Officer, NHAI (Lucknow)", hi: "क्षेत्रीय अधिकारी, NHAI (लखनऊ)" },
  cgmNhai: { en: "Chief General Manager (Technical), NHAI", hi: "मुख्य महाप्रबंधक (तकनीकी), NHAI" },
  jePower: { en: "Junior Engineer (Sub-station), MVVNL", hi: "कनिष्ठ अभियंता (सब-स्टेशन), MVVNL" },
  sdoPower: { en: "Sub-Divisional Officer (SDO), MVVNL", hi: "उप-मंडल अधिकारी (एसडीओ), MVVNL" },
  xenPower: { en: "Executive Engineer (XEN), MVVNL", hi: "अधिशासी अभियंता (एक्सईएन), MVVNL" },
  sePower: { en: "Superintending Engineer (SE), MVVNL", hi: "अधीक्षण अभियंता (एसई), MVVNL" },
  malaria: { en: "District Malaria Officer / MOIC, CHC", hi: "ज़िला मलेरिया अधिकारी / प्रभारी चिकित्साधिकारी" },
  cmo: { en: "Chief Medical Officer (CMO), Sitapur", hi: "मुख्य चिकित्साधिकारी (सीएमओ), सीतापुर" },
  adHealth: { en: "Additional Director (Health), Lucknow Division", hi: "अपर निदेशक (स्वास्थ्य), लखनऊ मंडल" },
  baho: { en: "Block Animal Husbandry Officer", hi: "खंड पशुपालन अधिकारी" },
  daho: { en: "District Animal Husbandry Officer (DAHO)", hi: "ज़िला पशुपालन अधिकारी (डीएएचओ)" },
  dirAnimal: { en: "Director, Animal Husbandry, UP", hi: "निदेशक, पशुपालन, उ.प्र." },
  rangeForest: { en: "Range Officer, Social Forestry", hi: "क्षेत्रीय वन अधिकारी, सामाजिक वानिकी" },
  dfo: { en: "Divisional Forest Officer (DFO), Sitapur", hi: "प्रभागीय वन अधिकारी (डीएफओ), सीतापुर" },
  cf: { en: "Conservator of Forests, Lucknow Circle", hi: "वन संरक्षक, लखनऊ वृत्त" },
  trafficInspector: { en: "Traffic Inspector / Circle Officer (Traffic)", hi: "यातायात निरीक्षक / क्षेत्राधिकारी (यातायात)" },
  aspTraffic: { en: "Additional Superintendent of Police (Traffic)", hi: "अपर पुलिस अधीक्षक (यातायात)" },
  sp: { en: "Superintendent of Police (SP), Sitapur", hi: "पुलिस अधीक्षक (एसपी), सीतापुर" },
  grievance: { en: "District Grievance Redressal Officer", hi: "ज़िला शिकायत निवारण अधिकारी" },
  chiefSecy: { en: "Chief Secretary, UP (via Jansunwai 1076)", hi: "मुख्य सचिव, उ.प्र. (जनसुनवाई 1076 द्वारा)" },
} satisfies Record<string, Localized>;

const O = {
  collectorate: { en: "Collectorate, Sitapur", hi: "कलेक्ट्रेट, सीतापुर" },
  vikasBhawan: { en: "Vikas Bhawan, Sitapur", hi: "विकास भवन, सीतापुर" },
  spOffice: { en: "SP Office, Sitapur", hi: "एसपी कार्यालय, सीतापुर" },
  cmOffice: { en: "Chief Minister's Office, Lucknow", hi: "मुख्यमंत्री कार्यालय, लखनऊ" },
  jalNigam: { en: "UP Jal Nigam, Sitapur", hi: "उ.प्र. जल निगम, सीतापुर" },
  pwd: { en: "PWD, Sitapur", hi: "पी.डब्ल्यू.डी., सीतापुर" },
  nhai: { en: "NHAI (National Highway)", hi: "NHAI (राष्ट्रीय राजमार्ग)" },
  nhaiRo: { en: "NHAI Regional Office, Lucknow", hi: "NHAI क्षेत्रीय कार्यालय, लखनऊ" },
  nhaiHq: { en: "NHAI Headquarters, New Delhi", hi: "NHAI मुख्यालय, नई दिल्ली" },
  mvvnl: { en: "MVVNL (UPPCL), Sitapur", hi: "MVVNL (UPPCL), सीतापुर" },
  cmoOffice: { en: "CMO Office, Sitapur", hi: "सीएमओ कार्यालय, सीतापुर" },
  healthDir: { en: "Directorate of Health, Lucknow", hi: "स्वास्थ्य निदेशालय, लखनऊ" },
  animalDir: { en: "Animal Husbandry Directorate, Lucknow", hi: "पशुपालन निदेशालय, लखनऊ" },
  forestOffice: { en: "Forest Department, Sitapur", hi: "वन विभाग, सीतापुर" },
  cfOffice: { en: "Lucknow Forest Circle", hi: "लखनऊ वन वृत्त" },
  dahoOffice: { en: "DAHO Office, Sitapur", hi: "डीएएचओ कार्यालय, सीतापुर" },
  animalDept: { en: "Animal Husbandry Department", hi: "पशुपालन विभाग" },
} satisfies Record<string, Localized>;

export function computeSlaHours(
  category: CategoryId,
  severity: SeverityId,
  areaType: "urban" | "rural",
  roadKind?: RoadKind,
): number {
  const cat = CATEGORY_BY_ID[category];
  let base = areaType === "urban" ? cat.sla.urban : cat.sla.rural;
  if (category === "road" && roadKind === "national") base = 168;
  const multiplier = SEVERITY_BY_ID[severity].multiplier;
  return Math.max(4, Math.round(base * multiplier));
}

function buildLadder(
  first: { role: Localized; office: Localized },
  higher: { role: Localized; office: Localized }[],
  slaHours: number,
): LadderStep[] {
  return [first, ...higher].map((step, i) => ({
    role: step.role,
    office: step.office,
    afterHours: i === 0 ? 0 : slaHours * i,
  }));
}

export function routeComplaint(input: RouteInput): Assignment {
  const isUrban = input.areaType === "urban";
  const tehsil = tehsilLabel(input.tehsil);
  const town = townLabel(input.town);
  const body = civicBody(input.town ?? "");
  const block = blockLabel(input.block);
  const roadKind: RoadKind = input.roadKind ?? "local";
  const slaHours = computeSlaHours(input.category, input.severity, input.areaType, roadKind);

  const urbanOffice: Localized = { en: `${body.en}, ${town.en}`, hi: `${body.hi}, ${town.hi}` };
  const ruralOffice: Localized = {
    en: `Gram Panchayat, ${block.en} block`,
    hi: `ग्राम पंचायत, ${block.hi} ब्लॉक`,
  };
  const tehsilOffice: Localized = { en: `Tehsil ${tehsil.en}`, hi: `तहसील ${tehsil.hi}` };
  const blockOffice: Localized = {
    en: `Block Development Office, ${block.en}`,
    hi: `खंड विकास कार्यालय, ${block.hi}`,
  };
  const localAuthority: Localized = isUrban ? body : { en: "Gram Panchayat", hi: "ग्राम पंचायत" };

  const sdmStep = { role: R.sdm, office: tehsilOffice };
  const dmStep = { role: R.dm, office: O.collectorate };

  const urbanNpp = (officer: Localized, note: Localized, cc: Localized[] = []): Core => ({
    department: "npp",
    office: urbanOffice,
    firstOfficer: officer,
    cc,
    ladder: buildLadder(
      { role: officer, office: urbanOffice },
      [{ role: R.eo, office: urbanOffice }, sdmStep, dmStep],
      slaHours,
    ),
    note,
  });

  const ruralPanchayat = (officer: Localized, note: Localized, cc: Localized[] = []): Core => ({
    department: "panchayat",
    office: ruralOffice,
    firstOfficer: officer,
    cc,
    ladder: buildLadder(
      { role: officer, office: ruralOffice },
      [{ role: R.bdo, office: blockOffice }, sdmStep, { role: R.cdo, office: O.vikasBhawan }],
      slaHours,
    ),
    note,
  });

  let core: Core;

  switch (input.category) {
    case "road": {
      if (roadKind === "national") {
        core = {
          department: "nhai",
          office: O.nhai,
          firstOfficer: R.pdNhai,
          cc: [localAuthority, { en: "PWD (State Highway stretches)", hi: "पी.डब्ल्यू.डी. (राज्य मार्ग खंड)" }],
          ladder: buildLadder(
            { role: R.pdNhai, office: O.nhai },
            [
              { role: R.roNhai, office: O.nhaiRo },
              { role: R.cgmNhai, office: O.nhaiHq },
            ],
            slaHours,
          ),
          note: {
            en: "National Highways are maintained by NHAI. The local body and PWD are copied so that the complaint is not bounced between offices.",
            hi: "राष्ट्रीय राजमार्ग NHAI द्वारा बनाए जाते हैं। स्थानीय निकाय और पी.डब्ल्यू.डी. को भी सूचित किया जाता है ताकि शिकायत दर-दर न भटके।",
          },
        };
      } else if (roadKind === "district") {
        core = {
          department: "pwd",
          office: O.pwd,
          firstOfficer: R.jePwd,
          cc: [localAuthority],
          ladder: buildLadder(
            { role: R.jePwd, office: O.pwd },
            [{ role: R.eePwd, office: O.pwd }, { role: R.sePwd, office: O.pwd }, dmStep],
            slaHours,
          ),
          note: {
            en: "District and State roads are maintained by the PWD division; the local body is copied.",
            hi: "ज़िला और राज्य मार्ग पी.डब्ल्यू.डी. खंड बनाता है; स्थानीय निकाय को भी सूचना दी जाती है।",
          },
        };
      } else if (isUrban) {
        core = urbanNpp(
          R.jeCivil,
          {
            en: "Roads inside the town limits are maintained by the town body (Nagar Palika / Nagar Panchayat).",
            hi: "शहर की सीमा के भीतर की सड़कें नगर पालिका / नगर पंचायत बनाता है।",
          },
          [{ en: "PWD (if it is a PWD road)", hi: "पी.डब्ल्यू.डी. (यदि सड़क पी.डब्ल्यू.डी. की है)" }],
        );
      } else {
        core = ruralPanchayat(
          R.gpSecretary,
          {
            en: "Village link roads belong to the Gram Panchayat. PWD is copied in case the stretch is a PWD road, so the work is not delayed over jurisdiction.",
            hi: "गाँव की संपर्क सड़क ग्राम पंचायत की होती है। यदि हिस्सा पी.डब्ल्यू.डी. का है तो उसे भी चिह्नित किया जाता है, ताकि अधिकार-क्षेत्र के विवाद में काम न रुके।",
          },
          [O.pwd],
        );
      }
      break;
    }
    case "garbage": {
      core = isUrban
        ? urbanNpp(R.sanitary, {
            en: "Garbage pickup inside town limits is the duty of the Sanitary Inspector of the town body.",
            hi: "शहर में कचरा उठाना नगर निकाय के सैनिटरी इंस्पेक्टर की ज़िम्मेदारी है।",
          })
        : ruralPanchayat(R.gpSecretary, {
            en: "In villages, waste management is handled by the Gram Panchayat under the Block Development Officer.",
            hi: "गाँव में कचरा प्रबंधन खंड विकास अधिकारी के अधीन ग्राम पंचायत करती है।",
          });
      break;
    }
    case "pipeline": {
      const office: Localized = isUrban
        ? { en: `Jal Nigam / Jalkal, ${town.en}`, hi: `जल निगम / जलकल, ${town.hi}` }
        : O.jalNigam;
      core = {
        department: "jal",
        office,
        firstOfficer: R.jeJal,
        cc: [localAuthority],
        ladder: buildLadder(
          { role: R.jeJal, office },
          [{ role: R.eeJal, office: O.jalNigam }, { role: R.seJal, office: O.jalNigam }, dmStep],
          slaHours,
        ),
        note: {
          en: "Drinking water pipelines and sewerage are maintained by UP Jal Nigam / Jal Sansthan. Call Jal Samadhan 1800-121-2164 for an immediate leak complaint.",
          hi: "पेयजल पाइपलाइन और सीवरेज उ.प्र. जल निगम / जल संस्थान देखता है। तुरंत लीक की शिकायत के लिए जल समाधान 1800-121-2164 पर कॉल करें।",
        },
      };
      break;
    }
    case "handpump": {
      core = {
        department: "jal",
        office: O.jalNigam,
        firstOfficer: R.jeJal,
        cc: [localAuthority],
        ladder: buildLadder(
          { role: R.jeJal, office: O.jalNigam },
          [{ role: R.eeJal, office: O.jalNigam }, { role: R.seJal, office: O.jalNigam }, dmStep],
          slaHours,
        ),
        note: {
          en: "Handpumps are repaired by UP Jal Nigam. The Gram Panchayat is copied for quick access to the spot.",
          hi: "हैंडपंप की मरम्मत उ.प्र. जल निगम करता है। स्थल तक पहुँच के लिए ग्राम पंचायत को भी सूचित किया जाता है।",
        },
      };
      break;
    }
    case "drain": {
      core = isUrban
        ? urbanNpp(
            R.jeCivil,
            {
              en: "Drains inside the town are cleaned by the town body. If it is a sewer line, Jal Nigam is copied.",
              hi: "शहर की नालियाँ नगर निकाय साफ़ करता है। सीवर लाइन होने पर जल निगम को भी सूचना दी जाती है।",
            },
            [O.jalNigam],
          )
        : ruralPanchayat(R.gpSecretary, {
            en: "Village drains are the responsibility of the Gram Panchayat.",
            hi: "गाँव की नालियों की ज़िम्मेदारी ग्राम पंचायत की है।",
          });
      break;
    }
    case "waterlogging": {
      core = {
        department: "revenue",
        office: tehsilOffice,
        firstOfficer: R.tehsildar,
        cc: [localAuthority, O.pwd],
        ladder: buildLadder(
          { role: R.tehsildar, office: tehsilOffice },
          [sdmStep, { role: R.adm, office: O.collectorate }, dmStep],
          slaHours,
        ),
        note: {
          en: "Waterlogging and flood relief are coordinated by the Tehsildar / SDM of the tehsil. The local body and PWD are copied for pumping and drain work.",
          hi: "जलभराव और बाढ़ राहत का समन्वय तहसील के तहसीलदार / एसडीएम करते हैं। पंपिंग और नाली कार्य के लिए स्थानीय निकाय व पी.डब्ल्यू.डी. को सूचित किया जाता है।",
        },
      };
      break;
    }
    case "streetlight": {
      core = isUrban
        ? urbanNpp(
            R.jeElec,
            {
              en: "Street lights inside the town are maintained by the town body; MVVNL is copied for feeder or meter faults.",
              hi: "शहर की स्ट्रीट लाइट नगर निकाय देखता है; फीडर या मीटर की खराबी के लिए MVVNL को सूचित किया जाता है।",
            },
            [O.mvvnl],
          )
        : ruralPanchayat(
            R.gpSecretary,
            {
              en: "Village street lights are maintained by the Gram Panchayat; MVVNL is copied for supply faults.",
              hi: "गाँव की स्ट्रीट लाइट ग्राम पंचायत देखती है; बिजली आपूर्ति की खराबी के लिए MVVNL को सूचित किया जाता है।",
            },
            [O.mvvnl],
          );
      break;
    }
    case "electricity": {
      const office: Localized = {
        en: `MVVNL sub-station, ${tehsil.en}`,
        hi: `MVVNL सब-स्टेशन, ${tehsil.hi}`,
      };
      core = {
        department: "uppcl",
        office,
        firstOfficer: R.jePower,
        cc: [localAuthority],
        ladder: buildLadder(
          { role: R.jePower, office },
          [
            { role: R.sdoPower, office: O.mvvnl },
            { role: R.xenPower, office: O.mvvnl },
            { role: R.sePower, office: O.mvvnl },
          ],
          slaHours,
        ),
        note: {
          en: "Electricity supply and wires are handled by MVVNL (UPPCL). For a live wire or fire, call 1912 or 112 immediately.",
          hi: "बिजली आपूर्ति और तार MVVNL (UPPCL) देखता है। खुला तार या आग होने पर तुरंत 1912 या 112 पर कॉल करें।",
        },
      };
      break;
    }
    case "encroachment": {
      core = {
        department: "revenue",
        office: tehsilOffice,
        firstOfficer: R.tehsildar,
        cc: [localAuthority],
        ladder: buildLadder(
          { role: R.tehsildar, office: tehsilOffice },
          [sdmStep, { role: R.adm, office: O.collectorate }, dmStep],
          slaHours,
        ),
        note: {
          en: "Removal of encroachment is ordered by the Tehsildar / SDM. The local body is copied for enforcement support.",
          hi: "अतिक्रमण हटाने का आदेश तहसीलदार / एसडीएम देते हैं। कार्यवाही में सहयोग के लिए स्थानीय निकाय को सूचित किया जाता है।",
        },
      };
      break;
    }
    case "stray-cattle": {
      if (isUrban) {
        core = urbanNpp(
          R.cattleStaff,
          {
            en: "Stray cattle in town areas are caught by the town body's cattle-catching team; the Animal Husbandry department is copied.",
            hi: "शहर में आवारा पशु पकड़ने का काम नगर निकाय की टीम करती है; पशुपालन विभाग को भी सूचना दी जाती है।",
          },
          [O.animalDept],
        );
      } else {
        const office: Localized = {
          en: `Animal Husbandry, ${block.en} block`,
          hi: `पशुपालन, ${block.hi} ब्लॉक`,
        };
        core = {
          department: "animal",
          office,
          firstOfficer: R.baho,
          cc: [localAuthority],
          ladder: buildLadder(
            { role: R.baho, office },
            [{ role: R.daho, office: O.dahoOffice }, { role: R.dirAnimal, office: O.animalDir }, dmStep],
            slaHours,
          ),
          note: {
            en: "Stray cattle in villages are handled by the Block Animal Husbandry Officer with the Gram Panchayat.",
            hi: "गाँव में आवारा पशुओं का काम खंड पशुपालन अधिकारी ग्राम पंचायत के साथ करते हैं।",
          },
        };
      }
      break;
    }
    case "tree": {
      const office: Localized = {
        en: `Social Forestry Range, ${tehsil.en}`,
        hi: `सामाजिक वानिकी रेंज, ${tehsil.hi}`,
      };
      core = {
        department: "forest",
        office,
        firstOfficer: R.rangeForest,
        cc: [localAuthority, O.pwd, O.mvvnl],
        ladder: buildLadder(
          { role: R.rangeForest, office },
          [{ role: R.dfo, office: O.forestOffice }, { role: R.cf, office: O.cfOffice }, dmStep],
          slaHours,
        ),
        note: {
          en: "Fallen or dangerous trees are cleared by the Forest Department. MVVNL is copied because the tree may be touching wires.",
          hi: "गिरे या खतरनाक पेड़ वन विभाग हटाता है। पेड़ के तारों को छूने की संभावना के कारण MVVNL को भी सूचना दी जाता है।",
        },
      };
      break;
    }
    case "mosquito": {
      const office: Localized = isUrban
        ? { en: `Health Cell, ${body.en}, ${town.en}`, hi: `स्वास्थ्य प्रकोष्ठ, ${body.hi}, ${town.hi}` }
        : { en: `Community Health Centre, ${block.en}`, hi: `सामुदायिक स्वास्थ्य केंद्र, ${block.hi}` };
      core = {
        department: "health",
        office,
        firstOfficer: R.malaria,
        cc: [localAuthority],
        ladder: buildLadder(
          { role: R.malaria, office },
          [{ role: R.cmo, office: O.cmoOffice }, { role: R.adHealth, office: O.healthDir }, dmStep],
          slaHours,
        ),
        note: {
          en: "Fogging and anti-larval spraying are done by the Health Department with the local body.",
          hi: "फॉगिंग और छिड़काव स्वास्थ्य विभाग स्थानीय निकाय के साथ करता है।",
        },
      };
      break;
    }
    case "traffic": {
      core = {
        department: "police",
        office: O.spOffice,
        firstOfficer: R.trafficInspector,
        cc: [localAuthority, O.pwd],
        ladder: buildLadder(
          { role: R.trafficInspector, office: O.spOffice },
          [{ role: R.aspTraffic, office: O.spOffice }, { role: R.sp, office: O.spOffice }, dmStep],
          slaHours,
        ),
        note: {
          en: "Traffic signals and road-safety enforcement are with the Traffic Police. PWD and the local body are copied for signboards and road repairs.",
          hi: "ट्रैफिक सिग्नल और सड़क सुरक्षा यातायात पुलिस के अधीन है। बोर्ड और सड़क मरम्मत के लिए पी.डब्ल्यू.डी. व स्थानीय निकाय को सूचित किया जाता है।",
        },
      };
      break;
    }
    default: {
      core = {
        department: "district",
        office: O.collectorate,
        firstOfficer: R.grievance,
        cc: [tehsilOffice, localAuthority],
        ladder: buildLadder(
          { role: R.grievance, office: O.collectorate },
          [{ role: R.adm, office: O.collectorate }, dmStep, { role: R.chiefSecy, office: O.cmOffice }],
          slaHours,
        ),
        note: {
          en: "This complaint does not clearly belong to one department, so it goes to the District Grievance Cell at the Collectorate for allotment.",
          hi: "यह शिकायत स्पष्ट रूप से किसी एक विभाग की नहीं है, इसलिए आवंटन के लिए कलेक्ट्रेट के ज़िला शिकायत प्रकोष्ठ को भेजी जाती है।",
        },
      };
    }
  }

  const dept = DEPARTMENT_BY_ID[core.department];
  return {
    ...core,
    slaHours,
    helplines: dept.helplines,
    portals: dept.portals,
  };
}

/** Human-readable office + first officer for an already-stored complaint. */
export function describeAssignment(input: RouteInput & { department: DepartmentId }): Assignment {
  const base = routeComplaint(input);
  if (base.department === input.department) return base;

  // The complaint was re-routed by an official desk: describe the new department.
  const dept = DEPARTMENT_BY_ID[input.department];
  const tehsil = tehsilLabel(input.tehsil);
  const town = townLabel(input.town);
  const body = civicBody(input.town ?? "");
  const block = blockLabel(input.block);
  const tehsilOffice: Localized = { en: `Tehsil ${tehsil.en}`, hi: `तहसील ${tehsil.hi}` };
  const dmStep = { role: R.dm, office: O.collectorate };
  const sdmStep = { role: R.sdm, office: tehsilOffice };
  const office: Localized =
    input.department === "npp"
      ? { en: `${body.en}, ${town.en}`, hi: `${body.hi}, ${town.hi}` }
      : input.department === "panchayat"
        ? { en: `Gram Panchayat, ${block.en} block`, hi: `ग्राम पंचायत, ${block.hi} ब्लॉक` }
        : { en: `${dept.name.en}, Sitapur`, hi: `${dept.name.hi}, सीतापुर` };
  const firstOfficer: Localized = {
    en: `Nodal Officer, ${dept.short}`,
    hi: `नोडल अधिकारी, ${dept.short}`,
  };
  return {
    ...base,
    department: input.department,
    office,
    firstOfficer,
    cc: [],
    ladder: buildLadder(
      { role: firstOfficer, office },
      [{ role: R.sdm, office: tehsilOffice }, sdmStep, dmStep],
      base.slaHours,
    ),
    helplines: dept.helplines,
    portals: dept.portals,
    note: {
      en: `Re-routed to ${dept.name.en} by the official desk.`,
      hi: `अधिकारी डेस्क द्वारा ${dept.name.hi} को भेजा गया।`,
    },
  };
}
