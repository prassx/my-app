import { formatDateTime, formatSla } from "./i18n";
import { placeLabel } from "./labels";
import type { ReportPublic } from "./reports";
import type { Assignment } from "./routing";
import { CATEGORY_BY_ID, DEPARTMENT_BY_ID, type Lang } from "./taxonomy";

/** A ready-to-file complaint letter for the office that owns the complaint. */
export function buildLetter(report: ReportPublic, a: Assignment, lang: Lang): string {
  const dept = DEPARTMENT_BY_ID[report.department];
  const cat = CATEGORY_BY_ID[report.category];
  const place = placeLabel(report, lang);
  const filed = formatDateTime(report.createdAt, lang);
  const due = formatDateTime(report.dueAt, lang);
  const sla = formatSla(report.slaHours, lang);
  const who = report.reporter || (lang === "hi" ? "एक नागरिक" : "A citizen");
  const open = report.status !== "resolved" && report.status !== "rejected";

  if (lang === "hi") {
    const deadlineLine = open
      ? report.isOverdue
        ? `समाधान के लिए ${sla} का समय दिया गया था, जो ${due} को समाप्त हो चुका है।`
        : `समाधान के लिए ${sla} का समय दिया गया है, जो ${due} को समाप्त होगा।`
      : `इस शिकायत पर ${sla} के भीतर कार्यवाही दर्ज की गई है।`;
    return [
      "सेवा में,",
      a.firstOfficer.hi,
      a.office.hi,
      dept.name.hi,
      "",
      `विषय: ${report.locality} पर ${cat.label.hi} की शिकायत — संदर्भ संख्या ${report.code}`,
      "",
      "महोदय / महोदया,",
      "",
      `मैं आपके संज्ञान में लाना चाहता/चाहती हूँ कि ${report.title}। ${report.description}`,
      "",
      `यह समस्या ${report.locality}, ${place} पर स्थित है। समस्या की फ़ोटो संलग्न है।`,
      "",
      `यह शिकायत सीतापुर समाधान (नागरिक शिकायत मंच) पर ${filed} को संदर्भ संख्या ${report.code} के साथ दर्ज की गई थी। ${deadlineLine}`,
      "",
      "कृपया शीघ्र आवश्यक कार्यवाही करें और शिकायतकर्ता को सूचित करें।",
      "",
      "धन्यवाद,",
      who,
      `संदर्भ: ${report.code}`,
    ].join("\n");
  }

  const deadlineLine = open
    ? report.isOverdue
      ? `The time allowed for resolution was ${sla}, which ended on ${due}.`
      : `The time allowed for resolution is ${sla}, ending on ${due}.`
    : `Action on this complaint has been recorded within ${sla}.`;
  return [
    "To,",
    a.firstOfficer.en,
    a.office.en,
    dept.name.en,
    "",
    `Subject: Complaint regarding ${cat.label.en.toLowerCase()} at ${report.locality} — Ref. ${report.code}`,
    "",
    "Sir / Madam,",
    "",
    `I would like to bring to your notice that ${report.title.charAt(0).toLowerCase()}${report.title.slice(1)}. ${report.description}`,
    "",
    `The problem is located at ${report.locality}, ${place}. A photograph of the problem is attached.`,
    "",
    `This complaint was registered on Sitapur Samadhan (citizen grievance desk) on ${filed} with reference number ${report.code}. ${deadlineLine}`,
    "",
    "Kindly take necessary action at the earliest and inform the complainant.",
    "",
    "Thank you,",
    who,
    `Ref.: ${report.code}`,
  ].join("\n");
}
