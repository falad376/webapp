export type ClassLevel = {
  id: string;
  name: string;
  group: "Primary" | "Secondary";
  subjects: Subject[];
};

export type Subject = {
  id: string;
  name: string;
  books: Book[];
};

export type Book = {
  id: string;
  title: string;
  className: string;
  subject: string;
  type: "pdf" | "epub";
  storageUrl: string;
  sizeLabel: string;
  language: string;
};

const primaryClasses = ["1aad", "2aad", "3aad", "4aad", "5aad", "6aad", "7aad", "8aad"];
const secondaryClasses = ["Form 1", "Form 2", "Form 3", "Form 4"];
export const primarySubjects = ["Somali", "English", "Mathematics", "Science", "Islamic Studies"];
export const secondarySubjects = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Geography", "History"];

const storageBase = process.env.NEXT_PUBLIC_BOOK_STORAGE_URL || "https://cdn.example-school-library.org/books";

function slug(value: string) {
  return value.toLowerCase().replace(/\s+/g, "-");
}

function makeBooks(className: string, subject: string): Book[] {
  const classSlug = slug(className);
  const subjectSlug = slug(subject);

  return [
    {
      id: `${classSlug}-${subjectSlug}-student-book`,
      title: `${subject} Student Book`,
      className,
      subject,
      type: "pdf",
      storageUrl: `${storageBase}/${classSlug}/${subjectSlug}/student-book.pdf`,
      sizeLabel: "PDF",
      language: subject === "Somali" ? "Somali" : "English"
    },
    {
      id: `${classSlug}-${subjectSlug}-workbook`,
      title: `${subject} Workbook`,
      className,
      subject,
      type: "pdf",
      storageUrl: `${storageBase}/${classSlug}/${subjectSlug}/workbook.pdf`,
      sizeLabel: "PDF",
      language: subject === "Somali" ? "Somali" : "English"
    },
    {
      id: `${classSlug}-${subjectSlug}-revision-guide`,
      title: `${subject} Revision Guide`,
      className,
      subject,
      type: subject === "English" ? "epub" : "pdf",
      storageUrl: `${storageBase}/${classSlug}/${subjectSlug}/revision-guide.${subject === "English" ? "epub" : "pdf"}`,
      sizeLabel: subject === "English" ? "EPUB" : "PDF",
      language: "English"
    }
  ];
}

function makeSubjects(className: string, subjects: string[]): Subject[] {
  return subjects.map((subject) => ({
    id: `${slug(className)}-${slug(subject)}`,
    name: subject,
    books: makeBooks(className, subject)
  }));
}

export const libraryClasses: ClassLevel[] = [
  ...primaryClasses.map((name) => ({
    id: slug(name),
    name,
    group: "Primary" as const,
    subjects: makeSubjects(name, primarySubjects)
  })),
  ...secondaryClasses.map((name) => ({
    id: slug(name),
    name,
    group: "Secondary" as const,
    subjects: makeSubjects(name, secondarySubjects)
  }))
];

export const allBooks = libraryClasses.flatMap((classLevel) =>
  classLevel.subjects.flatMap((subject) => subject.books)
);

export function getBookById(bookId: string) {
  return allBooks.find((book) => book.id === bookId);
}

export function getClassById(classId: string) {
  return libraryClasses.find((classLevel) => classLevel.id === classId);
}

export function getSubjectsForClass(className: string) {
  return className.toLowerCase().startsWith("form") ? secondarySubjects : primarySubjects;
}
