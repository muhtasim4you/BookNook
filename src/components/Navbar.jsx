"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { useToast } from "@/components/ToastProvider";

const links = [
  { href: "/books", label: "Browse books" },
  { href: "/#how-it-works", label: "How it works" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const notify = useToast();

  async function handleSignOut() {
    try {
      await signOut();
      setIsMenuOpen(false);
      router.push("/");
      notify("You have signed out.");
    } catch (error) {
      notify(error.message || "Could not sign out. Please try again.", "error");
    }
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <nav className="site-nav">
      <div className="nav-inner">
        <Link className="brand" href="/" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BookNook</span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          <span />
          <span />
        </button>
        <div className={`nav-content${isMenuOpen ? " nav-content-open" : ""}`}>
          <div className="nav-links">
            {links.map((link) => (
              <Link
                href={link.href}
                key={link.href}
                onClick={closeMenu}
                className={pathname === link.href ? "nav-link nav-link-active" : "nav-link"}
              >
                {link.label}
              </Link>
            ))}
            {data?.user && (
              <>
                <Link href="/my-books" className="nav-link" onClick={closeMenu}>My collection</Link>
                <Link href="/my-borrows" className="nav-link" onClick={closeMenu}>My borrows</Link>
              </>
            )}
          </div>
          <div className="nav-actions">
            {data?.user ? (
              <>
                <span className="nav-greeting">Hello, {data.user.name?.split(" ")[0] || "reader"}</span>
                <button className="button button-outline button-small" type="button" onClick={handleSignOut}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="nav-login" href="/sign-in" onClick={closeMenu}>Log in</Link>
                <Link className="button button-primary button-small" href="/sign-up" onClick={closeMenu}>Join the nook</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
