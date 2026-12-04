"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import BookCard from "@/components/BookCard";
import { getBooks, unwrapList } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

const categories = ["All books", "Fiction", "Science", "History", "Kids", "Others"];

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All books");
  const [search, setSearch] = useState("");
  const searchParams = useSearchParams();
  const notify = useToast();

  useEffect(() => {
    const requestedCategory = searchParams.get("category");
    if (categories.includes(requestedCategory)) setCategory(requestedCategory);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    getBooks()
      .then((payload) => {
        if (active) setBooks(unwrapList(payload, "books"));
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        notify(requestError.message, "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  const visibleBooks = useMemo(() => books.filter((book) => {
    const matchesCategory = category === "All books" || book.category?.toLowerCase() === category.toLowerCase();
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [book.title, book.author, book.category].some((value) => value?.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  }), [books, category, search]);

  return (
    <section className="page-shell">
      <div className="page-intro books-intro">
        <p className="eyebrow">Take a look around</p>
        <h1>Find a book.<br /><em>Find your moment.</em></h1>
        <p>Every story on this shelf has been added by a reader like you. Find one that feels right.</p>
        <div className="shelf-note"><span>✳</span> A shared shelf, always growing</div>
      </div>
      <div className="catalog-tools">
        <div className="category-filters" aria-label="Filter by category">
          {categories.map((item) => (
            <button type="button" className={category === item ? "filter-chip filter-chip-active" : "filter-chip"} key={item} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or author" aria-label="Search books" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
        </label>
      </div>
      <div className="results-meta"><span>{loading ? "Looking through the shelves…" : `${visibleBooks.length} ${visibleBooks.length === 1 ? "book" : "books"} to explore`}</span><Link href="/add-book">Have a book to share? <strong>Add it +</strong></Link></div>
      {loading ? (
        <div className="loading-panel"><span className="spinner" /><span>Gathering the collection…</span></div>
      ) : error ? (
        <div className="empty-panel"><span className="empty-icon">↗</span><h2>We can’t reach the shelves</h2><p>{error}</p></div>
      ) : visibleBooks.length ? (
        <div className="book-grid">
          {visibleBooks.map((book) => <BookCard key={book._id || book.id} book={book} />)}
        </div>
      ) : (
        <div className="empty-panel"><span className="empty-icon">⌕</span><h2>Nothing on this shelf just yet</h2><p>Try another search or be the first to add a book to this category.</p><Link className="button button-primary" href="/add-book">Add a book <span aria-hidden="true">↗</span></Link></div>
      )}
    </section>
  );
}
