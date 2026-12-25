// Every browser test starts with this: fresh demo students, also on an empty database.
import { expect, type APIRequestContext } from "@playwright/test";

// The live site has another secret, so it would refuse this.
export async function freshStudents({ request }: { request: APIRequestContext }) {
  const reset = await request.post("/api/reset-demo", { headers: { authorization: "Bearer only-for-tests" } });
  expect(reset.ok()).toBe(true);
}
