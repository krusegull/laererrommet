const MAX_FEED_FORWARD_LENGTH = 350;

/**
 * Tvinger feedForward til å være ÉTT prioritert råd selv om KI-en likevel
 * svarer med en liste - plukker bare det første elementet, og klipper til
 * en maks-lengde ved nærmeste setningsgrense.
 */
export function enforceSingleFeedForward(raw: string): string {
  const trimmed = raw.trim();
  const listMatch = trimmed.match(/^(?:\d+[.)]|[-•*])\s*([\s\S]+?)(?:\n(?:\d+[.)]|[-•*])|$)/);
  const candidate = listMatch ? listMatch[1].trim() : trimmed;
  if (candidate.length <= MAX_FEED_FORWARD_LENGTH) return candidate;
  const cut = candidate.slice(0, MAX_FEED_FORWARD_LENGTH);
  const lastSentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return (lastSentenceEnd > 40 ? cut.slice(0, lastSentenceEnd + 1) : cut).trim();
}
