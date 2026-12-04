"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import RequireAuth from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { addBorrow, bookId, getBook, unwrapItem } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

function BookDetails() {
  const { id } = useParams();
  const { data } = useSession();
  const router = useRouter();
  const notify = useToast();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBorrow, setShowBorrow] = useState(false);
  const [returnDate, setReturnDate] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getBook(id)
      .then((payload) => { if (active) setBook(unwrapItem(payload, "book")); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function submitBorrow(event) {
    event.preventDefault();
    if (!book) return;
    setBusy(true);
    try {
      await addBorrow({
        bookId: bookId(book),
        bookTitle: book.title,
        bookImage: book.image,
        userEmail: data.user.email,
        borrowDate: new Date().toISOString(),
        returnDate: new Date(`${returnDate}T23:59:59`).toISOString(),
      });
      notify("Book borrowed. Happy reading!");
      setShowBorrow(false);
      const updatedBook = await getBook(id);
      setBook(unwrapItem(updatedBook, "book"));
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setBusy(false);
    }
  }

  const copies = Number(book?.totalCopies);

  if (loading) return <div className="loading-panel page-loading"><span className="spinner" /><span>Turning to the right page…</span></div>;
  if (error || !book) return <div className="empty-panel page-empty"><span className="empty-icon">↗</span><h1>We couldn’t find that book</h1><p>{error || "It may have moved to another shelf."}</p><Link className="button button-primary" href="/books">Back to the shelves</Link></div>;

  return (
    <>
      <section className="detail-shell">
        <Link className="back-link" href="/books"><span aria-hidden="true">←</span> Back to the shelves</Link>
        <div className="detail-layout">
          <div className="detail-cover-wrap">
            {book.image ? <img className="detail-cover" src={book.image} alt={`Cover of ${book.title}`} /> : <div className="detail-cover-placeholder">BookNook</div>}
            <span className="detail-cover-caption">A book from the community shelves</span>
          </div>
          <div className="detail-copy">
            <p className="eyebrow">{book.category || "A BookNook book"}</p>
            <h1>{book.title}</h1>
            <p className="detail-author">by <span>{book.author}</span></p>
            <div className="detail-rule" />
            <p className="detail-description">{book.description || "No description has been added for this book yet."}</p>
            <div className="detail-facts">
              <div><span>Shared by</span><strong>{book.userName || book.addedBy || "A BookNook reader"}</strong></div>
              <div><span>Available copies</span><strong>{Number.isFinite(copies) ? copies : "Ask the shelf"}</strong></div>
            </div>
            {Number.isFinite(copies) && copies <= 0 ? (
              <button type="button" className="button button-disabled" disabled>Not available right now</button>
            ) : (
              <button type="button" className="button button-primary" onClick={() => setShowBorrow(true)}>Borrow this book <span aria-hidden="true">↗</span></button>
            )}
            <p className="detail-small-note">Borrowing is free. Please return it so another reader can enjoy it.</p>
          </div>
        </div>
      </section>

      {showBorrow && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowBorrow(false); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="borrow-title">
            <button className="modal-close" type="button" onClick={() => setShowBorrow(false)} aria-label="Close dialog">×</button>
            <p className="eyebrow">Make it yours for a little while</p>
            <h2 id="borrow-title">Borrow “{book.title}”</h2>
            <p>Choose the day you plan to return this book to the shared shelf.</p>
            <form className="modal-form" onSubmit={submitBorrow}>
              <label className="form-field"><span>Return date</span><input type="date" required min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label>
              <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Reserving…" : "Confirm borrow"}</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default function BookDetailsPage() {
  return <RequireAuth><BookDetails /></RequireAuth>;
}
