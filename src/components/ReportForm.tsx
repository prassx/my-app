"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, Copy, LocateFixed, LoaderCircle, MapPin, Send, TriangleAlert, X } from "lucide-react";
import { compressImage } from "@/lib/client-image";
import { formatSla, type DictKey } from "@/lib/i18n";
import { saveMyReport } from "@/lib/my-reports";
import type { ReportPublic } from "@/lib/reports";
import { routeComplaint } from "@/lib/routing";
import { DISTRICT, TEHSILS, TEHSIL_BY_NAME, TOWNS, TOWN_BY_NAME, blockCoords, blockLabel } from "@/lib/sitapur";
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  SEVERITIES,
  isCategory,
  type CategoryId,
  type RoadKind,
  type SeverityId,
} from "@/lib/taxonomy";
import { CategoryIcon } from "./CategoryIcon";
import { useI18n } from "./LanguageProvider";
import MapView from "./MapView";
import { PhotoUpload } from "./PhotoUpload";
import { RoutingCard } from "./RoutingCard";

const INPUT =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-kesar focus:ring-2 focus:ring-kesar/20";
const LABEL = "mb-1.5 block text-sm font-semibold text-ink";
const CARD = "rounded-xl border border-line bg-white p-4 shadow-sm sm:p-6";
const SECTION = "font-display text-xl text-ink";

const ERROR_BY_FIELD: Record<string, DictKey> = {
  photo: "form.error.title",
  category: "form.error.category",
  title: "form.error.titleText",
  description: "form.error.desc",
  tehsil: "form.error.tehsil",
  place: "form.error.place",
  locality: "form.error.locality",
  phone: "form.error.phone",
  location: "form.locate.outside",
  rate: "form.error.rate",
};

const ROAD_KINDS: { id: RoadKind; key: "form.road.local" | "form.road.district" | "form.road.national" }[] = [
  { id: "local", key: "form.road.local" },
  { id: "district", key: "form.road.district" },
  { id: "national", key: "form.road.national" },
];

