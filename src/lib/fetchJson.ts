/**
 * Felles, trygg JSON-henting for klientkomponenter. Serveren (eller
 * Vercel-plattformen selv, f.eks. ved et funksjonstidsavbrudd eller en kald
 * Neon-database) kan i sjeldne tilfeller returnere en ikke-JSON-feilside -
 * `res.json()` alene ville da kastet en rå `SyntaxError` ("Unexpected token
 * 'A', "An error o"... is not valid JSON") som i verste fall vises direkte
 * til brukeren. Les derfor alltid som tekst først og tolk trygt.
 */
export async function fetchJson<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const tekst = await res.text();
  let data: { error?: string } = {};
  if (tekst) {
    try {
      data = JSON.parse(tekst);
    } catch {
      throw new Error("Noe gikk uventet galt på serveren. Prøv igjen om et øyeblikk.");
    }
  }
  if (!res.ok) throw new Error(data.error ?? "Noe gikk feil");
  return data as T;
}

/**
 * Drop-in erstatning for `res.json()` i håndskrevne fetch-kall som ikke bruker
 * `fetchJson` over - samme begrunnelse, men uten å endre eksisterende kontrollflyt
 * (if/else-rekkefølge) i hvert enkelt kall. Ved en ikke-JSON-respons returneres et
 * `{ error }`-objekt (alle kallstedene sjekker allerede `data.error ?? fallback`),
 * i stedet for å kaste en rå `SyntaxError` videre. Typet som `any` - akkurat som
 * `res.json()` selv - slik at den er et reelt drop-in-erstatning uten å kreve
 * typeendringer ved hvert kallsted.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readJsonSafe(res: Response): Promise<any> {
  const tekst = await res.text();
  if (!tekst) return {};
  try {
    return JSON.parse(tekst);
  } catch {
    return { error: "Noe gikk uventet galt på serveren. Prøv igjen om et øyeblikk." };
  }
}
