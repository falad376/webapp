"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  GraduationCap,
  Moon,
  Search,
  Sun,
  Wifi
} from "lucide-react";
import { Book, ClassLevel, libraryClasses, Subject } from "@/lib/library-data";

type View = {
  classLevel?: ClassLevel;
  subject?: Subject;
};

type ContinueItem = {
  bookId: string;
  title: string;
  progress: string;
};

export function LibraryApp() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>({});
  const [darkMode, setDarkMode] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [continueItems, setContinueItems] = useState<ContinueItem[]>([]);

  useEffect(() => {
    const theme = localStorage.getItem("library-theme");
    const savedBookmarks = localStorage.getItem("library-bookmarks");
    const savedProgress = localStorage.getItem("library-progress");

    setDarkMode(theme === "dark");
    setBookmarks(savedBookmarks ? JSON.parse(savedBookmarks) : []);
    setContinueItems(savedProgress ? Object.values(JSON.parse(savedProgress)) as ContinueItem[] : []);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("library-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const results = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return [];

    return libraryClasses.flatMap((classLevel) =>
      classLevel.subjects.flatMap((subject) =>
        subject.books
          .filter((book) =>
            [classLevel.name, subject.name, book.title].some((value) =>
              value.toLowerCase().includes(cleanQuery)
            )
          )
          .map((book) => ({ classLevel, subject, book }))
      )
    );
  }, [query]);

  const currentClasses = libraryClasses;
  const currentSubjects = view.classLevel?.subjects ?? [];
  const currentBooks = view.subject?.books ?? [];
  const selectedTitle = view.subject?.name ?? view.classLevel?.name ?? "All Classes";

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand-mark">
          <BookOpen size={24} aria-hidden="true" />
        </div>
        <div className="brand-copy">
          <p>Digital School Library</p>
          <h1>{selectedTitle}</h1>
        </div>
        <button className="icon-button" onClick={() => setDarkMode((value) => !value)} aria-label="Toggle dark mode">
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </header>

      <section className="search-panel" aria-label="Search library">
        <Search className="search-icon" size={20} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search class, subject, or book"
          aria-label="Search class, subject, or book"
        />
      </section>

      {query.trim() ? (
        <section className="content-section">
          <SectionTitle title="Search Results" count={results.length} />
          <div className="book-list">
            {results.map(({ book }) => (
              <BookRow key={book.id} book={book} bookmarked={bookmarks.includes(book.id)} />
            ))}
          </div>
        </section>
      ) : (
        <>
          {continueItems.length > 0 && (
            <section className="content-section">
              <SectionTitle title="Continue Reading" count={continueItems.length} />
              <div className="compact-row">
                {continueItems.slice(0, 4).map((item) => (
                  <Link className="continue-card" key={item.bookId} href={`/reader/${item.bookId}`}>
                    <BookOpen size={18} aria-hidden="true" />
                    <span>{item.title}</span>
                    <small>{item.progress}</small>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <nav className="breadcrumb" aria-label="Library path">
            <button onClick={() => setView({})}>Classes</button>
            {view.classLevel && <button onClick={() => setView({ classLevel: view.classLevel })}>{view.classLevel.name}</button>}
            {view.subject && <span>{view.subject.name}</span>}
          </nav>

          {!view.classLevel && (
            <section className="content-section">
              <SectionTitle title="Choose Class" count={currentClasses.length} />
              <div className="class-grid">
                {currentClasses.map((classLevel) => (
                  <button className="class-card" key={classLevel.id} onClick={() => setView({ classLevel })}>
                    <GraduationCap size={24} aria-hidden="true" />
                    <span>{classLevel.name}</span>
                    <small>{classLevel.group}</small>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {view.classLevel && !view.subject && (
            <section className="content-section">
              <SectionTitle title="Subjects" count={currentSubjects.length} />
              <div className="subject-list">
                {currentSubjects.map((subject) => (
                  <button className="subject-row" key={subject.id} onClick={() => setView({ classLevel: view.classLevel, subject })}>
                    <span>{subject.name}</span>
                    <small>{subject.books.length} books</small>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {view.subject && (
            <section className="content-section">
              <SectionTitle title="Books" count={currentBooks.length} />
              <div className="book-list">
                {currentBooks.map((book) => (
                  <BookRow key={book.id} book={book} bookmarked={bookmarks.includes(book.id)} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="network-note" aria-label="Low data features">
        <Wifi size={18} aria-hidden="true" />
        <p>Books are opened from external storage and rendered page by page for better performance on slow connections.</p>
      </section>
    </main>
  );
}

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      <span>{count}</span>
    </div>
  );
}

function BookRow({ book, bookmarked }: { book: Book; bookmarked: boolean }) {
  return (
    <Link className="book-row" href={`/reader/${book.id}`}>
      <div className="book-badge">{book.type.toUpperCase()}</div>
      <div>
        <span>{book.title}</span>
        <small>{book.className} / {book.subject} / {book.language}</small>
      </div>
      {bookmarked && <Bookmark className="bookmark-pin" size={18} aria-label="Bookmarked" />}
      <ChevronRight size={18} aria-hidden="true" />
    </Link>
  );
}
