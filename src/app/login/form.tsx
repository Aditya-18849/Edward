"use client";
import { startTransition, useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <form method="post" onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="mt-8 grid gap-5">
      <div><label htmlFor="email" className="mb-2 block font-semibold">Email</label><input id="email" name="email" type="email" autoComplete="username" required className="field" /></div>
      <div><label htmlFor="password" className="mb-2 block font-semibold">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="field" /></div>
      {error && <p role="alert" className="error text-base">{error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
