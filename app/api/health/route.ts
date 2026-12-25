// Tells you if the live app can reach the database. Returns a count only, never student details.
import { connection } from "next/server";
import { db } from "@/lib/db";
import { logProblem } from "@/lib/logProblem";

export async function GET() {
  await connection(); // Run on every request, not once at build time.

  try {
    const students = await db.student.count();
    return Response.json({ database: "ok", students });
  } catch (error) {
    return Response.json({ database: "unreachable", error: logProblem("check the database", error) }, { status: 503 });
  }
}
