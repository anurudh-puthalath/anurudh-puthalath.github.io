import { expect, test } from "vitest";
import { monthYear, span } from "../src/lib/dates";

test("monthYear turns 2023-08 into Aug 2023", () => {
  expect(monthYear("2023-08")).toBe("Aug 2023");
  expect(monthYear("2021-12")).toBe("Dec 2021");
});

test("span shows an open-ended job as running to now", () => {
  expect(span("2023-08", null)).toBe("Aug 2023 to now");
  expect(span("2021-09", "2022-09")).toBe("Sep 2021 to Sep 2022");
});
