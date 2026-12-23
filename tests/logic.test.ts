import { describe, expect, it } from "vitest";
import { calculateBmi } from "@/lib/bmi";
import { leadSchema } from "@/lib/lead-schema";
import { metricError, metricValue, summarise } from "@/lib/assessment";
import { csvCell, toCsv } from "@/lib/csv";
import { countries } from "@/lib/countries";
import { validLead } from "./fixtures";

describe("BMI", () => {
  it("applies weight / height²", () => expect(calculateBmi(80, 180).bmi).toBe(24.7));
  it.each([[18.44, "under"], [18.45, "healthy"], [18.5, "healthy"], [24.94, "healthy"], [24.96, "over"], [25, "over"], [29.94, "over"], [29.96, "obesity"], [30, "obesity"]])(
    "BMI %s is classified %s", (bmi, band) => expect(calculateBmi(bmi * 4, 200).band.id).toBe(band));
  it("keeps the marker on the scale", () => { expect(calculateBmi(30, 230).position).toBe(0); expect(calculateBmi(300, 120).position).toBe(100); });
});

describe("metric validation", () => {
  it.each([["age", ""], ["age", "17"], ["age", "30.5"], ["age", "101"], ["height", "119"], ["height", "231"], ["height", "1e2"], ["weight", "29"], ["weight", "abc"], ["weight", "-80"]] as const)(
    "rejects %s %j", (k, v) => expect(metricError(k, v)).toBeTruthy());
  it.each([["age", "18"], ["height", " 180 "], ["weight", "82,5"], ["weight", "300"]] as const)("accepts %s %j", (k, v) => expect(metricError(k, v)).toBeNull());
  it("reads a decimal comma", () => expect(metricValue("82,5")).toBe(82.5));
});

describe("lead validation", () => {
  const ok = (over: object) => leadSchema.safeParse({ ...validLead(), ...over }).success;
  it("normalises input", () => {
    const l = leadSchema.parse({ ...validLead(), full_name: "  Test\u0000  Person ", email: " A@Example.TEST ", whatsapp_number: "07700 900-123" });
    expect([l.full_name, l.email, l.whatsapp_number]).toEqual(["Test Person", "a@example.test", "7700900123"]);
  });
  it.each([
    ["no consent", { privacy_consent: false }], ["bad email", { email: "nope" }], ["letters in phone", { whatsapp_number: "12345abc" }],
    ["minor", { age: 17 }], ["unknown goal", { primary_goal: "x" }], ["no challenges", { fitness_challenges: [] }],
    ["bad dial code", { country_code: "44" }], ["over 15 digits", { country_code: "+44", whatsapp_number: "12345678901234" }], ["long message", { additional_message: "x".repeat(1001) }],
  ])("rejects %s", (_, over) => expect(ok(over)).toBe(false));
});

it("summarises answers without prescribing", () => {
  expect(summarise({ goal: "build_muscle", level: "intermediate", metrics: { age: "30", height: "180", weight: "80" }, activity: "light", availability: "3-4", challenges: ["time", "no_guidance", "other"], timeline: "2_weeks" }))
    .toBe("You are an intermediate lifter who wants to build muscle. Your days are lightly active and you can train 3–4 days a week. What has been holding you back: lack of time and lack of guidance. You want to start within two weeks.");
});

it("CSV cells cannot become formulas", () => {
  for (const s of ["=1+1", "+44 77", "-2", "@x", "\t=1", " =1"]) expect(csvCell(s).startsWith(`"'`)).toBe(true);
  expect(toCsv(["a"], [['say "hi",\nok']])).toBe('\uFEFF"a"\r\n"say ""hi"",\nok"\r\n');
});

it("every country has a name and a dial code", () => {
  expect(countries.length).toBeGreaterThan(200);
  expect(new Set(countries.map((c) => c.iso)).size).toBe(countries.length);
  for (const c of countries) { expect(c.dial).toMatch(/^\+[1-9]\d{0,3}$/); expect(c.name).not.toBe(c.iso); }
});
