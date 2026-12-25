-- CreateTable
CREATE TABLE "suggestion_answers" (
    "key" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "suggestion_answers_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "suggestion_counts" (
    "day" DATE NOT NULL,
    "visitor" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "suggestion_counts_pkey" PRIMARY KEY ("day","visitor")
);

-- Same as the other tables: only the server can reach them.
ALTER TABLE "suggestion_answers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "suggestion_counts" ENABLE ROW LEVEL SECURITY;
