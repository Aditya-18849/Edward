export const bmiBands = [
  { id: "under", label: "Underweight", range: "Below 18.5", from: 15, to: 18.5, note: "This falls below the standard healthy weight range for adults." },
  { id: "healthy", label: "Healthy weight range", range: "18.5–24.9", from: 18.5, to: 25, note: "This falls within the standard healthy weight range for adults." },
  { id: "over", label: "Overweight", range: "25.0–29.9", from: 25, to: 30, note: "This falls above the standard healthy weight range. Muscular men often land here at a low body-fat level." },
  { id: "obesity", label: "Obesity category", range: "30.0 and above", from: 30, to: 40, note: "This falls in the obesity category of the standard scale. The figure alone cannot tell muscle from fat." },
] as const;

/**
 * Rounds to one decimal first, then classifies the rounded figure. The number shown and the
 * category shown can therefore never disagree (24.96 displays as 25.0 and reads as Overweight).
 */
export function calculateBmi(weightKg: number, heightCm: number) {
  const m = heightCm / 100;
  const bmi = Math.round((weightKg / (m * m) + Number.EPSILON) * 10) / 10;
  const band = bmi < 18.5 ? bmiBands[0] : bmi < 25 ? bmiBands[1] : bmi < 30 ? bmiBands[2] : bmiBands[3];
  const position = Math.min(100, Math.max(0, ((bmi - 15) / 25) * 100));
  return { bmi, band, position };
}

/** Weights that give a BMI of 18.5 to 24.9 at this height. */
export const healthyWeights = (heightCm: number) => {
  const m2 = (heightCm / 100) ** 2;
  return { from: 18.5 * m2, to: 24.9 * m2 };
};

/** Waist-to-height bands from NICE guideline NG246, for adults with a BMI below 35. */
export const waistBands = [
  { id: "below", label: "Below the usual range", range: "Below 0.40", to: 0.4 },
  { id: "healthy", label: "Healthy range", range: "0.40–0.49", to: 0.5 },
  { id: "increased", label: "Increased", range: "0.50–0.59", to: 0.6 },
  { id: "high", label: "High", range: "0.60 and above", to: Infinity },
] as const;

export type Goal = "lose_fat" | "build_muscle" | "improve_physique" | "recomposition";
export type Measurements = { heightCm: number; weightKg: number; waistCm?: number; shouldersCm?: number; trains: boolean };

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Reads BMI alongside waist and training, because BMI alone cannot tell muscle from fat.
 * The text describes measurements. It never diagnoses, and the goal is only a suggested topic for the assessment.
 */
export function readFrame(m: Measurements) {
  const result = calculateBmi(m.weightKg, m.heightCm);
  const { bmi } = result;
  const ratio = m.waistCm && bmi < 35 ? round2(m.waistCm / m.heightCm) : null;
  const waist = ratio === null ? null : { ratio, band: waistBands.find((b) => ratio < b.to)! };
  const frame = m.waistCm && m.shouldersCm ? round2(m.shouldersCm / m.waistCm) : null;
  const wide = ratio !== null && ratio >= 0.5;

  let title: string, text: string, goal: Goal;
  if (bmi < 18.5) {
    title = "There is room to build.";
    text = "Your weight is low for your height. If that was not intended, speak to a doctor before you change your training or eating.";
    goal = "build_muscle";
  } else if (bmi >= 35) {
    title = "Start with steady foundations.";
    text = "Your weight is well above the standard range for your height. A check-in with your doctor before starting a new program is a sensible first step.";
    goal = "lose_fat";
  } else if (bmi >= 25 && ratio !== null && !wide) {
    title = m.trains ? "BMI is probably missing your muscle." : "Your waist tells a different story.";
    text = m.trains
      ? "Your weight is high for your height, but your waist is not. In someone who lifts regularly, that pattern often reflects muscle."
      : "Your weight is high for your height, but your waist is within or below the usual range. BMI cannot see that difference.";
    goal = m.trains ? "improve_physique" : "build_muscle";
  } else if (bmi >= 25 && wide) {
    title = "Waist and weight point the same way.";
    text = "Both your BMI and your waist are above the standard ranges, so reducing body fat while keeping muscle is a sensible topic to raise with Edward.";
    goal = "lose_fat";
  } else if (bmi >= 25) {
    title = "BMI only shows half of this.";
    text = "Your weight is above the standard range for your height. Add your waist measurement to see whether that is likely to matter for you.";
    goal = "recomposition";
  } else if (wide) {
    title = "Your weight looks typical. Your waist adds detail.";
    text = "Your BMI is in the standard range, but your waist is above half your height. Building muscle while reducing body fat is a sensible topic to raise with Edward.";
    goal = "recomposition";
  } else {
    title = "A solid base to build on.";
    text = ratio === null
      ? "Your weight is within the standard range for your height. Add your waist measurement for a fuller picture."
      : "Your BMI and waist are both within or below the standard ranges, so you can focus on shape and strength.";
    goal = "build_muscle";
  }
  return { ...result, waist, frame, title, text, goal };
}
