# Counselor review

A weekly review tool for medical school admissions counselors. It shows
which students need attention first, why, and what to do next.

All student records are fictional.

## Run it locally

```bash
npm install
cp .env.example .env   # then fill in the two connection strings
npx prisma generate
npm run db:migrate     # create the tables
npm run db:seed        # add 36 demo students
npm run dev
```

Then open http://localhost:3000. To check the database, open
http://localhost:3000/api/health.

`npm run db:seed` clears everything and adds a fresh set, with dates counted from
today. The students are in `prisma/demo-students`.

Upcoming MCAT dates are also counted from today, so they won't always match a
real test day. The real test only runs January to September. Past MCAT dates
always fall in those months.

## Check it

```bash
npm test          # ranking rules, what the pages show, undo and bad input
npm run ranking   # print the ranked list from the database
npm run lint
npm run build
```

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
sorts them into sections, and `components` draws each part. Log contact and Mark
reviewed work. The other action buttons are switched off until step 8 below.

Mark reviewed saves the reasons the student had at that moment. If a new reason
comes up in the same week, they return to the list. Every review starts fresh on
Monday, US Eastern time.

## The student page

Clicking a name opens `app/students/[id]/page.tsx`. `lib/student` loads one
student and sorts their tasks, dates, notes and profile. The reasons come from
the same ranking code as the review page.

## Saving and undo

The buttons call `app/actions.ts`, which checks the input with zod and then calls
`lib/saving/save.ts`.

- Each change saves together with its line in the `changes` table, or not at all.
- Each form has its own id, so sending it twice saves it once.
- Nothing is deleted. Undo marks a contact as removed, or puts the last review
  back, and adds its own line to the history.
- If the record was changed again later, undo leaves it alone and says so.
- When saving fails, the log says what failed, with no names or notes.

## Build plan

- [x] 1. Bare app, live on Vercel
- [x] 2. Tables and 36 fictional students
- [x] 3. Ranking rules with tests
- [x] 4. Weekly review list, after a design sketch
- [x] 5. Student page
- [x] 6. Log contact and Reviewed, with history
- [x] 7. Undo
- [ ] 8. Other actions: tasks, dates, sessions, fix info
- [ ] 9. Suggest tasks from session notes, using AI. The counselor approves or edits every suggestion before it saves. The ranking stays rule based.
- [ ] 10. Demo reset, limits and safe error logs
- [ ] 11. Phone and keyboard pass
- [ ] 12. Playwright test of the main flow
- [ ] 13. Final README and live check
