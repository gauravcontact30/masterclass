/** Labels for IP-geolocated places in the Super Admin console. */
let countryNames: Intl.DisplayNames | undefined;

export function countryLabel(value: unknown): string {
  const code = typeof value === "string" ? value.trim() : "";
  if (!code) return "Not available";
  if (!/^[a-z]{2}$/i.test(code)) return code;
  try { countryNames ??= new Intl.DisplayNames(["en"], { type: "region" }); return countryNames.of(code.toUpperCase()) || code; } catch { return code; }
}

export function locationLabel(row: { city?: unknown; region?: unknown; country?: unknown }) {
  return [row.city, row.region, row.country ? countryLabel(row.country) : null].filter(Boolean).join(", ") || "Not available";
}
