import React from 'react';
import { GENRES } from '../constants';

interface BookInputFormProps {
  bookName: string;
  setBookName: (value: string) => void;
  outline: string;
  setOutline: (value: string) => void;
  genre: string;
  setGenre: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  isGeneratingOutline: boolean;
}

const BookInputForm: React.FC<BookInputFormProps> = ({
  bookName,
  setBookName,
  outline,
  setOutline,
  genre,
  setGenre,
  onSubmit,
  isLoading,
  isGeneratingOutline,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
      <div className="space-y-2">
        <label htmlFor="bookName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Book Name
        </label>
        <input
          type="text"
          id="bookName"
          value={bookName}
          onChange={(e) => setBookName(e.target.value)}
          placeholder="e.g., The Last Starlight"
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          disabled={isLoading}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="genre" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Genre
        </label>
        <select
          id="genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          disabled={isLoading}
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="outline" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Simple Outline
        </label>
        <textarea
          id="outline"
          value={outline}
          onChange={(e) => setOutline(e.target.value)}
          rows={6}
          placeholder="A lone astronaut discovers an ancient alien signal, but awakening it alerts a hostile galactic empire."
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          disabled={isLoading}
          required
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed dark:disabled:bg-slate-600 transition-colors"
      >
        {isGeneratingOutline ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Outline...
          </>
        ) : isLoading ? (
            'Writing Chapter...'
        ) : (
          'Create Outline'
        )}
      </button>
    </form>
  );
};

export default BookInputForm;
