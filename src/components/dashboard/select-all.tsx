"use client";
export function SelectAll() {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" className="h-5 w-5 accent-bronze" onChange={(e) => e.target.form?.querySelectorAll<HTMLInputElement>('input[name="id"]').forEach((i) => { i.checked = e.target.checked; })} />
      Select all on this page
    </label>
  );
}
