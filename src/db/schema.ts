import {
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/** Raw binary column used to store citizen-uploaded photos inside PostgreSQL. */
export const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
  toDriver(value) {
    return value;
  },
  fromDriver(value) {
    return value;
  },
});

export const reports = pgTable(
  "reports",
  {
    id: serial("id").primaryKey(),
    trackingCode: varchar("tracking_code", { length: 32 }).notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: varchar("category", { length: 40 }).notNull(),
    severity: varchar("severity", { length: 16 }).notNull().default("medium"),
    areaType: varchar("area_type", { length: 12 }).notNull(), // urban | rural
    tehsil: varchar("tehsil", { length: 40 }).notNull(),
    block: varchar("block", { length: 40 }),
    town: varchar("town", { length: 60 }),
    locality: text("locality").notNull(),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    photoUrl: text("photo_url").notNull(),
    resolutionPhotoUrl: text("resolution_photo_url"),
    reporterName: varchar("reporter_name", { length: 80 }),
    reporterPhone: varchar("reporter_phone", { length: 20 }),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    department: varchar("department", { length: 40 }).notNull(),
    officeLabel: text("office_label").notNull(),
    officerDesignation: text("officer_designation").notNull(),
    slaHours: integer("sla_hours").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolutionNote: text("resolution_note"),
    assignedTo: varchar("assigned_to", { length: 120 }),
    escalatedAt: timestamp("escalated_at", { withTimezone: true }),
    escalationNote: text("escalation_note"),
    rejectedReason: text("rejected_reason"),
    votes: integer("votes").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("reports_status_idx").on(t.status),
    index("reports_department_idx").on(t.department),
    index("reports_tehsil_idx").on(t.tehsil),
    index("reports_created_idx").on(t.createdAt),
  ],
);

export const reportUpdates = pgTable(
  "report_updates",
  {
    id: serial("id").primaryKey(),
    reportId: integer("report_id")
      .notNull()
      .references(() => reports.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 24 }).notNull(),
    status: varchar("status", { length: 20 }),
    note: text("note"),
    actor: varchar("actor", { length: 140 }).notNull(),
    actorRole: varchar("actor_role", { length: 24 }).notNull(), // citizen | official | system
    photoUrl: text("photo_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("report_updates_report_idx").on(t.reportId)],
);

export const reportVotes = pgTable(
  "report_votes",
  {
    id: serial("id").primaryKey(),
    reportId: integer("report_id")
      .notNull()
      .references(() => reports.id, { onDelete: "cascade" }),
    voterKey: varchar("voter_key", { length: 64 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("report_votes_unique_idx").on(t.reportId, t.voterKey)],
);

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  mimeType: varchar("mime_type", { length: 60 }).notNull(),
  size: integer("size").notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ReportRow = typeof reports.$inferSelect;
export type NewReportRow = typeof reports.$inferInsert;
export type ReportUpdateRow = typeof reportUpdates.$inferSelect;
