// Calendar day helpers. A "day" is a Date at midnight UTC, which is how
// date columns arrive from the database. "Today" always means US Eastern.
const timeZone = "America/New_York";
const oneHour = 60 * 60 * 1000;
const oneDay = 24 * oneHour;

// The Eastern calendar day a moment falls on. Use easternDay(new Date()) for today.
export function easternDay(moment: Date) {
  return new Date(new Intl.DateTimeFormat("en-CA", { timeZone }).format(moment));
}

// 3 means in three days, -3 means three days ago.
export function daysUntil(day: Date, today: Date) {
  return Math.round((day.getTime() - today.getTime()) / oneDay);
}

export function addDays(day: Date, days: number) {
  return new Date(day.getTime() + days * oneDay);
}

export function addYears(day: Date, years: number) {
  const date = new Date(day);
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return date;
}

// For example "2026-12-25", the way date inputs want it.
export function isoDay(day: Date) {
  return day.toISOString().slice(0, 10);
}

// The Monday that starts this day's week.
export function mondayOf(day: Date) {
  const daysSinceMonday = (day.getUTCDay() + 6) % 7;
  return addDays(day, -daysSinceMonday);
}

// For example "Feb 7".
export function shortDate(day: Date) {
  return formatDay(day, { month: "short", day: "numeric" });
}

// For example "Feb 7, 2027".
export function dateWithYear(day: Date) {
  return formatDay(day, { month: "short", day: "numeric", year: "numeric" });
}

// For example "February 7".
export function longDate(day: Date) {
  return formatDay(day, { month: "long", day: "numeric" });
}

// For example "Mon", or "Monday" when long.
export function dayName(day: Date, length: "short" | "long") {
  return formatDay(day, { weekday: length });
}

function formatDay(day: Date, format: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { ...format, timeZone: "UTC" }).format(day);
}

// For example "11 am" or "1:30 pm".
export function easternTime(moment: Date) {
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(moment);
  return time.replace(":00", "").replace(/\s/, " ").toLowerCase();
}

// For example "15:30", the way time inputs want it.
export function easternClock(moment: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(moment);
}

// The moment it is this day and time in US Eastern. Null for a time the clocks skip in March.
export function easternMoment(day: string, time: string) {
  const inUtc = new Date(`${day}T${time}Z`).getTime();
  const hoursBehind = [4, 5]; // Summer and winter.
  return (
    hoursBehind
      .map((hours) => new Date(inUtc + hours * oneHour))
      .find((moment) => isoDay(easternDay(moment)) === day && easternClock(moment) === time) ?? null
  );
}

// Students interviewing now start med school in this year. From July on, that means next year.
export function interviewingYear(today: Date) {
  const year = today.getUTCFullYear();
  const isJulyOrLater = today.getUTCMonth() >= 6;
  return isJulyOrLater ? year + 1 : year;
}
