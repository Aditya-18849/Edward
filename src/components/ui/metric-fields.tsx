import { limits, type Metric, type Metrics } from "@/lib/assessment";

type Props = { idPrefix: string; values: Metrics; errors: Partial<Record<Metric, string | null>>; onChange: (key: Metric, value: string) => void };

export function MetricFields({ idPrefix, values, errors, onChange }: Props) {
  return (
    <div className="grid gap-5">
      {(Object.keys(limits) as Metric[]).map((key) => {
        const id = `${idPrefix}-${key}`;
        const error = errors[key];
        return (
          <div key={key}>
            <label htmlFor={id} className="mb-2 block font-semibold">{limits[key].label} <span className="font-normal">({limits[key].unit})</span></label>
            <input id={id} name={key} className="field text-lg" inputMode={key === "age" ? "numeric" : "decimal"} autoComplete="off" maxLength={6} required
              value={values[key]} onChange={(e) => onChange(key, e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
            {error && <p id={`${id}-error`} className="error">{error}</p>}
          </div>
        );
      })}
    </div>
  );
}
