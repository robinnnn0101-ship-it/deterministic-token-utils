/**
 * Deterministic formatting and validation helpers with zero runtime dependencies.
 */

const DEFAULT_TOKEN_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Normalizes a token string by applying NFC normalization, trimming edges,
 * and collapsing internal whitespace into single spaces.
 */
export function normalizeToken(value) {
  if (typeof value !== "string") {
    throw new TypeError("Expected value to be a string");
  }
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

/**
 * Converts a string into a deterministic lowercase slug.
 */
export function slugifyToken(value, separator = "-") {
  if (typeof value !== "string") {
    throw new TypeError("Expected value to be a string");
  }
  if (typeof separator !== "string" || separator.length === 0) {
    throw new TypeError("Expected separator to be a non-empty string");
  }

  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ascii = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  return ascii
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`^${escapedSep}+|${escapedSep}+$`, "g"), "");
}

/**
 * Validates a token against deterministic length and pattern rules.
 */
export function isValidToken(
  value,
  { minLength = 1, maxLength = 64, pattern = DEFAULT_TOKEN_PATTERN } = {}
) {
  if (typeof value !== "string") {
    return false;
  }
  if (value.length < minLength || value.length > maxLength) {
    return false;
  }
  if (!(pattern instanceof RegExp)) {
    throw new TypeError("Expected pattern to be a RegExp");
  }
  return pattern.test(value);
}

/**
 * Deterministically formats an iterable of tokens into a single string.
 */
export function formatTokenList(
  tokens,
  { separator = ", ", deduplicate = true, sort = true } = {}
) {
  if (tokens == null || typeof tokens[Symbol.iterator] !== "function") {
    throw new TypeError("Expected tokens to be an iterable");
  }

  let items = Array.from(tokens, (item) => normalizeToken(item)).filter(
    (item) => item.length > 0
  );

  if (deduplicate) {
    items = Array.from(new Set(items));
  }

  if (sort) {
    items.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  return items.join(separator);
}

/**
 * Deterministically masks the middle characters of a token for safe display.
 */
export function maskToken(
  value,
  { visibleStart = 2, visibleEnd = 2, maskChar = "*" } = {}
) {
  if (typeof value !== "string") {
    throw new TypeError("Expected value to be a string");
  }
  if (typeof maskChar !== "string" || maskChar.length === 0) {
    throw new TypeError("Expected maskChar to be a non-empty string");
  }

  const start = Math.max(0, visibleStart);
  const end = Math.max(0, visibleEnd);

  if (value.length <= start + end) {
    return maskChar[0].repeat(value.length);
  }

  const hiddenCount = value.length - start - end;
  const prefix = value.slice(0, start);
  const suffix = end > 0 ? value.slice(-end) : "";
  return `${prefix}${maskChar[0].repeat(hiddenCount)}${suffix}`;
}
