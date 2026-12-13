import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeToken,
  slugifyToken,
  isValidToken,
  formatTokenList,
  maskToken,
} from "../src/index.mjs";

describe("normalizeToken", () => {
  it("trims edges and collapses internal whitespace", () => {
    assert.equal(normalizeToken("  hello   world\t\n "), "hello world");
  });

  it("normalizes unicode to NFC", () => {
    const decomposed = "cafe\u0301";
    assert.equal(normalizeToken(decomposed), "café");
  });

  it("throws TypeError for non-string input", () => {
    assert.throws(() => normalizeToken(123), TypeError);
  });
});

describe("slugifyToken", () => {
  it("converts text with diacritics and punctuation into a lowercase slug", () => {
    assert.equal(slugifyToken("  Crème Brûlée & Tea! "), "creme-brulee-tea");
  });

  it("supports custom separators", () => {
    assert.equal(slugifyToken("User Profile ID", "_"), "user_profile_id");
  });

  it("throws TypeError for invalid inputs", () => {
    assert.throws(() => slugifyToken(null), TypeError);
    assert.throws(() => slugifyToken("abc", ""), TypeError);
  });
});

describe("isValidToken", () => {
  it("validates default lowercase alphanumeric hyphenated tokens", () => {
    assert.equal(isValidToken("token-123"), true);
    assert.equal(isValidToken("Invalid_Token"), false);
    assert.equal(isValidToken("-leading-dash"), false);
  });

  it("enforces minLength, maxLength, and custom pattern", () => {
    assert.equal(isValidToken("ab", { minLength: 3 }), false);
    assert.equal(isValidToken("abcdef", { maxLength: 5 }), false);
    assert.equal(isValidToken("ABC_1", { pattern: /^[A-Z0-9_]+$/ }), true);
    assert.equal(isValidToken(42), false);
  });
});

describe("formatTokenList", () => {
  it("normalizes, deduplicates, and sorts deterministically", () => {
    const result = formatTokenList([" beta ", "alpha", "beta", "  ", "gamma"]);
    assert.equal(result, "alpha, beta, gamma");
  });

  it("respects deduplicate=false and sort=false options", () => {
    const result = formatTokenList(["b", "a", "b"], {
      separator: "|",
      deduplicate: false,
      sort: false,
    });
    assert.equal(result, "b|a|b");
  });
});

describe("maskToken", () => {
  it("masks the middle of a token while preserving start and end", () => {
    assert.equal(maskToken("abcdef1234"), "ab******34");
  });

  it("masks completely when token length is at most visibleStart + visibleEnd", () => {
    assert.equal(maskToken("abcd", { visibleStart: 2, visibleEnd: 2 }), "****");
  });

  it("supports custom mask characters", () => {
    assert.equal(
      maskToken("secret-key", { visibleStart: 1, visibleEnd: 1, maskChar: "#" }),
      "s########y"
    );
  });
});
