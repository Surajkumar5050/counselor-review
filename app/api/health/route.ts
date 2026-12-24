// Tells you if the live app can reach the database. Returns a count only, never student details.
import { connection } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  await connection(); // Run on every request, not once at build time.

  try {
    const students = await db.student.count();
    return Response.json({ database: "ok", students });
  } catch {
    // The raw error can include the database address, so it is not logged or returned.
    console.error("Health check: could not read from the database");
    return Response.json({ database: "unreachable" }, { status: 503 });
  }
}
