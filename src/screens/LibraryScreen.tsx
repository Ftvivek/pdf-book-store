// src/screens/LibraryScreen.tsx

import React from 'react';
import type { Book } from '../types';
import BookCard from '../components/BookCard';

interface LibraryScreenProps {
  purchasedBooks: Book[];
  onSelectBook: (bookId: number) => void; // Expects number
}

const LibraryScreen: React.FC<LibraryScreenProps> = ({ purchasedBooks, onSelectBook }) => {
  return (
    <div className="p-4 text-white pb-24">
      <h2 className="text-2xl font-bold mb-4">My Library</h2>
      {purchasedBooks.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {purchasedBooks.map((book) => (
            <BookCard 
              key={book.id} 
              book={book} 
              onClick={() => onSelectBook(book.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-80 text-center">
            <p className="text-gray-400">Your library is empty.</p>
            <p className="text-sm text-gray-500 mt-2">Purchased books will appear here.</p>
        </div>
      )}
    </div>
  );
};

export default LibraryScreen;