import { randomUUID } from "crypto";
import { db } from "@/db";
import { reportUpdates, reportVotes, reports, type ReportRow } from "@/db/schema";
import { and, asc, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import {
  derive,
  type DeptStat,
  type ReportDetail,
  type ReportPublic,
  type Stats,
  type TimelineEntry,
} from "@/lib/reports";
import { describeAssignment, routeComplaint } from "@/lib/routing";
import { DEPARTMENT_BY_ID, OPEN_STATUSES, type CategoryId, type DepartmentId, type RoadKind, type SeverityId, type StatusId } from "@/lib/taxonomy";

const iso = (d: Date | null | undefined): string | null => (d ? new Date(d).toISOString() : null);

export function serializeReport(row: ReportRow, now: Date = new Date()): ReportPublic {
  const d = derive(row, now);
  return {
    id: row.id,
    code: row.trackingCode,
    title: row.title,
    description: row.description,
    category: row.category as CategoryId,
    severity: row.severity as SeverityId,
    areaType: row.areaType as "urban" | "rural",
    tehsil: row.tehsil,
    block: row.block,
    town: row.town,
    locality: row.locality,
    lat: row.latitude,
    lng: row.longitude,
    photoUrl: row.photoUrl,
    resolutionPhotoUrl: row.resolutionPhotoUrl,
    reporter: row.isAnonymous || !row.reporterName ? "" : row.reporterName,
    status: row.status as StatusId,
    department: row.department as DepartmentId,
    slaHours: row.slaHours,
    createdAt: new Date(row.createdAt).toISOString(),
    dueAt: new Date(row.dueAt).toISOString(),
    acknowledgedAt: iso(row.acknowledgedAt),
    resolvedAt: iso(row.resolvedAt),
    resolutionNote: row.resolutionNote,
    assignedTo: row.assignedTo,
    escalatedAt: iso(row.escalatedAt),
    rejectionReason: row.rejectedReason,
    votes: row.votes,
    priority: d.priority,
    isOverdue: d.isOverdue,
    hoursLeft: d.hoursLeft,
    escalationLevel: d.escalationLevel,
  };
}

export interface ListFilters {
  category?: string;
  tehsil?: string;
  status?: string;
  areaType?: string;
  department?: string;
  q?: string;
  sort?: string;
  codes?: string[];
  limit?: number;
  offset?: number;
}

const urgency = sql`CASE ${reports.severity} WHEN 'critical' THEN 4 WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END`;
const isClosed = sql`${reports.status} IN ('resolved','rejected')`;

export async function listReports(
  f: ListFilters,
  now: Date = new Date(),
): Promise<{ items: ReportPublic[]; total: number }> {
  const conds = [];
  if (f.category && f.category !== "all") conds.push(eq(reports.category, f.category));
  if (f.tehsil && f.tehsil !== "all") conds.push(eq(reports.tehsil, f.tehsil));
  if (f.areaType && f.areaType !== "all") conds.push(eq(reports.areaType, f.areaType));
  if (f.department && f.department !== "all") conds.push(eq(reports.department, f.department));
  if (f.status && f.status !== "all") {
    if (f.status === "open") conds.push(inArray(reports.status, [...OPEN_STATUSES]));
    else conds.push(eq(reports.status, f.status));
  }
  if (f.codes && f.codes.length) conds.push(inArray(reports.trackingCode, f.codes));
  if (f.q) {
    const like = `%${f.q.replace(/[%_]/g, " ").trim()}%`;
    conds.push(
      or(
        ilike(reports.title, like),
        ilike(reports.locality, like),
        ilike(reports.trackingCode, like),
        ilike(reports.description, like),
      ),
    );
  }
  const where = conds.length ? and(...conds) : undefined;

  let orderBy;
  switch (f.sort) {
    case "urgent":
      orderBy = [asc(isClosed), desc(urgency), asc(reports.dueAt)];
      break;
    case "supported":
      orderBy = [desc(reports.votes), desc(reports.createdAt)];
      break;
    case "overdue":
      orderBy = [asc(isClosed), asc(reports.dueAt)];
      break;
    default:
      orderBy = [desc(reports.createdAt)];
  }

  const limit = Math.min(Math.max(f.limit ?? 24, 1), 100);
  const offset = Math.max(f.offset ?? 0, 0);

  const [rows, [{ value: total }]] = await Promise.all([
    db
      .select()
      .from(reports)
      .where(where)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(reports).where(where),
  ]);

  return { items: rows.map((r) => serializeReport(r, now)), total: Number(total) };
}

export async function getReportByCode(code: string): Promise<ReportRow | null> {
  const rows = await db
    .select()
    .from(reports)
    .where(eq(reports.trackingCode, code.trim().toUpperCase()))
    .limit(1);
  return rows[0] ?? null;
}

export async function getReportDetail(
  code: string,
  voterKey?: string | null,
  now: Date = new Date(),
): Promise<ReportDetail | null> {
  const row = await getReportByCode(code);
  if (!row) return null;
  const [updates, votes] = await Promise.all([
    db
      .select()
      .from(reportUpdates)
      .where(eq(reportUpdates.reportId, row.id))
      .orderBy(asc(reportUpdates.createdAt), asc(reportUpdates.id)),
    voterKey
      ? db
          .select({ id: reportVotes.id })
          .from(reportVotes)
          .where(and(eq(reportVotes.reportId, row.id), eq(reportVotes.voterKey, voterKey)))
          .limit(1)
      : Promise.resolve([]),
  ]);
  const assignment = describeAssignment({
    category: row.category as CategoryId,
    severity: row.severity as SeverityId,
    areaType: row.areaType as "urban" | "rural",
    tehsil: row.tehsil,
    town: row.town,
    block: row.block,
    department: row.department as DepartmentId,
  });
  const timeline: TimelineEntry[] = updates.map((u) => ({
    id: u.id,
    kind: u.kind,
    status: u.status,
    note: u.note,
    actor: u.actor,
    actorRole: u.actorRole,
    photoUrl: u.photoUrl,
    createdAt: new Date(u.createdAt).toISOString(),
  }));
  return { report: serializeReport(row, now), timeline, assignment, voted: votes.length > 0 };
}

export interface CreateReportInput {
  title: string;
  description: string;
  category: CategoryId;
  severity: SeverityId;
  areaType: "urban" | "rural";
  tehsil: string;
  block: string | null;
  town: string | null;
  locality: string;
  lat: number | null;
  lng: number | null;
  photoUrl: string;
  reporterName: string | null;
  reporterPhone: string | null;
  isAnonymous: boolean;
  roadKind?: RoadKind;
}

export async function createReport(input: CreateReportInput): Promise<ReportRow> {
  const route = routeComplaint({
    category: input.category,
    severity: input.severity,
    areaType: input.areaType,
    tehsil: input.tehsil,
    town: input.town,
    block: input.block,
    roadKind: input.roadKind,
  });
  const now = new Date();
  const dueAt = new Date(now.getTime() + route.slaHours * 3_600_000);

  const [inserted] = await db
    .insert(reports)
    .values({
      trackingCode: `TMP-${randomUUID().slice(0, 20)}`,
      title: input.title,
      description: input.description,
      category: input.category,
      severity: input.severity,
      areaType: input.areaType,
      tehsil: input.tehsil,
      block: input.block,
      town: input.town,
      locality: input.locality,
      latitude: input.lat,
      longitude: input.lng,
      photoUrl: input.photoUrl,
      reporterName: input.isAnonymous ? null : input.reporterName,
      reporterPhone: input.reporterPhone,
      isAnonymous: input.isAnonymous,
      status: "pending",
      department: route.department,
      officeLabel: route.office.en,
      officerDesignation: route.firstOfficer.en,
      slaHours: route.slaHours,
      dueAt,
      votes: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const code = `STP-${now.getFullYear()}-${String(inserted.id).padStart(5, "0")}`;
  const [updated] = await db
    .update(reports)
    .set({ trackingCode: code })
    .where(eq(reports.id, inserted.id))
    .returning();

  await db.insert(reportUpdates).values({
    reportId: inserted.id,
    kind: "created",
    status: "pending",
    note: `Complaint registered and sent to ${route.office.en}. Deadline: ${route.slaHours} hours.`,
    actor: input.isAnonymous ? "Anonymous citizen" : input.reporterName || "Citizen",
    actorRole: "citizen",
    createdAt: now,
  });

  return updated;
}

export async function toggleVote(
  code: string,
  voterKey: string,
): Promise<{ votes: number; voted: boolean } | null> {
  const row = await getReportByCode(code);
  if (!row) return null;
  const existing = await db
    .select({ id: reportVotes.id })
    .from(reportVotes)
    .where(and(eq(reportVotes.reportId, row.id), eq(reportVotes.voterKey, voterKey)))
    .limit(1);
  if (existing.length) {
    await db.delete(reportVotes).where(eq(reportVotes.id, existing[0].id));
    const [r] = await db
      .update(reports)
      .set({ votes: sql`GREATEST(${reports.votes} - 1, 0)` })
      .where(eq(reports.id, row.id))
      .returning({ votes: reports.votes });
    return { votes: r.votes, voted: false };
  }
  await db.insert(reportVotes).values({ reportId: row.id, voterKey });
  const [r] = await db
    .update(reports)
    .set({ votes: sql`${reports.votes} + 1` })
    .where(eq(reports.id, row.id))
    .returning({ votes: reports.votes });
  return { votes: r.votes, voted: true };
}

export async function escalateReport(code: string, note: string): Promise<ReportRow | null> {
  const row = await getReportByCode(code);
  if (!row) return null;
  const now = new Date();
  const [updated] = await db
    .update(reports)
    .set({ escalatedAt: now, escalationNote: note, updatedAt: now })
    .where(eq(reports.id, row.id))
    .returning();
  await db.insert(reportUpdates).values({
    reportId: row.id,
    kind: "escalated",
    status: row.status,
    note: note || "Citizen asked for escalation to the next senior officer.",
    actor: row.isAnonymous || !row.reporterName ? "Anonymous citizen" : row.reporterName,
    actorRole: "citizen",
    createdAt: now,
  });
  return updated;
}

export async function reopenReport(code: string, note: string): Promise<ReportRow | null> {
  const row = await getReportByCode(code);
  if (!row) return null;
  const now = new Date();
  const [updated] = await db
    .update(reports)
    .set({ status: "in_progress", resolvedAt: null, updatedAt: now })
    .where(eq(reports.id, row.id))
    .returning();
  await db.insert(reportUpdates).values({
    reportId: row.id,
    kind: "reopened",
    status: "in_progress",
    note: note || "Citizen reported that the problem is not fixed.",
    actor: row.isAnonymous || !row.reporterName ? "Anonymous citizen" : row.reporterName,
    actorRole: "citizen",
    createdAt: now,
  });
  return updated;
}

export type OfficialAction =
  | { type: "acknowledge"; note?: string; assignedTo?: string }
  | { type: "start"; note?: string; assignedTo?: string }
  | { type: "resolve"; note: string; photoUrl?: string | null }
  | { type: "reject"; note: string }
  | { type: "reassign"; department: DepartmentId; note: string }
  | { type: "comment"; note: string };

export async function applyOfficialAction(
  code: string,
  action: OfficialAction,
  actor: string,
): Promise<ReportRow | null> {
  const row = await getReportByCode(code);
  if (!row) return null;
  const now = new Date();
  const patch: Partial<typeof reports.$inferInsert> = { updatedAt: now };
  let kind = "comment";
  let status: string | null = null;
  let note = "";
  let photoUrl: string | null = null;

  switch (action.type) {
    case "acknowledge":
      kind = "acknowledged";
      status = "acknowledged";
      patch.status = "acknowledged";
      patch.acknowledgedAt = row.acknowledgedAt ?? now;
      if (action.assignedTo) patch.assignedTo = action.assignedTo;
      note = action.note || "Complaint acknowledged and assigned for field inspection.";
      break;
    case "start":
      kind = "in_progress";
      status = "in_progress";
      patch.status = "in_progress";
      patch.acknowledgedAt = row.acknowledgedAt ?? now;
      patch.startedAt = now;
      if (action.assignedTo) patch.assignedTo = action.assignedTo;
      note = action.note || "Field team has started work.";
      break;
    case "resolve":
      kind = "resolved";
      status = "resolved";
      patch.status = "resolved";
      patch.acknowledgedAt = row.acknowledgedAt ?? now;
      patch.resolvedAt = now;
      patch.resolutionNote = action.note;
      if (action.photoUrl) patch.resolutionPhotoUrl = action.photoUrl;
      note = action.note;
      photoUrl = action.photoUrl ?? null;
      break;
    case "reject":
      kind = "rejected";
      status = "rejected";
      patch.status = "rejected";
      patch.rejectedReason = action.note;
      note = action.note;
      break;
    case "reassign": {
      kind = "reassigned";
      status = row.status;
      const a = describeAssignment({
        category: row.category as CategoryId,
        severity: row.severity as SeverityId,
        areaType: row.areaType as "urban" | "rural",
        tehsil: row.tehsil,
        town: row.town,
        block: row.block,
        department: action.department,
      });
      patch.department = action.department;
      patch.officeLabel = a.office.en;
      patch.officerDesignation = a.firstOfficer.en;
      note = `Sent to ${DEPARTMENT_BY_ID[action.department].name.en}. ${action.note}`;
      break;
    }
    case "comment":
      kind = "comment";
      status = row.status;
      note = action.note;
      break;
  }

  const [updated] = await db
    .update(reports)
    .set(patch)
    .where(eq(reports.id, row.id))
    .returning();

  await db.insert(reportUpdates).values({
    reportId: row.id,
    kind,
    status,
    note,
    actor,
    actorRole: "official",
    photoUrl,
    createdAt: now,
  });
  return updated;
}

/** Aggregated numbers for the public dashboard and the home page. */
export async function getStats(now: Date = new Date()): Promise<Stats> {
  const rows = await db
    .select({
      status: reports.status,
      category: reports.category,
      tehsil: reports.tehsil,
      department: reports.department,
      severity: reports.severity,
      createdAt: reports.createdAt,
      dueAt: reports.dueAt,
      resolvedAt: reports.resolvedAt,
    })
    .from(reports);

  const s: Stats = {
    total: rows.length,
    open: 0,
    pending: 0,
    acknowledged: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    overdue: 0,
    criticalOpen: 0,
    avgResolutionHours: null,
    onTimeRate: null,
    departmentsAlerted: 0,
    byCategory: [],
    byTehsil: [],
    byDepartment: [],
  };

  const cat = new Map<string, { count: number; open: number }>();
  const teh = new Map<string, { count: number; open: number }>();
  const dep = new Map<string, DeptStat & { resHours: number[]; onTime: number }>();
  let resHours: number[] = [];
  let onTime = 0;

  for (const r of rows) {
    const isOpen = (OPEN_STATUSES as string[]).includes(r.status);
    const d = derive({ status: r.status, severity: r.severity, votes: 0, dueAt: r.dueAt, escalatedAt: null, slaHours: 0 }, now);
    if (r.status === "pending") s.pending++;
    else if (r.status === "acknowledged") s.acknowledged++;
    else if (r.status === "in_progress") s.inProgress++;
    else if (r.status === "resolved") s.resolved++;
    else if (r.status === "rejected") s.rejected++;
    if (isOpen) {
      s.open++;
      if (d.isOverdue) s.overdue++;
      if (r.severity === "critical") s.criticalOpen++;
    }

    const c = cat.get(r.category) ?? { count: 0, open: 0 };
    c.count++;
    if (isOpen) c.open++;
    cat.set(r.category, c);

    const tt = teh.get(r.tehsil) ?? { count: 0, open: 0 };
    tt.count++;
    if (isOpen) tt.open++;
    teh.set(r.tehsil, tt);

    const dd = dep.get(r.department) ?? {
      id: r.department as DepartmentId,
      total: 0,
      open: 0,
      resolved: 0,
      overdue: 0,
      avgResolutionHours: null,
      onTimeRate: null,
      resHours: [],
      onTime: 0,
    };
    dd.total++;
    if (isOpen) dd.open++;
    if (d.isOverdue) dd.overdue++;
    if (r.status === "resolved" && r.resolvedAt) {
      dd.resolved++;
      const h = (new Date(r.resolvedAt).getTime() - new Date(r.createdAt).getTime()) / 3_600_000;
      dd.resHours.push(h);
      resHours.push(h);
      if (new Date(r.resolvedAt) <= new Date(r.dueAt)) {
        dd.onTime++;
        onTime++;
      }
    }
    dep.set(r.department, dd);
  }

  const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
  s.avgResolutionHours = avg(resHours);
  s.onTimeRate = s.resolved ? Math.round((onTime / s.resolved) * 100) : null;
  s.departmentsAlerted = dep.size;
  s.byCategory = [...cat.entries()]
    .map(([id, v]) => ({ id: id as CategoryId, ...v }))
    .sort((a, b) => b.count - a.count);
  s.byTehsil = [...teh.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.count - a.count);
  s.byDepartment = [...dep.values()]
    .map((d) => ({
      id: d.id,
      total: d.total,
      open: d.open,
      resolved: d.resolved,
      overdue: d.overdue,
      avgResolutionHours: avg(d.resHours),
      onTimeRate: d.resolved ? Math.round((d.onTime / d.resolved) * 100) : null,
    }))
    .sort((a, b) => b.overdue - a.overdue || b.total - a.total);
  return s;
}
