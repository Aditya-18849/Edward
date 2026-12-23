"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { goals, limits } from "@/lib/assessment";
import { bmiBands, healthyWeights, readFrame, waistBands } from "@/lib/bmi";
import { prefill } from "@/lib/handoff";
import { convert, emptyInputs, formatLength, formatWeight, parseInputs, type Field, type Inputs, type Units } from "@/lib/bmi-inputs";
import { Headline } from "../ui/headline";
import { Magnetic } from "../ui/magnetic";

const fills = ["#92929266", "#c5a46d", "#929292", "#252729"];
const ease = [0.16, 1, 0.3, 1] as const;

/** Runs entirely in the browser. Nothing entered here leaves the page unless the visitor later submits the assessment. */
export function Bmi() {
  const still = useReducedMotion();
  const form = useRef<HTMLFormElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const shown = useRef(15);
  const [units, setUnits] = useState<Units>("metric");
  const [values, setValues] = useState<Inputs>(emptyInputs);
  const [trains, setTrains] = useState(false);
  const [active, setActive] = useState(false);
  const [checked, setChecked] = useState<Set<Field>>(new Set());

  const { errors, data } = parseInputs(values, units);
  const result = active && data ? readFrame({ ...data, trains }) : null;
  const bmi = result?.bmi;

  // Counts from the last figure to the new one, so live edits read as movement rather than a reset.
  useLayoutEffect(() => {
    if (bmi === undefined || !figure.current) return;
    const node = figure.current;
    node.textContent = shown.current.toFixed(1);
    const run = animate(shown.current, bmi, { duration: still ? 0 : 0.8, ease, onUpdate: (n) => { shown.current = n; node.textContent = n.toFixed(1); } });
    return () => run.stop();
  }, [bmi, still]);

  const change = (key: Field, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const check = (key: Field) => { if (values[key].trim()) setChecked((c) => new Set(c).add(key)); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(new Set(Object.keys(values) as Field[]));
    if (data) return setActive(true);
    const first = [...(form.current?.elements ?? [])].find((el) => errors[(el as HTMLInputElement).name as Field]);
    (first as HTMLElement | undefined)?.focus();
  };
  const switchTo = (next: Units) => { if (next !== units) { setValues((v) => convert(v, next)); setUnits(next); setChecked(new Set()); } };

  const field = (key: Field, label: string, unit: string, hint?: string) => {
    const error = checked.has(key) ? errors[key] : undefined;
    const id = `bmi-${key}`;
    return (
      <div>
        <label htmlFor={id} className="mb-2 block font-semibold">{label} <span className="font-normal">({unit})</span></label>
        <input id={id} name={key} className="field text-lg" inputMode={key === "age" ? "numeric" : "decimal"} autoComplete="off" maxLength={6}
          value={values[key]} onChange={(e) => change(key, e.target.value)} onBlur={() => check(key)}
          aria-invalid={Boolean(error)} aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined} />
        {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm">{hint}</p>}
        {error && <p id={`${id}-error`} className="error">{error}</p>}
      </div>
    );
  };
  const small = units === "metric" ? "cm" : "in";
  const range = data && healthyWeights(data.heightCm);

  return (
    <section id="bmi" aria-labelledby="bmi-title" className="on-bone band">
      <div className="wrap">
        <Headline id="bmi-title" lines={["Understand your", "starting point."]} />
        <p className="mt-6 max-w-xl text-lg">BMI can mistake muscle for fat. Add your waist and training to get a reading that takes both into account.</p>
        <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12">
          <form ref={form} onSubmit={submit} noValidate className="lg:col-span-4">
            <fieldset className="mb-6">
              <legend className="sr-only">Units</legend>
              <div className="grid grid-cols-2 border border-obsidian">
                {(["metric", "imperial"] as const).map((u) => (
                  <label key={u} className="relative grid min-h-11 cursor-pointer place-items-center font-semibold transition-colors has-checked:bg-obsidian has-checked:text-bone has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-obsidian">
                    <input type="radio" name="units" value={u} checked={units === u} onChange={() => switchTo(u)} className="absolute inset-0 cursor-pointer opacity-0" />
                    {u === "metric" ? "Metric" : "Imperial"}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-5">
              {field("age", limits.age.label, "years")}
              {units === "metric" ? field("height", "Height", "cm") : <div className="grid grid-cols-2 gap-4">{field("feet", "Height", "ft")}{field("inches", "And", "in")}</div>}
              {field("weight", "Weight", units === "metric" ? "kg" : "lb")}
              <div className="grid gap-5 border-t border-obsidian/25 pt-5">
                <p className="font-semibold">Optional, for a sharper reading</p>
                {field("waist", "Waist", small, "Measure midway between your lowest rib and hip bone, relaxed.")}
                {field("shoulders", "Shoulders", small, "Around the widest point, arms at your sides.")}
                <label className="flex min-h-11 items-center gap-3 font-semibold">
                  <input type="checkbox" className="h-6 w-6 shrink-0 accent-obsidian" checked={trains} onChange={(e) => setTrains(e.target.checked)} />
                  I lift weights regularly
                </label>
              </div>
            </div>
            <button type="submit" className="btn btn-dark mt-7 w-full">{result ? "Updates as you type" : "Read my numbers"}</button>
            <p className="mt-4 text-sm">Calculated on your device. Nothing is sent or saved.</p>
          </form>

          <div className="lg:col-span-7 lg:col-start-6">
            {result ? (
              <p className="flex flex-wrap items-end gap-x-6 gap-y-1" aria-hidden="true">
                <span ref={figure} className="display text-[clamp(6rem,15vw,13rem)] leading-[0.95] tabular-nums">{result.bmi.toFixed(1)}</span>
                <span className="display pb-3 text-[clamp(1.5rem,3vw,2.75rem)]">{result.band.label}</span>
              </p>
            ) : (
              <p className="flex items-end gap-6">
                <span aria-hidden="true" className="display text-[clamp(6rem,15vw,13rem)] leading-[0.95] text-obsidian/20">00.0</span>
                <span className="max-w-48 pb-4">{active ? "Check your details to see your reading." : "Enter your details to see your reading."}</span>
              </p>
            )}

            <div className="relative mt-10 pt-8">
              {result && (
                <motion.div aria-hidden="true" className="absolute top-0 w-0" initial={{ left: "0%" }} animate={{ left: `${result.position}%` }} transition={{ duration: still ? 0 : 0.8, ease }}>
                  <svg viewBox="0 0 20 24" className="h-7 w-6 max-w-none -translate-x-1/2"><path d="M0 0h20L10 24z" fill="#090a0b" /></svg>
                </motion.div>
              )}
              <ol className="flex">
                {bmiBands.map((b, i) => (
                  <li key={b.id} style={{ flex: b.to - b.from }} className="min-w-0" aria-current={result?.band.id === b.id || undefined}>
                    <span className="block h-5" style={{ background: fills[i] }} />
                    <span className="mt-2 hidden pr-2 text-sm sm:block"><b className="block leading-tight">{b.label}</b>{b.range}</span>
                  </li>
                ))}
              </ol>
              <ul className="mt-4 grid gap-1.5 text-sm sm:hidden">
                {bmiBands.map((b, i) => <li key={b.id} className={`flex items-center gap-3 ${result?.band.id === b.id ? "font-bold" : ""}`}><span className="h-3 w-3 shrink-0" style={{ background: fills[i] }} />{b.label}<span className="ml-auto">{b.range}</span></li>)}
              </ul>
            </div>

            <div role="status">
              {result && (
                <>
                  <span className="sr-only">Your BMI is {result.bmi.toFixed(1)}, {result.band.label}.</span>
                  <h3 className="display mt-10 text-[clamp(1.9rem,3.6vw,3.25rem)]">{result.title}</h3>
                  <p className="mt-3 max-w-2xl text-lg">{result.text}</p>
                </>
              )}
            </div>

            {result && range && data && (
              <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-obsidian/25 pt-6 sm:grid-cols-3">
                <Stat label="Standard weight range at your height" value={`${formatWeight(range.from, units)}–${formatWeight(range.to, units)}`} unit={units === "metric" ? "kg" : "lb"}>For reference, not a target.</Stat>
                <Stat label="Waist to height" value={result.waist?.ratio.toFixed(2)}>
                  {result.waist ? `${result.waist.band.label} (${result.waist.band.range}). ${data.waistCm! > data.heightCm / 2 ? `Half your height is ${formatLength(data.heightCm / 2, units)}.` : ""}`
                    : data.waistCm ? "Not used at a BMI of 35 or above." : `Add your waist. ${waistBands[1].range} is the healthy range.`}
                </Stat>
                <Stat label="Shoulders to waist" value={result.frame?.toFixed(2)}>{result.frame ? "Your X-frame ratio. Track it over time: it rises as shoulders grow or waist reduces." : "Add shoulders and waist to see your X-frame ratio."}</Stat>
              </dl>
            )}

            <p className="mt-8 max-w-2xl border-t border-obsidian/25 pt-6">
              BMI and waist ratio are screening measures, not a diagnosis. Neither measures body fat directly or determines an ideal
              physique, and BMI may not reflect a muscular athlete. Lower BMI thresholds are used for some ethnic backgrounds. Waist
              ranges follow <a className="underline underline-offset-4" href="https://www.nice.org.uk/guidance/NG246/chapter/identifying-and-assessing-overweight-obesity-and-central-adiposity" target="_blank" rel="noopener noreferrer">NICE guidance</a>.
            </p>
            <div className="mt-8">
              {result && <p className="mb-4 font-semibold">Suggested goal for your assessment: {goals[result.goal].toLowerCase()}. You can change it.</p>}
              <Magnetic>
                <a href="#assessment" className="btn btn-dark" onClick={() => result && data && prefill({ goal: result.goal, metrics: { age: String(data.age), height: String(data.heightCm), weight: String(data.weightKg) } })}>Get my personalized fitness assessment</a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, unit, children }: { label: string; value?: string; unit?: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-semibold">{label}</dt>
      <dd>
        <span className={`display mt-1 block text-4xl ${value ? "" : "text-obsidian/25"}`}>{value ?? "0.00"}{value && unit && <span className="ml-1.5 text-xl">{unit}</span>}</span>
        <span className="mt-1 block text-sm">{children}</span>
      </dd>
    </div>
  );
}
