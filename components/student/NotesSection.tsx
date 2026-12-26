// Past sessions and contacts. The newest note is open, older ones wait behind one line.
import { splitNotes } from "@/lib/student/splitNotes";
import type { Line } from "@/lib/student/types";
import { FormButton } from "../saving/FormButton";
import { NoteList } from "./NoteList";
import { Section } from "./Section";
import { SmallFold } from "./SmallFold";
import { smallButton } from "./smallButton";

// The button is left out when the main button at the top already says Log contact.
type Props = { studentId: number; studentName: string; history: Line[]; hasLogButton: boolean };

export function NotesSection({ history, hasLogButton, ...student }: Props) {
  const { shown, earlier } = splitNotes(history);

  return (
    <Section
      title="Last notes"
      button={
        hasLogButton && (
          <FormButton
            form={{ name: "Log contact" }}
            {...student}
            className={`-my-1.5 -mr-3 font-semibold text-accent ${smallButton}`}
          />
        )
      }
    >
      <NoteList lines={shown} list="history" empty="No sessions or contacts yet" {...student} />
      {earlier.length > 0 && (
        <SmallFold label={earlier.length === 1 ? "1 earlier note" : `${earlier.length} earlier notes`}>
          <NoteList lines={earlier} {...student} />
        </SmallFold>
      )}
    </Section>
  );
}
