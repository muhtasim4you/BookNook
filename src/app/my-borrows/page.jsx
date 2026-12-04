"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import RequireAuth from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { returnBorrow, unwrapList, getBorrows } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

function MyBorrowsContent() {
  const { data } = useSession();
  const notify = useToast();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [returningId, setReturningId] = useState("");

  const loadBorrows = useCallback(async () => {
    try {
      const payload = await getBorrows(data?.user?.email || "");
      setBorrows(unwrapList(payload, "borrows"));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [data?.user?.email]);

  useEffect(() => { loadBorrows(); }, [loadBorrows]);

  async function handleReturn(borrow) {
    const id = borrow._id || borrow.id;
    setReturningId(id);
    try {
      await returnBorrow(id);
      setBorrows((current) => current.filter((item) => (item._id || item.id) !== id));
      notify("Returned to the shelves. Thanks for sharing!");
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setReturningId("");
    }
  }

  return (
    <section className="page-shell personal-library">
      <div className="library-heading">
        <div><p className="eyebrow">Books keeping you company</p><h1>My borrows<span className="heading-period">.</span></h1><p>Your current reads, all in one place.</p></div>
        <Link className="button button-primary" href="/books">Find another read <span aria-hidden="true">↗</span></Link>
      </div>
      {loading ? <div className="loading-panel"><span className="spinner" /><span>Checking what you’re reading…</span></div> : error ? (
        <div className="empty-panel"><span className="empty-icon">↗</span><h2>We can’t load your borrows</h2><p>{error}</p></div>
      ) : borrows.length ? (
        <div className="borrow-list">
          {borrows.map((borrow) => {
            const id = borrow._id || borrow.id;
            const title = borrow.bookTitle || borrow.title || "Untitled book";
            return (
              <article className="borrow-row" key={id}>
                {borrow.bookImage || borrow.image ? <img src={borrow.bookImage || borrow.image} alt="" /> : <div className="collection-thumb-placeholder">B</div>}
                <div className="borrow-info"><p className="eyebrow">Currently reading</p><h2>{title}</h2><div className="borrow-dates"><span><small>Borrowed</small>{formatDate(borrow.borrowDate)}</span><span><small>Return by</small>{formatDate(borrow.returnDate)}</span></div></div>
                <button className="button button-outline button-small" type="button" disabled={returningId === id} onClick={() => handleReturn(borrow)}>{returningId === id ? "Returning…" : "Return book"}</button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-panel"><span className="empty-icon">⌕</span><h2>Your next read is out there</h2><p>You haven’t borrowed a book yet. Take a look at the community collection.</p><Link className="button button-primary" href="/books">Browse the shelves <span aria-hidden="true">↗</span></Link></div>
      )}
    </section>
  );
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function MyBorrowsPage() {
  return <RequireAuth><MyBorrowsContent /></RequireAuth>;
}
