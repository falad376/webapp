import { ReaderScreen } from "@/components/reader-screen";
import { getBookById } from "@/lib/library-data";

export default async function ReaderPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const book = getBookById(bookId);

  return <ReaderScreen bookId={bookId} initialBook={book} />;
}
