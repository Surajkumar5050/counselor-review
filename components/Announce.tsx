"use client";
// Tells screen readers that a page is loading or ready. The layout has the hidden line they listen to,
// because it has to stay in place while pages change.
import { useEffect } from "react";
import { announceId } from "./announceId";

export function Announce({ text }: { text: string }) {
  useEffect(() => {
    const line = document.getElementById(announceId);
    if (line) line.textContent = text;
  }, [text]);

  return null;
}
