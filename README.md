# Counselor review

A weekly review tool for medical school admissions counselors. It shows
which students need attention first, why, and what to do next.

All student records are fictional.

## Run it locally

```bash
npm install
cp .env.example .env   # then fill in the two connection strings. The AI key and CRON_SECRET are optional
npx prisma generate
npm run db:migrate     # create the tables
npm run db:seed        # add 36 demo students
npm run dev
```

Then open http://localhost:3000. To check the database, open
http://localhost:3000/api/health.

`npm run db:seed` resets the demo: it clears everything and adds a fresh set, with
dates counted from today. The students are in `prisma/demo-students`.

Upcoming MCAT dates are also counted from today, so they won't always match a
real test day. The real test only runs January to September. Past MCAT dates
always fall in those months.

## Check it

```bash
npm test          # ranking rules, what the pages show, undo, bad input and AI answers
npm run ranking   # print the ranked list from the database
npm run suggestions   # ask the real AI about 8 notes and compare (needs the key)
npm run lint
npm run build
npm run test:e2e  # the main flow in a real browser, at desktop and phone size
```

The browser test needs `npx playwright install chromium` once. It clears its
database, so it has its own: `npm run test:db` starts a small Postgres on your
computer, with no Docker (`npx prisma dev stop counselor-review-test` stops it).
`playwright.config.ts` stops with an error if the address isn't on this computer, so
it can't reach the live one. It has no AI key, so it never calls the AI.

## How the ranking works

The rules are plain code in `lib/ranking`, with no AI and no scores.

1. A school deadline missed or within 7 days, or an MCAT or interview within 3 days with no prep session booked
2. A late task, most days late first
3. An MCAT or interview within 14 days with no prep session booked
4. No contact for 21 days or more
5. Important info missing or conflicting
6. On track

A session held in the last 7 days also counts as prep.

The first rule that matches sets a student's position. The rest show as extra
reasons. Ties go to the earliest date, then the longest without contact, then
name. The day limits are all in `lib/ranking/limits.ts`.

## The review page

`app/page.tsx` shows the page. `lib/review` loads the students, ranks them and
sorts them into sections, and `components` draws each part. Every action
button opens a short form, and Mark reviewed saves in one click.

Mark reviewed saves the reasons the student had at that moment. If a new reason
comes up in the same week, they return to the list. Every review starts fresh on
Monday, US Eastern time.

## The student page

Clicking a name opens `app/students/[id]/page.tsx`. `lib/student` loads one
student and sorts their tasks, dates, notes and profile. The reasons come from
the same ranking code as the review page.

## Saving and undo

Every form goes the same way:

1. `lib/saving/checkForm.ts` checks what the browser sent, with zod.
2. `lib/saving/planEdit.ts` decides what changes, or why it can't. It has no
   database code, so the tests rank its result with the real ranking rules.
3. `lib/saving/save.ts` saves it. `records.ts` knows how to read and change each
   table, and undo uses it too.

- Each change saves together with its line in the `changes` table, or not at all.
- Each form has its own id, so sending it twice saves it once.
- Nothing is deleted. Undo puts the old values back, or hides something that was
  added, and adds its own line to the history.
- Fixing an MCAT date hides the wrong one. All of a student's MCAT dates count as
  one change, so one undo brings them back.
- Session times are typed in US Eastern and saved as the exact moment.
- If the record was changed again later, undo leaves it alone and says so.

## Suggested tasks

Each session or contact with a note has a "Suggest tasks" button. It asks Claude
Haiku 5.5 for up to 3 tasks. The counselor edits, adds or ignores each one. Add
goes through the same form, history and undo as any other task. The AI never
saves anything, and it has no part in the ranking.

It needs `ANTHROPIC_API_KEY` in `.env` and on Vercel. Without it, the button says
suggestions aren't turned on, and everything else works.

- `lib/suggestions/prompt.ts` has the rules and what is sent: the note, its date,
  today's date and the titles of open tasks. We add no name, school or score. The
  note goes as it was written.
- `checkAnswer.ts` checks every answer. A task is dropped if its quote isn't in
  the note or it is already open. A due date is left empty unless the note has
  the words for it.
- `suggestTasks.ts` is the whole flow. The tests run it with a fake AI.
- `store.ts` keeps answers, so the same note is not paid for twice. It also holds
  the limits: 10 a day for one visitor and 50 a day for everyone. Visitors are
  counted with a code that changes daily, never their address.
- One call waits 15 seconds at most and is never repeated by itself.
- It has its own route, `app/api/suggest-tasks`, because server actions wait for
  each other and a slow answer would hold up saving.

## The public demo

**Reset.** Every night at 4 am US Eastern, Vercel Schedules calls
`app/api/reset-demo` (the time is in `vercel.json`). It only runs with
`CRON_SECRET`. On the free plan it starts between 4:00 and 4:15, and Vercel says a
run can sometimes be late. `npm run db:seed` does the same by hand.

- Both use `lib/demo/resetDemoData.ts`. It is one transaction, so if anything
  fails, the old data stays.
- Students always get the same ids, so links keep working.
- The daily limits are not reset.

**Limits.** 300 saves a day per visitor, counting undo and Mark reviewed
(`lib/saving/takeSave.ts`). 30 tasks, 30 contacts and 30 sessions per student, 100
characters for a task and 1,000 for a note (`lib/saving/formRules.ts`). Visitors
are counted with a code that changes daily, never their address.

**Error logs.** `lib/logProblem.ts` logs what failed, the kind of error, the time
and a short id. The visitor sees the same id. The full error is never logged,
because it can hold names, notes or the database address. For a page that can't
load, Next adds a line of its own with the same id and none of the original error.

## Build plan

- [x] 1. Bare app, live on Vercel
- [x] 2. Tables and 36 fictional students
- [x] 3. Ranking rules with tests
- [x] 4. Weekly review list, after a design sketch
- [x] 5. Student page
- [x] 6. Log contact and Reviewed, with history
- [x] 7. Undo
- [x] 8. Other actions: tasks, dates, sessions, fix info
- [x] 9. Suggest tasks from session notes, using AI. The counselor approves or edits every suggestion before it saves. The ranking stays rule based.
- [x] 10. Demo reset, limits and safe error logs
- [x] 11. Phone and keyboard pass
- [x] 12. Playwright test of the main flow
- [ ] 13. Final README and live check
