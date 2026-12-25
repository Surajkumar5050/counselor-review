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
npm test          # ranking rules and what the pages show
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
sorts them into sections, and `components` draws each part. The buttons are
visible but switched off until their steps in the plan below.

## The student page

Clicking a name opens `app/students/[id]/page.tsx`. `lib/student` loads one
student and sorts their tasks, dates, notes and profile. The reasons come from
the same ranking code as the review page. It's view only for now.

## Build plan

- [x] 1. Bare app, live on Vercel
- [x] 2. Tables and 36 fictional students
- [x] 3. Ranking rules with tests
- [x] 4. Weekly review list, after a design sketch
- [x] 5. Student page
- [ ] 6. Log contact and Reviewed, with history
- [ ] 7. Undo
- [ ] 8. Other actions: tasks, dates, sessions, fix info
- [ ] 9. Suggest tasks from session notes, using AI. The counselor approves or edits every suggestion before it saves. The ranking stays rule based.
- [ ] 10. Demo reset, limits and safe error logs
- [ ] 11. Phone and keyboard pass
- [ ] 12. Playwright test of the main flow
- [ ] 13. Final README and live check
