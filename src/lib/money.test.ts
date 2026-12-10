import { describe, expect, it } from "vitest";
import { formatNanoUsd, nanoToUsdInput, parseUsdToNano, sumNano } from "./money";

describe("formatNanoUsd", () => {
  it("formats dollars and cents", () => {
    expect(formatNanoUsd("1840250000000")).toBe("$1,840.25");
    expect(formatNanoUsd("1000000000")).toBe("$1.00");
    expect(formatNanoUsd("0")).toBe("$0.00");
  });

  it("rounds half up to the cent", () => {
    expect(formatNanoUsd("2412861937000")).toBe("$2,412.86");
    expect(formatNanoUsd("5000000")).toBe("$0.01");
    expect(formatNanoUsd("1995000000")).toBe("$2.00");
  });

  it("does not show a non-zero amount as zero", () => {
    expect(formatNanoUsd("448000")).toBe("<$0.01");
  });

  it("keeps precision above the safe integer range", () => {
    expect(formatNanoUsd("90071992547409930000000")).toBe("$90,071,992,547,409.93");
  });
});

describe("sumNano", () => {
  it("adds without floating point", () => {
    expect(sumNano(["100000000", "200000000"])).toBe("300000000");
    expect(sumNano([])).toBe("0");
  });
});

describe("parseUsdToNano", () => {
  it("reads dollars and cents", () => {
    expect(parseUsdToNano("250")).toBe("250000000000");
    expect(parseUsdToNano("250.5")).toBe("250500000000");
    expect(parseUsdToNano(" $1,250.05 ")).toBe("1250050000000");
  });

  it("keeps precision above the safe integer range", () => {
    expect(parseUsdToNano("90071992547409.93")).toBe("90071992547409930000000");
  });

  it("rejects anything that is not a USD amount in cents", () => {
    for (const input of ["", "abc", "-5", "1.005", ".5", "1e3", "12.3.4"]) {
      expect(parseUsdToNano(input)).toBeNull();
    }
  });
});

describe("nanoToUsdInput", () => {
  it("shows dollars with two decimals and no grouping", () => {
    expect(nanoToUsdInput("500000000000")).toBe("500.00");
    expect(nanoToUsdInput("1250050000000")).toBe("1250.05");
  });

  it("round-trips with parseUsdToNano", () => {
    expect(parseUsdToNano(nanoToUsdInput("100000000000000"))).toBe("100000000000000");
  });
});
