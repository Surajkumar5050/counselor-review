// Labeled facts. Empty ones say "Not recorded". Values that can't all be right sit side by side.
import type { Field } from "@/lib/student/types";

// Labels go beside short facts, and above long text or values that need the room to sit side by side.
type Props = { fields: Field[]; labels?: "beside" | "above" };

export function FieldList({ fields, labels = "beside" }: Props) {
  return (
    <dl>
      {fields.map((field) => (
        <div
          key={field.label}
          className={`border-line py-1.5 not-first:border-t ${labels === "beside" && !field.conflict ? "grid grid-cols-[104px_1fr] gap-x-3" : ""}`}
        >
          <dt className="pt-0.5 text-sm text-quiet">{field.label}</dt>
          <dd>
            <FieldValues field={field} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function FieldValues({ field }: { field: Field }) {
  if (field.values.length === 0) return <p className="text-[15px] text-quiet">Not recorded</p>;
  if (field.conflict) return <ConflictingValues values={field.values} conflict={field.conflict} />;
  return field.values.map((value) => (
    <p key={value} className="break-words whitespace-pre-wrap">
      {value}
    </p>
  ));
}

function ConflictingValues({ values, conflict }: { values: string[]; conflict: string }) {
  return (
    <>
      <p className="flex flex-wrap gap-2">
        {values.map((value) => (
          <span
            key={value}
            className="rounded-lg border-[1.5px] border-outline px-2 py-0.5 font-semibold whitespace-nowrap"
          >
            {value}
          </span>
        ))}
      </p>
      <p className="mt-1 text-[15px] font-medium text-late">{conflict}</p>
    </>
  );
}
