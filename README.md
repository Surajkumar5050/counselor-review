# Counselor review

Maya's application was due yesterday. Ana has an interview tomorrow and hasn't
practiced. Devon's essay is 12 days late. A counselor has 36 students like this and
about 20 minutes a week. This tool tells them who to call first.

It's a weekly review page for med school admissions counselors, who do this today from
memory and a spreadsheet.

Try it: https://counselor-review.vercel.app

There's no login and every student is made up. Click anything you like, it all
resets at 4 am Eastern.

![The weekly review, with Maya, Ana and Marcus under Urgent](docs/weekly-review.png)

## Who comes first, and why

Maya is one day late and Devon is twelve, but Maya is on top. Her deadline belongs to
a school, and she can't move it. Devon's essay date was agreed with his counselor, so
the two of them can pick a new one.

I wrote the whole order down as six rules. The first one that fits decides your place
in the list, and the others show up as extra reasons.

1. A school deadline that was missed or is within 7 days, or an MCAT or interview
   within 3 days with no prep session
2. A late task, most days late first
3. An MCAT or interview within 14 days with no prep session
4. No contact for 21 days
5. Something important is missing or doesn't match
6. On track

Ana and Priya have the same problem, no prep session. Ana's interview is tomorrow, so
she's urgent. Priya's MCAT is 12 days away, so she can wait until after the urgent
calls.

Each student gets a reason in words, like "Personal statement draft 12 days late". I
didn't want a score. "Devon: 74" doesn't tell you to ask about his essay.

Some records are wrong on purpose, because real ones are. Zoe has two MCAT dates.
Tasha is marked as gap year but graduates in May. The page doesn't pick a side. It
shows what doesn't match and gives you a button to fix it.

If you mark Caleb reviewed on Monday, he's gone until next Monday. But if something
new comes up on Wednesday, he's back on Wednesday, with a line saying it's new. I
didn't want a missed deadline to sit there unseen until Monday.

## What I changed my mind about

My first design was a table. It was tidy and it felt like the same spreadsheet
counselors already have. Every row looked the same, so Maya's missed deadline had the
same weight as Noah's missing test date. I split the list into Urgent, This week and
Check their info, gave the urgent students bigger text, and folded the 26 who are fine
into one line.

## On a phone

The list becomes one student after another, with buttons big enough for a thumb. Maya,
Ana and Marcus come first, so you see the urgent ones before you scroll. Forms slide up
from the bottom. On a student's page the profile, goals and their own words stay closed
until you tap them, so it isn't a long scroll.

## What I left out

Essay editing, AMCAS activities and a separate sessions page. I wanted the 20 minutes
to work before I added a second job.

There's no AI in the ranking. A counselor should be able to say why Maya is first
without asking a model. I use it in one small place. Session notes look like this one
of Ana's: "debrief colorado. felt ok, froze on 'tell me about a failure'. needs 2-3
stories ready". There's a task in there, and it's easy to forget. So each note has a
button that suggests tasks and quotes the words they came from. Nothing is saved until
the counselor adds it.

## What isn't perfect

- Ben is above Caleb because his activities list is one day late. Caleb hasn't had
  any contact for 31 days. The rules put late work first, and I'm not sure a counselor
  would agree with me there.
- I haven't watched a real counselor use this. Numbers like 21 days without contact
  are my best guess. They're all in `lib/ranking/limits.ts`, so they're quick to change.
- Everyone who opens the link shares the same 36 students. If someone else is clicking
  around, you'll see their changes. Real students would need a login first.
- I tried the task suggestions on 8 notes and 7 came out right. In the other one it
  turned one essay job into two tasks.
- Upcoming MCAT dates are counted from today, so they won't match real test days.
- The browser test only uses Chromium, and I haven't tried the app with a real screen
  reader.

## What I'd do next

Sit with a counselor during a real weekly review and watch where they stop. Check my
numbers with them, starting with the 21 days. Then add a login, so each counselor sees
only their own students.

## Run it

You need Node (I use 24) and an empty Postgres database. Mine is on Supabase, which
gives you two addresses. With a plain Postgres, use the same one twice. Seeding clears
the database first, so don't point it at one you care about.

```bash
npm install
cp .env.example .env   # fill in the two database addresses, the other two are optional
npx prisma generate
npm run db:migrate
npm run db:seed        # adds the 36 students, with dates counted from today
npm run dev
```

To check it:

```bash
npm test               # the ranking rules, saving, undo and bad input
npm run ranking        # prints the list in order, to compare with the page
npm run test:e2e       # logs a call with Caleb, reviews him and undoes it, in a browser
npm run suggestions    # asks the real AI about the 8 notes, which costs a little money
```

The browser test needs `npx playwright install chromium` once. It starts its own small
database on your computer and refuses to run on any other. GitHub runs it on every push,
along with lint, types and the unit tests.

## Where to look in the code

It's Next.js, TypeScript, Tailwind and Prisma, running on Vercel.

- `lib/ranking`: the six rules, with no database code
- `lib/review` and `lib/student`: what the two pages show
- `components`: how they look
- `lib/saving`: every form, the history and undo
- `lib/suggestions`: the AI part, up to 10 notes a day per visitor
- `lib/demo`: the nightly reset
- `prisma`: the tables and the 36 students
- `e2e`: the browser test

## How I built it

I built this with Claude Code. I decided the ranking rules, what to leave out and how it
should look, and checked each step on the live site before starting the next one.
