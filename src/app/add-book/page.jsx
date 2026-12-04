"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BookForm from "@/components/BookForm";
import RequireAuth from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { addBook } from "@/lib/books-api";
import { useToast } from "@/components/ToastProvider";

function AddBookPageContent() {
  const { data } = useSession();
  const router = useRouter();
  const notify = useToast();
  const [busy, setBusy] = useState(false);

  async function submit(book) {
    setBusy(true);
    try {
      await addBook({ ...book, addedAt: new Date().toISOString() });
      notify("Your book has been added to the shelves.");
      router.push("/my-books");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-shell form-page">
      <Link className="back-link" href="/books"><span aria-hidden="true">←</span> Back to the shelves</Link>
      <div className="form-page-heading">
        <p className="eyebrow">Make the shelf a little bigger</p>
        <h1>Share a good read.</h1>
        <p>Add a book to the community collection. The next reader will thank you.</p>
      </div>
      <div className="form-card">
        <BookForm user={data?.user} submitLabel="Add this book" onSubmit={submit} busy={busy} />
      </div>
    </section>
  );
}

export default function AddBookPage() {
  return <RequireAuth><AddBookPageContent /></RequireAuth>;
}
