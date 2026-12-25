// The strip at the top of the page: open dates and booked sessions, from today to six days ahead.
import { addDays, dayName, daysUntil, easternDay, easternTime } from "../dates";
import type { StudentToRank } from "../ranking/types";

export type StripDay = {
  label: string; // "Today", then "Fri", "Sat" and so on.
  inWords: string; // "today" or "on Saturday", for screen readers.
  date: number;
  events: StripEvent[]; // Deadlines, MCATs and interviews first, then sessions by time.
};

export type StripEvent = {
  studentId: number;
  name: string;
  what: string; // "Mercer secondary due" or "11 am session".
  isFixedDate: boolean; // A deadline, MCAT or interview. A session can be moved.
};

// A busy day shows this many at first.
const shownOnBusyDay = 3;

type Student = StudentToRank & { id: number };

export function nextSevenDays(students: Student[], today: Date): StripDay[] {
  return [0, 1, 2, 3, 4, 5, 6].map((daysLeft) => {
    const day = addDays(today, daysLeft);
    return {
      label: daysLeft === 0 ? "Today" : dayName(day, "short"),
      inWords: daysLeft === 0 ? "today" : `on ${dayName(day, "long")}`,
      date: day.getUTCDate(),
      events: [...datesOn(day, students), ...sessionsOn(day, students)],
    };
  });
}

// What a day shows at first, and the rest for its "+2 more" button.
// If only one would be left, it shows too, because the button takes the same room.
export function splitBusyDay(events: StripEvent[]) {
  const rest = events.slice(shownOnBusyDay);
  return rest.length > 1 ? { first: events.slice(0, shownOnBusyDay), rest } : { first: events, rest: [] };
}

function datesOn(day: Date, students: Student[]) {
  return students.flatMap((student) =>
    student.keyDates
      .filter((keyDate) => !keyDate.completedAt && daysUntil(keyDate.date, day) === 0)
      .map(({ type, title }) => ({
        studentId: student.id,
        name: student.name,
        what: type === "deadline" ? `${title} due` : title,
        isFixedDate: true,
      })),
  );
}

// Earliest first.
function sessionsOn(day: Date, students: Student[]) {
  return students
    .flatMap((student) => student.sessions.map((session) => ({ student, ...session })))
    .filter((session) => session.status === "booked" && daysUntil(easternDay(session.startsAt), day) === 0)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
    .map(({ student, startsAt }) => ({
      studentId: student.id,
      name: student.name,
      what: `${easternTime(startsAt)} session`,
      isFixedDate: false,
    }));
}
