import { expect, it } from "vitest";
import { formatNumber } from "../../src/ui/format";

it("R-19 : que des nombres entiers, même en plein mouvement", () => {
  expect([2, -2, -0, 3.7, -1.2, 0.2].map(formatNumber)).toEqual(["2", "−2", "0", "≈ 4", "≈ −1", "≈ 0"]);
});
