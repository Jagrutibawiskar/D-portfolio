import Link from "next/link";

export default function NotFound() {
  return (
    <main className="notfound">
      <p className="kicker">404</p>
      <h1>This scene was <em>cut</em>.</h1>
      <Link href="/" className="btn btn--gold">Back to the reel</Link>
    </main>
  );
}
