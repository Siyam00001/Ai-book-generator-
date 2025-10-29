import React from 'react';
import type { Book } from '../types';
import Loader from './Loader';

interface BookDisplayProps {
  book: Book | null;
  isLoading: boolean; // True when the initial outline is being generated
  loadingChapterIndex: number | null;
  error: string | null;
  onGenerateChapter: (index: number) => void;
}

const BookDisplay: React.FC<BookDisplayProps> = ({ book, isLoading, loadingChapterIndex, error, onGenerateChapter }) => {
  if (isLoading) {
    return <Loader message="Crafting a compelling plot outline..." />;
  }

  if (error) {
    return (
      <div className="bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-r-lg" role="alert">
        <p className="font-bold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[60vh] bg-white dark:bg-slate-800/50 p-8 rounded-xl shadow-lg text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v11.494m-5.495-5.495h10.99M15.75 6.253a4.5 4.5 0 010 8.494M8.25 6.253a4.5 4.5 0 000 8.494m0 0a4.5 4.5 0 010-8.494" />
        </svg>
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Your Story Awaits</h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm">
          Fill out the details on the left and click "Create Outline" to have our AI author craft a unique story for you.
        </p>
      </div>
    );
  }

  const firstUnwrittenIndex = book.chapters.findIndex(ch => !ch.content);

  return (
    <article className="bg-white dark:bg-slate-800 p-6 sm:p-8 lg:p-12 rounded-xl shadow-lg font-serif prose-p:leading-relaxed prose-headings:font-sans prose-headings:font-bold prose prose-slate dark:prose-invert max-w-full">
      <h1 className="text-center !mb-12">{book.title}</h1>
      <div className="space-y-12">
        {book.chapters.map((chapter, index) => (
          <section key={index} className="!max-w-full">
            <h2 className="!mb-2">{chapter.title}</h2>
            <blockquote className="border-l-4 border-slate-200 dark:border-slate-600 pl-4 py-2 my-4 text-slate-600 dark:text-slate-400 italic">
              {chapter.outline}
            </blockquote>

            {loadingChapterIndex === index && <Loader message={`Writing ${chapter.title}...`} />}
            
            {chapter.content ? (
              <div className="mt-4 text-justify space-y-4">
                {chapter.content.split('\n\n').map((paragraph, pIndex) => (
                  <p key={pIndex}>
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
               loadingChapterIndex === null && (
                <div className="mt-6 text-center">
                  <button
                    onClick={() => onGenerateChapter(index)}
                    disabled={firstUnwrittenIndex !== index}
                    className="inline-flex items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed dark:disabled:bg-slate-600 transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                      <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                    </svg>
                    Write This Chapter
                  </button>
                </div>
              )
            )}
          </section>
        ))}
      </div>
    </article>
  );
};

export default BookDisplay;
