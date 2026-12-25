// Limits how many saves one visitor can make in a day. Undo and Mark reviewed count too.
import { countOne, visitorCode } from "../dailyCounts";
import { easternDay } from "../dates";

const perVisitor = 300; // Trying everything takes far fewer, even for a few people who share one address.

// False when this visitor has none left today.
export function takeSave(headers: Headers) {
  const today = easternDay(new Date());
  return countOne("save_counts", today, visitorCode(headers, today), perVisitor);
}
