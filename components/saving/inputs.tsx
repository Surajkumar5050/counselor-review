"use client";
// The inputs the forms are made of.
import type { InputHTMLAttributes, ReactNode } from "react";
import { easternDay, isoDay } from "@/lib/dates";
import { longestNote } from "@/lib/saving/formRules";

const box = "w-full min-w-0 rounded-xl border-[1.5px] border-outline bg-white px-3 text-base font-normal";
export const oneLine = `h-12 appearance-none ${box}`;

export function today() {
  return isoDay(easternDay(new Date()));
}

// Tells the server what to do, for a form that only does one thing.
export function Action({ does }: { does: string }) {
  return <input type="hidden" name="action" value={does} />;
}

type Option = { value: string; label: string };
type ChoiceProps = {
  name: string;
  label: string;
  options: Option[];
  chosen?: string;
  onChoose?: (value: string) => void;
};

// A few buttons where one can be picked. The picked one is light with a check, so it never looks like Save.
export function Choice({ name, label, options, chosen, onChoose }: ChoiceProps) {
  return (
    <fieldset className={`grid gap-2 ${options.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex h-12 cursor-pointer items-center justify-center gap-1 rounded-full border-[1.5px] border-outline font-semibold text-accent has-checked:border-accent has-checked:bg-highlight has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            required
            defaultChecked={option.value === chosen}
            onChange={() => onChoose?.(option.value)}
            className="peer sr-only"
          />
          <CheckMark />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function CheckMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="hidden size-3 shrink-0 fill-none min-[360px]:size-3.5 stroke-current stroke-[2.5] peer-checked:block"
    >
      <path d="M3 8.5l3.2 3.2L13 4.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Labeled({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 font-medium">
      <span>
        {label} {hint && <span className="font-normal text-quiet">({hint})</span>}
      </span>
      {children}
    </label>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

// One line to fill in. All of them are needed, only notes are optional.
export function Field({ label, hint, ...input }: InputProps) {
  return (
    <Labeled label={label} hint={hint}>
      <input required className={oneLine} {...input} />
    </Labeled>
  );
}

export function NoteField({ label = "Note", start }: { label?: string; start?: string | null }) {
  return (
    <Labeled label={label} hint="optional">
      <textarea name="note" rows={3} maxLength={longestNote} defaultValue={start ?? ""} className={`py-2 ${box}`} />
    </Labeled>
  );
}
