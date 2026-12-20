"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import {
  ArrowUpRight,
  Check,
  LoaderCircle,
  Lock,
  LogOut,
  MapPin,
  Route as RouteIcon,
  ThumbsUp,
  Wrench,
  X,
} from "lucide-react";
import type { OfficialSession } from "@/lib/auth";
import { compressImage } from "@/lib/client-image";
import { formatDateTime, type DictKey } from "@/lib/i18n";
import { placeLabel } from "@/lib/labels";
import type { ReportPublic } from "@/lib/reports";
import { DEPARTMENTS, DEPARTMENT_BY_ID, type DepartmentId } from "@/lib/taxonomy";
import { DeadlineChip, SeverityBadge, StatusStamp } from "./badges";
import { useI18n } from "./LanguageProvider";
import { PhotoUpload } from "./PhotoUpload";

type ActionType = "acknowledge" | "start" | "resolve" | "reject" | "reassign";
type Tab = "new" | "progress" | "overdue" | "resolved" | "all";

const INPUT =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-kesar focus:ring-2 focus:ring-kesar/20";

const TABS: { id: Tab; key: DictKey }[] = [
  { id: "new", key: "off.tab.new" },
  { id: "progress", key: "off.tab.progress" },
  { id: "overdue", key: "off.tab.overdue" },
  { id: "resolved", key: "off.tab.resolved" },
  { id: "all", key: "off.tab.all" },
];

