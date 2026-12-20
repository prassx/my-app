import { count } from "drizzle-orm";
import { db, pool } from "./index";
import { reportUpdates, reports } from "./schema";
import { routeComplaint } from "@/lib/routing";
import type { CategoryId, RoadKind, SeverityId, StatusId } from "@/lib/taxonomy";

/**
 * Creates the tables if they are missing and loads the demo complaints the first
 * time the app runs. This keeps the app self-healing: a fresh database is ready
 * on the very first request without any manual step.
 */

const DDL = `
CREATE TABLE IF NOT EXISTS reports (
  id serial PRIMARY KEY,
  tracking_code varchar(32) NOT NULL CONSTRAINT reports_tracking_code_unique UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  category varchar(40) NOT NULL,
  severity varchar(16) NOT NULL DEFAULT 'medium',
  area_type varchar(12) NOT NULL,
  tehsil varchar(40) NOT NULL,
  block varchar(40),
  town varchar(60),
  locality text NOT NULL,
  latitude double precision,
  longitude double precision,
  photo_url text NOT NULL,
  resolution_photo_url text,
  reporter_name varchar(80),
  reporter_phone varchar(20),
  is_anonymous boolean NOT NULL DEFAULT false,
  status varchar(20) NOT NULL DEFAULT 'pending',
  department varchar(40) NOT NULL,
  office_label text NOT NULL,
  officer_designation text NOT NULL,
  sla_hours integer NOT NULL,
  due_at timestamptz NOT NULL,
  acknowledged_at timestamptz,
  started_at timestamptz,
  resolved_at timestamptz,
  resolution_note text,
  assigned_to varchar(120),
  escalated_at timestamptz,
  escalation_note text,
  rejected_reason text,
  votes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reports_status_idx ON reports (status);
CREATE INDEX IF NOT EXISTS reports_department_idx ON reports (department);
CREATE INDEX IF NOT EXISTS reports_tehsil_idx ON reports (tehsil);
CREATE INDEX IF NOT EXISTS reports_created_idx ON reports (created_at);

CREATE TABLE IF NOT EXISTS report_updates (
  id serial PRIMARY KEY,
  report_id integer NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  kind varchar(24) NOT NULL,
  status varchar(20),
  note text,
  actor varchar(140) NOT NULL,
  actor_role varchar(24) NOT NULL,
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS report_updates_report_idx ON report_updates (report_id);

CREATE TABLE IF NOT EXISTS report_votes (
  id serial PRIMARY KEY,
  report_id integer NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  voter_key varchar(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS report_votes_unique_idx ON report_votes (report_id, voter_key);

CREATE TABLE IF NOT EXISTS photos (
  id serial PRIMARY KEY,
  mime_type varchar(60) NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

interface SeedReport {
  title: string;
  description: string;
  category: CategoryId;
  severity: SeverityId;
  areaType: "urban" | "rural";
  tehsil: string;
  town?: string;
  block?: string;
  locality: string;
  lat: number;
  lng: number;
  photo: string;
  status: StatusId;
  hoursAgo: number;
  votes: number;
  reporter: string;
  roadKind?: RoadKind;
  assignedTo?: string;
  ackAfterH?: number;
  ackNote?: string;
  startAfterH?: number;
  startNote?: string;
  resolvedAfterH?: number;
  resolutionNote?: string;
  resolutionPhoto?: string;
}

const SEED: SeedReport[] = [
  {
    title: "Deep potholes on Lalbagh Road near Ilasiya Park",
    description:
      "The road surface has broken into deep potholes over the last 40 metres. Two-wheelers skid every evening and school children fall on the way to school. The patchwork done last year has come off again.",
    category: "road",
    severity: "high",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Sitapur",
    locality: "Lalbagh Road, near Ilasiya Park",
    lat: 27.5665,
    lng: 80.679,
    photo: "/seed/road-potholes.jpg",
    status: "pending",
    hoursAgo: 150,
    votes: 34,
    reporter: "Rohit Verma",
    roadKind: "local",
  },
  {
    title: "Garbage heap near the bus stand, Biswan",
    description:
      "Waste from the vegetable market is being dumped next to the bus stand wall. It has not been picked up for four days and the smell is unbearable for passengers and shopkeepers.",
    category: "garbage",
    severity: "medium",
    areaType: "urban",
    tehsil: "Biswan",
    town: "Biswan",
    locality: "Bus Stand Road, Biswan",
    lat: 27.4915,
    lng: 80.996,
    photo: "/seed/garbage-dump.jpg",
    status: "acknowledged",
    hoursAgo: 14,
    votes: 19,
    reporter: "Sushila Devi",
    assignedTo: "Sanitary Inspector, NPP Biswan",
    ackAfterH: 5,
    ackNote: "Complaint acknowledged. The sanitation vehicle is scheduled for this lane tomorrow morning.",
  },
  {
    title: "Drinking water pipeline burst near the Naimisharanya crossing",
    description:
      "A main supply line has burst. Clean water has been flowing onto the road for two days and the whole ward is without drinking water supply.",
    category: "pipeline",
    severity: "critical",
    areaType: "urban",
    tehsil: "Misrikh",
    town: "Misrikh-cum-Neemsar",
    locality: "Naimisharanya road crossing, Misrikh",
    lat: 27.4335,
    lng: 80.53,
    photo: "/seed/pipeline-leak.jpg",
    status: "in_progress",
    hoursAgo: 9,
    votes: 41,
    reporter: "Anil Mishra",
    assignedTo: "JE R. K. Shukla, Jal Nigam",
    ackAfterH: 1,
    ackNote: "Acknowledged by the Junior Engineer. Valve closed to stop water loss.",
    startAfterH: 3,
    startNote: "Trench opened and the cracked pipe section identified. Replacement joint is being fitted.",
  },
  {
    title: "Overflowing drain in Khairabad main market",
    description:
      "The roadside drain is choked with plastic and silt. Dirty water is entering the shops and the lane has become slippery.",
    category: "drain",
    severity: "medium",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Khairabad",
    locality: "Main Market, Khairabad",
    lat: 27.5295,
    lng: 80.753,
    photo: "/seed/drain-overflow.jpg",
    status: "pending",
    hoursAgo: 58,
    votes: 12,
    reporter: "Mohd. Irfan",
  },
  {
    title: "Street lights off on Station Road, Laharpur",
    description:
      "Eight poles in a row have been dark since last week. Women and students avoid this stretch after 7 pm.",
    category: "streetlight",
    severity: "medium",
    areaType: "urban",
    tehsil: "Laharpur",
    town: "Laharpur",
    locality: "Station Road, Laharpur",
    lat: 27.712,
    lng: 80.904,
    photo: "/seed/streetlight-broken.jpg",
    status: "resolved",
    hoursAgo: 96,
    votes: 23,
    reporter: "Neha Gupta",
    assignedTo: "JE (Electrical), NPP Laharpur",
    ackAfterH: 6,
    ackNote: "Acknowledged. Faulty feeder cable suspected.",
    startAfterH: 20,
    startNote: "Feeder cable replaced and lamp heads checked.",
    resolvedAfterH: 44,
    resolutionNote:
      "All eight lamp heads were replaced and the feeder cable was repaired. Lights were checked on site at 8 pm.",
  },
  {
    title: "Market street under knee-deep water, Mahmudabad",
    description:
      "After two hours of rain the main market road is flooded. Water has entered more than 30 shops and is not draining out.",
    category: "waterlogging",
    severity: "critical",
    areaType: "urban",
    tehsil: "Mahmudabad",
    town: "Mahmudabad",
    locality: "Main Market, Mahmudabad",
    lat: 27.299,
    lng: 81.1245,
    photo: "/seed/waterlogging.jpg",
    status: "pending",
    hoursAgo: 5,
    votes: 28,
    reporter: "Saurabh Singh",
  },
  {
    title: "Loose wire hanging from the transformer pole, Sidhauli",
    description:
      "A cable from the transformer pole has snapped and is hanging at head height. Children play near it every afternoon.",
    category: "electricity",
    severity: "critical",
    areaType: "urban",
    tehsil: "Sidhauli",
    town: "Sidhauli",
    locality: "Near the sub-station, Sidhauli",
    lat: 27.283,
    lng: 80.836,
    photo: "/seed/electric-wires.jpg",
    status: "in_progress",
    hoursAgo: 3,
    votes: 37,
    reporter: "Pooja Kashyap",
    assignedTo: "SDO, MVVNL Sidhauli",
    ackAfterH: 0.5,
    ackNote: "Acknowledged. Line staff sent to the spot.",
    startAfterH: 1,
    startNote: "Supply shut down for 40 minutes and the broken cable is being re-strung.",
  },
  {
    title: "Handpump broken near the primary school, Pisawan",
    description:
      "The handpump has not worked for ten days. Families are fetching water from a far well and the school has no drinking water.",
    category: "handpump",
    severity: "medium",
    areaType: "rural",
    tehsil: "Maholi",
    block: "Pisawan",
    locality: "Near Primary School, Pisawan",
    lat: 27.588,
    lng: 80.4025,
    photo: "/seed/handpump-broken.jpg",
    status: "pending",
    hoursAgo: 140,
    votes: 16,
    reporter: "Ramsevak",
  },
  {
    title: "Village link road damaged near Machhrehta",
    description:
      "Tractor traffic has broken the link road. The culvert is cracked and the road is unsafe for the school bus.",
    category: "road",
    severity: "medium",
    areaType: "rural",
    tehsil: "Misrikh",
    block: "Machhrehta",
    locality: "Link road to Rampur village, Machhrehta block",
    lat: 27.421,
    lng: 80.645,
    photo: "/seed/village-road.jpg",
    status: "acknowledged",
    hoursAgo: 60,
    votes: 21,
    reporter: "Harish Chandra",
    roadKind: "local",
    assignedTo: "BDO, Machhrehta",
    ackAfterH: 22,
    ackNote: "Acknowledged by the Block Development Officer. Estimate prepared for repair.",
  },
  {
    title: "Waste dumped near the village pond, Kasmanda",
    description:
      "People are throwing plastic and household waste into the pond used for bathing. The panchayat dustbin is not being emptied.",
    category: "garbage",
    severity: "medium",
    areaType: "rural",
    tehsil: "Sidhauli",
    block: "Kasmanda",
    locality: "Pond near Kasmanda village",
    lat: 27.364,
    lng: 80.865,
    photo: "/seed/garbage-dump.jpg",
    status: "pending",
    hoursAgo: 20,
    votes: 9,
    reporter: "Geeta Devi",
  },
  {
    title: "Encroachment on the main road, Hargaon",
    description:
      "A shop has extended onto the road with a tin shed, leaving no space for pedestrians and rickshaws. The road is jammed every evening.",
    category: "encroachment",
    severity: "medium",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Hargaon",
    locality: "Main Road, Hargaon",
    lat: 27.7685,
    lng: 80.7305,
    photo: "/seed/encroachment.jpg",
    status: "pending",
    hoursAgo: 80,
    votes: 14,
    reporter: "Vikas Tiwari",
  },
  {
    title: "Stray cattle blocking the road at Tambaur",
    description:
      "Five cows sit in the middle of the main road every day. Vehicles swerve to avoid them and accidents happen at night.",
    category: "stray-cattle",
    severity: "medium",
    areaType: "urban",
    tehsil: "Laharpur",
    town: "Tambaur-cum-Ahmadabad",
    locality: "Main road, Tambaur",
    lat: 27.7308,
    lng: 81.158,
    photo: "/seed/cattle.jpg",
    status: "acknowledged",
    hoursAgo: 26,
    votes: 11,
    reporter: "Salim Ahmad",
    ackAfterH: 8,
    ackNote: "Acknowledged. The cattle-catching team has been informed.",
  },
  {
    title: "Tree fallen on the road near Reusa",
    description:
      "A big neem tree fell across the road during the storm and blocked traffic for a day.",
    category: "tree",
    severity: "high",
    areaType: "rural",
    tehsil: "Biswan",
    block: "Reusa",
    locality: "Reusa–Biswan road",
    lat: 27.5485,
    lng: 81.2175,
    photo: "/seed/tree-fallen.jpg",
    status: "resolved",
    hoursAgo: 70,
    votes: 18,
    reporter: "Brijesh Yadav",
    assignedTo: "Range Officer, Social Forestry",
    ackAfterH: 1,
    ackNote: "Acknowledged. Team dispatched with cutting equipment.",
    startAfterH: 2,
    startNote: "Tree cut and the trunk is being lifted off the road.",
    resolvedAfterH: 6,
    resolutionNote:
      "The fallen tree was cut and removed by the Social Forestry team with help from the Gram Panchayat. The road is open for traffic.",
  },
  {
    title: "No fogging in the ward for three weeks, Sitapur",
    description:
      "Mosquitoes are everywhere in the ward. The last fogging was done before the rains. Children are falling ill with fever.",
    category: "mosquito",
    severity: "medium",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Sitapur",
    locality: "Ward 12, near Civil Lines",
    lat: 27.559,
    lng: 80.687,
    photo: "/seed/fogging.jpg",
    status: "in_progress",
    hoursAgo: 40,
    votes: 26,
    reporter: "Kavita Srivastava",
    assignedTo: "Sanitary Inspector, NPP Sitapur",
    ackAfterH: 10,
    ackNote: "Acknowledged. Fogging schedule prepared for the ward.",
    startAfterH: 24,
    startNote: "Fogging started in the ward. Anti-larval spraying is underway in the drains.",
  },
  {
    title: "National Highway damaged near the Khairabad bypass",
    description:
      "The highway surface has broken near the bypass. Water fills the potholes and the service lane is full of debris.",
    category: "road",
    severity: "high",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Khairabad",
    locality: "NH-24, Khairabad bypass",
    lat: 27.531,
    lng: 80.748,
    photo: "/seed/road-potholes.jpg",
    status: "pending",
    hoursAgo: 130,
    votes: 31,
    reporter: "Deepak Rastogi",
    roadKind: "national",
  },
  {
    title: "Traffic signal not working at the main crossing",
    description:
      "The signal at the main crossing has been blinking for a week. The police point is unmanned at peak hours and the junction is chaotic.",
    category: "traffic",
    severity: "medium",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Sitapur",
    locality: "Main crossing, Civil Lines",
    lat: 27.563,
    lng: 80.685,
    photo: "/seed/traffic.jpg",
    status: "acknowledged",
    hoursAgo: 10,
    votes: 15,
    reporter: "Manish Awasthi",
    ackAfterH: 3,
    ackNote: "Acknowledged by the Traffic Inspector. A technician has been called.",
  },
  {
    title: "Garbage dump near the railway station road",
    description:
      "A heap of waste had been lying near the station road for a week, right next to the boundary wall.",
    category: "garbage",
    severity: "high",
    areaType: "urban",
    tehsil: "Sitapur",
    town: "Sitapur",
    locality: "Station Road, Sitapur",
    lat: 27.56,
    lng: 80.69,
    photo: "/seed/garbage-dump.jpg",
    status: "resolved",
    hoursAgo: 120,
    votes: 17,
    reporter: "Pradeep Kumar",
    assignedTo: "Sanitary Inspector, NPP Sitapur",
    ackAfterH: 4,
    ackNote: "Acknowledged. A tractor-trolley has been arranged.",
    startAfterH: 12,
    startNote: "Removal work started.",
    resolvedAfterH: 26,
    resolutionNote:
      "The heap was removed and the spot was sprayed with lime powder. A new dustbin has been placed at the corner.",
    resolutionPhoto: "/seed/street-cleaned.jpg",
  },
  {
    title: "Potholes on the hospital road, Laharpur",
    description:
      "The road to the community health centre had several potholes. Ambulances and patients were facing trouble.",
    category: "road",
    severity: "medium",
    areaType: "urban",
    tehsil: "Laharpur",
    town: "Laharpur",
    locality: "Hospital Road, Laharpur",
    lat: 27.7095,
    lng: 80.901,
    photo: "/seed/road-potholes.jpg",
    status: "resolved",
    hoursAgo: 210,
    votes: 13,
    reporter: "Sunita Maurya",
    roadKind: "local",
    assignedTo: "JE (Civil), NPP Laharpur",
    ackAfterH: 8,
    ackNote: "Acknowledged. Patchwork estimate prepared.",
    startAfterH: 30,
    startNote: "Patchwork started on the 60-metre stretch.",
    resolvedAfterH: 84,
    resolutionNote: "Patchwork completed on a 60-metre stretch and the surface was levelled.",
    resolutionPhoto: "/seed/road-repaired.jpg",
  },
];

async function seedIfEmpty(): Promise<void> {
  const [{ value }] = await db.select({ value: count() }).from(reports);
  if (Number(value) > 0) return;

  const now = Date.now();
  const h = (hours: number) => new Date(now - hours * 3_600_000);

  for (let i = 0; i < SEED.length; i++) {
    const s = SEED[i];
    const route = routeComplaint({
      category: s.category,
      severity: s.severity,
      areaType: s.areaType,
      tehsil: s.tehsil,
      town: s.town ?? null,
      block: s.block ?? null,
      roadKind: s.roadKind,
    });
    const createdAt = h(s.hoursAgo);
    const dueAt = new Date(createdAt.getTime() + route.slaHours * 3_600_000);
    const code = `STP-${createdAt.getFullYear()}-${String(i + 1).padStart(5, "0")}`;

    const [row] = await db
      .insert(reports)
      .values({
        trackingCode: code,
        title: s.title,
        description: s.description,
        category: s.category,
        severity: s.severity,
        areaType: s.areaType,
        tehsil: s.tehsil,
        block: s.block ?? null,
        town: s.town ?? null,
        locality: s.locality,
        latitude: s.lat,
        longitude: s.lng,
        photoUrl: s.photo,
        resolutionPhotoUrl: s.resolutionPhoto ?? null,
        reporterName: s.reporter,
        isAnonymous: false,
        status: s.status,
        department: route.department,
        officeLabel: route.office.en,
        officerDesignation: route.firstOfficer.en,
        slaHours: route.slaHours,
        dueAt,
        acknowledgedAt: s.ackAfterH != null ? h(s.hoursAgo - s.ackAfterH) : null,
        startedAt: s.startAfterH != null ? h(s.hoursAgo - s.startAfterH) : null,
        resolvedAt: s.resolvedAfterH != null ? h(s.hoursAgo - s.resolvedAfterH) : null,
        resolutionNote: s.resolutionNote ?? null,
        assignedTo: s.assignedTo ?? null,
        votes: s.votes,
        createdAt,
        updatedAt: createdAt,
      })
      .returning();

    const updates: (typeof reportUpdates.$inferInsert)[] = [
      {
        reportId: row.id,
        kind: "created",
        status: "pending",
        note: `Complaint registered and sent to ${route.office.en}. Deadline: ${route.slaHours} hours.`,
        actor: s.reporter,
        actorRole: "citizen",
        createdAt,
      },
    ];
    if (s.ackAfterH != null) {
      updates.push({
        reportId: row.id,
        kind: "acknowledged",
        status: "acknowledged",
        note: s.ackNote ?? "Complaint acknowledged by the office.",
        actor: s.assignedTo ?? route.office.en,
        actorRole: "official",
        createdAt: h(s.hoursAgo - s.ackAfterH),
      });
    }
    if (s.startAfterH != null) {
      updates.push({
        reportId: row.id,
        kind: "in_progress",
        status: "in_progress",
        note: s.startNote ?? "Field team has started work.",
        actor: s.assignedTo ?? route.office.en,
        actorRole: "official",
        createdAt: h(s.hoursAgo - s.startAfterH),
      });
    }
    if (s.resolvedAfterH != null) {
      updates.push({
        reportId: row.id,
        kind: "resolved",
        status: "resolved",
        note: s.resolutionNote ?? "Work completed.",
        actor: s.assignedTo ?? route.office.en,
        actorRole: "official",
        photoUrl: s.resolutionPhoto ?? null,
        createdAt: h(s.hoursAgo - s.resolvedAfterH),
      });
    }
    const isOpen = s.status !== "resolved" && s.status !== "rejected";
    if (isOpen && dueAt.getTime() < now) {
      updates.push({
        reportId: row.id,
        kind: "escalated",
        status: s.status,
        note: `Deadline crossed. The complaint has moved up to ${route.ladder[1].role.en}, ${route.ladder[1].office.en}.`,
        actor: "System",
        actorRole: "system",
        createdAt: dueAt,
      });
      const second = new Date(dueAt.getTime() + route.slaHours * 3_600_000);
      if (second.getTime() < now) {
        updates.push({
          reportId: row.id,
          kind: "escalated",
          status: s.status,
          note: `Still not resolved. The complaint has been escalated to ${route.ladder[2].role.en}, ${route.ladder[2].office.en}.`,
          actor: "System",
          actorRole: "system",
          createdAt: second,
        });
      }
    }
    await db.insert(reportUpdates).values(updates);
  }
}

let ready: Promise<void> | null = null;

async function init(): Promise<void> {
  await pool.query(DDL);
  await seedIfEmpty();
}

/** Idempotent: safe to call from every request. */
export function ensureDb(): Promise<void> {
  if (!ready) {
    ready = init().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}
