import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand footer-logo" href="/">
            <span className="brand-mark" aria-hidden="true">B</span>
            <span>BookNook</span>
          </Link>
          <p>A little corner of the internet for big ideas, quiet afternoons, and stories worth passing on.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link href="/books">Browse the shelves</Link>
          <Link href="/#how-it-works">How borrowing works</Link>
        </div>
        <div className="footer-column">
          <h2>Say hello</h2>
          <a href="mailto:hello@booknook.library">hello@booknook.library</a>
          <span>Open daily, whenever you are</span>
        </div>
        <div className="footer-column">
          <h2>Follow along</h2>
          <div className="social-links">
            <a href="https://instagram.com" aria-label="Instagram">ig</a>
            <a href="https://x.com" aria-label="X">𝕏</a>
            <a href="https://pinterest.com" aria-label="Pinterest">p</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} BookNook Library. Made for curious readers.</span>
        <span>Stories travel further when they’re shared.</span>
      </div>
    </footer>
  );
}
