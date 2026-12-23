import { describe, expect, it } from "vitest";
import { metricError } from "@/lib/assessment";
import { healthyWeights, readFrame } from "@/lib/bmi";
import { convert, emptyInputs, parseInputs } from "@/lib/bmi-inputs";

const read = (weightKg: number, waistCm?: number, trains = false, shouldersCm?: number) => readFrame({ heightCm: 180, weightKg, waistCm, shouldersCm, trains });

describe("reading", () => {
  it("does not call a lean, muscular lifter's weight a fat problem", () => {
    const r = read(95, 84, true, 130);
    expect([r.bmi, r.band.id, r.waist?.band.id, r.goal, r.frame]).toEqual([29.3, "over", "healthy", "improve_physique", 1.55]);
    expect(r.title).toMatch(/muscle/);
  });
  it("does not credit muscle to someone who does not lift", () => expect(read(95, 84).title).not.toMatch(/muscle/));
  it("flags waist when BMI looks typical", () => expect([read(78, 95).band.id, read(78, 95).goal]).toEqual(["healthy", "recomposition"]));
  it("reads waist and weight together", () => expect(read(95, 105, true).goal).toBe("lose_fat"));
  it.each([[71, "below"], [72, "healthy"], [89, "healthy"], [90, "increased"], [107, "increased"], [108, "high"]])("waist %s cm at 180 cm is %s", (w, band) => expect(read(80, w).waist?.band.id).toBe(band));
  it("ignores waist ratio from BMI 35 and suggests a doctor at both extremes", () => {
    expect(read(115, 120).waist).toBeNull();
    for (const kg of [55, 115]) expect(read(kg).text).toMatch(/doctor/);
  });
  it("gives the standard weight range", () => { const r = healthyWeights(180); expect([r.from.toFixed(1), r.to.toFixed(1)]).toEqual(["59.9", "80.7"]); });
});

describe("inputs", () => {
  const metric = { ...emptyInputs, age: "30", height: "180", weight: "86,5", waist: "84" };
  it("reads metric and imperial alike", () => {
    expect(parseInputs(metric, "metric").data).toEqual({ age: 30, heightCm: 180, weightKg: 86.5, waistCm: 84 });
    expect(parseInputs({ ...emptyInputs, age: "30", feet: "5", inches: "11", weight: "190" }, "imperial").data).toEqual({ age: 30, heightCm: 180.3, weightKg: 86.2 });
  });
  it("survives a round trip between units within rounding", () => {
    const back = parseInputs(convert(convert(metric, "imperial"), "metric"), "metric").data!;
    expect(Math.abs(back.heightCm - 180)).toBeLessThan(0.3); expect(Math.abs(back.weightKg - 86.5)).toBeLessThan(0.1);
  });
  it("never shows 12 inches", () => expect(convert({ ...emptyInputs, height: "182.8" }, "imperial")).toMatchObject({ feet: "6", inches: "0" }));
  it("reports missing and impossible values", () => {
    expect(Object.keys(parseInputs(emptyInputs, "metric").errors)).toEqual(["age", "height", "weight"]);
    expect(Object.keys(parseInputs(emptyInputs, "imperial").errors)).toEqual(["age", "feet", "weight"]);
    expect(parseInputs({ ...metric, waist: "20" }, "metric").data).toBeNull();
    expect(parseInputs({ ...emptyInputs, age: "30", feet: "5", inches: "12", weight: "190" }, "imperial").errors.inches).toBeTruthy();
  });
  it("only passes the quiz values it accepts", () => {
    const d = parseInputs({ ...emptyInputs, age: "30", feet: "7", inches: "6", weight: "661" }, "imperial").data!;
    expect([metricError("height", String(d.heightCm)), metricError("weight", String(d.weightKg))]).toEqual([null, null]);
  });
});
