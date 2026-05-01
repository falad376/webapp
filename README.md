# Digital School Library

A modern Next.js digital school library for classes `1aad` through `8aad` and `Form 1` through `Form 4`.

## Features

- Homepage with all class levels
- Class to subject to book navigation
- Search by class, subject, or book title
- PDF reader powered by `pdfjs-dist`
- EPUB reader powered by `epubjs`
- Lazy PDF range loading for lower bandwidth use
- Bookmarks, continue reading, and dark mode via local storage
- Mobile-friendly responsive UI

## External Book Storage

Books are modeled in `lib/library-data.ts`. By default, URLs use:

```text
https://cdn.example-school-library.org/books
```

For Supabase Storage, S3, or another CDN, set this environment variable:

```text
NEXT_PUBLIC_BOOK_STORAGE_URL=https://your-supabase-or-s3-cdn.example.com/books
```

Expected file layout:

```text
books/1aad/mathematics/student-book.pdf
books/1aad/mathematics/workbook.pdf
books/1aad/mathematics/revision-guide.pdf
books/form-1/english/revision-guide.epub
```

PDF files should be served with byte-range requests enabled for fast partial loading.

## Run Locally

```bash
npm install
npm run dev
```

## Deploy on Vercel

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Add `NEXT_PUBLIC_BOOK_STORAGE_URL` in Vercel project settings.
4. Deploy.
