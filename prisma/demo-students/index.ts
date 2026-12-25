// All 36 demo students, with dates counted from the day it is now.
// Their ids follow this order, so add new ones at the end of the last group to keep every link the same.
import { demoDays, type DemoStudent } from "./helpers";
import { messy } from "./messy";
import { needsAttention } from "./needs-attention";
import { preparingToApply } from "./preparing-to-apply";
import { studyingForMcat } from "./studying-for-mcat";
import { waitingOnInterviews } from "./waiting-on-interviews";

export function demoStudents(now: Date): DemoStudent[] {
  const days = demoDays(now);
  const groups = [needsAttention, messy, waitingOnInterviews, studyingForMcat, preparingToApply];
  return groups.flatMap((group) => group(days));
}
