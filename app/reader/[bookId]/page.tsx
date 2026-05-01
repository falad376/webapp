import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BookReader } from "@/components/book-reader";
import { getBookById } from "@/lib/library-data";

export default async function ReaderPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const book = getBookById(bookId);

  if (!book) {
    notFound();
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
