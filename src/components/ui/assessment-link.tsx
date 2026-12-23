"use client";
import { prefill, type Prefill } from "@/lib/handoff";
import { Magnetic } from "./magnetic";

type Props = { children: React.ReactNode; className?: string; goal?: string };

/** A real anchor, so it works before hydration. Optionally carries a goal into the quiz. */
export function AssessmentLink({ children, className = "btn", goal }: Props) {
  return (
    <Magnetic>
      <a href="#assessment" className={className} onClick={() => goal && prefill({ goal: goal as Prefill["goal"] })}>{children}</a>
    </Magnetic>
  );
}
