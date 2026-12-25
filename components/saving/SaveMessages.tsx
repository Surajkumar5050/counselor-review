"use client";
// Shows a small message after every save, on any page. The layout wraps the whole app in this.
import { createContext, useContext, useState, type ReactNode } from "react";
import type { SaveResult } from "@/lib/saving/save";
import { SaveMessage } from "./SaveMessage";

export type Message = SaveResult & { returnTo: string[] }; // Where the keyboard goes when the message closes.

const ShowMessage = createContext<(message: Message) => void>(() => {});

export const useShowMessage = () => useContext(ShowMessage);

export function SaveMessages({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<{ number: number; message: Message } | null>(null);

  // The number makes each message a new one, so its time starts again.
  function show(message: Message) {
    setCurrent((last) => ({ number: (last?.number ?? 0) + 1, message }));
  }

  return (
    <ShowMessage value={show}>
      {children}
      <div role="status">
        {current && <SaveMessage key={current.number} message={current.message} onClose={() => setCurrent(null)} />}
      </div>
    </ShowMessage>
  );
}
