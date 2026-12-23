/**
 * The XFrame mark, drawn to physique proportions: shoulders wider than the stance, both tapering to a waist.
 * Every graphic on the site is built from these same points.
 */
const L = "395,480", R = "605,480", C = "500,480", T = "500,330", B = "500,650";
export const outline = `M70 40 340 40 500 330 660 40 930 40 605 480 850 960 610 960 500 650 390 960 150 960 395 480Z`;
export const strokes = ["M205 40 500 480", "M795 40 500 480", "M270 960 500 480", "M730 960 500 480"];

// [points, gradient id]. Light falls from the upper left; each arm is a ridge with two faces and a cut end.
const arms: { id: string; faces: [string, string][] }[] = [
  { id: "tl", faces: [[`340,40 ${T} ${C} 232,112`, "f-mid"], [`70,40 232,112 ${C} ${L}`, "f-dark"], ["70,40 340,40 232,112", "f-lit"]] },
  { id: "tr", faces: [[`660,40 ${T} ${C} 768,112`, "f-bright"], [`930,40 768,112 ${C} ${R}`, "f-deep"], ["660,40 930,40 768,112", "f-lit"]] },
  { id: "bl", faces: [[`150,960 292,880 ${C} ${L}`, "f-bright"], [`390,960 292,880 ${C} ${B}`, "f-deep"], ["150,960 390,960 292,880", "f-dark"]] },
  { id: "br", faces: [[`610,960 708,880 ${C} ${B}`, "f-mid"], [`850,960 708,880 ${C} ${R}`, "f-deep"], ["610,960 850,960 708,880", "f-dark"]] },
];

export function XMonolith({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="f-lit" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f0ddb6" /><stop offset="1" stopColor="#a5854f" /></linearGradient>
        <linearGradient id="f-bright" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c5a46d" /><stop offset=".55" stopColor="#5d5038" /><stop offset="1" stopColor="#25231f" /></linearGradient>
        <linearGradient id="f-mid" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#6d6e71" /><stop offset=".6" stopColor="#303235" /><stop offset="1" stopColor="#1c1e20" /></linearGradient>
        <linearGradient id="f-dark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2f3134" /><stop offset="1" stopColor="#141618" /></linearGradient>
        <linearGradient id="f-deep" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1a1c1e" /><stop offset="1" stopColor="#0d0e10" /></linearGradient>
      </defs>
      {arms.map((arm) => (
        <g key={arm.id} data-arm={arm.id}>
          {arm.faces.map(([points, fill]) => (
            <polygon key={points} points={points} fill={`url(#${fill})`} stroke="#c5a46d" strokeOpacity=".28" strokeWidth="1.2" strokeLinejoin="round" />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function XMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} aria-hidden="true" focusable="false">
      <path d={outline} fill="currentColor" />
    </svg>
  );
}
