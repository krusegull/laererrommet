const MAX_ITEMS = 3;
const MAX_ITEM_LENGTH = 220;

function clipAtSentenceBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return (lastSentenceEnd > 30 ? cut.slice(0, lastSentenceEnd + 1) : cut).trim();
}

/**
 * Normaliserer KI-ens "dette bør du jobbe videre med"-svar til 1-3 korte,
 * handlingsrettede punkter (ett per linje, ingen markører lagret) - selv om
 * KI-en svarer med nummererte punkter, kulepunkter, eller ett sammenhengende
 * avsnitt. Hvert punkt klippes ved nærmeste setningsgrense hvis det er for
 * langt. Klarer ikke teksten å deles opp i flere punkter (ingen linjeskift å
 * dele på), beholdes den som ett enkelt punkt i stedet for å gjette på
 * kunstige skillelinjer.
 */
export function formatFeedForwardList(raw: string): string {
  const lines = raw
    .trim()
    .split("\n")
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-•*])\s*/, "").trim())
    .filter((line) => line.length > 0);

  const items = (lines.length > 0 ? lines : [raw.trim()]).slice(0, MAX_ITEMS);
  return items.map((item) => clipAtSentenceBoundary(item, MAX_ITEM_LENGTH)).join("\n");
}
