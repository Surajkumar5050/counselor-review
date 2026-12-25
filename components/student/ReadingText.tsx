"use client";
// What it says while the AI reads a note. After a few seconds it says that it's still busy.
import { useEffect, useState } from "react";

const slowAfter = 5_000;

export function ReadingText() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), slowAfter);
    return () => clearTimeout(timer);
  }, []);

  return isSlow ? "Still reading, this can take a few more seconds" : "Reading the note…";
}
