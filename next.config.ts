import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // In development Next prints everything sent to app/actions.ts. That would put names and notes in the log.
  logging: { serverFunctions: false },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
