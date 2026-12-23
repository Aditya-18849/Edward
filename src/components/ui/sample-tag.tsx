/** Marks invented demo material, so it cannot be mistaken for a real client's result. */
export const SampleTag = ({ children }: { children: React.ReactNode }) => (
  <p className="label mt-6 inline-block border border-bronze px-3 py-1.5 text-bronze">{children}</p>
);
