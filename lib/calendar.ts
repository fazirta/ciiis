export const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;
export const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const MARKET_DAYS = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"] as const;

export const CALENDAR_YEAR = 2027;
export const CALENDAR_MONTHS = MONTHS.map((month) => `${month} ${CALENDAR_YEAR}`);

const HOLIDAYS: Record<number, readonly [day: number, name: string][]> = {
  1: [
    [1, "Tahun Baru"],
    [5, "Isra Mikraj"],
  ],
  2: [[6, "Imlek"]],
  3: [
    [8, "Nyepi"],
    [10, "Idulfitri"],
    [11, "Idulfitri"],
    [26, "Wafat Yesus Kristus"],
    [28, "Paskah"],
  ],
  5: [
    [1, "Hari Buruh"],
    [6, "Kenaikan Yesus Kristus"],
    [17, "Iduladha"],
    [20, "Waisak"],
  ],
  6: [
    [1, "Hari Lahir Pancasila"],
    [6, "Tahun Baru Islam"],
  ],
  8: [
    [15, "Maulid Nabi"],
    [17, "Hari Kemerdekaan"],
  ],
  12: [
    [25, "Natal"],
    [26, "Isra Mikraj"],
  ],
};

export function parseDate(text: string) {
  const match = /^(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(\d{4})$/.exec(text.trim());
  const month = match ? MONTHS.findIndex((name) => name.toLowerCase() === match[2].toLowerCase()) : -1;
  return match && month >= 0
    ? { day: match[1] ? Number(match[1]) : null, month, year: Number(match[3]) }
    : null;
}

export function shortDate(text: string) {
  const date = parseDate(text);
  if (!date?.day) return text;
  return [date.day, date.month + 1, date.year % 100].map((n) => String(n).padStart(2, "0")).join(".");
}

export function calendarMonth(date: string) {
  const parsed = parseDate(date);
  if (!parsed || parsed.year < CALENDAR_YEAR) return CALENDAR_MONTHS[0];
  return CALENDAR_MONTHS[parsed.year > CALENDAR_YEAR ? 11 : parsed.month];
}

const DAY = 86_400_000;
const LEGI = Date.UTC(1945, 7, 17);
export const marketDay = (year: number, month: number, day: number) =>
  MARKET_DAYS[((((Date.UTC(year, month, day) - LEGI) / DAY) % 5) + 5) % 5];

export type CalendarDay = { day: number; row: number; column: number; market: string; off: boolean };

export function calendarDays(text: string) {
  const month = Math.max(0, CALENDAR_MONTHS.indexOf(text));
  const holidays = HOLIDAYS[month + 1] ?? [];
  const first = new Date(Date.UTC(CALENDAR_YEAR, month, 1)).getUTCDay();
  const count = new Date(Date.UTC(CALENDAR_YEAR, month + 1, 0)).getUTCDate();
  const days = Array.from({ length: count }, (_, i): CalendarDay => {
    const column = (first + i) % 7;
    return {
      day: i + 1,
      row: Math.floor((first + i) / 7),
      column,
      market: marketDay(CALENDAR_YEAR, month, i + 1),
      off: column === 0 || holidays.some(([day]) => day === i + 1),
    };
  });
  const names = Array.from(new Set(holidays.map(([, name]) => name)));
  const legend = names.map((name) => {
    const dates = holidays.filter(([, other]) => other === name).map(([day]) => day);
    return `${dates.length > 1 ? `${dates[0]}-${dates[dates.length - 1]}` : dates[0]} ${name}`;
  });
  return { month: MONTHS[month], year: String(CALENDAR_YEAR), days, legend };
}
