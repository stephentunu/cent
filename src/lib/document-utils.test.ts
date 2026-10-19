import { describe, it, expect } from "vitest";
import { numberToWordsKES } from "./document-utils";

describe("numberToWordsKES", () => {
  it("converts 34000 accurately", () => {
    expect(numberToWordsKES(34000)).toBe("Thirty-Four Thousand Kenya Shillings Only");
  });

  it("converts 211120 accurately", () => {
    expect(numberToWordsKES(211120)).toBe("Two Hundred Eleven Thousand One Hundred Twenty Kenya Shillings Only");
  });

  it("converts 0 to Zero Kenya Shillings Only", () => {
    expect(numberToWordsKES(0)).toBe("Zero Kenya Shillings Only");
  });
});
