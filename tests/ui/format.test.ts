import { expect, it } from "vitest";
import { formatNumber } from "../../src/ui/format";

it("D-3 : les nombres s'écrivent à la française", () => {
  expect([2, -2, 1.5, -0.001, 1 / 3].map(formatNumber)).toEqual(["2", "−2", "1,5", "0", "0,33"]);
});
