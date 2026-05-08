"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  Wifi
} from "lucide-react";
import { Book, ClassLevel, getClassById, libraryClasses, Subject } from "@/lib/library-data";

type User = {
  name: string;
  email: string;
  provider: "email" | "google" | "facebook";
};

type ContinueItem = {
  bookId: string;
  title: string;
  progress: string;
};

type AdminBook = Book & {
  uploadedAt: string;
};

export function LibraryApp() {
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [user, setUser] = useState<User | null>(null);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [query, setQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [continueItems, setContinueItems] = useState<ContinueItem[]>([]);
  const [adminBooks, setAdminBooks] = useState<AdminBook[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem("library-user");
    const savedClass = localStorage.getItem("library-selected-class");
    const theme = localStorage.getItem("library-theme");
    const savedBookmarks = localStorage.getItem("library-bookmarks");
    const savedProgress = localStorage.getItem("library-progress");
    const savedAdminBooks = localStorage.getItem("library-admin-books");

    setUser(savedUser ? JSON.parse(savedUser) : null);
    setSelectedClassId(savedClass || "");
    setDarkMode(theme === "dark");
    setBookmarks(savedBookmarks ? JSON.parse(savedBookmarks) : []);
    setContinueItems(savedProgress ? (Object.values(JSON.parse(savedProgress)) as ContinueItem[]) : []);
    setAdminBooks(savedAdminBooks ? JSON.parse(savedAdminBooks) : []);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("library-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const selectedClass = selectedClassId ? getClassById(selectedClassId) : undefined;
  const subjects = selectedClass?.subjects ?? [];
  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId);
  const selectedClassAdminBooks = adminBooks.filter((book) => book.className === selectedClass?.name);

  const booksForSubject = useMemo(() => {
    if (!selectedSubject || !selectedClass) return [];
    const uploaded = selectedClassAdminBooks.filter((book) => book.subject === selectedSubject.name);
    return [...selectedSubject.books, ...uploaded];
  }, [selectedClass, selectedClassAdminBooks, selectedSubject]);

  const dashboardBooks = useMemo(() => {
    if (!selectedClass) return [];
    const baseBooks = selectedClass.subjects.flatMap((subject) => subject.books);
    return [...selectedClassAdminBooks, ...baseBooks].slice(0, 8);
  }, [selectedClass, selectedClassAdminBooks]);

  const searchResults = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery || !selectedClass) return [];

    return [...selectedClass.subjects.flatMap((subject) => subject.books), ...selectedClassAdminBooks].filter((book) =>
      [book.className, book.subject, book.title].some((value) => value.toLowerCase().includes(cleanQuery))
    );
  }, [query, selectedClass, selectedClassAdminBooks]);

  function saveUser(nextUser: User) {
    localStorage.setItem("library-user", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function chooseClass(classLevel: ClassLevel) {
    localStorage.setItem("library-selected-class", classLevel.id);
    setSelectedClassId(classLevel.id);
    setSelectedSubjectId("");
    setShowSettings(false);
  }

  function logout() {
    localStorage.removeItem("library-user");
    setUser(null);
    setSelectedSubjectId("");
    setShowSettings(false);
  }

  if (!user) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} onAuth={saveUser} />;
  }

  if (!selectedClass || showSettings) {
    return (
      <main className="app-shell animated-page">
        <TopBar
          title={showSettings ? "Settings" : "Dooro Fasalkaaga"}
          subtitle={showSettings ? user.name : "Dooro hal fasal si buugaagta saxda ah laguugu tuso"}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onSettings={() => setShowSettings((value) => !value)}
        />

        {showSettings && (
          <section className="profile-panel">
            <div className="profile-card">
              <UserRound size={26} />
              <div>
                <h2>{user.name}</h2>
                <p>{user.email}</p>
              </div>
            </div>
            <button className="danger-button" onClick={logout}>
              <LogOut size={18} />
              Logout
            </button>
          </section>
        )}

        <ClassSelection selectedClassId={selectedClassId} onChoose={chooseClass} />
      </main>
    );
  }

  return (
    <main className="app-shell animated-page">
      <TopBar
        title={`Welcome, ${user.name.split(" ")[0]}`}
        subtitle={`Fasalkaaga: ${selectedClass.name}`}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onSettings={() => setShowSettings(true)}
      />

      <section className="hero-strip">
        <div>
          <span className="eyebrow">
            <Sparkles size={16} />
            Student Library
          </span>
          <h2>{selectedClass.name} books and subjects</h2>
          <p>Search, bookmark, and continue reading from the same device.</p>
        </div>
        <Link className="admin-link" href="/admin">
          <ShieldCheck size={18} />
          Admin
        </Link>
      </section>

      <section className="search-panel" aria-label="Search library">
        <Search className="search-icon" size={20} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search book or subject"
          aria-label="Search book or subject"
        />
      </section>

      {query.trim() ? (
        <section className="content-section">
          <SectionTitle title="Search Results" count={searchResults.length} />
          <div className="book-list">
            {searchResults.map((book) => (
              <BookRow key={book.id} book={book} bookmarked={bookmarks.includes(book.id)} />
            ))}
          </div>
          {searchResults.length === 0 && <EmptyState text="No books found for this search." />}
        </section>
      ) : selectedSubject ? (
        <section className="content-section">
          <button className="soft-button" onClick={() => setSelectedSubjectId("")}>
            Back to subjects
          </button>
          <SectionTitle title={selectedSubject.name} count={booksForSubject.length} />
          <div className="book-list">
            {booksForSubject.map((book) => (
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
                  <Link className="continue-card slide-card" key={item.bookId} href={`/reader/${item.bookId}`}>
                    <BookOpen size={18} aria-hidden="true" />
                    <span>{item.title}</span>
                    <small>{item.progress}</small>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="content-section">
            <SectionTitle title="Subjects" count={subjects.length} />
            <div className="subject-list">
              {subjects.map((subject) => (
                <button className="subject-row slide-card" key={subject.id} onClick={() => setSelectedSubjectId(subject.id)}>
                  <span>{subject.name}</span>
                  <small>{subject.books.length + selectedClassAdminBooks.filter((book) => book.subject === subject.name).length} books</small>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <section className="content-section">
            <SectionTitle title="Recommended Books" count={dashboardBooks.length} />
            <div className="book-list">
              {dashboardBooks.map((book) => (
                <BookRow key={book.id} book={book} bookmarked={bookmarks.includes(book.id)} />
              ))}
            </div>
          </section>
        </>
      )}

      <section className="network-note" aria-label="Low data features">
        <Wifi size={18} aria-hidden="true" />
        <p>PDF books load page by page, and login/class choices stay saved until Logout.</p>
      </section>
    </main>
  );
}

function AuthScreen({
  mode,
  setMode,
  onAuth
}: {
  mode: "signin" | "register";
  setMode: (mode: "signin" | "register") => void;
  onAuth: (user: User) => void;
}) {
  const isRegister = mode === "register";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onAuth({
      name: String(form.get("name") || "Student"),
      email: String(form.get("email") || "student@example.com"),
      provider: "email"
    });
  }

  return (
    <main className="auth-shell animated-page">
      <section className="auth-card">
        <div className="brand-mark">
          <BookOpen size={24} />
        </div>
        <span className="eyebrow">Digital School Library</span>
        <h1>{isRegister ? "Create student account" : "Welcome back"}</h1>
        <p>Login once, choose your class, and keep reading until you press Logout.</p>

        <form className="auth-form" onSubmit={submit}>
          {isRegister && <input name="name" placeholder="Full name" required />}
          <input name="email" type="email" placeholder="Email address" required />
          <input name="password" type="password" placeholder="Password" required />
          {isRegister && <input name="confirm" type="password" placeholder="Confirm password" required />}
          <button className="primary-button" type="submit">
            {isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="social-grid">
          <button onClick={() => onAuth({ name: "Google Student", email: "google@student.local", provider: "google" })}>
            G
            {isRegister ? "Sign up with Google" : "Sign in with Google"}
          </button>
          <button onClick={() => onAuth({ name: "Facebook Student", email: "facebook@student.local", provider: "facebook" })}>
            f
            {isRegister ? "Sign up with Facebook" : "Sign in with Facebook"}
          </button>
        </div>

        <button className="switch-auth" onClick={() => setMode(isRegister ? "signin" : "register")}>
          {isRegister ? "Already have an account? Sign in" : "New student? Create account"}
        </button>
      </section>
    </main>
  );
}

function TopBar({
  title,
  subtitle,
  darkMode,
  setDarkMode,
  onSettings
}: {
  title: string;
  subtitle: string;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  onSettings: () => void;
}) {
  return (
    <header className="app-header">
      <div className="brand-mark">
        <BookOpen size={24} aria-hidden="true" />
      </div>
      <div className="brand-copy">
        <p>{subtitle}</p>
        <h1>{title}</h1>
      </div>
      <div className="header-actions">
        <button className="icon-button" onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode">
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button className="icon-button" onClick={onSettings} aria-label="Settings">
          <Settings size={19} />
        </button>
      </div>
    </header>
  );
}

function ClassSelection({ selectedClassId, onChoose }: { selectedClassId: string; onChoose: (classLevel: ClassLevel) => void }) {
  return (
    <section className="content-section">
      <SectionTitle title="Choose Class" count={libraryClasses.length} />
      <div className="class-grid">
        {libraryClasses.map((classLevel) => (
          <button
            className={`class-card slide-card ${selectedClassId === classLevel.id ? "selected" : ""}`}
            key={classLevel.id}
            onClick={() => onChoose(classLevel)}
          >
            <GraduationCap size={24} aria-hidden="true" />
            <span>{classLevel.name}</span>
            <small>{classLevel.group}</small>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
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
    <Link className="book-row slide-card" href={`/reader/${book.id}`}>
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

function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <LayoutDashboard size={22} />
      <p>{text}</p>
    </div>
  );
}
