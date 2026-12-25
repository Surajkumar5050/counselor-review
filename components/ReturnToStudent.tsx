"use client";
// Coming back from a student's page, the address ends in "#student-5". This goes back to that student in the list.
import { useEffect } from "react";
import { showStudent } from "@/lib/showStudent";

export function ReturnToStudent() {
  useEffect(() => {
    const id = window.location.hash.match(/^#student-(\d+)$/)?.[1];
    if (!id) return;
    showStudent(Number(id));
    window.history.replaceState(null, "", "/"); // Done with it, so it can't jump again later.
  }, []);

  return null;
}