export function OfficialsClient({
  session,
  initial,
}: {
  session: OfficialSession | null;
  initial: ReportPublic[];
}) {
  const { lang, t, tr } = useI18n();
  const router = useRouter();

  // login state
  const [loginDept, setLoginDept] = useState<string>("npp");
  const [loginCode, setLoginCode] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState(false);

  // desk state
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<Tab>("new");
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [action, setAction] = useState<ActionType | null>(null);
  const [note, setNote] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [targetDept, setTargetDept] = useState<DepartmentId>("npp");
  const [photoUrl, setPhotoUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const p = new URLSearchParams({ sort: "urgent", limit: "100" });
    if (session?.department && session.department !== "all") p.set("department", session.department);
    const res = await fetch(`/api/reports?${p.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { reports?: ReportPublic[] };
      setItems(data.reports ?? []);
    }
  }, [session]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(false);
    try {
      const res = await fetch("/api/official/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ department: loginDept, code: loginCode }),
      });
      if (!res.ok) {
        setLoginError(true);
        return;
      }
      setLoginCode("");
      router.refresh();
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/official/logout", { method: "POST" });
    router.refresh();
  }

  function openForm(code: string, a: ActionType, r: ReportPublic) {
    setOpenCode(code);
    setAction(a);
    setNote("");
    setAssignedTo(r.assignedTo ?? "");
    setTargetDept(r.department);
    setPhotoUrl("");
    setPreview("");
    setMsg(null);
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const blob = await compressImage(file);
      setPreview(URL.createObjectURL(blob));
      const fd = new FormData();
      fd.append("file", blob, `${file.name.replace(/\.[^.]+$/, "")}.jpg`);
      const res = await fetch("/api/photos", { method: "POST", body: fd });
      if (res.ok) {
        const data = (await res.json()) as { url: string };
        setPhotoUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  }

  async function submitAction(code: string) {
    if (!action) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/reports/${code}/official`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: action,
          note,
          assignedTo,
          department: targetDept,
          photoUrl: action === "resolve" ? photoUrl : undefined,
        }),
      });
      if (!res.ok) {
        setMsg(t("common.error"));
        return;
      }
      await reload();
      setOpenCode(null);
      setAction(null);
      setMsg(t("off.done"));
    } finally {
      setBusy(false);
    }
  }

  const counts = useMemo(
    () => ({
      new: items.filter((r) => r.status === "pending").length,
      progress: items.filter((r) => r.status === "acknowledged" || r.status === "in_progress").length,
      overdue: items.filter((r) => r.isOverdue).length,
      resolved: items.filter((r) => r.status === "resolved").length,
      all: items.length,
    }),
    [items],
  );

  const visible = useMemo(() => {
    switch (tab) {
      case "new":
        return items.filter((r) => r.status === "pending");
      case "progress":
        return items.filter((r) => r.status === "acknowledged" || r.status === "in_progress");
      case "overdue":
        return items.filter((r) => r.isOverdue);
      case "resolved":
        return items.filter((r) => r.status === "resolved");
      default:
        return items;
    }
  }, [items, tab]);

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-paper">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl text-ink">{t("off.login.title")}</h1>
          <p className="mt-1 text-sm text-ink-2">{t("off.login.sub")}</p>

          <form onSubmit={login} className="mt-6 space-y-4">
            <div>
              <label htmlFor="dept" className="mb-1.5 block text-sm font-semibold text-ink">
                {t("off.login.dept")}
              </label>
              <select
                id="dept"
                className={INPUT}
                value={loginDept}
                onChange={(e) => setLoginDept(e.target.value)}
              >
                <option value="all">{t("off.allDepts")}</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {tr(d.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="code" className="mb-1.5 block text-sm font-semibold text-ink">
                {t("off.login.code")}
              </label>
              <input
                id="code"
                type="password"
                className={INPUT}
                value={loginCode}
                onChange={(e) => setLoginCode(e.target.value)}
                autoComplete="off"
                placeholder="••••"
              />
            </div>
            {loginError && <p className="text-sm font-medium text-sindoor">{t("off.login.error")}</p>}
            <button
              type="submit"
              disabled={loginBusy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-kesar px-5 py-3 text-base font-semibold text-white hover:bg-kesar-dark disabled:opacity-60"
            >
              {loginBusy && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {t("off.login.button")}
            </button>
          </form>
          <p className="mt-4 rounded-lg bg-paper-2 p-3 text-xs leading-relaxed text-ink-2">
            {t("off.login.demo")}
          </p>
        </div>
      </div>
    );
  }

  const deptName =
    session.department === "all" ? t("off.allDepts") : tr(DEPARTMENT_BY_ID[session.department].name);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-ink-3 uppercase">{t("off.actingAs")}</p>
          <h1 className="font-display text-2xl text-ink sm:text-3xl">{deptName}</h1>
          <p className="mt-1 text-sm text-ink-2">{t("off.desk")}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-sindoor hover:text-sindoor"
        >
          <LogOut className="h-4 w-4" />
          {t("off.logout")}
        </button>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label={t("off.summary.new")} value={counts.new} />
        <Tile label={t("off.summary.overdue")} value={counts.overdue} tone={counts.overdue ? "bad" : undefined} />
        <Tile
          label={t("off.summary.critical")}
          value={items.filter((r) => r.severity === "critical" && r.status !== "resolved" && r.status !== "rejected").length}
          tone="warn"
        />
        <Tile label={t("off.summary.resolved")} value={counts.resolved} tone="good" />
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-line">
        {TABS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setTab(x.id)}
            className={`-mb-px inline-flex items-center gap-2 rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === x.id
                ? "border-kesar bg-white text-ink"
                : "border-transparent text-ink-3 hover:text-ink"
            }`}
          >
            {t(x.key)}
            <span className="rounded-full bg-paper-2 px-2 py-0.5 text-xs text-ink-2">{counts[x.id]}</span>
          </button>
        ))}
      </div>

      {msg && (
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-neem-soft px-3 py-2 text-sm font-medium text-neem">
          <Check className="h-4 w-4" />
          {msg}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-white p-12 text-center text-ink-3">
          {t("off.none")}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((r) => {
            const isOpen = openCode === r.code;
            const closed = r.status === "resolved" || r.status === "rejected";
            return (
              <li key={r.code} className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
                <div className="flex flex-col gap-4 p-4 sm:flex-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.photoUrl}
                    alt=""
                    className="h-28 w-full shrink-0 rounded-lg bg-paper-2 object-cover sm:w-40"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink-3">{r.code}</span>
                      <StatusStamp status={r.status} />
                      <SeverityBadge severity={r.severity} />
                      <DeadlineChip report={r} />
                    </div>
                    <h2 className="mt-1.5 text-base font-semibold text-ink">
                      <Link href={`/issues/${r.code}`} className="hover:text-kesar">
                        {r.title}
                      </Link>
                    </h2>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-kesar" />
                      <span>
                        {r.locality} · {placeLabel(r, lang)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-ink-3">
                      {t("detail.reported")} {formatDateTime(r.createdAt, lang)}
                      {r.assignedTo ? ` · ${t("detail.assignedTo")}: ${r.assignedTo}` : ""}
                      {` · ${t("detail.priority")} ${r.priority}`}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-3">
                      <ThumbsUp className="h-3.5 w-3.5" /> {r.votes}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-row flex-wrap gap-2 sm:w-44 sm:flex-col">
                    {!closed && (
                      <>
                        {r.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => openForm(r.code, "acknowledge", r)}
                            className={BTN_PRIMARY}
                          >
                            <Check className="h-4 w-4" />
                            {t("off.ack")}
                          </button>
                        )}
                        {(r.status === "pending" || r.status === "acknowledged") && (
                          <button
                            type="button"
                            onClick={() => openForm(r.code, "start", r)}
                            className={BTN}
                          >
                            <Wrench className="h-4 w-4" />
                            {t("off.start")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openForm(r.code, "resolve", r)}
                          className={BTN}
                        >
                          <Check className="h-4 w-4" />
                          {t("off.resolve")}
                        </button>
                        <button
                          type="button"
                          onClick={() => openForm(r.code, "reassign", r)}
                          className={BTN}
                        >
                          <RouteIcon className="h-4 w-4" />
                          {t("off.reassign")}
                        </button>
                        <button
                          type="button"
                          onClick={() => openForm(r.code, "reject", r)}
                          className={BTN}
                        >
                          <X className="h-4 w-4" />
                          {t("off.reject")}
                        </button>
                      </>
                    )}
                    <Link href={`/issues/${r.code}`} className={BTN}>
                      <ArrowUpRight className="h-4 w-4" />
                      {t("off.open")}
                    </Link>
                  </div>
                </div>

                {isOpen && action && (
                  <div className="border-t border-line bg-paper p-4">
                    <p className="text-sm font-semibold text-ink">
                      {t(action === "acknowledge" ? "off.ack" : action === "start" ? "off.start" : action === "resolve" ? "off.resolve" : action === "reject" ? "off.reject" : "off.reassign")}
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {(action === "acknowledge" || action === "start") && (
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-ink-2">
                            {t("off.assignedTo")}
                          </label>
                          <input
                            className={INPUT}
                            value={assignedTo}
                            onChange={(e) => setAssignedTo(e.target.value)}
                            placeholder={lang === "hi" ? "जैसे: JE राजेश वर्मा" : "e.g. JE Rajesh Verma"}
                          />
                        </div>
                      )}
                      {action === "reassign" && (
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-ink-2">
                            {t("off.reassign.to")}
                          </label>
                          <select
                            className={INPUT}
                            value={targetDept}
                            onChange={(e) => setTargetDept(e.target.value as DepartmentId)}
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d.id} value={d.id}>
                                {tr(d.name)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-ink-2">
                          {action === "reject" ? t("off.reject.reason") : action === "reassign" ? t("off.reassign.reason") : t("off.note")}
                        </label>
                        <textarea
                          className={INPUT}
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder={t("off.note.ph")}
                        />
                      </div>
                      {action === "resolve" && (
                        <div className="sm:col-span-2">
                          <p className="mb-1 text-xs font-semibold text-ink-2">
                            {t("off.photo")}{" "}
                            <span className="font-normal text-ink-3">({t("off.photo.optional")})</span>
                          </p>
                          <PhotoUpload
                            preview={preview}
                            uploading={uploading}
                            onFile={onFile}
                            label={t("off.photo")}
                            hint={t("off.photo.optional")}
                            changeLabel={t("form.photo.change")}
                            uploadingLabel={t("form.photo.uploading")}
                            uploadedLabel={t("form.photo.uploaded")}
                          />
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => submitAction(r.code)}
                        disabled={busy || uploading}
                        className="inline-flex items-center gap-2 rounded-lg bg-kesar px-4 py-2 text-sm font-semibold text-white hover:bg-kesar-dark disabled:opacity-60"
                      >
                        {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        {t("off.save")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenCode(null);
                          setAction(null);
                        }}
                        className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink"
                      >
                        {t("off.cancel")}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const BTN =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:border-kesar hover:text-kesar";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-kesar px-3 py-2 text-xs font-semibold text-white transition hover:bg-kesar-dark";

function Tile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "good" | "bad" | "warn";
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-ink-3">{label}</p>
      <p
        className={`mt-1 font-display text-3xl leading-none ${
          tone === "bad" ? "text-sindoor" : tone === "good" ? "text-neem" : tone === "warn" ? "text-kesar" : "text-ink"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
