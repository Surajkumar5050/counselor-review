-- CreateTable
CREATE TABLE "save_counts" (
    "day" DATE NOT NULL,
    "visitor" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "save_counts_pkey" PRIMARY KEY ("day","visitor")
);

-- Same as the other tables: only the server can reach it.
ALTER TABLE "save_counts" ENABLE ROW LEVEL SECURITY;
