import React, { useState, useCallback } from 'react';
import type { Book } from './types';
import { generateOutline, generateChapterContent } from './services/geminiService';
import BookInputForm from './components/BookInputForm';
import BookDisplay from './components/BookDisplay';
import { GENRES } from './constants';

const App: React.FC = () => {
  const [bookName, setBookName] = useState<string>('');
  const [outline, setOutline] = useState<string>('');
  const [genre, setGenre] = useState<string>(GENRES[0]);

  const [generatedBook, setGeneratedBook] = useState<Book | null>(null);
  const [isOutlineLoading, setIsOutlineLoading] = useState<boolean>(false);
  const [loadingChapterIndex, setLoadingChapterIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateOutline = useCallback(async () => {
    if (!bookName || !outline || !genre) {
      setError('Please fill in all fields.');
      return;
    }

    setIsOutlineLoading(true);
    setError(null);
    setGeneratedBook(null);

    try {
      const chapterOutlines = await generateOutline(bookName, outline, genre);
       if (chapterOutlines.length === 0) {
        throw new Error("The AI failed to generate a valid chapter outline. Please try again with a different prompt.");
      }
      setGeneratedBook({
        title: bookName,
        chapters: chapterOutlines,
      });
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsOutlineLoading(false);
    }
  }, [bookName, outline, genre]);

  const handleGenerateChapter = useCallback(async (chapterIndex: number) => {
    if (!generatedBook) return;

    setLoadingChapterIndex(chapterIndex);
    setError(null);

    try {
      const chapterToGenerate = generatedBook.chapters[chapterIndex];
      const previousChapters = generatedBook.chapters.slice(0, chapterIndex).filter(ch => ch.content); // Ensure we only pass written chapters

      const content = await generateChapterContent(
        generatedBook.title,
        genre,
        chapterToGenerate,
        previousChapters
      );
      
      // Update state immutably
      const updatedChapters = [...generatedBook.chapters];
      updatedChapters[chapterIndex] = { ...chapterToGenerate, content };
      setGeneratedBook({ ...generatedBook, chapters: updatedChapters });

    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred writing this chapter.');
    } finally {
      setLoadingChapterIndex(null);
    }
  }, [generatedBook, genre]);


  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <header className="bg-white dark:bg-slate-800/50 shadow-sm sticky top-0 z-10 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Book Generator
          </h1>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v11.494m-5.495-5.495h10.99M15.75 6.253a4.5 4.5 0 010 8.494M8.25 6.253a4.5 4.5 0 000 8.494m0 0a4.5 4.5 0 010-8.494" />
          </svg>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24">
              <BookInputForm
                bookName={bookName}
                setBookName={setBookName}
                outline={outline}
                setOutline={setOutline}
                genre={genre}
                setGenre={setGenre}
                onSubmit={handleGenerateOutline}
                isLoading={isOutlineLoading || loadingChapterIndex !== null}
                isGeneratingOutline={isOutlineLoading}
              />
            </div>
          </div>

          <div className="lg:col-span-8 xl:col-span-9">
            <BookDisplay
              book={generatedBook}
              isLoading={isOutlineLoading}
              loadingChapterIndex={loadingChapterIndex}
              error={error}
              onGenerateChapter={handleGenerateChapter}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
