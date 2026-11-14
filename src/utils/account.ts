/**
 * Utility to generate and format 10-digit FlexiWallet account numbers.
 * Every FlexiWallet account starts with prefix '88'.
 */
export function generateAccountNumber(seed?: string): string {
  if (seed) {
    // Generate deterministic 8 digits from seed if possible
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const positiveHash = Math.abs(hash);
    const suffix = String(positiveHash).padStart(8, '0').substring(0, 8);
    return `88${suffix}`;
  }
  // Random 8 digits
  const randomSuffix = Math.floor(10000000 + Math.random() * 90000000).toString();
  return `88${randomSuffix}`;
}

export function formatAccountNumber(acc: string): string {
  if (!acc) return '';
  const clean = acc.replace(/\D/g, '');
  if (clean.length <= 4) return clean;
  if (clean.length <= 7) return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7, 10)}`;
}
