"use client";
// A button that opens a form. Every form in the app opens from here.
import { useState } from "react";
import { placesNear } from "@/lib/focus";
import type { FormToOpen } from "@/lib/saving/forms";
import { SaveForm } from "./SaveForm";

type Props = {
  form: FormToOpen;
  studentId: number;
  studentName: string;
  label?: string; // A shorter label, for a button right beside what it changes.
  about?: string; // What that is, for screen readers.
  onSaved?: () => void;
  className: string;
};

export function FormButton({ form, studentId, studentName, label = form.name, about, onSaved, className }: Props) {
  const [places, setPlaces] = useState<string[] | null>(null); // Set while the form is open.

  return (
    <>
      <button
        type="button"
        aria-label={about ? `${label}: ${about}` : `${label} for ${studentName}`}
        aria-haspopup="dialog"
        onClick={(event) => setPlaces(placesNear(event.currentTarget))}
        className={`cursor-pointer ${className}`}
      >
        {label}
      </button>
      {places && (
        <SaveForm
          form={form}
          studentId={studentId}
          studentName={studentName}
          returnTo={places}
          onClose={() => setPlaces(null)}
          onSaved={onSaved}
        />
      )}
    </>
  );
}
