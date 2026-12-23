import { limits, metricError } from "./assessment";

export type Units = "metric" | "imperial";
export const emptyInputs = { age: "", height: "", feet: "", inches: "", weight: "", waist: "", shoulders: "" };
export type Inputs = typeof emptyInputs;
export type Field = keyof Inputs;

const CM = 2.54, KG = 0.45359237;
const optional = { waist: { min: 50, max: 200, label: "waist" }, shoulders: { min: 70, max: 200, label: "shoulder" } } as const;
const r1 = (n: number) => Math.round(n * 10) / 10;
const num = (s: string) => { const t = s.trim().replace(",", "."); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };

export const formatWeight = (kg: number, u: Units) => String(Math.round(u === "metric" ? kg : kg / KG));
export const formatLength = (cm: number, u: Units) => (u === "metric" ? `${r1(cm)} cm` : `${r1(cm / CM)} in`);

/** Validates in the visitor's units and returns metric values, or null while anything required is missing or wrong. */
export function parseInputs(v: Inputs, units: Units) {
  const errors: Partial<Record<Field, string>> = {};
  const age = metricError("age", v.age);
  if (age) errors.age = age;
  let heightCm = num(v.height), weightKg = num(v.weight);

  if (units === "metric") {
    const h = metricError("height", v.height), w = metricError("weight", v.weight);
    if (h) errors.height = h;
    if (w) errors.weight = w;
  } else {
    const ft = num(v.feet), inch = v.inches.trim() ? num(v.inches) : 0;
    heightCm = r1((ft * 12 + inch) * CM);
    weightKg = r1(weightKg * KG);
    if (!Number.isInteger(ft)) errors.feet = v.feet.trim() ? "Use whole feet." : "Enter your height.";
    else if (!(inch >= 0 && inch < 12)) errors.inches = "Enter 0 to 11.9 inches.";
    else if (heightCm < limits.height.min || heightCm > limits.height.max) errors.feet = "Enter a height between 4 ft and 7 ft 6 in.";
    if (!v.weight.trim()) errors.weight = "Enter your weight.";
    else if (!(weightKg >= limits.weight.min && weightKg <= limits.weight.max)) errors.weight = "Enter a weight between 67 and 661 lb.";
  }

  const extra: { waistCm?: number; shouldersCm?: number } = {};
  for (const key of ["waist", "shoulders"] as const) {
    if (!v[key].trim()) continue;
    const { min, max, label } = optional[key];
    const cm = r1(num(v[key]) * (units === "metric" ? 1 : CM));
    if (cm >= min && cm <= max) extra[`${key}Cm`] = cm;
    else errors[key] = `Enter a ${label} measurement between ${units === "metric" ? `${min} and ${max} cm` : `${Math.ceil(min / CM)} and ${Math.floor(max / CM)} in`}.`;
  }
  const data = Object.keys(errors).length ? null : { age: Number(v.age.trim()), heightCm: r1(heightCm), weightKg: r1(weightKg), ...extra };
  return { errors, data };
}

/** Carries typed values across when the units change. Anything unreadable is left for the visitor to fix. */
export function convert(v: Inputs, to: Units): Inputs {
  const swap = (s: string, factor: number) => { const n = num(s); return Number.isNaN(n) ? s : String(r1(to === "metric" ? n * factor : n / factor)); };
  const next = { ...v, weight: swap(v.weight, KG), waist: swap(v.waist, CM), shoulders: swap(v.shoulders, CM) };
  if (to === "imperial") {
    const total = r1(num(v.height) / CM);
    return Number.isNaN(total) ? { ...next, height: "", feet: "", inches: "" } : { ...next, height: "", feet: String(Math.floor(total / 12)), inches: String(r1(total % 12)) };
  }
  const cm = r1((num(v.feet) * 12 + (num(v.inches) || 0)) * CM);
  return { ...next, height: Number.isNaN(cm) ? "" : String(cm), feet: "", inches: "" };
}
