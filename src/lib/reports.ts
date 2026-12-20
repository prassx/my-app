import type { Assignment } from "./routing";
import { OPEN_STATUSES, SEVERITY_BY_ID, type CategoryId, type DepartmentId, type SeverityId, type StatusId } from "./taxonomy";

export interface ReportPublic {
  id: number;
  code: string;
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
  resolutionPhotoUrl: string | null;
  reporter: string;
  status: StatusId;
  department: DepartmentId;
  slaHours: number;
  createdAt: string;
  dueAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  resolutionNote: string | null;
  assignedTo: string | null;
  escalatedAt: string | null;
  rejectionReason: string | null;
  votes: number;
  priority: number;
  isOverdue: boolean;
  hoursLeft: number;
  escalationLevel: number;
}

export interface TimelineEntry {
  id: number;
  kind: string;
  status: string | null;
  note: string | null;
  actor: string;
  actorRole: string;
  photoUrl: string | null;
  createdAt: string;
}

export interface ReportDetail {
  report: ReportPublic;
  timeline: TimelineEntry[];
  assignment: Assignment;
  voted: boolean;
}

export interface Derived {
  isOpen: boolean;
  hoursLeft: number;
  isOverdue: boolean;
  escalationLevel: number;
  priority: number;
}

interface DeriveInput {
  status: string;
  severity: string;
  votes: number;
  dueAt: Date | string;
  escalatedAt: Date | string | null;
  slaHours: number;
}

/**
 * Deadline + urgency maths shared by the server and the browser.
 * escalationLevel: 0 = with the assigned officer, 1 = SDM level, 2 = District Magistrate level.
 */
export function derive(r: DeriveInput, now: Date = new Date()): Derived {
  const isOpen = (OPEN_STATUSES as string[]).includes(r.status);
  const hoursLeft = (new Date(r.dueAt).getTime() - now.getTime()) / 3_600_000;
  const isOverdue = isOpen && hoursLeft < 0;
  let escalationLevel = 0;
  if (isOverdue) escalationLevel = hoursLeft < -r.slaHours ? 2 : 1;
  if (r.escalatedAt && isOpen && escalationLevel < 1) escalationLevel = 1;
  const sev = SEVERITY_BY_ID[r.severity as SeverityId]?.weight ?? 20;
  const priority =
    sev +
    Math.min(r.votes, 25) * 2 +
    (isOverdue ? 30 : 0) +
    (r.escalatedAt && isOpen ? 15 : 0) +
    (isOpen && hoursLeft >= 0 && hoursLeft < 6 ? 10 : 0);
  return { isOpen, hoursLeft, isOverdue, escalationLevel, priority };
}

export interface DeptStat {
  id: DepartmentId;
  total: number;
  open: number;
  resolved: number;
  overdue: number;
  avgResolutionHours: number | null;
  onTimeRate: number | null;
}

export interface Stats {
  total: number;
  open: number;
  pending: number;
  acknowledged: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  overdue: number;
  criticalOpen: number;
  avgResolutionHours: number | null;
  onTimeRate: number | null;
  departmentsAlerted: number;
  byCategory: { id: CategoryId; count: number; open: number }[];
  byTehsil: { name: string; count: number; open: number }[];
  byDepartment: DeptStat[];
}
