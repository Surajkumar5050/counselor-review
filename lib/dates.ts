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

// For example "Feb 7".
export function shortDate(day: Date) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(day);
}

// Students interviewing now start med school in this year. From July on, that means next year.
export function interviewingYear(today: Date) {
  const year = today.getUTCFullYear();
  const isJulyOrLater = today.getUTCMonth() >= 6;
  return isJulyOrLater ? year + 1 : year;
}
