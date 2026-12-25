import { expect, test } from "vitest";
import { findStudents } from "./findStudents";

const students = ["Maya Reyes", "Zoë Martin", "José Núñez", "Mei Lin Chen", "Omar Haddad", "Nora O'Brien-Smith"].map(
  (name, index) => ({ id: index + 1, name, reason: "On track" }),
);
const find = (typed: string) => findStudents(students, typed).map((student) => student.name);

test("part of a name is enough, from the start, the middle or the last name", () => {
  expect(find("may")).toEqual(["Maya Reyes"]);
  expect(find("eye")).toEqual(["Maya Reyes"]);
  expect(find("mei lin c")).toEqual(["Mei Lin Chen"]);
});

test("several matches keep the order of the page", () => {
  expect(find("ma")).toEqual(["Maya Reyes", "Zoë Martin", "Omar Haddad"]);
});

test("capital letters, accents, spaces and small marks don't matter", () => {
  expect(find("MAYA reyes ")).toEqual(["Maya Reyes"]);
  expect(find("zoe")).toEqual(["Zoë Martin"]);
  expect(find("jose nunez")).toEqual(["José Núñez"]);
  expect(find("máya")).toEqual(["Maya Reyes"]);
  expect(find("o’brien smith")).toEqual(["Nora O'Brien-Smith"]); // The curly ’ of a phone keyboard.
});

test("nobody matches an unknown name, or an empty box", () => {
  expect(find("xyz")).toEqual([]);
  expect(find("  ")).toEqual([]);
});
