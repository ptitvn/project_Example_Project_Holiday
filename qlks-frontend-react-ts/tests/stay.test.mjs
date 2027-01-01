import test from "node:test";
import assert from "node:assert/strict";
import { defaultStay, stayError } from "../src/pages/khach-hang/stay.ts";

test("23h30 tại Việt Nam chuyển sang ngày kế tiếp", () => {
  assert.deepEqual(defaultStay(new Date("2026-12-31T16:30:00Z")), {
    start: "2027-01-01T01:00",
    end: "2027-01-01T12:00",
  });
});

test("Từ chối thời gian trống, sai định dạng, quá khứ hoặc trả trước khi nhận", () => {
  const { start, end } = defaultStay();
  assert.equal(stayError(start, end), null);
  for (const invalid of ["", "2021-02-29T11:00", "2000-01-01T13:00", end]) {
    assert.ok(stayError(invalid, end));
  }
  assert.ok(stayError(end, start));
});
