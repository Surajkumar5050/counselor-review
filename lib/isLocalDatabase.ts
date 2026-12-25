// Is this a database on this computer? The browser test refuses to run on anything else.
export function isLocalDatabase(address = "") {
  if (!URL.canParse(address)) return false;
  const { hostname, searchParams } = new URL(address);
  return ["localhost", "127.0.0.1"].includes(hostname) && !searchParams.has("host");
}
