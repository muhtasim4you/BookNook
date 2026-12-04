"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BookForm from "@/components/BookForm";
import RequireAuth from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { bookId, deleteBook, getBooks, unwrapList, updateBook } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

function MyBooksContent() {
  const { data } = useSession();
  const notify = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadBooks = useCallback(async () => {
    try {
      const payload = await getBooks();
      const email = data?.user?.email?.toLowerCase();
      setBooks(unwrapList(payload, "books").filter((book) =>
        (book.userEmail || book.email || "").toLowerCase() === email
      ));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [data?.user?.email]);

  useEffect(() => { loadBooks(); }, [loadBooks]);

  async function saveEdit(updatedBook) {
    setBusy(true);
    try {
      await updateBook(bookId(editing), updatedBook);
      notify("Your book details have been updated.");
      setEditing(null);
      await loadBooks();
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteBook(bookId(deleting));
      setBooks((current) => current.filter((book) => bookId(book) !== bookId(deleting)));
      notify("The book has been removed from your collection.");
      setDeleting(null);
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-shell personal-library">
      <div className="library-heading">
        <div><p className="eyebrow">Your corner of the shelves</p><h1>My collection<span className="heading-period">.</span></h1><p>Books you’ve added for the whole nook to enjoy.</p></div>
        <Link className="button button-primary" href="/add-book">Share a book <span aria-hidden="true">↗</span></Link>
      </div>
      {loading ? <div className="loading-panel"><span className="spinner" /><span>Gathering your collection…</span></div> : error ? (
        <div className="empty-panel"><span className="empty-icon">↗</span><h2>We can’t load your collection</h2><p>{error}</p></div>
      ) : books.length ? (
        <div className="collection-list">
          {books.map((book) => (
            <article className="collection-row" key={bookId(book)}>
              {book.image ? <img src={book.image} alt="" /> : <div className="collection-thumb-placeholder">B</div>}
              <div className="collection-info"><span className="eyebrow">{book.category}</span><h2>{book.title}</h2><p>by {book.author}</p></div>
              <div className="collection-stock"><strong>{book.totalCopies ?? "—"}</strong><span>copies</span></div>
              <div className="collection-actions">
                <button className="button button-outline button-small" type="button" onClick={() => setEditing(book)}>Edit</button>
                <button className="button button-danger button-small" type="button" onClick={() => setDeleting(book)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-panel"><span className="empty-icon">✳</span><h2>Your collection starts with one book</h2><p>Add a favorite and let it find its next reader.</p><Link className="button button-primary" href="/add-book">Add your first book <span aria-hidden="true">↗</span></Link></div>
      )}

      {editing && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
          <section className="modal-card modal-wide" role="dialog" aria-modal="true" aria-labelledby="edit-book-title">
            <button className="modal-close" type="button" onClick={() => setEditing(null)} aria-label="Close dialog">×</button>
            <p className="eyebrow">Keep your shelf up to date</p><h2 id="edit-book-title">Edit book details</h2>
            <BookForm initialBook={editing} user={data?.user} submitLabel="Save changes" onSubmit={saveEdit} busy={busy} />
          </section>
        </div>
      )}

      {deleting && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleting(null); }}>
          <section className="modal-card confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="delete-book-title">
            <span className="confirm-symbol" aria-hidden="true">!</span>
            <p className="eyebrow">One last check</p><h2 id="delete-book-title">Remove “{deleting.title}”?</h2>
            <p>This will take the book off the shared shelves. This action can’t be undone.</p>
            <div className="confirm-actions">
              <button className="button button-outline" type="button" disabled={busy} onClick={() => setDeleting(null)}>Keep the book</button>
              <button className="button button-danger" type="button" disabled={busy} onClick={confirmDelete}>{busy ? "Removing…" : "Remove book"}</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default function MyBooksPage() {
  return <RequireAuth><MyBooksContent /></RequireAuth>;
}
