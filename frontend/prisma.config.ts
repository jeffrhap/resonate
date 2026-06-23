// Prisma 7 moved CLI config out of package.json into prisma.config.ts.
// When this file is present, Prisma does NOT auto-load .env, so we load it here
// for `prisma migrate` / `prisma db seed` (the app itself gets env from Next).
// Prisma 7 requires Migrate's connection URLs to live here (no longer in the
// schema datasource). The runtime client connects via the adapter (src/lib/db.ts).
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrate connects with the DIRECT (non-pooled) connection. The app runtime
    // uses the pooled DATABASE_URL via the adapter (src/lib/db.ts) instead.
    url: env("DIRECT_URL"),
  },
});
