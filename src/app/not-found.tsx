import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap grid min-h-svh content-center justify-items-start gap-6">
      <h1 className="display h2">This page does not exist</h1>
      <Link href="/" className="btn">Back to XFrame Athletics</Link>
    </main>
  );
}
