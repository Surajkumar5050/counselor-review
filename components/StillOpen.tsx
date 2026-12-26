// The line for a student who was reviewed while something is still urgent. Their own page also says what ends it.
import { ReviewedCircle } from "./ReviewedCircle";

export function StillOpen({ until }: { until?: string }) {
  return (
    <p>
      <span className="mr-1.5 inline-block align-[-0.18em]">
        <ReviewedCircle isFilled isSmall />
      </span>
      Reviewed, still open{until && `. Stays in Urgent until ${until}.`}
    </p>
  );
}
