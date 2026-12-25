// Resets the demo data every night. vercel.json sets the time, and Vercel sends the secret.
import { hasSecret } from "@/lib/demo/hasSecret";
import { resetDemoData } from "@/lib/demo/resetDemoData";
import { logProblem } from "@/lib/logProblem";

export async function POST(request: Request) {
  if (!hasSecret(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ reset: false }, { status: 401 });
  }
  try {
    return Response.json({ reset: true, students: await resetDemoData() });
  } catch (error) {
    return Response.json({ reset: false, error: logProblem("reset the demo data", error) }, { status: 500 });
  }
}
