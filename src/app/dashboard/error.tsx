"use client";
export default function ErrorState({ reset }: { error: Error; reset: () => void }) {
  return <div role="alert" className="py-20 text-center"><p className="text-lg">The leads could not be loaded.</p><button className="btn mt-6" onClick={reset}>Try again</button></div>;
}
