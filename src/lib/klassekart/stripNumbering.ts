const LEADING_NUMBER_RE = /^\s*\d+\s*[.)]\s*/;

/**
 * Fjerner en ledende listenummerering foran et navn, f.eks. "15. Usman" ->
 * "Usman". Elevlister (både limt inn som tekst og lest fra bilde av et
 * klasseromskart) er ofte nummererte etter den offisielle klasselisten.
 */
export function stripLeadingNumber(name: string): string {
  return name.replace(LEADING_NUMBER_RE, "").trim();
}

/** Om navnet har en slik ledende nummerering som bør fjernes. */
export function hasLeadingNumber(name: string): boolean {
  return LEADING_NUMBER_RE.test(name);
}
