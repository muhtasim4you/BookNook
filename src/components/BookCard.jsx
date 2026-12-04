import Link from "next/link";
import { bookId } from "@/lib/books-api";

export default function BookCard({ book }) {
  const id = bookId(book);
  return (
    <article className="book-card">
      <Link className="book-cover-link" href={`/books/${id}`} aria-label={`View ${book.title}`}>
        {book.image ? (
          <img className="book-cover" src={book.image} alt={`Cover of ${book.title}`} />
        ) : (
          <div className="book-cover-placeholder" aria-hidden="true">BookNook</div>
        )}
        {book.category && <span className="book-category">{book.category}</span>}
      </Link>
      <div className="book-card-content">
        <p className="eyebrow">{book.author || "A BookNook pick"}</p>
        <h3><Link href={`/books/${id}`}>{book.title}</Link></h3>
        <div className="book-card-bottom">
          <span>{Number.isFinite(Number(book.totalCopies)) ? `${book.totalCopies} copies` : "On our shelves"}</span>
          <Link className="round-arrow" href={`/books/${id}`} aria-label={`View ${book.title} details`}>↗</Link>
        </div>
      </div>
    </article>
  );
}
