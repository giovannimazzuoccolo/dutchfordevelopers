import { describe, expect, it } from "vitest";
import { estimateReadingLevel } from "../readingLevel";

describe("estimateReadingLevel", () => {
  it("classifies short, simple sentences as A2", () => {
    expect(
      estimateReadingLevel("Ik ga naar huis. Hij eet brood. Zij drinkt water.")
    ).toBe("A2");
  });

  it("classifies medium sentences with some long words as B1", () => {
    expect(
      estimateReadingLevel(
        "De developers werken elke dag samen aan lange Nederlandstalige teksten voor hun cursus die online staat"
      )
    ).toBe("B1");
  });

  it("classifies long sentences full of long words as B2", () => {
    expect(
      estimateReadingLevel(
        "De verantwoordelijke gemeentelijke medewerkers bespreken voortdurend ingewikkelde onderwijskundige aangelegenheden betreffende maatschappelijke voorzieningen binnen verschillende wijken tijdens uitgebreide vergaderingen"
      )
    ).toBe("B2");
  });

  it("falls back to B1 for empty text", () => {
    expect(estimateReadingLevel("")).toBe("B1");
  });
});
