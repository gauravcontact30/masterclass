/**
 * Whether an IP-geolocation postal code names a locality. For India the geolocation databases fall back to the city's
 * head post office when they only know the city: 110001 is New Delhi GPO, 202001 Aligarh, 400001 Mumbai GPO, and every
 * district head office ends in "001". Such a code says "somewhere in this city", not where the person is, so it is not
 * shown as their PIN. Elsewhere the code is kept as given.
 */
export function localityPin(code: string | null | undefined, country: string | null | undefined): string | null {
  if (!code) return null;
  if (country === "IN" && /^\d{3}001$/.test(code)) return null;
  return code;
}
