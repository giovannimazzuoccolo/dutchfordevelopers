import { describe, expect, it } from "vitest";
import { isReadableArticle } from "../readableArticle";

describe("isReadableArticle", () => {
  it("rejects an empty description", () => {
    expect(isReadableArticle({ description: "" })).toBe(false);
  });

  it("rejects a whitespace-only description", () => {
    expect(isReadableArticle({ description: "   \n\t  " })).toBe(false);
  });

  it("rejects a missing description", () => {
    expect(isReadableArticle({})).toBe(false);
    expect(isReadableArticle({ description: null })).toBe(false);
    expect(isReadableArticle({ description: undefined })).toBe(false);
  });

  it("keeps an article with real description text", () => {
    expect(
      isReadableArticle({ description: "De politie houdt een verdachte aan." })
    ).toBe(true);
  });
});