export function ReportForm({ initialCategory }: { initialCategory?: string }) {
  const { lang, t, tr } = useI18n();

  const [photoUrl, setPhotoUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const [category, setCategory] = useState<CategoryId>(
    initialCategory && isCategory(initialCategory) ? initialCategory : "road",
  );
  const [roadKind, setRoadKind] = useState<RoadKind>("local");
  const [severity, setSeverity] = useState<SeverityId>("medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [areaType, setAreaType] = useState<"urban" | "rural">("urban");
  const [tehsil, setTehsil] = useState("Sitapur");
  const [town, setTown] = useState("Sitapur");
  const [block, setBlock] = useState("Khairabad");
  const [locality, setLocality] = useState("");
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<DictKey | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [anonymous, setAnonymous] = useState(false);

  const [error, setError] = useState<DictKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<ReportPublic | null>(null);
  const [copied, setCopied] = useState(false);
  // Hidden field that only automated spam bots fill in.
  const [honeypot, setHoneypot] = useState("");

  const townsInTehsil = useMemo(() => TOWNS.filter((x) => x.tehsil === tehsil), [tehsil]);
  const blocksInTehsil = TEHSIL_BY_NAME[tehsil].blocks;

  const center = useMemo(() => {
    if (areaType === "urban") {
      const info = TOWN_BY_NAME[town];
      if (info) return { lat: info.lat, lng: info.lng };
    } else if (block) {
      return blockCoords(block);
    }
    const th = TEHSIL_BY_NAME[tehsil];
    return { lat: th.lat, lng: th.lng };
  }, [areaType, town, block, tehsil]);

  const assignment = useMemo(
    () =>
      routeComplaint({
        category,
        severity,
        areaType,
        tehsil,
        town: areaType === "urban" ? town : null,
        block: areaType === "rural" ? block || blocksInTehsil[0] : null,
        roadKind: category === "road" ? roadKind : undefined,
      }),
    [category, severity, areaType, tehsil, town, block, roadKind, blocksInTehsil],
  );

  const handlePick = useCallback((lat: number, lng: number) => {
    setPin({ lat, lng });
    setLocError(null);
  }, []);

  function changeTehsil(next: string) {
    setTehsil(next);
    const firstTown = TOWNS.find((x) => x.tehsil === next);
    setTown(firstTown?.name ?? "");
    setBlock(TEHSIL_BY_NAME[next].blocks[0]);
    setPin(null);
  }

  function changeArea(next: "urban" | "rural") {
    setAreaType(next);
    setPin(null);
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const blob = await compressImage(file);
      setPreview(URL.createObjectURL(blob));
      const fd = new FormData();
      fd.append("file", blob, `${file.name.replace(/\.[^.]+$/, "")}.jpg`);
      const res = await fetch("/api/photos", { method: "POST", body: fd });
      if (!res.ok) throw new Error("upload failed");
      const data = (await res.json()) as { url: string };
      setPhotoUrl(data.url);
    } catch {
      setError("form.photo.error");
      setPreview("");
      setPhotoUrl("");
    } finally {
      setUploading(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocError("form.locate.error");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        const b = DISTRICT.bounds;
        if (latitude < b.minLat || latitude > b.maxLat || longitude < b.minLng || longitude > b.maxLng) {
          setLocError("form.locate.outside");
          return;
        }
        setPin({ lat: latitude, lng: longitude });
      },
      () => {
        setLocating(false);
        setLocError("form.locate.error");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!photoUrl || uploading) return setError("form.error.title");
    if (title.trim().length < 5) return setError("form.error.titleText");
    if (description.trim().length < 10) return setError("form.error.desc");
    if (!tehsil) return setError("form.error.tehsil");
    if (areaType === "urban" ? !town : !block) return setError("form.error.place");
    if (locality.trim().length < 3) return setError("form.error.locality");
    if (!anonymous && phone.trim() && !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""))) {
      return setError("form.error.phone");
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          severity,
          areaType,
          tehsil,
          town: areaType === "urban" ? town : null,
          block: areaType === "rural" ? block : null,
          locality,
          lat: pin?.lat ?? null,
          lng: pin?.lng ?? null,
          photoUrl,
          reporterName: anonymous ? null : name,
          reporterPhone: phone || null,
          isAnonymous: anonymous,
          roadKind: category === "road" ? roadKind : undefined,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { report?: ReportPublic; error?: string };
      if (!res.ok || !data.report) {
        setError(ERROR_BY_FIELD[data.error ?? ""] ?? "form.error.submit");
        return;
      }
      saveMyReport(data.report.code);
      setCreated(data.report);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("form.error.submit");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setCreated(null);
    setPhotoUrl("");
    setPreview("");
    setTitle("");
    setDescription("");
    setLocality("");
    setPin(null);
    setError(null);
  }

  async function copyCode() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  if (created) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
              <span className="stamp text-neem">{lang === "hi" ? "दर्ज" : "Registered"}</span>
              <h1 className="mt-4 font-display text-3xl text-ink">{t("form.success.title")}</h1>
              <p className="mt-2 text-ink-2">{t("form.success.sub")}</p>

              <div className="mt-6 rounded-xl border border-line bg-paper p-4">
                <p className="text-xs font-semibold tracking-wider text-ink-3 uppercase">
                  {t("form.success.ref")}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                    {created.code}
                  </span>
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-kesar hover:text-kesar"
                  >
                    {copied ? <Check className="h-4 w-4 text-neem" /> : <Copy className="h-4 w-4" />}
                    {copied ? t("common.copied") : t("common.copy")}
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink-3">{t("form.saved")}</p>
              </div>

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-paper-2 p-3">
                  <dt className="text-xs font-semibold text-ink-3">{t("form.routing.office")}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink">{tr(assignment.office)}</dd>
                </div>
                <div className="rounded-lg bg-kesar-soft p-3">
                  <dt className="text-xs font-semibold text-kesar-dark">{t("form.routing.deadline")}</dt>
                  <dd className="mt-0.5 font-display text-xl text-kesar-dark">
                    {formatSla(created.slaHours, lang)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/issues/${created.code}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-kesar px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-kesar-dark"
                >
                  {t("form.success.open")}
                </Link>
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:border-ink-3"
                >
                  {t("form.success.new")}
                </button>
              </div>
            </div>
          </div>
          <aside className="lg:col-span-5">
            <RoutingCard assignment={assignment} />
          </aside>
        </div>
      </div>
    );
  }

  const cat = CATEGORY_BY_ID[category];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{t("form.title")}</h1>
        <p className="mt-2 text-ink-2">{t("form.sub")}</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <form onSubmit={submit} className="space-y-6 lg:col-span-7 xl:col-span-8" noValidate>
          {/* 1. Photo */}
          <section className={CARD}>
            <h2 className={SECTION}>{t("form.step1")}</h2>
            <div className="mt-3">
              <PhotoUpload
                preview={preview}
                uploading={uploading}
                onFile={onFile}
                label={t("form.photo.label")}
                hint={t("form.photo.hint")}
                changeLabel={t("form.photo.change")}
                uploadingLabel={t("form.photo.uploading")}
                uploadedLabel={t("form.photo.uploaded")}
              />
            </div>
          </section>

          {/* 2. What */}
          <section className={CARD}>
            <h2 className={SECTION}>{t("form.step2")}</h2>

            <p className={`${LABEL} mt-4`}>{t("form.category")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => {
                const selected = c.id === category;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-sm transition ${
                      selected
                        ? "border-kesar bg-kesar-soft text-ink shadow-sm"
                        : "border-line bg-white text-ink-2 hover:border-ink-3"
                    }`}
                  >
                    <CategoryIcon
                      icon={c.icon}
                      className={`mt-0.5 h-4 w-4 shrink-0 ${selected ? "text-kesar" : "text-ink-3"}`}
                    />
                    <span className="leading-snug font-medium">{tr(c.label)}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-ink-3">{tr(cat.hint)}</p>

            {category === "road" && (
              <div className="mt-4">
                <p className={LABEL}>{t("form.roadKind")}</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {ROAD_KINDS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRoadKind(r.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                        roadKind === r.id
                          ? "border-kesar bg-kesar-soft text-ink"
                          : "border-line bg-white text-ink-2 hover:border-ink-3"
                      }`}
                    >
                      {t(r.key)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <label htmlFor="title" className={LABEL}>
                {t("form.title.label")}
              </label>
              <input
                id="title"
                className={INPUT}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                placeholder={t("form.title.ph")}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="description" className={LABEL}>
                {t("form.desc.label")}
              </label>
              <textarea
                id="description"
                className={`${INPUT} min-h-28 resize-y`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1500}
                placeholder={t("form.desc.ph")}
              />
            </div>

            <div className="mt-4">
              <p className={LABEL}>{t("form.severity")}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SEVERITIES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSeverity(s.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      severity === s.id
                        ? s.id === "critical"
                          ? "border-sindoor bg-sindoor-soft"
                          : "border-kesar bg-kesar-soft"
                        : "border-line bg-white hover:border-ink-3"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-ink">{tr(s.label)}</span>
                    <span className="block text-[11px] leading-tight text-ink-3">{tr(s.hint)}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Where */}
          <section className={CARD}>
            <h2 className={SECTION}>{t("form.step3")}</h2>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(["urban", "rural"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => changeArea(a)}
                  className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                    areaType === a
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-white text-ink-2 hover:border-ink-3"
                  }`}
                >
                  {t(a === "urban" ? "form.areaType.urban" : "form.areaType.rural")}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tehsil" className={LABEL}>
                  {t("common.tehsil")}
                </label>
                <select
                  id="tehsil"
                  className={INPUT}
                  value={tehsil}
                  onChange={(e) => changeTehsil(e.target.value)}
                >
                  {TEHSILS.map((th) => (
                    <option key={th.name} value={th.name}>
                      {tr({ en: th.name, hi: th.hi })}
                    </option>
                  ))}
                </select>
              </div>

              {areaType === "urban" ? (
                <div>
                  <label htmlFor="town" className={LABEL}>
                    {t("form.town")}
                  </label>
                  <select
                    id="town"
                    className={INPUT}
                    value={town}
                    onChange={(e) => {
                      setTown(e.target.value);
                      setPin(null);
                    }}
                  >
                    {townsInTehsil.map((tw) => (
                      <option key={tw.name} value={tw.name}>
                        {tr({ en: tw.name, hi: tw.hi })}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label htmlFor="block" className={LABEL}>
                    {t("form.block")}
                  </label>
                  <select
                    id="block"
                    className={INPUT}
                    value={block}
                    onChange={(e) => {
                      setBlock(e.target.value);
                      setPin(null);
                    }}
                  >
                    {blocksInTehsil.map((b) => (
                      <option key={b} value={b}>
                        {tr(blockLabel(b))}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="mt-4">
              <label htmlFor="locality" className={LABEL}>
                {t("form.locality")}
              </label>
              <input
                id="locality"
                className={INPUT}
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                maxLength={300}
                placeholder={t("form.locality.ph")}
              />
            </div>

            <div className="mt-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-ink-2">{t("form.map.hint")}</p>
                <button
                  type="button"
                  onClick={locate}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-kesar hover:text-kesar disabled:opacity-60"
                >
                  {locating ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin text-kesar" />
                  ) : (
                    <LocateFixed className="h-3.5 w-3.5 text-kesar" />
                  )}
                  {locating ? t("form.locating") : t("form.locate")}
                </button>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                <MapView
                  center={center}
                  zoom={13}
                  picked={pin}
                  onPick={handlePick}
                  className="h-72 w-full"
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                {pin ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-neem">
                    <MapPin className="h-3.5 w-3.5" />
                    {t("form.pin.set")}: {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
                  </span>
                ) : (
                  <span />
                )}
                {pin && (
                  <button
                    type="button"
                    onClick={() => setPin(null)}
                    className="inline-flex items-center gap-1 text-ink-3 hover:text-sindoor"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t("form.pin.clear")}
                  </button>
                )}
              </div>
              {locError && <p className="mt-1 text-xs font-medium text-sindoor">{t(locError)}</p>}
            </div>
          </section>

          {/* 4. Who */}
          <section className={CARD}>
            <h2 className={SECTION}>{t("form.step4")}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={LABEL}>
                  {t("form.name")}{" "}
                  <span className="font-normal text-ink-3">({t("common.optional")})</span>
                </label>
                <input
                  id="name"
                  className={INPUT}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  disabled={anonymous}
                />
              </div>
              <div>
                <label htmlFor="phone" className={LABEL}>
                  {t("form.phone")}{" "}
                  <span className="font-normal text-ink-3">({t("common.optional")})</span>
                </label>
                <input
                  id="phone"
                  className={INPUT}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="numeric"
                  maxLength={13}
                  placeholder="98XXXXXXXX"
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-ink-3">{t("form.phone.hint")}</p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="h-4 w-4 accent-[#d9541e]"
              />
              {t("form.anonymous")}
            </label>

            {/* honeypot */}
            <div className="hidden" aria-hidden="true">
              <label>
                Website
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* compact routing summary for small screens */}
          <div className="rounded-xl border border-line bg-paper-2 p-4 lg:hidden">
            <p className="text-xs font-semibold tracking-wider text-ink-3 uppercase">
              {t("form.routing.title")}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{tr(assignment.office)}</p>
            <p className="text-sm text-ink-2">{tr(assignment.firstOfficer)}</p>
            <p className="mt-1 text-sm font-semibold text-kesar-dark">
              {t("form.routing.deadline")}: {formatSla(assignment.slaHours, lang)}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-sindoor/30 bg-sindoor-soft p-3 text-sm font-medium text-sindoor"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t(error)}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-kesar px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-kesar-dark disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
            {submitting ? t("form.submitting") : t("form.submit")}
          </button>
        </form>

        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-28">
            <RoutingCard assignment={assignment} />
          </div>
        </aside>
      </div>
    </div>
  );
}
