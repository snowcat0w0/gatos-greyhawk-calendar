/**
 * Greyhawk Common Year (CY) data and pure helpers. No Foundry globals here, so it can be tested in plain node.
 *
 * Year: 364 days = 12 months of 28 days + 4 festival weeks of 7 days. 364 = 52 weeks, so every year, month and
 * festival starts on Starday and a date always falls on the same weekday.
 * Moons: Luna 28 days, Celene 91 days. Anchors (greyhawkonline wiki): Richfest 4 both full, Readying 11 Luna full,
 * Goodmonth 11 both dark, Celene full on the 4th of every festival.
 */

export const MONTHS = [
  { name: "니드페스트", en: "Needfest", days: 7, festival: true },
  { name: "파이어시크", en: "Fireseek", days: 28 },
  { name: "레디잉", en: "Readying", days: 28 },
  { name: "콜드이븐", en: "Coldeven", days: 28 },
  { name: "그로우페스트", en: "Growfest", days: 7, festival: true },
  { name: "플랜팅", en: "Planting", days: 28 },
  { name: "플록타임", en: "Flocktime", days: 28 },
  { name: "윌선", en: "Wealsun", days: 28 },
  { name: "리치페스트", en: "Richfest", days: 7, festival: true },
  { name: "리핑", en: "Reaping", days: 28 },
  { name: "굿먼스", en: "Goodmonth", days: 28 },
  { name: "하베스터", en: "Harvester", days: 28 },
  { name: "브루페스트", en: "Brewfest", days: 7, festival: true },
  { name: "패치월", en: "Patchwall", days: 28 },
  { name: "레디리트", en: "Ready'reat", days: 28 },
  { name: "선셉", en: "Sunsebb", days: 28 }
];

/* Month number (1-12) as people count it, festivals excluded; null for a festival. */
let n = 0;
for (const m of MONTHS) m.number = m.festival ? null : ++n;

export const WEEKDAYS = [
  { name: "스타데이", en: "Starday" },
  { name: "선데이", en: "Sunday" },
  { name: "문데이", en: "Moonday" },
  { name: "갓즈데이", en: "Godsday" },
  { name: "워터데이", en: "Waterday" },
  { name: "어스데이", en: "Earthday" },
  { name: "프리데이", en: "Freeday" }
];

/* Day-of-year ranges are 1-based, inclusive. */
export const SEASONS = [
  { name: "겨울", en: "Winter", dayStart: 337, dayEnd: 35 },
  { name: "봄", en: "Spring", dayStart: 36, dayEnd: 98 },
  { name: "초여름", en: "Low Summer", dayStart: 99, dayEnd: 182 },
  { name: "한여름", en: "High Summer", dayStart: 183, dayEnd: 273 },
  { name: "가을", en: "Autumn", dayStart: 274, dayEnd: 336 }
];

export const DAYS_PER_YEAR = 364;
export const SECONDS_PER_DAY = 86400;

/** Config for CONFIG.time.worldCalendarConfig (foundry.data.CalendarData schema). */
export const GREYHAWK_CALENDAR = {
  name: "그레이호크 공통력 (Common Year)",
  description: "오어스 플라네스의 공통력. 28일짜리 달 12개와 7일짜리 축제 4개, 1년 364일.",
  years: { yearZero: 0, firstWeekday: 0, leapYear: null },
  months: {
    values: MONTHS.map((m, i) => ({ name: m.name, abbreviation: m.en, ordinal: i + 1, days: m.days }))
  },
  days: {
    values: WEEKDAYS.map((d, i) => ({ name: d.name, abbreviation: d.en, ordinal: i + 1 })),
    daysPerYear: DAYS_PER_YEAR,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  // Core's season lookup uses Number#between, which swaps its bounds, so a range wrapping past the year's end would
  // match every day. Winter is split into its two halves here.
  seasons: {
    values: SEASONS.flatMap((s) => (s.dayStart <= s.dayEnd ? [[s.dayStart, s.dayEnd]] : [[1, s.dayEnd], [s.dayStart, DAYS_PER_YEAR]])
      .map(([dayStart, dayEnd]) => ({ name: s.name, abbreviation: s.en, dayStart, dayEnd, monthStart: null, monthEnd: null })))
  }
};

/** Day of year (0-based) on which month index `month` starts. */
export function monthStartDay(month) {
  let d = 0;
  for (let i = 0; i < month; i++) d += MONTHS[i].days;
  return d;
}

/** Absolute calendar seconds for a date. month = index into MONTHS, day = 1-based day of that month. */
export function dateToSeconds({ year, month, day = 1, hour = 0, minute = 0, second = 0 }) {
  const totalDays = (year * DAYS_PER_YEAR) + monthStartDay(month) + (day - 1);
  return (totalDays * SECONDS_PER_DAY) + (hour * 3600) + (minute * 60) + second;
}

/** Absolute calendar seconds → date parts (same shape as CalendarData#timeToComponents, plus 1-based dayOfYear). */
export function secondsToDate(seconds) {
  const totalDays = Math.floor(seconds / SECONDS_PER_DAY);
  let rest = seconds - (totalDays * SECONDS_PER_DAY);
  const year = Math.floor(totalDays / DAYS_PER_YEAR);
  const day = totalDays - (year * DAYS_PER_YEAR);
  let dayOfMonth = day;
  let month = 0;
  for (; month < MONTHS.length - 1; month++) {
    if (dayOfMonth < MONTHS[month].days) break;
    dayOfMonth -= MONTHS[month].days;
  }
  const hour = Math.floor(rest / 3600); rest -= hour * 3600;
  const minute = Math.floor(rest / 60); rest -= minute * 60;
  const dayOfWeek = ((totalDays % 7) + 7) % 7;
  return { year, day, dayOfYear: day + 1, month, dayOfMonth, dayOfWeek, hour, minute, second: rest };
}

export function seasonOf(dayOfYear) {
  return SEASONS.find((s) => (s.dayStart <= s.dayEnd
    ? dayOfYear >= s.dayStart && dayOfYear <= s.dayEnd
    : dayOfYear >= s.dayStart || dayOfYear <= s.dayEnd)) ?? null;
}

export const PHASES = [
  { icon: "🌕", name: "보름달" },
  { icon: "🌖", name: "기우는 달" },
  { icon: "🌗", name: "하현달" },
  { icon: "🌘", name: "그믐달" },
  { icon: "🌑", name: "삭(새 달)" },
  { icon: "🌒", name: "초승달" },
  { icon: "🌓", name: "상현달" },
  { icon: "🌔", name: "차오르는 달" }
];

export const MOONS = [
  { key: "luna", name: "루나", en: "Luna", period: 28, fullDay: 186 }, // Richfest 4
  { key: "celene", name: "셀레네", en: "Celene", period: 91, fullDay: 4 } // Needfest 4
];

/** Phase of a moon on a 1-based day of year. `daysToFull` = whole days until the next full moon (0 = full today). */
export function moonPhase(moon, dayOfYear) {
  const since = (((dayOfYear - moon.fullDay) % moon.period) + moon.period) % moon.period;
  const phase = PHASES[Math.round((since / moon.period) * 8) % 8];
  return { ...moon, phase, since, daysToFull: since === 0 ? 0 : moon.period - since };
}
