"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import BookCard from "@/components/BookCard";
import { getBooks, unwrapList } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

const slides = [
  {
    kicker: "A library for the in-between moments",
    title: <>Find your next<br /><em>favorite chapter.</em></>,
    description: "A thoughtful collection of stories, ideas, and small adventures. Pick a book, make some time, and see where it takes you.",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1900&q=85",
    tone: "hero-olive",
  },
  {
    kicker: "Good books are better shared",
    title: <>Read a little.<br /><em>Pass it on.</em></>,
    description: "Borrow something new from your neighbors and return it when you’re ready for the next reader.",
    image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1900&q=85",
    tone: "hero-rust",
  },
  {
    kicker: "Your next quiet afternoon starts here",
    title: <>Make room for<br /><em>a new story.</em></>,
    description: "From page-turners to deep dives, discover a book that feels like it found you at just the right time.",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1900&q=85",
    tone: "hero-blue",
  },
];

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const notify = useToast();

  useEffect(() => {
    let active = true;
    getBooks()
      .then((payload) => {
        if (!active) return;
        const latest = unwrapList(payload, "books")
          .sort((a, b) => new Date(b.addedAt || b.createdAt || 0) - new Date(a.addedAt || a.createdAt || 0))
          .slice(0, 6);
        setBooks(latest);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        notify(requestError.message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [notify]);

  return (
    <>
      <section className="hero-section" aria-label="Featured books">
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          className="hero-swiper"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={slide.kicker}>
              <div
                className={`hero-slide ${slide.tone}`}
                style={{ backgroundImage: `linear-gradient(90deg, rgba(24, 35, 29, .83) 0%, rgba(24, 35, 29, .58) 44%, rgba(24, 35, 29, .04) 100%), url("${slide.image}")` }}
              >
                <div className="hero-copy">
                  <p className="hero-kicker"><span />{slide.kicker}</p>
                  <h1>{slide.title}</h1>
                  <p className="hero-description">{slide.description}</p>
                  <Link href="/books" className="button button-light">
                    Browse the books <span aria-hidden="true">↗</span>
                  </Link>
                </div>
                <span className="hero-slide-count">0{index + 1} <i>/ 03</i></span>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="hero-caption"><span>Independent reading, shared generously</span><span>Scroll to discover ↓</span></div>
      </section>

      <section className="section-shell arrivals-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Fresh on the shelves</p>
            <h2>New arrivals <span className="heading-period">.</span></h2>
          </div>
          <Link className="text-link" href="/books">Explore every book <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? (
          <div className="loading-panel"><span className="spinner" /><span>Finding the newest additions…</span></div>
        ) : error ? (
          <div className="empty-panel">
            <span className="empty-icon" aria-hidden="true">↗</span>
            <h3>The shelves are taking a breather</h3>
            <p>{error} Set <code>NEXT_PUBLIC_API_URL</code> to your Express API and try again.</p>
            <Link href="/books" className="text-link">Browse all books <span aria-hidden="true">→</span></Link>
          </div>
        ) : books.length ? (
          <div className="book-grid">
            {books.map((book) => <BookCard key={book._id || book.id} book={book} />)}
          </div>
        ) : (
          <div className="empty-panel">
            <span className="empty-icon" aria-hidden="true">✳</span>
            <h3>A fresh page awaits</h3>
            <p>No books have arrived yet. Be the first to add one to the shared shelves.</p>
            <Link href="/add-book" className="text-link">Add the first book <span aria-hidden="true">→</span></Link>
          </div>
        )}
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-intro">
          <p className="eyebrow">A simple kind of magic</p>
          <h2>Good things<br />come around.</h2>
          <p>Borrowing a book shouldn’t take more than finding a good one. Here’s how the nook works.</p>
          <Link href="/books" className="button button-primary">Find a book <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="steps-list">
          <article className="step-card">
            <span className="step-number">01</span>
            <div><h3>Choose your next read</h3><p>Browse the shelves and find a book that catches your eye.</p></div>
            <span className="step-symbol" aria-hidden="true">⌕</span>
          </article>
          <article className="step-card">
            <span className="step-number">02</span>
            <div><h3>Borrow it for a while</h3><p>Save it to your borrows and enjoy it at your own pace.</p></div>
            <span className="step-symbol" aria-hidden="true">↗</span>
          </article>
          <article className="step-card">
            <span className="step-number">03</span>
            <div><h3>Return, repeat, share</h3><p>Return the book when you’re done so another reader can discover it.</p></div>
            <span className="step-symbol" aria-hidden="true">↻</span>
          </article>
        </div>
      </section>

      <section className="category-section">
        <div className="section-heading">
          <div><p className="eyebrow">Follow a feeling</p><h2>Where will you wander?</h2></div>
          <p className="category-aside">A good shelf has a little bit of everything.</p>
        </div>
        <div className="category-grid">
          {[
            ["01", "Fiction", "For the beautifully made-up", "category-fiction"],
            ["02", "Science", "For the endlessly curious", "category-science"],
            ["03", "History", "For stories that shaped us", "category-history"],
            ["04", "Kids", "For little, big imaginations", "category-kids"],
          ].map(([number, name, subtitle, style]) => (
            <Link className={`category-tile ${style}`} href={`/books?category=${name}`} key={name}>
              <span className="category-number">{number}</span>
              <span className="category-title">{name}</span>
              <span className="category-subtitle">{subtitle}</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="quote-band">
        <span className="quote-mark" aria-hidden="true">“</span>
        <blockquote>A book is a quiet invitation to see the world through someone else’s window.</blockquote>
        <p>THE BOOKNOOK WAY</p>
      </section>
    </>
  );
}
