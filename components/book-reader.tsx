"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import type { Book } from "@/lib/library-data";

type ProgressMap = Record<string, { bookId: string; title: string; progress: string }>;

export function BookReader({ book }: { book: Book }) {
  if (book.type === "epub") {
    return <EpubReader book={book} />;
  }

  return <PdfReader book={book} />;
}

function PdfReader({ book }: { book: Book }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const documentRef = useRef<any>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      try {
        setLoading(true);
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.mjs",
          import.meta.url
        ).toString();

        const task = pdfjs.getDocument({
          url: book.storageUrl,
          rangeChunkSize: 65536,
          disableAutoFetch: true,
          disableStream: false,
          withCredentials: false
        });

        const pdf = await task.promise;
        if (cancelled) return;
        documentRef.current = pdf;
        setPageCount(pdf.numPages);
        setPageNumber(readSavedPage(book.id));
      } catch {
        setError("This book could not be loaded. Check the storage URL or network connection.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    setBookmarked(readBookmarks().includes(book.id));
    loadPdf();

    return () => {
      cancelled = true;
      documentRef.current?.destroy?.();
    };
  }, [book.id, book.storageUrl]);

  useEffect(() => {
    let cancelled = false;

    async function renderPage() {
      if (!documentRef.current || !canvasRef.current) return;
      const page = await documentRef.current.getPage(pageNumber);
      if (cancelled) return;

      const parentWidth = canvasRef.current.parentElement?.clientWidth ?? 720;
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(parentWidth / baseViewport.width, 1.45);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (!context) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      saveProgress(book, `Page ${pageNumber}${pageCount ? ` of ${pageCount}` : ""}`);
      localStorage.setItem(`library-page-${book.id}`, String(pageNumber));
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [book, pageNumber, pageCount]);

  return (
    <section className="reader-card">
      <ReaderControls
        canGoBack={pageNumber > 1}
        canGoForward={pageCount === 0 || pageNumber < pageCount}
        onBack={() => setPageNumber((value) => Math.max(1, value - 1))}
        onForward={() => setPageNumber((value) => Math.min(pageCount || value + 1, value + 1))}
        label={pageCount ? `Page ${pageNumber} of ${pageCount}` : `Page ${pageNumber}`}
        bookmarked={bookmarked}
        onBookmark={() => {
          setBookmarked(toggleBookmark(book.id));
        }}
      />
      <div className="reader-stage">
        {loading && <LoadingMessage />}
        {error && <p className="reader-error">{error}</p>}
        <canvas ref={canvasRef} aria-label={`${book.title} page ${pageNumber}`} />
      </div>
    </section>
  );
}

function EpubReader({ book }: { book: Book }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<any>(null);
  const [location, setLocation] = useState("Opening");
  const [bookmarked, setBookmarked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadEpub() {
      try {
        const epub = (await import("epubjs")).default;
        const epubBook = epub(book.storageUrl, { openAs: "epub" });
        if (!containerRef.current || !mounted) return;

        const rendition = epubBook.renderTo(containerRef.current, {
          width: "100%",
          height: "100%",
          flow: "paginated",
          manager: "default"
        });
        renditionRef.current = rendition;
        const saved = localStorage.getItem(`library-epub-${book.id}`);
        await rendition.display(saved || undefined);
        rendition.on("relocated", (section: any) => {
          const progress = `${Math.round((section.start.percentage || 0) * 100)}%`;
          setLocation(progress);
          localStorage.setItem(`library-epub-${book.id}`, section.start.cfi);
          saveProgress(book, progress);
        });
      } catch {
        setError("This EPUB could not be loaded. Check the storage URL or network connection.");
      }
    }

    setBookmarked(readBookmarks().includes(book.id));
    loadEpub();

    return () => {
      mounted = false;
      renditionRef.current?.destroy?.();
    };
  }, [book]);

  return (
    <section className="reader-card">
      <ReaderControls
        canGoBack
        canGoForward
        onBack={() => renditionRef.current?.prev()}
        onForward={() => renditionRef.current?.next()}
        label={location}
        bookmarked={bookmarked}
        onBookmark={() => setBookmarked(toggleBookmark(book.id))}
      />
      <div className="reader-stage epub-stage">
        {error && <p className="reader-error">{error}</p>}
        <div ref={containerRef} className="epub-container" />
      </div>
    </section>
  );
}

function ReaderControls({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  label,
  bookmarked,
  onBookmark
}: {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  label: string;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  return (
    <div className="reader-controls">
      <button className="icon-button" onClick={onBack} disabled={!canGoBack} aria-label="Previous page">
        <ChevronLeft size={20} />
      </button>
      <strong>{label}</strong>
      <button className="icon-button" onClick={onForward} disabled={!canGoForward} aria-label="Next page">
        <ChevronRight size={20} />
      </button>
      <button className={`reader-bookmark ${bookmarked ? "active" : ""}`} onClick={onBookmark}>
        <Bookmark size={18} />
        Bookmark
      </button>
    </div>
  );
}

function LoadingMessage() {
  return (
    <p className="loading-message">
      <Loader2 size={18} />
      Loading page
    </p>
  );
}

function readSavedPage(bookId: string) {
  const saved = Number(localStorage.getItem(`library-page-${bookId}`));
  return Number.isFinite(saved) && saved > 0 ? saved : 1;
}

function readBookmarks(): string[] {
  const saved = localStorage.getItem("library-bookmarks");
  return saved ? JSON.parse(saved) : [];
}

function toggleBookmark(bookId: string) {
  const bookmarks = readBookmarks();
  const next = bookmarks.includes(bookId)
    ? bookmarks.filter((id) => id !== bookId)
    : [...bookmarks, bookId];

  localStorage.setItem("library-bookmarks", JSON.stringify(next));
  return next.includes(bookId);
}

function saveProgress(book: Book, progress: string) {
  const saved = localStorage.getItem("library-progress");
  const progressMap: ProgressMap = saved ? JSON.parse(saved) : {};
  progressMap[book.id] = { bookId: book.id, title: book.title, progress };
  localStorage.setItem("library-progress", JSON.stringify(progressMap));
}
