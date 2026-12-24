# Counselor review

A weekly review tool for medical school admissions counselors. It will show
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

## Check it

```bash
npm run lint
npm run build
```
