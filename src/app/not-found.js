import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="not-found-page">
      <span className="not-found-number">404</span>
      <p className="eyebrow">A page out of place</p>
      <h1>This story seems to have wandered off.</h1>
      <p>Let’s get you back to a shelf with a few more possibilities.</p>
      <Link className="button button-primary" href="/">Back to BookNook <span aria-hidden="true">↗</span></Link>
    </section>
  );
}
