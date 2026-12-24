// Settings for the Prisma command line tool (migrations and seeding).
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // Read directly, not with env(), so Vercel can build without this one.
  datasource: { url: process.env.DIRECT_URL },
});
