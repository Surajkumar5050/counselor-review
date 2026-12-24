-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CurrentStatus" AS ENUM ('sophomore', 'junior', 'senior', 'gap_year', 'graduate_student', 'working');

-- CreateEnum
CREATE TYPE "TargetDegree" AS ENUM ('MD', 'DO', 'MD_PhD');

-- CreateEnum
CREATE TYPE "KeyDateType" AS ENUM ('deadline', 'mcat', 'interview');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('booked', 'held', 'missed', 'cancelled');

-- CreateEnum
CREATE TYPE "ContactType" AS ENUM ('call', 'email', 'text');

-- CreateTable
CREATE TABLE "students" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "pronouns" TEXT,
    "homeState" TEXT,
    "startedOn" DATE NOT NULL,
    "currentStatus" "CurrentStatus",
    "school" TEXT,
    "degree" TEXT,
    "gpa" DECIMAL(3,2),
    "graduationDate" DATE,
    "mcatScore" INTEGER,
    "clinicalHours" INTEGER,
    "researchHours" INTEGER,
    "volunteerHours" INTEGER,
    "experienceNotes" TEXT,
    "targetDegree" "TargetDegree",
    "isReapplicant" BOOLEAN NOT NULL DEFAULT false,
    "entryYear" INTEGER,
    "specialties" TEXT,
    "targetSchools" TEXT,
    "goals" TEXT,
    "values" TEXT,
    "helpWanted" TEXT,
    "lastReviewedAt" TIMESTAMP(3),
    "reasonsAtReview" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "key_dates" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "type" "KeyDateType" NOT NULL,
    "title" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "key_dates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" DATE NOT NULL,
    "completedAt" TIMESTAMP(3),
    "removedAt" TIMESTAMP(3),

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "status" "SessionStatus" NOT NULL,
    "notes" TEXT,
    "removedAt" TIMESTAMP(3),

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "type" "ContactType" NOT NULL,
    "contactedOn" DATE NOT NULL,
    "note" TEXT,
    "removedAt" TIMESTAMP(3),

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "changes" (
    "id" SERIAL NOT NULL,
    "studentId" INTEGER NOT NULL,
    "recordType" TEXT NOT NULL,
    "recordId" INTEGER NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "changes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "key_dates_studentId_idx" ON "key_dates"("studentId");

-- CreateIndex
CREATE INDEX "tasks_studentId_idx" ON "tasks"("studentId");

-- CreateIndex
CREATE INDEX "sessions_studentId_idx" ON "sessions"("studentId");

-- CreateIndex
CREATE INDEX "contacts_studentId_idx" ON "contacts"("studentId");

-- CreateIndex
CREATE INDEX "changes_studentId_idx" ON "changes"("studentId");

-- AddForeignKey
ALTER TABLE "key_dates" ADD CONSTRAINT "key_dates_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "changes" ADD CONSTRAINT "changes_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Turn on row level security with no policies. This blocks everyone except
-- the database owner, which is the user our server connects as.
ALTER TABLE "students" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "key_dates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "contacts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "changes" ENABLE ROW LEVEL SECURITY;
-- Prisma's own list of applied migrations.
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
