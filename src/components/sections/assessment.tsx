"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { consultationLabel, privacy, site } from "@/content/site";
import {
  activities, availabilities, challengeOptions, goals, levels, limits, metricError, metricValue,
  summarise, timelines, type Answers, type Metric,
} from "@/lib/assessment";
import { countries } from "@/lib/countries";
import type { LeadInput } from "@/lib/lead-schema";
import { onPrefill } from "@/lib/handoff";
import { Headline } from "../ui/headline";
import { MetricFields } from "../ui/metric-fields";
import { strokes } from "../ui/x-frame";

const empty: Answers = { goal: "", level: "", metrics: { age: "", height: "", weight: "" }, activity: "", availability: "", challenges: [], timeline: "" };
const emptyContact = { full_name: "", email: "", iso: "", whatsapp_number: "", additional_message: "", privacy_consent: false, company_website: "" };
type Contact = typeof emptyContact;
type Errors = Record<string, string | null | undefined>;

const STEPS = [
  { key: "goal", title: "What is your primary fitness goal?", options: goals },
  { key: "level", title: "What is your current fitness level?", options: levels },
  { key: "metrics", title: "Your current measurements" },
  { key: "activity", title: "How active is a normal day?", options: activities },
  { key: "availability", title: "How often can you train each week?", options: availabilities },
  { key: "challenges", title: "What is holding you back?", hint: "Choose all that apply.", options: challengeOptions },
  { key: "timeline", title: "When would you like to start?", options: timelines },
  { key: "summary", title: "Your assessment summary" },
  { key: "contact", title: "Where should Edward reach you?" },
] as const;
const LAST = STEPS.length - 1;

/** Only the multiple-choice answers are kept, for this tab only. Measurements and contact details are never stored. */
const STORE = "xframe-assessment";

function validate(step: number, a: Answers): Errors {
  const key = STEPS[step].key;
  if (key === "metrics") return Object.fromEntries((Object.keys(limits) as Metric[]).map((k) => [k, metricError(k, a.metrics[k])]));
  if (key === "challenges") return { choice: a.challenges.length ? null : "Choose at least one." };
  if (key === "summary" || key === "contact") return {};
  return { choice: a[key] ? null : "Choose one to continue." };
}
const failed = (e: Errors) => Object.values(e).some(Boolean);

