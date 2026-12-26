// Labeled facts. Empty ones say "Not recorded".
import type { Field } from "@/lib/student/types";

export function FieldList({ fields }: { fields: Field[] }) {
  return (
    <dl>
      {fields.map(({ label, values }) => (
        <div key={label} className="grid grid-cols-[104px_1fr] gap-x-3 border-line py-1.5 not-first:border-t">
          <dt className="pt-0.5 text-sm text-quiet">{label}</dt>
          <dd>
            {values.length === 0 && <p className="text-[15px] text-quiet">Not recorded</p>}
            {values.map((value) => (
              <p key={value} className="break-words whitespace-pre-wrap">
                {value}
              </p>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
