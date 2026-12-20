const KEY = "sitapur-my-reports";

/** Reference numbers of complaints filed from this browser. Stored only on the device. */
export function getMyReports(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((c): c is string => typeof c === "string" && /^STP-\d{4}-\d{5}$/.test(c));
  } catch {
    return [];
  }
}

export function saveMyReport(code: string): void {
  try {
    const list = getMyReports().filter((c) => c !== code);
    list.unshift(code);
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // storage unavailable
  }
}

export function clearMyReports(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // storage unavailable
  }
}
