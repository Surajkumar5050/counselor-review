// Before a reset: is this the database the command is meant for? Gives back what's wrong, or null.
import { isLocalDatabase } from "../isLocalDatabase";

export function checkTarget(place: "your computer" | "live site", address: string | undefined) {
  const isLocal = isLocalDatabase(address);
  if (place === "your computer" && !isLocal) {
    return "Stopped: DATABASE_URL in .env isn't a database on this computer. To reset the live demo, use npm run live:reset.";
  }
  if (place === "live site" && (isLocal || !address)) {
    return "Stopped: DATABASE_URL in .env.live isn't the live database.";
  }
  return null;
}
