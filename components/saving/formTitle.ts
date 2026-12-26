// The words at the top of each form.
import { easternDay, easternTime, shortDate } from "@/lib/dates";
import type { FormToOpen } from "@/lib/saving/forms";

export function formTitle(form: FormToOpen, studentName: string): { title: string; detail?: string } {
  switch (form.name) {
    case "Log contact":
      return { title: `Log contact with ${studentName}` };
    case "Add":
      return { title: "Add a task or session", detail: studentName };
    case "Update deadline":
      return { title: form.title, detail: `${studentName}, due ${shortDate(form.date)}` };
    case "Book session":
      return { title: `Book a session with ${studentName}` };
    case "Update session": {
      const when = `${shortDate(easternDay(form.startsAt))} at ${easternTime(form.startsAt)} US Eastern`;
      return { title: `Session with ${studentName}`, detail: when };
    }
    case "Change date":
      return { title: form.title, detail: `${studentName}, due ${shortDate(form.date)}` };
    case "Fix MCAT date":
      return { title: "Which MCAT date is right?", detail: `${studentName}. The others will be hidden.` };
    default:
      return { title: `${form.name} for ${studentName}` };
  }
}
