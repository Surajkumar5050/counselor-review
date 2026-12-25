// The other problems a student has. Real ones, so they read as normal text, but clearly under the main reason.
export function AlsoLine({ also }: { also: string[] }) {
  if (also.length === 0) return null;

  return (
    <p className="font-medium text-ink/85">
      <span className="font-normal text-quiet">Also:</span> {also.join(", ")}
    </p>
  );
}
