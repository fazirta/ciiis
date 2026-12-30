import { describe, expect, test } from "vitest";
import { CALENDAR_MONTHS, calendarDays, calendarMonth, marketDay, shortDate } from "@/lib/calendar";

describe("market days", () => {
  test("match known dates", () => {
    expect(marketDay(1945, 7, 17)).toBe("Legi");
    expect(marketDay(2027, 0, 1)).toBe("Pon");
  });
});

describe("calendar page", () => {
  test("starts on the right weekday", () => {
    const { days } = calendarDays("Januari 2027");
    expect(days).toHaveLength(31);
    expect(days[0]).toMatchObject({ day: 1, row: 0, column: 5 });
  });

  test("marks Sundays and national holidays", () => {
    const off = calendarDays("Maret 2027").days.filter((d) => d.off);
    expect(off.map((d) => d.day)).toEqual([7, 8, 10, 11, 14, 21, 26, 28]);
  });

  test("joins holidays that last more than one day", () => {
    expect(calendarDays("Maret 2027").legend).toContain("10-11 Idulfitri");
  });

  test("has 18 national holidays in the whole year", () => {
    const dates = CALENDAR_MONTHS.flatMap((month) => calendarDays(month).legend).flatMap((entry) =>
      entry.split(" ")[0].split("-"),
    );
    expect(dates).toHaveLength(18);
  });
});

test("follows the date of the photo but stays inside the year", () => {
  expect(calendarMonth("30 Desember 2026")).toBe("Januari 2027");
  expect(calendarMonth("14 Februari 2027")).toBe("Februari 2027");
  expect(calendarMonth("2 Januari 2028")).toBe("Desember 2027");
  expect(calendarMonth("")).toBe("Januari 2027");
});

test("shortens a full date and leaves other text alone", () => {
  expect(shortDate("5 Januari 2027")).toBe("05.01.27");
  expect(shortDate("malam minggu")).toBe("malam minggu");
});
