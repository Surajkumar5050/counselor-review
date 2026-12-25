// Calendar day helpers. A "day" is a Date at midnight UTC, which is how
// date columns arrive from the database. "Today" always means US Eastern.
const timeZone = "America/New_York";
const oneDay = 24 * 60 * 60 * 1000;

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

// Students interviewing now start med school in this year. From July on, that means next year.
export function interviewingYear(today: Date) {
  const year = today.getUTCFullYear();
  const isJulyOrLater = today.getUTCMonth() >= 6;
  return isJulyOrLater ? year + 1 : year;
}
