"use client";
// Opens the form to log a call, email or text.
import { useState } from "react";
import { placeOf, placesNextTo } from "@/lib/focus";
import { LogContactForm } from "./LogContactForm";

type Props = { studentId: number; studentName: string; className: string };

export function LogContactButton({ studentId, studentName, className }: Props) {
  const [places, setPlaces] = useState<string[] | null>(null); // Set while the form is open.

  return (
    <>
      <button
        type="button"
        aria-label={`Log contact for ${studentName}`}
        aria-haspopup="dialog"
        onClick={({ currentTarget }) => setPlaces([placeOf(currentTarget), ...placesNextTo(currentTarget)])}
        className={`cursor-pointer ${className}`}
      >
        Log contact
      </button>
      {places && (
        <LogContactForm
          studentId={studentId}
          studentName={studentName}
          returnTo={places}
          onClose={() => setPlaces(null)}
        />
      )}
    </>
  );
}
