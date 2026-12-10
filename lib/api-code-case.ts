/**
 * An API's name spelt the way its own code writes it (user request 2026-12-10: "capital or small case should be listed
 * as it is used in the code example"). The catalog keeps its own spelling for links and lookups; only the label changes.
 *
 * `HEALTHCHECK [OPTIONS] CMD command` lists "healthcheck" as HEALTHCHECK, `COALESCE ( value … )` lists "coalesce" as
 * COALESCE and `<Item key={item.id} />` lists "Key" as key. A name the code already spells the same way, a name the code
 * never mentions, and a multi-word concept title ("Load Balancer") are returned unchanged.
 */
export function codeCased(name: string, ...code: (string | null | undefined)[]): string {
  if (!name || /\s/.test(name)) return name;
  const text = code.filter(Boolean).join("\n");
  if (!text) return name;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Whole identifiers only: "page" must not match inside "newPage", nor "Key" inside "keyboard".
  const bound = (flags: string) => new RegExp(`(?<![\\w$])${escaped}(?![\\w$])`, flags);
  if (bound("").test(text)) return name;
  return text.match(bound("i"))?.[0] ?? name;
}