export function Assessment() {
  const still = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const sending = useRef(false);
  const submissionId = useRef("");
  const [[step, dir], setPage] = useState([0, 1]);
  const [answers, setAnswers] = useState(empty);
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null");
      if (saved) {
        const pick = (key: "goal" | "level" | "activity" | "availability" | "timeline", from: object) => (saved[key] in from ? saved[key] : "");
        const restored = {
          ...empty, goal: pick("goal", goals), level: pick("level", levels), activity: pick("activity", activities),
          availability: pick("availability", availabilities), timeline: pick("timeline", timelines),
          challenges: Array.isArray(saved.challenges) ? saved.challenges.filter((c: string) => c in challengeOptions) : [],
        } as Answers;
        // Resume at the first unanswered step. Measurements are not stored, so that is step three at the latest.
        const first = STEPS.findIndex((_, i) => failed(validate(i, restored)));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is unavailable during server rendering
        setAnswers(restored);
        setPage([Math.max(0, first), 1]);
      }
    } catch { /* Storage blocked or damaged: start fresh. */ }
    return onPrefill((p) => {
      setAnswers((a) => ({ ...a, ...(p.goal && { goal: p.goal }), ...(p.metrics && { metrics: p.metrics }) }));
      setErrors({});
    });
  }, []);

  useEffect(() => {
    if (answers === empty || status === "done") return;
    const { goal, level, activity, availability, challenges, timeline } = answers;
    try { sessionStorage.setItem(STORE, JSON.stringify({ goal, level, activity, availability, challenges, timeline })); } catch {}
  }, [answers, status]);

  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setProblem("");
    setPage([to, to > step ? 1 : -1]);
  };
  /** Runs when the new step is in place, so keyboard and screen reader users land on its heading. */
  const settle = () => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus({ preventScroll: true });
    if ((panel.current?.getBoundingClientRect().top ?? 0) < 64) panel.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  };
  const wantsFocus = useRef(false);
  const focusError = () => { wantsFocus.current = true; };
  useEffect(() => {
    if (!wantsFocus.current) return;
    wantsFocus.current = false;
    panel.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset input')?.focus();
  }, [errors]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => { setAnswers((a) => ({ ...a, [key]: value })); setErrors((e) => ({ ...e, choice: null })); };
  const setC = <K extends keyof Contact>(key: K, value: Contact[K]) => {
    setContact((c) => ({ ...c, [key]: value }));
    setErrors((e) => ({ ...e, [key === "iso" ? "country_code" : key]: null }));
  };

  async function submit() {
    if (sending.current) return;
    sending.current = true;
    const schema = await import("@/lib/lead-schema").catch(() => null);
    sending.current = false;
    if (!schema) return setProblem("Your assessment could not be sent. Check your connection and try again. Your answers are still here.");
    const { contactSchema, leadSchema } = schema;
    const { iso, ...typed } = contact;
    const fields = { ...typed, country_code: countries.find((c) => c.iso === iso)?.dial ?? "" };
    const check = contactSchema.safeParse(fields);
    const { goal, level, metrics, activity, availability, challenges, timeline } = answers;
    submissionId.current ||= crypto.randomUUID();
    const lead = {
      ...fields, submission_id: submissionId.current,
      age: Number(metrics.age), height_cm: metricValue(metrics.height), weight_kg: metricValue(metrics.weight),
      primary_goal: goal, fitness_level: level, activity_level: activity, weekly_workout_availability: availability,
      fitness_challenges: challenges, preferred_start_timeline: timeline, privacy_policy_version: privacy.version,
    };
    const full = check.success ? leadSchema.safeParse(lead as LeadInput) : check;
    if (!full.success) {
      const found: Errors = {};
      for (const issue of full.error.issues) found[String(issue.path[0])] ??= issue.message;
      focusError();
      setErrors(found);
      return;
    }

    sending.current = true;
    setStatus("sending");
    setProblem("");
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(20000) });
      if (res.ok) {
        try { sessionStorage.removeItem(STORE); } catch {}
        moved.current = true;
        setAnswers(empty);
        setContact(emptyContact);
        setStatus("done");
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.status === 422 && body.fields) { focusError(); setErrors(body.fields); }
      setProblem(
        res.status === 422 ? "Some details need another look. Check the fields and send again."
        : res.status === 429 ? "We have already received several enquiries from you. Try again later, or book a consultation below."
        : res.status === 409 ? "Our privacy policy has just been updated. Reload the page, review it and send again."
        : res.status === 503 ? "Online enquiries are not switched on yet, so this was not sent. You can book a consultation below instead."
        : "Your assessment was not sent because of a problem on our side. Your answers are still here, so please try again.",
      );
      setStatus("idle");
    } catch {
      setProblem("Your assessment could not be sent. Check your connection and try again. Your answers are still here.");
      setStatus("idle");
    } finally {
      sending.current = false;
    }
  }

  function next(e: React.FormEvent) {
    e.preventDefault();
    if (step === LAST) return void submit();
    const found = validate(step, answers);
    if (failed(found)) { focusError(); setErrors(found); return; }
    go(step + 1);
  }

  const done = status === "done";
  const current = STEPS[step];
  const progress = done ? 1 : step / STEPS.length;

  return (
    <section id="assessment" aria-labelledby="assessment-title" className="band relative border-t border-graphite">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Headline id="assessment-title" lines={["Let's build a", "plan that", "fits you."]} />
          <p data-reveal className="mt-6 max-w-md text-lg">Tell us about your current fitness level, goals and routine so Edward can better understand your requirements.</p>
          {/* The frame completes itself, one stretch per answer. */}
          <svg viewBox="0 0 1000 1000" className="mt-12 hidden w-72 lg:block" aria-hidden="true">
            {strokes.map((d, i) => (
              <g key={d} fill="none" strokeWidth="64">
                <path d={d} stroke="#252729" />
                <motion.path d={d} stroke="#c5a46d" initial={false} animate={{ pathLength: Math.min(1, Math.max(0, progress * 4 - i)), opacity: progress * 4 > i ? 1 : 0 }} transition={{ duration: still ? 0 : 0.8, ease: [0.16, 1, 0.3, 1] }} />
              </g>
            ))}
          </svg>
        </div>

        <div ref={panel} className="scroll-mt-20 self-start border border-graphite bg-obsidian p-5 sm:p-8 lg:col-span-7 lg:p-12">
          {!done && (
            <div className="mb-8">
              <p className="label text-base text-muted">Step {step + 1} of {STEPS.length}</p>
              <div role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-valuetext={`Step ${step + 1} of ${STEPS.length}`} className="mt-3 h-1 bg-graphite">
                <motion.div className="h-full origin-left bg-bronze" initial={false} animate={{ scaleX: (step + 1) / STEPS.length }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>
          )}

          <form onSubmit={next} noValidate>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div key={done ? "done" : step} custom={dir} className="min-h-[25rem]"
                variants={{ in: (d: number) => ({ opacity: 0, x: still ? 0 : d * 36 }), on: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: still ? 0 : d * -36 }) }}
                initial="in" animate="on" exit="out" transition={{ duration: 0.28, ease: "easeOut" }} onAnimationComplete={(v) => v === "on" && settle()}>
                <h3 ref={heading} id="step-title" tabIndex={-1} className="display text-3xl outline-none sm:text-4xl">{done ? "Your assessment is with Edward" : current.title}</h3>

                {done ? (
                  <div className="mt-5 max-w-lg">
                    <p className="text-lg">Thank you. He will review your answers and contact you using the details you gave. To choose a time to talk now, book your consultation.</p>
                    <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="btn mt-8">{consultationLabel}</a>
                  </div>
                ) : current.key === "metrics" ? (
                  <div className="mt-7 max-w-sm"><MetricFields idPrefix="quiz" values={answers.metrics} errors={errors} onChange={(k, v) => { setAnswers((a) => ({ ...a, metrics: { ...a.metrics, [k]: v } })); setErrors((e) => ({ ...e, [k]: null })); }} /></div>
                ) : current.key === "summary" ? (
                  <Summary answers={answers} onEdit={go} />
                ) : current.key === "contact" ? (
                  <ContactFields contact={contact} errors={errors} set={setC} />
                ) : (
                  <fieldset className="mt-7" aria-labelledby="step-title" aria-describedby={errors.choice ? "choice-error" : undefined}>
                    {"hint" in current && <p className="-mt-4 mb-5 text-muted">{current.hint}</p>}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {Object.entries(current.options).map(([value, label]) => {
                        const key = current.key;
                        const multi = key === "challenges";
                        const checked = multi ? answers.challenges.includes(value as never) : answers[key] === value;
                        return (
                          <label key={value} className="option">
                            <input type={multi ? "checkbox" : "radio"} name={key} value={value} checked={checked}
                              onChange={() => multi
                                ? set("challenges", checked ? answers.challenges.filter((c) => c !== value) : [...answers.challenges, value as never])
                                : set(key, value as never)} />
                            {label}
                          </label>
                        );
                      })}
                    </div>
                    {errors.choice && <p id="choice-error" role="alert" className="error">{errors.choice}</p>}
                  </fieldset>
                )}
              </motion.div>
            </AnimatePresence>

            {!done && (
              <>
                {problem && (
                  <div role="alert" className="mt-6 border border-alert p-4">
                    <p>{problem}</p>
                    <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="link">{consultationLabel}</a>
                  </div>
                )}
                <div className="mt-8 flex items-center justify-between gap-4 border-t border-graphite pt-6">
                  <button type="button" className="link disabled:invisible" disabled={step === 0 || status === "sending"} onClick={() => go(step - 1)}>Back</button>
                  <button type="submit" className="btn min-w-36" disabled={status === "sending"}>{status === "sending" ? "Sending…" : step === LAST ? "Send my assessment" : "Next"}</button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

function Summary({ answers: a, onEdit }: { answers: Answers; onEdit: (step: number) => void }) {
  const rows: [string, string, number][] = [
    ["Primary goal", a.goal && goals[a.goal], 0],
    ["Fitness level", a.level && levels[a.level], 1],
    ["Measurements", `${a.metrics.age} years, ${a.metrics.height} cm, ${a.metrics.weight} kg`, 2],
    ["Daily activity", a.activity && activities[a.activity], 3],
    ["Weekly training", a.availability && availabilities[a.availability], 4],
    ["Main challenges", a.challenges.map((c) => challengeOptions[c]).join(", "), 5],
    ["Preferred start", a.timeline && timelines[a.timeline], 6],
  ];
  return (
    <div className="mt-6">
      <p className="text-lg">{summarise(a)}</p>
      <dl className="mt-6 divide-y divide-graphite border-y border-graphite">
        {rows.map(([label, value, step]) => (
          <div key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-1.5 sm:grid-cols-[10rem_1fr_auto]">
            <dt className="text-sm text-muted sm:text-base">{label}</dt>
            <dd className="col-start-1 font-semibold sm:col-start-2">{value}</dd>
            <button type="button" className="link col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1" aria-label={`Change ${label.toLowerCase()}`} onClick={() => onEdit(step)}>Change</button>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-muted">This is a summary of what you told us. It is not medical advice, a training plan or a nutrition plan.</p>
    </div>
  );
}

function ContactFields({ contact, errors, set }: { contact: Contact; errors: Errors; set: <K extends keyof Contact>(key: K, value: Contact[K]) => void }) {
  const a11y = (name: string) => ({ id: `lead-${name}`, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `lead-${name}-error` : undefined });
  const error = (name: string) => errors[name] && <p id={`lead-${name}-error`} className="error">{errors[name]}</p>;
  return (
    <div className="mt-7 grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="lead-full_name" className="mb-2 block font-semibold">Full name</label>
        <input {...a11y("full_name")} className="field" autoComplete="name" maxLength={100} required value={contact.full_name} onChange={(e) => set("full_name", e.target.value)} />
        {error("full_name")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="lead-email" className="mb-2 block font-semibold">Email address</label>
        <input {...a11y("email")} type="email" className="field" autoComplete="email" maxLength={254} required value={contact.email} onChange={(e) => set("email", e.target.value)} />
        {error("email")}
      </div>
      <div>
        <label htmlFor="lead-country_code" className="mb-2 block font-semibold">Country code</label>
        <select {...a11y("country_code")} className="field" autoComplete="country" required value={contact.iso} onChange={(e) => set("iso", e.target.value)}>
          <option value="">Select country</option>
          {countries.map((c) => <option key={c.iso} value={c.iso}>{c.name} ({c.dial})</option>)}
        </select>
        {error("country_code")}
      </div>
      <div>
        <label htmlFor="lead-whatsapp_number" className="mb-2 block font-semibold">WhatsApp number</label>
        <input {...a11y("whatsapp_number")} type="tel" className="field" autoComplete="tel-national" maxLength={24} required value={contact.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} />
        {error("whatsapp_number")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="lead-additional_message" className="mb-2 block font-semibold">Anything else? <span className="font-normal text-muted">(optional)</span></label>
        <textarea {...a11y("additional_message")} rows={3} className="field" maxLength={1000} value={contact.additional_message} onChange={(e) => set("additional_message", e.target.value)} />
        {error("additional_message")}
      </div>
      {/* Honeypot: off screen, out of the tab order and hidden from assistive technology */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name="company_website" tabIndex={-1} autoComplete="off" aria-label="Leave empty" value={contact.company_website} onChange={(e) => set("company_website", e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <div className="flex items-start gap-3">
          <input {...a11y("privacy_consent")} type="checkbox" required className="mt-0.5 h-6 w-6 shrink-0 accent-bronze" checked={contact.privacy_consent} onChange={(e) => set("privacy_consent", e.target.checked)} />
          <label htmlFor="lead-privacy_consent">{privacy.consent}</label>
        </div>
        <Link href="/privacy" target="_blank" className="link ml-9">Read the privacy policy</Link>
        {error("privacy_consent")}
      </div>
    </div>
  );
}
