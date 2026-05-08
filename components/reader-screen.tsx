"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { BookReader } from "@/components/book-reader";
import type { Book } from "@/lib/library-data";

type AdminBook = Book & {
  uploadedAt: string;
};

export function ReaderScreen({ bookId, initialBook }: { bookId: string; initialBook?: Book }) {
  const [book, setBook] = useState<Book | undefined>(initialBook);

  useEffect(() => {
    if (initialBook) return;
    const saved = localStorage.getItem("library-admin-books");
    const adminBooks: AdminBook[] = saved ? JSON.parse(saved) : [];
    setBook(adminBooks.find((item) => item.id === bookId));
  }, [bookId, initialBook]);

  if (!book) {
    return (
      <main className="reader-shell">
        <header className="reader-topbar">
          <Link className="ghost-button" href="/">
            <ArrowLeft size={18} aria-hidden="true" />
            Library
          </Link>
          <div>
            <p>Book not found</p>
            <h1>Missing book</h1>
          </div>
        </header>
        <div className="empty-state">
          <p>This book is not available on this device.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="reader-shell">
      <header className="reader-topbar">
        <Link className="ghost-button" href="/">
          <ArrowLeft size={18} aria-hidden="true" />
          Library
        </Link>
        <div>
          <p>{book.className} / {book.subject}</p>
          <h1>{book.title}</h1>
        </div>
      </header>
      <BookReader book={book} />
    </main>
  );
}
