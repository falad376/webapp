"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, BookOpen, BookPlus, Layers, Trash2, Upload, Users } from "lucide-react";
import { Book, getSubjectsForClass, libraryClasses } from "@/lib/library-data";

type AdminBook = Book & {
  uploadedAt: string;
};

export function AdminApp() {
  const [books, setBooks] = useState<AdminBook[]>([]);
  const [className, setClassName] = useState(libraryClasses[0].name);

  useEffect(() => {
    const saved = localStorage.getItem("library-admin-books");
    setBooks(saved ? JSON.parse(saved) : []);
  }, []);

  const subjects = useMemo(() => getSubjectsForClass(className), [className]);

  function saveBooks(nextBooks: AdminBook[]) {
    localStorage.setItem("library-admin-books", JSON.stringify(nextBooks));
    setBooks(nextBooks);
  }

  function addBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title"));
    const subject = String(form.get("subject"));
    const type = String(form.get("type")) as "pdf" | "epub";
    const storageUrl = String(form.get("storageUrl") || "#");
    const id = `admin-${Date.now()}`;
    const nextBook: AdminBook = {
      id,
      title,
      className,
      subject,
      type,
      storageUrl,
      sizeLabel: type.toUpperCase(),
      language: String(form.get("language") || "English"),
      uploadedAt: new Date().toLocaleDateString()
    };

    saveBooks([nextBook, ...books]);
    event.currentTarget.reset();
  }

  function deleteBook(bookId: string) {
    saveBooks(books.filter((book) => book.id !== bookId));
  }

  return (
    <main className="app-shell admin-shell animated-page">
      <header className="app-header">
        <Link className="ghost-button" href="/">
          <ArrowLeft size={18} />
          Library
        </Link>
        <div className="brand-copy">
          <p>Admin Dashboard</p>
          <h1>Manage Books</h1>
        </div>
      </header>

      <section className="admin-stats">
        <StatCard icon={<BookOpen size={22} />} label="Uploaded Books" value={books.length} />
        <StatCard icon={<Layers size={22} />} label="Classes" value={libraryClasses.length} />
        <StatCard icon={<Users size={22} />} label="Mode" value="Local" />
      </section>

      <section className="admin-grid">
        <form className="admin-form" onSubmit={addBook}>
          <h2>
            <BookPlus size={20} />
            Add Book
          </h2>
          <input name="title" placeholder="Book title" required />
          <select value={className} onChange={(event) => setClassName(event.target.value)}>
            {libraryClasses.map((classLevel) => (
              <option key={classLevel.id} value={classLevel.name}>
                {classLevel.name}
              </option>
            ))}
          </select>
          <select name="subject" required>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <select name="type" required>
            <option value="pdf">PDF</option>
            <option value="epub">EPUB</option>
          </select>
          <input name="storageUrl" placeholder="PDF/EPUB URL or /books/test.pdf" />
          <input name="language" placeholder="Language" defaultValue="English" />
          <button className="primary-button" type="submit">
            <Upload size={18} />
            Save Book
          </button>
        </form>

        <section className="admin-table">
          <h2>Book Management</h2>
          {books.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={22} />
              <p>No uploaded books yet.</p>
            </div>
          ) : (
            books.map((book) => (
              <div className="admin-book-row" key={book.id}>
                <div>
                  <strong>{book.title}</strong>
                  <small>{book.className} / {book.subject} / {book.type.toUpperCase()}</small>
                </div>
                <span>{book.uploadedAt}</span>
                <button className="icon-button" onClick={() => deleteBook(book.id)} aria-label={`Delete ${book.title}`}>
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          )}
        </section>
      </section>
    </main>
  );
}

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return (
    <div className="stat-card slide-card">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
